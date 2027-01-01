<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class B2bking_Price_Storage_CLI {
	public static function init() {
		if ( class_exists( 'WP_CLI' ) ) {
			WP_CLI::add_command( 'b2bking price-storage', __CLASS__ );
		}
	}

	/** Show the current storage and migration status. */
	public function status() {
		$status = B2bking_Price_Storage_Job::status();
		WP_CLI::line( 'Storage: ' . $status['state'] );
		WP_CLI::line( 'Job: ' . $status['job']['status'] );
		WP_CLI::line( 'Progress: ' . $status['progress'] . '%' );
		WP_CLI::line( 'Moved: ' . number_format_i18n( $status['job']['moved'] ) );
		WP_CLI::line( 'Optimized rows: ' . number_format_i18n( $status['table_rows'] ) );
		if ( $status['job']['last_error'] ) {
			WP_CLI::warning( $status['job']['last_error'] );
		}
	}

	/** Run the read-only pre-flight and bounded row analysis. */
	public function analyze( $args, $assoc_args ) {
		$analysis = B2bking_Price_Storage_Job::analyze();
		foreach ( $analysis as $key => $value ) {
			if ( is_bool( $value ) ) {
				$value = $value ? 'yes' : 'no';
			}
			WP_CLI::line( $key . ': ' . $value );
		}
	}

	/** Enable optimized storage and process all batches in this process. */
	public function optimize( $args, $assoc_args ) {
		$this->codematrix_b2b_price_storage_cli_require_yes( $assoc_args, 'This will move individual customer prices into the optimized table.' );
		$result = B2bking_Price_Storage_Job::start_optimize();
		$this->codematrix_b2b_price_storage_cli_handle_result( $result );
		$this->run();
	}

	/**
	 * Move every optimized price back to product meta.
	 *
	 * @subcommand move-back
	 */
	public function move_back( $args, $assoc_args ) {
		$this->codematrix_b2b_price_storage_cli_require_yes( $assoc_args, 'This will move optimized customer prices back to product meta.' );
		$result = B2bking_Price_Storage_Job::start_restore();
		$this->codematrix_b2b_price_storage_cli_handle_result( $result );
		$this->run();
	}

	/** Pause the background job. */
	public function pause() {
		$status = B2bking_Price_Storage_Job::pause();
		if ( 'paused' !== $status['job']['status'] ) {
			WP_CLI::error( 'The customer price storage job could not be paused.' );
		}
		WP_CLI::success( 'Customer price storage job paused.' );
	}

	/** Resume the background job. */
	public function resume() {
		$status = B2bking_Price_Storage_Job::resume();
		if ( ! in_array( $status['state'], array( B2bking_Price_Storage::STATE_OPTIMIZING, B2bking_Price_Storage::STATE_RESTORING ), true ) || ! in_array( $status['job']['status'], array( 'running', 'waiting', 'finalizing' ), true ) ) {
			WP_CLI::error( 'There is no resumable customer price storage job.' );
		}
		$this->run();
	}

	/** Process batches continuously until the job finishes or pauses. */
	public function run() {
		$last_line = '';
		while ( true ) {
			$status = B2bking_Price_Storage_Job::run_slice( 20.0, 'cli' );
			if ( 'complete' === $status['job']['status'] && ! in_array( $status['state'], array( B2bking_Price_Storage::STATE_STANDARD, B2bking_Price_Storage::STATE_ACTIVE ), true ) ) {
				B2bking_Price_Storage_Job::watchdog();
				$status = B2bking_Price_Storage_Job::status();
				if ( 'complete' === $status['job']['status'] && ! in_array( $status['state'], array( B2bking_Price_Storage::STATE_STANDARD, B2bking_Price_Storage::STATE_ACTIVE ), true ) ) {
					WP_CLI::error( 'The migration job completed, but the storage state could not be finalized. Run the status command and retry.' );
				}
			}
			$line = sprintf( '%s — %.1f%% — %s moved', $status['state'], $status['progress'], number_format_i18n( $status['job']['moved'] ) );
			if ( $line !== $last_line ) {
				WP_CLI::log( $line );
				$last_line = $line;
			}
			$finished = in_array( $status['state'], array( B2bking_Price_Storage::STATE_STANDARD, B2bking_Price_Storage::STATE_ACTIVE ), true ) && 'complete' === $status['job']['status'];
			if ( $finished || in_array( $status['job']['status'], array( 'paused', 'waiting', 'error' ), true ) ) {
				break;
			}
			if ( ! empty( $status['lock']['locked'] ) ) {
				usleep( 250000 );
			}
		}
		$status = B2bking_Price_Storage_Job::status();
		if ( 'error' === $status['job']['status'] ) {
			WP_CLI::error( $status['job']['last_error'] );
		}
		if ( 'waiting' === $status['job']['status'] ) {
			WP_CLI::warning( $status['job']['last_error'] ? $status['job']['last_error'] : 'The job is waiting for its next retry.' );
			return;
		}
		if ( 'paused' === $status['job']['status'] ) {
			WP_CLI::warning( 'Customer price storage job is paused.' );
			return;
		}
		WP_CLI::success( 'Customer price storage job finished.' );
	}

	/** Re-scan legacy product meta for rows written after optimization. */
	public function recheck() {
		if ( B2bking_Price_Storage::STATE_ACTIVE !== B2bking_Price_Storage::get_state() ) {
			WP_CLI::error( 'Recheck is available only in High-performance mode.' );
		}
		$job                 = B2bking_Price_Storage_Job::default_job();
		$job['direction']    = 'forward';
		$job['status']       = 'running';
		$job['started_at']   = time();
		$job['heartbeat']    = time();
		if ( ! B2bking_Price_Storage_Job::save_job( $job ) ) {
			WP_CLI::error( 'The customer price storage recheck job could not be saved.' );
		}
		B2bking_Price_Storage_Job::schedule_watchdog();
		$this->run();
	}

	private function codematrix_b2b_price_storage_cli_require_yes( $assoc_args, $message ) {
		if ( empty( $assoc_args['yes'] ) ) {
			WP_CLI::confirm( $message );
		}
	}

	private function codematrix_b2b_price_storage_cli_handle_result( $result ) {
		if ( is_wp_error( $result ) ) {
			WP_CLI::error( $result->get_error_message() );
		}
	}
}
