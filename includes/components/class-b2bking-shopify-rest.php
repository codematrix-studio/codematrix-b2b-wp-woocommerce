<?php

if ( ! defined( 'WPINC' ) ) {
	die;
}

class B2bking_Shopify_Rest {

	public static function codematrix_b2b_shopify_rest_init() {
		add_action( 'rest_api_init', array( __CLASS__, 'codematrix_b2b_shopify_rest_register_routes' ) );
	}

	public static function codematrix_b2b_shopify_rest_register_routes() {
		if ( ! defined( 'WC_PLUGIN_FILE' ) || ! function_exists( 'WC' ) ) {
			return;
		}

		register_rest_route( 'wc/v3', '/b2bking/status', array(
			'methods'             => 'GET',
			'permission_callback' => array( __CLASS__, 'codematrix_b2b_shopify_rest_permission_check' ),
			'callback'            => array( __CLASS__, 'codematrix_b2b_shopify_rest_get_status' ),
		) );

		register_rest_route( 'wc/v3', '/b2bking/mappings', array(
			'methods'             => 'GET',
			'permission_callback' => array( __CLASS__, 'codematrix_b2b_shopify_rest_permission_check' ),
			'args'                => array(
				'shop'       => array(
					'required'          => true,
					'type'               => 'string',
					'validate_callback' => array( __CLASS__, 'codematrix_b2b_shopify_rest_validate_shop' ),
				),
				'product_id' => array(
					'type'               => 'string',
					'validate_callback' => array( __CLASS__, 'codematrix_b2b_shopify_rest_validate_product_id' ),
				),
				'page'       => array(
					'default'           => 1,
					'validate_callback' => array( __CLASS__, 'codematrix_b2b_shopify_rest_validate_page' ),
				),
			),
			'callback'            => array( __CLASS__, 'codematrix_b2b_shopify_rest_get_mappings' ),
		) );
	}

	public static function codematrix_b2b_shopify_rest_permission_check() {
		return current_user_can( apply_filters( 'b2bking_backend_capability_needed', 'manage_woocommerce' ) );
	}

	/**
	 * Validate the shop key without assuming a particular Shopify domain format.
	 */
	public static function codematrix_b2b_shopify_rest_validate_shop( $value ) {
		if ( ! is_string( $value ) ) {
			return false;
		}

		return '' !== $value
			&& $value === trim( $value )
			&& $value === sanitize_text_field( $value )
			&& strlen( $value ) <= 255;
	}

	/**
	 * Validate an optional Shopify product identifier without assuming its format.
	 *
	 * Shopify identifiers may be numeric strings or opaque GraphQL GIDs.
	 */
	public static function codematrix_b2b_shopify_rest_validate_product_id( $value ) {
		if ( '' === $value ) {
			return true;
		}

		if ( ! is_string( $value ) ) {
			return false;
		}

		return $value === trim( $value )
			&& $value === sanitize_text_field( $value )
			&& strlen( $value ) <= 255;
	}

	/**
	 * Restrict pagination to a positive integer and a bounded page range.
	 */
	public static function codematrix_b2b_shopify_rest_validate_page( $value ) {
		if ( is_int( $value ) ) {
			$page = $value;
		} elseif ( is_string( $value ) && preg_match( '/^[0-9]+$/', $value ) ) {
			$page = (int) $value;
		} else {
			return false;
		}

		return $page >= 1 && $page <= 10000;
	}

	public static function codematrix_b2b_shopify_rest_sanitize_page( $value ) {
		return (int) $value;
	}

	public static function codematrix_b2b_shopify_rest_get_status() {
		$groups = get_posts( array(
			'post_type'      => 'b2bking_group',
			'post_status'    => 'publish',
			'fields'         => 'ids',
			'posts_per_page' => -1,
		) );

		return rest_ensure_response( array(
			'active'    => true,
			'version'   => B2BKING_VERSION,
			'group_ids' => array_map( 'intval', $groups ),
		) );
	}

	public static function codematrix_b2b_shopify_rest_get_mappings( $request ) {
		$shop = isset( $request['shop'] ) ? $request['shop'] : '';
		if ( ! self::codematrix_b2b_shopify_rest_validate_shop( $shop ) ) {
			return new WP_Error( 'b2bking_shopify_invalid_shop', __( 'A non-empty shop identifier of at most 255 characters is required.', 'b2bking' ), array( 'status' => 400 ) );
		}

		$page = isset( $request['page'] ) ? $request['page'] : 1;
		if ( ! self::codematrix_b2b_shopify_rest_validate_page( $page ) ) {
			return new WP_Error( 'b2bking_shopify_invalid_page', __( 'Page must be an integer between 1 and 10000.', 'b2bking' ), array( 'status' => 400 ) );
		}
		$page = self::codematrix_b2b_shopify_rest_sanitize_page( $page );

		$meta_query = array(
			array(
				'key'   => '_b2bking_shopify_shop',
				'value' => $shop,
			),
		);
		$product_id = isset( $request['product_id'] ) ? $request['product_id'] : '';
		if ( ! self::codematrix_b2b_shopify_rest_validate_product_id( $product_id ) ) {
			return new WP_Error( 'b2bking_shopify_invalid_product_id', __( 'Product ID must be a string of at most 255 characters without surrounding whitespace.', 'b2bking' ), array( 'status' => 400 ) );
		}

		if ( '' !== $product_id ) {
			$meta_query[] = array(
				'key'   => '_b2bking_shopify_product_id',
				'value' => $product_id,
			);
		}

		$query = new WP_Query( array(
			'post_type'      => 'product',
			'post_status'    => 'any',
			'fields'         => 'ids',
			'posts_per_page' => 100,
			'paged'          => $page,
			'orderby'        => 'ID',
			'order'          => 'ASC',
			'meta_query'     => $meta_query,
		) );
		$variations_by_product = array();
		if ( ! empty( $query->posts ) ) {
			$variation_ids = get_posts( array(
				'post_type'       => 'product_variation',
				'post_status'     => 'any',
				'post_parent__in' => array_map( 'absint', $query->posts ),
				'fields'          => 'ids',
				'posts_per_page'  => -1,
				'orderby'         => 'ID',
				'order'           => 'ASC',
			) );
			foreach ( $variation_ids as $variation_id ) {
				$shopify_variant_id = get_post_meta( $variation_id, '_b2bking_shopify_variant_id', true );
				if ( empty( $shopify_variant_id ) ) {
					continue;
				}
				$parent_id = wp_get_post_parent_id( $variation_id );
				if ( ! isset( $variations_by_product[ $parent_id ] ) ) {
					$variations_by_product[ $parent_id ] = array();
				}
				$variations_by_product[ $parent_id ][] = array(
					'id'                 => absint( $variation_id ),
					'shopify_variant_id' => $shopify_variant_id,
				);
			}
		}

		$products = array();
		foreach ( $query->posts as $product_id ) {
			$products[] = array(
				'id'                 => absint( $product_id ),
				'shopify_product_id' => get_post_meta( $product_id, '_b2bking_shopify_product_id', true ),
				'shopify_variant_id' => get_post_meta( $product_id, '_b2bking_shopify_variant_id', true ),
				'image_fingerprint'  => get_post_meta( $product_id, '_b2bking_shopify_image_fingerprint', true ),
				'variations'         => isset( $variations_by_product[ $product_id ] ) ? $variations_by_product[ $product_id ] : array(),
			);
		}

		return rest_ensure_response( array(
			'products'   => $products,
			'total_pages' => absint( $query->max_num_pages ),
		) );
	}
}

B2bking_Shopify_Rest::codematrix_b2b_shopify_rest_init();
