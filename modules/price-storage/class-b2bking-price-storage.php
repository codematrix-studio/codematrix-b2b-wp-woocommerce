<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Runtime adapter for high-performance individual customer price storage.
 *
 * Product meta always wins. The custom table is consulted only when a legacy
 * key is absent, so interrupted migrations and legacy writers remain safe.
 */
class B2bking_Price_Storage {
	const OPTION        = 'b2bking_price_storage';
	const JOB_OPTION    = 'b2bking_price_storage_job';
	const LOCK_OPTION   = 'b2bking_price_storage_lock';
	const NETWORK_OPTION = 'b2bking_price_storage_active_sites';

	const STATE_STANDARD   = 'standard';
	const STATE_OPTIMIZING = 'optimizing';
	const STATE_ACTIVE     = 'high-performance';
	const STATE_RESTORING  = 'moving-back';

	private static $config_cache = array();
	private static $table_exists = array();
	private static $read_cache   = array();
	private static $queue        = array();
	private static $delete_all   = array();
	private static $product_meta_deletes = array();
	private static $duplicate_sources = array();
	private static $internal_depth = 0;
	private static $hooks_registered = false;

	public static function init() {
		add_filter( 'wpmu_drop_tables', array( __CLASS__, 'wpmu_drop_tables' ), 10, 2 );

		if ( is_admin() ) {
			require_once __DIR__ . '/class-b2bking-price-storage-job.php';
			require_once __DIR__ . '/class-b2bking-price-storage-admin.php';
			B2bking_Price_Storage_Admin::init();
		}

		if ( defined( 'WP_CLI' ) && WP_CLI ) {
			require_once __DIR__ . '/class-b2bking-price-storage-job.php';
			require_once __DIR__ . '/class-b2bking-price-storage-cli.php';
			B2bking_Price_Storage_CLI::init();
		}

		if ( self::codematrix_b2b_price_storage_should_register_runtime_hooks() ) {
			self::codematrix_b2b_price_storage_register_runtime_hooks();
		}
	}

	private static function codematrix_b2b_price_storage_should_register_runtime_hooks() {
		if ( self::get_state() !== self::STATE_STANDARD ) {
			return true;
		}

		if ( is_multisite() ) {
			$sites = get_network_option( null, self::NETWORK_OPTION, array() );
			return ! empty( $sites );
		}

		return false;
	}

	private static function codematrix_b2b_price_storage_register_runtime_hooks() {
		if ( self::$hooks_registered ) {
			return;
		}
		self::$hooks_registered = true;

		require_once __DIR__ . '/class-b2bking-price-storage-job.php';
		B2bking_Price_Storage_Job::register_hooks();

		add_filter( 'default_post_metadata', array( __CLASS__, 'read_default_metadata' ), 10, 5 );
		add_action( 'added_post_meta', array( __CLASS__, 'queue_meta_write' ), PHP_INT_MAX, 4 );
		add_action( 'updated_post_meta', array( __CLASS__, 'queue_meta_write' ), PHP_INT_MAX, 4 );
		add_action( 'pmxi_update_post_meta', array( __CLASS__, 'queue_wp_all_import_write' ), PHP_INT_MAX, 3 );
		add_action( 'shutdown', array( __CLASS__, 'flush_write_queue' ), PHP_INT_MAX );

		add_filter( 'add_post_metadata', array( __CLASS__, 'guard_unique_add' ), 10, 5 );
		add_filter( 'update_post_metadata', array( __CLASS__, 'guard_update' ), 10, 5 );
		add_filter( 'delete_post_metadata', array( __CLASS__, 'handle_delete_before' ), 5, 5 );
		add_action( 'deleted_post_meta', array( __CLASS__, 'handle_delete_after' ), 5, 4 );

		add_action( 'updated_product_meta', array( __CLASS__, 'handle_stale_product_update' ), PHP_INT_MAX, 4 );
		add_filter( 'delete_post_metadata_by_mid', array( __CLASS__, 'remember_product_meta_delete' ), 5, 2 );
		add_action( 'deleted_product_meta', array( __CLASS__, 'handle_stale_product_delete' ), PHP_INT_MAX, 4 );
		add_action( 'deleted_post', array( __CLASS__, 'delete_product_rows' ), 10, 1 );

		add_filter( 'woocommerce_rest_pre_insert_product_object', array( __CLASS__, 'remove_woocommerce_noops' ), 20, 2 );
		add_filter( 'woocommerce_rest_pre_insert_product_variation_object', array( __CLASS__, 'remove_woocommerce_noops' ), 20, 2 );
		add_filter( 'woocommerce_product_import_pre_insert_product_object', array( __CLASS__, 'remove_woocommerce_import_noops' ), 20, 2 );
		add_action( 'woocommerce_rest_insert_product_object', array( __CLASS__, 'handle_rest_null_deletes' ), 20, 3 );
		add_action( 'woocommerce_rest_insert_product_variation_object', array( __CLASS__, 'handle_rest_null_deletes' ), 20, 3 );

		add_action( 'woocommerce_product_duplicate_before_save', array( __CLASS__, 'remember_duplicate_source' ), 10, 2 );
		add_action( 'woocommerce_after_product_object_save', array( __CLASS__, 'copy_duplicate_rows' ), PHP_INT_MAX, 2 );
	}

	public static function get_config( $refresh = false ) {
		global $wpdb;
		$blog_id = get_current_blog_id();
		if ( $refresh || ! isset( self::$config_cache[ $blog_id ] ) ) {
			if ( $refresh ) {
				$raw = $wpdb->get_var( $wpdb->prepare( "SELECT option_value FROM {$wpdb->options} WHERE option_name = %s", self::OPTION ) );
				if ( $wpdb->last_error ) {
					throw new RuntimeException( $wpdb->last_error );
				}
				$config = null === $raw ? array() : maybe_unserialize( $raw );
				if ( null !== $raw && ! is_array( $config ) ) {
					throw new RuntimeException( __( 'The saved customer price storage configuration is invalid.', 'b2bking' ) );
				}
			} else {
				$config = get_option( self::OPTION, array() );
				if ( ! is_array( $config ) ) {
					throw new RuntimeException( __( 'The saved customer price storage configuration is invalid.', 'b2bking' ) );
				}
			}
			$config = wp_parse_args(
				$config,
				array(
					'state'         => self::STATE_STANDARD,
					'schema'        => 1,
					'key_collation' => '',
				)
			);
			$allowed_states = array( self::STATE_STANDARD, self::STATE_OPTIMIZING, self::STATE_ACTIVE, self::STATE_RESTORING );
			if ( ! in_array( $config['state'], $allowed_states, true ) ) {
				throw new RuntimeException( __( 'The saved customer price storage state is not supported.', 'b2bking' ) );
			}
			self::$config_cache[ $blog_id ] = $config;
		}
		return self::$config_cache[ $blog_id ];
	}

	public static function get_state( $refresh = false ) {
		$config = self::get_config( $refresh );
		return isset( $config['state'] ) ? $config['state'] : self::STATE_STANDARD;
	}

	public static function set_state( $state, $extra = array() ) {
		$allowed = array( self::STATE_STANDARD, self::STATE_OPTIMIZING, self::STATE_ACTIVE, self::STATE_RESTORING );
		if ( ! in_array( $state, $allowed, true ) ) {
			return false;
		}

		$config          = array_merge( self::get_config(), (array) $extra );
		$config['state'] = $state;
		if ( false === get_option( self::OPTION, false ) ) {
			add_option( self::OPTION, $config, '', 'yes' );
		} else {
			update_option( self::OPTION, $config, true );
		}
		self::$config_cache[ get_current_blog_id() ] = $config;
		self::codematrix_b2b_price_storage_update_network_active_sites( $state );
		if ( self::STATE_STANDARD !== $state ) {
			self::codematrix_b2b_price_storage_register_runtime_hooks();
		}
		return true;
	}

	public static function compare_set_state( $expected_states, $state, $extra = array() ) {
		global $wpdb;
		$allowed = array( self::STATE_STANDARD, self::STATE_OPTIMIZING, self::STATE_ACTIVE, self::STATE_RESTORING );
		if ( ! in_array( $state, $allowed, true ) ) {
			return false;
		}

		$raw = $wpdb->get_var( $wpdb->prepare( "SELECT option_value FROM {$wpdb->options} WHERE option_name = %s", self::OPTION ) );
		if ( null === $raw ) {
			return false;
		}
		$config = maybe_unserialize( $raw );
		$config = wp_parse_args( is_array( $config ) ? $config : array(), array( 'state' => self::STATE_STANDARD, 'schema' => 1, 'key_collation' => '' ) );
		if ( ! in_array( $config['state'], (array) $expected_states, true ) ) {
			return false;
		}
		$config          = array_merge( $config, (array) $extra );
		$config['state'] = $state;
		$new_raw         = maybe_serialize( $config );
		$updated         = $new_raw === $raw ? 1 : $wpdb->query( $wpdb->prepare( "UPDATE {$wpdb->options} SET option_value = %s WHERE option_name = %s AND BINARY option_value = BINARY %s", $new_raw, self::OPTION, $raw ) );
		if ( 1 !== (int) $updated ) {
			return false;
		}
		wp_cache_delete( self::OPTION, 'options' );
		wp_cache_delete( 'alloptions', 'options' );
		self::$config_cache[ get_current_blog_id() ] = $config;
		self::codematrix_b2b_price_storage_update_network_active_sites( $state );
		if ( self::STATE_STANDARD !== $state ) {
			self::codematrix_b2b_price_storage_register_runtime_hooks();
		}
		return true;
	}

	private static function codematrix_b2b_price_storage_update_network_active_sites( $state ) {
		if ( ! is_multisite() ) {
			return;
		}
		$blog_id = get_current_blog_id();
		$sites   = array_map( 'absint', (array) get_network_option( null, self::NETWORK_OPTION, array() ) );
		if ( self::STATE_STANDARD === $state ) {
			$sites = array_values( array_diff( $sites, array( $blog_id ) ) );
		} elseif ( ! in_array( $blog_id, $sites, true ) ) {
			$sites[] = $blog_id;
		}
		update_network_option( null, self::NETWORK_OPTION, array_values( array_unique( $sites ) ) );
	}

	public static function is_standard() {
		return self::get_state() === self::STATE_STANDARD;
	}

	public static function is_bridge_active() {
		return in_array( self::get_state(), array( self::STATE_OPTIMIZING, self::STATE_ACTIVE ), true );
	}

	public static function table_name() {
		global $wpdb;
		return $wpdb->prefix . 'b2bking_customer_prices';
	}

	public static function table_exists( $refresh = false ) {
		global $wpdb;
		$blog_id = get_current_blog_id();
		if ( $refresh || ! array_key_exists( $blog_id, self::$table_exists ) ) {
			$table = self::table_name();
			$found = $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $wpdb->esc_like( $table ) ) );
			if ( $wpdb->last_error ) {
				throw new RuntimeException( $wpdb->last_error );
			}
			self::$table_exists[ $blog_id ] = $table === $found;
		}
		return self::$table_exists[ $blog_id ];
	}

	public static function reset_runtime_cache() {
		$blog_id = get_current_blog_id();
		unset( self::$config_cache[ $blog_id ], self::$table_exists[ $blog_id ], self::$read_cache[ $blog_id ] );
	}

	public static function parse_key( $meta_key ) {
		$prefixes = array(
			'b2bking_regular_price_user_'      => 'regular_price',
			'b2bking_sale_price_user_'         => 'sale_price',
			'b2bking_product_pricetiers_user_' => 'tiers',
		);
		foreach ( $prefixes as $prefix => $column ) {
			if ( 0 === strpos( (string) $meta_key, $prefix ) ) {
				$suffix = substr( (string) $meta_key, strlen( $prefix ) );
				if ( '' !== $suffix ) {
					return array( 'column' => $column, 'suffix' => $suffix, 'prefix' => $prefix );
				}
			}
		}
		return false;
	}

	public static function is_price_key( $meta_key ) {
		return false !== self::parse_key( $meta_key );
	}

	public static function valid_suffix( $suffix ) {
		$suffix = (string) $suffix;
		return '' !== $suffix
			&& strlen( $suffix ) <= 60
			&& trim( $suffix ) === $suffix
			&& 1 === preg_match( '/^[\x21-\x7E]+$/', $suffix );
	}

	public static function valid_value( $column, $value ) {
		if ( ! is_scalar( $value ) && null !== $value ) {
			return false;
		}
		$value = (string) $value;
		$limit = 'tiers' === $column ? 2000 : 64;
		return strlen( $value ) <= $limit && ( '' === $value || 1 === preg_match( '/^[\x20-\x7E]+$/', $value ) );
	}

	public static function read_default_metadata( $value, $object_id, $meta_key, $single, $meta_type ) {
		if ( 'post' !== $meta_type || self::STATE_STANDARD === self::get_state() || ! self::table_exists() ) {
			return $value;
		}

		$parsed = self::parse_key( $meta_key );
		if ( ! $parsed || ! self::valid_suffix( $parsed['suffix'] ) ) {
			return $value;
		}

		$found = false;
		$stored = self::get_table_value( $object_id, $parsed['suffix'], $parsed['column'], $found );
		if ( ! $found ) {
			return $value;
		}
		return $single ? $stored : array( $stored );
	}

	public static function get_table_value( $product_id, $suffix, $column, &$found = null ) {
		global $wpdb;
		$found   = false;
		$blog_id = get_current_blog_id();
		$key     = absint( $product_id ) . '|' . $suffix;
		if ( isset( self::$read_cache[ $blog_id ][ $key ] ) ) {
			$row = self::$read_cache[ $blog_id ][ $key ];
		} else {
			$table = self::table_name();
			$row   = $wpdb->get_row( $wpdb->prepare( "SELECT regular_price, sale_price, tiers FROM {$table} WHERE product_id = %d AND customer_key = %s", $product_id, $suffix ), ARRAY_A ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
			if ( $wpdb->last_error ) {
				throw new RuntimeException( $wpdb->last_error );
			}
			$row = $row ? $row : array();
			self::$read_cache[ $blog_id ][ $key ] = $row;
		}
		if ( array_key_exists( $column, $row ) && null !== $row[ $column ] ) {
			$found = true;
			return $row[ $column ];
		}
		return '';
	}

	public static function clear_read_cache( $product_id = 0, $suffix = '' ) {
		$blog_id = get_current_blog_id();
		if ( ! isset( self::$read_cache[ $blog_id ] ) ) {
			return;
		}
		if ( $product_id && '' !== $suffix ) {
			unset( self::$read_cache[ $blog_id ][ absint( $product_id ) . '|' . $suffix ] );
		} elseif ( $product_id ) {
			$prefix = absint( $product_id ) . '|';
			foreach ( array_keys( self::$read_cache[ $blog_id ] ) as $key ) {
				if ( 0 === strpos( $key, $prefix ) ) {
					unset( self::$read_cache[ $blog_id ][ $key ] );
				}
			}
		} else {
			self::$read_cache[ $blog_id ] = array();
		}
	}

	public static function with_internal_guard( $callback ) {
		self::$internal_depth++;
		try {
			return call_user_func( $callback );
		} finally {
			self::$internal_depth--;
		}
	}

	public static function is_internal() {
		return self::$internal_depth > 0;
	}

	public static function queue_meta_write( $meta_id, $post_id, $meta_key, $meta_value ) {
		if ( self::is_internal() || ! self::is_bridge_active() || ! self::parse_key( $meta_key ) ) {
			return;
		}
		self::codematrix_b2b_price_storage_queue_identity( get_current_blog_id(), $post_id, $meta_key, null );
	}

	public static function queue_wp_all_import_write( $post_id, $meta_key, $meta_value ) {
		if ( self::is_internal() || ! self::is_bridge_active() || ! self::parse_key( $meta_key ) ) {
			return;
		}
		self::codematrix_b2b_price_storage_queue_identity( get_current_blog_id(), $post_id, $meta_key, $meta_value );
	}

	private static function codematrix_b2b_price_storage_queue_identity( $blog_id, $post_id, $meta_key, $fallback ) {
		$key = absint( $post_id ) . '|' . (string) $meta_key;
		self::$queue[ absint( $blog_id ) ][ $key ] = array(
			'post_id'  => absint( $post_id ),
			'meta_key' => (string) $meta_key,
			'fallback' => $fallback,
		);
	}

	public static function flush_write_queue() {
		if ( self::is_internal() || empty( self::$queue ) ) {
			return;
		}
		$started = microtime( true );
		$done    = 0;
		$max     = (int) apply_filters( 'b2bking_price_storage_bridge_limit', 2000 );
		$budget  = (float) apply_filters( 'b2bking_price_storage_bridge_seconds', 3.0 );
		$current = get_current_blog_id();
		$overflow = false;

		foreach ( self::$queue as $blog_id => $items ) {
			$switched = false;
			if ( is_multisite() && get_current_blog_id() !== (int) $blog_id ) {
				switch_to_blog( (int) $blog_id );
				$switched = true;
			}
			try {
				foreach ( $items as $item ) {
					if ( $done >= $max || ( microtime( true ) - $started ) >= $budget ) {
						$overflow = true;
						break;
					}
					B2bking_Price_Storage_Job::move_identity( $item['post_id'], $item['meta_key'], $item['fallback'] );
					$done++;
				}
				if ( $overflow ) {
					// Keep the retry marker in this blog context before switching back.
					B2bking_Price_Storage_Job::mark_pending();
					B2bking_Price_Storage_Job::schedule_tick();
				}
			} catch ( Throwable $error ) {
				B2bking_Price_Storage_Job::record_runtime_error( $error->getMessage() );
				// The remaining queue entries are discarded below; rescan this site's legacy rows.
				B2bking_Price_Storage_Job::mark_pending();
				B2bking_Price_Storage_Job::schedule_tick();
			} finally {
				if ( $switched && get_current_blog_id() !== $current ) {
					restore_current_blog();
				}
			}
		}

		self::$queue = array();
	}

	public static function guard_unique_add( $check, $object_id, $meta_key, $meta_value, $unique ) {
		if ( null !== $check || ! $unique || self::is_internal() || self::STATE_STANDARD === self::get_state() ) {
			return $check;
		}
		$parsed = self::parse_key( $meta_key );
		if ( ! $parsed || ! self::table_exists() ) {
			return $check;
		}
		$found = false;
		self::get_table_value( $object_id, $parsed['suffix'], $parsed['column'], $found );
		return $found ? false : $check;
	}

	public static function guard_update( $check, $object_id, $meta_key, $meta_value, $prev_value ) {
		if ( null !== $check || self::is_internal() || self::STATE_STANDARD === self::get_state() ) {
			return $check;
		}
		$parsed = self::parse_key( $meta_key );
		if ( ! $parsed || ! self::table_exists() ) {
			return $check;
		}

		$raw = get_metadata_raw( 'post', $object_id, $meta_key, false );
		if ( ! empty( $raw ) ) {
			return $check;
		}

		$found  = false;
		$stored = self::get_table_value( $object_id, $parsed['suffix'], $parsed['column'], $found );
		if ( ! empty( $prev_value ) && ( ! $found || maybe_serialize( $prev_value ) !== $stored ) ) {
			return false;
		}
		if ( self::is_bridge_active() && $found && is_scalar( $meta_value ) && maybe_serialize( $meta_value ) === $stored ) {
			return false;
		}
		return $check;
	}

	public static function handle_delete_before( $check, $object_id, $meta_key, $meta_value, $delete_all ) {
		global $wpdb;
		if ( null !== $check || self::is_internal() || self::STATE_STANDARD === self::get_state() || ! self::table_exists() ) {
			return $check;
		}
		$parsed = self::parse_key( $meta_key );
		if ( ! $parsed ) {
			return $check;
		}

		$has_value = '' !== $meta_value && null !== $meta_value && false !== $meta_value;
		$table_hit = self::codematrix_b2b_price_storage_clear_table_value( $delete_all ? 0 : $object_id, $parsed, $has_value ? maybe_serialize( $meta_value ) : null, $delete_all );

		$where = $wpdb->prepare( 'meta_key = %s', $meta_key );
		if ( ! $delete_all ) {
			$where .= $wpdb->prepare( ' AND post_id = %d', $object_id );
		}
		if ( $has_value ) {
			$where .= $wpdb->prepare( ' AND meta_value = %s', maybe_serialize( $meta_value ) );
		}
		$exists = $wpdb->get_var( "SELECT meta_id FROM {$wpdb->postmeta} WHERE {$where} LIMIT 1" ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		if ( $exists ) {
			if ( $delete_all ) {
				self::$delete_all[ $meta_key ] = $has_value ? maybe_serialize( $meta_value ) : null;
			}
			return null;
		}

		if ( $table_hit && class_exists( 'B2bking_Globalhelper' ) ) {
			B2bking_Globalhelper::codematrix_b2b_sync_wpml_product_meta_change( 0, $object_id, $meta_key, '' );
		}
		return $table_hit ? true : false;
	}

	public static function handle_delete_after( $meta_ids, $object_id, $meta_key, $meta_value ) {
		if ( self::is_internal() || self::STATE_STANDARD === self::get_state() || ! self::table_exists() ) {
			return;
		}
		$parsed = self::parse_key( $meta_key );
		if ( ! $parsed ) {
			return;
		}
		$delete_all = array_key_exists( $meta_key, self::$delete_all );
		$value      = $delete_all ? self::$delete_all[ $meta_key ] : ( ( '' !== $meta_value && null !== $meta_value && false !== $meta_value ) ? maybe_serialize( $meta_value ) : null );
		self::codematrix_b2b_price_storage_clear_table_value( $delete_all ? 0 : $object_id, $parsed, $value, $delete_all );
		unset( self::$delete_all[ $meta_key ] );
	}

	private static function codematrix_b2b_price_storage_clear_table_value( $product_id, $parsed, $value = null, $delete_all = false ) {
		global $wpdb;
		$table  = self::table_name();
		$column = $parsed['column'];
		$base_where = $wpdb->prepare( 'customer_key = %s', $parsed['suffix'] );
		if ( ! $delete_all ) {
			$base_where .= $wpdb->prepare( ' AND product_id = %d', $product_id );
		}
		$where = $base_where;
		if ( null !== $value ) {
			$where .= $wpdb->prepare( " AND BINARY {$column} = BINARY %s", $value ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		}
		$count = $wpdb->query( "UPDATE {$table} SET {$column} = NULL WHERE {$where}" ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		$wpdb->query( "DELETE FROM {$table} WHERE {$base_where} AND regular_price IS NULL AND sale_price IS NULL AND tiers IS NULL" ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		self::clear_read_cache( $delete_all ? 0 : $product_id, $parsed['suffix'] );
		return $count > 0;
	}

	public static function handle_stale_product_update( $meta_id, $object_id, $meta_key, $meta_value ) {
		if ( self::is_internal() || ! self::is_bridge_active() || ! self::parse_key( $meta_key ) || get_metadata_by_mid( 'post', $meta_id ) ) {
			return;
		}
		update_post_meta( $object_id, $meta_key, $meta_value );
	}

	public static function remember_product_meta_delete( $check, $meta_id ) {
		if ( null !== $check || self::is_internal() || self::STATE_STANDARD === self::get_state() ) {
			return $check;
		}
		$meta = get_metadata_by_mid( 'post', $meta_id );
		if ( $meta && self::parse_key( $meta->meta_key ) ) {
			self::$product_meta_deletes[ absint( $meta_id ) ] = true;
		}
		return $check;
	}

	public static function handle_stale_product_delete( $meta_id, $object_id, $meta_key, $meta_value ) {
		if ( isset( self::$product_meta_deletes[ absint( $meta_id ) ] ) ) {
			unset( self::$product_meta_deletes[ absint( $meta_id ) ] );
			return;
		}
		$parsed = self::parse_key( $meta_key );
		if ( self::is_internal() || self::STATE_STANDARD === self::get_state() || ! $parsed || get_metadata_by_mid( 'post', $meta_id ) || ! self::table_exists() ) {
			return;
		}
		self::codematrix_b2b_price_storage_clear_table_value( $object_id, $parsed );
	}

	public static function remove_woocommerce_noops( $object, $request ) {
		return self::codematrix_b2b_price_storage_remove_object_noops( $object );
	}

	public static function remove_woocommerce_import_noops( $object, $data ) {
		return self::codematrix_b2b_price_storage_remove_object_noops( $object );
	}

	private static function codematrix_b2b_price_storage_remove_object_noops( $object ) {
		if ( ! self::is_bridge_active() || ! is_object( $object ) || ! method_exists( $object, 'get_meta_data' ) || ! method_exists( $object, 'delete_meta_data' ) ) {
			return $object;
		}
		$product_id = method_exists( $object, 'get_id' ) ? absint( $object->get_id() ) : 0;
		if ( ! $product_id ) {
			return $object;
		}
		$remove = array();
		foreach ( $object->get_meta_data() as $meta ) {
			$data = $meta->get_data();
			if ( ! empty( $data['id'] ) ) {
				continue;
			}
			$parsed = self::parse_key( $data['key'] );
			if ( ! $parsed ) {
				continue;
			}
			if ( ! empty( get_metadata_raw( 'post', $product_id, $data['key'], false ) ) ) {
				continue;
			}
			$found  = false;
			$stored = self::get_table_value( $product_id, $parsed['suffix'], $parsed['column'], $found );
			$new    = maybe_serialize( $data['value'] );
			if ( ( $found && is_string( $data['value'] ) && $new === $stored ) || ( ! $found && '' === (string) $data['value'] ) ) {
				$remove[] = $data['key'];
			}
		}
		foreach ( array_unique( $remove ) as $key ) {
			$object->delete_meta_data( $key );
		}
		return $object;
	}

	public static function handle_rest_null_deletes( $object, $request, $creating ) {
		if ( self::STATE_STANDARD === self::get_state() || ! is_object( $object ) || ! method_exists( $object, 'get_id' ) ) {
			return;
		}
		$meta_data = is_object( $request ) && method_exists( $request, 'get_param' ) ? $request->get_param( 'meta_data' ) : array();
		foreach ( (array) $meta_data as $entry ) {
			$key = isset( $entry['key'] ) ? (string) $entry['key'] : '';
			if ( self::parse_key( $key ) && ( ! array_key_exists( 'value', $entry ) || null === $entry['value'] ) ) {
				delete_post_meta( $object->get_id(), $key );
			}
		}
	}

	public static function remember_duplicate_source( $duplicate, $source ) {
		if ( self::STATE_STANDARD === self::get_state() || ! is_object( $duplicate ) || ! is_object( $source ) ) {
			return;
		}
		self::$duplicate_sources[ spl_object_hash( $duplicate ) ] = absint( $source->get_id() );
	}

	public static function copy_duplicate_rows( $product, $data_store ) {
		global $wpdb;
		if ( self::STATE_STANDARD === self::get_state() || ! is_object( $product ) ) {
			return;
		}
		$hash = spl_object_hash( $product );
		if ( empty( self::$duplicate_sources[ $hash ] ) || ! self::table_exists() ) {
			return;
		}
		$source_id = self::$duplicate_sources[ $hash ];
		$target_id = absint( $product->get_id() );
		unset( self::$duplicate_sources[ $hash ] );
		$table = self::table_name();
		$wpdb->query( $wpdb->prepare( "INSERT INTO {$table} (product_id, customer_key, regular_price, sale_price, tiers) SELECT %d, customer_key, regular_price, sale_price, tiers FROM {$table} WHERE product_id = %d ON DUPLICATE KEY UPDATE regular_price = VALUES(regular_price), sale_price = VALUES(sale_price), tiers = VALUES(tiers)", $target_id, $source_id ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		self::clear_read_cache( $target_id );
	}

	public static function delete_product_rows( $post_id ) {
		global $wpdb;
		if ( self::STATE_STANDARD === self::get_state() || ! self::table_exists() ) {
			return;
		}
		$table = self::table_name();
		$wpdb->delete( $table, array( 'product_id' => absint( $post_id ) ), array( '%d' ) );
		self::clear_read_cache( $post_id );
	}

	public static function mirror_translation_prices( $source_id, $target_id ) {
		global $wpdb;
		if ( self::STATE_STANDARD === self::get_state() || ! self::table_exists() ) {
			return;
		}
		$source_id = absint( $source_id );
		$target_id = absint( $target_id );
		if ( ! $source_id || ! $target_id || $source_id === $target_id ) {
			return;
		}
		$table = self::table_name();
		require_once __DIR__ . '/class-b2bking-price-storage-myisam.php';
		$success = B2bking_Price_Storage_MyISAM::applies() ? self::with_internal_guard(
			function () use ( $table, $source_id, $target_id ) {
				return B2bking_Price_Storage_MyISAM::mirror( $source_id, $target_id, $table );
			}
		) : self::with_internal_guard(
			function () use ( $wpdb, $table, $source_id, $target_id ) {
				if ( false === $wpdb->query( 'START TRANSACTION' ) ) {
					return false;
				}
				$regular = $wpdb->esc_like( 'b2bking_regular_price_user_' ) . '%';
				$sale    = $wpdb->esc_like( 'b2bking_sale_price_user_' ) . '%';
				$tiers   = $wpdb->esc_like( 'b2bking_product_pricetiers_user_' ) . '%';
				$queries = array(
					$wpdb->prepare( "DELETE FROM {$table} WHERE product_id = %d", $target_id ),
					$wpdb->prepare( "INSERT INTO {$table} (product_id, customer_key, regular_price, sale_price, tiers) SELECT %d, customer_key, regular_price, sale_price, tiers FROM {$table} WHERE product_id = %d", $target_id, $source_id ),
					$wpdb->prepare( "DELETE FROM {$wpdb->postmeta} WHERE post_id = %d AND (meta_key LIKE %s OR meta_key LIKE %s OR meta_key LIKE %s)", $target_id, $regular, $sale, $tiers ),
					$wpdb->prepare( "INSERT INTO {$wpdb->postmeta} (post_id, meta_key, meta_value) SELECT %d, meta_key, meta_value FROM {$wpdb->postmeta} WHERE post_id = %d AND (meta_key LIKE %s OR meta_key LIKE %s OR meta_key LIKE %s)", $target_id, $source_id, $regular, $sale, $tiers ),
				);
				foreach ( $queries as $query ) {
					if ( false === $wpdb->query( $query ) ) { // phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared
						$wpdb->query( 'ROLLBACK' );
						return false;
					}
				}
				if ( false === $wpdb->query( 'COMMIT' ) ) {
					$wpdb->query( 'ROLLBACK' );
					return false;
				}
				return true;
			}
		);
		if ( ! $success ) {
			if ( class_exists( 'B2bking_Price_Storage_Job' ) ) {
				B2bking_Price_Storage_Job::record_runtime_error( $wpdb->last_error ? $wpdb->last_error : __( 'Translated customer prices could not be synchronized.', 'b2bking' ) );
			}
			return;
		}
		wp_cache_delete( $target_id, 'post_meta' );
		self::clear_read_cache( $target_id );
	}

	public static function query_customer_products( $user_id, $page, $per_page, $search = '' ) {
		global $wpdb;
		$search_text = trim( (string) $search );
		$where       = "p.post_type IN ('product','product_variation') AND p.post_status NOT IN ('trash','auto-draft')";
		$join        = '';

		// The CRM search must allow assigning a new customer price to any product.
		// Only the unfiltered list is restricted to products that already have prices.
		if ( '' !== $search_text ) {
			$search_id = preg_match( '/^\\d+$/D', $search_text ) ? absint( $search_text ) : 0;
			$like      = '%' . $wpdb->esc_like( $search_text ) . '%';
			$join      = " LEFT JOIN {$wpdb->postmeta} sku ON sku.post_id = p.ID AND sku.meta_key = '_sku'";
			$where    .= $wpdb->prepare( " AND (p.post_title LIKE %s OR sku.meta_value LIKE %s OR ( %d > 0 AND p.ID = %d ))", $like, $like, $search_id, $search_id );
		} else {
			$user     = get_userdata( $user_id );
			$suffixes = array( (string) absint( $user_id ) );
			if ( $user && !( ctype_digit( (string) $user->user_login ) && (string) $user->user_login !== (string) $user->ID ) ) {
				$suffixes[] = $user->user_login;
			}
			$suffixes = array_values( array_unique( $suffixes ) );
			$keys     = array();
			foreach ( $suffixes as $suffix ) {
				$keys[] = 'b2bking_regular_price_user_' . $suffix;
				$keys[] = 'b2bking_sale_price_user_' . $suffix;
				$keys[] = 'b2bking_product_pricetiers_user_' . $suffix;
			}
			$key_in    = implode( ',', array_fill( 0, count( $keys ), '%s' ) );
			$suffix_in = implode( ',', array_fill( 0, count( $suffixes ), '%s' ) );
			$meta_sql  = $wpdb->prepare( "SELECT post_id AS product_id FROM {$wpdb->postmeta} WHERE meta_key IN ({$key_in}) AND meta_value != ''", $keys ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
			$table_sql = '';
			if ( self::STATE_STANDARD !== self::get_state() && self::table_exists() ) {
				$table      = self::table_name();
				$table_sql  = $wpdb->prepare( " UNION SELECT product_id FROM {$table} WHERE customer_key IN ({$suffix_in}) AND (regular_price IS NOT NULL OR sale_price IS NOT NULL OR tiers IS NOT NULL)", $suffixes ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
			}
			$source = "({$meta_sql}{$table_sql}) priced";
			$join  .= " INNER JOIN {$source} ON priced.product_id = p.ID";
		}

		$total  = (int) $wpdb->get_var( "SELECT COUNT(DISTINCT p.ID) FROM {$wpdb->posts} p{$join} WHERE {$where}" ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		$offset = ( max( 1, absint( $page ) ) - 1 ) * absint( $per_page );
		$ids    = $wpdb->get_col( $wpdb->prepare( "SELECT DISTINCT p.ID FROM {$wpdb->posts} p{$join} WHERE {$where} ORDER BY p.post_title ASC, p.ID ASC LIMIT %d OFFSET %d", $per_page, $offset ) );
		return array( 'products' => array_map( 'intval', (array) $ids ), 'total' => $total );
	}

	public static function get_product_customer_keys( $product_id ) {
		global $wpdb;
		$likes = array(
			$wpdb->esc_like( 'b2bking_regular_price_user_' ) . '%',
			$wpdb->esc_like( 'b2bking_sale_price_user_' ) . '%',
			$wpdb->esc_like( 'b2bking_product_pricetiers_user_' ) . '%',
		);
		$meta_keys = $wpdb->get_col( $wpdb->prepare( "SELECT meta_key FROM {$wpdb->postmeta} WHERE post_id = %d AND (meta_key LIKE %s OR meta_key LIKE %s OR meta_key LIKE %s) AND meta_value != ''", array_merge( array( $product_id ), $likes ) ) );
		$suffixes  = array();
		foreach ( $meta_keys as $meta_key ) {
			$parsed = self::parse_key( $meta_key );
			if ( $parsed ) {
				$suffixes[] = $parsed['suffix'];
			}
		}
		if ( self::STATE_STANDARD !== self::get_state() && self::table_exists() ) {
			$table = self::table_name();
			$suffixes = array_merge( $suffixes, $wpdb->get_col( $wpdb->prepare( "SELECT customer_key FROM {$table} WHERE product_id = %d AND (regular_price IS NOT NULL OR sale_price IS NOT NULL OR tiers IS NOT NULL)", $product_id ) ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		}
		return array_values( array_unique( $suffixes ) );
	}

	public static function wpmu_drop_tables( $tables, $blog_id = 0 ) {
		global $wpdb;
		$blog_id  = $blog_id ? absint( $blog_id ) : get_current_blog_id();
		$tables[] = $wpdb->get_blog_prefix( $blog_id ) . 'b2bking_customer_prices';
		$sites    = array_map( 'absint', (array) get_network_option( null, self::NETWORK_OPTION, array() ) );
		if ( in_array( $blog_id, $sites, true ) ) {
			update_network_option( null, self::NETWORK_OPTION, array_values( array_diff( $sites, array( $blog_id ) ) ) );
		}
		return array_values( array_unique( $tables ) );
	}
}

B2bking_Price_Storage::init();
