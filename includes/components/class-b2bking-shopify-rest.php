<?php

if ( ! defined( 'WPINC' ) ) {
	die;
}

class B2bking_Shopify_Rest {

	public static function init() {
		add_action( 'rest_api_init', array( __CLASS__, 'register_routes' ) );
	}

	public static function register_routes() {
		if ( ! defined( 'WC_PLUGIN_FILE' ) || ! function_exists( 'WC' ) ) {
			return;
		}

		register_rest_route( 'wc/v3', '/b2bking/status', array(
			'methods'             => 'GET',
			'permission_callback' => array( __CLASS__, 'permission_check' ),
			'callback'            => array( __CLASS__, 'get_status' ),
		) );

		register_rest_route( 'wc/v3', '/b2bking/mappings', array(
			'methods'             => 'GET',
			'permission_callback' => array( __CLASS__, 'permission_check' ),
			'args'                => array(
				'shop'       => array(
					'required'          => true,
					'sanitize_callback' => 'sanitize_text_field',
				),
				'product_id' => array(
					'sanitize_callback' => 'sanitize_text_field',
				),
				'page'       => array(
					'default'           => 1,
					'sanitize_callback' => 'absint',
				),
			),
			'callback'            => array( __CLASS__, 'get_mappings' ),
		) );
	}

	public static function permission_check() {
		return current_user_can( apply_filters( 'b2bking_backend_capability_needed', 'manage_woocommerce' ) );
	}

	public static function get_status() {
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

	public static function get_mappings( $request ) {
		$meta_query = array(
			array(
				'key'   => '_b2bking_shopify_shop',
				'value' => $request['shop'],
			),
		);
		if ( ! empty( $request['product_id'] ) ) {
			$meta_query[] = array(
				'key'   => '_b2bking_shopify_product_id',
				'value' => $request['product_id'],
			);
		}

		$query = new WP_Query( array(
			'post_type'      => 'product',
			'post_status'    => 'any',
			'fields'         => 'ids',
			'posts_per_page' => 100,
			'paged'          => max( 1, absint( $request['page'] ) ),
			'orderby'        => 'ID',
			'order'          => 'ASC',
			'meta_query'     => $meta_query,
		) );
		$products = array();
		foreach ( $query->posts as $product_id ) {
			$variations = array();
			$variation_ids = get_posts( array(
				'post_type'      => 'product_variation',
				'post_status'    => 'any',
				'post_parent'    => $product_id,
				'fields'         => 'ids',
				'posts_per_page' => -1,
			) );
			foreach ( $variation_ids as $variation_id ) {
				$shopify_variant_id = get_post_meta( $variation_id, '_b2bking_shopify_variant_id', true );
				if ( ! empty( $shopify_variant_id ) ) {
					$variations[] = array(
						'id'                 => absint( $variation_id ),
						'shopify_variant_id' => $shopify_variant_id,
					);
				}
			}
			$products[] = array(
				'id'                 => absint( $product_id ),
				'shopify_product_id' => get_post_meta( $product_id, '_b2bking_shopify_product_id', true ),
				'shopify_variant_id' => get_post_meta( $product_id, '_b2bking_shopify_variant_id', true ),
				'image_fingerprint'  => get_post_meta( $product_id, '_b2bking_shopify_image_fingerprint', true ),
				'variations'         => $variations,
			);
		}

		return rest_ensure_response( array(
			'products'   => $products,
			'total_pages' => absint( $query->max_num_pages ),
		) );
	}
}

B2bking_Shopify_Rest::init();
