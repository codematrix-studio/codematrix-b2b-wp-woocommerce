<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * MyISAM compatibility for operations that otherwise mix storage engines.
 */
class B2bking_Price_Storage_MyISAM {
	private static $engines = array();

	public static function applies() {
		global $wpdb;
		$table = $wpdb->postmeta;
		if ( ! array_key_exists( $table, self::$engines ) ) {
			$engine = $wpdb->get_var(
				$wpdb->prepare(
					'SELECT ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = %s',
					$table
				)
			);
			if ( $wpdb->last_error ) {
				throw new RuntimeException( $wpdb->last_error );
			}
			$engine = strtolower( trim( (string) $engine ) );
			if ( ! in_array( $engine, array( 'innodb', 'myisam' ), true ) ) {
				throw new RuntimeException( __( 'The product metadata table engine could not be detected or is not supported.', 'b2bking' ) );
			}
			self::$engines[ $table ] = $engine;
		}
		return 'myisam' === self::$engines[ $table ];
	}

	public static function restore_row( $table, $row ) {
		global $wpdb;
		$columns = array(
			'regular_price' => 'b2bking_regular_price_user_',
			'sale_price'    => 'b2bking_sale_price_user_',
			'tiers'         => 'b2bking_product_pricetiers_user_',
		);
		$restored = 0;
		foreach ( $columns as $column => $prefix ) {
			if ( null === $row[ $column ] ) {
				continue;
			}
			$restored++;
			$key = $prefix . $row['customer_key'];
			$query = $wpdb->prepare(
				"INSERT INTO {$wpdb->postmeta} (post_id, meta_key, meta_value) SELECT product_id, %s, {$column} FROM {$table} WHERE product_id = %d AND BINARY customer_key = BINARY %s AND BINARY {$column} = BINARY %s AND NOT EXISTS (SELECT 1 FROM {$wpdb->postmeta} WHERE post_id = %d AND meta_key = %s)",
				$key,
				$row['product_id'],
				$row['customer_key'],
				$row[ $column ],
				$row['product_id'],
				$key
			);
			if ( false === $wpdb->query( $query ) ) { // phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared
				throw new RuntimeException( $wpdb->last_error ? $wpdb->last_error : __( 'A customer price could not be restored to product meta.', 'b2bking' ) );
			}
		}

		$where = $wpdb->prepare( 'product_id = %d AND BINARY customer_key = BINARY %s', $row['product_id'], $row['customer_key'] );
		foreach ( array_keys( $columns ) as $column ) {
			$where .= null === $row[ $column ] ? " AND {$column} IS NULL" : $wpdb->prepare( " AND BINARY {$column} = BINARY %s", $row[ $column ] );
		}
		if ( false === $wpdb->query( "DELETE FROM {$table} WHERE {$where}" ) ) { // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
			throw new RuntimeException( $wpdb->last_error ? $wpdb->last_error : __( 'A restored customer price could not be cleared from optimized storage.', 'b2bking' ) );
		}
		return $restored;
	}

	public static function mirror( $source_id, $target_id, $table ) {
		global $wpdb;
		$regular = $wpdb->esc_like( 'b2bking_regular_price_user_' ) . '%';
		$sale    = $wpdb->esc_like( 'b2bking_sale_price_user_' ) . '%';
		$tiers   = $wpdb->esc_like( 'b2bking_product_pricetiers_user_' ) . '%';
		try {
			$cutoff = $wpdb->get_var( $wpdb->prepare( "SELECT MAX(meta_id) FROM {$wpdb->postmeta} WHERE post_id = %d AND (meta_key LIKE %s OR meta_key LIKE %s OR meta_key LIKE %s)", $target_id, $regular, $sale, $tiers ) );
			if ( $wpdb->last_error ) {
				return false;
			}
			if ( false === $wpdb->query( 'START TRANSACTION' ) ) {
				return false;
			}
			$queries = array(
				$wpdb->prepare( "DELETE FROM {$table} WHERE product_id = %d", $target_id ),
				$wpdb->prepare( "INSERT INTO {$table} (product_id, customer_key, regular_price, sale_price, tiers) SELECT %d, customer_key, regular_price, sale_price, tiers FROM {$table} WHERE product_id = %d", $target_id, $source_id ),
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

			// postmeta may use MyISAM, so keep its writes outside the InnoDB transaction.
			// Update optimized storage first: a failed legacy-meta copy must not leave
			// copied values behind while the old optimized target data remains active.
			$copied = $wpdb->query( $wpdb->prepare( "INSERT INTO {$wpdb->postmeta} (post_id, meta_key, meta_value) SELECT %d, meta_key, meta_value FROM {$wpdb->postmeta} WHERE post_id = %d AND (meta_key LIKE %s OR meta_key LIKE %s OR meta_key LIKE %s)", $target_id, $source_id, $regular, $sale, $tiers ) );
			if ( false === $copied ) {
				return false;
			}
			if ( null !== $cutoff && false === $wpdb->query( $wpdb->prepare( "DELETE FROM {$wpdb->postmeta} WHERE post_id = %d AND meta_id <= %d AND (meta_key LIKE %s OR meta_key LIKE %s OR meta_key LIKE %s)", $target_id, $cutoff, $regular, $sale, $tiers ) ) ) {
				return false;
			}
			return true;
		} finally {
			wp_cache_delete( $target_id, 'post_meta' );
			B2bking_Price_Storage::clear_read_cache( $target_id );
		}
	}
}
