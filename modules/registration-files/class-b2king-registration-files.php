<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Protected storage for B2BKing registration files.
 *
 * New registration uploads are encrypted into uploads/b2bking-protected/ and recorded as private
 * b2bking_reg_file posts. The post ID is the integer B2BKing already stores in user meta, so the
 * existing upload, download and CRM code only hands off to this class. Older attachments are
 * converted in place (same ID) by the Registration Files tool in Tools > Cache & System, which is
 * shown only while such files exist.
 *
 * Purchase Order documents and quote request files use the same storage. They are "shared" files: the people
 * who receive the order or quote open them through a signed link, so they never get a public uploads URL.
 *
 * File format (every backend writes and reads the same bytes):
 * - header: "B2BKSF", version 1, algorithm 1, chunk size (uint32 BE), key id (8 bytes), salt (32 bytes)
 * - body:   ChaCha20-Poly1305 IETF (RFC 8439) per chunk; key = HKDF-SHA256(site key, salt),
 *           nonce = 11-byte big-endian chunk counter + final-chunk flag, associated data = header.
 * Backends: native sodium, OpenSSL on PHP 8.2+ (only when byte-identical to sodium_compat), and the
 * sodium_compat library bundled with WordPress, which can read every file on any host.
 *
 * To store new registration uploads as regular media instead:
 * add_filter( 'b2bking_protect_registration_files', '__return_false' );
 */
class B2bking_Registration_Files {
	const POST_TYPE     = 'b2bking_reg_file';
	const TITLE         = 'Registration file';
	const DIR           = 'b2bking-protected';
	const KEY_OPTION    = 'b2bking_registration_files_key';
	const JOB_OPTION    = 'b2bking_registration_files_job';
	const LOCK_OPTION   = 'b2bking_registration_files_lock';
	const COUNT_CACHE   = 'b2bking_registration_files_count';
	const TICK_HOOK     = 'b2bking_registration_files_tick';
	const WATCHDOG_HOOK = 'b2bking_registration_files_watchdog';
	const CLEANUP_HOOK  = 'b2bking_registration_files_cleanup';
	const KEY_MISSING   = 'b2bking_registration_files_key_missing';
	const GROUP         = 'b2bking-registration-files';
	const MAGIC         = 'B2BKSF';
	const HEADER_BYTES  = 52;
	const CHUNK_BYTES   = 1048576;
	const SLOW_LIMIT    = 524288; // Most bytes one upload request encrypts when only the pure-PHP implementation is available.

	private static $backend = null;
	private static $key     = null;
	private static $dir     = null;
	private static $visible = null;
	private static $beat    = 0;
	private static $slow    = 0; // Bytes this request has encrypted for uploads with the pure-PHP implementation.
	private static $reason  = '';

	public static function init() {
		add_action( 'init', array( __CLASS__, 'register_post_type' ) );
		add_action( 'before_delete_post', array( __CLASS__, 'before_delete_post' ), 10, 2 );
		add_filter( 'b2bking_download_file_go_to', array( __CLASS__, 'download_mode' ), PHP_INT_MAX );
		add_action( self::TICK_HOOK, array( __CLASS__, 'tick' ) );
		add_action( self::WATCHDOG_HOOK, array( __CLASS__, 'watchdog' ) );
		add_action( self::CLEANUP_HOOK, array( __CLASS__, 'cleanup' ) );

		// Older B2BKing uploads that are still regular media: no attachment page, slug redirect or oEmbed for visitors.
		add_action( 'template_redirect', array( __CLASS__, 'guard_attachment_page' ), 0 );
		add_filter( 'redirect_canonical', array( __CLASS__, 'guard_redirect' ) );
		add_filter( 'oembed_request_post_id', array( __CLASS__, 'guard_oembed' ) );

		if ( is_admin() ) {
			add_action( 'admin_enqueue_scripts', array( __CLASS__, 'enqueue' ) );
			add_action( 'b2bking_tools_cache_system_end', array( __CLASS__, 'render_section' ) );
			foreach ( array( 'status', 'start', 'run_step' ) as $action ) {
				add_action( 'wp_ajax_b2bking_registration_files_' . $action, array( __CLASS__, 'ajax_' . $action ) );
			}
			add_action( 'wp_ajax_b2bking_file', array( __CLASS__, 'serve_shared' ) );
			add_action( 'wp_ajax_nopriv_b2bking_file', array( __CLASS__, 'serve_shared' ) );
			add_action( 'wp_ajax_b2bking_crm_remove_file', array( __CLASS__, 'crm_remove' ), 1 );
			add_action( 'admin_post_b2bking_registration_files_new_key', array( __CLASS__, 'new_key' ) );
			$autoloaded = wp_load_alloptions(); // The flag is autoloaded, so checking it costs no query.
			if ( ! empty( $autoloaded[ self::KEY_MISSING ] ) ) {
				add_action( 'admin_notices', array( __CLASS__, 'key_notice' ) );
			}
		}
	}

	public static function enabled() {
		return (bool) apply_filters( 'b2bking_protect_registration_files', true );
	}

	/**
	 * Check protected storage before a registration form creates the customer.
	 *
	 * @param int $size Total bytes submitted by the registration form.
	 * @return bool
	 */
	public static function can_accept_upload( $size ) {
		if ( ! self::enabled() ) {
			return true;
		}
		$size = max( 0, (int) $size );
		if ( ! self::ready( $size, false ) ) {
			self::log( 'A protected registration upload was rejected during preflight (reason: ' . self::$reason . ').' );
			return false;
		}
		if ( 'php' === self::backend() && self::$slow + $size > self::SLOW_LIMIT ) {
			self::$reason = 'slow_backend_budget';
			self::log( 'A protected registration upload was rejected during preflight (reason: ' . self::$reason . ').' );
			return false;
		}
		return true;
	}

	public static function register_post_type() {
		register_post_type(
			self::POST_TYPE,
			array(
				'label'               => 'Registration files',
				'public'              => false,
				'publicly_queryable'  => false,
				'exclude_from_search' => true,
				'show_ui'             => false,
				'show_in_menu'        => false,
				'show_in_nav_menus'   => false,
				'show_in_admin_bar'   => false,
				'show_in_rest'        => false,
				'query_var'           => false,
				'rewrite'             => false,
				'can_export'          => false,
				'delete_with_user'    => true,
				'supports'            => array( 'author' ),
			)
		);
	}

	/*
	 * Hand-offs from existing B2BKing code
	 */

	/**
	 * Drop-in for media_handle_upload() at the registration, Purchase Order ('po') and quote ('quote') upload call sites.
	 *
	 * @return int|WP_Error
	 */
	public static function handle_upload( $file_id, $post_id = 0, $overrides = array( 'test_form' => false ), $context = 'registration' ) {
		$id = self::store_upload( $file_id, $post_id, $overrides, $context );
		// An anonymous checkout upload is tied to this browser, so only it can use the file ID it gets back (see claim()).
		if ( is_int( $id ) && $id && ! get_current_user_id() && 'quote' !== $context ) {
			$uploader = self::uploader_hash( true );
			if ( '' === $uploader ) {
				// Without a browser token, the guest cannot claim this file on the next request.
				wp_delete_post( $id, true );
				self::log( 'An anonymous protected upload was rejected because its browser session cookie could not be set.' );
				return new WP_Error( 'b2bking_protected_upload_session', __( 'The secure upload session could not be started. Please reload the page and try again.', 'b2bking' ) );
			}
			update_post_meta( $id, '_b2bking_rf_uploader', $uploader );
			if ( self::record( $id ) ) {
				self::schedule_cleanup();
			}
		}
		if ( is_int( $id ) && $id && 'quote' === $context && ( self::record( $id ) || 'attachment' === get_post_type( $id ) ) ) {
			self::schedule_cleanup();
		}
		return $id;
	}

	private static function store_upload( $file_id, $post_id, $overrides, $context ) {
		$given  = $overrides;
		$file   = ( isset( $_FILES[ $file_id ] ) && is_array( $_FILES[ $file_id ] ) ) ? $_FILES[ $file_id ] : null; // phpcs:ignore WordPress.Security
		$simple = is_array( $overrides ) && ! array_diff( array_keys( $overrides ), array( 'test_form', 'mimes' ) ) && empty( $overrides['test_form'] );
		$usable = $file
			&& isset( $file['error'], $file['tmp_name'], $file['size'], $file['name'] )
			&& is_int( $file['error'] )
			&& is_string( $file['tmp_name'] )
			&& is_int( $file['size'] )
			&& $file['size'] > 0
			&& is_string( $file['name'] )
			&& UPLOAD_ERR_OK === $file['error']
			&& is_uploaded_file( $file['tmp_name'] );

		// A deliberate opt-out is the only path that stores new files in the public Media Library.
		if ( ! self::enabled() ) {
			return media_handle_upload( $file_id, $post_id, array(), $given );
		}
		if ( ! $simple ) {
			self::log( 'A protected file upload was rejected because it used unsupported upload overrides.' );
			return new WP_Error( 'b2bking_protected_upload_unsupported', __( 'This file cannot be uploaded securely with the current upload settings. Please contact the site administrator.', 'b2bking' ) );
		}
		if ( ! $usable ) {
			return new WP_Error( 'b2bking_protected_upload_invalid', __( 'The file could not be uploaded securely. Please select the file again and retry.', 'b2bking' ) );
		}
		if ( ! self::ready( (int) $file['size'], true ) ) {
			self::log( 'A protected file upload was rejected (context: ' . sanitize_key( $context ) . '; reason: ' . self::$reason . ').' );
			return new WP_Error( 'b2bking_protected_upload_unavailable', __( 'The file could not be stored securely. Please try again later or contact the site administrator.', 'b2bking' ) );
		}

		// Same checks as _wp_handle_upload(), so the prefilter runs once and upload security plugins keep working.
		// The messages are WordPress core strings, so errors match media_handle_upload().
		$file      = apply_filters( 'wp_handle_upload_prefilter', $file );
		$overrides = apply_filters( 'wp_handle_upload_overrides', $overrides, $file );
		if ( isset( $file['error'] ) && ! is_numeric( $file['error'] ) && $file['error'] ) {
			return new WP_Error( 'upload_error', $file['error'] );
		}
		if ( ! empty( $file['error'] ) || empty( $file['tmp_name'] ) || ! is_uploaded_file( $file['tmp_name'] ) ) {
			return new WP_Error( 'upload_error', __( 'Specified file failed upload test.' ) ); // phpcs:ignore WordPress.WP.I18n.MissingArgDomain
		}
		$name = isset( $file['name'] ) ? (string) $file['name'] : '';
		$type = '';
		if ( ! isset( $overrides['test_type'] ) || $overrides['test_type'] ) {
			$check = wp_check_filetype_and_ext( $file['tmp_name'], $name, isset( $overrides['mimes'] ) ? $overrides['mimes'] : null );
			if ( ! empty( $check['proper_filename'] ) ) {
				$name = $check['proper_filename'];
			}
			if ( ( empty( $check['type'] ) || empty( $check['ext'] ) ) && ! current_user_can( 'unfiltered_upload' ) ) {
				return new WP_Error( 'upload_error', __( 'Sorry, you are not allowed to upload this file type.' ) ); // phpcs:ignore WordPress.WP.I18n.MissingArgDomain
			}
			$type = empty( $check['type'] ) ? '' : $check['type'];
		}
		if ( '' === $type ) {
			$type = empty( $file['type'] ) ? 'application/octet-stream' : sanitize_mime_type( $file['type'] );
		}

		$id = self::create( $file['tmp_name'], $name, $type, $context );
		if ( $id ) {
			return $id;
		}

		// Never downgrade a protected upload to a public Media Library attachment.
		self::$reason = 'protected_write_failed';
		self::log( 'A protected file upload was rejected (context: ' . sanitize_key( $context ) . '; reason: ' . self::$reason . ').' );
		return new WP_Error( 'b2bking_protected_upload_failed', __( 'The file could not be stored securely. Please try again later or contact the site administrator.', 'b2bking' ) );
	}

	/**
	 * Serves a protected file for b2bkinghandledownloadrequest, after its nonce and capability checks.
	 * Returns false for every other ID, so the existing code continues unchanged.
	 */
	public static function maybe_serve( $id ) {
		if ( ! self::record( $id ) ) {
			return false;
		}
		$method = isset( $_SERVER['REQUEST_METHOD'] ) ? strtoupper( sanitize_key( wp_unslash( $_SERVER['REQUEST_METHOD'] ) ) ) : 'GET';
		if ( 'POST' === $method && 1 === intval( apply_filters( 'b2bking_download_file_go_to', 0 ) ) ) {
			// This mode returns a URL that the admin script opens directly, so it must not be HTML-encoded.
			echo esc_url_raw( self::download_url( $id, false ) );
			return true;
		}
		self::serve( $id, ! empty( $_GET['inline'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		return true;
	}

	/**
	 * URL and file name for a registration file ID. Older attachments behave exactly as before.
	 */
	public static function file_link( $id, $empty_name = '' ) {
		if ( self::record( $id ) ) {
			return array( self::download_url( $id, true ), self::file_name( $id ) );
		}
		$url = wp_get_attachment_url( $id );
		return array( $url, $url ? wp_basename( $url ) : $empty_name );
	}

	/**
	 * Link for showing a file where B2BKing used wp_get_attachment_url() (orders, emails, quote messages). Shared
	 * files get a signed link; other protected files only a download link for shop managers; older attachments as before.
	 */
	public static function file_url( $id ) {
		if ( ! self::record( $id ) ) {
			return wp_get_attachment_url( $id );
		}
		$key = get_post_meta( $id, '_b2bking_rf_shared', true ) ? self::share_key( $id ) : '';
		if ( '' !== $key ) {
			return add_query_arg( array( 'action' => 'b2bking_file', 'file' => absint( $id ), 'key' => $key ), admin_url( 'admin-ajax.php' ) );
		}
		return current_user_can( apply_filters( 'b2bking_backend_capability_needed', 'manage_woocommerce' ) ) ? self::download_url( $id, true ) : false;
	}

	/**
	 * Accepts a file ID sent back by the browser (checkout registration cookie: 'registration'; Purchase Order field: 'po')
	 * only when it belongs to $user_id, or is a recent anonymous upload made by this same browser, which then becomes
	 * $user_id's. Returns the ID, or 0 for anyone else's file.
	 */
	public static function claim( $value, $user_id, $context = 'registration' ) {
		global $wpdb;
		$id      = absint( $value );
		$post    = $id ? get_post( $id ) : null;
		$user_id = (int) $user_id;
		$record  = self::record( $id );
		if ( ! $post || ( ! $record && ( 'attachment' !== $post->post_type || $post->post_parent ) ) ) {
			return 0;
		}
		// A legacy file shared by registration and a PO keeps both existing references valid.
		$stored_context = $record ? ( get_post_meta( $id, '_b2bking_rf_context', true ) ?: 'registration' ) : '';
		$shared_context_allowed = 'shared' === $stored_context && in_array( $context, array( 'registration', 'po' ), true );
		if ( $record && $stored_context !== $context && ! $shared_context_allowed ) {
			return 0;
		}
		if ( $user_id && (int) $post->post_author === $user_id ) {
			return $id;
		}
		if ( 0 !== (int) $post->post_author || strtotime( $post->post_date_gmt . ' UTC' ) < time() - 2 * DAY_IN_SECONDS ) {
			return 0;
		}
		$uploader = (string) get_post_meta( $id, '_b2bking_rf_uploader', true );
		if ( '' !== $uploader ) {
			$mine = hash_equals( $uploader, self::uploader_hash() );
		} else {
			// Uploaded before uploads were tied to the browser (always a public B2BKing attachment then): the earlier rule.
			$mine = ! $record && self::prefixed_attachment( $id ) && ! self::in_use( $id );
		}
		if ( ! $mine ) {
			return 0;
		}
		if ( $user_id ) {
			$wpdb->update( $wpdb->posts, array( 'post_author' => $user_id ), array( 'ID' => $id ) );
			delete_post_meta( $id, '_b2bking_rf_uploader' );
			clean_post_cache( $id );
		} else {
			update_post_meta( $id, '_b2bking_rf_claimed', 1 ); // A guest order: keep it out of the daily cleanup.
		}
		return $id;
	}

	/**
	 * Name and size of a protected file, or null for any other ID.
	 */
	public static function file_info( $id ) {
		if ( ! self::record( $id ) ) {
			return null;
		}
		return array(
			'name' => self::file_name( $id ),
			'size' => (int) get_post_meta( $id, '_b2bking_rf_size', true ),
		);
	}

	public static function download_mode( $mode ) {
		// Protected files are not in the Media Library, so the "open in Media Library" mode downloads instead.
		return ( 2 === intval( $mode ) && self::enabled() ) ? 0 : $mode;
	}

	public static function before_delete_post( $post_id, $post = null ) {
		$post = $post ? $post : get_post( $post_id );
		if ( ! $post ) {
			return;
		}
		if ( self::POST_TYPE === $post->post_type ) {
			self::delete_path( get_post_meta( $post_id, '_b2bking_rf_path', true ) );
			return;
		}
		if ( 'b2bking_conversation' !== $post->post_type ) {
			return;
		}
		global $wpdb;
		$file_ids = $wpdb->get_col( $wpdb->prepare( "SELECT post_id FROM {$wpdb->postmeta} WHERE meta_key = %s AND meta_value = %s", '_b2bking_rf_quote_conversation', (string) absint( $post_id ) ) );
		foreach ( $file_ids as $file_id ) {
			if ( 'attachment' === get_post_type( $file_id ) ) {
				wp_delete_attachment( (int) $file_id, true );
			} elseif ( self::POST_TYPE === get_post_type( $file_id ) ) {
				wp_delete_post( (int) $file_id, true );
			}
		}
	}

	/**
	 * Serves a shared file (Purchase Order document, quote file) to whoever has its signed link.
	 */
	public static function serve_shared() {
		$id  = isset( $_GET['file'] ) ? absint( $_GET['file'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		$key = isset( $_GET['key'] ) ? sanitize_key( wp_unslash( $_GET['key'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		$ok  = self::record( $id ) && get_post_meta( $id, '_b2bking_rf_shared', true ) && '' !== $key;
		if ( ! $ok || ! hash_equals( self::share_key( $id ), $key ) ) {
			wp_die( esc_html__( 'This file could not be opened.', 'b2bking' ), '', array( 'response' => 404 ) );
		}
		self::serve( $id, true );
		exit;
	}

	/**
	 * Daily: removes abandoned anonymous checkout and verified quote uploads after two days.
	 */
	public static function cleanup() {
		global $wpdb;
		$ids = $wpdb->get_col( $wpdb->prepare( "SELECT p.ID FROM {$wpdb->posts} p INNER JOIN {$wpdb->postmeta} u ON u.post_id = p.ID AND u.meta_key = '_b2bking_rf_uploader' LEFT JOIN {$wpdb->postmeta} c ON c.post_id = p.ID AND c.meta_key = '_b2bking_rf_claimed' WHERE p.post_type = %s AND p.post_author = 0 AND c.meta_id IS NULL AND p.post_date_gmt < %s ORDER BY p.ID ASC LIMIT 200", self::POST_TYPE, gmdate( 'Y-m-d H:i:s', time() - 2 * DAY_IN_SECONDS ) ) );
		// Keep verified quote uploads only when a successfully saved quote message references them.
		$quote_ids = $wpdb->get_col( $wpdb->prepare( "SELECT p.ID FROM {$wpdb->posts} p INNER JOIN {$wpdb->postmeta} q ON q.post_id = p.ID AND q.meta_key = '_b2bking_rf_quote_pending' LEFT JOIN {$wpdb->postmeta} l ON l.post_id = p.ID AND l.meta_key = '_b2bking_rf_quote_linked' WHERE p.post_type IN (%s, %s) AND l.meta_id IS NULL AND p.post_date_gmt < %s ORDER BY p.ID ASC LIMIT 200", self::POST_TYPE, 'attachment', gmdate( 'Y-m-d H:i:s', time() - 2 * DAY_IN_SECONDS ) ) );
		foreach ( $quote_ids as $quote_id ) {
			if ( 'attachment' === get_post_type( $quote_id ) ) {
				wp_delete_attachment( (int) $quote_id, true );
			} else {
				wp_delete_post( (int) $quote_id, true );
			}
		}
		foreach ( $ids as $id ) {
			if ( self::in_use( $id ) ) {
				update_post_meta( $id, '_b2bking_rf_claimed', 1 ); // Used without a claim: leave it out of later runs.
			} else {
				wp_delete_post( $id, true );
			}
		}
	}

	/**
	 * Hash of this browser's anonymous-upload token (a random cookie), or '' when there is none. With $create, sets one.
	 */
	private static function uploader_hash( $create = false ) {
		$name  = 'b2bking_rf_uploader';
		$token = isset( $_COOKIE[ $name ] ) ? sanitize_key( wp_unslash( $_COOKIE[ $name ] ) ) : '';
		if ( ! preg_match( '/^[a-f0-9]{32}$/', $token ) ) {
			$token = ( $create && ! headers_sent() ) ? self::token() : '';
			if ( '' === $token ) {
				return '';
			}
			if ( ! setcookie( $name, $token, array( 'expires' => time() + 2 * DAY_IN_SECONDS, 'path' => COOKIEPATH ? COOKIEPATH : '/', 'domain' => COOKIE_DOMAIN, 'secure' => is_ssl(), 'httponly' => true, 'samesite' => 'Lax' ) ) ) {
				return '';
			}
			$_COOKIE[ $name ] = $token;
		}
		return hash( 'sha256', 'b2bking-uploader|' . $token );
	}

	private static function schedule_cleanup() {
		if ( self::background() ) {
			if ( false === as_next_scheduled_action( self::CLEANUP_HOOK, array(), self::GROUP ) ) {
				as_schedule_recurring_action( time() + DAY_IN_SECONDS, DAY_IN_SECONDS, self::CLEANUP_HOOK, array(), self::GROUP, true );
			}
		} elseif ( ! wp_next_scheduled( self::CLEANUP_HOOK ) ) {
			wp_schedule_event( time() + DAY_IN_SECONDS, 'daily', self::CLEANUP_HOOK );
		}
	}

	/*
	 * Older uploads that are still regular media
	 */

	private static function guarded( $id ) {
		return $id && self::prefixed_attachment( $id ) && ! current_user_can( apply_filters( 'b2bking_backend_capability_needed', 'manage_woocommerce' ) );
	}

	public static function guard_attachment_page() {
		global $wp_query;
		if ( is_attachment() && self::guarded( get_queried_object_id() ) ) {
			$wp_query->set_404();
			status_header( 404 );
			nocache_headers();
		}
	}

	/**
	 * ?p=, ?page_id= and ?attachment_id= requests would otherwise redirect to the file's address.
	 */
	public static function guard_redirect( $redirect_url ) {
		$id = max( absint( get_query_var( 'p' ) ), absint( get_query_var( 'page_id' ) ), absint( get_query_var( 'attachment_id' ) ) );
		return self::guarded( $id ) ? false : $redirect_url;
	}

	public static function guard_oembed( $post_id ) {
		return self::guarded( $post_id ) ? 0 : $post_id;
	}

	/**
	 * CRM "Registration Files" delete button. Runs before B2BKing's own handler, which then answers the request.
	 */
	public static function crm_remove() {
		global $wpdb;
		if ( empty( $_POST['registration'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Missing
			return; // The "Uploaded Files" list only unlinks; B2BKing's own handler does that.
		}
		$id      = isset( $_POST['attachment_id'] ) ? absint( $_POST['attachment_id'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification.Missing
		$user_id = isset( $_POST['user_id'] ) ? absint( $_POST['user_id'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification.Missing
		$raw_security = isset( $_REQUEST['security'] ) ? wp_unslash( $_REQUEST['security'] ) : '';
		if ( ! $id || ! $user_id || ! is_scalar( $raw_security ) || ! wp_verify_nonce( (string) $raw_security, 'b2bking_security_nonce' ) || ! current_user_can( apply_filters( 'b2bking_backend_capability_needed', 'manage_woocommerce' ) ) ) {
			wp_send_json_error();
		}
		$fields = array_filter( array_map( 'intval', explode( ',', (string) get_user_meta( $user_id, 'b2bking_custom_fields_string', true ) ) ) );
		$custom = array_flip( $wpdb->get_col( "SELECT ID FROM {$wpdb->posts} WHERE post_type = 'b2bking_custom_field'" ) );
		$found  = false;
		foreach ( $fields as $field ) {
			if ( 'file' !== get_post_meta( $field, 'b2bking_custom_field_field_type', true ) ) {
				continue;
			}
			// Multiple files are stored as field ID + index (read until the first gap) plus the last file under the field key.
			// An index key that is another field's own key (field 12 + index 3 = field 123) is that field's value, not a file.
			$base = 'b2bking_custom_field_' . $field;
			$list = array();
			for ( $i = 0; $i < 50 && ! isset( $custom[ $field . $i ] ); $i++ ) {
				$value = intval( get_user_meta( $user_id, $base . $i, true ) );
				if ( ! $value || ! in_array( get_post_type( $value ), array( self::POST_TYPE, 'attachment' ), true ) ) {
					break;
				}
				$list[] = $value;
			}
			$kept = array_values( array_diff( $list, array( $id ) ) );
			if ( count( $kept ) !== count( $list ) ) {
				foreach ( $list as $i => $unused ) {
					delete_user_meta( $user_id, $base . $i );
				}
				foreach ( $kept as $i => $kept_id ) {
					update_user_meta( $user_id, $base . $i, $kept_id );
				}
				$found = true;
			}
			if ( intval( get_user_meta( $user_id, $base, true ) ) === $id ) {
				$kept ? update_user_meta( $user_id, $base, end( $kept ) ) : delete_user_meta( $user_id, $base );
				$found = true;
			}
		}
		if ( ! $found ) {
			wp_send_json_error(); // Not one of this customer's registration files: nothing was deleted.
		}
		// A file ID may be shared by more than one customer or referenced by an order.
		// Delete the physical record only after the current user's reference has been removed
		// and no remaining registration-field or Purchase Order reference uses this ID.
		try {
			$in_use = self::in_use( $id );
		} catch ( Throwable $error ) {
			self::log( 'A registration file was retained because its remaining references could not be checked.' );
			wp_send_json_error();
		}
		if ( ! $in_use ) {
			if ( self::record( $id ) ) {
				wp_delete_post( $id, true );
			} elseif ( 'attachment' === get_post_type( $id ) && ! wp_get_post_parent_id( $id ) ) {
				wp_delete_attachment( $id, true );
			}
		}
		// B2BKing's own handler runs next and answers the request.
	}

	/*
	 * Storage
	 */

	private static function record( $id ) {
		$id   = absint( $id );
		$post = $id ? get_post( $id ) : null;
		return ( $post && self::POST_TYPE === $post->post_type ) ? $post : null;
	}

	/**
	 * An unattached media file named with the B2BKing upload prefix (an older or standard B2BKing upload).
	 */
	private static function prefixed_attachment( $id ) {
		$prefix = (string) apply_filters( 'b2bking_uploaded_file_prefix', 'b2bking-' );
		$post   = get_post( $id );
		if ( '' === $prefix || ! $post || 'attachment' !== $post->post_type || $post->post_parent ) {
			return false;
		}
		return 1 === preg_match( '/^' . preg_quote( $prefix, '/' ) . '[A-Za-z0-9]{8}-/', wp_basename( (string) get_post_meta( $id, '_wp_attached_file', true ) ) );
	}

	/**
	 * Whether an account or order refers to this file ID.
	 */
	private static function in_use( $id ) {
		global $wpdb;
		$id   = (string) absint( $id );
		$keys = self::field_keys(); // Only file fields: other fields can hold any number (postcodes, phone numbers).
		if ( $keys ) {
			$reference = $wpdb->get_var( $wpdb->prepare( "SELECT umeta_id FROM {$wpdb->usermeta} WHERE meta_key IN (" . implode( ',', array_fill( 0, count( $keys ), '%s' ) ) . ') AND meta_value = %s LIMIT 1', array_merge( $keys, array( $id ) ) ) ); // phpcs:ignore WordPress.DB.PreparedSQLPlaceholders
			if ( $wpdb->last_error ) {
				throw new RuntimeException( __( 'Registration file references could not be checked.', 'b2bking' ) );
			}
			if ( $reference ) {
				return true;
			}
		}
		return self::is_po_reference( $id );
	}
	private static function is_po_reference( $id ) {
		global $wpdb;
		$id = (string) absint( $id );
		if ( '' === $id || '0' === $id ) {
			return false;
		}
		$classic_reference = $wpdb->get_var( $wpdb->prepare( "SELECT meta_id FROM {$wpdb->postmeta} WHERE meta_key = 'po_document_attachment_id' AND meta_value = %s LIMIT 1", $id ) );
		if ( $wpdb->last_error ) {
			throw new RuntimeException( __( 'Purchase Order file references could not be checked.', 'b2bking' ) );
		}
		if ( $classic_reference ) {
			return true;
		}
		$orders = self::orders_meta_table();
		if ( ! $orders ) {
			return false;
		}
		$hpos_reference = $wpdb->get_var( $wpdb->prepare( "SELECT id FROM {$orders} WHERE meta_key = 'po_document_attachment_id' AND meta_value = %s LIMIT 1", $id ) ); // phpcs:ignore WordPress.DB.PreparedSQLInterpolatedNotPrepared
		if ( $wpdb->last_error ) {
			throw new RuntimeException( __( 'HPOS Purchase Order file references could not be checked.', 'b2bking' ) );
		}
		return (bool) $hpos_reference;
	}
	/**
	 * Whether a legacy attachment URL is embedded in a saved conversation message.
	 */
	private static function is_quote_reference( $id ) {
		global $wpdb;
		$guid = get_post_field( 'guid', $id );
		if ( ! is_string( $guid ) || '' === $guid ) {
			return false;
		}
		$reference = $wpdb->get_var(
			$wpdb->prepare(
				"SELECT m.meta_id
				FROM {$wpdb->postmeta} m
				INNER JOIN {$wpdb->posts} c ON c.ID = m.post_id AND c.post_type = 'b2bking_conversation'
				WHERE m.meta_key LIKE 'b2bking_conversation_message_%'
				AND m.meta_value LIKE %s
				LIMIT 1",
				'%' . $wpdb->esc_like( $guid ) . '%'
			)
		);
		if ( $wpdb->last_error ) {
			throw new RuntimeException( __( 'Legacy quote file references could not be checked.', 'b2bking' ) );
		}
		return (bool) $reference;
	}

	private static function orders_meta_table() {
		global $wpdb;
		static $table = null;
		if ( null === $table ) {
			$name  = $wpdb->prefix . 'wc_orders_meta';
			$found = $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $wpdb->esc_like( $name ) ) );
			if ( $wpdb->last_error ) {
				throw new RuntimeException( __( 'The Purchase Order storage table could not be checked.', 'b2bking' ) );
			}
			$table = $name === $found ? $name : '';
		}
		return $table;
	}
	private static function share_key( $id ) {
		$key = self::site_key();
		return $key ? substr( hash_hmac( 'sha256', 'b2bking-shared-file|' . absint( $id ) . '|' . get_post_meta( $id, '_b2bking_rf_path', true ), $key ), 0, 32 ) : '';
	}

	private static function file_name( $id ) {
		$name = (string) get_post_meta( $id, '_b2bking_rf_name', true );
		return '' !== $name ? $name : 'file';
	}

	private static function display_name( $name ) {
		$name   = wp_basename( (string) $name );
		$prefix = (string) apply_filters( 'b2bking_uploaded_file_prefix', 'b2bking-' );
		if ( '' !== $prefix ) {
			$name = preg_replace( '/^' . preg_quote( $prefix, '/' ) . '[A-Za-z0-9]{8}-/', '', $name );
		}
		$name = sanitize_file_name( $name );
		return '' !== $name ? $name : 'file';
	}

	private static function download_url( $id, $inline ) {
		$args = array(
			'action'     => 'b2bkinghandledownloadrequest',
			'security'   => wp_create_nonce( 'b2bking_security_nonce' ),
			'attachment' => absint( $id ),
		);
		if ( $inline ) {
			$args['inline'] = 1;
		}
		return add_query_arg( $args, admin_url( 'admin-ajax.php' ) );
	}

	private static function create( $source, $name, $type, $context = 'registration' ) {
		$token = self::token();
		$size  = '' === $token ? false : self::store( $source, $token );
		if ( false === $size ) {
			return 0;
		}
		$context = in_array( $context, array( 'po', 'quote' ), true ) ? $context : 'registration';
		$id      = wp_insert_post(
			array(
				'post_type'      => self::POST_TYPE,
				'post_status'    => 'private',
				'post_title'     => self::TITLE,
				'post_name'      => 'rf-' . $token,
				'post_mime_type' => $type,
				'post_author'    => get_current_user_id(),
				'comment_status' => 'closed',
				'ping_status'    => 'closed',
				'meta_input'     => array(
					'_b2bking_rf_path'    => self::relative( $token ),
					'_b2bking_rf_name'    => self::display_name( $name ),
					'_b2bking_rf_size'    => $size,
					'_b2bking_rf_context' => $context,
					'_b2bking_rf_shared'  => 'registration' === $context ? '' : 1,
				),
			),
			true
		);
		if ( is_wp_error( $id ) || ! $id ) {
			self::delete_path( self::relative( $token ) );
			return 0;
		}
		return (int) $id;
	}

	/**
	 * Encrypts $source into the protected folder and checks the result by decrypting it. Returns the original size or false.
	 */
	private static function store( $source, $token, $heartbeat = null ) {
		$dir = self::storage_dir();
		if ( ! $dir ) {
			return false;
		}
		$target = $dir . '/' . $token . '.bin';
		$part   = $target . '.part';
		$result = self::encrypt_file( $source, $part, $heartbeat );
		if ( $result && hash_equals( $result['hash'], (string) self::plain_hash( $part, $result['size'], $heartbeat ) ) && @rename( $part, $target ) ) { // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged
			return $result['size'];
		}
		@unlink( $part ); // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged
		return false;
	}

	private static function relative( $token ) {
		return self::DIR . '/' . $token . '.bin';
	}

	private static function absolute( $relative ) {
		if ( ! is_string( $relative ) || ! preg_match( '#^' . self::DIR . '/[a-f0-9]{32}\.bin$#', $relative ) ) {
			return false;
		}
		$uploads = wp_upload_dir( null, false );
		return empty( $uploads['basedir'] ) ? false : trailingslashit( $uploads['basedir'] ) . $relative;
	}

	/**
	 * Deletes an encrypted file and any half-written copy of it.
	 */
	private static function delete_path( $relative ) {
		$file = self::absolute( $relative );
		if ( $file ) {
			@unlink( $file ); // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged
			@unlink( $file . '.part' ); // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged
		}
	}

	private static function token() {
		try {
			return bin2hex( random_bytes( 16 ) );
		} catch ( Throwable $e ) {
			return '';
		}
	}

	private static function storage_dir() {
		if ( null === self::$dir ) {
			self::$dir = false;
			$uploads   = wp_upload_dir( null, false );
			if ( empty( $uploads['error'] ) && ! empty( $uploads['basedir'] ) ) {
				$dir = trailingslashit( $uploads['basedir'] ) . self::DIR;
				if ( wp_mkdir_p( $dir ) && wp_is_writable( $dir ) ) {
					if ( ! file_exists( $dir . '/index.php' ) ) {
						@file_put_contents( $dir . '/index.php', "<?php\n// Silence is golden.\n" ); // phpcs:ignore
					}
					self::$dir = $dir;
				}
			}
		}
		return self::$dir;
	}

	/**
	 * Whether $size bytes can be protected now. An upload ($upload) keeps the visitor waiting, so with only the pure-PHP
	 * implementation all uploads in one request share SLOW_LIMIT. The background job has no visitor waiting and no such limit.
	 */
	private static function ready( $size, $upload = false ) {
		$dir = self::storage_dir();
		if ( ! $dir || ! self::site_key() || ! self::backend() ) {
			self::$reason = 'storage_unavailable';
			return false;
		}
		$free = function_exists( 'disk_free_space' ) ? @disk_free_space( $dir ) : false; // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged
		if ( false !== $free && $free <= $size + 4 * self::CHUNK_BYTES ) {
			self::$reason = 'low_disk_space';
			return false;
		}
		if ( $upload && 'php' === self::backend() ) {
			if ( self::$slow + $size > self::SLOW_LIMIT ) {
				self::$reason = 'slow_backend_budget';
				return false;
			}
			self::$slow += $size;
		}
		return true;
	}

	/*
	 * Encryption
	 */

	private static function site_key() {
		global $wpdb;
		if ( null === self::$key ) {
			self::$key = false;
			$stored    = get_option( self::KEY_OPTION, '' );
			if ( ! $stored ) {
				// Read the table itself: a persistent object cache can still say "missing" after a key was restored there.
				$stored = $wpdb->get_var( $wpdb->prepare( "SELECT option_value FROM {$wpdb->options} WHERE option_name = %s", self::KEY_OPTION ) );
			}
			if ( ! $stored && $wpdb->get_var( $wpdb->prepare( "SELECT ID FROM {$wpdb->posts} WHERE post_type = %s LIMIT 1", self::POST_TYPE ) ) ) {
				// Protected files exist but their key is gone (for example a partial database restore). A new key could
				// never open them, so stop and tell the admin. New protected uploads are rejected until the key is restored.
				if ( ! get_option( self::KEY_MISSING ) ) {
					update_option( self::KEY_MISSING, 1, true );
					self::log( 'The registration files key is missing while protected files exist.' );
				}
				return false;
			}
			if ( ! $stored ) {
				// INSERT IGNORE, not add_option() (which overwrites on a race), then read back the value that won.
				try {
					$wpdb->query( $wpdb->prepare( "INSERT IGNORE INTO {$wpdb->options} (option_name, option_value, autoload) VALUES (%s, %s, 'no')", self::KEY_OPTION, base64_encode( random_bytes( 32 ) ) ) );
				} catch ( Throwable $e ) {
					return false;
				}
				wp_cache_delete( self::KEY_OPTION, 'options' );
				wp_cache_delete( 'notoptions', 'options' );
				$stored = $wpdb->get_var( $wpdb->prepare( "SELECT option_value FROM {$wpdb->options} WHERE option_name = %s", self::KEY_OPTION ) );
			}
			$key = is_string( $stored ) ? base64_decode( $stored, true ) : false;
			if ( is_string( $key ) && 32 === strlen( $key ) ) {
				self::$key = $key;
				$autoloaded = wp_load_alloptions();
				if ( ! empty( $autoloaded[ self::KEY_MISSING ] ) ) {
					delete_option( self::KEY_MISSING ); // The key was restored.
				}
			}
		}
		return self::$key;
	}

	public static function key_notice() {
		if ( ! current_user_can( 'manage_options' ) || self::site_key() ) {
			return;
		}
		$url = wp_nonce_url( admin_url( 'admin-post.php?action=b2bking_registration_files_new_key' ), 'b2bking_registration_files_new_key' );
		echo '<div class="notice notice-error"><p><strong>' . esc_html__( "B2BKing can't open protected files because their encryption key is missing.", 'b2bking' ) . '</strong> ' . esc_html__( 'Restore the b2bking_registration_files_key option from a backup of this site.', 'b2bking' ) . ' <a href="' . esc_url( $url ) . '" onclick="return confirm(\'' . esc_js( __( "Files saved before can't be opened with a new key. Continue?", 'b2bking' ) ) . '\');">' . esc_html__( 'Use a new key instead', 'b2bking' ) . '</a></p></div>';
	}

	public static function new_key() {
		check_admin_referer( 'b2bking_registration_files_new_key' );
		global $wpdb;
		// INSERT IGNORE: if the key was restored meanwhile, it is kept.
		if ( current_user_can( 'manage_options' ) && 1 === (int) $wpdb->query( $wpdb->prepare( "INSERT IGNORE INTO {$wpdb->options} (option_name, option_value, autoload) VALUES (%s, %s, 'no')", self::KEY_OPTION, base64_encode( random_bytes( 32 ) ) ) ) ) {
			wp_cache_delete( self::KEY_OPTION, 'options' );
			wp_cache_delete( 'notoptions', 'options' );
			delete_option( self::KEY_MISSING );
			self::log( 'An admin created a new registration files key. Files saved with the previous key cannot be opened.' );
		}
		wp_safe_redirect( wp_get_referer() ? wp_get_referer() : admin_url() );
		exit;
	}

	private static function key_id( $key ) {
		return substr( hash_hmac( 'sha256', 'b2bking-registration-file-key-id', $key, true ), 0, 8 );
	}

	private static function file_key( $key, $salt ) {
		return hash_hkdf( 'sha256', $key, 32, 'b2bking-registration-file-v1', $salt );
	}

	private static function nonce( $index, $final ) {
		return str_repeat( "\0", 7 ) . pack( 'N', $index ) . ( $final ? "\x01" : "\x00" );
	}

	/**
	 * First working backend: native sodium, then OpenSSL, then the sodium_compat library bundled with WordPress.
	 */
	private static function backend() {
		if ( null === self::$backend ) {
			self::$backend = false;
			foreach ( array( 'sodium', 'openssl', 'php' ) as $candidate ) {
				if ( self::available( $candidate ) && self::works( $candidate ) ) {
					self::$backend = $candidate;
					break;
				}
			}
		}
		return self::$backend;
	}

	private static function available( $backend ) {
		if ( 'sodium' === $backend ) {
			return extension_loaded( 'sodium' ) && function_exists( 'sodium_crypto_aead_chacha20poly1305_ietf_encrypt' );
		}
		if ( 'openssl' === $backend ) {
			// PHP 8.2 added AEAD support for chacha20-poly1305 to openssl_encrypt().
			return PHP_VERSION_ID >= 80200 && function_exists( 'openssl_encrypt' ) && in_array( 'chacha20-poly1305', array_map( 'strtolower', (array) openssl_get_cipher_methods() ), true ) && self::load_compat();
		}
		return self::load_compat();
	}

	private static function load_compat() {
		if ( ! class_exists( 'ParagonIE_Sodium_Compat', false ) && is_readable( ABSPATH . WPINC . '/sodium_compat/autoload.php' ) ) {
			require_once ABSPATH . WPINC . '/sodium_compat/autoload.php';
		}
		return class_exists( 4 === PHP_INT_SIZE ? 'ParagonIE_Sodium_Crypto32' : 'ParagonIE_Sodium_Crypto' );
	}

	private static function works( $backend ) {
		try {
			$key   = random_bytes( 32 );
			$ad    = random_bytes( self::HEADER_BYTES );
			$nonce = self::nonce( 3, true );
			foreach ( array( '', random_bytes( 1000 ) ) as $plain ) {
				$sealed = self::seal( $backend, $plain, $ad, $nonce, $key );
				if ( ! is_string( $sealed ) || strlen( $plain ) + 16 !== strlen( $sealed ) || self::open( $backend, $sealed, $ad, $nonce, $key ) !== $plain ) {
					return false;
				}
				// OpenSSL is used only when its output is byte-identical to sodium_compat, so every file stays readable without it.
				if ( 'openssl' === $backend && self::seal( 'php', $plain, $ad, $nonce, $key ) !== $sealed ) {
					return false;
				}
				$sealed[0] = chr( ord( $sealed[0] ) ^ 1 );
				if ( false !== self::open( $backend, $sealed, $ad, $nonce, $key ) ) {
					return false;
				}
			}
			return true;
		} catch ( Throwable $e ) {
			return false;
		}
	}

	private static function seal( $backend, $plain, $ad, $nonce, $key ) {
		if ( 'sodium' === $backend ) {
			return sodium_crypto_aead_chacha20poly1305_ietf_encrypt( $plain, $ad, $nonce, $key );
		}
		if ( 'openssl' === $backend ) {
			$tag    = '';
			$cipher = openssl_encrypt( $plain, 'chacha20-poly1305', $key, OPENSSL_RAW_DATA, $nonce, $tag, $ad, 16 );
			return ( is_string( $cipher ) && 16 === strlen( $tag ) ) ? $cipher . $tag : false;
		}
		return 4 === PHP_INT_SIZE ? ParagonIE_Sodium_Crypto32::aead_chacha20poly1305_ietf_encrypt( $plain, $ad, $nonce, $key ) : ParagonIE_Sodium_Crypto::aead_chacha20poly1305_ietf_encrypt( $plain, $ad, $nonce, $key );
	}

	private static function open( $backend, $sealed, $ad, $nonce, $key ) {
		try {
			if ( 'sodium' === $backend ) {
				return sodium_crypto_aead_chacha20poly1305_ietf_decrypt( $sealed, $ad, $nonce, $key );
			}
			if ( 'openssl' === $backend ) {
				return openssl_decrypt( substr( $sealed, 0, -16 ), 'chacha20-poly1305', $key, OPENSSL_RAW_DATA, $nonce, substr( $sealed, -16 ), $ad );
			}
			return 4 === PHP_INT_SIZE ? ParagonIE_Sodium_Crypto32::aead_chacha20poly1305_ietf_decrypt( $sealed, $ad, $nonce, $key ) : ParagonIE_Sodium_Crypto::aead_chacha20poly1305_ietf_decrypt( $sealed, $ad, $nonce, $key );
		} catch ( Throwable $e ) {
			return false;
		}
	}

	/**
	 * Streams $source into a new encrypted file. Returns the original size and SHA-256, or false.
	 */
	private static function encrypt_file( $source, $target, $heartbeat = null ) {
		$key     = self::site_key();
		$backend = self::backend();
		$in      = ( $key && $backend ) ? @fopen( $source, 'rb' ) : false; // phpcs:ignore
		$out     = $in ? @fopen( $target, 'xb' ) : false; // phpcs:ignore
		if ( ! $in || ! $out ) {
			if ( $in ) {
				fclose( $in );
			}
			return false;
		}
		$ok   = false;
		$size = 0;
		$hash = hash_init( 'sha256' );
		try {
			$salt     = random_bytes( 32 );
			$header   = self::MAGIC . "\x01\x01" . pack( 'N', self::CHUNK_BYTES ) . self::key_id( $key ) . $salt;
			$file_key = self::file_key( $key, $salt );
			$ok       = self::write( $out, $header );
			$chunk    = self::read( $in, self::CHUNK_BYTES );
			for ( $index = 0; $ok && is_string( $chunk ); $index++ ) {
				$next   = strlen( $chunk ) < self::CHUNK_BYTES ? '' : self::read( $in, self::CHUNK_BYTES );
				$final  = '' === $next;
				$sealed = is_string( $next ) ? self::seal( $backend, $chunk, $header, self::nonce( $index, $final ), $file_key ) : false;
				$ok     = is_string( $sealed ) && self::write( $out, $sealed );
				hash_update( $hash, $chunk );
				$size += strlen( $chunk );
				if ( $final ) {
					break;
				}
				$chunk = $next;
				if ( $heartbeat ) {
					call_user_func( $heartbeat );
				}
			}
			$ok = $ok && is_string( $chunk ) && fflush( $out );
			if ( $ok && function_exists( 'fsync' ) ) {
				fsync( $out );
			}
		} catch ( Throwable $e ) {
			$ok = false;
		}
		fclose( $in );
		$closed = fclose( $out );
		return ( $ok && $closed ) ? array( 'size' => $size, 'hash' => hash_final( $hash, true ) ) : false;
	}

	/**
	 * Decrypts a whole file and returns the SHA-256 of its contents if the size matches, or false. $heartbeat runs between chunks.
	 */
	private static function plain_hash( $file, $size, $heartbeat = null ) {
		clearstatcache( true, $file );
		$handle = @fopen( $file, 'rb' ); // phpcs:ignore
		if ( ! $handle ) {
			return false;
		}
		$hash  = hash_init( 'sha256' );
		$total = 0;
		try {
			foreach ( self::chunks( $handle, (int) filesize( $file ) ) as $plain ) {
				hash_update( $hash, $plain );
				$total += strlen( $plain );
				if ( $heartbeat ) {
					call_user_func( $heartbeat );
				}
			}
		} catch ( Throwable $e ) {
			$total = -1;
		}
		fclose( $handle );
		return $total === $size ? hash_final( $hash, true ) : false;
	}

	/**
	 * Yields the decrypted chunks of an open protected file. Throws if anything doesn't authenticate.
	 */
	private static function chunks( $handle, $file_size ) {
		$header  = self::read( $handle, self::HEADER_BYTES );
		$info    = is_string( $header ) ? self::parse_header( $header ) : null;
		$key     = self::site_key();
		$backend = self::backend();
		if ( ! $info || ! $key || ! $backend || ! hash_equals( self::key_id( $key ), $info['kid'] ) ) {
			throw new RuntimeException( 'The protected file has an unknown format or was created with a different site key.' );
		}
		$file_key  = self::file_key( $key, $info['salt'] );
		$remaining = $file_size - self::HEADER_BYTES;
		for ( $index = 0; ; $index++ ) {
			$length = min( $info['chunk'] + 16, $remaining );
			$sealed = $length >= 16 ? self::read( $handle, $length ) : false;
			if ( ! is_string( $sealed ) || strlen( $sealed ) !== $length ) {
				throw new RuntimeException( 'The protected file is incomplete.' );
			}
			$remaining -= $length;
			$plain      = self::open( $backend, $sealed, $header, self::nonce( $index, 0 === $remaining ), $file_key );
			if ( ! is_string( $plain ) ) {
				throw new RuntimeException( 'The protected file failed its integrity check.' );
			}
			yield $plain;
			if ( 0 === $remaining ) {
				return;
			}
		}
	}

	private static function parse_header( $header ) {
		if ( self::HEADER_BYTES !== strlen( $header ) || self::MAGIC !== substr( $header, 0, 6 ) || "\x01\x01" !== substr( $header, 6, 2 ) ) {
			return null;
		}
		$chunk = unpack( 'N', substr( $header, 8, 4 ) );
		$chunk = (int) $chunk[1];
		if ( $chunk < 4096 || $chunk > 8388608 ) {
			return null;
		}
		return array(
			'chunk' => $chunk,
			'kid'   => substr( $header, 12, 8 ),
			'salt'  => substr( $header, 20, 32 ),
		);
	}

	private static function read( $handle, $length ) {
		$data = '';
		while ( strlen( $data ) < $length && ! feof( $handle ) ) {
			$part = fread( $handle, $length - strlen( $data ) );
			if ( false === $part ) {
				return false;
			}
			if ( '' === $part ) {
				break;
			}
			$data .= $part;
		}
		return $data;
	}

	private static function write( $handle, $data ) {
		$length = strlen( $data );
		for ( $written = 0; $written < $length; $written += $count ) {
			$count = fwrite( $handle, substr( $data, $written ) );
			if ( ! $count ) {
				return false;
			}
		}
		return true;
	}

	private static function serve( $id, $inline ) {
		$file   = self::absolute( get_post_meta( $id, '_b2bking_rf_path', true ) );
		$handle = $file ? @fopen( $file, 'rb' ) : false; // phpcs:ignore
		$chunks = null;
		$first  = false;
		if ( $handle ) {
			try {
				clearstatcache( true, $file );
				$chunks = self::chunks( $handle, (int) filesize( $file ) );
				$first  = $chunks->current();
			} catch ( Throwable $e ) {
				self::log( 'Registration file ' . absint( $id ) . ' could not be opened: ' . $e->getMessage() );
				$first = false;
			}
		}
		if ( ! is_string( $first ) ) {
			if ( $handle ) {
				fclose( $handle );
			}
			wp_die( esc_html__( 'This file could not be opened.', 'b2bking' ), '', array( 'response' => 404 ) );
		}

		$name   = self::file_name( $id );
		$type   = get_post_mime_type( $id );
		$type   = $type ? $type : 'application/octet-stream';
		$inline = $inline && in_array( $type, array( 'application/pdf', 'image/jpeg', 'image/png', 'image/gif', 'image/webp' ), true );
		$ascii  = trim( preg_replace( '/[^A-Za-z0-9._-]+/', '_', remove_accents( $name ) ), '_' );
		$size   = get_post_meta( $id, '_b2bking_rf_size', true );

		while ( ob_get_level() > 0 && @ob_end_clean() ) { // phpcs:ignore
			continue;
		}
		if ( function_exists( 'wc_set_time_limit' ) ) {
			wc_set_time_limit( 0 );
		}
		nocache_headers();
		header( 'Content-Type: ' . $type );
		header( 'X-Content-Type-Options: nosniff' );
		header( 'Content-Disposition: ' . ( $inline ? 'inline' : 'attachment' ) . '; filename="' . ( '' !== $ascii ? $ascii : 'file' ) . '"; filename*=UTF-8\'\'' . rawurlencode( $name ) );
		if ( '' !== (string) $size && ! ini_get( 'zlib.output_compression' ) ) {
			header( 'Content-Length: ' . (int) $size );
		}
		echo $first; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- file contents.
		flush();
		try {
			for ( $chunks->next(); $chunks->valid(); $chunks->next() ) {
				echo $chunks->current(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- file contents.
				flush();
			}
		} catch ( Throwable $e ) {
			// Stop here: the shorter body makes the browser report the download as incomplete.
			self::log( 'Registration file ' . absint( $id ) . ' stopped while downloading: ' . $e->getMessage() );
		}
		fclose( $handle );
	}

	/*
	 * Older files (Tools > Cache & System)
	 */

	public static function legacy_count( $refresh = false ) {
		$count = $refresh ? false : get_transient( self::COUNT_CACHE );
		if ( false === $count ) {
			self::recheck_missing();
			$registration_sql = self::candidate_sql( 'p.ID', '' );
			$quote_sql        = self::quote_sql( 'p.ID', '' );
			$legacy_quote_sql = self::legacy_quote_sql( 'p.ID', '' );
			$po_sql           = self::order_sql( 'x.ID', '' );
			$legacy_sql       = array_filter( array( $registration_sql, $quote_sql, $legacy_quote_sql, $po_sql ) );
			$legacy_count     = $legacy_sql
				? self::query_int( 'SELECT COUNT(DISTINCT legacy.ID) FROM (' . implode( ' UNION ', $legacy_sql ) . ') legacy' )
				: 0;
			$count = $legacy_count + self::query_int( self::pending_sql( 'COUNT(*)', '' ) );
			set_transient( self::COUNT_CACHE, $count, HOUR_IN_SECONDS );
		}
		return (int) $count;
	}

	private static function query_int( $sql ) {
		global $wpdb;
		if ( '' === $sql ) {
			return 0;
		}
		$value = $wpdb->get_var( $sql ); // phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared
		if ( $wpdb->last_error ) {
			throw new RuntimeException( __( 'The Registration Files migration could not query its next batch.', 'b2bking' ) );
		}
		return (int) $value;
	}

	/**
	 * Older registration attachments: unattached, referenced from a file field's user meta, and uploaded by that
	 * user (or anonymously at checkout, recognised by the B2BKing upload prefix or an upload close to registration).
	 * The ownership checks keep unrelated media out, because file-field meta keys can collide with other fields.
	 */
	private static function candidate_sql( $select, $suffix ) {
		global $wpdb;
		$keys = self::field_keys();
		if ( ! $keys ) {
			return '';
		}
		$in     = $wpdb->prepare( implode( ',', array_fill( 0, count( $keys ), '%s' ) ), $keys ); // phpcs:ignore WordPress.DB.PreparedSQLPlaceholders
		$prefix = (string) apply_filters( 'b2bking_uploaded_file_prefix', 'b2bking-' );
		$named  = '' === $prefix ? '0' : $wpdb->prepare( '(f.meta_value LIKE %s OR f.meta_value LIKE %s)', $wpdb->esc_like( $prefix ) . '%', '%/' . $wpdb->esc_like( $prefix ) . '%' );
		return "SELECT {$select}
			FROM {$wpdb->usermeta} um
			INNER JOIN {$wpdb->posts} p ON p.ID = CAST(um.meta_value AS UNSIGNED)
			INNER JOIN {$wpdb->users} u ON u.ID = um.user_id
			INNER JOIN {$wpdb->postmeta} f ON f.post_id = p.ID AND f.meta_key = '_wp_attached_file'
			LEFT JOIN {$wpdb->postmeta} s ON s.post_id = p.ID AND s.meta_key = '_b2bking_rf_skip'
			WHERE um.meta_key IN ({$in})
			AND um.meta_value REGEXP '^[0-9]+$'
			AND p.post_type = 'attachment'
			AND p.post_parent = 0
			AND s.meta_id IS NULL
			AND ( p.post_author = um.user_id OR ( p.post_author = 0 AND ( {$named} OR ABS(TIMESTAMPDIFF(HOUR, p.post_date_gmt, u.user_registered)) <= 24 ) ) )
			{$suffix}";
	}

	/**
	 * Older quote uploads: attachments marked by the quote flow, including files already linked to a conversation.
	 * They must be migrated as shared files so existing quote messages keep working through signed URLs.
	 */
	private static function quote_sql( $select, $suffix ) {
		global $wpdb;
		return "SELECT {$select}
			FROM {$wpdb->posts} p
			INNER JOIN {$wpdb->postmeta} q ON q.post_id = p.ID AND q.meta_key = '_b2bking_rf_quote_pending'
			INNER JOIN {$wpdb->postmeta} f ON f.post_id = p.ID AND f.meta_key = '_wp_attached_file'
			LEFT JOIN {$wpdb->postmeta} s ON s.post_id = p.ID AND s.meta_key = '_b2bking_rf_skip'
			WHERE p.post_type = 'attachment'
			AND p.post_parent = 0
			AND s.meta_id IS NULL
			{$suffix}";
	}

	/**
	 * Legacy quote files had no dedicated metadata: their Media Library URL was stored in conversation messages.
	 * Match only unattached B2BKing-prefixed uploads whose attachment GUID appears in a conversation message.
	 */
	private static function legacy_quote_sql( $select, $suffix ) {
		global $wpdb;
		$prefix = (string) apply_filters( 'b2bking_uploaded_file_prefix', 'b2bking-' );
		if ( '' === $prefix ) {
			return '';
		}
		$named = $wpdb->prepare( '(f.meta_value LIKE %s OR f.meta_value LIKE %s)', $wpdb->esc_like( $prefix ) . '%', '%/' . $wpdb->esc_like( $prefix ) . '%' );
		return "SELECT DISTINCT {$select}
			FROM {$wpdb->posts} p
			INNER JOIN {$wpdb->postmeta} f ON f.post_id = p.ID AND f.meta_key = '_wp_attached_file'
			INNER JOIN {$wpdb->postmeta} m ON m.meta_key REGEXP '^b2bking_conversation_message_[0-9]+
			INNER JOIN {$wpdb->posts} c ON c.ID = m.post_id AND c.post_type = 'b2bking_conversation'
			LEFT JOIN {$wpdb->postmeta} s ON s.post_id = p.ID AND s.meta_key = '_b2bking_rf_skip'
			WHERE p.post_type = 'attachment'
			AND p.post_parent = 0
			AND p.guid <> ''
			AND {$named}
			AND s.meta_id IS NULL
			{$suffix}";
	}

	/**
	 * Older Purchase Order documents: unattached B2BKing uploads referenced from an order's po_document_attachment_id
	 * (order post meta and the HPOS order meta table). $select and $suffix use the alias x.ID.
	 */
	private static function order_sql( $select, $suffix ) {
		global $wpdb;
		$prefix = (string) apply_filters( 'b2bking_uploaded_file_prefix', 'b2bking-' );
		if ( '' === $prefix ) {
			return '';
		}
		$named = $wpdb->prepare( '(f.meta_value LIKE %s OR f.meta_value LIKE %s)', $wpdb->esc_like( $prefix ) . '%', '%/' . $wpdb->esc_like( $prefix ) . '%' );
		$sql   = array();
		foreach ( array_filter( array( $wpdb->postmeta, self::orders_meta_table() ) ) as $table ) {
			$sql[] = "SELECT p.ID
				FROM {$table} o
				INNER JOIN {$wpdb->posts} p ON p.ID = CAST(o.meta_value AS UNSIGNED)
				INNER JOIN {$wpdb->postmeta} f ON f.post_id = p.ID AND f.meta_key = '_wp_attached_file'
				LEFT JOIN {$wpdb->postmeta} s ON s.post_id = p.ID AND s.meta_key = '_b2bking_rf_skip'
				WHERE o.meta_key = 'po_document_attachment_id'
				AND o.meta_value REGEXP '^[0-9]+$'
				AND p.post_type = 'attachment'
				AND p.post_parent = 0
				AND s.meta_id IS NULL
				AND {$named}";
		}
		return "SELECT {$select} FROM (" . implode( ' UNION ', $sql ) . ") x {$suffix}";
	}

	/**
	 * Older files the job left as they are because the server couldn't change them; "Try again" offers them once more.
	 */
	private static function retryable_count() {
		global $wpdb;
		return (int) $wpdb->get_var( "SELECT COUNT(*) FROM {$wpdb->postmeta} s INNER JOIN {$wpdb->posts} p ON p.ID = s.post_id WHERE s.meta_key = '_b2bking_rf_skip' AND s.meta_value = 'other'" );
	}

	/**
	 * Protected records whose unencrypted copies still have to be removed after an interrupted run.
	 */
	private static function pending_sql( $select, $suffix ) {
		global $wpdb;
		return $wpdb->prepare( "SELECT {$select} FROM {$wpdb->postmeta} c INNER JOIN {$wpdb->posts} p ON p.ID = c.post_id AND p.post_type = %s LEFT JOIN {$wpdb->postmeta} s ON s.post_id = c.post_id AND s.meta_key = '_b2bking_rf_skip' WHERE c.meta_key = '_b2bking_rf_cleanup' AND s.meta_id IS NULL {$suffix}", self::POST_TYPE ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
	}

	/**
	 * User meta keys that can hold registration file IDs. Multi-file keys are the field ID followed by an index,
	 * so "12" + "3" can be field 123's own key; such keys are left out when field 123 isn't a file field.
	 */
	private static function field_keys() {
		global $wpdb;
		$fields = $wpdb->get_results( "SELECT p.ID AS id, m.meta_value AS type FROM {$wpdb->posts} p LEFT JOIN {$wpdb->postmeta} m ON m.post_id = p.ID AND m.meta_key = 'b2bking_custom_field_field_type' WHERE p.post_type = 'b2bking_custom_field'" );
		if ( $wpdb->last_error ) {
			throw new RuntimeException( __( 'Registration field references could not be checked.', 'b2bking' ) );
		}
		$files  = array();
		$others = array();
		foreach ( (array) $fields as $field ) {
			if ( 'file' === $field->type ) {
				$files[] = (string) $field->id;
			} else {
				$others[ (string) $field->id ] = true;
			}
		}
		$keys = array();
		foreach ( $files as $id ) {
			$keys[] = 'b2bking_custom_field_' . $id;
			for ( $i = 0; $i < 50; $i++ ) {
				if ( ! isset( $others[ $id . $i ] ) ) {
					$keys[] = 'b2bking_custom_field_' . $id . $i;
				}
			}
		}
		return array_values( array_unique( $keys ) );
	}
	private static function recheck_missing() {
		global $wpdb;
		$cursor = max( 0, (int) get_option( 'b2king_rf_missing_cursor', 0 ) );
		$ids    = $wpdb->get_col(
			$wpdb->prepare(
				"SELECT post_id FROM {$wpdb->postmeta} WHERE meta_key = '_b2bking_rf_skip' AND meta_value = 'missing' AND post_id > %d ORDER BY post_id ASC LIMIT 500",
				$cursor
			)
		);
		if ( empty( $ids ) && $cursor > 0 ) {
			update_option( 'b2king_rf_missing_cursor', 0, false );
			$ids = $wpdb->get_col( "SELECT post_id FROM {$wpdb->postmeta} WHERE meta_key = '_b2bking_rf_skip' AND meta_value = 'missing' ORDER BY post_id ASC LIMIT 500" );
		}
		if ( empty( $ids ) ) {
			return;
		}
		update_option( 'b2king_rf_missing_cursor', (int) end( $ids ), false );
		foreach ( $ids as $id ) {
			$file = get_attached_file( $id, true );
			if ( $file && @is_file( $file ) ) { // phpcs:ignore
				delete_post_meta( $id, '_b2bking_rf_skip' );
			}
		}
	}

	private static function job() {
		$job = get_option( self::JOB_OPTION, array() );
		return wp_parse_args(
			is_array( $job ) ? $job : array(),
			array(
				'status'    => 'idle',
				'run'       => '',
				'total'     => 0,
				'done'      => 0,
				'protected' => 0,
				'missing'   => 0,
				'remote'    => 0,
				'other'     => 0,
				'heartbeat' => 0,
				'started'   => 0,
				'finished'  => 0,
				'retried'   => false,
			)
		);
	}

	private static function save_job( $job ) {
		update_option( self::JOB_OPTION, $job, false );
	}

	public static function status() {
		$job = self::job();
		return array(
			'status'     => $job['status'],
			'total'      => max( (int) $job['total'], (int) $job['done'] ),
			'done'       => (int) $job['done'],
			'protected'  => (int) $job['protected'],
			'missing'    => (int) $job['missing'],
			'remote'     => (int) $job['remote'],
			'other'      => (int) $job['other'],
			'stale'      => 'running' === $job['status'] && time() - (int) $job['heartbeat'] > 60,
			'background' => self::background(),
		);
	}

	private static function start( $retry = false ) {
		global $wpdb;
		$job = self::job();
		if ( 'running' === $job['status'] ) {
			return self::status();
		}
		if ( ! self::storage_dir() || ! self::site_key() || ! self::backend() ) {
			return new WP_Error( 'not_ready', __( "Older files can't be protected on this server right now, so nothing was changed.", 'b2bking' ) );
		}
		if ( $retry ) {
			foreach ( $wpdb->get_col( "SELECT post_id FROM {$wpdb->postmeta} WHERE meta_key = '_b2bking_rf_skip' AND meta_value = 'other'" ) as $id ) {
				delete_post_meta( $id, '_b2bking_rf_skip' );
			}
		}
		$total = self::legacy_count( true );
		$now   = time();
		self::save_job(
			array(
				'status'    => $total ? 'running' : 'done',
				'run'       => wp_generate_uuid4(),
				'total'     => $total,
				'done'      => 0,
				'protected' => 0,
				'missing'   => 0,
				'remote'    => 0,
				'other'     => 0,
				'heartbeat' => $now,
				'started'   => $now,
				'finished'  => $total ? 0 : $now,
				'retried'   => (bool) $retry,
			)
		);
		delete_transient( self::COUNT_CACHE );
		if ( $total ) {
			self::schedule_watchdog();
			self::schedule_tick();
		}
		return self::status();
	}

	public static function tick() {
		self::run( 18.0, true );
	}

	public static function watchdog() {
		$job = self::job();
		if ( 'running' !== $job['status'] ) {
			self::unschedule();
		} elseif ( time() - (int) $job['heartbeat'] > 90 ) {
			self::schedule_tick();
		}
	}

	private static function run( $seconds, $background ) {
		$job = self::job();
		if ( 'running' !== $job['status'] ) {
			return;
		}
		$token = self::lock();
		if ( ! $token ) {
			return;
		}
		$started = microtime( true );
		try {
			if ( function_exists( 'wc_set_time_limit' ) ) {
				wc_set_time_limit( 0 );
			}
			self::beat( $token, true );
			$more = true;
			while ( $more && microtime( true ) - $started < $seconds && self::owns_lock( $token ) ) {
				$more = self::step( $token );
				self::beat( $token );
			}
			if ( ! $more ) {
				self::complete();
			} elseif ( $background ) {
				self::schedule_tick( true );
			}
		} catch ( Throwable $e ) {
			self::log( 'The registration files job paused and will resume: ' . $e->getMessage() );
		}
		self::unlock( $token );
	}

	private static function step( $token ) {
		$pending = self::query_int( self::pending_sql( 'c.post_id', 'ORDER BY c.post_id ASC LIMIT 1' ) );
		if ( $pending ) {
			// A file switched by an interrupted run: finish removing its unencrypted copies.
			self::bump( self::finish( $pending ) ? 'protected' : self::skip( $pending, 'other' ) );
			return true;
		}
		$id      = self::query_int( self::candidate_sql( 'DISTINCT p.ID', 'ORDER BY p.ID ASC LIMIT 1' ) );
		$context = 'registration';
		if ( $id && ( self::is_po_reference( $id ) || self::is_quote_reference( $id ) ) ) {
			// One legacy attachment can serve both a private registration field and a shared conversation/PO link.
			$context = 'shared';
		}
		if ( ! $id ) {
			$id      = self::query_int( self::quote_sql( 'DISTINCT p.ID', 'ORDER BY p.ID ASC LIMIT 1' ) );
			$context = 'quote';
		}
		if ( ! $id ) {
			$id      = self::query_int( self::legacy_quote_sql( 'DISTINCT p.ID', 'ORDER BY p.ID ASC LIMIT 1' ) );
			$context = 'quote';
		}
		if ( ! $id ) {
			$id      = self::query_int( self::order_sql( 'x.ID', 'ORDER BY x.ID ASC LIMIT 1' ) );
			$context = 'po';
		}
		if ( ! $id ) {
			return false;
		}
		$outcome = self::process( $id, $token, $context );
		if ( '' !== $outcome ) {
			self::bump( $outcome );
		}
		return true;
	}

	/**
	 * Copy, verify, switch, delete: the original stays untouched until its encrypted copy has been verified.
	 */
	private static function process( $id, $token, $context = 'registration' ) {
		global $wpdb;
		if ( 'attachment' !== get_post_type( $id ) ) {
			return '';
		}
		self::discard_staged( $id );

		// A file that keeps stopping the job (for example by running out of time or memory) is left as it is.
		$run      = self::job()['run'];
		$tries    = explode( ':', (string) get_post_meta( $id, '_b2bking_rf_try', true ) );
		$attempts = ( 2 === count( $tries ) && $tries[0] === $run ) ? (int) $tries[1] + 1 : 1;
		if ( $attempts > 3 ) {
			return self::skip( $id, 'other' );
		}
		update_post_meta( $id, '_b2bking_rf_try', $run . ':' . $attempts );

		$uploads  = wp_get_upload_dir();
		$attached = get_attached_file( $id, true );
		$source   = function_exists( 'wp_get_original_image_path' ) ? wp_get_original_image_path( $id, true ) : false;
		if ( ! $source || ! @is_file( $source ) ) { // phpcs:ignore
			$source = $attached;
		}
		if ( self::is_remote( $id ) ) {
			return self::skip( $id, 'remote' );
		}
		if ( ! $attached || ! $source || ! @is_file( $source ) ) { // phpcs:ignore
			return self::skip( $id, 'missing' );
		}
		// Another attachment (for example a WPML duplicate or a product image) uses the same file: leave both untouched.
		$shared_file = $wpdb->get_var( $wpdb->prepare( "SELECT post_id FROM {$wpdb->postmeta} WHERE meta_key = '_wp_attached_file' AND meta_value = %s AND post_id <> %d LIMIT 1", get_post_meta( $id, '_wp_attached_file', true ), $id ) );
		if ( $wpdb->last_error ) {
			throw new RuntimeException( __( 'Shared attachment references could not be checked before migration.', 'b2bking' ) );
		}
		if ( $shared_file ) {
			return self::skip( $id, 'other' );
		}
		clearstatcache( true, $source );
		$size   = @filesize( $source ); // phpcs:ignore
		$mtime  = @filemtime( $source ); // phpcs:ignore
		$inside = 0 === strpos( wp_normalize_path( $attached ), wp_normalize_path( trailingslashit( $uploads['basedir'] ) ) );
		if ( false === $size || ! $inside || ! @is_readable( $source ) || ! wp_is_writable( dirname( $attached ) ) || ! self::ready( $size ) ) { // phpcs:ignore
			return self::skip( $id, 'other' );
		}

		$file_token = self::token();
		if ( '' === $file_token ) {
			return self::skip( $id, 'other' );
		}
		// Copy and verify first. The staged path lets an interrupted run remove a half-written copy.
		$relative = self::relative( $file_token );
		update_post_meta( $id, '_b2bking_rf_path', $relative );
		$stored = self::store(
			$source,
			$file_token,
			function () use ( $token ) {
				self::beat( $token );
			}
		);
		clearstatcache( true, $source );
		if ( false === $stored || @filesize( $source ) !== $size || @filemtime( $source ) !== $mtime ) { // phpcs:ignore
			self::discard_staged( $id );
			return self::skip( $id, 'other' );
		}
		if ( ! self::owns_lock( $token ) ) {
			// Another runner took over after a long pause: drop only this copy and let it continue.
			self::delete_path( $relative );
			return '';
		}

		update_post_meta( $id, '_b2bking_rf_name', self::display_name( wp_basename( $source ) ) );
		update_post_meta( $id, '_b2bking_rf_size', $stored );
		update_post_meta( $id, '_b2bking_rf_context', $context );
		update_post_meta( $id, '_b2bking_rf_shared', in_array( $context, array( 'po', 'quote', 'shared' ), true ) ? 1 : '' );
		update_post_meta(
			$id,
			'_b2bking_rf_cleanup',
			array(
				'file'   => $attached,
				'meta'   => get_post_meta( $id, '_wp_attachment_metadata', true ),
				'backup' => get_post_meta( $id, '_wp_attachment_backup_sizes', true ),
			)
		);

		// Switch: from this single update on, B2BKing serves the protected copy under the same ID.
		if ( ! self::convert( $id, $file_token ) ) {
			self::discard_staged( $id );
			return '';
		}
		return self::finish( $id ) ? 'protected' : self::skip( $id, 'other' );
	}

	private static function finish( $id ) {
		$cleanup = get_post_meta( $id, '_b2bking_rf_cleanup', true );
		if ( ! self::record( $id ) || ! is_array( $cleanup ) || empty( $cleanup['file'] ) ) {
			return false;
		}
		delete_post_meta( $id, '_wp_attached_file' );
		delete_post_meta( $id, '_wp_attachment_metadata' );
		delete_post_meta( $id, '_wp_attachment_backup_sizes' );
		delete_post_meta( $id, '_b2bking_rf_try' );

		// Remove every unencrypted copy, then confirm on disk: older WordPress versions report success either way.
		// Like wp_delete_attachment(), backup sizes are passed to core only when they exist (core reads $meta['file'] for them).
		$meta    = ( isset( $cleanup['meta'] ) && is_array( $cleanup['meta'] ) ) ? $cleanup['meta'] : array();
		$backup  = isset( $cleanup['backup'] ) ? $cleanup['backup'] : '';
		$uploads = wp_get_upload_dir();
		wp_delete_attachment_files( $id, $meta, ( is_array( $backup ) && $backup && ! empty( $meta['file'] ) ) ? $backup : false, $cleanup['file'] );
		$left = false;
		foreach ( self::plain_copies( $id, $cleanup['file'], $meta, $backup ) as $path ) {
			clearstatcache( true, $path );
			if ( @file_exists( $path ) ) { // phpcs:ignore
				wp_delete_file_from_directory( $path, $uploads['basedir'] );
				clearstatcache( true, $path );
				$left = $left || @file_exists( $path ); // phpcs:ignore
			}
		}
		if ( $left ) {
			return false;
		}
		delete_post_meta( $id, '_b2bking_rf_cleanup' );
		return true;
	}

	private static function plain_copies( $post_id, $file, $meta, $backup ) {
		$dir   = dirname( $file );
		$paths = array( $file );

		// WordPress deliberately preserves a thumbnail that another attachment references.
		if ( ! empty( $meta['thumb'] ) && is_string( $meta['thumb'] ) ) {
			global $wpdb;
			$shared = $wpdb->get_var(
				$wpdb->prepare(
					"SELECT meta_id FROM {$wpdb->postmeta} WHERE meta_key = '_wp_attachment_metadata' AND meta_value LIKE %s AND post_id <> %d LIMIT 1",
					'%' . $wpdb->esc_like( $meta['thumb'] ) . '%',
					$post_id
				)
			);
			if ( $wpdb->last_error ) {
				throw new RuntimeException( $wpdb->last_error );
			}
			if ( ! $shared ) {
				$paths[] = path_join( $dir, wp_basename( $meta['thumb'] ) );
			}
		}
		foreach ( array( 'original_image', 'source_image', 'animated_video', 'animated_video_poster' ) as $key ) {
			if ( ! empty( $meta[ $key ] ) && is_string( $meta[ $key ] ) ) {
				$paths[] = path_join( $dir, wp_basename( $meta[ $key ] ) );
			}
		}
		foreach ( array( isset( $meta['sizes'] ) ? $meta['sizes'] : array(), $backup ) as $group ) {
			foreach ( (array) $group as $size ) {
				if ( is_array( $size ) && ! empty( $size['file'] ) && is_string( $size['file'] ) ) {
					$paths[] = path_join( $dir, wp_basename( $size['file'] ) );
				}
			}
		}
		return array_unique( $paths );
	}

	private static function convert( $id, $file_token ) {
		global $wpdb;
		$updated = $wpdb->query( $wpdb->prepare( "UPDATE {$wpdb->posts} SET post_type = %s, post_status = 'private', post_title = %s, post_name = %s, guid = '' WHERE ID = %d AND post_type = 'attachment'", self::POST_TYPE, self::TITLE, 'rf-' . $file_token . '-' . (int) $id, (int) $id ) );
		clean_post_cache( (int) $id );
		return 1 === (int) $updated;
	}

	private static function discard_staged( $id ) {
		$relative = get_post_meta( $id, '_b2bking_rf_path', true );
		if ( $relative && 'attachment' === get_post_type( $id ) ) {
			self::delete_path( $relative );
			foreach ( array( '_b2bking_rf_path', '_b2bking_rf_name', '_b2bking_rf_size', '_b2bking_rf_cleanup', '_b2bking_rf_context', '_b2bking_rf_shared' ) as $key ) {
				delete_post_meta( $id, $key );
			}
		}
	}

	private static function skip( $id, $reason ) {
		update_post_meta( $id, '_b2bking_rf_skip', $reason );
		delete_post_meta( $id, '_b2bking_rf_try' );
		return $reason;
	}

	private static function bump( $outcome ) {
		$job = self::job();
		$key = in_array( $outcome, array( 'protected', 'missing', 'remote' ), true ) ? $outcome : 'other';
		$job['done']++;
		$job[ $key ]++;
		$job['heartbeat'] = time();
		self::save_job( $job );
	}

	private static function complete() {
		$job             = self::job();
		$job['status']   = 'done';
		$job['finished'] = time();
		self::save_job( $job );
		delete_transient( self::COUNT_CACHE );
		self::unschedule();
	}

	/**
	 * True when the attachment is served from somewhere other than this site's uploads folder (for example a
	 * media offload service). B2BKing can't remove that copy, so such files are left as they are.
	 */
	private static function is_remote( $id ) {
		$url     = wp_get_attachment_url( $id );
		$uploads = wp_get_upload_dir();
		if ( ! $url || empty( $uploads['baseurl'] ) ) {
			return false;
		}
		$local = preg_replace( '#^[a-z]+://#i', '', trailingslashit( $uploads['baseurl'] ) );
		return 0 !== strpos( preg_replace( '#^[a-z]+://#i', '', $url ), $local );
	}

	/*
	 * Single runner lock and background scheduling (same approach as the price storage job)
	 */

	private static function lock() {
		global $wpdb;
		$token = wp_generate_uuid4();
		$value = $token . '|' . ( time() + 300 );
		if ( 1 === (int) $wpdb->query( $wpdb->prepare( "INSERT IGNORE INTO {$wpdb->options} (option_name, option_value, autoload) VALUES (%s, %s, 'no')", self::LOCK_OPTION, $value ) ) ) {
			return $token;
		}
		$seen  = (string) $wpdb->get_var( $wpdb->prepare( "SELECT option_value FROM {$wpdb->options} WHERE option_name = %s", self::LOCK_OPTION ) );
		$parts = explode( '|', $seen );
		if ( isset( $parts[1] ) && (int) $parts[1] < time() && 1 === (int) $wpdb->query( $wpdb->prepare( "UPDATE {$wpdb->options} SET option_value = %s WHERE option_name = %s AND option_value = %s", $value, self::LOCK_OPTION, $seen ) ) ) {
			return $token;
		}
		return false;
	}

	private static function owns_lock( $token ) {
		global $wpdb;
		$seen = (string) $wpdb->get_var( $wpdb->prepare( "SELECT option_value FROM {$wpdb->options} WHERE option_name = %s", self::LOCK_OPTION ) );
		return 0 === strpos( $seen, $token . '|' );
	}

	private static function beat( $token, $force = false ) {
		global $wpdb;
		if ( ! $force && time() - self::$beat < 15 ) {
			return;
		}
		self::$beat = time();
		$wpdb->query( $wpdb->prepare( "UPDATE {$wpdb->options} SET option_value = %s WHERE option_name = %s AND option_value LIKE %s", $token . '|' . ( time() + 300 ), self::LOCK_OPTION, $wpdb->esc_like( $token . '|' ) . '%' ) );
		$job              = self::job();
		$job['heartbeat'] = time();
		self::save_job( $job );
	}

	private static function unlock( $token ) {
		global $wpdb;
		$wpdb->query( $wpdb->prepare( "DELETE FROM {$wpdb->options} WHERE option_name = %s AND option_value LIKE %s", self::LOCK_OPTION, $wpdb->esc_like( $token . '|' ) . '%' ) );
	}

	private static function background() {
		return function_exists( 'as_enqueue_async_action' ) && function_exists( 'as_schedule_recurring_action' );
	}

	private static function schedule_tick( $force = false ) {
		if ( ! self::background() ) {
			return false;
		}
		if ( ! $force && function_exists( 'as_has_scheduled_action' ) && as_has_scheduled_action( self::TICK_HOOK, array(), self::GROUP ) ) {
			return true;
		}
		return (bool) as_enqueue_async_action( self::TICK_HOOK, array(), self::GROUP, ! $force );
	}

	private static function schedule_watchdog() {
		if ( ! self::background() || ( function_exists( 'as_has_scheduled_action' ) && as_has_scheduled_action( self::WATCHDOG_HOOK, array(), self::GROUP ) ) ) {
			return;
		}
		as_schedule_recurring_action( time() + 300, 300, self::WATCHDOG_HOOK, array(), self::GROUP, true );
	}

	private static function unschedule() {
		if ( function_exists( 'as_unschedule_all_actions' ) ) {
			as_unschedule_all_actions( self::TICK_HOOK, array(), self::GROUP );
			as_unschedule_all_actions( self::WATCHDOG_HOOK, array(), self::GROUP );
		}
	}

	private static function log( $message ) {
		if ( function_exists( 'wc_get_logger' ) ) {
			wc_get_logger()->warning( $message, array( 'source' => 'b2bking-registration-files' ) );
		}
	}

	/*
	 * Tools > Cache & System
	 */

	private static function visible() {
		if ( null === self::$visible ) {
			self::$visible = false;
			$screen        = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
			$screens       = array( 'b2bking_page_b2bking_tools', strtolower( esc_html__( 'b2bking', 'b2bking' ) ) . '_page_b2bking_tools' );
			if ( $screen && in_array( $screen->id, $screens, true ) && self::enabled() && current_user_can( 'manage_options' ) ) {
				$job           = self::job();
				self::$visible = 'running' === $job['status'] || self::legacy_count() > 0 || ( ! $job['retried'] && self::retryable_count() > 0 );
			}
		}
		return self::$visible;
	}

	public static function enqueue() {
		if ( ! self::visible() ) {
			return;
		}
		$base = plugin_dir_url( __FILE__ );
		wp_enqueue_style( 'b2bking-registration-files', $base . 'registration-files.css', array(), B2BKING_VERSION );
		wp_enqueue_script( 'b2bking-registration-files', $base . 'registration-files.js', array(), B2BKING_VERSION, true );
		wp_localize_script(
			'b2bking-registration-files',
			'b2bkingRegistrationFiles',
			array(
				'ajaxUrl' => admin_url( 'admin-ajax.php' ),
				'nonce'   => wp_create_nonce( 'b2bking_registration_files' ),
				'status'  => self::status(),
				'retry'   => ! self::legacy_count() && 'running' !== self::job()['status'],
				'strings' => array(
					/* translators: 1: files processed so far, 2: total number of files */
					'progress'      => __( '%1$s of %2$s', 'b2bking' ),
					/* translators: 1: files processed so far, 2: total number of files */
					'protecting'    => __( 'Protecting older files… %1$s of %2$s', 'b2bking' ),
					/* translators: %s: number of files */
					'allProtected'  => array( __( 'Your older file is protected', 'b2bking' ), __( 'All %s older files are protected', 'b2bking' ) ),
					/* translators: %s: number of files */
					'someProtected' => array( __( '%s older file is protected', 'b2bking' ), __( '%s older files are protected', 'b2bking' ) ),
					'checked'       => __( 'Older files checked', 'b2bking' ),
					/* translators: %s: number of files */
					'missing'       => array( __( '%s file no longer exists on the server, so there was nothing to protect.', 'b2bking' ), __( '%s files no longer exist on the server, so there was nothing to protect.', 'b2bking' ) ),
					/* translators: %s: number of files */
					'remote'        => array( __( '%s file is kept by an external media service, so it was left as it is.', 'b2bking' ), __( '%s files are kept by an external media service, so they were left as they are.', 'b2bking' ) ),
					/* translators: %s: number of files */
					'other'         => array( __( "%s file couldn't be changed on the server, so it was left as it is.", 'b2bking' ), __( "%s files couldn't be changed on the server, so they were left as they are.", 'b2bking' ) ),
					'automatic'     => __( 'New uploads are protected automatically.', 'b2bking' ),
					'requestFailed' => __( "The request didn't go through. Please reload the page.", 'b2bking' ),
				),
			)
		);
	}

	public static function render_section() {
		if ( ! self::visible() ) {
			return;
		}
		$count = self::legacy_count();
		$retry = ! $count && 'running' !== self::job()['status'];
		$count = $retry ? self::retryable_count() : $count;
		?>
		<div id="b2brf">
			<h3><?php esc_html_e( 'Registration Files', 'b2bking' ); ?></h3>
			<?php /* translators: %s: number of files */ ?>
			<p id="b2brf-text"><?php echo esc_html( $retry ? sprintf( _n( "%s older file couldn't be protected last time.", "%s older files couldn't be protected last time.", $count, 'b2bking' ), number_format_i18n( $count ) ) : sprintf( _n( "%s older file is not protected yet. Protecting it encrypts the file, so it's stored more securely on your server.", "%s older files are not protected yet. Protecting them encrypts the files, so they're stored more securely on your server.", $count, 'b2bking' ), number_format_i18n( $count ) ) ); ?></p>
			<div class="b2brf-row">
				<button type="button" class="b2brf-btn" id="b2brf-protect"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg> <?php $retry ? esc_html_e( 'Try again', 'b2bking' ) : esc_html_e( 'Protect files', 'b2bking' ); ?></button>
				<button type="button" class="b2brf-link" id="b2brf-view" hidden><?php esc_html_e( 'View progress', 'b2bking' ); ?></button>
			</div>
		</div>
		<div id="b2brf-modal" hidden>
			<div class="b2brf-box" role="dialog" aria-modal="true" aria-label="<?php esc_attr_e( 'Registration Files', 'b2bking' ); ?>">
				<button type="button" class="b2brf-x" data-close aria-label="<?php esc_attr_e( 'Close', 'b2bking' ); ?>">&times;</button>
				<div class="b2brf-step" data-step="confirm">
					<?php /* translators: %s: number of files */ ?>
					<h2><?php echo esc_html( sprintf( _n( '%s older file found', '%s older files found', $count, 'b2bking' ), number_format_i18n( $count ) ) ); ?></h2>
					<p><?php echo $count > 500 ? esc_html__( 'This can take a few minutes. It runs in the background.', 'b2bking' ) : esc_html__( 'This usually takes less than a minute. It runs in the background.', 'b2bking' ); ?></p>
					<p class="b2brf-muted" id="b2brf-error" hidden></p>
					<div class="b2brf-actions">
						<button type="button" class="b2brf-btn" data-start><?php esc_html_e( 'Start', 'b2bking' ); ?></button>
						<button type="button" class="b2brf-btn b2brf-btn-ghost" data-close><?php esc_html_e( 'Cancel', 'b2bking' ); ?></button>
					</div>
				</div>
				<div class="b2brf-step" data-step="progress" hidden>
					<h2><?php esc_html_e( 'Protecting older files…', 'b2bking' ); ?></h2>
					<div class="b2brf-bar"><div id="b2brf-bar"></div></div>
					<p class="b2brf-count" id="b2brf-count"></p>
					<p class="b2brf-muted"><?php esc_html_e( 'You can close this window. It keeps running in the background.', 'b2bking' ); ?></p>
					<div class="b2brf-actions">
						<button type="button" class="b2brf-btn b2brf-btn-ghost" data-close><?php esc_html_e( 'Close', 'b2bking' ); ?></button>
					</div>
				</div>
				<div class="b2brf-step" data-step="done" hidden>
					<div class="b2brf-icon"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></div>
					<h2 id="b2brf-done-title"></h2>
					<div id="b2brf-done-notes"></div>
					<p><?php esc_html_e( 'New uploads are protected automatically.', 'b2bking' ); ?></p>
					<div class="b2brf-actions">
						<button type="button" class="b2brf-btn" data-close><?php esc_html_e( 'Close', 'b2bking' ); ?></button>
					</div>
				</div>
			</div>
		</div>
		<?php
	}

	private static function authorize() {
		$raw_nonce = isset( $_REQUEST['nonce'] ) ? wp_unslash( $_REQUEST['nonce'] ) : '';
		if ( ! is_scalar( $raw_nonce ) || ! wp_verify_nonce( (string) $raw_nonce, 'b2bking_registration_files' ) ) {
			wp_send_json_error( array( 'message' => __( 'The security check failed. Please reload the page and try again.', 'b2bking' ) ), 403 );
		}
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( array( 'message' => __( 'You do not have permission to perform this action.', 'b2bking' ) ), 403 );
		}
	}

	public static function ajax_status() {
		self::authorize();
		wp_send_json_success( self::status() );
	}

	public static function ajax_start() {
		self::authorize();
		$result = self::start( ! empty( $_POST['retry'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Missing -- checked in authorize().
		if ( is_wp_error( $result ) ) {
			wp_send_json_error( array( 'message' => $result->get_error_message() ) );
		}
		wp_send_json_success( $result );
	}

	public static function ajax_run_step() {
		self::authorize();
		self::run( 8.0, false );
		wp_send_json_success( self::status() );
	}
}

B2bking_Registration_Files::init();
 AND LOCATE(p.guid, m.meta_value) > 0
			INNER JOIN {$wpdb->posts} c ON c.ID = m.post_id AND c.post_type = 'b2bking_conversation'
			LEFT JOIN {$wpdb->postmeta} s ON s.post_id = p.ID AND s.meta_key = '_b2bking_rf_skip'
			WHERE p.post_type = 'attachment'
			AND p.post_parent = 0
			AND p.guid <> ''
			AND {$named}
			AND s.meta_id IS NULL
			{$suffix}";
	}

	/**
	 * Older Purchase Order documents: unattached B2BKing uploads referenced from an order's po_document_attachment_id
	 * (order post meta and the HPOS order meta table). $select and $suffix use the alias x.ID.
	 */
	private static function order_sql( $select, $suffix ) {
		global $wpdb;
		$prefix = (string) apply_filters( 'b2bking_uploaded_file_prefix', 'b2bking-' );
		if ( '' === $prefix ) {
			return '';
		}
		$named = $wpdb->prepare( '(f.meta_value LIKE %s OR f.meta_value LIKE %s)', $wpdb->esc_like( $prefix ) . '%', '%/' . $wpdb->esc_like( $prefix ) . '%' );
		$sql   = array();
		foreach ( array_filter( array( $wpdb->postmeta, self::orders_meta_table() ) ) as $table ) {
			$sql[] = "SELECT p.ID
				FROM {$table} o
				INNER JOIN {$wpdb->posts} p ON p.ID = CAST(o.meta_value AS UNSIGNED)
				INNER JOIN {$wpdb->postmeta} f ON f.post_id = p.ID AND f.meta_key = '_wp_attached_file'
				LEFT JOIN {$wpdb->postmeta} s ON s.post_id = p.ID AND s.meta_key = '_b2bking_rf_skip'
				WHERE o.meta_key = 'po_document_attachment_id'
				AND o.meta_value REGEXP '^[0-9]+$'
				AND p.post_type = 'attachment'
				AND p.post_parent = 0
				AND s.meta_id IS NULL
				AND {$named}";
		}
		return "SELECT {$select} FROM (" . implode( ' UNION ', $sql ) . ") x {$suffix}";
	}

	/**
	 * Older files the job left as they are because the server couldn't change them; "Try again" offers them once more.
	 */
	private static function retryable_count() {
		global $wpdb;
		return (int) $wpdb->get_var( "SELECT COUNT(*) FROM {$wpdb->postmeta} s INNER JOIN {$wpdb->posts} p ON p.ID = s.post_id WHERE s.meta_key = '_b2bking_rf_skip' AND s.meta_value = 'other'" );
	}

	/**
	 * Protected records whose unencrypted copies still have to be removed after an interrupted run.
	 */
	private static function pending_sql( $select, $suffix ) {
		global $wpdb;
		return $wpdb->prepare( "SELECT {$select} FROM {$wpdb->postmeta} c INNER JOIN {$wpdb->posts} p ON p.ID = c.post_id AND p.post_type = %s LEFT JOIN {$wpdb->postmeta} s ON s.post_id = c.post_id AND s.meta_key = '_b2bking_rf_skip' WHERE c.meta_key = '_b2bking_rf_cleanup' AND s.meta_id IS NULL {$suffix}", self::POST_TYPE ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
	}

	/**
	 * User meta keys that can hold registration file IDs. Multi-file keys are the field ID followed by an index,
	 * so "12" + "3" can be field 123's own key; such keys are left out when field 123 isn't a file field.
	 */
	private static function field_keys() {
		global $wpdb;
		$fields = $wpdb->get_results( "SELECT p.ID AS id, m.meta_value AS type FROM {$wpdb->posts} p LEFT JOIN {$wpdb->postmeta} m ON m.post_id = p.ID AND m.meta_key = 'b2bking_custom_field_field_type' WHERE p.post_type = 'b2bking_custom_field'" );
		if ( $wpdb->last_error ) {
			throw new RuntimeException( __( 'Registration field references could not be checked.', 'b2bking' ) );
		}
		$files  = array();
		$others = array();
		foreach ( (array) $fields as $field ) {
			if ( 'file' === $field->type ) {
				$files[] = (string) $field->id;
			} else {
				$others[ (string) $field->id ] = true;
			}
		}
		$keys = array();
		foreach ( $files as $id ) {
			$keys[] = 'b2bking_custom_field_' . $id;
			for ( $i = 0; $i < 50; $i++ ) {
				if ( ! isset( $others[ $id . $i ] ) ) {
					$keys[] = 'b2bking_custom_field_' . $id . $i;
				}
			}
		}
		return array_values( array_unique( $keys ) );
	}
	private static function recheck_missing() {
		global $wpdb;
		$cursor = max( 0, (int) get_option( 'b2king_rf_missing_cursor', 0 ) );
		$ids    = $wpdb->get_col(
			$wpdb->prepare(
				"SELECT post_id FROM {$wpdb->postmeta} WHERE meta_key = '_b2bking_rf_skip' AND meta_value = 'missing' AND post_id > %d ORDER BY post_id ASC LIMIT 500",
				$cursor
			)
		);
		if ( empty( $ids ) && $cursor > 0 ) {
			update_option( 'b2king_rf_missing_cursor', 0, false );
			$ids = $wpdb->get_col( "SELECT post_id FROM {$wpdb->postmeta} WHERE meta_key = '_b2bking_rf_skip' AND meta_value = 'missing' ORDER BY post_id ASC LIMIT 500" );
		}
		if ( empty( $ids ) ) {
			return;
		}
		update_option( 'b2king_rf_missing_cursor', (int) end( $ids ), false );
		foreach ( $ids as $id ) {
			$file = get_attached_file( $id, true );
			if ( $file && @is_file( $file ) ) { // phpcs:ignore
				delete_post_meta( $id, '_b2bking_rf_skip' );
			}
		}
	}

	private static function job() {
		$job = get_option( self::JOB_OPTION, array() );
		return wp_parse_args(
			is_array( $job ) ? $job : array(),
			array(
				'status'    => 'idle',
				'run'       => '',
				'total'     => 0,
				'done'      => 0,
				'protected' => 0,
				'missing'   => 0,
				'remote'    => 0,
				'other'     => 0,
				'heartbeat' => 0,
				'started'   => 0,
				'finished'  => 0,
				'retried'   => false,
			)
		);
	}

	private static function save_job( $job ) {
		update_option( self::JOB_OPTION, $job, false );
	}

	public static function status() {
		$job = self::job();
		return array(
			'status'     => $job['status'],
			'total'      => max( (int) $job['total'], (int) $job['done'] ),
			'done'       => (int) $job['done'],
			'protected'  => (int) $job['protected'],
			'missing'    => (int) $job['missing'],
			'remote'     => (int) $job['remote'],
			'other'      => (int) $job['other'],
			'stale'      => 'running' === $job['status'] && time() - (int) $job['heartbeat'] > 60,
			'background' => self::background(),
		);
	}

	private static function start( $retry = false ) {
		global $wpdb;
		$job = self::job();
		if ( 'running' === $job['status'] ) {
			return self::status();
		}
		if ( ! self::storage_dir() || ! self::site_key() || ! self::backend() ) {
			return new WP_Error( 'not_ready', __( "Older files can't be protected on this server right now, so nothing was changed.", 'b2bking' ) );
		}
		if ( $retry ) {
			foreach ( $wpdb->get_col( "SELECT post_id FROM {$wpdb->postmeta} WHERE meta_key = '_b2bking_rf_skip' AND meta_value = 'other'" ) as $id ) {
				delete_post_meta( $id, '_b2bking_rf_skip' );
			}
		}
		$total = self::legacy_count( true );
		$now   = time();
		self::save_job(
			array(
				'status'    => $total ? 'running' : 'done',
				'run'       => wp_generate_uuid4(),
				'total'     => $total,
				'done'      => 0,
				'protected' => 0,
				'missing'   => 0,
				'remote'    => 0,
				'other'     => 0,
				'heartbeat' => $now,
				'started'   => $now,
				'finished'  => $total ? 0 : $now,
				'retried'   => (bool) $retry,
			)
		);
		delete_transient( self::COUNT_CACHE );
		if ( $total ) {
			self::schedule_watchdog();
			self::schedule_tick();
		}
		return self::status();
	}

	public static function tick() {
		self::run( 18.0, true );
	}

	public static function watchdog() {
		$job = self::job();
		if ( 'running' !== $job['status'] ) {
			self::unschedule();
		} elseif ( time() - (int) $job['heartbeat'] > 90 ) {
			self::schedule_tick();
		}
	}

	private static function run( $seconds, $background ) {
		$job = self::job();
		if ( 'running' !== $job['status'] ) {
			return;
		}
		$token = self::lock();
		if ( ! $token ) {
			return;
		}
		$started = microtime( true );
		try {
			if ( function_exists( 'wc_set_time_limit' ) ) {
				wc_set_time_limit( 0 );
			}
			self::beat( $token, true );
			$more = true;
			while ( $more && microtime( true ) - $started < $seconds && self::owns_lock( $token ) ) {
				$more = self::step( $token );
				self::beat( $token );
			}
			if ( ! $more ) {
				self::complete();
			} elseif ( $background ) {
				self::schedule_tick( true );
			}
		} catch ( Throwable $e ) {
			self::log( 'The registration files job paused and will resume: ' . $e->getMessage() );
		}
		self::unlock( $token );
	}

	private static function step( $token ) {
		$pending = self::query_int( self::pending_sql( 'c.post_id', 'ORDER BY c.post_id ASC LIMIT 1' ) );
		if ( $pending ) {
			// A file switched by an interrupted run: finish removing its unencrypted copies.
			self::bump( self::finish( $pending ) ? 'protected' : self::skip( $pending, 'other' ) );
			return true;
		}
		$id      = self::query_int( self::candidate_sql( 'DISTINCT p.ID', 'ORDER BY p.ID ASC LIMIT 1' ) );
		$context = 'registration';
		if ( $id && ( self::is_po_reference( $id ) || self::is_quote_reference( $id ) ) ) {
			// One legacy attachment can serve both a private registration field and a shared conversation/PO link.
			$context = 'shared';
		}
		if ( ! $id ) {
			$id      = self::query_int( self::quote_sql( 'DISTINCT p.ID', 'ORDER BY p.ID ASC LIMIT 1' ) );
			$context = 'quote';
		}
		if ( ! $id ) {
			$id      = self::query_int( self::legacy_quote_sql( 'DISTINCT p.ID', 'ORDER BY p.ID ASC LIMIT 1' ) );
			$context = 'quote';
		}
		if ( ! $id ) {
			$id      = self::query_int( self::order_sql( 'x.ID', 'ORDER BY x.ID ASC LIMIT 1' ) );
			$context = 'po';
		}
		if ( ! $id ) {
			return false;
		}
		$outcome = self::process( $id, $token, $context );
		if ( '' !== $outcome ) {
			self::bump( $outcome );
		}
		return true;
	}

	/**
	 * Copy, verify, switch, delete: the original stays untouched until its encrypted copy has been verified.
	 */
	private static function process( $id, $token, $context = 'registration' ) {
		global $wpdb;
		if ( 'attachment' !== get_post_type( $id ) ) {
			return '';
		}
		self::discard_staged( $id );

		// A file that keeps stopping the job (for example by running out of time or memory) is left as it is.
		$run      = self::job()['run'];
		$tries    = explode( ':', (string) get_post_meta( $id, '_b2bking_rf_try', true ) );
		$attempts = ( 2 === count( $tries ) && $tries[0] === $run ) ? (int) $tries[1] + 1 : 1;
		if ( $attempts > 3 ) {
			return self::skip( $id, 'other' );
		}
		update_post_meta( $id, '_b2bking_rf_try', $run . ':' . $attempts );

		$uploads  = wp_get_upload_dir();
		$attached = get_attached_file( $id, true );
		$source   = function_exists( 'wp_get_original_image_path' ) ? wp_get_original_image_path( $id, true ) : false;
		if ( ! $source || ! @is_file( $source ) ) { // phpcs:ignore
			$source = $attached;
		}
		if ( self::is_remote( $id ) ) {
			return self::skip( $id, 'remote' );
		}
		if ( ! $attached || ! $source || ! @is_file( $source ) ) { // phpcs:ignore
			return self::skip( $id, 'missing' );
		}
		// Another attachment (for example a WPML duplicate or a product image) uses the same file: leave both untouched.
		$shared_file = $wpdb->get_var( $wpdb->prepare( "SELECT post_id FROM {$wpdb->postmeta} WHERE meta_key = '_wp_attached_file' AND meta_value = %s AND post_id <> %d LIMIT 1", get_post_meta( $id, '_wp_attached_file', true ), $id ) );
		if ( $wpdb->last_error ) {
			throw new RuntimeException( __( 'Shared attachment references could not be checked before migration.', 'b2bking' ) );
		}
		if ( $shared_file ) {
			return self::skip( $id, 'other' );
		}
		clearstatcache( true, $source );
		$size   = @filesize( $source ); // phpcs:ignore
		$mtime  = @filemtime( $source ); // phpcs:ignore
		$inside = 0 === strpos( wp_normalize_path( $attached ), wp_normalize_path( trailingslashit( $uploads['basedir'] ) ) );
		if ( false === $size || ! $inside || ! @is_readable( $source ) || ! wp_is_writable( dirname( $attached ) ) || ! self::ready( $size ) ) { // phpcs:ignore
			return self::skip( $id, 'other' );
		}

		$file_token = self::token();
		if ( '' === $file_token ) {
			return self::skip( $id, 'other' );
		}
		// Copy and verify first. The staged path lets an interrupted run remove a half-written copy.
		$relative = self::relative( $file_token );
		update_post_meta( $id, '_b2bking_rf_path', $relative );
		$stored = self::store(
			$source,
			$file_token,
			function () use ( $token ) {
				self::beat( $token );
			}
		);
		clearstatcache( true, $source );
		if ( false === $stored || @filesize( $source ) !== $size || @filemtime( $source ) !== $mtime ) { // phpcs:ignore
			self::discard_staged( $id );
			return self::skip( $id, 'other' );
		}
		if ( ! self::owns_lock( $token ) ) {
			// Another runner took over after a long pause: drop only this copy and let it continue.
			self::delete_path( $relative );
			return '';
		}

		update_post_meta( $id, '_b2bking_rf_name', self::display_name( wp_basename( $source ) ) );
		update_post_meta( $id, '_b2bking_rf_size', $stored );
		update_post_meta( $id, '_b2bking_rf_context', $context );
		update_post_meta( $id, '_b2bking_rf_shared', in_array( $context, array( 'po', 'quote', 'shared' ), true ) ? 1 : '' );
		update_post_meta(
			$id,
			'_b2bking_rf_cleanup',
			array(
				'file'   => $attached,
				'meta'   => get_post_meta( $id, '_wp_attachment_metadata', true ),
				'backup' => get_post_meta( $id, '_wp_attachment_backup_sizes', true ),
			)
		);

		// Switch: from this single update on, B2BKing serves the protected copy under the same ID.
		if ( ! self::convert( $id, $file_token ) ) {
			self::discard_staged( $id );
			return '';
		}
		return self::finish( $id ) ? 'protected' : self::skip( $id, 'other' );
	}

	private static function finish( $id ) {
		$cleanup = get_post_meta( $id, '_b2bking_rf_cleanup', true );
		if ( ! self::record( $id ) || ! is_array( $cleanup ) || empty( $cleanup['file'] ) ) {
			return false;
		}
		delete_post_meta( $id, '_wp_attached_file' );
		delete_post_meta( $id, '_wp_attachment_metadata' );
		delete_post_meta( $id, '_wp_attachment_backup_sizes' );
		delete_post_meta( $id, '_b2bking_rf_try' );

		// Remove every unencrypted copy, then confirm on disk: older WordPress versions report success either way.
		// Like wp_delete_attachment(), backup sizes are passed to core only when they exist (core reads $meta['file'] for them).
		$meta    = ( isset( $cleanup['meta'] ) && is_array( $cleanup['meta'] ) ) ? $cleanup['meta'] : array();
		$backup  = isset( $cleanup['backup'] ) ? $cleanup['backup'] : '';
		$uploads = wp_get_upload_dir();
		wp_delete_attachment_files( $id, $meta, ( is_array( $backup ) && $backup && ! empty( $meta['file'] ) ) ? $backup : false, $cleanup['file'] );
		$left = false;
		foreach ( self::plain_copies( $id, $cleanup['file'], $meta, $backup ) as $path ) {
			clearstatcache( true, $path );
			if ( @file_exists( $path ) ) { // phpcs:ignore
				wp_delete_file_from_directory( $path, $uploads['basedir'] );
				clearstatcache( true, $path );
				$left = $left || @file_exists( $path ); // phpcs:ignore
			}
		}
		if ( $left ) {
			return false;
		}
		delete_post_meta( $id, '_b2bking_rf_cleanup' );
		return true;
	}

	private static function plain_copies( $post_id, $file, $meta, $backup ) {
		$dir   = dirname( $file );
		$paths = array( $file );

		// WordPress deliberately preserves a thumbnail that another attachment references.
		if ( ! empty( $meta['thumb'] ) && is_string( $meta['thumb'] ) ) {
			global $wpdb;
			$shared = $wpdb->get_var(
				$wpdb->prepare(
					"SELECT meta_id FROM {$wpdb->postmeta} WHERE meta_key = '_wp_attachment_metadata' AND meta_value LIKE %s AND post_id <> %d LIMIT 1",
					'%' . $wpdb->esc_like( $meta['thumb'] ) . '%',
					$post_id
				)
			);
			if ( $wpdb->last_error ) {
				throw new RuntimeException( $wpdb->last_error );
			}
			if ( ! $shared ) {
				$paths[] = path_join( $dir, wp_basename( $meta['thumb'] ) );
			}
		}
		foreach ( array( 'original_image', 'source_image', 'animated_video', 'animated_video_poster' ) as $key ) {
			if ( ! empty( $meta[ $key ] ) && is_string( $meta[ $key ] ) ) {
				$paths[] = path_join( $dir, wp_basename( $meta[ $key ] ) );
			}
		}
		foreach ( array( isset( $meta['sizes'] ) ? $meta['sizes'] : array(), $backup ) as $group ) {
			foreach ( (array) $group as $size ) {
				if ( is_array( $size ) && ! empty( $size['file'] ) && is_string( $size['file'] ) ) {
					$paths[] = path_join( $dir, wp_basename( $size['file'] ) );
				}
			}
		}
		return array_unique( $paths );
	}

	private static function convert( $id, $file_token ) {
		global $wpdb;
		$updated = $wpdb->query( $wpdb->prepare( "UPDATE {$wpdb->posts} SET post_type = %s, post_status = 'private', post_title = %s, post_name = %s, guid = '' WHERE ID = %d AND post_type = 'attachment'", self::POST_TYPE, self::TITLE, 'rf-' . $file_token . '-' . (int) $id, (int) $id ) );
		clean_post_cache( (int) $id );
		return 1 === (int) $updated;
	}

	private static function discard_staged( $id ) {
		$relative = get_post_meta( $id, '_b2bking_rf_path', true );
		if ( $relative && 'attachment' === get_post_type( $id ) ) {
			self::delete_path( $relative );
			foreach ( array( '_b2bking_rf_path', '_b2bking_rf_name', '_b2bking_rf_size', '_b2bking_rf_cleanup', '_b2bking_rf_context', '_b2bking_rf_shared' ) as $key ) {
				delete_post_meta( $id, $key );
			}
		}
	}

	private static function skip( $id, $reason ) {
		update_post_meta( $id, '_b2bking_rf_skip', $reason );
		delete_post_meta( $id, '_b2bking_rf_try' );
		return $reason;
	}

	private static function bump( $outcome ) {
		$job = self::job();
		$key = in_array( $outcome, array( 'protected', 'missing', 'remote' ), true ) ? $outcome : 'other';
		$job['done']++;
		$job[ $key ]++;
		$job['heartbeat'] = time();
		self::save_job( $job );
	}

	private static function complete() {
		$job             = self::job();
		$job['status']   = 'done';
		$job['finished'] = time();
		self::save_job( $job );
		delete_transient( self::COUNT_CACHE );
		self::unschedule();
	}

	/**
	 * True when the attachment is served from somewhere other than this site's uploads folder (for example a
	 * media offload service). B2BKing can't remove that copy, so such files are left as they are.
	 */
	private static function is_remote( $id ) {
		$url     = wp_get_attachment_url( $id );
		$uploads = wp_get_upload_dir();
		if ( ! $url || empty( $uploads['baseurl'] ) ) {
			return false;
		}
		$local = preg_replace( '#^[a-z]+://#i', '', trailingslashit( $uploads['baseurl'] ) );
		return 0 !== strpos( preg_replace( '#^[a-z]+://#i', '', $url ), $local );
	}

	/*
	 * Single runner lock and background scheduling (same approach as the price storage job)
	 */

	private static function lock() {
		global $wpdb;
		$token = wp_generate_uuid4();
		$value = $token . '|' . ( time() + 300 );
		if ( 1 === (int) $wpdb->query( $wpdb->prepare( "INSERT IGNORE INTO {$wpdb->options} (option_name, option_value, autoload) VALUES (%s, %s, 'no')", self::LOCK_OPTION, $value ) ) ) {
			return $token;
		}
		$seen  = (string) $wpdb->get_var( $wpdb->prepare( "SELECT option_value FROM {$wpdb->options} WHERE option_name = %s", self::LOCK_OPTION ) );
		$parts = explode( '|', $seen );
		if ( isset( $parts[1] ) && (int) $parts[1] < time() && 1 === (int) $wpdb->query( $wpdb->prepare( "UPDATE {$wpdb->options} SET option_value = %s WHERE option_name = %s AND option_value = %s", $value, self::LOCK_OPTION, $seen ) ) ) {
			return $token;
		}
		return false;
	}

	private static function owns_lock( $token ) {
		global $wpdb;
		$seen = (string) $wpdb->get_var( $wpdb->prepare( "SELECT option_value FROM {$wpdb->options} WHERE option_name = %s", self::LOCK_OPTION ) );
		return 0 === strpos( $seen, $token . '|' );
	}

	private static function beat( $token, $force = false ) {
		global $wpdb;
		if ( ! $force && time() - self::$beat < 15 ) {
			return;
		}
		self::$beat = time();
		$wpdb->query( $wpdb->prepare( "UPDATE {$wpdb->options} SET option_value = %s WHERE option_name = %s AND option_value LIKE %s", $token . '|' . ( time() + 300 ), self::LOCK_OPTION, $wpdb->esc_like( $token . '|' ) . '%' ) );
		$job              = self::job();
		$job['heartbeat'] = time();
		self::save_job( $job );
	}

	private static function unlock( $token ) {
		global $wpdb;
		$wpdb->query( $wpdb->prepare( "DELETE FROM {$wpdb->options} WHERE option_name = %s AND option_value LIKE %s", self::LOCK_OPTION, $wpdb->esc_like( $token . '|' ) . '%' ) );
	}

	private static function background() {
		return function_exists( 'as_enqueue_async_action' ) && function_exists( 'as_schedule_recurring_action' );
	}

	private static function schedule_tick( $force = false ) {
		if ( ! self::background() ) {
			return false;
		}
		if ( ! $force && function_exists( 'as_has_scheduled_action' ) && as_has_scheduled_action( self::TICK_HOOK, array(), self::GROUP ) ) {
			return true;
		}
		return (bool) as_enqueue_async_action( self::TICK_HOOK, array(), self::GROUP, ! $force );
	}

	private static function schedule_watchdog() {
		if ( ! self::background() || ( function_exists( 'as_has_scheduled_action' ) && as_has_scheduled_action( self::WATCHDOG_HOOK, array(), self::GROUP ) ) ) {
			return;
		}
		as_schedule_recurring_action( time() + 300, 300, self::WATCHDOG_HOOK, array(), self::GROUP, true );
	}

	private static function unschedule() {
		if ( function_exists( 'as_unschedule_all_actions' ) ) {
			as_unschedule_all_actions( self::TICK_HOOK, array(), self::GROUP );
			as_unschedule_all_actions( self::WATCHDOG_HOOK, array(), self::GROUP );
		}
	}

	private static function log( $message ) {
		if ( function_exists( 'wc_get_logger' ) ) {
			wc_get_logger()->warning( $message, array( 'source' => 'b2bking-registration-files' ) );
		}
	}

	/*
	 * Tools > Cache & System
	 */

	private static function visible() {
		if ( null === self::$visible ) {
			self::$visible = false;
			$screen        = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
			$screens       = array( 'b2bking_page_b2bking_tools', strtolower( esc_html__( 'b2bking', 'b2bking' ) ) . '_page_b2bking_tools' );
			if ( $screen && in_array( $screen->id, $screens, true ) && self::enabled() && current_user_can( 'manage_options' ) ) {
				$job           = self::job();
				self::$visible = 'running' === $job['status'] || self::legacy_count() > 0 || ( ! $job['retried'] && self::retryable_count() > 0 );
			}
		}
		return self::$visible;
	}

	public static function enqueue() {
		if ( ! self::visible() ) {
			return;
		}
		$base = plugin_dir_url( __FILE__ );
		wp_enqueue_style( 'b2bking-registration-files', $base . 'registration-files.css', array(), B2BKING_VERSION );
		wp_enqueue_script( 'b2bking-registration-files', $base . 'registration-files.js', array(), B2BKING_VERSION, true );
		wp_localize_script(
			'b2bking-registration-files',
			'b2bkingRegistrationFiles',
			array(
				'ajaxUrl' => admin_url( 'admin-ajax.php' ),
				'nonce'   => wp_create_nonce( 'b2bking_registration_files' ),
				'status'  => self::status(),
				'retry'   => ! self::legacy_count() && 'running' !== self::job()['status'],
				'strings' => array(
					/* translators: 1: files processed so far, 2: total number of files */
					'progress'      => __( '%1$s of %2$s', 'b2bking' ),
					/* translators: 1: files processed so far, 2: total number of files */
					'protecting'    => __( 'Protecting older files… %1$s of %2$s', 'b2bking' ),
					/* translators: %s: number of files */
					'allProtected'  => array( __( 'Your older file is protected', 'b2bking' ), __( 'All %s older files are protected', 'b2bking' ) ),
					/* translators: %s: number of files */
					'someProtected' => array( __( '%s older file is protected', 'b2bking' ), __( '%s older files are protected', 'b2bking' ) ),
					'checked'       => __( 'Older files checked', 'b2bking' ),
					/* translators: %s: number of files */
					'missing'       => array( __( '%s file no longer exists on the server, so there was nothing to protect.', 'b2bking' ), __( '%s files no longer exist on the server, so there was nothing to protect.', 'b2bking' ) ),
					/* translators: %s: number of files */
					'remote'        => array( __( '%s file is kept by an external media service, so it was left as it is.', 'b2bking' ), __( '%s files are kept by an external media service, so they were left as they are.', 'b2bking' ) ),
					/* translators: %s: number of files */
					'other'         => array( __( "%s file couldn't be changed on the server, so it was left as it is.", 'b2bking' ), __( "%s files couldn't be changed on the server, so they were left as they are.", 'b2bking' ) ),
					'automatic'     => __( 'New uploads are protected automatically.', 'b2bking' ),
					'requestFailed' => __( "The request didn't go through. Please reload the page.", 'b2bking' ),
				),
			)
		);
	}

	public static function render_section() {
		if ( ! self::visible() ) {
			return;
		}
		$count = self::legacy_count();
		$retry = ! $count && 'running' !== self::job()['status'];
		$count = $retry ? self::retryable_count() : $count;
		?>
		<div id="b2brf">
			<h3><?php esc_html_e( 'Registration Files', 'b2bking' ); ?></h3>
			<?php /* translators: %s: number of files */ ?>
			<p id="b2brf-text"><?php echo esc_html( $retry ? sprintf( _n( "%s older file couldn't be protected last time.", "%s older files couldn't be protected last time.", $count, 'b2bking' ), number_format_i18n( $count ) ) : sprintf( _n( "%s older file is not protected yet. Protecting it encrypts the file, so it's stored more securely on your server.", "%s older files are not protected yet. Protecting them encrypts the files, so they're stored more securely on your server.", $count, 'b2bking' ), number_format_i18n( $count ) ) ); ?></p>
			<div class="b2brf-row">
				<button type="button" class="b2brf-btn" id="b2brf-protect"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg> <?php $retry ? esc_html_e( 'Try again', 'b2bking' ) : esc_html_e( 'Protect files', 'b2bking' ); ?></button>
				<button type="button" class="b2brf-link" id="b2brf-view" hidden><?php esc_html_e( 'View progress', 'b2bking' ); ?></button>
			</div>
		</div>
		<div id="b2brf-modal" hidden>
			<div class="b2brf-box" role="dialog" aria-modal="true" aria-label="<?php esc_attr_e( 'Registration Files', 'b2bking' ); ?>">
				<button type="button" class="b2brf-x" data-close aria-label="<?php esc_attr_e( 'Close', 'b2bking' ); ?>">&times;</button>
				<div class="b2brf-step" data-step="confirm">
					<?php /* translators: %s: number of files */ ?>
					<h2><?php echo esc_html( sprintf( _n( '%s older file found', '%s older files found', $count, 'b2bking' ), number_format_i18n( $count ) ) ); ?></h2>
					<p><?php echo $count > 500 ? esc_html__( 'This can take a few minutes. It runs in the background.', 'b2bking' ) : esc_html__( 'This usually takes less than a minute. It runs in the background.', 'b2bking' ); ?></p>
					<p class="b2brf-muted" id="b2brf-error" hidden></p>
					<div class="b2brf-actions">
						<button type="button" class="b2brf-btn" data-start><?php esc_html_e( 'Start', 'b2bking' ); ?></button>
						<button type="button" class="b2brf-btn b2brf-btn-ghost" data-close><?php esc_html_e( 'Cancel', 'b2bking' ); ?></button>
					</div>
				</div>
				<div class="b2brf-step" data-step="progress" hidden>
					<h2><?php esc_html_e( 'Protecting older files…', 'b2bking' ); ?></h2>
					<div class="b2brf-bar"><div id="b2brf-bar"></div></div>
					<p class="b2brf-count" id="b2brf-count"></p>
					<p class="b2brf-muted"><?php esc_html_e( 'You can close this window. It keeps running in the background.', 'b2bking' ); ?></p>
					<div class="b2brf-actions">
						<button type="button" class="b2brf-btn b2brf-btn-ghost" data-close><?php esc_html_e( 'Close', 'b2bking' ); ?></button>
					</div>
				</div>
				<div class="b2brf-step" data-step="done" hidden>
					<div class="b2brf-icon"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></div>
					<h2 id="b2brf-done-title"></h2>
					<div id="b2brf-done-notes"></div>
					<p><?php esc_html_e( 'New uploads are protected automatically.', 'b2bking' ); ?></p>
					<div class="b2brf-actions">
						<button type="button" class="b2brf-btn" data-close><?php esc_html_e( 'Close', 'b2bking' ); ?></button>
					</div>
				</div>
			</div>
		</div>
		<?php
	}

	private static function authorize() {
		$raw_nonce = isset( $_REQUEST['nonce'] ) ? wp_unslash( $_REQUEST['nonce'] ) : '';
		if ( ! is_scalar( $raw_nonce ) || ! wp_verify_nonce( (string) $raw_nonce, 'b2bking_registration_files' ) ) {
			wp_send_json_error( array( 'message' => __( 'The security check failed. Please reload the page and try again.', 'b2bking' ) ), 403 );
		}
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( array( 'message' => __( 'You do not have permission to perform this action.', 'b2bking' ) ), 403 );
		}
	}

	public static function ajax_status() {
		self::authorize();
		wp_send_json_success( self::status() );
	}

	public static function ajax_start() {
		self::authorize();
		$result = self::start( ! empty( $_POST['retry'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Missing -- checked in authorize().
		if ( is_wp_error( $result ) ) {
			wp_send_json_error( array( 'message' => $result->get_error_message() ) );
		}
		wp_send_json_success( $result );
	}

	public static function ajax_run_step() {
		self::authorize();
		self::run( 8.0, false );
		wp_send_json_success( self::status() );
	}
}

B2bking_Registration_Files::init();
