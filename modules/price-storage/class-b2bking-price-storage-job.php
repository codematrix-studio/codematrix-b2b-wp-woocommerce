<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Resumable forward/reverse migration engine.
 */
class B2bking_Price_Storage_Job {
	const TICK_HOOK     = 'b2bking_price_storage_tick';
	const WATCHDOG_HOOK = 'b2bking_price_storage_watchdog';
	const GROUP         = 'b2bking-price-storage';

	private static $hooks_registered = false;

	public static function register_hooks() {
		if ( self::$hooks_registered ) {
			return;
		}
		self::$hooks_registered = true;
		add_action( self::TICK_HOOK, array( __CLASS__, 'action_tick' ) );
		add_action( self::WATCHDOG_HOOK, array( __CLASS__, 'watchdog' ) );
	}

	public static function default_job() {
		return array(
			'direction'    => '',
			'status'       => 'idle',
			'cursor'       => 0,
			'start_cursor' => 0,
			'target'       => 0,
			'reverse_id'   => 0,
			'reverse_key'  => '',
			'moved'        => 0,
			'kept_key'     => 0,
			'kept_value'   => 0,
			'kept_duplicate' => 0,
			'heartbeat'    => 0,
			'failures'     => 0,
			'last_error'   => '',
			'next_attempt' => 0,
			'started_at'   => 0,
			'completed_at' => 0,
			'pending'      => 0,
			'revision'     => 0,
		);
	}

	private static function codematrix_b2b_price_storage_job_normalize_job( $job ) {
		$invalid = ! is_array( $job );
		$job = wp_parse_args( $invalid ? array() : $job, self::default_job() );
		$numeric_fields = array( 'cursor', 'start_cursor', 'target', 'reverse_id', 'moved', 'kept_key', 'kept_value', 'kept_duplicate', 'heartbeat', 'failures', 'next_attempt', 'started_at', 'completed_at', 'pending', 'revision' );
		foreach ( $numeric_fields as $field ) {
			$value = $job[ $field ];
			if ( is_int( $value ) && $value >= 0 ) {
				continue;
			}
			if ( is_string( $value ) && 1 === preg_match( '/^(?:0|[1-9][0-9]*)$/D', $value ) ) {
				$validated = filter_var( $value, FILTER_VALIDATE_INT, array( 'options' => array( 'min_range' => 0 ) ) );
				if ( false !== $validated ) {
					$job[ $field ] = $validated;
					continue;
				}
			}
			$job[ $field ] = 0;
			$invalid = true;
		}

		if ( ! is_string( $job['direction'] ) || ! in_array( $job['direction'], array( '', 'forward', 'reverse' ), true ) ) {
			$job['direction'] = '';
			$invalid = true;
		}
		if ( ! is_string( $job['status'] ) || ! in_array( $job['status'], array( 'idle', 'running', 'waiting', 'paused', 'error', 'complete', 'finalizing' ), true ) ) {
			$job['status'] = 'error';
			$invalid = true;
		}
		if ( ! is_string( $job['reverse_key'] ) ) {
			$job['reverse_key'] = '';
			$invalid = true;
		}
		if ( ! is_string( $job['last_error'] ) ) {
			$job['last_error'] = '';
			$invalid = true;
		}
		if ( $invalid ) {
			$job['status'] = 'error';
			$job['last_error'] = __( 'The saved customer price migration job contains invalid data. Automatic processing was stopped.', 'b2bking' );
		}

		return $job;
	}
	public static function get_job( $refresh = false ) {
		global $wpdb;
		if ( $refresh ) {
			$raw = $wpdb->get_var( $wpdb->prepare( "SELECT option_value FROM {$wpdb->options} WHERE option_name = %s", B2bking_Price_Storage::JOB_OPTION ) );
			if ( $wpdb->last_error ) {
				$job = self::default_job();
				$job['status'] = 'error';
				$job['last_error'] = sanitize_text_field( $wpdb->last_error );
				return $job;
			}
			$job = null === $raw ? array() : maybe_unserialize( $raw );
			if ( null !== $raw && ! is_array( $job ) ) {
				$job = self::default_job();
				$job['status'] = 'error';
				$job['last_error'] = __( 'The saved customer price migration job is invalid. Automatic processing was stopped.', 'b2bking' );
				return $job;
			}
		} else {
			$job = get_option( B2bking_Price_Storage::JOB_OPTION, array() );
		}
		return self::codematrix_b2b_price_storage_job_normalize_job( $job );
	}

	public static function save_job( $job, $expected_revision = null ) {
		global $wpdb;
		$job = wp_parse_args( (array) $job, self::default_job() );
		for ( $attempt = 0; $attempt < 3; $attempt++ ) {
			$raw = $wpdb->get_var( $wpdb->prepare( "SELECT option_value FROM {$wpdb->options} WHERE option_name = %s", B2bking_Price_Storage::JOB_OPTION ) );
			if ( $wpdb->last_error ) {
				return false;
			}
			if ( null === $raw ) {
				if ( null !== $expected_revision && 0 !== (int) $expected_revision ) {
					return false;
				}
				$job['revision'] = 1;
				if ( add_option( B2bking_Price_Storage::JOB_OPTION, $job, '', 'no' ) ) {
					return $job;
				}
				continue;
			}
			$current_raw = maybe_unserialize( $raw );
			if ( ! is_array( $current_raw ) ) {
				return false;
			}
			$current = self::codematrix_b2b_price_storage_job_normalize_job( $current_raw );
			if ( null !== $expected_revision && (int) $current['revision'] !== (int) $expected_revision ) {
				return false;
			}
			$job['revision'] = (int) $current['revision'] + 1;
			$new_raw = maybe_serialize( $job );
			$updated = $wpdb->query( $wpdb->prepare( "UPDATE {$wpdb->options} SET option_value = %s WHERE option_name = %s AND BINARY option_value = BINARY %s", $new_raw, B2bking_Price_Storage::JOB_OPTION, $raw ) );
			if ( false === $updated && $wpdb->last_error ) {
				return false;
			}
			if ( 1 === (int) $updated || $new_raw === $raw ) {
				wp_cache_delete( B2bking_Price_Storage::JOB_OPTION, 'options' );
				return $job;
			}
			if ( null !== $expected_revision ) {
				return false;
			}
		}
		return false;
	}

	public static function analyze() {
		global $wpdb;
		$limit = max( 100, (int) apply_filters( 'b2bking_price_storage_analysis_limit', 100001 ) );
		$like  = self::codematrix_b2b_price_storage_job_key_like_sql();
		$raw_count  = $wpdb->get_var( "SELECT COUNT(*) FROM (SELECT 1 FROM {$wpdb->postmeta} WHERE {$like} LIMIT {$limit}) b2bking_price_rows" ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		$scan_error = $wpdb->last_error;
		$count      = null === $raw_count ? 0 : (int) $raw_count;
		$bounded = $count >= $limit;
		$thresholds = wp_parse_args(
			(array) apply_filters(
				'b2bking_price_storage_thresholds',
				array( 'recommend' => 100000, 'cli' => 5000000 )
			),
			array( 'recommend' => 100000, 'cli' => 5000000 )
		);

		$collation = self::codematrix_b2b_price_storage_job_postmeta_key_collation();
		$engine_ok = false;
		$engines   = $wpdb->get_results( 'SHOW ENGINES', ARRAY_A );
		foreach ( (array) $engines as $engine ) {
			if ( isset( $engine['Engine'], $engine['Support'] ) && 'innodb' === strtolower( $engine['Engine'] ) && 'no' !== strtolower( $engine['Support'] ) ) {
				$engine_ok = true;
				break;
			}
		}
		$postmeta_status = $wpdb->get_row( $wpdb->prepare( 'SHOW TABLE STATUS LIKE %s', $wpdb->esc_like( $wpdb->postmeta ) ), ARRAY_A );
		$postmeta_engine = isset( $postmeta_status['Engine'] ) ? strtolower( $postmeta_status['Engine'] ) : '';

		return array(
			'count'          => $bounded ? $limit - 1 : $count,
			'count_label'    => $bounded ? number_format_i18n( $limit - 1 ) . '+' : number_format_i18n( $count ),
			'bounded'        => $bounded,
			'scan_ok'        => ! $scan_error,
			'scan_error'     => $scan_error ? sanitize_text_field( $scan_error ) : '',
			'recommended'    => $bounded || $count >= (int) $thresholds['recommend'],
			'cli_recommended'=> $bounded || $count >= (int) $thresholds['cli'],
			'collation'      => $collation,
			'collation_ok'   => self::codematrix_b2b_price_storage_job_supported_collation( $collation ),
			'innodb_ok'      => $engine_ok,
			'postmeta_engine'=> $postmeta_engine,
			'postmeta_innodb'=> 'innodb' === $postmeta_engine,
			'postmeta_supported' => in_array( $postmeta_engine, array( 'innodb', 'myisam' ), true ),
			'table_exists'   => B2bking_Price_Storage::table_exists( true ),
			'table_rows'     => self::table_row_count(),
			'wp_version'     => get_bloginfo( 'version' ),
			'multisite'      => is_multisite(),
			'wpml'           => defined( 'ICL_SITEPRESS_VERSION' ),
			'polylang'       => defined( 'POLYLANG_VERSION' ),
		);
	}

	public static function start_optimize() {
		global $wpdb;
		if ( B2bking_Price_Storage::get_state( true ) !== B2bking_Price_Storage::STATE_STANDARD ) {
			return new WP_Error( 'already_active', __( 'Customer price storage is already active.', 'b2bking' ) );
		}
		$analysis = self::analyze();
		if ( ! $analysis['scan_ok'] || ! $analysis['collation_ok'] || ! $analysis['innodb_ok'] || ! $analysis['postmeta_supported'] ) {
			return new WP_Error( 'preflight_failed', __( 'The database does not meet the storage pre-flight requirements.', 'b2bking' ) );
		}
		if ( $analysis['table_exists'] ) {
			try {
				if ( self::table_has_rows() ) {
					return new WP_Error( 'leftover_table', __( 'An existing non-empty customer price table was found. Use the recovery controls before optimizing.', 'b2bking' ) );
				}
			} catch ( Throwable $error ) {
				return new WP_Error( 'table_check_failed', $error->getMessage() );
			}
		}

		$created = self::codematrix_b2b_price_storage_job_create_and_test_table( $analysis['collation'] );
		if ( is_wp_error( $created ) ) {
			return $created;
		}

		try {
			$bounds = self::codematrix_b2b_price_storage_job_forward_bounds();
		} catch ( Throwable $error ) {
			return new WP_Error( 'scan_failed', $error->getMessage() );
		}
		$new_state = empty( $bounds['max'] ) ? B2bking_Price_Storage::STATE_ACTIVE : B2bking_Price_Storage::STATE_OPTIMIZING;
		B2bking_Price_Storage::set_state(
			$new_state,
			array( 'key_collation' => self::codematrix_b2b_price_storage_job_table_key_collation( $analysis['collation'] ), 'schema' => 1 )
		);
		if ( B2bking_Price_Storage::get_state( true ) !== $new_state ) {
			return new WP_Error( 'state_save_failed', __( 'The customer price storage state could not be saved. No prices were moved.', 'b2bking' ) );
		}
		$job = self::default_job();
		$job['direction']    = 'forward';
		$job['status']       = empty( $bounds['max'] ) ? 'complete' : 'running';
		$job['cursor']       = empty( $bounds['min'] ) ? 0 : max( 0, (int) $bounds['min'] - 1 );
		$job['start_cursor'] = $job['cursor'];
		$job['target']       = (int) $bounds['max'];
		$job['started_at']   = time();
		$job['heartbeat']    = time();
		if ( 'complete' === $job['status'] ) {
			$job['completed_at'] = time();
		}
		if ( ! self::save_job( $job ) ) {
			B2bking_Price_Storage::compare_set_state( array( $new_state ), B2bking_Price_Storage::STATE_STANDARD );
			B2bking_Price_Storage::reset_runtime_cache();
			return new WP_Error( 'job_save_failed', __( 'The customer price storage job could not be saved. No prices were moved.', 'b2bking' ) );
		}
		if ( 'running' === $job['status'] ) {
			self::schedule_watchdog();
			self::schedule_tick();
		}
		return self::status();
	}

	public static function start_restore() {
		$previous_state = B2bking_Price_Storage::get_state( true );
		if ( B2bking_Price_Storage::STATE_STANDARD === $previous_state ) {
			return new WP_Error( 'already_standard', __( 'Customer prices already use standard storage.', 'b2bking' ) );
		}
		if ( ! B2bking_Price_Storage::table_exists( true ) ) {
			return new WP_Error( 'missing_table', __( 'The optimized price table is missing. Restore cannot continue.', 'b2bking' ) );
		}
		try {
			$target = self::codematrix_b2b_price_storage_job_table_value_count();
		} catch ( Throwable $error ) {
			return new WP_Error( 'count_failed', $error->getMessage() );
		}
		B2bking_Price_Storage::set_state( B2bking_Price_Storage::STATE_RESTORING );
		if ( B2bking_Price_Storage::get_state( true ) !== B2bking_Price_Storage::STATE_RESTORING ) {
			return new WP_Error( 'state_save_failed', __( 'The customer price storage state could not be changed. Restore was not started.', 'b2bking' ) );
		}
		$job = self::default_job();
		$job['direction']  = 'reverse';
		$job['status']     = 'running';
		$job['target']     = $target;
		$job['started_at'] = time();
		$job['heartbeat']  = time();
		if ( ! self::save_job( $job ) ) {
			B2bking_Price_Storage::compare_set_state( array( B2bking_Price_Storage::STATE_RESTORING ), $previous_state );
			B2bking_Price_Storage::reset_runtime_cache();
			return new WP_Error( 'job_save_failed', __( 'The restore job could not be saved. The previous storage mode was kept.', 'b2bking' ) );
		}
		self::schedule_watchdog();
		self::schedule_tick();
		return self::status();
	}

	public static function pause() {
		for ( $attempt = 0; $attempt < 5; $attempt++ ) {
			$job = self::get_job( true );
			if ( ! in_array( $job['status'], array( 'running', 'waiting' ), true ) ) {
				break;
			}
			$revision = $job['revision'];
			$job['status'] = 'paused';
			if ( self::save_job( $job, $revision ) ) {
				break;
			}
		}
		return self::status();
	}

	public static function resume() {
		if ( in_array( B2bking_Price_Storage::get_state( true ), array( B2bking_Price_Storage::STATE_OPTIMIZING, B2bking_Price_Storage::STATE_RESTORING ), true ) ) {
			for ( $attempt = 0; $attempt < 5; $attempt++ ) {
				$job = self::get_job( true );
				$revision = $job['revision'];
				$job['status']       = 'running';
				$job['failures']     = 0;
				$job['last_error']   = '';
				$job['next_attempt'] = 0;
				if ( self::save_job( $job, $revision ) ) {
					self::schedule_tick();
					break;
				}
			}
		}
		return self::status();
	}

	public static function status() {
		$state = B2bking_Price_Storage::get_state( true );
		$job   = self::get_job( true );
		$progress = 0;
		if ( 'forward' === $job['direction'] && $job['target'] > $job['start_cursor'] ) {
			$progress = 100 * max( 0, min( 1, ( $job['cursor'] - $job['start_cursor'] ) / ( $job['target'] - $job['start_cursor'] ) ) );
		} elseif ( B2bking_Price_Storage::STATE_ACTIVE === $state || B2bking_Price_Storage::STATE_STANDARD === $state ) {
			$progress = 100;
		}
		if ( 'reverse' === $job['direction'] && B2bking_Price_Storage::STATE_RESTORING === $state ) {
			$initial = max( 1, (int) $job['target'] );
			$progress = 100 * max( 0, min( 1, (int) $job['moved'] / $initial ) );
		}
		$waiting_after = (int) apply_filters( 'b2bking_price_storage_waiting_seconds', 600 );
		if ( 'running' === $job['status'] && $job['heartbeat'] && time() - $job['heartbeat'] > $waiting_after ) {
			$job['status'] = 'waiting';
		}
		return array(
			'state'        => $state,
			'job'          => $job,
			'progress'     => round( $progress, 1 ),
			'table_exists' => B2bking_Price_Storage::table_exists( true ),
			'table_rows'   => self::table_row_count(),
			'background'   => self::codematrix_b2b_price_storage_job_background_available( $job, $state ),
			'lock'         => self::codematrix_b2b_price_storage_job_lock_status(),
		);
	}

	public static function action_tick() {
		self::run_slice( (float) apply_filters( 'b2bking_price_storage_background_seconds', 18.0 ), 'background' );
	}

	public static function run_slice( $seconds = 8.0, $source = 'browser' ) {
		$job   = self::get_job( true );
		$state = B2bking_Price_Storage::get_state( true );
		if ( 'complete' === $job['status'] && in_array( $state, array( B2bking_Price_Storage::STATE_OPTIMIZING, B2bking_Price_Storage::STATE_RESTORING ), true ) ) {
			self::watchdog();
			$job   = self::get_job( true );
			$state = B2bking_Price_Storage::get_state( true );
		}
		if ( ! self::codematrix_b2b_price_storage_job_can_run( $job, $state ) ) {
			return self::status();
		}
		$token = self::codematrix_b2b_price_storage_job_acquire_lock();
		if ( ! $token ) {
			return self::status();
		}

		$started = microtime( true );
		try {
			$job = self::get_job( true );
			$state = B2bking_Price_Storage::get_state( true );
			if ( ! self::codematrix_b2b_price_storage_job_can_run( $job, $state ) ) {
				return self::status();
			}
			$revision        = $job['revision'];
			if ( 'finalizing' !== $job['status'] ) {
				$job['status'] = 'running';
			}
			$job['heartbeat'] = time();
			if ( ! self::save_job( $job, $revision ) ) {
				return self::status();
			}
			do {
				$job  = self::get_job( true );
				$state = B2bking_Price_Storage::get_state( true );
				if ( ! self::codematrix_b2b_price_storage_job_can_run( $job, $state ) ) {
					$more = false;
				} elseif ( B2bking_Price_Storage::STATE_RESTORING === $state ) {
					$more = self::reverse_batch();
				} elseif ( in_array( $state, array( B2bking_Price_Storage::STATE_OPTIMIZING, B2bking_Price_Storage::STATE_ACTIVE ), true ) ) {
					$more = self::forward_batch();
				} else {
					$more = false;
				}
				self::codematrix_b2b_price_storage_job_heartbeat_lock( $token );
			} while ( $more && microtime( true ) - $started < max( 1.0, $seconds ) );
			$job   = self::get_job( true );
			$state = B2bking_Price_Storage::get_state( true );
			if ( $more && self::codematrix_b2b_price_storage_job_can_run( $job, $state ) && 'browser' !== $source ) {
				self::schedule_tick( true );
			}
		} catch ( Throwable $error ) {
			self::codematrix_b2b_price_storage_job_record_failure( $error );
		} finally {
			self::codematrix_b2b_price_storage_job_release_lock( $token );
		}
		return self::status();
	}

	private static function codematrix_b2b_price_storage_job_can_run( $job, $state ) {
		if ( ! in_array( $job['status'], array( 'running', 'waiting', 'finalizing' ), true ) || ( $job['next_attempt'] && time() < $job['next_attempt'] ) ) {
			return false;
		}
		if ( B2bking_Price_Storage::STATE_RESTORING === $state ) {
			return 'reverse' === $job['direction'];
		}
		return in_array( $state, array( B2bking_Price_Storage::STATE_OPTIMIZING, B2bking_Price_Storage::STATE_ACTIVE ), true ) && 'forward' === $job['direction'];
	}

	public static function forward_batch() {
		global $wpdb;
		$job   = self::get_job( true );
		$state = B2bking_Price_Storage::get_state( true );
		if ( ! self::codematrix_b2b_price_storage_job_can_run( $job, $state ) || 'forward' !== $job['direction'] ) {
			return false;
		}
		$revision = $job['revision'];
		$limit = max( 10, (int) apply_filters( 'b2bking_price_storage_batch_rows', 1000 ) );
		$like  = self::codematrix_b2b_price_storage_job_key_like_sql();
		$rows  = $wpdb->get_results( $wpdb->prepare( "SELECT meta_id, post_id, meta_key, meta_value FROM {$wpdb->postmeta} WHERE meta_id > %d AND ({$like}) ORDER BY meta_id ASC LIMIT %d", $job['cursor'], $limit ), ARRAY_A ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		if ( ! is_array( $rows ) ) {
			throw new RuntimeException( $wpdb->last_error ? $wpdb->last_error : __( 'The legacy customer price batch could not be read.', 'b2bking' ) );
		}

		if ( empty( $rows ) ) {
			if ( $job['pending'] ) {
				$bounds              = self::codematrix_b2b_price_storage_job_forward_bounds();
				$job['cursor']       = empty( $bounds['min'] ) ? 0 : max( 0, (int) $bounds['min'] - 1 );
				$job['start_cursor'] = $job['cursor'];
				$job['target']       = (int) $bounds['max'];
				$job['pending']      = 0;
				return (bool) self::save_job( $job, $revision ) && ! empty( $bounds['max'] );
			}
			$bounds = self::codematrix_b2b_price_storage_job_forward_bounds();
			if ( (int) $bounds['max'] > (int) $job['cursor'] ) {
				$job['target'] = (int) $bounds['max'];
				return (bool) self::save_job( $job, $revision );
			}
			$job['status']       = 'complete';
			$job['completed_at'] = time();
			$job['pending']      = 0;
			if ( ! self::save_job( $job, $revision ) ) {
				return false;
			}
			if ( B2bking_Price_Storage::compare_set_state( array( B2bking_Price_Storage::STATE_OPTIMIZING, B2bking_Price_Storage::STATE_ACTIVE ), B2bking_Price_Storage::STATE_ACTIVE ) ) {
				self::unschedule();
			}
			return false;
		}

		$result = self::codematrix_b2b_price_storage_job_move_rows( $rows );
		$last   = end( $rows );
		$job['cursor']         = (int) $last['meta_id'];
		$job['target']         = max( (int) $job['target'], (int) $last['meta_id'] );
		$job['moved']         += $result['moved'];
		$job['kept_key']      += $result['kept_key'];
		$job['kept_value']    += $result['kept_value'];
		$job['kept_duplicate'] += $result['kept_duplicate'];
		$job['heartbeat']      = time();
		return (bool) self::save_job( $job, $revision );
	}

	public static function move_identity( $post_id, $meta_key, $fallback = null ) {
		global $wpdb;
		$parsed = B2bking_Price_Storage::parse_key( $meta_key );
		if ( ! $parsed || ! B2bking_Price_Storage::table_exists() ) {
			return false;
		}
		$rows = $wpdb->get_results( $wpdb->prepare( "SELECT meta_id, post_id, meta_key, meta_value FROM {$wpdb->postmeta} WHERE post_id = %d AND meta_key = %s", $post_id, $meta_key ), ARRAY_A );
		if ( ! is_array( $rows ) ) {
			throw new RuntimeException( $wpdb->last_error ? $wpdb->last_error : __( 'The legacy customer price could not be checked before synchronization.', 'b2bking' ) );
		}
		if ( empty( $rows ) && null !== $fallback ) {
			$found  = false;
			$stored = B2bking_Price_Storage::get_table_value( $post_id, $parsed['suffix'], $parsed['column'], $found );
			$value  = maybe_serialize( $fallback );
			if ( $found && $stored === $value ) {
				return true;
			}
			B2bking_Price_Storage::with_internal_guard(
				function () use ( $post_id, $meta_key, $fallback ) {
					add_post_meta( $post_id, $meta_key, $fallback );
				}
			);
			$rows = $wpdb->get_results( $wpdb->prepare( "SELECT meta_id, post_id, meta_key, meta_value FROM {$wpdb->postmeta} WHERE post_id = %d AND meta_key = %s", $post_id, $meta_key ), ARRAY_A );
			if ( ! is_array( $rows ) ) {
				throw new RuntimeException( $wpdb->last_error ? $wpdb->last_error : __( 'The fallback customer price could not be verified after synchronization.', 'b2bking' ) );
			}
		}
		if ( 1 !== count( $rows ) ) {
			return false;
		}
		$result = self::codematrix_b2b_price_storage_job_move_rows( $rows );
		return $result['moved'] > 0;
	}

	private static function codematrix_b2b_price_storage_job_move_rows( $rows ) {
		global $wpdb;
		$result = array( 'moved' => 0, 'kept_key' => 0, 'kept_value' => 0, 'kept_duplicate' => 0 );
		if ( empty( $rows ) ) {
			return $result;
		}

		$post_ids = array_values( array_unique( array_map( 'absint', wp_list_pluck( $rows, 'post_id' ) ) ) );
		$meta_keys = array_values( array_unique( wp_list_pluck( $rows, 'meta_key' ) ) );
		$duplicates = array();
		if ( $post_ids && $meta_keys ) {
			$post_in = implode( ',', array_fill( 0, count( $post_ids ), '%d' ) );
			$key_in  = implode( ',', array_fill( 0, count( $meta_keys ), '%s' ) );
			$sql             = $wpdb->prepare( "SELECT post_id, meta_key, COUNT(*) AS qty FROM {$wpdb->postmeta} WHERE post_id IN ({$post_in}) AND meta_key IN ({$key_in}) GROUP BY post_id, meta_key HAVING COUNT(*) > 1", array_merge( $post_ids, $meta_keys ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
			$duplicate_rows = $wpdb->get_results( $sql, ARRAY_A );
			if ( ! is_array( $duplicate_rows ) ) {
				throw new RuntimeException( $wpdb->last_error ? $wpdb->last_error : __( 'Duplicate customer price metadata could not be checked. The migration batch was stopped.', 'b2bking' ) );
			}
			foreach ( $duplicate_rows as $duplicate ) {
				$duplicates[ $duplicate['post_id'] . '|' . strtolower( $duplicate['meta_key'] ) ] = true;
			}
		}

		$groups  = array( 'regular_price' => array(), 'sale_price' => array(), 'tiers' => array() );
		$touched = array();
		foreach ( $rows as $row ) {
			$parsed = B2bking_Price_Storage::parse_key( $row['meta_key'] );
			if ( ! $parsed || ! B2bking_Price_Storage::valid_suffix( $parsed['suffix'] ) ) {
				$result['kept_key']++;
				continue;
			}
			if ( isset( $duplicates[ $row['post_id'] . '|' . strtolower( $row['meta_key'] ) ] ) ) {
				$result['kept_duplicate']++;
				continue;
			}
			if ( ! B2bking_Price_Storage::valid_value( $parsed['column'], $row['meta_value'] ) ) {
				$result['kept_value']++;
				continue;
			}
			$row['customer_key'] = $parsed['suffix'];
			$groups[ $parsed['column'] ][] = $row;
			$touched[ (int) $row['post_id'] ] = true;
		}

		foreach ( $groups as $column => $items ) {
			if ( empty( $items ) ) {
				continue;
			}
			$nonempty = array();
			$empty    = array();
			foreach ( $items as $item ) {
				if ( '' === $item['meta_value'] ) {
					$empty[] = $item;
				} else {
					$nonempty[] = $item;
				}
			}
			if ( $nonempty ) {
				$result['moved'] += self::codematrix_b2b_price_storage_job_bulk_copy_delete( $column, $nonempty );
			}
			if ( $empty ) {
				$result['moved'] += self::codematrix_b2b_price_storage_job_bulk_clear_empty( $column, $empty );
			}
		}

		self::codematrix_b2b_price_storage_job_clear_product_caches( array_keys( $touched ) );
		return $result;
	}

	private static function codematrix_b2b_price_storage_job_derived_rows( $items ) {
		global $wpdb;
		$selects = array();
		foreach ( $items as $item ) {
			$selects[] = $wpdb->prepare( 'SELECT %d AS meta_id, %d AS post_id, %s AS customer_key, %s AS meta_value', $item['meta_id'], $item['post_id'], $item['customer_key'], $item['meta_value'] );
		}
		return '(' . implode( ' UNION ALL ', $selects ) . ') b2bking_batch';
	}

	private static function codematrix_b2b_price_storage_job_bulk_copy_delete( $column, $items ) {
		global $wpdb;
		$table   = B2bking_Price_Storage::table_name();
		$derived = self::codematrix_b2b_price_storage_job_derived_rows( $items );
		$copied = $wpdb->query( "INSERT INTO {$table} (product_id, customer_key, {$column}) SELECT pm.post_id, b2bking_batch.customer_key, pm.meta_value FROM {$wpdb->postmeta} pm INNER JOIN {$derived} ON pm.meta_id = b2bking_batch.meta_id WHERE BINARY pm.meta_value = BINARY b2bking_batch.meta_value ON DUPLICATE KEY UPDATE {$column} = VALUES({$column})" ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		if ( false === $copied ) {
			throw new RuntimeException( $wpdb->last_error ? $wpdb->last_error : __( 'A price batch could not be copied.', 'b2bking' ) );
		}
		$count = $wpdb->query( "DELETE pm FROM {$wpdb->postmeta} pm INNER JOIN {$derived} ON pm.meta_id = b2bking_batch.meta_id INNER JOIN {$table} prices ON prices.product_id = pm.post_id AND BINARY prices.customer_key = BINARY b2bking_batch.customer_key WHERE BINARY pm.meta_value = BINARY b2bking_batch.meta_value AND BINARY prices.{$column} = BINARY b2bking_batch.meta_value" ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		if ( false === $count ) {
			throw new RuntimeException( $wpdb->last_error ? $wpdb->last_error : __( 'A copied price batch could not be verified and cleared.', 'b2bking' ) );
		}
		foreach ( $items as $item ) {
			B2bking_Price_Storage::clear_read_cache( $item['post_id'], $item['customer_key'] );
		}
		return max( 0, (int) $count );
	}

	private static function codematrix_b2b_price_storage_job_bulk_clear_empty( $column, $items ) {
		global $wpdb;
		$table   = B2bking_Price_Storage::table_name();
		$derived = self::codematrix_b2b_price_storage_job_derived_rows( $items );
		$cleared = $wpdb->query( "UPDATE {$table} prices INNER JOIN {$wpdb->postmeta} pm ON prices.product_id = pm.post_id INNER JOIN {$derived} ON pm.meta_id = b2bking_batch.meta_id AND BINARY prices.customer_key = BINARY b2bking_batch.customer_key SET prices.{$column} = NULL WHERE pm.meta_value = ''" ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		if ( false === $cleared ) {
			throw new RuntimeException( $wpdb->last_error ? $wpdb->last_error : __( 'An empty price batch could not be cleared.', 'b2bking' ) );
		}
		$count = $wpdb->query( "DELETE pm FROM {$wpdb->postmeta} pm INNER JOIN {$derived} ON pm.meta_id = b2bking_batch.meta_id WHERE pm.meta_value = ''" ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		if ( false === $count ) {
			throw new RuntimeException( $wpdb->last_error ? $wpdb->last_error : __( 'An empty legacy price batch could not be removed.', 'b2bking' ) );
		}
		$cleaned = $wpdb->query( "DELETE prices FROM {$table} prices INNER JOIN {$derived} ON prices.product_id = b2bking_batch.post_id AND BINARY prices.customer_key = BINARY b2bking_batch.customer_key WHERE prices.regular_price IS NULL AND prices.sale_price IS NULL AND prices.tiers IS NULL" ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		if ( false === $cleaned ) {
			throw new RuntimeException( $wpdb->last_error ? $wpdb->last_error : __( 'An empty optimized price row could not be removed.', 'b2bking' ) );
		}
		foreach ( $items as $item ) {
			B2bking_Price_Storage::clear_read_cache( $item['post_id'], $item['customer_key'] );
		}
		return max( 0, (int) $count );
	}

	public static function reverse_batch() {
		global $wpdb;
		$job   = self::get_job( true );
		$state = B2bking_Price_Storage::get_state( true );
		if ( ! self::codematrix_b2b_price_storage_job_can_run( $job, $state ) || 'reverse' !== $job['direction'] ) {
			return false;
		}
		$revision = $job['revision'];
		$remaining_values = self::codematrix_b2b_price_storage_job_table_value_count();
		$restored_values  = max( 0, min( (int) $job['target'], (int) $job['target'] - $remaining_values ) );
		if ( $restored_values > (int) $job['moved'] ) {
			$job['moved'] = $restored_values;
			$saved = self::save_job( $job, $revision );
			if ( ! $saved ) {
				return false;
			}
			$revision = $saved['revision'];
		}
		$limit = max( 10, (int) apply_filters( 'b2bking_price_storage_restore_batch_rows', 500 ) );
		$table = B2bking_Price_Storage::table_name();
		if ( ! class_exists( 'B2bking_Price_Storage_MyISAM', false ) ) {
			require_once __DIR__ . '/class-b2bking-price-storage-myisam.php';
		}
		$myisam = B2bking_Price_Storage_MyISAM::applies();
		if ( ! B2bking_Price_Storage::table_exists( true ) ) {
			$job['status']       = 'complete';
			$job['completed_at'] = time();
			if ( self::save_job( $job, $revision ) ) {
				if ( B2bking_Price_Storage::compare_set_state( B2bking_Price_Storage::STATE_RESTORING, B2bking_Price_Storage::STATE_STANDARD ) ) {
					B2bking_Price_Storage::reset_runtime_cache();
					delete_transient( 'b2bking_price_storage_recommendation' );
					self::unschedule();
				}
			}
			return false;
		}
		if ( ! $myisam && false === $wpdb->query( 'START TRANSACTION' ) ) {
			throw new RuntimeException( $wpdb->last_error ? $wpdb->last_error : __( 'The restore transaction could not be started.', 'b2bking' ) );
		}
		try {
			$touched = array();
			$rows = $wpdb->get_results(
				$wpdb->prepare(
					"SELECT product_id, customer_key, regular_price, sale_price, tiers FROM {$table} WHERE product_id > %d OR (product_id = %d AND BINARY customer_key > BINARY %s) ORDER BY product_id ASC, customer_key ASC LIMIT %d FOR UPDATE",
					$job['reverse_id'],
					$job['reverse_id'],
					$job['reverse_key'],
					$limit
				),
				ARRAY_A
			);
			if ( ! is_array( $rows ) ) {
				throw new RuntimeException( $wpdb->last_error ? $wpdb->last_error : __( 'The optimized customer price batch could not be read.', 'b2bking' ) );
			}
			if ( empty( $rows ) ) {
				if ( ! $myisam && false === $wpdb->query( 'COMMIT' ) ) {
					throw new RuntimeException( $wpdb->last_error ? $wpdb->last_error : __( 'The restore transaction could not be committed.', 'b2bking' ) );
				}
				if ( self::codematrix_b2b_price_storage_job_table_has_rows_or_throw() ) {
					$job['reverse_id']  = 0;
					$job['reverse_key'] = '';
					return (bool) self::save_job( $job, $revision );
				}
				$job['status'] = 'finalizing';
				$saved = self::save_job( $job, $revision );
				if ( ! $saved ) {
					return false;
				}
				$revision = $saved['revision'];
				if ( false === $wpdb->query( "DROP TABLE IF EXISTS {$table}" ) ) { // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
					throw new RuntimeException( $wpdb->last_error ? $wpdb->last_error : __( 'The empty optimized price table could not be removed.', 'b2bking' ) );
				}
				$job['status']       = 'complete';
				$job['completed_at'] = time();
				if ( ! self::save_job( $job, $revision ) ) {
					return false;
				}
				if ( B2bking_Price_Storage::compare_set_state( B2bking_Price_Storage::STATE_RESTORING, B2bking_Price_Storage::STATE_STANDARD ) ) {
					B2bking_Price_Storage::reset_runtime_cache();
					delete_transient( 'b2bking_price_storage_recommendation' );
					self::unschedule();
				}
				return false;
			}

			foreach ( $rows as $row ) {
				if ( $myisam ) {
					$restored_values = B2bking_Price_Storage_MyISAM::restore_row( $table, $row );
				} else {
					$restored_values = 0;
					$values = array(
						'b2bking_regular_price_user_' . $row['customer_key']      => $row['regular_price'],
						'b2bking_sale_price_user_' . $row['customer_key']         => $row['sale_price'],
						'b2bking_product_pricetiers_user_' . $row['customer_key'] => $row['tiers'],
					);
					foreach ( $values as $meta_key => $meta_value ) {
						if ( null === $meta_value ) {
							continue;
						}
						$restored_values++;
						$inserted = $wpdb->query( $wpdb->prepare( "INSERT INTO {$wpdb->postmeta} (post_id, meta_key, meta_value) SELECT %d, %s, %s FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM {$wpdb->postmeta} WHERE post_id = %d AND meta_key = %s)", $row['product_id'], $meta_key, $meta_value, $row['product_id'], $meta_key ) );
						if ( false === $inserted ) {
							throw new RuntimeException( $wpdb->last_error ? $wpdb->last_error : __( 'A customer price could not be restored to product meta.', 'b2bking' ) );
						}
					}
					$deleted = $wpdb->delete( $table, array( 'product_id' => $row['product_id'], 'customer_key' => $row['customer_key'] ), array( '%d', '%s' ) );
					if ( false === $deleted ) {
						throw new RuntimeException( $wpdb->last_error ? $wpdb->last_error : __( 'A restored customer price could not be cleared from optimized storage.', 'b2bking' ) );
					}
				}
				$job['reverse_id']  = (int) $row['product_id'];
				$job['reverse_key'] = $row['customer_key'];
				$job['moved'] += $restored_values;
				$touched[ (int) $row['product_id'] ] = true;
				B2bking_Price_Storage::clear_read_cache( $row['product_id'], $row['customer_key'] );
			}
			if ( ! $myisam && false === $wpdb->query( 'COMMIT' ) ) {
				throw new RuntimeException( $wpdb->last_error ? $wpdb->last_error : __( 'The restore transaction could not be committed.', 'b2bking' ) );
			}
			self::codematrix_b2b_price_storage_job_clear_product_caches( array_keys( $touched ) );
			$job['heartbeat'] = time();
			return (bool) self::save_job( $job, $revision );
		} catch ( Throwable $error ) {
			if ( ! $myisam ) {
				$wpdb->query( 'ROLLBACK' );
			}
			$current = self::get_job( true );
			if ( 'finalizing' === $current['status'] ) {
				self::codematrix_b2b_price_storage_job_record_failure( $error, $current['revision'] );
				return false;
			}
			throw $error;
		}
	}

	public static function watchdog() {
		$state = B2bking_Price_Storage::get_state( true );
		$job   = self::get_job( true );
		if ( B2bking_Price_Storage::STATE_OPTIMIZING === $state && 'forward' === $job['direction'] && 'complete' === $job['status'] && empty( $job['pending'] ) ) {
			if ( B2bking_Price_Storage::compare_set_state( B2bking_Price_Storage::STATE_OPTIMIZING, B2bking_Price_Storage::STATE_ACTIVE ) ) {
				self::unschedule();
			}
		} elseif ( B2bking_Price_Storage::STATE_RESTORING === $state && 'reverse' === $job['direction'] && 'complete' === $job['status'] ) {
			if ( B2bking_Price_Storage::compare_set_state( B2bking_Price_Storage::STATE_RESTORING, B2bking_Price_Storage::STATE_STANDARD ) ) {
				B2bking_Price_Storage::reset_runtime_cache();
				delete_transient( 'b2bking_price_storage_recommendation' );
				self::unschedule();
			}
		} elseif ( in_array( $state, array( B2bking_Price_Storage::STATE_OPTIMIZING, B2bking_Price_Storage::STATE_RESTORING ), true ) && ! in_array( $job['status'], array( 'paused', 'error' ), true ) ) {
			if ( ! $job['heartbeat'] || time() - $job['heartbeat'] > 90 ) {
				self::schedule_tick();
			}
		} elseif ( B2bking_Price_Storage::STATE_ACTIVE === $state && 'complete' === $job['status'] && empty( $job['pending'] ) ) {
			self::unschedule();
		} elseif ( B2bking_Price_Storage::STATE_STANDARD === $state ) {
			self::unschedule();
		} elseif ( B2bking_Price_Storage::STATE_ACTIVE === $state && ( $job['pending'] || in_array( $job['status'], array( 'running', 'waiting' ), true ) ) ) {
			try {
				$bounds = self::codematrix_b2b_price_storage_job_forward_bounds();
			} catch ( Throwable $error ) {
				self::codematrix_b2b_price_storage_job_record_failure( $error, $job['revision'] );
				return;
			}
			if ( (int) $bounds['max'] > (int) $job['cursor'] || $job['pending'] ) {
				$job['status']    = 'running';
				$job['direction'] = 'forward';
				$job['target']    = (int) $bounds['max'];
				if ( $job['pending'] ) {
					$job['cursor']       = empty( $bounds['min'] ) ? 0 : max( 0, (int) $bounds['min'] - 1 );
					$job['start_cursor'] = $job['cursor'];
					$job['pending']      = 0;
				}
				if ( self::save_job( $job, $job['revision'] ) ) {
					self::schedule_tick();
				}
			}
		}
	}

	public static function schedule_tick( $force = false ) {
		if ( ! apply_filters( 'b2bking_price_storage_use_action_scheduler', true ) || ! self::action_scheduler_available() ) {
			return false;
		}
		if ( $force ) {
			return (bool) as_enqueue_async_action( self::TICK_HOOK, array(), self::GROUP, false );
		}
		if ( function_exists( 'as_has_scheduled_action' ) && as_has_scheduled_action( self::TICK_HOOK, array(), self::GROUP ) ) {
			return true;
		}
		return (bool) as_enqueue_async_action( self::TICK_HOOK, array(), self::GROUP, true );
	}

	public static function schedule_watchdog() {
		if ( ! apply_filters( 'b2bking_price_storage_use_action_scheduler', true ) || ! self::action_scheduler_available() ) {
			return false;
		}
		if ( function_exists( 'as_has_scheduled_action' ) && as_has_scheduled_action( self::WATCHDOG_HOOK, array(), self::GROUP ) ) {
			return true;
		}
		return (bool) as_schedule_recurring_action( time() + 300, 300, self::WATCHDOG_HOOK, array(), self::GROUP, true );
	}

	public static function unschedule() {
		if ( function_exists( 'as_unschedule_all_actions' ) ) {
			as_unschedule_all_actions( self::TICK_HOOK, array(), self::GROUP );
			as_unschedule_all_actions( self::WATCHDOG_HOOK, array(), self::GROUP );
		}
	}

	private static function codematrix_b2b_price_storage_job_background_available( $job, $state ) {
		if ( ! apply_filters( 'b2bking_price_storage_use_action_scheduler', true ) || ! self::action_scheduler_available() || ! function_exists( 'as_has_scheduled_action' ) ) {
			return false;
		}
		if ( ! in_array( $state, array( B2bking_Price_Storage::STATE_OPTIMIZING, B2bking_Price_Storage::STATE_RESTORING, B2bking_Price_Storage::STATE_ACTIVE ), true ) || ! in_array( $job['status'], array( 'running', 'waiting', 'finalizing', 'complete' ), true ) ) {
			return false;
		}
		return (bool) as_has_scheduled_action( self::TICK_HOOK, array(), self::GROUP ) || (bool) as_has_scheduled_action( self::WATCHDOG_HOOK, array(), self::GROUP );
	}

	public static function action_scheduler_available() {
		return function_exists( 'as_enqueue_async_action' ) && function_exists( 'as_schedule_recurring_action' );
	}

	public static function mark_pending() {
		for ( $attempt = 0; $attempt < 5; $attempt++ ) {
			$job = self::get_job( true );
			$revision = $job['revision'];
			$job['pending'] = (int) $job['pending'] + 1;
			if ( 'complete' === $job['status'] ) {
				$job['status'] = 'running';
			}
			if ( self::save_job( $job, $revision ) ) {
				self::schedule_watchdog();
				return true;
			}
		}
		return false;
	}

	public static function record_runtime_error( $message ) {
		$job = self::get_job( true );
		$revision = $job['revision'];
		$job['last_error'] = sanitize_text_field( $message );
		self::save_job( $job, $revision );
	}

	private static function codematrix_b2b_price_storage_job_record_failure( $error, $expected_revision = null ) {
		for ( $attempt = 0; $attempt < 5; $attempt++ ) {
			$job = self::get_job( true );
			if ( null !== $expected_revision && (int) $job['revision'] !== (int) $expected_revision ) {
				return;
			}
			if ( ! in_array( $job['status'], array( 'running', 'waiting', 'finalizing' ), true ) ) {
				return;
			}
			$revision = $job['revision'];
			$job['failures']++;
			$job['last_error']   = $error instanceof Throwable ? $error->getMessage() : (string) $error;
			$job['heartbeat']    = time();
			$job['next_attempt'] = time() + min( pow( 2, $job['failures'] ), 60 ) * MINUTE_IN_SECONDS;
			$job['status']       = $job['failures'] >= 5 ? 'error' : 'waiting';
			if ( self::save_job( $job, $revision ) ) {
				if ( 'error' !== $job['status'] ) {
					self::schedule_tick();
				}
				return;
			}
			if ( null !== $expected_revision ) {
				return;
			}
		}
	}

	private static function codematrix_b2b_price_storage_job_acquire_lock() {
		global $wpdb;
		$token  = wp_generate_uuid4();
		$expiry = time() + 90;
		$value  = $token . '|' . $expiry;
		$insert = $wpdb->query( $wpdb->prepare( "INSERT IGNORE INTO {$wpdb->options} (option_name, option_value, autoload) VALUES (%s, %s, 'no')", B2bking_Price_Storage::LOCK_OPTION, $value ) );
		if ( 1 === (int) $insert ) {
			return $token;
		}
		$seen = $wpdb->get_var( $wpdb->prepare( "SELECT option_value FROM {$wpdb->options} WHERE option_name = %s", B2bking_Price_Storage::LOCK_OPTION ) );
		if ( $wpdb->last_error ) {
			return false;
		}
		if ( null === $seen ) {
			$insert = $wpdb->query( $wpdb->prepare( "INSERT IGNORE INTO {$wpdb->options} (option_name, option_value, autoload) VALUES (%s, %s, 'no')", B2bking_Price_Storage::LOCK_OPTION, $value ) );
			return 1 === (int) $insert ? $token : false;
		}
		$parts    = explode( '|', (string) $seen );
		$valid    = isset( $parts[0], $parts[1] ) && '' !== $parts[0] && 1 === preg_match( '/^\\d+$/D', $parts[1] );
		$expired  = ! $valid || (int) $parts[1] < time();
		if ( $expired ) {
			$taken = $wpdb->query( $wpdb->prepare( "UPDATE {$wpdb->options} SET option_value = %s WHERE option_name = %s AND option_value = %s", $value, B2bking_Price_Storage::LOCK_OPTION, $seen ) );
			if ( 1 === (int) $taken ) {
				return $token;
			}
		}
		return false;
	}

	private static function codematrix_b2b_price_storage_job_heartbeat_lock( $token ) {
		global $wpdb;
		$updated = $wpdb->query( $wpdb->prepare( "UPDATE {$wpdb->options} SET option_value = %s WHERE option_name = %s AND option_value LIKE %s", $token . '|' . ( time() + 90 ), B2bking_Price_Storage::LOCK_OPTION, $wpdb->esc_like( $token . '|' ) . '%' ) );
		if ( false === $updated ) {
			throw new RuntimeException( $wpdb->last_error ? $wpdb->last_error : __( 'The customer price migration lock could not be renewed.', 'b2bking' ) );
		}
		if ( 0 === (int) $updated ) {
			$current = $wpdb->get_var( $wpdb->prepare( "SELECT option_value FROM {$wpdb->options} WHERE option_name = %s", B2bking_Price_Storage::LOCK_OPTION ) );
			if ( $wpdb->last_error ) {
				throw new RuntimeException( $wpdb->last_error );
			}
			$parts = explode( '|', (string) $current );
			if ( ! isset( $parts[0], $parts[1] ) || ! hash_equals( (string) $token, (string) $parts[0] ) || 1 !== preg_match( '/^\\d+$/D', (string) $parts[1] ) || (int) $parts[1] < time() ) {
				throw new RuntimeException( __( 'The customer price migration lock was lost. The current batch runner stopped.', 'b2bking' ) );
			}
		}
	}

	private static function codematrix_b2b_price_storage_job_release_lock( $token ) {
		global $wpdb;
		$wpdb->query( $wpdb->prepare( "DELETE FROM {$wpdb->options} WHERE option_name = %s AND option_value LIKE %s", B2bking_Price_Storage::LOCK_OPTION, $wpdb->esc_like( $token . '|' ) . '%' ) );
	}

	private static function codematrix_b2b_price_storage_job_lock_status() {
		global $wpdb;
		$value = $wpdb->get_var( $wpdb->prepare( "SELECT option_value FROM {$wpdb->options} WHERE option_name = %s", B2bking_Price_Storage::LOCK_OPTION ) );
		if ( ! $value ) {
			return array( 'locked' => false, 'expires' => 0 );
		}
		$parts = explode( '|', $value );
		return array( 'locked' => true, 'expires' => isset( $parts[1] ) ? (int) $parts[1] : 0 );
	}

	private static function codematrix_b2b_price_storage_job_create_and_test_table( $postmeta_collation ) {
		global $wpdb;
		$table     = B2bking_Price_Storage::table_name();
		$key_collation = self::codematrix_b2b_price_storage_job_table_key_collation( $postmeta_collation );
		$sql = "CREATE TABLE IF NOT EXISTS {$table} (
			product_id BIGINT UNSIGNED NOT NULL,
			customer_key VARCHAR(60) CHARACTER SET ascii COLLATE {$key_collation} NOT NULL,
			regular_price VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NULL,
			sale_price VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NULL,
			tiers VARCHAR(2000) CHARACTER SET ascii COLLATE ascii_bin NULL,
			PRIMARY KEY (product_id, customer_key),
			KEY customer_key (customer_key)
		) ENGINE=InnoDB";
		if ( false === $wpdb->query( $sql ) ) { // phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared
			return new WP_Error( 'create_failed', $wpdb->last_error ? $wpdb->last_error : __( 'The customer price table could not be created.', 'b2bking' ) );
		}
		B2bking_Price_Storage::reset_runtime_cache();
		if ( ! B2bking_Price_Storage::table_exists( true ) ) {
			return new WP_Error( 'create_missing', __( 'The customer price table was not found after creation.', 'b2bking' ) );
		}
		$table_status = $wpdb->get_row( $wpdb->prepare( 'SHOW TABLE STATUS LIKE %s', $wpdb->esc_like( $table ) ), ARRAY_A );
		if ( ! is_array( $table_status ) || ! isset( $table_status['Engine'] ) || 'innodb' !== strtolower( $table_status['Engine'] ) ) {
			return new WP_Error( 'schema_engine_mismatch', __( 'The existing customer price table must use InnoDB.', 'b2bking' ) );
		}

		$columns = $wpdb->get_results( "SHOW FULL COLUMNS FROM {$table}", ARRAY_A ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		$by_name = array();
		foreach ( (array) $columns as $column ) {
			if ( isset( $column['Field'] ) ) {
				$by_name[ $column['Field'] ] = $column;
			}
		}
		foreach ( array( 'product_id', 'customer_key', 'regular_price', 'sale_price', 'tiers' ) as $required ) {
			if ( ! isset( $by_name[ $required ] ) ) {
				return new WP_Error( 'schema_mismatch', __( 'The existing customer price table has an incompatible schema.', 'b2bking' ) );
			}
		}
		$expected_columns = array(
			'product_id'    => array( 'type' => 'bigint unsigned', 'null' => 'NO' ),
			'customer_key'  => array( 'type' => 'varchar(60)', 'null' => 'NO', 'collation' => $key_collation ),
			'regular_price' => array( 'type' => 'varchar(64)', 'null' => 'YES', 'collation' => 'ascii_bin' ),
			'sale_price'    => array( 'type' => 'varchar(64)', 'null' => 'YES', 'collation' => 'ascii_bin' ),
			'tiers'         => array( 'type' => 'varchar(2000)', 'null' => 'YES', 'collation' => 'ascii_bin' ),
		);
		foreach ( $expected_columns as $name => $expected ) {
			$actual      = $by_name[ $name ];
			$actual_type = strtolower( (string) $actual['Type'] );
			$type_ok     = 'product_id' === $name ? (bool) preg_match( '/^bigint(?:\\(\\d+\\))? unsigned$/', $actual_type ) : $actual_type === $expected['type'];
			if ( ! $type_ok || strtoupper( (string) $actual['Null'] ) !== $expected['null'] || ( isset( $expected['collation'] ) && strtolower( (string) $actual['Collation'] ) !== strtolower( $expected['collation'] ) ) ) {
				return new WP_Error( 'schema_mismatch', __( 'The existing customer price table has an incompatible column definition.', 'b2bking' ) );
			}
		}

		$indexes        = $wpdb->get_results( "SHOW INDEX FROM {$table}", ARRAY_A ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		$primary        = array();
		$customer_index = false;
		foreach ( (array) $indexes as $index ) {
			if ( ! isset( $index['Key_name'], $index['Seq_in_index'], $index['Column_name'] ) ) {
				continue;
			}
			if ( 'PRIMARY' === $index['Key_name'] ) {
				$primary[ (int) $index['Seq_in_index'] ] = $index['Column_name'];
			} elseif ( 'customer_key' === $index['Column_name'] && 1 === (int) $index['Seq_in_index'] && isset( $index['Non_unique'] ) && 1 === (int) $index['Non_unique'] && ( ! array_key_exists( 'Sub_part', $index ) || null === $index['Sub_part'] ) ) {
				$customer_index = true;
			}
		}
		ksort( $primary );
		if ( array_values( $primary ) !== array( 'product_id', 'customer_key' ) ) {
			return new WP_Error( 'schema_mismatch', __( 'The existing customer price table has an incompatible primary key.', 'b2bking' ) );
		}
		if ( ! $customer_index ) {
			return new WP_Error( 'schema_mismatch', __( 'The existing customer price table is missing its customer key index.', 'b2bking' ) );
		}

		$sentinel = '#selftest';
		$inserted = $wpdb->query( $wpdb->prepare( "INSERT INTO {$table} (product_id, customer_key, regular_price) VALUES (0, %s, %s) ON DUPLICATE KEY UPDATE regular_price = VALUES(regular_price)", $sentinel, '17.25' ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		if ( false === $inserted ) {
			return new WP_Error( 'self_test_failed', $wpdb->last_error ? $wpdb->last_error : __( 'The customer price table failed its write self-test.', 'b2bking' ) );
		}
		$value      = $wpdb->get_var( $wpdb->prepare( "SELECT regular_price FROM {$table} WHERE product_id = 0 AND customer_key = %s", $sentinel ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		$read_error = $wpdb->last_error;
		$deleted    = $wpdb->query( $wpdb->prepare( "DELETE FROM {$table} WHERE product_id = 0 AND customer_key = %s", $sentinel ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		$remaining  = $wpdb->get_var( $wpdb->prepare( "SELECT product_id FROM {$table} WHERE product_id = 0 AND customer_key = %s LIMIT 1", $sentinel ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		if ( false === $deleted || $wpdb->last_error || null !== $remaining ) {
			return new WP_Error( 'self_test_cleanup_failed', __( 'The customer price table self-test row could not be removed. No migration was started.', 'b2bking' ) );
		}
		if ( $read_error || '17.25' !== $value ) {
			return new WP_Error( 'self_test_failed', __( 'The customer price table failed its read/write self-test.', 'b2bking' ) );
		}
		return true;
	}

	private static function codematrix_b2b_price_storage_job_postmeta_key_collation() {
		global $wpdb;
		$row = $wpdb->get_row( "SHOW FULL COLUMNS FROM {$wpdb->postmeta} LIKE 'meta_key'", ARRAY_A ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		return isset( $row['Collation'] ) ? strtolower( $row['Collation'] ) : '';
	}

	private static function codematrix_b2b_price_storage_job_supported_collation( $collation ) {
		return (bool) preg_match( '/_(?:ci|bin|cs)$/', (string) $collation );
	}

	private static function codematrix_b2b_price_storage_job_table_key_collation( $postmeta_collation ) {
		return preg_match( '/_(?:bin|cs)$/', (string) $postmeta_collation ) ? 'ascii_bin' : 'ascii_general_ci';
	}

	private static function codematrix_b2b_price_storage_job_forward_bounds() {
		global $wpdb;
		$like = self::codematrix_b2b_price_storage_job_key_like_sql();
		$row  = $wpdb->get_row( "SELECT MIN(meta_id) AS min_id, MAX(meta_id) AS max_id FROM {$wpdb->postmeta} WHERE {$like}", ARRAY_A ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		if ( null === $row && $wpdb->last_error ) {
			throw new RuntimeException( $wpdb->last_error );
		}
		return array( 'min' => isset( $row['min_id'] ) ? (int) $row['min_id'] : 0, 'max' => isset( $row['max_id'] ) ? (int) $row['max_id'] : 0 );
	}

	private static function codematrix_b2b_price_storage_job_key_like_sql() {
		global $wpdb;
		return $wpdb->prepare(
			'(meta_key LIKE %s OR meta_key LIKE %s OR meta_key LIKE %s)',
			$wpdb->esc_like( 'b2bking_regular_price_user_' ) . '%',
			$wpdb->esc_like( 'b2bking_sale_price_user_' ) . '%',
			$wpdb->esc_like( 'b2bking_product_pricetiers_user_' ) . '%'
		);
	}

	public static function table_row_count( $exact = false ) {
		global $wpdb;
		if ( ! B2bking_Price_Storage::table_exists( true ) ) {
			return 0;
		}
		$table = B2bking_Price_Storage::table_name();
		if ( $exact ) {
			return (int) $wpdb->get_var( "SELECT COUNT(*) FROM {$table}" ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		}
		$estimate = $wpdb->get_var( $wpdb->prepare( 'SELECT TABLE_ROWS FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = %s', $table ) );
		if ( null === $estimate ) {
			return 0;
		}
		if ( (int) $estimate < 100000 ) {
			return (int) $wpdb->get_var( "SELECT COUNT(*) FROM {$table}" ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		}
		return (int) $estimate;
	}

	private static function codematrix_b2b_price_storage_job_table_value_count() {
		global $wpdb;
		if ( ! B2bking_Price_Storage::table_exists( true ) ) {
			return 0;
		}
		$table = B2bking_Price_Storage::table_name();
		$count = $wpdb->get_var( "SELECT COALESCE(COUNT(regular_price) + COUNT(sale_price) + COUNT(tiers), 0) FROM {$table}" ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		if ( null === $count && $wpdb->last_error ) {
			throw new RuntimeException( $wpdb->last_error );
		}
		return (int) $count;
	}

	public static function table_has_rows() {
		global $wpdb;
		if ( ! B2bking_Price_Storage::table_exists( true ) ) {
			return false;
		}
		$table = B2bking_Price_Storage::table_name();
		$row   = $wpdb->get_var( "SELECT 1 FROM {$table} LIMIT 1" ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		if ( null === $row && $wpdb->last_error ) {
			throw new RuntimeException( $wpdb->last_error );
		}
		return null !== $row;
	}

	private static function codematrix_b2b_price_storage_job_table_has_rows_or_throw() {
		global $wpdb;
		$table = B2bking_Price_Storage::table_name();
		$row   = $wpdb->get_var( "SELECT 1 FROM {$table} LIMIT 1" ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		if ( null === $row && $wpdb->last_error ) {
			throw new RuntimeException( $wpdb->last_error );
		}
		return null !== $row;
	}

	private static function codematrix_b2b_price_storage_job_clear_product_caches( $product_ids ) {
		foreach ( array_unique( array_map( 'absint', $product_ids ) ) as $product_id ) {
			wp_cache_delete( $product_id, 'post_meta' );
			B2bking_Price_Storage::clear_read_cache( $product_id );
			if ( class_exists( 'WC_Cache_Helper' ) ) {
				WC_Cache_Helper::invalidate_cache_group( 'object_' . $product_id );
			}
		}
	}
}
