<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Conditions that are evaluated once against a rule's complete Applies To scope.
 *
 * This intentionally sits outside the legacy per-product condition switches. It
 * lets a condition total a mixed selection of products, variations, categories,
 * and tags without duplicating that logic in every dynamic-rule implementation.
 */
final class B2bking_Dynamic_Rule_Conditions {
	const APPLICABLE_PRODUCTS_TOTAL_QUANTITY = 'selected_products_total_quantity';

	private static $codematrix_b2b_dynamic_rule_conditions_initialized = false;
	private static $quantity_cache = array();

	/**
	 * Register the shared rule precondition.
	 */
	public static function codematrix_b2b_dynamic_rule_conditions_init() {
		if ( self::$codematrix_b2b_dynamic_rule_conditions_initialized ) {
			return;
		}

		self::$codematrix_b2b_dynamic_rule_conditions_initialized = true;
		add_filter( 'b2bking_applied_rules', array( __CLASS__, 'codematrix_b2b_dynamic_rule_conditions_filter_rules' ), 5 );
	}

	/**
	 * Human-readable label shared by both dynamic-rule editors.
	 */
	public static function codematrix_b2b_dynamic_rule_conditions_codematrix_b2b_dynamic_rule_conditions_get_applicable_products_total_quantity_label() {
		return esc_html__( 'Applicable Products Total Quantity', 'b2bking' );
	}

	/**
	 * Remove rules whose complete-scope quantity condition does not pass.
	 *
	 * Public so legacy rule paths which do not use b2bking_applied_rules can call
	 * the same precondition directly.
	 *
	 * @param array $rules Rule post IDs.
	 * @return array
	 */
	public static function codematrix_b2b_dynamic_rule_conditions_filter_rules( $rules ) {
		if ( ! is_array( $rules ) || empty( $rules ) ) {
			return $rules;
		}

		foreach ( $rules as $index => $rule_id ) {
			$rule_id = absint( $rule_id );
			if ( $rule_id && ! self::codematrix_b2b_dynamic_rule_conditions_rule_passes( $rule_id ) ) {
				unset( $rules[ $index ] );
			}
		}

		return $rules;
	}

	/**
	 * Check every Applicable Products Total Quantity condition on one rule.
	 */
	private static function codematrix_b2b_dynamic_rule_conditions_rule_passes( $rule_id ) {
		$conditions = self::codematrix_b2b_dynamic_rule_conditions_get_matching_conditions( $rule_id );
		if ( empty( $conditions ) ) {
			return true;
		}

		// Disabling this evaluator must not turn a conditional rule unconditional.
		if ( ! apply_filters( 'b2bking_enable_applicable_products_total_quantity_condition', true, $rule_id ) ) {
			return false;
		}
		if ( ! self::codematrix_b2b_dynamic_rule_conditions_has_cart() || ! self::codematrix_b2b_dynamic_rule_conditions_has_supported_scope( $rule_id ) ) {
			return false;
		}

		$quantity = self::codematrix_b2b_dynamic_rule_conditions_get_applicable_products_total_quantity( $rule_id );
		foreach ( $conditions as $condition ) {
			if ( ! self::codematrix_b2b_dynamic_rule_conditions_compare( $quantity, $condition['operator'], $condition['value'] ) ) {
				return false;
			}
		}

		return true;
	}

	/**
	 * Extract only the condition owned by this evaluator.
	 */
	private static function codematrix_b2b_dynamic_rule_conditions_get_matching_conditions( $rule_id ) {
		$raw_conditions = get_post_meta( $rule_id, 'b2bking_rule_conditions', true );
		if ( '' === $raw_conditions || null === $raw_conditions || false === $raw_conditions ) {
			return array();
		}
		if ( ! is_string( $raw_conditions ) ) {
			return array(
				array(
					'operator' => '',
					'value'    => '',
				)
			);
		}
		if ( '' === trim( $raw_conditions ) ) {
			return array();
		}

		$matches = array();
		foreach ( explode( '|', $raw_conditions ) as $raw_condition ) {
			$parts = array_map( 'trim', explode( ';', $raw_condition ) );
			if ( empty( $parts ) || self::APPLICABLE_PRODUCTS_TOTAL_QUANTITY !== $parts[0] ) {
				continue;
			}

			// A malformed recognized condition must not silently turn the rule unconditional.
			if ( 3 !== count( $parts ) ) {
				$matches[] = array(
					'operator' => '',
					'value'    => '',
				);
				continue;
			}

			$matches[] = array(
				'operator' => $parts[1],
				'value'    => $parts[2],
			);
		}

		return $matches;
	}

	/**
	 * Calculate quantity across the rule's complete Applies To scope.
	 */
	public static function codematrix_b2b_dynamic_rule_conditions_get_applicable_products_total_quantity( $rule_id ) {
		$woocommerce = function_exists( 'WC' ) ? WC() : null;
		$cart        = is_object( $woocommerce ) ? $woocommerce->cart : null;
		if ( ! is_object( $cart ) || ! is_callable( array( $cart, 'get_cart' ) ) ) {
			return 0.0;
		}

		$cart_items = $cart->get_cart();
		$cache_key  = self::codematrix_b2b_dynamic_rule_conditions_get_quantity_cache_key( $rule_id, $cart_items );
		if ( false !== $cache_key && array_key_exists( $cache_key, self::$quantity_cache ) ) {
			return self::$quantity_cache[ $cache_key ];
		}

		$applies   = (string) get_post_meta( $rule_id, 'b2bking_rule_applies', true );
		$selectors = self::codematrix_b2b_dynamic_rule_conditions_get_scope_selectors( $rule_id, $applies );
		$quantity  = 0.0;

		foreach ( $cart_items as $cart_item_key => $cart_item ) {
			if ( ! self::codematrix_b2b_dynamic_rule_conditions_include_cart_item( $cart_item, $cart_item_key, $rule_id ) ) {
				continue;
			}

			if ( self::codematrix_b2b_dynamic_rule_conditions_cart_item_is_in_scope( $cart_item, $applies, $selectors ) ) {
				$quantity += isset( $cart_item['quantity'] ) ? (float) $cart_item['quantity'] : 0.0;
			}
		}

		$quantity = (float) apply_filters(
			'b2bking_applicable_products_total_quantity',
			$quantity,
			$rule_id,
			$cart_items
		);

		if ( false !== $cache_key ) {
			self::$quantity_cache[ $cache_key ] = $quantity;
		}

		return $quantity;
	}

	/**
	 * A cart-dependent condition must never become active when no cart exists.
	 */
	private static function codematrix_b2b_dynamic_rule_conditions_has_cart() {
		$woocommerce = function_exists( 'WC' ) ? WC() : null;
		return is_object( $woocommerce )
			&& is_object( $woocommerce->cart )
			&& is_callable( array( $woocommerce->cart, 'get_cart' ) );
	}

	/**
	 * Fail closed for a future/unknown Applies To value until its semantics exist.
	 */
	private static function codematrix_b2b_dynamic_rule_conditions_has_supported_scope( $rule_id ) {
		$applies = (string) get_post_meta( $rule_id, 'b2bking_rule_applies', true );

		if ( in_array( $applies, array( 'cart_total', 'one_time' ), true ) ) {
			return true;
		}

		if ( in_array( $applies, array( 'multiple_options', 'excluding_multiple_options' ), true ) ) {
			$raw_selectors = get_post_meta( $rule_id, 'b2bking_rule_applies_multiple_options', true );
			if ( ! is_string( $raw_selectors ) || '' === trim( $raw_selectors ) ) {
				return false;
			}

			$selectors = array_map( 'trim', explode( ',', $raw_selectors ) );
			foreach ( $selectors as $selector ) {
				if ( ! preg_match( '/^(product|category|tag)_([1-9][0-9]*)$/', $selector ) ) {
					return false;
				}
			}

			return ! empty( $selectors );
		}

		return (bool) preg_match( '/^(product|category|tag)_[1-9][0-9]*$/', $applies );
	}

	/**
	 * Return the normalized selectors used by multi-select and legacy scopes.
	 */
	private static function codematrix_b2b_dynamic_rule_conditions_get_scope_selectors( $rule_id, $applies ) {
		if ( 'multiple_options' === $applies || 'excluding_multiple_options' === $applies ) {
			$raw = (string) get_post_meta( $rule_id, 'b2bking_rule_applies_multiple_options', true );
			return array_values( array_filter( array_map( 'trim', explode( ',', $raw ) ) ) );
		}

		if ( preg_match( '/^(product|category|tag)_\d+$/', $applies ) ) {
			return array( $applies );
		}

		return array();
	}

	/**
	 * Determine whether one cart line belongs to the rule's complete scope.
	 */
	private static function codematrix_b2b_dynamic_rule_conditions_cart_item_is_in_scope( $cart_item, $applies, $selectors ) {
		if ( 'cart_total' === $applies || 'one_time' === $applies ) {
			return true;
		}

		$matches = false;
		foreach ( $selectors as $selector ) {
			if ( self::codematrix_b2b_dynamic_rule_conditions_cart_item_matches_selector( $cart_item, $selector ) ) {
				$matches = true;
				break;
			}
		}

		if ( 'excluding_multiple_options' === $applies ) {
			return ! $matches;
		}

		return $matches;
	}

	/**
	 * Match a cart line against one product, category, or tag selector.
	 */
	private static function codematrix_b2b_dynamic_rule_conditions_cart_item_matches_selector( $cart_item, $selector ) {
		$parts = explode( '_', $selector, 2 );
		if ( 2 !== count( $parts ) ) {
			return false;
		}

		$type         = $parts[0];
		$selector_id  = absint( $parts[1] );
		$product_id   = isset( $cart_item['product_id'] ) ? absint( $cart_item['product_id'] ) : 0;
		$variation_id = isset( $cart_item['variation_id'] ) ? absint( $cart_item['variation_id'] ) : 0;

		if ( 'product' === $type ) {
			return $selector_id === $product_id || ( $variation_id && $selector_id === $variation_id );
		}

		if ( 'category' !== $type && 'tag' !== $type ) {
			return false;
		}

		$taxonomy = b2bking()->get_taxonomy_name( $type );
		return b2bking()->codematrix_b2b_has_taxonomy( $selector_id, $taxonomy, $product_id )
			|| ( $variation_id && b2bking()->codematrix_b2b_has_taxonomy( $selector_id, $taxonomy, $variation_id ) );
	}

	/**
	 * Ignore child/free lines that B2BKing already excludes from quantity rules.
	 */
	private static function codematrix_b2b_dynamic_rule_conditions_include_cart_item( $cart_item, $cart_item_key, $rule_id ) {
		$excluded_keys = array(
			'free_product',
			'wd_is_free_gift',
			'wdr_free_product',
			'sample-product',
			'asnp_wepb_parent_id',
			'asnp_wepb_items',
			'wc_sc_product_source',
			'woosb_parent_id',
			'bundled_by',
			'b2bking_is_offer_child',
		);

		$include = true;
		foreach ( $excluded_keys as $excluded_key ) {
			if ( isset( $cart_item[ $excluded_key ] ) ) {
				$include = false;
				break;
			}
		}

		return (bool) apply_filters(
			'b2bking_applicable_products_total_quantity_include_cart_item',
			$include,
			$cart_item,
			$cart_item_key,
			$rule_id
		);
	}

	/**
	 * Request-local cache key that changes whenever relevant cart data changes.
	 */
	private static function codematrix_b2b_dynamic_rule_conditions_get_quantity_cache_key( $rule_id, $cart_items ) {
		if ( ! apply_filters( 'b2bking_applicable_products_total_quantity_request_cache_enabled', true, $rule_id ) ) {
			return false;
		}

		// Scope metadata is part of the result: a rule can be retargeted during
		// the same request while the cart remains unchanged.
		$fingerprint = array(
			'applies'          => (string) get_post_meta( $rule_id, 'b2bking_rule_applies', true ),
			'applies_selectors' => get_post_meta( $rule_id, 'b2bking_rule_applies_multiple_options', true ),
			'cart_items'       => array(),
		);
		foreach ( $cart_items as $cart_item_key => $cart_item ) {
			$fingerprint['cart_items'][] = array(
				'key'          => (string) $cart_item_key,
				'product_id'   => isset( $cart_item['product_id'] ) ? absint( $cart_item['product_id'] ) : 0,
				'variation_id' => isset( $cart_item['variation_id'] ) ? absint( $cart_item['variation_id'] ) : 0,
				'quantity'     => isset( $cart_item['quantity'] ) ? (float) $cart_item['quantity'] : 0.0,
				'included'     => self::codematrix_b2b_dynamic_rule_conditions_include_cart_item( $cart_item, $cart_item_key, $rule_id ),
			);
		}

		return $rule_id . '|' . md5( wp_json_encode( $fingerprint ) );
	}

	/**
	 * Compare a total to the operator/value stored by both rule editors.
	 */
	private static function codematrix_b2b_dynamic_rule_conditions_compare( $quantity, $operator, $value ) {
		if ( ! is_numeric( $value ) ) {
			return false;
		}

		$value = (float) $value;
		switch ( $operator ) {
			case 'greater':
				return $quantity > $value;
			case 'equal':
				return abs( $quantity - $value ) < 0.00001;
			case 'smaller':
				return $quantity < $value;
			default:
				return false;
		}
	}
}
