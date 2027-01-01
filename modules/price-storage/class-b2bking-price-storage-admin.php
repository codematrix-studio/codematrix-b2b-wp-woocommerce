<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Admin UI for customer price storage.
 */
class B2bking_Price_Storage_Admin {
	const RECOMMENDATION_TRANSIENT = 'b2bking_price_storage_recommendation';
	const DISMISSED_META           = 'b2bking_price_storage_notice_dismissed';

	private static $initialized = false;

	public static function init() {
		if ( self::$initialized ) {
			return;
		}
		self::$initialized = true;

		add_action( 'admin_enqueue_scripts', array( __CLASS__, 'enqueue' ) );
		add_action( 'admin_notices', array( __CLASS__, 'render_notice' ) );
		add_action( 'b2bking_tools_cache_system_end', array( __CLASS__, 'render_section' ) );

		$actions = array( 'status', 'analyze', 'optimize', 'resume', 'run_step', 'move_back', 'dismiss' );
		foreach ( $actions as $action ) {
			add_action( 'wp_ajax_b2bking_price_storage_' . $action, array( __CLASS__, 'ajax_' . $action ) );
		}
	}

	public static function enqueue() {
		if ( ! self::codematrix_b2b_price_storage_admin_is_supported_screen() ) {
			return;
		}

		$recommendation = self::codematrix_b2b_price_storage_admin_recommendation();
		$base           = plugin_dir_url( __FILE__ );
		wp_enqueue_style( 'b2bking-price-storage', $base . 'price-storage.css', array(), B2BKING_VERSION );
		wp_enqueue_script( 'b2bking-price-storage', $base . 'price-storage.js', array(), B2BKING_VERSION, true );
		wp_localize_script(
			'b2bking-price-storage',
			'b2bkingPriceStorage',
			array(
				'ajaxUrl'       => admin_url( 'admin-ajax.php' ),
				'nonce'         => wp_create_nonce( 'b2bking_price_storage' ),
				'status'        => B2bking_Price_Storage_Job::status(),
				'recommended'   => ! empty( $recommendation['recommended'] ),
				'countLabel'    => isset( $recommendation['count_label'] ) ? $recommendation['count_label'] : '',
				'countBounded'  => ! empty( $recommendation['bounded'] ),
				'dismissed'     => (bool) get_user_meta( get_current_user_id(), self::DISMISSED_META, true ),
				'canRun'        => current_user_can( 'manage_options' ),
				'toolsUrl'      => admin_url( 'admin.php?page=b2bking_tools&tab=caches' ),
				'docsUrl'       => 'https://b2bkingplugin.com/docs/customer-price-lists/',
				'failedMessage' => __( 'The request failed. Please try again.', 'b2bking' ),
			)
		);
	}

	private static function codematrix_b2b_price_storage_admin_recommendation( $refresh = false ) {
		$value = $refresh ? false : get_transient( self::RECOMMENDATION_TRANSIENT );
		if ( ! is_array( $value ) ) {
			$analysis = B2bking_Price_Storage_Job::analyze();
			$value    = array(
				'recommended' => ! empty( $analysis['recommended'] ),
				'count_label'  => isset( $analysis['count_label'] ) ? $analysis['count_label'] : '',
				'bounded'      => ! empty( $analysis['bounded'] ),
			);
			set_transient( self::RECOMMENDATION_TRANSIENT, $value, WEEK_IN_SECONDS );
		}
		return $value;
	}

	private static function codematrix_b2b_price_storage_admin_is_supported_screen() {
		$screen = get_current_screen();
		if ( ! $screen ) {
			return false;
		}
		$screens = array(
			'toplevel_page_b2bking',
			'b2bking_page_b2bking_tools',
			strtolower( esc_html__( 'b2bking', 'b2bking' ) ) . '_page_b2bking_tools',
		);
		return in_array( $screen->id, $screens, true );
	}

	public static function render_notice() {
		if ( ! self::codematrix_b2b_price_storage_admin_is_supported_screen() ) {
			return;
		}
		?>
		<div id="b2bps-notice" hidden>
			<div class="b2bps-sn-icon"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z"/></svg></div>
			<div class="b2bps-sn-text"><strong>Your store has a large number of customer prices.</strong> Optimizing how they're stored makes product pages load faster.</div>
			<a class="b2bps-sn-button" href="<?php echo esc_url( admin_url( 'admin.php?page=b2bking_tools&tab=caches' ) ); ?>">Optimize price storage</a>
			<button type="button" class="b2bps-sn-dismiss" aria-label="Dismiss">&times;</button>
		</div>
		<?php
	}

	public static function render_section() {
		?>
		<div id="b2bps">
			<div id="b2bps-section" hidden>
				<h3>Customer Price Storage</h3>
				<p id="b2bps-intro"></p>

				<div class="b2bps-row">
					<span id="b2bps-status"></span>
					<button type="button" class="b2bps-btn" id="b2bps-optimize"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z"/></svg> Optimize</button>
					<button type="button" class="b2bps-link" id="b2bps-view" hidden>View progress</button>
					<button type="button" class="b2bps-link" id="b2bps-back" hidden>Switch back</button>
				</div>
			</div>

			<div class="b2bps-modal" id="b2bps-modal" hidden>
				<div class="b2bps-box" role="dialog" aria-modal="true" aria-label="Customer price storage">
					<button type="button" class="b2bps-x" data-close aria-label="Close">&times;</button>

					<div class="b2bps-step" data-step="checking">
						<div class="b2bps-spinner"></div>
						<h2>Checking your customer prices&hellip;</h2>
					</div>

					<div class="b2bps-step" data-step="confirm">
						<h2><span id="b2bps-count"></span> customer prices found</h2>
						<p>This can take from a few minutes to several hours, depending on your store and hosting. It runs in the background and your store stays online.</p>
						<p class="b2bps-note">Before you start, back up your database or site, and pause any ERP sync or price imports until it's done.</p>
						<div class="b2bps-actions">
							<button type="button" class="b2bps-btn" data-go="optimize">Start</button>
							<button type="button" class="b2bps-btn b2bps-btn-ghost" data-close>Cancel</button>
						</div>
					</div>

					<div class="b2bps-step" data-step="progress">
						<h2 id="b2bps-progress-title">Optimizing&hellip;</h2>
						<div class="b2bps-bar"><div id="b2bps-bar"></div></div>
						<p class="b2bps-progress-text"><strong id="b2bps-pct">0%</strong> <span id="b2bps-eta"></span></p>
						<p class="b2bps-muted">You can close this window. It keeps running in the background.</p>
						<div class="b2bps-actions">
							<button type="button" class="b2bps-btn b2bps-btn-ghost" data-close>Close</button>
						</div>
					</div>

					<div class="b2bps-step" data-step="done">
						<div class="b2bps-icon b2bps-icon-ok"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></div>
						<h2 id="b2bps-done-title">Done</h2>
						<p id="b2bps-done-text"></p>
						<div class="b2bps-actions">
							<button type="button" class="b2bps-btn" data-close>Close</button>
						</div>
					</div>

					<div class="b2bps-step" data-step="error">
						<div class="b2bps-icon b2bps-icon-err">!</div>
						<h2 id="b2bps-error-title">Couldn't optimize. Nothing was changed.</h2>
						<p id="b2bps-error-description">Your host may need to allow creating database tables. All prices are exactly as before.</p>
						<code id="b2bps-error"></code>
						<div class="b2bps-actions">
							<button type="button" class="b2bps-btn b2bps-btn-ghost" data-close>Close</button>
						</div>
					</div>

					<div class="b2bps-step" data-step="restore">
						<h2>Switch back to standard storage?</h2>
						<p>Customer prices will move back to product meta. This can take from a few minutes to several hours, depending on your store and hosting.</p>
						<div class="b2bps-actions">
							<button type="button" class="b2bps-btn" data-go="restore">Switch back</button>
							<button type="button" class="b2bps-btn b2bps-btn-ghost" data-close>Cancel</button>
						</div>
					</div>
				</div>
			</div>
		</div>
		<?php
	}

	private static function codematrix_b2b_price_storage_admin_get_post_scalar( $key ) {
		if ( ! isset( $_POST[ $key ] ) ) {
			return '';
		}
		if ( ! is_scalar( $_POST[ $key ] ) ) {
			return null;
		}
		return (string) wp_unslash( $_POST[ $key ] );
	}

	private static function codematrix_b2b_price_storage_admin_authorize( $write = false ) {
		$nonce = self::codematrix_b2b_price_storage_admin_get_post_scalar( 'nonce' );
		if ( null === $nonce || '' === $nonce || ! wp_verify_nonce( $nonce, 'b2bking_price_storage' ) ) {
			wp_send_json_error( array( 'message' => __( 'Security check failed.', 'b2bking' ) ), 403 );
		}
		$capability = $write ? 'manage_options' : apply_filters( 'b2bking_backend_capability_needed', 'manage_woocommerce' );
		if ( ! current_user_can( $capability ) ) {
			wp_send_json_error( array( 'message' => __( 'You do not have permission to perform this action.', 'b2bking' ) ), 403 );
		}
	}

	private static function codematrix_b2b_price_storage_admin_send_result( $result ) {
		if ( is_wp_error( $result ) ) {
			wp_send_json_error( array( 'message' => $result->get_error_message(), 'code' => $result->get_error_code() ) );
		}
		wp_send_json_success( $result );
	}

	public static function ajax_status() {
		self::codematrix_b2b_price_storage_admin_authorize();
		self::codematrix_b2b_price_storage_admin_send_result( B2bking_Price_Storage_Job::status() );
	}

	public static function ajax_analyze() {
		self::codematrix_b2b_price_storage_admin_authorize();
		$analysis = B2bking_Price_Storage_Job::analyze();
		set_transient(
			self::RECOMMENDATION_TRANSIENT,
			array(
				'recommended' => ! empty( $analysis['recommended'] ),
				'count_label'  => isset( $analysis['count_label'] ) ? $analysis['count_label'] : '',
				'bounded'      => ! empty( $analysis['bounded'] ),
			),
			WEEK_IN_SECONDS
		);
		self::codematrix_b2b_price_storage_admin_send_result( $analysis );
	}

	public static function ajax_optimize() {
		self::codematrix_b2b_price_storage_admin_authorize( true );
		$analysis = B2bking_Price_Storage_Job::analyze();
		if ( $analysis['count'] > 0 ) {
			$confirmed = '1' === self::codematrix_b2b_price_storage_admin_get_post_scalar( 'backup' ) && '1' === self::codematrix_b2b_price_storage_admin_get_post_scalar( 'paused' ) && '1' === self::codematrix_b2b_price_storage_admin_get_post_scalar( 'downgrade' );
			if ( ! $confirmed ) {
				wp_send_json_error( array( 'message' => __( 'Confirm the backup, paused integrations and downgrade warning before optimizing.', 'b2bking' ) ) );
			}
		}
		self::codematrix_b2b_price_storage_admin_send_result( B2bking_Price_Storage_Job::start_optimize() );
	}

	public static function ajax_run_step() {
		self::codematrix_b2b_price_storage_admin_authorize( true );
		self::codematrix_b2b_price_storage_admin_send_result( B2bking_Price_Storage_Job::run_slice( 8.0, 'browser' ) );
	}

	public static function ajax_resume() {
		self::codematrix_b2b_price_storage_admin_authorize( true );
		self::codematrix_b2b_price_storage_admin_send_result( B2bking_Price_Storage_Job::resume() );
	}

	public static function ajax_move_back() {
		self::codematrix_b2b_price_storage_admin_authorize( true );
		if ( '1' !== self::codematrix_b2b_price_storage_admin_get_post_scalar( 'confirmed' ) ) {
			wp_send_json_error( array( 'message' => __( 'Confirm that you want to switch back to standard storage.', 'b2bking' ) ) );
		}
		$job = B2bking_Price_Storage_Job::get_job( true );
		if ( B2bking_Price_Storage::STATE_RESTORING === B2bking_Price_Storage::get_state( true ) && 'error' === $job['status'] ) {
			self::codematrix_b2b_price_storage_admin_send_result( B2bking_Price_Storage_Job::resume() );
		}
		self::codematrix_b2b_price_storage_admin_send_result( B2bking_Price_Storage_Job::start_restore() );
	}

	public static function ajax_dismiss() {
		self::codematrix_b2b_price_storage_admin_authorize();
		update_user_meta( get_current_user_id(), self::DISMISSED_META, 1 );
		self::codematrix_b2b_price_storage_admin_send_result( array( 'dismissed' => true ) );
	}
}
