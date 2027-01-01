<?php

if ( ! defined( 'WPINC' ) ) {
	die;
}

/**
 * Registers B2BKing abilities for the official WordPress MCP Adapter.
 *
 * The integration only hooks into the two Abilities API registration actions. Everything else
 * runs when an authorized user executes an ability, so storefront requests, queries and other
 * plugins are never affected. Writes store the same data the B2BKing admin screens save.
 */
class B2bking_Mcp {

	/**
	 * Maximum number of items accepted by batch abilities.
	 */
	const MAX_BATCH = 100;

	/**
	 * Base URL of the public documentation (omitted when the white label add-on is active).
	 */
	const DOCS_URL = 'https://b2bkingplugin.com/docs/';

	/**
	 * Register the Abilities API hooks. On WordPress versions without the API,
	 * these hooks never run and this integration remains inert.
	 */
	public static function codematrix_b2b_mcp_init() {
		add_action( 'wp_abilities_api_categories_init', array( __CLASS__, 'codematrix_b2b_mcp_register_category' ) );
		add_action( 'wp_abilities_api_init', array( __CLASS__, 'codematrix_b2b_mcp_register_abilities' ) );
	}

	public static function codematrix_b2b_mcp_register_category() {
		if ( ! self::codematrix_b2b_mcp_enabled() || ! function_exists( 'wp_register_ability_category' ) ) {
			return;
		}

		wp_register_ability_category(
			'b2bking',
			array(
				'label'       => __( 'B2BKing', 'b2bking' ),
				'description' => __( 'Configure B2BKing B2B and wholesale stores: customer groups, registration roles and fields, customer approval, group, tiered and customer-specific pricing, product visibility, payment and shipping methods per group, and dynamic rules. Call b2bking/get-guide first to learn how B2BKing works.', 'b2bking' ),
			)
		);
	}

	public static function codematrix_b2b_mcp_register_abilities() {
		if ( ! self::codematrix_b2b_mcp_enabled() || ! function_exists( 'wp_register_ability' ) || ! function_exists( 'b2bking' ) || ! function_exists( 'WC' ) ) {
			return;
		}

		// Older Abilities API versions without categories would reject every ability; stay silent instead.
		if ( ! function_exists( 'wp_has_ability_category' ) || ! wp_has_ability_category( 'b2bking' ) ) {
			return;
		}

		self::codematrix_b2b_mcp_register_ability(
			'get-guide',
			__( 'Get the B2BKing Guide', 'b2bking' ),
			__( 'START HERE. Explains how B2BKing works and how to configure it with these abilities: shop modes, customer groups versus B2C customers and guests, registration roles and fields, approval, how prices are resolved, the recommended setup workflow and the pitfalls that most often break B2B stores. Call without input for the overview and the list of topics, then request topics as needed.', 'b2bking' ),
			'codematrix_b2b_mcp_get_guide',
			array(
				'type'                 => 'object',
				'properties'           => array(
					'topic' => array(
						'type'        => 'string',
						'enum'        => self::codematrix_b2b_mcp_guide_topics(),
						'default'     => 'overview',
						'description' => __( 'Guide topic. overview: concepts, price resolution and principles. setup_workflow: step-by-step store setup. Other topics explain one area in depth.', 'b2bking' ),
					),
				),
				'additionalProperties' => false,
				'default'              => array(),
			),
			true
		);

		self::codematrix_b2b_mcp_register_ability(
			'get-store-configuration',
			__( 'Get B2BKing Store Configuration', 'b2bking' ),
			__( 'Returns the B2BKing shop mode, the settings this integration can change, WooCommerce prerequisites, counts, existing groups, and setup_checks: detected misconfigurations with fixes (for example WooCommerce account creation disabled, groups that cannot see any product category, VAT field without a country field). Call it before and after making changes. License credentials and secrets are never returned.', 'b2bking' ),
			'codematrix_b2b_mcp_get_store_configuration',
			array( 'type' => 'object', 'properties' => array(), 'additionalProperties' => false, 'default' => array() ),
			true
		);

		self::codematrix_b2b_mcp_register_ability(
			'update-store-configuration',
			__( 'Update B2BKing Store Configuration', 'b2bking' ),
			__( 'Updates an allowlisted set of B2BKing settings: shop mode, guest access restriction, product visibility control, registration options, quote button, account features and price display options. Only supplied settings are changed and the response lists previous and current values. Confirm mode, guest restriction, visibility and approval changes with the merchant first, because they change what every visitor sees.', 'b2bking' ),
			'codematrix_b2b_mcp_update_store_configuration',
			self::codematrix_b2b_mcp_settings_schema(),
			false,
			true,
			true
		);

		self::codematrix_b2b_mcp_register_ability(
			'list-groups',
			__( 'List B2BKing Customer Groups', 'b2bking' ),
			__( 'Lists published B2BKing customer groups (B2B groups) with member counts and credit limits. B2C customers and guests are audiences, not groups. Use these group IDs in pricing, visibility, payment/shipping and rule abilities.', 'b2bking' ),
			'codematrix_b2b_mcp_list_groups',
			self::codematrix_b2b_mcp_pagination_schema(),
			true
		);

		self::codematrix_b2b_mcp_register_ability(
			'create-group',
			__( 'Create a B2BKing Customer Group', 'b2bking' ),
			__( 'Creates a published B2BKing customer group (for example Wholesale or Distributor) with an optional credit limit. Groups are internal and never shown to customers; check list-groups first to avoid duplicates. When product visibility control is enabled, the new group gets access to all existing product categories unless category_visibility is "none" (otherwise its customers would see no products).', 'b2bking' ),
			'codematrix_b2b_mcp_create_group',
			array(
				'type'                 => 'object',
				'properties'           => array(
					'name'                => array( 'type' => 'string', 'minLength' => 1, 'maxLength' => 200 ),
					'credit_limit'        => array( 'type' => 'number', 'minimum' => 0, 'description' => __( 'Credit limit used by the Company Credit payment method.', 'b2bking' ) ),
					'category_visibility' => array( 'type' => 'string', 'enum' => array( 'all', 'none' ), 'default' => 'all', 'description' => __( 'Only relevant when product visibility control is enabled: "all" lets the group see every existing product category, "none" leaves all categories hidden for it.', 'b2bking' ) ),
				),
				'required'             => array( 'name' ),
				'additionalProperties' => false,
			),
			false
		);

		self::codematrix_b2b_mcp_register_ability(
			'update-group',
			__( 'Update a B2BKing Customer Group', 'b2bking' ),
			__( 'Renames a customer group or changes its credit limit (null removes the group credit limit). Customers keep their group; only the group settings change.', 'b2bking' ),
			'codematrix_b2b_mcp_update_group',
			array(
				'type'                 => 'object',
				'properties'           => array(
					'group_id'     => array( 'type' => 'integer', 'minimum' => 1 ),
					'name'         => array( 'type' => 'string', 'minLength' => 1, 'maxLength' => 200 ),
					'credit_limit' => array( 'type' => array( 'number', 'null' ), 'minimum' => 0 ),
				),
				'required'             => array( 'group_id' ),
				'additionalProperties' => false,
			),
			false,
			false,
			true
		);

		self::codematrix_b2b_mcp_register_ability(
			'get-payment-shipping-methods',
			__( 'Get Payment and Shipping Methods for an Audience', 'b2bking' ),
			__( 'Lists WooCommerce payment gateways and shipping method instances with whether each is allowed for one audience: a B2B group (audience "group" + group_id), B2C customers ("b2c") or logged-out guests ("guests"). Methods are allowed until restricted. Returns the IDs/keys used by set-payment-shipping-methods.', 'b2bking' ),
			'codematrix_b2b_mcp_get_payment_shipping_methods',
			self::codematrix_b2b_mcp_audience_schema( false ),
			true
		);

		self::codematrix_b2b_mcp_register_ability(
			'set-payment-shipping-methods',
			__( 'Set Payment and Shipping Methods for an Audience', 'b2bking' ),
			__( 'Allows or blocks payment gateways and shipping method instances for one audience: a B2B group, B2C customers or guests (for example bank transfer or invoice only for approved wholesale groups). Methods that are not listed stay unchanged. This is the recommended way to restrict methods by customer type; payment and shipping restriction dynamic rules are only meant for specific products.', 'b2bking' ),
			'codematrix_b2b_mcp_set_payment_shipping_methods',
			self::codematrix_b2b_mcp_audience_schema( true ),
			false,
			false,
			true
		);

		self::codematrix_b2b_mcp_register_ability(
			'get-registration-setup',
			__( 'Get B2BKing Registration Setup', 'b2bking' ),
			__( 'Returns everything about registration in one call: registration settings, WooCommerce prerequisites, registration roles (approval mode and the group each role assigns), registration and checkout fields with the roles they appear for, registration shortcodes and detected problems.', 'b2bking' ),
			'codematrix_b2b_mcp_get_registration_setup',
			array( 'type' => 'object', 'properties' => array(), 'additionalProperties' => false, 'default' => array() ),
			true
		);

		self::codematrix_b2b_mcp_register_ability(
			'create-registration-role',
			__( 'Create a B2BKing Registration Role', 'b2bking' ),
			__( 'Creates a registration role: an option customers choose when registering, such as "Business" or "Retailer". approval "automatic" with group_id places new users directly into that B2B group; "automatic" without a group makes them B2C; "manual" keeps them pending (unable to log in) until approved, and group_id then pre-selects the group used at approval. List existing roles with get-registration-setup first.', 'b2bking' ),
			'codematrix_b2b_mcp_create_registration_role',
			self::codematrix_b2b_mcp_role_schema( false ),
			false
		);

		self::codematrix_b2b_mcp_register_ability(
			'update-registration-role',
			__( 'Update a B2BKing Registration Role', 'b2bking' ),
			__( 'Updates a registration role: name, approval mode, assigned group (0 for none/B2C), enabled state or sort order. Disable a role instead of deleting it.', 'b2bking' ),
			'codematrix_b2b_mcp_update_registration_role',
			self::codematrix_b2b_mcp_role_schema( true ),
			false,
			false,
			true
		);

		self::codematrix_b2b_mcp_register_ability(
			'create-registration-field',
			__( 'Create a B2BKing Registration Field', 'b2bking' ),
			__( 'Adds a custom registration field (company name, VAT number, phone, file upload, dropdown...) for all roles or selected roles, optionally saved into a WooCommerce billing field and shown at checkout. Only one VAT field (billing_connection "billing_vat") is supported; it appears only after the customer selects a country from its VAT country list, so the form also needs a "billing_countrystate" field. Check existing fields with get-registration-setup first.', 'b2bking' ),
			'codematrix_b2b_mcp_create_registration_field',
			self::codematrix_b2b_mcp_field_schema( false ),
			false
		);

		self::codematrix_b2b_mcp_register_ability(
			'update-registration-field',
			__( 'Update a B2BKing Registration Field', 'b2bking' ),
			__( 'Updates a registration field. Only supplied properties change. Disable a field (enabled false) instead of deleting it; collected values are kept.', 'b2bking' ),
			'codematrix_b2b_mcp_update_registration_field',
			self::codematrix_b2b_mcp_field_schema( true ),
			false,
			false,
			true
		);

		self::codematrix_b2b_mcp_register_ability(
			'list-customers',
			__( 'List B2BKing Customers', 'b2bking' ),
			__( 'Lists users with their B2B status, group and approval status. Filter by group_id, type (b2b or b2c) or approval "pending" (registrations awaiting review), or search by name, username or email.', 'b2bking' ),
			'codematrix_b2b_mcp_list_customers',
			array(
				'type'                 => 'object',
				'properties'           => array(
					'group_id' => array( 'type' => 'integer', 'minimum' => 1 ),
					'type'     => array( 'type' => 'string', 'enum' => array( 'b2b', 'b2c' ) ),
					'approval' => array( 'type' => 'string', 'enum' => array( 'pending' ), 'description' => __( 'pending: the same users the B2BKing admin lists as awaiting approval (new registrations and B2B applications of existing customers, plus accounts an admin deactivated).', 'b2bking' ) ),
					'search'   => array( 'type' => 'string', 'maxLength' => 100 ),
					'page'     => array( 'type' => 'integer', 'minimum' => 1, 'maximum' => 10000, 'default' => 1 ),
					'per_page' => array( 'type' => 'integer', 'minimum' => 1, 'maximum' => 100, 'default' => 20 ),
				),
				'additionalProperties' => false,
				'default'              => array(),
			),
			true,
			false,
			false,
			'codematrix_b2b_mcp_can_list_customers'
		);

		self::codematrix_b2b_mcp_register_ability(
			'get-customer-configuration',
			__( 'Get a B2BKing Customer Configuration', 'b2bking' ),
			__( 'Returns the B2B status, group, approval status, registration role, account type (parent or subaccount) and registration field values of one existing WordPress user.', 'b2bking' ),
			'codematrix_b2b_mcp_get_customer_configuration',
			self::codematrix_b2b_mcp_customer_schema( false ),
			true,
			false,
			false,
			'codematrix_b2b_mcp_can_read_customer'
		);

		self::codematrix_b2b_mcp_register_ability(
			'assign-customer-group',
			__( 'Assign a Customer to a B2BKing Group', 'b2bking' ),
			__( 'Assigns an existing WordPress user to a B2BKing group, which makes them B2B. Use group_id 0 to make the user a B2C customer. Subaccounts use their parent account\'s group, so change the parent (unless parent account equivalence is disabled). Prices, visibility, payment methods and rules for the user change immediately.', 'b2bking' ),
			'codematrix_b2b_mcp_assign_customer_group',
			self::codematrix_b2b_mcp_customer_schema( true ),
			false,
			true,
			true,
			'codematrix_b2b_mcp_can_write_customer'
		);

		self::codematrix_b2b_mcp_register_ability(
			'approve-customer',
			__( 'Approve a Pending B2BKing Customer', 'b2bking' ),
			__( 'Approves a pending registration or B2B application and places the user in a B2B group, or approves them as B2C with group_id 0. Without group_id, the group pre-selected by the registration role is used. B2B approvals send the standard "account approved" email to the customer, so confirm with the merchant first. Rejecting or deleting accounts is not available.', 'b2bking' ),
			'codematrix_b2b_mcp_approve_customer',
			self::codematrix_b2b_mcp_customer_schema( 'optional' ),
			false,
			false,
			true,
			'codematrix_b2b_mcp_can_write_customer'
		);

		self::codematrix_b2b_mcp_register_ability(
			'get-product-pricing',
			__( 'Get B2BKing Product Pricing', 'b2bking' ),
			__( 'Returns WooCommerce prices and B2BKing pricing for products: group regular/sale prices, tiered prices per group and for B2C, and how many customer-specific prices exist. Look up by product_ids (products or variations), by search (name or SKU) or by category_id. Variable products list their variations, which is where variable product prices are set.', 'b2bking' ),
			'codematrix_b2b_mcp_get_product_pricing',
			array(
				'type'                 => 'object',
				'properties'           => array(
					'product_ids' => array( 'type' => 'array', 'items' => array( 'type' => 'integer', 'minimum' => 1 ), 'minItems' => 1, 'maxItems' => 20 ),
					'search'      => array( 'type' => 'string', 'minLength' => 1, 'maxLength' => 100, 'description' => __( 'Product name, SKU or ID.', 'b2bking' ) ),
					'category_id' => array( 'type' => 'integer', 'minimum' => 1, 'description' => __( 'Product category ID; products of its subcategories are included.', 'b2bking' ) ),
					'page'        => array( 'type' => 'integer', 'minimum' => 1, 'maximum' => 10000, 'default' => 1 ),
					'per_page'    => array( 'type' => 'integer', 'minimum' => 1, 'maximum' => 20, 'default' => 10 ),
				),
				'additionalProperties' => false,
				'default'              => array(),
			),
			true,
			false,
			false,
			'codematrix_b2b_mcp_can_read_products'
		);

		self::codematrix_b2b_mcp_register_ability(
			'set-group-prices',
			__( 'Set B2BKing Group and Tiered Prices', 'b2bking' ),
			__( 'Sets group prices and tiered prices on simple products or variations, up to 100 items per call. This is the recommended way to give B2B groups different prices: static, fast and visible on the product edit screen. Use group_id "b2c" for tiered prices of B2C customers and guests. Omitted fields stay unchanged, null clears a price, and an empty tiers array removes the tiers. Each product and group combination may appear once per call; all items are validated before anything is saved.', 'b2bking' ),
			'codematrix_b2b_mcp_set_group_prices',
			array(
				'type'                 => 'object',
				'properties'           => array(
					'items' => array(
						'type'     => 'array',
						'minItems' => 1,
						'maxItems' => self::MAX_BATCH,
						'items'    => array(
							'type'                 => 'object',
							'properties'           => array(
								'product_id'    => array( 'type' => 'integer', 'minimum' => 1, 'description' => __( 'Simple product or variation ID (not a variable product parent).', 'b2bking' ) ),
								'group_id'      => array( 'type' => array( 'integer', 'string' ), 'description' => __( 'B2BKing group ID, or "b2c" (tiers only) for B2C customers and guests.', 'b2bking' ) ),
								'regular_price' => self::codematrix_b2b_mcp_price_schema( __( 'Group regular price; null clears it.', 'b2bking' ) ),
								'sale_price'    => self::codematrix_b2b_mcp_price_schema( __( 'Group sale price; must be lower than the regular price; null clears it.', 'b2bking' ) ),
								'tiers'         => self::codematrix_b2b_mcp_tiers_schema(),
							),
							'required'             => array( 'product_id', 'group_id' ),
							'additionalProperties' => false,
						),
					),
				),
				'required'             => array( 'items' ),
				'additionalProperties' => false,
			),
			false,
			true,
			true,
			'codematrix_b2b_mcp_can_write_products'
		);

		self::codematrix_b2b_mcp_register_ability(
			'list-customer-prices',
			__( 'List B2BKing Customer-Specific Prices', 'b2bking' ),
			__( 'Lists the customer-specific prices (customer price list) of one customer: products with individual regular/sale prices or tiers, next to the WooCommerce and group prices.', 'b2bking' ),
			'codematrix_b2b_mcp_list_customer_prices',
			self::codematrix_b2b_mcp_customer_schema( 'paged' ),
			true,
			false,
			false,
			'codematrix_b2b_mcp_can_read_customer'
		);

		self::codematrix_b2b_mcp_register_ability(
			'set-customer-prices',
			__( 'Set B2BKing Customer-Specific Prices', 'b2bking' ),
			__( 'Sets customer-specific prices (a customer price list) for negotiated prices of one customer, up to 100 products per call. They take priority over group prices for that customer and their subaccounts; set them on the parent account (subaccounts are rejected unless parent account equivalence is disabled). Omitted fields stay unchanged, null clears a price, and an empty tiers array removes tiers. Each product may appear once per call; all items are validated before anything is saved.', 'b2bking' ),
			'codematrix_b2b_mcp_set_customer_prices',
			self::codematrix_b2b_mcp_customer_schema( 'prices' ),
			false,
			true,
			true,
			'codematrix_b2b_mcp_can_write_customer_prices'
		);

		self::codematrix_b2b_mcp_register_ability(
			'get-visibility',
			__( 'Get B2BKing Product Visibility', 'b2bking' ),
			__( 'Shows which audiences (guests, B2C customers and each B2B group) can see product categories, or individual products and whether they use a manual override. Visibility is only enforced when visibility control is on (all_products_visible false in get-store-configuration).', 'b2bking' ),
			'codematrix_b2b_mcp_get_visibility',
			array(
				'type'                 => 'object',
				'properties'           => array(
					'object_type' => array( 'type' => 'string', 'enum' => array( 'category', 'product' ), 'default' => 'category' ),
					'ids'         => array( 'type' => 'array', 'items' => array( 'type' => 'integer', 'minimum' => 1 ), 'minItems' => 1, 'maxItems' => 50, 'description' => __( 'Category or product IDs. Required for products; for categories, omit to list all categories.', 'b2bking' ) ),
					'page'        => array( 'type' => 'integer', 'minimum' => 1, 'maximum' => 10000, 'default' => 1 ),
					'per_page'    => array( 'type' => 'integer', 'minimum' => 1, 'maximum' => 100, 'default' => 50 ),
				),
				'additionalProperties' => false,
				'default'              => array(),
			),
			true,
			false,
			false,
			'codematrix_b2b_mcp_can_read_products'
		);

		self::codematrix_b2b_mcp_register_ability(
			'set-visibility',
			__( 'Set B2BKing Product Visibility', 'b2bking' ),
			__( 'Shows or hides product categories (recommended) or individual products for guests, B2C customers and B2B groups. Products inherit category visibility unless they have a manual override; setting visibility on a product creates the override, inherit_from_categories removes it. Only enforced when visibility control is on (update-store-configuration all_products_visible false). Hiding a category hides its products for that audience, so confirm with the merchant.', 'b2bking' ),
			'codematrix_b2b_mcp_set_visibility',
			array(
				'type'                 => 'object',
				'properties'           => array(
					'object_type'             => array( 'type' => 'string', 'enum' => array( 'category', 'product' ) ),
					'ids'                     => array( 'type' => 'array', 'items' => array( 'type' => 'integer', 'minimum' => 1 ), 'minItems' => 1, 'maxItems' => self::MAX_BATCH ),
					'guests'                  => array( 'type' => 'boolean', 'description' => __( 'Visible to logged-out visitors.', 'b2bking' ) ),
					'b2c'                     => array( 'type' => 'boolean', 'description' => __( 'Visible to logged-in B2C customers.', 'b2bking' ) ),
					'all_groups'              => array( 'type' => 'boolean', 'description' => __( 'Show to (true) or hide from (false) every B2B group, applied before show_to_groups and hide_from_groups.', 'b2bking' ) ),
					'show_to_groups'          => array( 'type' => 'array', 'items' => array( 'type' => 'integer', 'minimum' => 1 ), 'maxItems' => 200 ),
					'hide_from_groups'        => array( 'type' => 'array', 'items' => array( 'type' => 'integer', 'minimum' => 1 ), 'maxItems' => 200 ),
					'inherit_from_categories' => array( 'type' => 'boolean', 'description' => __( 'Products only: true removes the manual override so the product follows its categories again.', 'b2bking' ) ),
				),
				'required'             => array( 'object_type', 'ids' ),
				'additionalProperties' => false,
			),
			false,
			true,
			true,
			'codematrix_b2b_mcp_can_write_visibility'
		);

		self::codematrix_b2b_mcp_register_ability(
			'list-pricing-rules',
			__( 'List B2BKing Pricing Rules', 'b2bking' ),
			__( 'Lists B2BKing dynamic rules (discounts, fixed prices, free shipping, minimum/maximum order, tax exemption and others) with readable targets and product scopes. Includes disabled rules unless status is set. Filter by type or by a group the rule applies to.', 'b2bking' ),
			'codematrix_b2b_mcp_list_pricing_rules',
			array(
				'type'                 => 'object',
				'properties'           => array(
					'status'   => array( 'type' => 'string', 'enum' => array( 'all', 'enabled', 'disabled' ), 'default' => 'all' ),
					'type'     => array( 'type' => 'string', 'minLength' => 1, 'maxLength' => 60, 'description' => __( 'Rule type as returned in type, for example discount_percentage, raise_price, fixed_price, free_shipping, minimum_order, tax_exemption or zero_tax_product.', 'b2bking' ) ),
					'group_id' => array( 'type' => 'integer', 'minimum' => 1, 'description' => __( 'Only rules that explicitly target this group.', 'b2bking' ) ),
					'page'     => array( 'type' => 'integer', 'minimum' => 1, 'maximum' => 10000, 'default' => 1 ),
					'per_page' => array( 'type' => 'integer', 'minimum' => 1, 'maximum' => 100, 'default' => 20 ),
				),
				'additionalProperties' => false,
				'default'              => array(),
			),
			true
		);

		self::codematrix_b2b_mcp_register_ability(
			'create-pricing-rule',
			__( 'Create a B2BKing Pricing Rule', 'b2bking' ),
			__( 'Creates an enabled dynamic rule. Use rules only when static pricing (group prices, tiered prices, customer prices) cannot do the job: one percentage discount for whole categories or the whole catalog, cart discounts, free shipping, minimum or maximum order value or quantity, hidden prices, and tax exemption for B2B customers (prices excluding VAT). Rules are evaluated on every page and cart, so prefer few, broad rules. Read get-guide topic "dynamic_rules" first.', 'b2bking' ),
			'codematrix_b2b_mcp_create_pricing_rule',
			self::codematrix_b2b_mcp_rule_schema(),
			false,
			true
		);

		self::codematrix_b2b_mcp_register_ability(
			'set-rule-status',
			__( 'Enable, Disable or Trash a B2BKing Rule', 'b2bking' ),
			__( 'Enables, disables or trashes a dynamic rule. Disabling keeps the rule for later; trashed rules can be restored from wp-admin.', 'b2bking' ),
			'codematrix_b2b_mcp_set_rule_status',
			array(
				'type'                 => 'object',
				'properties'           => array(
					'rule_id' => array( 'type' => 'integer', 'minimum' => 1 ),
					'status'  => array( 'type' => 'string', 'enum' => array( 'enabled', 'disabled', 'trash' ) ),
				),
				'required'             => array( 'rule_id', 'status' ),
				'additionalProperties' => false,
			),
			false,
			true,
			true
		);
	}

	private static function codematrix_b2b_mcp_register_ability( $name, $label, $description, $callback, $input_schema, $readonly, $destructive = false, $idempotent = false, $permission_callback = '' ) {
		/**
		 * Filters whether a single B2BKing ability is registered.
		 *
		 * @param bool   $enabled Whether to register the ability.
		 * @param string $name    Full ability name, for example "b2bking/set-group-prices".
		 */
		if ( ! apply_filters( 'b2bking_mcp_ability_enabled', true, 'b2bking/' . $name ) ) {
			return;
		}

		wp_register_ability(
			'b2bking/' . $name,
			array(
				'label'               => $label,
				'description'         => $description,
				'category'            => 'b2bking',
				'execute_callback'    => array( __CLASS__, $callback ),
				'permission_callback' => array( __CLASS__, $permission_callback ? $permission_callback : ( $readonly ? 'codematrix_b2b_mcp_can_read' : 'codematrix_b2b_mcp_can_write' ) ),
				'input_schema'        => $input_schema,
				'meta'                => array(
					'show_in_rest' => false,
					'mcp'          => array( 'public' => true ),
					'annotations'  => array(
						'readonly'    => $readonly,
						'destructive' => $destructive,
						'idempotent'  => $readonly || $idempotent,
					),
				),
			)
		);
	}

	private static function codematrix_b2b_mcp_pagination_schema() {
		return array(
			'type'                 => 'object',
			'properties'           => array(
				'page'     => array( 'type' => 'integer', 'minimum' => 1, 'maximum' => 10000, 'default' => 1 ),
				'per_page' => array( 'type' => 'integer', 'minimum' => 1, 'maximum' => 100, 'default' => 20 ),
			),
			'additionalProperties' => false,
			'default'              => array(),
		);
	}

	/**
	 * Schema for abilities that target one existing user.
	 *
	 * @param bool|string $variant true: requires group_id, 'optional': optional group_id,
	 *                             'paged': pagination, 'prices': price items, false: user only.
	 */
	private static function codematrix_b2b_mcp_customer_schema( $variant ) {
		$properties = array(
			'user_id' => array( 'type' => 'integer', 'minimum' => 1 ),
			'email'   => array( 'type' => 'string', 'format' => 'email' ),
		);
		$required   = array();

		if ( true === $variant || 'optional' === $variant ) {
			$properties['group_id'] = array( 'type' => 'integer', 'minimum' => 0, 'description' => __( 'B2BKing group ID, or 0 for B2C.', 'b2bking' ) );
			if ( true === $variant ) {
				$required[] = 'group_id';
			}
		} elseif ( 'paged' === $variant ) {
			$properties['page']     = array( 'type' => 'integer', 'minimum' => 1, 'maximum' => 10000, 'default' => 1 );
			$properties['per_page'] = array( 'type' => 'integer', 'minimum' => 1, 'maximum' => 50, 'default' => 20 );
		} elseif ( 'prices' === $variant ) {
			$properties['items'] = array(
				'type'     => 'array',
				'minItems' => 1,
				'maxItems' => self::MAX_BATCH,
				'items'    => array(
					'type'                 => 'object',
					'properties'           => array(
						'product_id'    => array( 'type' => 'integer', 'minimum' => 1, 'description' => __( 'Simple product or variation ID (not a variable product parent).', 'b2bking' ) ),
						'regular_price' => self::codematrix_b2b_mcp_price_schema( __( 'Customer regular price; null clears it.', 'b2bking' ) ),
						'sale_price'    => self::codematrix_b2b_mcp_price_schema( __( 'Customer sale price; must be lower than the regular price; null clears it.', 'b2bking' ) ),
						'tiers'         => self::codematrix_b2b_mcp_tiers_schema(),
					),
					'required'             => array( 'product_id' ),
					'additionalProperties' => false,
				),
			);
			$required[] = 'items';
		}

		$schema = array(
			'type'                 => 'object',
			'properties'           => $properties,
			'additionalProperties' => false,
			'oneOf'                => array(
				array( 'required' => array( 'user_id' ) ),
				array( 'required' => array( 'email' ) ),
			),
		);

		if ( ! empty( $required ) ) {
			$schema['required'] = $required;
		}

		return $schema;
	}

	private static function codematrix_b2b_mcp_price_schema( $description ) {
		return array(
			'type'        => array( 'number', 'null' ),
			'minimum'     => 0,
			'description' => $description . ' ' . __( 'Prices must be greater than 0.', 'b2bking' ),
		);
	}

	private static function codematrix_b2b_mcp_tiers_schema() {
		return array(
			'type'        => array( 'array', 'null' ),
			'maxItems'    => 50,
			'items'       => array(
				'type'                 => 'object',
				'properties'           => array(
					'quantity' => array( 'type' => 'number', 'minimum' => 0, 'description' => __( 'Minimum quantity at which this tier starts; greater than 0.', 'b2bking' ) ),
					'value'    => array( 'type' => 'number', 'minimum' => 0, 'description' => __( 'Unit price at this quantity, or percentage discount below 100 when the store uses percentage tiers (tier_value_type); greater than 0.', 'b2bking' ) ),
					'price'    => array( 'type' => 'number', 'minimum' => 0, 'description' => __( 'Alias of value.', 'b2bking' ) ),
				),
				'required'             => array( 'quantity' ),
				'anyOf'                => array(
					array( 'required' => array( 'value' ) ),
					array( 'required' => array( 'price' ) ),
				),
				'additionalProperties' => false,
			),
			'description' => __( 'Quantity price breaks, for example [{"quantity":10,"value":9.5},{"quantity":50,"value":8}]. Replaces existing tiers; an empty array or null removes them.', 'b2bking' ),
		);
	}

	private static function codematrix_b2b_mcp_audience_schema( $write ) {
		$properties = array(
			'audience' => array( 'type' => 'string', 'enum' => array( 'group', 'b2c', 'guests' ), 'description' => __( 'group: one B2B group (requires group_id); b2c: logged-in B2C customers; guests: logged-out visitors.', 'b2bking' ) ),
			'group_id' => array( 'type' => 'integer', 'minimum' => 1 ),
		);

		if ( $write ) {
			$list = array( 'type' => 'array', 'items' => array( 'type' => 'string', 'minLength' => 1, 'maxLength' => 200 ), 'maxItems' => 100 );

			$properties['allow_payment_methods']  = $list + array( 'description' => __( 'Payment gateway IDs to allow, as returned by get-payment-shipping-methods.', 'b2bking' ) );
			$properties['block_payment_methods']  = $list + array( 'description' => __( 'Payment gateway IDs to block.', 'b2bking' ) );
			$properties['allow_shipping_methods'] = $list + array( 'description' => __( 'Shipping method keys to allow (for example "flat_rate:3"), as returned by get-payment-shipping-methods.', 'b2bking' ) );
			$properties['block_shipping_methods'] = $list + array( 'description' => __( 'Shipping method keys to block.', 'b2bking' ) );
		}

		return array(
			'type'                 => 'object',
			'properties'           => $properties,
			'required'             => array( 'audience' ),
			'additionalProperties' => false,
		);
	}

	private static function codematrix_b2b_mcp_role_schema( $update ) {
		$properties = array(
			'name'       => array( 'type' => 'string', 'minLength' => 1, 'maxLength' => 200, 'description' => __( 'Name customers see in the registration dropdown.', 'b2bking' ) ),
			'approval'   => array( 'type' => 'string', 'enum' => array( 'automatic', 'manual' ), 'description' => __( 'automatic: account active immediately; manual: pending until approved in B2BKing or with approve-customer.', 'b2bking' ) ),
			'group_id'   => array( 'type' => 'integer', 'minimum' => 0, 'description' => __( 'Group assigned on automatic approval, or pre-selected on manual approval. 0 or omitted: none (B2C).', 'b2bking' ) ),
			'enabled'    => array( 'type' => 'boolean', 'default' => true ),
			'sort_order' => array( 'type' => 'integer', 'minimum' => 0, 'maximum' => 1000, 'description' => __( 'Position in the registration dropdown (lower first).', 'b2bking' ) ),
		);

		if ( $update ) {
			unset( $properties['enabled']['default'] );
			$properties = array( 'role_id' => array( 'type' => 'integer', 'minimum' => 1 ) ) + $properties;
		}

		return array(
			'type'                 => 'object',
			'properties'           => $properties,
			'required'             => $update ? array( 'role_id' ) : array( 'name', 'approval' ),
			'additionalProperties' => false,
		);
	}

	private static function codematrix_b2b_mcp_field_schema( $update ) {
		$properties = array(
			'label'                       => array( 'type' => 'string', 'minLength' => 1, 'maxLength' => 200 ),
			'type'                        => array( 'type' => 'string', 'enum' => self::codematrix_b2b_mcp_field_types(), 'description' => __( 'Input type; select, radio and checkbox need options. Defaults to text.', 'b2bking' ) ),
			'role_ids'                    => array( 'type' => 'array', 'items' => array( 'type' => 'integer', 'minimum' => 1 ), 'maxItems' => 50, 'description' => __( 'Registration roles that show this field; empty array means all roles.', 'b2bking' ) ),
			'required'                    => array( 'type' => 'boolean' ),
			'enabled'                     => array( 'type' => 'boolean' ),
			'editable_after_registration' => array( 'type' => 'boolean', 'description' => __( 'Customers can edit the value later in My Account.', 'b2bking' ) ),
			'placeholder'                 => array( 'type' => 'string', 'maxLength' => 200 ),
			'options'                     => array( 'type' => 'array', 'items' => array( 'type' => 'string', 'minLength' => 1, 'maxLength' => 200 ), 'maxItems' => 100, 'description' => __( 'Choices for select, radio and checkbox fields.', 'b2bking' ) ),
			'billing_connection'          => array( 'type' => 'string', 'enum' => self::codematrix_b2b_mcp_billing_connections(), 'description' => __( 'Save the value into this WooCommerce billing field. billing_countrystate shows a country dropdown with state; billing_vat makes this the VAT number field.', 'b2bking' ) ),
			'show_at_checkout'            => array( 'type' => 'boolean', 'description' => __( 'Also show the field in the checkout billing form (only for fields without a billing connection, or the VAT field).', 'b2bking' ) ),
			'required_at_checkout'        => array( 'type' => 'boolean' ),
			'checkout_only'               => array( 'type' => 'boolean', 'description' => __( 'Show the field at checkout but not in registration.', 'b2bking' ) ),
			'checkout_audiences'          => array( 'type' => 'array', 'items' => array( 'type' => array( 'integer', 'string' ) ), 'maxItems' => 100, 'description' => __( 'Who sees the field at checkout: "b2b", "b2c", "guests" and/or group IDs. Defaults to ["b2b"] when show_at_checkout is enabled.', 'b2bking' ) ),
			'vies_validation'             => array( 'type' => 'boolean', 'description' => __( 'VAT field only: validate EU VAT numbers with VIES (requires the PHP SOAP extension).', 'b2bking' ) ),
			'vat_countries'               => array( 'type' => 'array', 'items' => array( 'type' => 'string', 'minLength' => 2, 'maxLength' => 2 ), 'maxItems' => 300, 'description' => __( 'VAT field only: ISO country codes for which the VAT field is shown. When omitted for a new VAT field, or when enabling VAT on a field without a country list, defaults to EU countries; an explicitly supplied array replaces the list.', 'b2bking' ) ),
			'sort_order'                  => array( 'type' => 'integer', 'minimum' => 0, 'maximum' => 1000 ),
		);

		if ( $update ) {
			$properties = array( 'field_id' => array( 'type' => 'integer', 'minimum' => 1 ) ) + $properties;
		}

		return array(
			'type'                 => 'object',
			'properties'           => $properties,
			'required'             => $update ? array( 'field_id' ) : array( 'label' ),
			'additionalProperties' => false,
		);
	}

	private static function codematrix_b2b_mcp_rule_schema() {
		return array(
			'type'                 => 'object',
			'properties'           => array(
				'name'                  => array( 'type' => 'string', 'minLength' => 1, 'maxLength' => 200, 'description' => __( 'Internal rule name, must be unique.', 'b2bking' ) ),
				'type'                  => array( 'type' => 'string', 'enum' => array( 'discount_percentage', 'discount_amount', 'raise_price', 'fixed_price', 'hidden_price', 'free_shipping', 'minimum_order', 'maximum_order', 'tax_exemption' ) ),
				'amount'                => array( 'type' => 'number', 'minimum' => 0, 'exclusiveMinimum' => true, 'description' => __( 'Percentage, amount, price or order limit; greater than 0 (percentages up to 100, raise_price up to 1000). Not used by hidden_price, free_shipping and tax_exemption.', 'b2bking' ) ),
				'target'                => array( 'type' => 'string', 'enum' => array( 'all_b2b', 'group', 'groups', 'b2c', 'guests', 'all_logged_in' ), 'default' => 'all_b2b', 'description' => __( 'all_b2b: all B2B customers; group: group_id; groups: group_ids; b2c: logged-in B2C customers; guests: logged-out visitors; all_logged_in: every logged-in user.', 'b2bking' ) ),
				'group_id'              => array( 'type' => 'integer', 'minimum' => 1, 'description' => __( 'Required when target is group.', 'b2bking' ) ),
				'group_ids'             => array( 'type' => 'array', 'items' => array( 'type' => 'integer', 'minimum' => 1 ), 'minItems' => 1, 'maxItems' => 100, 'description' => __( 'Required when target is groups.', 'b2bking' ) ),
				'scope'                 => array( 'type' => 'string', 'enum' => array( 'all_products', 'product', 'category', 'products', 'categories' ), 'default' => 'all_products', 'description' => __( 'Products the rule applies to. fixed_price needs products or categories; tax_exemption always applies to the whole cart.', 'b2bking' ) ),
				'object_id'             => array( 'type' => 'integer', 'minimum' => 1, 'description' => __( 'Required for product or category scope.', 'b2bking' ) ),
				'object_ids'            => array( 'type' => 'array', 'items' => array( 'type' => 'integer', 'minimum' => 1 ), 'minItems' => 1, 'maxItems' => self::MAX_BATCH, 'description' => __( 'Required for products or categories scope.', 'b2bking' ) ),
				'calculation'           => array( 'type' => 'string', 'enum' => array( 'value', 'quantity' ), 'default' => 'value', 'description' => __( 'Minimum/maximum order basis: order value or item quantity.', 'b2bking' ) ),
				'show_as_sale_price'    => array( 'type' => 'boolean', 'default' => false, 'description' => __( 'Discount rules: show the discounted price on product pages with the original price crossed out. When false, the discount appears as a cart discount line.', 'b2bking' ) ),
				'discount_label'        => array( 'type' => 'string', 'maxLength' => 100, 'description' => __( 'Discount rules: name of the discount shown to customers.', 'b2bking' ) ),
				'countries'             => array( 'type' => 'array', 'items' => array( 'type' => 'string', 'minLength' => 2, 'maxLength' => 2 ), 'maxItems' => 300, 'description' => __( 'tax_exemption: ISO codes of billing countries that qualify. Defaults to all countries when omitted or empty.', 'b2bking' ) ),
				'require_validated_vat' => array( 'type' => 'boolean', 'default' => false, 'description' => __( 'tax_exemption: only customers with a VIES-validated VAT number qualify.', 'b2bking' ) ),
				'tax_payment'           => array( 'type' => 'string', 'enum' => array( 'exempt', 'charge_in_cart', 'withholding_display' ), 'default' => 'exempt', 'description' => __( 'tax_exemption: exempt = no VAT charged; charge_in_cart = prices shown excluding VAT but VAT added in the cart; withholding_display = VAT shown for information only.', 'b2bking' ) ),
			),
			'required'             => array( 'name', 'type' ),
			'additionalProperties' => false,
		);
	}

	private static function codematrix_b2b_mcp_enabled() {
		return (bool) apply_filters( 'b2bking_mcp_enabled', true );
	}

	public static function codematrix_b2b_mcp_can_read( $input = null ) {
		return current_user_can( apply_filters( 'b2bking_backend_capability_needed', 'manage_woocommerce' ) );
	}

	public static function codematrix_b2b_mcp_can_write( $input = null ) {
		if ( ! apply_filters( 'b2bking_mcp_write_enabled', true ) ) {
			return false;
		}

		return self::codematrix_b2b_mcp_can_read( $input );
	}

	public static function codematrix_b2b_mcp_can_read_customer( $input ) {
		if ( ! self::codematrix_b2b_mcp_can_read( $input ) ) {
			return false;
		}

		$user = self::codematrix_b2b_mcp_resolve_user( $input );
		if ( is_wp_error( $user ) ) {
			// Nothing to protect: let the ability report that the user does not exist.
			return current_user_can( 'list_users' );
		}

		return current_user_can( 'edit_user', $user->ID );
	}

	public static function codematrix_b2b_mcp_can_write_customer( $input ) {
		if ( ! self::codematrix_b2b_mcp_can_write( $input ) ) {
			return false;
		}

		$user = self::codematrix_b2b_mcp_resolve_user( $input );
		if ( is_wp_error( $user ) ) {
			return current_user_can( 'list_users' );
		}

		if ( ! current_user_can( 'edit_user', $user->ID ) ) {
			return false;
		}

		return ! apply_filters( 'b2bking_use_wp_roles', false ) || current_user_can( 'promote_user', $user->ID );
	}

	public static function codematrix_b2b_mcp_can_list_customers( $input = null ) {
		return self::codematrix_b2b_mcp_can_read( $input ) && current_user_can( 'list_users' );
	}

	public static function codematrix_b2b_mcp_can_read_products( $input = null ) {
		return self::codematrix_b2b_mcp_can_read( $input ) && current_user_can( 'edit_products' );
	}

	public static function codematrix_b2b_mcp_can_write_products( $input = null ) {
		return self::codematrix_b2b_mcp_can_write( $input ) && current_user_can( 'edit_products' );
	}

	/**
	 * These internal post types use WooCommerce's product capability map.
	 */
	public static function codematrix_b2b_mcp_can_create_config_post() {
		return current_user_can( 'publish_products' );
	}

	public static function codematrix_b2b_mcp_can_edit_config_post( $post_id ) {
		$post_id = self::codematrix_b2b_mcp_positive_id( $post_id );
		return $post_id > 0 && current_user_can( 'edit_post', $post_id );
	}

	public static function codematrix_b2b_mcp_can_edit_visibility_terms() {
		$taxonomy = get_taxonomy( self::codematrix_b2b_mcp_visibility_taxonomy() );
		return $taxonomy && isset( $taxonomy->cap->edit_terms ) && current_user_can( $taxonomy->cap->edit_terms );
	}

	/**
	 * Like codematrix_b2b_mcp_can_write_customer() but without the promote_user requirement of the WP roles mode,
	 * because prices do not change the user's roles.
	 */
	public static function codematrix_b2b_mcp_can_write_customer_prices( $input ) {
		if ( ! self::codematrix_b2b_mcp_can_write( $input ) || ! current_user_can( 'edit_products' ) ) {
			return false;
		}

		$user = self::codematrix_b2b_mcp_resolve_user( $input );
		if ( is_wp_error( $user ) ) {
			return current_user_can( 'list_users' );
		}

		return current_user_can( 'edit_user', $user->ID );
	}

	public static function codematrix_b2b_mcp_can_write_visibility( $input = null ) {
		if ( ! self::codematrix_b2b_mcp_can_write( $input ) ) {
			return false;
		}

		if ( is_array( $input ) && isset( $input['object_type'] ) && 'category' === $input['object_type'] ) {
			$taxonomy = get_taxonomy( self::codematrix_b2b_mcp_visibility_taxonomy() );
			return $taxonomy && current_user_can( $taxonomy->cap->edit_terms );
		}

		return current_user_can( 'edit_products' );
	}

	/*
	 * Guide
	 */

	private static function codematrix_b2b_mcp_guide_topics() {
		return array( 'overview', 'setup_workflow', 'groups_and_customers', 'registration', 'pricing', 'visibility', 'dynamic_rules', 'tax_and_vat', 'payment_and_shipping', 'quotes_and_offers', 'account_features', 'troubleshooting', 'limitations' );
	}

	public static function codematrix_b2b_mcp_get_guide( $input = array() ) {
		$topic = ( is_array( $input ) && ! empty( $input['topic'] ) ) ? $input['topic'] : 'overview';
		if ( ! in_array( $topic, self::codematrix_b2b_mcp_guide_topics(), true ) ) {
			$topic = 'overview';
		}

		$guide = self::codematrix_b2b_mcp_guide_content( $topic );
		$guide = array( 'topic' => $topic ) + $guide;

		if ( defined( 'B2BKINGLABEL_DIR' ) ) {
			unset( $guide['docs'] );
		} elseif ( ! empty( $guide['docs'] ) ) {
			$docs = array();
			foreach ( $guide['docs'] as $title => $slug ) {
				$docs[] = array( 'title' => $title, 'url' => self::DOCS_URL . $slug . '/' );
			}
			$guide['docs'] = $docs;
		}

		$guide['topics'] = array(
			'overview'             => 'Concepts, price resolution, working principles and the ability map.',
			'setup_workflow'       => 'Step-by-step configuration of a B2B or wholesale store and the questions to ask the merchant.',
			'groups_and_customers' => 'Customer groups, B2B/B2C status, approval and subaccounts.',
			'registration'         => 'Registration roles, approval, registration and checkout fields, VAT field, registration pages.',
			'pricing'              => 'Group prices, tiered prices, customer price lists and when to use rules instead.',
			'visibility'           => 'Category and product visibility per audience, enabling it safely.',
			'dynamic_rules'        => 'Rule types, targets, scopes and recipes.',
			'tax_and_vat'          => 'Prices excluding VAT for B2B, tax exemption, VAT numbers and VIES.',
			'payment_and_shipping' => 'Payment gateways and shipping methods per audience.',
			'quotes_and_offers'    => 'Quote requests, quote-only stores and offers.',
			'account_features'     => 'Bulk order form, purchase lists, subaccounts, My Account pages and shortcodes.',
			'troubleshooting'      => 'Causes and fixes for the most common B2B store problems.',
			'limitations'          => 'What must be configured in wp-admin instead of through these abilities.',
		);

		return $guide;
	}

	/**
	 * Static guide content. Written for AI agents, so it is intentionally not translated.
	 */
	private static function codematrix_b2b_mcp_guide_content( $topic ) {
		switch ( $topic ) {
			case 'setup_workflow':
				return array(
					'title'    => 'Recommended setup workflow',
					'summary'  => 'Typical order for configuring a B2B or wholesale store. Ask the merchant the questions in step 1 before changing anything, and confirm store-wide changes.',
					'sections' => array(
						'1. Discover and ask'            => array(
							'Call b2bking/get-store-configuration and b2bking/get-registration-setup. Fix setup_checks warnings first.',
							'Ask the merchant: Do you also sell to consumers (mode "hybrid") or only to businesses ("b2b")? What should logged-out visitors see? Which customer segments get different prices? Must business registrations be reviewed before they can buy? Should some products be hidden from some customers? Which payment methods are for business customers only? Should business customers see prices excluding VAT?',
						),
						'2. Store-wide settings'         => array(
							'b2bking/update-store-configuration: mode, guest_access_restriction, registration options, account features (bulk_order_form, purchase_lists, conversations, offers, subaccounts) and quote_button_cart.',
						),
						'3. Customer groups'             => array(
							'Create one group per price level or segment (b2bking/create-group). Fresh installs already contain a "B2B Users" group: rename it with b2bking/update-group instead of creating a duplicate.',
							'Keep the number of groups small. Do not create a group per customer; use customer price lists for individual prices.',
						),
						'4. Registration'                => array(
							'Common setup: keep "Individual Customer" (automatic approval, B2C) and one business role with manual approval; add more roles only when signup paths really differ (for example "Retailer" and "Distributor" with different fields).',
							'Use automatic approval into a group only when that group\'s prices and payment methods are safe for anyone who registers.',
							'Add fields for business roles: company name (billing_company), a Country + State field (billing_countrystate), VAT number (billing_vat), phone (billing_phone), and documents (file) if needed.',
							'If customers register on the My Account page or with [b2bking_b2b_registration], make sure WooCommerce > Settings > Accounts & Privacy > "Allow customers to create an account on the My account page" is enabled.',
							'For a separate business signup page, put [b2bking_b2b_registration_only registration_role_id=ROLE_ID] on its own page (the shortcode of each role is returned by get-registration-setup).',
						),
						'5. Pricing'                     => array(
							'Read current prices with b2bking/get-product-pricing, then set group prices and tiered prices with b2bking/set-group-prices (variable products: on each variation).',
							'Use customer price lists (b2bking/set-customer-prices) for negotiated prices of individual customers.',
							'Only when the same percentage discount should apply to a whole category or the whole catalog for a group, create one discount rule instead of thousands of group prices.',
						),
						'6. Payment, shipping and tax'   => array(
							'Restrict payment and shipping methods per audience with b2bking/set-payment-shipping-methods (for example bank transfer or invoice only for approved wholesale groups).',
							'For prices excluding VAT for business customers, create a tax_exemption rule (topic "tax_and_vat").',
						),
						'7. Visibility (only if needed)' => array(
							'If some products must be hidden from some audiences: update-store-configuration all_products_visible=false, then hide categories with b2bking/set-visibility.',
						),
						'8. Customers'                   => array(
							'Assign existing customers to groups with b2bking/assign-customer-group and review pending registrations with b2bking/list-customers (approval "pending") and b2bking/approve-customer.',
						),
						'9. Verify'                      => array(
							'Run b2bking/get-store-configuration again, check prices of a few products with b2bking/get-product-pricing and list rules with b2bking/list-pricing-rules.',
							'Ask the merchant to purge page caches and CDN, then test with a test account in each group, a B2C account and as a guest. Administrators are normally B2C and do not see B2B prices.',
						),
					),
					'docs'     => array(
						'B2BKing Initial Setup: Step-by-Step Guide' => 'set-up-woocommerce-wholesale-store-step-by-step-guide',
						'Add B2B functionality to an existing B2C site' => 'adding-b2bking-and-b2b-functionality-to-an-existing-b2c-site',
					),
				);

			case 'groups_and_customers':
				return array(
					'title'    => 'Customer groups and customers',
					'summary'  => 'A customer is B2B when assigned to a group; every other logged-in user is B2C. Each customer has exactly one group, which decides prices, visibility, payment/shipping methods and the rules that apply.',
					'sections' => array(
						'Groups'    => array(
							'User meta b2bking_b2buser ("yes"/"no") and b2bking_customergroup (group ID) store the status. Always use b2bking/assign-customer-group (group_id 0 = B2C) instead of editing meta.',
							'Groups are internal: customers never see their group name. Name them for the merchant, for example "Wholesale Tier 1".',
							'Per group you can configure: name and credit limit (b2bking/update-group; the credit limit is used by the Company Credit add-on), payment and shipping methods (b2bking/set-payment-shipping-methods), category visibility (b2bking/set-visibility), and product prices and tiers (b2bking/set-group-prices).',
							'When product visibility control is on, a group sees no categories until they are enabled for it. b2bking/create-group enables all existing categories for the new group by default.',
							'There are no B2C groups. To treat some consumers differently, put them in a group (they become B2B for pricing) or use B2C settings and B2C tiers.',
							'Automatic group changes based on amount spent ("Group Rules") are configured in wp-admin. Groups cannot be deleted through these abilities; move customers before deleting a group in wp-admin.',
						),
						'Customers' => array(
							'Pending new registrations have b2bking_account_approved "no" and cannot log in until approved. Existing B2C customers who apply for a B2B account keep shopping as B2C while pending.',
							'b2bking/approve-customer approves, assigns the group (or B2C) and, for B2B approvals, emails the customer that the account is approved.',
							'Subaccounts (account_type "subaccount") use their parent account\'s group, prices and rules, and changing the parent\'s group updates its subaccounts. Group and customer price abilities therefore reject subaccounts and name the parent. Exception: when the setting b2bking_enable_parent_account_equivalence is "no", subaccounts are independent customers and can be changed directly.',
							'Individual users can have payment/shipping method overrides in their wp-admin profile; such users ignore group method settings.',
							'To check what a customer sees, test with that customer\'s account (for example with a "login as user" plugin), not as an administrator.',
						),
					),
					'docs'     => array(
						'Customer Groups'                       => 'customer-groups',
						'Managing B2B users and the CRM hub'    => 'managing-b2b-users-the-customers-page-and-crm-hub',
						'Subaccounts'                           => 'multiple-buyers-per-account-subaccounts',
						'Group Rules: automatic group changes'  => 'automatic-group-changes-based-on-total-purchase-value',
					),
				);

			case 'registration':
				return array(
					'title'    => 'Registration roles, approval and fields',
					'summary'  => 'Registration roles are the options customers choose when signing up; fields collect business data; approval decides when the account becomes active and which group it gets.',
					'sections' => array(
						'Roles and approval'        => array(
							'Fresh installs contain a non-selectable placeholder role ("Select User Role"), "Individual Customer" (automatic approval, B2C) and "B2B (requires approval)" (manual approval).',
							'approval "automatic" + group: the new user immediately becomes B2B in that group. approval "automatic" without group: the user is B2C. approval "manual": the user is pending and cannot log in until approved; a group set on the role is pre-selected at approval.',
							'require_approval_for_all_users forces manual approval for every registration, including B2C.',
							'The role dropdown appears when registration_roles_dropdown is enabled. [b2bking_b2b_registration_only registration_role_id=ID] registers everyone on that page with the given role and hides the dropdown.',
						),
						'Fields'                    => array(
							'Each field targets all roles or selected roles, can be required, and can be editable later in My Account (editable_after_registration).',
							'billing_connection saves the value into a WooCommerce billing field (first/last name, company, address, city, postcode, country, state, phone) so checkout is pre-filled. billing_countrystate shows a country dropdown with the state field and is the recommended way to collect the country.',
							'VAT: use exactly one field with billing_connection "billing_vat". It appears only after the customer selects a country in its VAT country list, so the same roles also need a billing_countrystate field. VIES validation (EU only) needs the PHP SOAP extension.',
							'show_at_checkout adds a field without billing connection (or the VAT field) to the checkout billing form for checkout_audiences; checkout_only hides it from registration.',
							'Options for select, radio and checkbox fields are passed as a list.',
							'Mapping a field to a custom user meta key is intentionally not available through these abilities, because it could let registrants write sensitive user data; it can be configured in wp-admin.',
						),
						'Where registration happens' => array(
							'WooCommerce My Account page. Requires WooCommerce > Settings > Accounts & Privacy > "Allow customers to create an account on the My account page".',
							'Shortcodes: [b2bking_b2b_registration] (login and registration; like My Account it needs that WooCommerce setting) and [b2bking_b2b_registration_only] (registration form only; works without it). Both accept registration_role_id=ID.',
							'registration_at_checkout adds roles and fields to account creation at checkout; existing_customers_can_apply lets B2C customers apply for a B2B account from My Account.',
							'Separate My Account pages for B2B and B2C are not recommended because My Account already adapts to each user.',
							'Purge page caches after changing roles or fields; cached registration pages are the most common reason changes do not show.',
						),
					),
					'docs'     => array(
						'Extended registration and custom fields' => 'extended-registration-and-custom-fields',
						'Registration roles vs groups'            => 'difference-between-registration-roles-and-groups',
						'VAT and VIES validation'                 => 'vat-and-vies-validation',
						'VAT field is not showing at registration' => 'faq-why-is-vat-field-not-showing-at-registration',
						'Separate B2B and B2C registration'       => 'how-to-completely-separate-b2b-and-b2c-registration-in-woocommerce-with-b2bking',
						'Stop registration spam'                  => 'how-to-stop-registration-spam',
					),
				);

			case 'pricing':
				return array(
					'title'    => 'Pricing',
					'summary'  => 'Prefer static prices: group prices, tiered prices and customer price lists. They are stored on the product, need no runtime rule evaluation and are visible to the merchant on the product edit screen.',
					'sections' => array(
						'Group prices'                => array(
							'Each simple product or variation can have a regular and a sale price per group. Empty means the group pays the WooCommerce price. Variable product parents have no price: set prices on their variations (get-product-pricing lists them).',
							'Enter group prices like WooCommerce prices (including or excluding tax according to WooCommerce > Settings > Tax > "Prices entered with tax").',
							'B2C customers and guests pay the WooCommerce regular/sale price; change those with WooCommerce tools.',
						),
						'Tiered prices'               => array(
							'Quantity breaks per group, plus "b2c" tiers used by B2C customers, guests, and groups that have neither group prices nor group tiers for the product.',
							'A tier quantity is a price break, not a minimum order quantity. Minimums are set with minimum_order rules or with product min/max/step quantities in wp-admin.',
							'When the store setting "Enter % instead of prices" is on (tier_value_type "percentage_discount"), tier values are percentage discounts. Never toggle that setting on a store with existing tiers.',
							'A tiered pricing table appears on the product page automatically when tiers exist; tiered_price_range and tiered_table_discount_column change its display.',
						),
						'Customer price lists'        => array(
							'Negotiated prices (regular, sale and tiers) for one customer and product. They override group prices for that customer and their subaccounts. Set them on the parent account with b2bking/set-customer-prices (subaccounts only have their own prices when parent account equivalence is disabled).',
						),
						'When to use dynamic rules'   => array(
							'One percentage or fixed discount for a whole category or catalog for a group (one discount rule instead of thousands of group prices), cart discounts, free shipping, order minimums/maximums, hidden prices and tax exemption.',
							'Discount rules apply on top of group and tiered prices. Do not combine a discount rule with group prices for the same products and group unless both discounts are intended.',
						),
						'Large catalogs'              => array(
							'set-group-prices and set-customer-prices accept 100 items per call. For thousands of products suggest the CSV price import/export in wp-admin (B2BKing > Tools) or the WooCommerce product importer.',
							'Multi-currency: B2BKing integrates best with the FOX (WOOCS) currency switcher.',
						),
					),
					'docs'     => array(
						'Set different prices for different users or groups' => 'how-to-set-different-prices-for-different-users-groups',
						'Tiered pricing and tiered pricing table'            => 'b2bking-tiered-pricing-setup-auto-generated-tiered-pricing-table',
						'Customer price lists'                               => 'customer-price-lists',
						'Bulk import / export product prices'                => 'how-to-bulk-import-export-product-prices',
						'Multi-currency support'                             => 'multi-currency-support',
					),
				);

			case 'visibility':
				return array(
					'title'    => 'Product visibility',
					'summary'  => 'By default all products are visible to everyone (all_products_visible true). Enable visibility control only when some products must be hidden from some audiences.',
					'sections' => array(
						'How it works'      => array(
							'Each product category has a visible/hidden flag per audience: guests, B2C customers and each B2B group (specific usernames can be added in wp-admin).',
							'Products inherit category visibility: a product is visible when at least one of its categories, or a parent category, is visible to the audience. With hidden_has_priority, it is hidden when any of them is hidden.',
							'A product with a manual override ignores its categories. Prefer categories; overrides are harder to maintain.',
							'Hidden products disappear from shop, search and category pages and cannot be bought.',
						),
						'Enabling it safely' => array(
							'Setting all_products_visible=false marks every existing category visible for all audiences, so nothing disappears until categories are hidden explicitly.',
							'New groups created with b2bking/create-group get access to all categories; otherwise they would see no products. setup_checks reports audiences that cannot see any category.',
						),
						'Alternatives'      => array(
							'To hide prices or the shop only from guests, use guest_access_restriction instead.',
							'To show page content to specific audiences use [b2bking_content show_to="b2b,b2c,loggedout,GROUP_ID"]...[/b2bking_content]. Body classes b2bking_b2b_user, b2bking_b2b_group_GROUPID, b2bking_b2c_user and b2bking_logged_out allow audience-specific CSS.',
						),
					),
					'docs'     => array(
						'How to set up product or category visibility' => 'faq-product-visibility-is-not-working-how-to-set-up-product-visibility',
						'Hidden Has Priority'                           => 'advanced-visibility-settings-explained',
						'Content restriction shortcode'                 => 'shortcode-to-restrict-content-to-b2b-b2c-user-groups-specific-users',
						'Page visibility by group'                      => 'page-visibility-by-group',
					),
				);

			case 'dynamic_rules':
				return array(
					'title'    => 'Dynamic rules',
					'summary'  => 'Dynamic rules apply discounts, prices, shipping, order limits and tax handling to audiences and product scopes. They are evaluated on every page and cart, so use them only for what static pricing cannot do and prefer a few broad rules.',
					'sections' => array(
						'Types available through create-pricing-rule' => array(
							'discount_percentage / discount_amount: discount for the target on all products, products or categories. show_as_sale_price=true shows the discounted price on product pages; otherwise the discount appears as a cart discount line.',
							'raise_price: increases prices by a percentage for the target.',
							'fixed_price: sets a fixed unit price for products or categories.',
							'hidden_price: hides prices and purchasing for the target and scope.',
							'free_shipping: unlocks an existing WooCommerce Free Shipping method. The shipping zone must contain a Free Shipping method; set its minimum amount very high so only the rule unlocks it.',
							'minimum_order / maximum_order: order value (calculation "value") or item quantity ("quantity") limits.',
							'tax_exemption: removes VAT for the target (topic "tax_and_vat").',
						),
						'Targets and scopes' => array(
							'target: all_b2b, group (group_id), groups (group_ids), b2c, guests or all_logged_in.',
							'scope: all_products, product or category (object_id), products or categories (object_ids).',
							'When several discount rules match, the largest discount normally wins. Rule priorities and conditions (cart total or quantity) are configured in wp-admin.',
						),
						'Managing rules' => array(
							'List rules (b2bking/list-pricing-rules) before creating new ones and avoid overlapping rules for the same target and scope.',
							'Disable or trash rules with b2bking/set-rule-status. Rules created here are regular B2BKing rules and can be edited in wp-admin (B2BKing > Dynamic Rules).',
							'Other rule types are configured in wp-admin: Buy X Get 1 Free, required multiple (quantity step), tiered price rules, payment method discount/surcharge and min/max order, product payment/shipping restrictions, quotes on specific products, replace cart with quote system, add tax/fee, zero tax product, set currency, information table, rename payment method and non-purchasable.',
						),
					),
					'docs'     => array(
						'Dynamic rules'                         => 'dynamic-rules-discount-free-shipping-fixed-price-hidden-price-minimum-order-maximum-order-tax-exemption-required-multiple-add-tax-fee',
						'Show discounts as sale price'          => 'improved-discounts-show-discounts-as-sale-price',
						'Free shipping for bulk orders'         => 'how-to-set-up-free-shipping-for-bulk-orders-dynamic-rules',
						'Different minimum order thresholds'    => 'how-to-set-different-minimum-order-thresholds-for-different-users-in-woocommerce',
						'Raise prices for a group'              => 'raise-increase-prices-for-a-group',
					),
				);

			case 'tax_and_vat':
				return array(
					'title'    => 'Tax and VAT',
					'summary'  => 'The usual B2B setup shows consumers prices including VAT and business customers prices excluding VAT, with a single tax exemption rule.',
					'sections' => array(
						'Prices excluding VAT for business customers' => array(
							'Prerequisites: WooCommerce taxes enabled with tax rates for the customers\' countries, and WooCommerce "Display prices in the shop" and "during cart and checkout" set to including tax so B2C customers see gross prices.',
							'Create one rule with b2bking/create-pricing-rule: type "tax_exemption", target "all_b2b" (or specific groups), countries = the countries you sell to (omitted = all countries), require_validated_vat true only if just VIES-validated EU businesses qualify.',
							'tax_payment: "exempt" = no VAT charged; "charge_in_cart" = prices shown excluding VAT but VAT added in the cart; "withholding_display" = VAT shown for information only.',
							'Use tax_exemption for customer-based exemption. The wp-admin "Zero Tax Product" rule is only for specific products that carry no tax.',
							'vat_suffix_from_tax_rules switches the price suffix to "ex. VAT" or "inc. VAT" automatically.',
						),
						'VAT numbers' => array(
							'Collect VAT numbers with one billing_vat registration field (topic "registration"). With VIES validation, validated customers get the VAT status used by require_validated_vat.',
							'validate_vat_button_checkout lets customers validate a VAT number at checkout.',
							'The [b2bking_tax_toggle] shortcode lets customers switch between prices including and excluding tax.',
						),
					),
					'docs'     => array(
						'Display prices excluding tax for B2B users' => 'how-to-display-prices-excluding-tax-for-b2b-users-and-including-tax-for-b2c-users',
						'VAT and VIES validation'                    => 'vat-and-vies-validation',
						'Different tax rates for B2B and B2C'        => 'set-up-different-tax-rates-for-b2b-and-b2c-in-woocommerce',
						'Tax toggle'                                 => 'tax-toggle-switch-between-prices-including-and-excluding-tax',
						'Price suffix for B2B / VAT-exempt users'    => 'how-to-control-price-suffix-for-b2b-users',
					),
				);

			case 'payment_and_shipping':
				return array(
					'title'    => 'Payment and shipping methods',
					'summary'  => 'Every WooCommerce payment gateway and shipping method instance can be allowed or blocked separately for each B2B group, for B2C customers and for guests. Everything is allowed until restricted.',
					'sections' => array(
						'Per-audience methods' => array(
							'Read IDs and current access with b2bking/get-payment-shipping-methods, then change them with b2bking/set-payment-shipping-methods.',
							'Typical: bank transfer, invoice or purchase order only for approved wholesale groups; no cash on delivery for B2B; a special shipping rate for one group.',
							'B2BKing adds the "Invoice" (b2bking-invoice-gateway) and "Purchase Order" (B2BKing_Purchase_Order_Gateway) gateways; they must also be enabled in WooCommerce > Settings > Payments. Company credit comes from the Company Credit add-on.',
							'A method must be enabled in WooCommerce and cover the customer\'s shipping zone. "No available payment or shipping methods" usually means every method is blocked for that audience or not enabled in WooCommerce.',
							'Payment and shipping method restriction dynamic rules only block methods for specific products; use the audience settings for customer-based restrictions.',
							'Methods of the "Locations not covered by your other zones" zone cannot be restricted per audience.',
						),
					),
					'docs'     => array(
						'Enable or disable payment and shipping methods by group' => 'how-to-enable-disable-payment-and-shipping-methods-based-on-users-or-groups',
						'"No available payment or shipping methods"'              => 'faq-how-to-fix-no-available-payment-or-shipping-methods-issue',
						'Invoice payment gateway'                                 => 'invoice-payment-gateway',
						'Purchase order gateway'                                  => 'purchase-order-gateway',
						'Payment method discounts and surcharges'                 => 'payment-method-discounts-and-surcharges',
					),
				);

			case 'quotes_and_offers':
				return array(
					'title'    => 'Quotes and offers',
					'summary'  => 'Customers can request quotes from the cart; merchants answer in conversations and can send offers with custom prices.',
					'sections' => array(
						'Quotes' => array(
							'Requires the conversations feature. quote_button_cart decides who sees "Request a custom quote" in the cart: disabled, enableb2b, enableb2c (B2C customers and guests) or enableall.',
							'guest_access_restriction "replace_prices_quote" makes the store quote-only for guests. Quote-only for groups or specific products uses the "Replace cart with quote system" and "Quotes on specific products" rules in wp-admin; hide_prices_quote_only hides prices in quote-only mode.',
							'A cart cannot mix quote-only products and directly purchasable products.',
							'[b2bking_quote_form] shows a standalone quote form. Extra quote fields are configured in wp-admin (B2BKing > Quote Fields).',
						),
						'Offers' => array(
							'Offers (setting "offers") are product bundles with custom prices for groups or users. They are created in wp-admin (B2BKing > Offers) and shown in My Account or with [b2bking_offers id=OFFER_ID].',
						),
					),
					'docs'     => array(
						'How "Request a Quote" works'   => 'registered-user-access-restriction-replace-prices-with-request-a-quote',
						'Request a custom quote button' => 'request-a-custom-quote-button-in-cart-explained',
						'Replace cart with quote system' => 'new-dynamic-rule-replace-cart-with-quote-system',
						'Quotes on specific products'   => 'quotes-on-specific-products',
						'Offers'                        => 'offers-2',
					),
				);

			case 'account_features':
				return array(
					'title'    => 'Account features and shortcodes',
					'summary'  => 'B2B customers get extra My Account pages. In "hybrid" mode they appear for B2B users only; in "b2b" mode for every logged-in user.',
					'sections' => array(
						'Features'   => array(
							'Toggle with b2bking/update-store-configuration: bulk_order_form, purchase_lists (saved lists for re-ordering), conversations (messages and quotes), offers, subaccounts (company sub-users with permissions and optional order approval).',
							'If these My Account pages return 404, re-save Settings > Permalinks; plain permalinks are not supported.',
						),
						'Shortcodes' => array(
							'[b2bking_bulkorder] wholesale order form; attributes: theme="cream|indigo|classic", category="CATEGORY_ID", sku="yes", exclude="PRODUCT_IDS", product_list="PRODUCT_IDS".',
							'[b2bking_purchaselists], [b2bking_csvorder] (order by CSV upload), [b2bking_variations_table product_id="ID"].',
							'[b2bking_tiered_pricing_table id="PRODUCT_ID"] and [b2bking_product_information_table id="PRODUCT_ID"].',
							'[b2bking_b2b_registration], [b2bking_b2b_registration_only registration_role_id="ID"], [b2bking_quote_form], [b2bking_offers id="ID"], [b2bking_tax_toggle].',
							'[b2bking_content show_to="b2b,b2c,loggedout,GROUP_ID,username"]content[/b2bking_content] shows content only to those audiences.',
						),
					),
					'docs'     => array(
						'B2BKing shortcodes'              => 'b2bking-shortcodes',
						'Wholesale bulk order form'       => 'wholesale-bulk-order-form',
						'Purchase lists'                  => 'purchase-lists-wish-lists-requisition-lists',
						'Subaccounts'                     => 'multiple-buyers-per-account-subaccounts',
						'404 errors on My Account pages'  => 'faq-how-to-fix-404-error-when-viewing-my-account-pages',
					),
				);

			case 'troubleshooting':
				return array(
					'title'    => 'Troubleshooting',
					'summary'  => 'Most B2B store problems come from caching, testing with the wrong account, or a missing WooCommerce prerequisite. Run get-store-configuration and read setup_checks first.',
					'sections' => array(
						'Symptoms and fixes' => array(
							'Changes do not show: purge page cache and CDN (B2BKing caches are cleared automatically), then test logged in as the right customer type. Administrators are normally B2C.',
							'Registration form missing or without business fields: enable WooCommerce account creation on My Account; check registration_enabled, that the role is enabled and the fields are enabled for that role. VAT field: topic "registration".',
							'404 on B2BKing My Account pages: re-save Settings > Permalinks.',
							'A group sees no or too few products: visibility control is on and the group\'s categories are hidden (b2bking/get-visibility).',
							'Wrong price for a customer: customer price list > group price > WooCommerce price; check the customer\'s group and B2B status (b2bking/get-customer-configuration), matching dynamic rules, and other pricing or currency plugins.',
							'No payment or shipping methods: topic "payment_and_shipping".',
							'Tax exemption not applied: WooCommerce tax rates must exist for the customer\'s country and the country must be in the rule.',
							'Approval or quote emails not arriving: usually site email delivery; recommend an SMTP plugin and an email log.',
							'Slow store: many dynamic rules or visibility cache disabled; replace rules with group prices where possible.',
						),
					),
					'docs'     => array(
						'How to troubleshoot and report issues'         => 'how-to-troubleshoot-fix-and-report-issues-how-to-get-help',
						'Wrong prices or incorrect price display'       => 'wrong-prices-or-incorrect-price-or-subtotal-display',
						'Users see wrong content or prices'             => 'users-see-wrong-content-b2c-users-see-b2b-content-or-prices',
						'Emails not being sent'                         => 'issue-emails-not-being-sent-not-receiving-email-notifications',
						'Speed and performance optimization'            => 'speed-performance-issues-optimization-guide',
					),
				);

			case 'limitations':
				return array(
					'title'    => 'What these abilities do not cover',
					'summary'  => 'Some features are only configured in wp-admin under B2BKing. Tell the merchant where to find them instead of attempting workarounds such as editing database values directly.',
					'sections' => array(
						'Configure in wp-admin' => array(
							'Offers, conversations, quote fields, group rules (automatic group changes), emails and texts, captcha / Cloudflare Turnstile, license activation and white label.',
							'Product min/max/step quantities, product information tables, user-specific visibility lists and page visibility.',
							'Rule conditions, rule priorities and the rule types listed in topic "dynamic_rules".',
							'Mapping registration fields to custom user meta keys, CSV import/export, deleting groups, roles or fields, and rejecting or deleting users.',
							'Settings not exposed by update-store-configuration, such as "Enter % instead of prices", performance components, account endpoints and colors.',
						),
						'For developers' => array(
							'Filters: b2bking_mcp_enabled (all abilities), b2bking_mcp_write_enabled (all write abilities) and b2bking_mcp_ability_enabled (one ability, receives the ability name).',
							'Do not invent B2BKing hooks or functions; only use those in the developer documentation.',
						),
					),
					'docs'     => array(
						'Developer documentation' => 'developer-documentation-hooks-functions-custom-code',
						'Code snippets library'   => 'code-snippets-library-list',
					),
				);

			case 'overview':
			default:
				return array(
					'title'           => 'How B2BKing works',
					'summary'         => 'B2BKing adds B2B and wholesale features to WooCommerce. Every visitor belongs to one audience: guests (logged out), B2C customers (logged in but not B2B, the default for every account) or exactly one B2B customer group. The audience decides prices, product visibility, payment and shipping methods, tax handling and which dynamic rules apply. Registration roles are the options customers pick when signing up; groups are internal and never shown to customers.',
					'sections'        => array(
						'Core concepts'                     => array(
							'Shop mode: "hybrid" sells to businesses and consumers; B2C customers see a normal WooCommerce store and B2B account features (bulk order form, purchase lists, quotes and conversations, offers, subaccounts) are shown to B2B users only. "b2b" is a wholesale-only shop where every logged-in user gets the account features. In both modes prices and visibility follow the audience.',
							'Customer groups: internal segments such as "Wholesale" or "Distributor". Assigning a customer to a group makes them B2B; each customer has one group. Fresh installs contain a group named "B2B Users".',
							'B2C customers and guests are not groups. They have their own settings (payment/shipping methods, visibility, B2C tiered prices) and pay the WooCommerce prices.',
							'Registration roles: public signup options such as "Individual Customer" and "Business". A role approves automatically (optionally placing the user into a group) or requires manual approval, where the group is chosen when approving.',
							'Registration fields: extra fields such as company, VAT number, phone or documents, per role, optionally saved into WooCommerce billing fields and shown at checkout.',
							'Subaccounts: company accounts can create sub-users that share the company\'s group and prices.',
						),
						'How a customer\'s price is decided' => array(
							'1. Customer-specific price (customer price list).',
							'2. Group price of the customer\'s group (B2B customers only); a group sale price beats the group regular price.',
							'3. WooCommerce regular/sale price (always used for B2C customers and guests).',
							'Tiered prices replace the unit price at quantity breaks: customer tiers, otherwise group tiers, otherwise B2C tiers (also used by groups with neither group price nor group tiers for that product).',
							'Dynamic rule discounts are calculated on top of that price; fixed_price rules set it directly. Subaccounts use their parent account\'s prices.',
						),
						'Working principles for AI agents'  => array(
							'Start with b2bking/get-store-configuration and fix setup_checks warnings. List existing groups, roles, fields and rules before creating new ones to avoid duplicates.',
							'Prefer static pricing: group prices, tiered prices and customer price lists. Use dynamic rules only for what static prices cannot do (catalog- or category-wide percentage discounts, cart discounts, free shipping, order minimums/maximums, hidden prices, tax exemption).',
							'Confirm with the merchant before changes that affect every visitor (shop mode, guest access restriction, visibility control, approval for all users, tax exemption) and before approving customers, who receive an email.',
							'B2BKing caches are cleared automatically after every change made through these abilities. Page caches and CDNs are not: ask the merchant to purge them and to test as a real customer of each group.',
							'Features outside these abilities are configured in wp-admin (topic "limitations"). Never guess B2BKing hooks, options or meta keys.',
						),
					),
					'ability_map'     => array(
						'Understand the store' => array( 'b2bking/get-store-configuration', 'b2bking/get-registration-setup', 'b2bking/list-groups' ),
						'Settings'             => array( 'b2bking/update-store-configuration' ),
						'Groups'               => array( 'b2bking/create-group', 'b2bking/update-group' ),
						'Customers'            => array( 'b2bking/list-customers', 'b2bking/get-customer-configuration', 'b2bking/assign-customer-group', 'b2bking/approve-customer' ),
						'Registration'         => array( 'b2bking/create-registration-role', 'b2bking/update-registration-role', 'b2bking/create-registration-field', 'b2bking/update-registration-field' ),
						'Pricing'              => array( 'b2bking/get-product-pricing', 'b2bking/set-group-prices', 'b2bking/list-customer-prices', 'b2bking/set-customer-prices' ),
						'Visibility'           => array( 'b2bking/get-visibility', 'b2bking/set-visibility' ),
						'Payment and shipping' => array( 'b2bking/get-payment-shipping-methods', 'b2bking/set-payment-shipping-methods' ),
						'Dynamic rules'        => array( 'b2bking/list-pricing-rules', 'b2bking/create-pricing-rule', 'b2bking/set-rule-status' ),
					),
					'docs'            => array(
						'B2BKing Initial Setup: Step-by-Step Guide' => 'set-up-woocommerce-wholesale-store-step-by-step-guide',
						'Customer Groups'                           => 'customer-groups',
						'Registration roles vs groups'              => 'difference-between-registration-roles-and-groups',
						'Full features list'                        => 'full-features-list',
					),
				);
		}
	}

	/*
	 * Store configuration
	 */

	/**
	 * Settings that this integration can read and change, keyed by input name.
	 */
	private static function codematrix_b2b_mcp_settings_map() {
		return array(
			'guest_access_restriction'       => array( 'option' => 'b2bking_guest_access_restriction_setting', 'type' => 'enum', 'default' => 'hide_prices', 'values' => array( 'none', 'hide_prices', 'hide_website', 'hide_website_completely', 'replace_prices_quote' ), 'description' => __( 'Restriction for logged-out visitors: none, hide prices, hide the shop and products, force login for the website, or replace prices with quote requests.', 'b2bking' ) ),
			'all_products_visible'           => array( 'option' => 'b2bking_all_products_visible_all_users_setting', 'type' => 'bool', 'default' => 1, 'description' => __( 'When false, product visibility is controlled by B2BKing product, category, group, and user assignments; it does not hide every product automatically.', 'b2bking' ) ),
			'registration_enabled'           => array( 'option' => 'b2bking_disable_registration_setting', 'type' => 'bool', 'default' => 0, 'inverted' => true, 'description' => __( 'Enables B2BKing registration options and custom fields. This does not enable WooCommerce account creation itself.', 'b2bking' ) ),
			'require_approval_for_all_users' => array( 'option' => 'b2bking_approval_required_all_users_setting', 'type' => 'bool', 'default' => 0, 'description' => __( 'Requires manual approval for all registrations, including B2C users. Per-role approval is configured through B2BKing registration roles.', 'b2bking' ) ),
			'registration_roles_dropdown'    => array( 'option' => 'b2bking_registration_roles_dropdown_setting', 'type' => 'bool', 'default' => 1, 'description' => __( 'Shows the B2BKing registration role dropdown and custom fields on WooCommerce registration pages.', 'b2bking' ) ),
			'registration_at_checkout'       => array( 'option' => 'b2bking_registration_at_checkout_setting', 'type' => 'bool', 'default' => 0, 'description' => __( 'Shows the registration role dropdown and fields when customers create an account at checkout.', 'b2bking' ) ),
			'existing_customers_can_apply'   => array( 'option' => 'b2bking_registration_loggedin_setting', 'type' => 'bool', 'default' => 0, 'description' => __( 'Lets logged-in B2C customers apply for a B2B account from My Account.', 'b2bking' ) ),
			'validate_vat_button_checkout'   => array( 'option' => 'b2bking_validate_vat_button_checkout_setting', 'type' => 'bool', 'default' => 0, 'description' => __( 'Shows a "Validate VAT" button at checkout that applies VIES-validated VAT exemptions.', 'b2bking' ) ),
			'conversations'                  => array( 'option' => 'b2bking_enable_conversations_setting', 'type' => 'bool', 'default' => 1, 'description' => __( 'Enables B2BKing conversations and quote request workflows.', 'b2bking' ) ),
			'offers'                         => array( 'option' => 'b2bking_enable_offers_setting', 'type' => 'bool', 'default' => 1, 'description' => __( 'Enables targeted B2BKing product offers with custom pricing.', 'b2bking' ) ),
			'purchase_lists'                 => array( 'option' => 'b2bking_enable_purchase_lists_setting', 'type' => 'bool', 'default' => 1, 'description' => __( 'Enables saved purchase lists for repeat ordering.', 'b2bking' ) ),
			'bulk_order_form'                => array( 'option' => 'b2bking_enable_bulk_order_form_setting', 'type' => 'bool', 'default' => 1, 'description' => __( 'Enables the B2BKing bulk order form.', 'b2bking' ) ),
			'subaccounts'                    => array( 'option' => 'b2bking_enable_subaccounts_setting', 'type' => 'bool', 'default' => 1, 'description' => __( 'Enables company subaccounts and their permissions.', 'b2bking' ) ),
			'quote_button_cart'              => array( 'option' => 'b2bking_quote_button_cart_setting', 'type' => 'enum', 'default' => 'enableb2b', 'values' => array( 'disabled', 'enableb2b', 'enableb2c', 'enableall' ), 'description' => __( 'Who sees the "Request a custom quote" button in the cart: disabled, enableb2b (B2B customers), enableb2c (B2C customers and guests) or enableall. Requires conversations.', 'b2bking' ) ),
			'hide_prices_quote_only'         => array( 'option' => 'b2bking_hide_prices_quote_only_setting', 'type' => 'bool', 'default' => 1, 'description' => __( 'Hides prices when customers can only request quotes.', 'b2bking' ) ),
			'show_retail_price_to_b2b'       => array( 'option' => 'b2bking_show_b2c_price_setting', 'type' => 'bool', 'default' => 0, 'description' => __( 'Shows B2B customers both the retail (B2C) price and their own price.', 'b2bking' ) ),
			'tiered_price_range'             => array( 'option' => 'b2bking_show_tieredp_product_page_setting', 'type' => 'bool', 'default' => 0, 'description' => __( 'Replaces the product price with a min-max price range when tiered prices exist.', 'b2bking' ) ),
			'tiered_table_discount_column'   => array( 'option' => 'b2bking_show_discount_in_table_setting', 'type' => 'bool', 'default' => 0, 'description' => __( 'Adds a discount percentage column to the tiered pricing table.', 'b2bking' ) ),
			'hidden_has_priority'            => array( 'option' => 'b2bking_hidden_has_priority_setting', 'type' => 'bool', 'default' => 0, 'description' => __( 'Product visibility: hide a product when any of its categories is hidden (default: show it when any of its categories is visible).', 'b2bking' ) ),
			'vat_suffix_from_tax_rules'      => array( 'option' => 'b2bking_modify_suffix_vat_setting', 'type' => 'bool', 'default' => 0, 'description' => __( 'Changes price suffixes to "ex. VAT" or "inc. VAT" automatically based on tax exemption rules.', 'b2bking' ) ),
		);
	}

	private static function codematrix_b2b_mcp_settings_schema() {
		$properties = array(
			'mode' => array( 'type' => 'string', 'enum' => array( 'b2b', 'hybrid' ), 'description' => __( 'B2B-only or hybrid B2B/B2C mode. hybrid: B2C customers see a normal store and B2B account features are shown to B2B customers only; b2b: every logged-in user gets B2B account features.', 'b2bking' ) ),
		);

		foreach ( self::codematrix_b2b_mcp_settings_map() as $key => $setting ) {
			$properties[ $key ] = array(
				'type'        => 'enum' === $setting['type'] ? 'string' : 'boolean',
				'description' => $setting['description'],
			);
			if ( 'enum' === $setting['type'] ) {
				$properties[ $key ]['enum'] = $setting['values'];
			}
		}

		return array(
			'type'                 => 'object',
			'properties'           => $properties,
			'additionalProperties' => false,
			'minProperties'        => 1,
		);
	}

	private static function codematrix_b2b_mcp_settings_values() {
		$values = array();

		foreach ( self::codematrix_b2b_mcp_settings_map() as $key => $setting ) {
			$value = get_option( $setting['option'], $setting['default'] );
			if ( 'enum' === $setting['type'] ) {
				$values[ $key ] = (string) $value;
				continue;
			}

			$value          = (bool) intval( $value );
			$values[ $key ] = empty( $setting['inverted'] ) ? $value : ! $value;
		}

		return $values;
	}

	public static function codematrix_b2b_mcp_get_store_configuration( $input = array() ) {
		self::codematrix_b2b_mcp_ensure_post_types();

		$groups   = wp_count_posts( 'b2bking_group' );
		$rules    = wp_count_posts( 'b2bking_rule' );
		$roles    = wp_count_posts( 'b2bking_custom_role' );
		$fields   = wp_count_posts( 'b2bking_custom_field' );
		$users    = new WP_User_Query(
			array(
				'fields'      => 'ID',
				'number'      => 1,
				'count_total' => true,
				'meta_key'    => 'b2bking_b2buser',
				'meta_value'  => 'yes',
			)
		);
		$pending  = new WP_User_Query(
			array(
				'fields'      => 'ID',
				'number'      => 1,
				'count_total' => true,
				'meta_key'    => 'b2bking_account_approved',
				'meta_value'  => 'no',
			)
		);
		$settings = self::codematrix_b2b_mcp_settings_values();
		$pending  = intval( $pending->get_total() );

		$group_list = array();
		foreach ( array_slice( self::codematrix_b2b_mcp_group_names(), 0, 50, true ) as $group_id => $group_name ) {
			$group_list[] = array( 'id' => $group_id, 'name' => $group_name );
		}

		return array(
			'plugin_version'     => defined( 'B2BKING_VERSION' ) ? B2BKING_VERSION : '',
			'core_plugin_active' => true, // Legacy compatibility: Core features are integrated into this plugin.
			'core_integrated'    => true,
			'mode'               => get_option( 'b2bking_plugin_status_setting', 'b2b' ),
			'settings'           => $settings,
			'read_only_settings' => array(
				'tier_values_are_percentages' => (bool) intval( get_option( 'b2bking_enter_percentage_tiered_setting', 0 ) ),
				'product_visibility_cache'    => (bool) intval( get_option( 'b2bking_product_visibility_cache_setting', 1 ) ),
				'shipping_control_by_zone'    => (bool) apply_filters( 'b2bking_use_zone_shipping_control', true ),
				'uses_wp_roles_for_groups'    => (bool) apply_filters( 'b2bking_use_wp_roles', false ),
			),
			'woocommerce'        => self::codematrix_b2b_mcp_woocommerce_info(),
			'counts'             => array(
				'groups'                  => isset( $groups->publish ) ? intval( $groups->publish ) : 0,
				'pricing_rules'           => isset( $rules->publish ) ? intval( $rules->publish ) : 0,
				'disabled_pricing_rules'  => isset( $rules->draft ) ? intval( $rules->draft ) : 0,
				'registration_roles'      => isset( $roles->publish ) ? intval( $roles->publish ) : 0,
				'registration_fields'     => isset( $fields->publish ) ? intval( $fields->publish ) : 0,
				'b2b_customers'           => intval( $users->get_total() ),
				'pending_approvals'       => $pending,
			),
			'groups'             => $group_list,
			'setup_checks'       => self::codematrix_b2b_mcp_setup_checks( $settings, $pending ),
			'next_steps'         => __( 'Read b2bking/get-guide (topic "overview" or "setup_workflow") if you have not yet; use b2bking/get-registration-setup for registration details.', 'b2bking' ),
		);
	}

	public static function codematrix_b2b_mcp_update_store_configuration( $input ) {
		$input   = is_array( $input ) ? $input : array();
		$before  = self::codematrix_b2b_mcp_settings_values();
		$changed = array();
		$errors  = array();

		// Validate the complete request before changing any setting.
		if ( array_key_exists( 'mode', $input ) && ! in_array( $input['mode'], array( 'b2b', 'hybrid' ), true ) ) {
			$errors[] = __( 'mode must be "b2b" or "hybrid".', 'b2bking' );
		}
		foreach ( self::codematrix_b2b_mcp_settings_map() as $field => $setting ) {
			if ( ! array_key_exists( $field, $input ) || null === $input[ $field ] ) {
				continue;
			}
			if ( 'enum' === $setting['type'] && ! in_array( (string) $input[ $field ], $setting['values'], true ) ) {
				$errors[] = sprintf( __( 'Invalid value for %s.', 'b2bking' ), $field );
			}
		}
		if ( ! empty( $errors ) ) {
			return new WP_Error( 'b2bking_mcp_invalid_settings', implode( ' ', $errors ) . ' ' . __( 'Nothing was changed.', 'b2bking' ) );
		}

		if ( array_key_exists( 'mode', $input ) ) {
			$old = get_option( 'b2bking_plugin_status_setting', 'b2b' );
			update_option( 'b2bking_plugin_status_setting', $input['mode'] );
			$stored = get_option( 'b2bking_plugin_status_setting', 'b2b' );
			if ( $stored !== $input['mode'] ) {
				$errors[] = __( 'The B2BKing mode change could not be verified after saving.', 'b2bking' );
			} else {
				$changed['mode'] = array( 'previous' => $old, 'current' => $stored );
			}
		}

		foreach ( self::codematrix_b2b_mcp_settings_map() as $field => $setting ) {
			if ( ! array_key_exists( $field, $input ) || null === $input[ $field ] ) {
				continue;
			}

			if ( 'enum' === $setting['type'] ) {
				$value = (string) $input[ $field ];
				update_option( $setting['option'], $value );
				$stored = get_option( $setting['option'], '' );
				if ( (string) $stored !== $value ) {
					$errors[] = sprintf( __( 'The %s setting could not be verified after saving.', 'b2bking' ), $field );
					continue;
				}
			} else {
				$value  = rest_sanitize_boolean( $input[ $field ] );
				$stored = empty( $setting['inverted'] ) ? $value : ! $value;
				update_option( $setting['option'], $stored ? 1 : 0 );
				$actual = intval( get_option( $setting['option'], 0 ) );
				if ( $actual !== ( $stored ? 1 : 0 ) ) {
					$errors[] = sprintf( __( 'The %s setting could not be verified after saving.', 'b2bking' ), $field );
					continue;
				}

				if ( 'all_products_visible' === $field && $before[ $field ] !== $value ) {
					require_once B2BKING_DIR . 'admin/class-b2bking-settings.php';
					$visibility_errors = ( new B2bking_Settings() )->codematrix_b2b_check_visibility_setting_change( $before[ $field ], $value, $setting['option'] );
					if ( ! empty( $visibility_errors ) ) {
						$errors = array_merge( $errors, $visibility_errors );
					}
				}
			}

			$changed[ $field ] = array(
				'previous' => $before[ $field ],
				'current'  => $value,
			);
		}

		b2bking()->clear_caches_transients();
		$configuration = self::codematrix_b2b_mcp_get_store_configuration();

		if ( ! empty( $errors ) ) {
			return new WP_Error( 'b2bking_mcp_persistence_failed', __( 'Some store settings could not be verified. Review partial_changes and configuration before retrying.', 'b2bking' ), array( 'partial_changes' => $changed, 'configuration' => $configuration, 'errors' => $errors ) );
		}

		return array( 'changed' => $changed, 'configuration' => $configuration );
	}

	private static function codematrix_b2b_mcp_woocommerce_info() {
		return array(
			'version'                                 => defined( 'WC_VERSION' ) ? WC_VERSION : '',
			'account_creation_on_my_account_page'     => 'yes' === get_option( 'woocommerce_enable_myaccount_registration', 'no' ),
			'account_creation_at_checkout'            => 'yes' === get_option( 'woocommerce_enable_signup_and_login_from_checkout', 'no' ),
			'taxes_enabled'                           => function_exists( 'wc_tax_enabled' ) && wc_tax_enabled(),
			'prices_entered_with_tax'                 => function_exists( 'wc_prices_include_tax' ) && wc_prices_include_tax(),
			'tax_display_shop'                        => get_option( 'woocommerce_tax_display_shop', 'excl' ),
			'tax_display_cart'                        => get_option( 'woocommerce_tax_display_cart', 'excl' ),
			'currency'                                => get_option( 'woocommerce_currency', '' ),
			'permalinks'                              => '' === get_option( 'permalink_structure' ) ? 'plain' : 'pretty',
			'my_account_url'                          => function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'myaccount' ) : '',
		);
	}

	/**
	 * Detects common misconfigurations. Each check is cheap and read-only.
	 */
	private static function codematrix_b2b_mcp_setup_checks( $settings, $pending ) {
		$checks = array();
		$groups = self::codematrix_b2b_mcp_group_names();
		$mode   = get_option( 'b2bking_plugin_status_setting', 'b2b' );

		if ( 'disabled' === $mode ) {
			$checks[] = self::codematrix_b2b_mcp_check( 'warning', 'plugin_disabled', __( 'B2BKing is disabled (plugin status). Set mode to "hybrid" or "b2b" with update-store-configuration after confirming with the merchant.', 'b2bking' ) );
		}
		if ( empty( $groups ) ) {
			$checks[] = self::codematrix_b2b_mcp_check( 'warning', 'no_groups', __( 'There are no customer groups, so no customer can be B2B. Create one with create-group.', 'b2bking' ) );
		}
		if ( $settings['registration_enabled'] && 'yes' !== get_option( 'woocommerce_enable_myaccount_registration', 'no' ) ) {
			$checks[] = self::codematrix_b2b_mcp_check( 'warning', 'woocommerce_registration_disabled', __( 'WooCommerce account creation on the My account page is disabled, so the My Account page and the [b2bking_b2b_registration] shortcode show no registration form ([b2bking_b2b_registration_only] still works). To register through My Account, the merchant must enable WooCommerce > Settings > Accounts & Privacy > "Allow customers to create an account on the My account page".', 'b2bking' ) );
		}
		if ( '' === get_option( 'permalink_structure' ) ) {
			$checks[] = self::codematrix_b2b_mcp_check( 'warning', 'plain_permalinks', __( 'Plain permalinks are active, so B2BKing My Account pages (bulk order form, purchase lists, conversations, offers, subaccounts) can return 404. Choose another structure in Settings > Permalinks.', 'b2bking' ) );
		}

		// Registration roles.
		$selectable = array();
		foreach ( self::codematrix_b2b_mcp_role_posts() as $role ) {
			$enabled = 1 === intval( get_post_meta( $role->ID, 'b2bking_custom_role_status', true ) );
			if ( $enabled && 1 !== intval( get_post_meta( $role->ID, 'b2bking_non_selectable', true ) ) ) {
				$selectable[] = intval( $role->ID );
			}
			$group_id = self::codematrix_b2b_mcp_role_group_id( $role->ID );
			if ( $enabled && $group_id > 0 && ! isset( $groups[ $group_id ] ) ) {
				/* translators: 1: role name, 2: role ID */
				$checks[] = self::codematrix_b2b_mcp_check( 'warning', 'role_group_missing', sprintf( __( 'Registration role "%1$s" (ID %2$d) assigns a group that no longer exists. Fix it with update-registration-role.', 'b2bking' ), self::codematrix_b2b_mcp_title( $role ), $role->ID ) );
			}
		}
		if ( $settings['registration_enabled'] && $settings['registration_roles_dropdown'] && empty( $selectable ) ) {
			$checks[] = self::codematrix_b2b_mcp_check( 'warning', 'no_selectable_roles', __( 'The registration role dropdown is enabled but no selectable role is enabled.', 'b2bking' ) );
		}

		// Registration fields. The VAT field only appears after a country is chosen in the same form.
		$vat_fields    = 0;
		$vies_fields   = 0;
		$vat_in_form   = false;
		$vat_roles     = array();
		$country_roles = array();
		foreach ( self::codematrix_b2b_mcp_field_posts() as $field ) {
			if ( 1 !== intval( get_post_meta( $field->ID, 'b2bking_custom_field_status', true ) ) ) {
				continue;
			}
			$connection   = get_post_meta( $field->ID, 'b2bking_custom_field_billing_connection', true );
			$registration = 1 !== intval( get_post_meta( $field->ID, 'b2bking_custom_field_billing_exclusive', true ) );
			$roles        = self::codematrix_b2b_mcp_field_role_ids( $field->ID );
			if ( 'billing_vat' === $connection ) {
				$vat_fields++;
				if ( 1 === intval( get_post_meta( $field->ID, 'b2bking_custom_field_VAT_VIES_validation', true ) ) ) {
					$vies_fields++;
				}
				if ( $registration ) {
					$vat_in_form = true;
					$vat_roles   = array_merge( $vat_roles, 'all' === $roles ? $selectable : $roles );
				}
			} elseif ( $registration && in_array( $connection, array( 'billing_countrystate', 'billing_country' ), true ) ) {
				$country_roles = 'all' === $roles || 'all' === $country_roles ? 'all' : array_merge( $country_roles, $roles );
			}
		}
		if ( $vat_fields > 1 ) {
			$checks[] = self::codematrix_b2b_mcp_check( 'warning', 'multiple_vat_fields', __( 'More than one VAT field is enabled; B2BKing supports a single VAT field. Disable the extra ones with update-registration-field.', 'b2bking' ) );
		}
		$missing = 'all' === $country_roles ? array() : array_values( array_unique( array_diff( $vat_roles, $country_roles ) ) );
		if ( $vat_in_form && array() === $country_roles ) {
			$checks[] = self::codematrix_b2b_mcp_check( 'warning', 'vat_without_country_field', __( 'A VAT field is enabled but no enabled Country + State field exists. The VAT field only appears after a country is selected, so add a field with billing_connection "billing_countrystate" for the same roles.', 'b2bking' ) );
		} elseif ( ! empty( $missing ) ) {
			/* translators: %s: registration role IDs */
			$checks[] = self::codematrix_b2b_mcp_check( 'warning', 'vat_without_country_field', sprintf( __( 'The VAT field is shown for registration roles without a Country + State field (role IDs %s). The VAT field only appears after a country is selected, so add those roles to a field with billing_connection "billing_countrystate".', 'b2bking' ), implode( ', ', $missing ) ) );
		}
		if ( $vies_fields > 0 && ! class_exists( 'SoapClient' ) ) {
			$checks[] = self::codematrix_b2b_mcp_check( 'warning', 'vies_without_soap', __( 'VIES VAT validation is enabled but the PHP SOAP extension is missing on the server, so VAT numbers cannot be validated. Ask the host to enable PHP SOAP.', 'b2bking' ) );
		}

		// Visibility.
		if ( ! $settings['all_products_visible'] ) {
			if ( 1 === intval( get_option( 'b2bking_disable_visibility_setting', 0 ) ) ) {
				$checks[] = self::codematrix_b2b_mcp_check( 'warning', 'visibility_component_disabled', __( 'Visibility control is on but the visibility component is disabled in B2BKing > Settings > Other > Components, so it is not enforced.', 'b2bking' ) );
			}
			$counts = self::codematrix_b2b_mcp_visible_category_counts();
			if ( $counts['total'] > 0 ) {
				foreach ( $groups as $group_id => $group_name ) {
					if ( empty( $counts[ 'b2bking_group_' . $group_id ] ) ) {
						/* translators: 1: group name, 2: group ID */
						$checks[] = self::codematrix_b2b_mcp_check( 'warning', 'group_sees_no_categories', sprintf( __( 'Visibility control is on and group "%1$s" (ID %2$d) cannot see any product category, so its customers see no products. Use set-visibility.', 'b2bking' ), $group_name, $group_id ) );
					}
				}
				if ( empty( $counts['b2bking_group_b2c'] ) && 'b2b' !== $mode ) {
					$checks[] = self::codematrix_b2b_mcp_check( 'info', 'b2c_sees_no_categories', __( 'B2C customers cannot see any product category. This is only intended for B2B-only shops.', 'b2bking' ) );
				}
				if ( empty( $counts['b2bking_group_0'] ) ) {
					$checks[] = self::codematrix_b2b_mcp_check( 'info', 'guests_see_no_categories', __( 'Guests cannot see any product category. If the shop should be hidden from guests, guest_access_restriction is usually the simpler tool.', 'b2bking' ) );
				}
			}
			if ( 1 !== intval( get_option( 'b2bking_product_visibility_cache_setting', 1 ) ) ) {
				$checks[] = self::codematrix_b2b_mcp_check( 'info', 'visibility_cache_off', __( 'The product visibility cache is disabled, which slows down stores that use visibility control.', 'b2bking' ) );
			}
		}

		// Rules.
		$rule_types = self::codematrix_b2b_mcp_enabled_rule_type_counts();
		if ( ! empty( $rule_types['tax_exemption_user'] ) && ! ( function_exists( 'wc_tax_enabled' ) && wc_tax_enabled() ) ) {
			$checks[] = self::codematrix_b2b_mcp_check( 'warning', 'tax_rules_without_taxes', __( 'Tax exemption rules exist but WooCommerce taxes are disabled, so they have no effect.', 'b2bking' ) );
		}
		if ( ! empty( $rule_types['free_shipping'] ) && ! self::codematrix_b2b_mcp_has_free_shipping_method() ) {
			$checks[] = self::codematrix_b2b_mcp_check( 'warning', 'free_shipping_without_method', __( 'Free shipping rules exist but no shipping zone has an enabled Free Shipping method. Free shipping rules unlock that method, so add one to the zones (with a very high minimum amount).', 'b2bking' ) );
		}
		if ( array_sum( $rule_types ) > 50 ) {
			$checks[] = self::codematrix_b2b_mcp_check( 'info', 'many_dynamic_rules', __( 'More than 50 dynamic rules are enabled. Consider replacing per-product rules with group or tiered prices for better performance.', 'b2bking' ) );
		}
		if ( 1 === intval( get_option( 'b2bking_enter_percentage_tiered_setting', 0 ) ) ) {
			$checks[] = self::codematrix_b2b_mcp_check( 'info', 'percentage_tiers', __( 'Tiered price values on this store are percentage discounts, not prices.', 'b2bking' ) );
		}
		if ( $pending > 0 ) {
			/* translators: %d: number of users */
			$checks[] = self::codematrix_b2b_mcp_check( 'info', 'pending_approvals', sprintf( __( '%d users are pending approval or deactivated. Review them with list-customers (approval "pending").', 'b2bking' ), $pending ) );
		}

		if ( empty( $checks ) ) {
			$checks[] = self::codematrix_b2b_mcp_check( 'info', 'ok', __( 'No configuration problems detected.', 'b2bking' ) );
		}

		return $checks;
	}

	private static function codematrix_b2b_mcp_check( $severity, $code, $message ) {
		return array( 'severity' => $severity, 'code' => $code, 'message' => $message );
	}

	private static function codematrix_b2b_mcp_enabled_rule_type_counts() {
		global $wpdb;

		$rows   = $wpdb->get_results(
			$wpdb->prepare(
				"SELECT pm.meta_value AS rule_type, COUNT(*) AS total FROM {$wpdb->posts} p INNER JOIN {$wpdb->postmeta} pm ON pm.post_id = p.ID AND pm.meta_key = %s WHERE p.post_type = %s AND p.post_status = %s GROUP BY pm.meta_value",
				'b2bking_rule_what',
				'b2bking_rule',
				'publish'
			)
		);
		$counts = array();
		foreach ( (array) $rows as $row ) {
			$counts[ $row->rule_type ] = intval( $row->total );
		}

		return $counts;
	}

	private static function codematrix_b2b_mcp_has_free_shipping_method() {
		if ( ! class_exists( 'WC_Shipping_Zones' ) ) {
			return true;
		}

		$zones   = WC_Shipping_Zones::get_zones();
		$zones[] = array( 'shipping_methods' => ( new WC_Shipping_Zone( 0 ) )->get_shipping_methods() );
		foreach ( $zones as $zone ) {
			foreach ( $zone['shipping_methods'] as $method ) {
				if ( 'free_shipping' === $method->id && 'yes' === $method->enabled ) {
					return true;
				}
			}
		}

		return false;
	}

	/*
	 * Groups
	 */

	public static function codematrix_b2b_mcp_list_groups( $input = array() ) {
		self::codematrix_b2b_mcp_ensure_post_types();
		$input  = wp_parse_args( is_array( $input ) ? $input : array(), array( 'page' => 1, 'per_page' => 20 ) );
		$query  = new WP_Query(
			array(
				'post_type'      => 'b2bking_group',
				'post_status'    => 'publish',
				'posts_per_page' => intval( $input['per_page'] ),
				'paged'          => intval( $input['page'] ),
				'orderby'        => 'title',
				'order'          => 'ASC',
			)
		);
		$counts = self::codematrix_b2b_mcp_group_member_counts();
		$groups = array();

		foreach ( $query->posts as $group ) {
			$groups[] = self::codematrix_b2b_mcp_format_group( $group, $counts );
		}

		return array(
			'groups' => $groups,
			'total'  => intval( $query->found_posts ),
			'note'   => __( 'B2C customers and guests are audiences, not groups. member_count includes subaccounts.', 'b2bking' ),
		);
	}

	public static function codematrix_b2b_mcp_create_group( $input ) {
		self::codematrix_b2b_mcp_ensure_post_types();
		if ( ! self::codematrix_b2b_mcp_can_create_config_post() ) {
			return new WP_Error( 'b2bking_mcp_forbidden_group_create', __( 'You are not allowed to create B2BKing groups.', 'b2bking' ) );
		}
		$name = sanitize_text_field( $input['name'] );
		if ( '' === $name ) {
			return new WP_Error( 'b2bking_mcp_invalid_group_name', __( 'A non-empty group name is required.', 'b2bking' ) );
		}

		if ( self::codematrix_b2b_mcp_post_title_exists( 'b2bking_group', $name ) ) {
			return new WP_Error( 'b2bking_mcp_group_exists', __( 'A B2BKing group with this name already exists.', 'b2bking' ) );
		}

		$visibility_control = 1 !== intval( get_option( 'b2bking_all_products_visible_all_users_setting', 1 ) );
		$category_access    = isset( $input['category_visibility'] ) ? $input['category_visibility'] : 'all';
		if ( $visibility_control && 'all' === $category_access && ! self::codematrix_b2b_mcp_can_edit_visibility_terms() ) {
			return new WP_Error( 'b2bking_mcp_forbidden_categories', __( 'You are not allowed to grant this group access to product categories.', 'b2bking' ) );
		}

		$group_id = wp_insert_post(
			array(
				'post_type'   => 'b2bking_group',
				'post_status' => 'publish',
				'post_title'  => $name,
			),
			true
		);
		if ( is_wp_error( $group_id ) ) {
			return $group_id;
		}

		if ( isset( $input['credit_limit'] ) ) {
			$credit_limit = wc_format_decimal( $input['credit_limit'] );
			update_post_meta( $group_id, 'b2bking_group_credit_limit', $credit_limit );
			if ( (string) get_post_meta( $group_id, 'b2bking_group_credit_limit', true ) !== (string) $credit_limit ) {
				return new WP_Error( 'b2bking_mcp_group_persistence_failed', __( 'The group was created, but its credit limit could not be verified. Inspect the group before retrying.', 'b2bking' ), array( 'group_id' => intval( $group_id ), 'credit_limit' => get_post_meta( $group_id, 'b2bking_group_credit_limit', true ) ) );
			}
		}

		if ( apply_filters( 'b2bking_use_wp_roles', false ) && ! self::codematrix_b2b_mcp_rename_wp_role( 'b2bking_role_' . $group_id, $name ) ) {
			return new WP_Error(
				'b2bking_mcp_group_role_sync_failed',
				__( 'The group was created, but its WordPress role could not be verified. Inspect the group and role before retrying.', 'b2bking' ),
				array( 'group_id' => intval( $group_id ), 'role' => 'b2bking_role_' . $group_id )
			);
		}

		$notes = array();
		if ( $visibility_control && 'all' === $category_access ) {
			$visibility_result = self::codematrix_b2b_mcp_grant_category_visibility( 'b2bking_group_' . $group_id );
			b2bking()->clear_caches_transients();
			if ( ! empty( $visibility_result['errors'] ) ) {
				return new WP_Error(
					'b2bking_mcp_group_visibility_partial',
					__( 'The group was created, but access to every product category could not be verified. Inspect the group and category visibility before retrying.', 'b2bking' ),
					array(
						'group_id'            => intval( $group_id ),
						'categories_verified' => $visibility_result['granted'],
						'categories_total'    => $visibility_result['total'],
						'errors'              => $visibility_result['errors'],
					)
				);
			}
			/* translators: %d: number of categories */
			$notes[] = sprintf( __( 'Product visibility control is enabled, so the group was given access to %d product categories. Use set-visibility to hide categories from it.', 'b2bking' ), $visibility_result['granted'] );
		} elseif ( $visibility_control ) {
			$notes[] = __( 'Product visibility control is enabled and the group cannot see any product category yet. Enable categories for it with set-visibility.', 'b2bking' );
		}
		$notes[] = __( 'Next: set prices for the group (set-group-prices), payment/shipping methods (set-payment-shipping-methods), and assign customers or a registration role to it.', 'b2bking' );

		$group          = self::codematrix_b2b_mcp_format_group( get_post( $group_id ) );
		$group['notes'] = $notes;

		return $group;
	}

	public static function codematrix_b2b_mcp_update_group( $input ) {
		self::codematrix_b2b_mcp_ensure_post_types();
		$group_id = self::codematrix_b2b_mcp_positive_id( $input['group_id'] );
		if ( ! self::codematrix_b2b_mcp_valid_group( $group_id ) ) {
			return new WP_Error( 'b2bking_mcp_invalid_group', __( 'A valid published B2BKing group is required.', 'b2bking' ) );
		}
		if ( ! self::codematrix_b2b_mcp_can_edit_config_post( $group_id ) ) {
			return new WP_Error( 'b2bking_mcp_forbidden_group', __( 'You are not allowed to edit this B2BKing group.', 'b2bking' ) );
		}
		if ( ! array_key_exists( 'name', $input ) && ! array_key_exists( 'credit_limit', $input ) ) {
			return new WP_Error( 'b2bking_mcp_nothing_to_update', __( 'Provide name and/or credit_limit.', 'b2bking' ) );
		}

		$changed = array();

		if ( isset( $input['name'] ) ) {
			$name = sanitize_text_field( $input['name'] );
			if ( '' === $name ) {
				return new WP_Error( 'b2bking_mcp_invalid_group_name', __( 'A non-empty group name is required.', 'b2bking' ) );
			}
			if ( self::codematrix_b2b_mcp_post_title_exists( 'b2bking_group', $name, $group_id ) ) {
				return new WP_Error( 'b2bking_mcp_group_exists', __( 'A B2BKing group with this name already exists.', 'b2bking' ) );
			}

			$previous_name = get_post_field( 'post_title', $group_id );
			$result        = wp_update_post( array( 'ID' => $group_id, 'post_title' => $name ), true );
			clean_post_cache( $group_id );
			$stored_group  = get_post( $group_id );
			$current_name  = $stored_group ? (string) $stored_group->post_title : '';

			if ( $current_name !== (string) $previous_name ) {
				$changed['name'] = array( 'previous' => $previous_name, 'current' => $current_name );
			}
			if ( is_wp_error( $result ) || ! $stored_group || $current_name !== $name ) {
				return new WP_Error(
					'b2bking_mcp_group_name_persistence_failed',
					__( 'The group name could not be verified after saving. Inspect partial_changes before retrying.', 'b2bking' ),
					array( 'group_id' => intval( $group_id ), 'partial_changes' => $changed, 'current_name' => $current_name )
				);
			}

			if ( apply_filters( 'b2bking_use_wp_roles', false ) && ! self::codematrix_b2b_mcp_rename_wp_role( 'b2bking_role_' . $group_id, $name ) ) {
				return new WP_Error(
					'b2bking_mcp_group_role_sync_failed',
					__( 'The group name was saved, but its WordPress role name could not be verified. Inspect partial_changes before retrying.', 'b2bking' ),
					array( 'group_id' => intval( $group_id ), 'partial_changes' => $changed, 'role' => 'b2bking_role_' . $group_id )
				);
			}
		}

		if ( array_key_exists( 'credit_limit', $input ) ) {
			if ( null === $input['credit_limit'] ) {
				delete_post_meta( $group_id, 'b2bking_group_credit_limit' );
				$credit_limit_saved = ! metadata_exists( 'post', $group_id, 'b2bking_group_credit_limit' );
			} else {
				$credit_limit = wc_format_decimal( $input['credit_limit'] );
				update_post_meta( $group_id, 'b2bking_group_credit_limit', $credit_limit );
				$credit_limit_saved = (string) get_post_meta( $group_id, 'b2bking_group_credit_limit', true ) === (string) $credit_limit;
			}
			if ( ! $credit_limit_saved ) {
				return new WP_Error(
					'b2bking_mcp_group_persistence_failed',
					__( 'The group credit limit could not be verified. Inspect partial_changes and the current group before retrying.', 'b2bking' ),
					array(
						'group_id'        => intval( $group_id ),
						'credit_limit'    => get_post_meta( $group_id, 'b2bking_group_credit_limit', true ),
						'partial_changes' => $changed,
					)
				);
			}
		}

		return self::codematrix_b2b_mcp_format_group( get_post( $group_id ), self::codematrix_b2b_mcp_group_member_counts() );
	}

	private static function codematrix_b2b_mcp_format_group( $group, $member_counts = null ) {
		$data = array(
			'id'           => intval( $group->ID ),
			'name'         => self::codematrix_b2b_mcp_title( $group ),
			'credit_limit' => get_post_meta( $group->ID, 'b2bking_group_credit_limit', true ),
		);

		if ( is_array( $member_counts ) ) {
			$data['member_count'] = isset( $member_counts[ $group->ID ] ) ? $member_counts[ $group->ID ] : 0;
		}

		return $data;
	}

	/**
	 * Published groups as id => name.
	 */
	private static function codematrix_b2b_mcp_group_names() {
		self::codematrix_b2b_mcp_ensure_post_types();
		$names  = array();
		$groups = get_posts(
			array(
				'post_type'   => 'b2bking_group',
				'post_status' => 'publish',
				'numberposts' => -1,
				'orderby'     => 'title',
				'order'       => 'ASC',
			)
		);

		foreach ( $groups as $group ) {
			$names[ intval( $group->ID ) ] = self::codematrix_b2b_mcp_title( $group );
		}

		return $names;
	}

	/**
	 * Number of B2B users per group ID, in one query.
	 */
	private static function codematrix_b2b_mcp_group_member_counts() {
		global $wpdb;

		$rows   = $wpdb->get_results(
			$wpdb->prepare(
				"SELECT g.meta_value AS group_id, COUNT(DISTINCT g.user_id) AS members FROM {$wpdb->usermeta} g INNER JOIN {$wpdb->usermeta} b ON b.user_id = g.user_id AND b.meta_key = %s AND b.meta_value = %s WHERE g.meta_key = %s GROUP BY g.meta_value",
				'b2bking_b2buser',
				'yes',
				apply_filters( 'b2bking_group_key_name', 'b2bking_customergroup' )
			)
		);
		$counts = array();
		foreach ( (array) $rows as $row ) {
			if ( is_numeric( $row->group_id ) ) {
				$counts[ intval( $row->group_id ) ] = intval( $row->members );
			}
		}

		return $counts;
	}

	private static function codematrix_b2b_mcp_rename_wp_role( $role, $name ) {
		$wp_roles = wp_roles();
		if ( ! isset( $wp_roles->roles[ $role ] ) ) {
			add_role( $role, $name, array( 'read' => true ) );
			$wp_roles = wp_roles();
		}
		if ( ! isset( $wp_roles->roles[ $role ] ) ) {
			return false;
		}

		$wp_roles->roles[ $role ]['name'] = $name;
		$wp_roles->role_names[ $role ]    = $name;
		if ( $wp_roles->use_db ) {
			update_option( $wp_roles->role_key, $wp_roles->roles );
			$stored_roles = get_option( $wp_roles->role_key, array() );
			if ( ! is_array( $stored_roles ) || ! isset( $stored_roles[ $role ]['name'] ) || $stored_roles[ $role ]['name'] !== $name ) {
				return false;
			}
		}

		return isset( $wp_roles->role_names[ $role ] ) && $wp_roles->role_names[ $role ] === $name;
	}

	/*
	 * Payment and shipping methods
	 */

	public static function codematrix_b2b_mcp_get_payment_shipping_methods( $input ) {
		$audience = self::codematrix_b2b_mcp_resolve_audience( $input );
		if ( is_wp_error( $audience ) ) {
			return $audience;
		}

		$payment = array();
		foreach ( self::codematrix_b2b_mcp_payment_gateways() as $gateway_id => $gateway ) {
			$payment[] = array(
				'id'                     => $gateway_id,
				'title'                  => $gateway['title'],
				'enabled_in_woocommerce' => $gateway['enabled'],
				'allowed'                => self::codematrix_b2b_mcp_method_allowed( $audience, 'payment', $gateway_id ),
			);
		}

		$shipping = array();
		foreach ( self::codematrix_b2b_mcp_shipping_methods() as $key => $method ) {
			$shipping[] = array(
				'key'                    => $key,
				'title'                  => $method['title'],
				'method_id'              => $method['method_id'],
				'zone'                   => $method['zone'],
				'enabled_in_woocommerce' => $method['enabled'],
				'allowed'                => self::codematrix_b2b_mcp_method_allowed( $audience, 'shipping', $method['suffix'] ),
			);
		}

		return array(
			'audience'         => $audience['label'],
			'payment_methods'  => $payment,
			'shipping_methods' => $shipping,
			'note'             => __( 'The allowed flag reports only the B2BKing audience restriction. A method must also be enabled in WooCommerce and, for shipping, available in the customer\'s zone at checkout. This response lists configured shipping-zone instances; it cannot determine a customer\'s zone without an address. Users with individual overrides in their wp-admin profile ignore these settings.', 'b2bking' ),
		);
	}

	public static function codematrix_b2b_mcp_set_payment_shipping_methods( $input ) {
		$audience = self::codematrix_b2b_mcp_resolve_audience( $input );
		if ( is_wp_error( $audience ) ) {
			return $audience;
		}
		if ( 'group' === $audience['type'] && ! self::codematrix_b2b_mcp_can_edit_config_post( $audience['group_id'] ) ) {
			return new WP_Error( 'b2bking_mcp_forbidden_group', __( 'You are not allowed to edit this B2BKing group.', 'b2bking' ) );
		}

		$gateways = self::codematrix_b2b_mcp_payment_gateways();
		$methods  = self::codematrix_b2b_mcp_shipping_methods();
		$updates  = array();
		$errors   = array();
		$lists    = array(
			'allow_payment_methods'  => array( 'payment', 1 ),
			'block_payment_methods'  => array( 'payment', 0 ),
			'allow_shipping_methods' => array( 'shipping', 1 ),
			'block_shipping_methods' => array( 'shipping', 0 ),
		);

		foreach ( $lists as $list => $setting ) {
			if ( empty( $input[ $list ] ) || ! is_array( $input[ $list ] ) ) {
				continue;
			}
			foreach ( $input[ $list ] as $key ) {
				$key = sanitize_text_field( $key );
				if ( 'payment' === $setting[0] ) {
					if ( ! isset( $gateways[ $key ] ) ) {
						/* translators: %s: payment gateway ID */
						$errors[] = sprintf( __( 'Unknown payment gateway "%s".', 'b2bking' ), $key );
						continue;
					}
					$suffix = $key;
				} else {
					if ( ! isset( $methods[ $key ] ) ) {
						/* translators: %s: shipping method key */
						$errors[] = sprintf( __( 'Unknown shipping method "%s".', 'b2bking' ), $key );
						continue;
					}
					$suffix = $methods[ $key ]['suffix'];
				}

				$update_key = $setting[0] . '|' . $suffix;
				if ( isset( $updates[ $update_key ] ) && $updates[ $update_key ]['value'] !== $setting[1] ) {
					/* translators: %s: method ID */
					$errors[] = sprintf( __( '"%s" is both allowed and blocked.', 'b2bking' ), $key );
					continue;
				}
				$updates[ $update_key ] = array( 'kind' => $setting[0], 'suffix' => $suffix, 'key' => $key, 'value' => $setting[1] );
			}
		}

		if ( ! empty( $errors ) ) {
			return new WP_Error( 'b2bking_mcp_invalid_methods', implode( ' ', $errors ) . ' ' . __( 'Nothing was changed. Use get-payment-shipping-methods for valid IDs and keys.', 'b2bking' ) );
		}
		if ( empty( $updates ) ) {
			return new WP_Error( 'b2bking_mcp_nothing_to_update', __( 'Provide at least one method to allow or block.', 'b2bking' ) );
		}

		$changed      = array();
		$write_errors = array();
		foreach ( $updates as $update ) {
			$name = self::codematrix_b2b_mcp_method_storage_key( $audience, $update['kind'], $update['suffix'] );
			if ( 'group' === $audience['type'] ) {
				update_post_meta( $audience['group_id'], $name, $update['value'] );
			} else {
				update_option( $name, $update['value'] );
			}
			$actual = self::codematrix_b2b_mcp_method_allowed( $audience, $update['kind'], $update['suffix'] );
			if ( $actual !== ( 1 === $update['value'] ) ) {
				$write_errors[] = sprintf( __( 'Method "%1$s" (%2$s) could not be verified after saving.', 'b2bking' ), $update['key'], $update['kind'] );
			} else {
				$changed[] = array( 'method' => $update['key'], 'type' => $update['kind'], 'allowed' => $actual );
			}
		}

		if ( class_exists( 'WC_Cache_Helper' ) ) {
			WC_Cache_Helper::get_transient_version( 'shipping', true );
		}

		$result = self::codematrix_b2b_mcp_get_payment_shipping_methods( $input );
		if ( ! empty( $write_errors ) ) {
			return new WP_Error( 'b2bking_mcp_persistence_failed', __( 'Some payment or shipping method changes could not be verified. Review partial_results before retrying.', 'b2bking' ), array( 'partial_results' => $result, 'errors' => $write_errors ) );
		}
		$result['changed'] = $changed;

		$usable = 0;
		foreach ( $result['payment_methods'] as $method ) {
			if ( $method['allowed'] && $method['enabled_in_woocommerce'] ) {
				$usable++;
			}
		}
		if ( 0 === $usable ) {
			$result['warning'] = __( 'This audience has no payment method that is both allowed and enabled in WooCommerce, so it cannot check out.', 'b2bking' );
		}

		return $result;
	}

	private static function codematrix_b2b_mcp_resolve_audience( $input ) {
		$type = isset( $input['audience'] ) ? $input['audience'] : '';
		if ( 'group' === $type ) {
			$group_id = isset( $input['group_id'] ) ? self::codematrix_b2b_mcp_positive_id( $input['group_id'] ) : 0;
			if ( ! self::codematrix_b2b_mcp_valid_group( $group_id ) ) {
				return new WP_Error( 'b2bking_mcp_invalid_group', __( 'audience "group" requires a valid published group_id.', 'b2bking' ) );
			}
			/* translators: 1: group name, 2: group ID */
			return array( 'type' => 'group', 'group_id' => $group_id, 'label' => sprintf( __( 'Group "%1$s" (ID %2$d)', 'b2bking' ), get_post_field( 'post_title', $group_id ), $group_id ) );
		}
		if ( 'b2c' === $type ) {
			return array( 'type' => 'b2c', 'group_id' => 0, 'label' => __( 'B2C customers', 'b2bking' ) );
		}
		if ( 'guests' === $type ) {
			return array( 'type' => 'guests', 'group_id' => 0, 'label' => __( 'Guests (logged out)', 'b2bking' ) );
		}

		return new WP_Error( 'b2bking_mcp_invalid_audience', __( 'audience must be group, b2c or guests.', 'b2bking' ) );
	}

	private static function codematrix_b2b_mcp_method_storage_key( $audience, $kind, $suffix ) {
		if ( 'group' === $audience['type'] ) {
			return 'b2bking_group_' . $kind . '_method_' . $suffix;
		}

		return ( 'b2c' === $audience['type'] ? 'b2bking_b2c_users_' : 'b2bking_logged_out_users_' ) . $kind . '_method_' . $suffix;
	}

	private static function codematrix_b2b_mcp_method_allowed( $audience, $kind, $suffix ) {
		$name = self::codematrix_b2b_mcp_method_storage_key( $audience, $kind, $suffix );
		if ( 'group' === $audience['type'] ) {
			if ( ! metadata_exists( 'post', $audience['group_id'], $name ) ) {
				return (bool) apply_filters( 'b2bking_payment_shipping_methods_enabled_default', true );
			}
			return 1 === intval( get_post_meta( $audience['group_id'], $name, true ) );
		}

		return 1 === intval( get_option( $name, 1 ) );
	}

	private static function codematrix_b2b_mcp_payment_gateways() {
		$gateways = array();
		foreach ( WC()->payment_gateways()->payment_gateways() as $gateway ) {
			$title                    = $gateway->get_method_title();
			$gateways[ $gateway->id ] = array(
				'title'   => wp_strip_all_tags( $title ? $title : $gateway->get_title() ),
				'enabled' => 'yes' === $gateway->enabled,
			);
		}

		return $gateways;
	}

	/**
	 * Shipping methods keyed as shown to the AI, with the suffix B2BKing uses in meta/option names.
	 */
	private static function codematrix_b2b_mcp_shipping_methods() {
		$methods = array();

		if ( apply_filters( 'b2bking_use_zone_shipping_control', true ) ) {
			$zones         = WC_Shipping_Zones::get_zones();
			$default_zone  = new WC_Shipping_Zone( 0 );
			$zones[0]      = array(
				'zone_name'       => __( 'Rest of the world', 'woocommerce' ),
				'shipping_methods' => $default_zone->get_shipping_methods(),
			);
			foreach ( $zones as $zone ) {
				foreach ( $zone['shipping_methods'] as $method ) {
					$methods[ $method->id . ':' . $method->instance_id ] = array(
						'suffix'    => $method->id . $method->instance_id,
						'method_id' => $method->id,
						'title'     => wp_strip_all_tags( $method->get_title() ),
						'zone'      => $zone['zone_name'],
						'enabled'   => 'yes' === $method->enabled,
					);
				}
			}
			foreach ( WC()->shipping()->get_shipping_methods() as $method ) {
				if ( 'wf_shipping_ups' === $method->id ) {
					$methods['wf_shipping_ups:0'] = array(
						'suffix'    => 'wf_shipping_ups0',
						'method_id' => $method->id,
						'title'     => wp_strip_all_tags( $method->get_method_title() ),
						'zone'      => '',
						'enabled'   => 'yes' === $method->enabled,
					);
				}
			}
		} else {
			foreach ( WC()->shipping()->get_shipping_methods() as $method ) {
				$methods[ $method->id ] = array(
					'suffix'    => $method->id,
					'method_id' => $method->id,
					'title'     => wp_strip_all_tags( $method->get_method_title() ),
					'zone'      => '',
					'enabled'   => 'yes' === $method->enabled,
				);
			}
		}

		return $methods;
	}

	/*
	 * Registration
	 */

	public static function codematrix_b2b_mcp_get_registration_setup( $input = array() ) {
		self::codematrix_b2b_mcp_ensure_post_types();
		$groups   = self::codematrix_b2b_mcp_group_names();
		$settings = self::codematrix_b2b_mcp_settings_values();
		$roles    = array();
		$fields   = array();

		foreach ( self::codematrix_b2b_mcp_role_posts() as $role ) {
			$roles[] = self::codematrix_b2b_mcp_format_role( $role, $groups );
		}
		foreach ( self::codematrix_b2b_mcp_field_posts() as $field ) {
			$fields[] = self::codematrix_b2b_mcp_format_field( $field );
		}

		$checks = array();
		foreach ( self::codematrix_b2b_mcp_setup_checks( $settings, 0 ) as $check ) {
			if ( in_array( $check['code'], array( 'woocommerce_registration_disabled', 'role_group_missing', 'no_selectable_roles', 'multiple_vat_fields', 'vat_without_country_field', 'vies_without_soap' ), true ) ) {
				$checks[] = $check;
			}
		}

		return array(
			'settings'     => array(
				'registration_enabled'           => $settings['registration_enabled'],
				'registration_roles_dropdown'    => $settings['registration_roles_dropdown'],
				'require_approval_for_all_users' => $settings['require_approval_for_all_users'],
				'registration_at_checkout'       => $settings['registration_at_checkout'],
				'existing_customers_can_apply'   => $settings['existing_customers_can_apply'],
				'validate_vat_button_checkout'   => $settings['validate_vat_button_checkout'],
			),
			'woocommerce'  => array(
				'account_creation_on_my_account_page' => 'yes' === get_option( 'woocommerce_enable_myaccount_registration', 'no' ),
				'account_creation_at_checkout'        => 'yes' === get_option( 'woocommerce_enable_signup_and_login_from_checkout', 'no' ),
				'my_account_url'                      => function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'myaccount' ) : '',
			),
			'roles'        => $roles,
			'fields'       => $fields,
			'shortcodes'   => array(
				'[b2bking_b2b_registration]'      => __( 'Login and registration form with the role dropdown.', 'b2bking' ),
				'[b2bking_b2b_registration_only]' => __( 'Registration form only. Add registration_role_id=ID to register everyone on the page with one role (each role lists its shortcode).', 'b2bking' ),
			),
			'setup_checks' => $checks,
		);
	}

	public static function codematrix_b2b_mcp_create_registration_role( $input ) {
		self::codematrix_b2b_mcp_ensure_post_types();
		if ( ! self::codematrix_b2b_mcp_can_create_config_post() ) {
			return new WP_Error( 'b2bking_mcp_forbidden_role_create', __( 'You are not allowed to create B2BKing registration roles.', 'b2bking' ) );
		}
		$name = sanitize_text_field( $input['name'] );
		if ( '' === $name ) {
			return new WP_Error( 'b2bking_mcp_invalid_role_name', __( 'A non-empty role name is required.', 'b2bking' ) );
		}
		if ( ! isset( $input['approval'] ) || ! in_array( $input['approval'], array( 'automatic', 'manual' ), true ) ) {
			return new WP_Error( 'b2bking_mcp_invalid_approval', __( 'approval must be "automatic" or "manual".', 'b2bking' ) );
		}
		if ( self::codematrix_b2b_mcp_post_title_exists( 'b2bking_custom_role', $name ) ) {
			return new WP_Error( 'b2bking_mcp_role_exists', __( 'A registration role with this name already exists.', 'b2bking' ) );
		}

		$group_id = isset( $input['group_id'] ) ? self::codematrix_b2b_mcp_nonnegative_id( $input['group_id'] ) : 0;
		if ( isset( $input['group_id'] ) && 0 === $group_id && ! in_array( $input['group_id'], array( 0, '0' ), true ) ) {
			return new WP_Error( 'b2bking_mcp_invalid_group', __( 'group_id must be 0 or a published group ID.', 'b2bking' ) );
		}
		if ( $group_id > 0 && ! self::codematrix_b2b_mcp_valid_group( $group_id ) ) {
			return new WP_Error( 'b2bking_mcp_invalid_group', __( 'A valid published B2BKing group is required.', 'b2bking' ) );
		}

		$role_id = wp_insert_post(
			array(
				'post_type'   => 'b2bking_custom_role',
				'post_status' => 'draft',
				'post_title'  => $name,
				'menu_order'  => isset( $input['sort_order'] ) ? intval( $input['sort_order'] ) : self::codematrix_b2b_mcp_next_menu_order( 'b2bking_custom_role' ),
			),
			true
		);
		if ( is_wp_error( $role_id ) ) {
			return $role_id;
		}

		$meta = array(
			'b2bking_custom_role_status'                    => self::codematrix_b2b_mcp_bool_input( $input, 'enabled', true ) ? 1 : 0,
			'b2bking_non_selectable'                         => 0,
			'b2bking_custom_role_approval'                   => 'manual' === $input['approval'] ? 'manual' : 'automatic',
			'b2bking_custom_role_automatic_approval_group'  => $group_id > 0 ? 'group_' . $group_id : 'none',
		);
		$unverified_meta = array();
		foreach ( $meta as $key => $value ) {
			update_post_meta( $role_id, $key, $value );
			$stored = get_post_meta( $role_id, $key, true );
			if ( ! metadata_exists( 'post', $role_id, $key ) || maybe_serialize( $stored ) !== maybe_serialize( $value ) ) {
				$unverified_meta[] = $key;
			}
		}
		$created_role = get_post( $role_id );
		if ( ! $created_role || $created_role->post_title !== $name || ( isset( $input['sort_order'] ) && intval( $created_role->menu_order ) !== intval( $input['sort_order'] ) ) ) {
			return new WP_Error( 'b2bking_mcp_role_post_failed', __( 'The registration role was created as a draft but its initial post data could not be verified.', 'b2bking' ), array( 'role_id' => intval( $role_id ), 'status' => get_post_status( $role_id ) ) );
		}

		if ( ! empty( $unverified_meta ) ) {
			return new WP_Error( 'b2bking_mcp_role_meta_failed', __( 'The registration role was created as a draft but not published because some settings could not be verified.', 'b2bking' ), array( 'role_id' => intval( $role_id ), 'unverified_meta' => $unverified_meta, 'status' => 'draft' ) );
		}

		$publish_result = wp_update_post( array( 'ID' => $role_id, 'post_status' => 'publish' ), true );
		clean_post_cache( $role_id );
		if ( is_wp_error( $publish_result ) || 'publish' !== get_post_status( $role_id ) ) {
			return new WP_Error( 'b2bking_mcp_role_publish_failed', __( 'The registration role settings were saved, but the role remains a draft because publishing could not be verified.', 'b2bking' ), array( 'role_id' => intval( $role_id ), 'status' => get_post_status( $role_id ) ) );
		}

		$role          = self::codematrix_b2b_mcp_format_role( get_post( $role_id ), self::codematrix_b2b_mcp_group_names() );
		$role['notes'] = self::codematrix_b2b_mcp_role_notes( $role );

		return $role;
	}

	public static function codematrix_b2b_mcp_update_registration_role( $input ) {
		self::codematrix_b2b_mcp_ensure_post_types();
		$role_id = self::codematrix_b2b_mcp_positive_id( $input['role_id'] );
		if ( 0 === $role_id ) {
			return new WP_Error( 'b2bking_mcp_invalid_role', __( 'A positive integer role_id is required.', 'b2bking' ) );
		}
		$role = get_post( $role_id );
		if ( ! $role || 'b2bking_custom_role' !== $role->post_type || 'trash' === $role->post_status ) {
			return new WP_Error( 'b2bking_mcp_invalid_role', __( 'A valid B2BKing registration role is required.', 'b2bking' ) );
		}
		if ( ! self::codematrix_b2b_mcp_can_edit_config_post( $role_id ) ) {
			return new WP_Error( 'b2bking_mcp_forbidden_role', __( 'You are not allowed to edit this B2BKing registration role.', 'b2bking' ) );
		}

		if ( ! array_intersect( array( 'name', 'approval', 'group_id', 'enabled', 'sort_order' ), array_keys( (array) $input ) ) ) {
			return new WP_Error( 'b2bking_mcp_nothing_to_update', __( 'Provide at least one property to update.', 'b2bking' ) );
		}

		if ( isset( $input['approval'] ) && ! in_array( $input['approval'], array( 'automatic', 'manual' ), true ) ) {
			return new WP_Error( 'b2bking_mcp_invalid_approval', __( 'approval must be "automatic" or "manual".', 'b2bking' ) );
		}

		$group_id = isset( $input['group_id'] ) ? self::codematrix_b2b_mcp_nonnegative_id( $input['group_id'] ) : null;
		if ( isset( $input['group_id'] ) && 0 === $group_id && ! in_array( $input['group_id'], array( 0, '0' ), true ) ) {
			return new WP_Error( 'b2bking_mcp_invalid_group', __( 'group_id must be 0 or a positive integer group ID.', 'b2bking' ) );
		}
		if ( $group_id > 0 && ! self::codematrix_b2b_mcp_valid_group( $group_id ) ) {
			return new WP_Error( 'b2bking_mcp_invalid_group', __( 'A valid published B2BKing group is required.', 'b2bking' ) );
		}

		$post_data = array();
		if ( isset( $input['name'] ) ) {
			$name = sanitize_text_field( $input['name'] );
			if ( '' === $name ) {
				return new WP_Error( 'b2bking_mcp_invalid_role_name', __( 'A non-empty role name is required.', 'b2bking' ) );
			}
			if ( self::codematrix_b2b_mcp_post_title_exists( 'b2bking_custom_role', $name, $role_id ) ) {
				return new WP_Error( 'b2bking_mcp_role_exists', __( 'A registration role with this name already exists.', 'b2bking' ) );
			}
			$post_data['post_title'] = $name;
		}
		if ( isset( $input['sort_order'] ) ) {
			$post_data['menu_order'] = intval( $input['sort_order'] );
		}

		$meta = array();
		if ( isset( $input['approval'] ) ) {
			$meta['b2bking_custom_role_approval'] = $input['approval'];
		}
		if ( null !== $group_id ) {
			$meta['b2bking_custom_role_automatic_approval_group'] = $group_id > 0 ? 'group_' . $group_id : 'none';
		}
		$enabled = self::codematrix_b2b_mcp_bool_input( $input, 'enabled' );
		if ( null !== $enabled ) {
			$meta['b2bking_custom_role_status'] = $enabled ? 1 : 0;
		}

		$meta_snapshot = array();
		foreach ( $meta as $key => $value ) {
			$meta_snapshot[ $key ] = array(
				'exists' => metadata_exists( 'post', $role_id, $key ),
				'value'  => get_post_meta( $role_id, $key, true ),
			);
		}
		$post_snapshot = array(
			'post_title' => $role->post_title,
			'menu_order' => intval( $role->menu_order ),
		);
		$attempted_meta = array();
		$post_attempted = false;

		$restore_changes = static function () use ( $role_id, $meta_snapshot, $post_snapshot, $post_data, &$attempted_meta, &$post_attempted ) {
			$unrestored_meta = array();
			foreach ( $attempted_meta as $key ) {
				$snapshot = $meta_snapshot[ $key ];
				if ( $snapshot['exists'] ) {
					update_post_meta( $role_id, $key, $snapshot['value'] );
				} else {
					delete_post_meta( $role_id, $key );
				}
				$exists = metadata_exists( 'post', $role_id, $key );
				$value  = get_post_meta( $role_id, $key, true );
				if ( $exists !== $snapshot['exists'] || ( $exists && maybe_serialize( $value ) !== maybe_serialize( $snapshot['value'] ) ) ) {
					$unrestored_meta[] = $key;
				}
			}

			$unrestored_post = array();
			if ( $post_attempted && ! empty( $post_data ) ) {
				$restore_post = array( 'ID' => $role_id );
				foreach ( array_keys( $post_data ) as $property ) {
					$restore_post[ $property ] = $post_snapshot[ $property ];
				}
				wp_update_post( $restore_post );
				$restored = get_post( $role_id );
				foreach ( array_keys( $post_data ) as $property ) {
					if ( ! $restored || ( 'post_title' === $property && (string) $restored->$property !== (string) $post_snapshot[ $property ] ) || ( 'menu_order' === $property && intval( $restored->$property ) !== intval( $post_snapshot[ $property ] ) ) ) {
						$unrestored_post[] = $property;
					}
				}
			}

			clean_post_cache( $role_id );

			return array(
				'unrestored_meta'        => $unrestored_meta,
				'unrestored_post_fields' => $unrestored_post,
			);
		};

		$failed_meta = array();
		foreach ( $meta as $key => $value ) {
			$attempted_meta[] = $key;
			update_post_meta( $role_id, $key, $value );
			$stored = get_post_meta( $role_id, $key, true );
			if ( ! metadata_exists( 'post', $role_id, $key ) || maybe_serialize( $stored ) !== maybe_serialize( $value ) ) {
				$failed_meta[] = $key;
				break;
			}
		}

		if ( ! empty( $failed_meta ) ) {
			$rollback = $restore_changes();
			return new WP_Error(
				'b2bking_mcp_role_update_failed',
				__( 'The registration role update could not be verified. The previous values were restored where possible; inspect the returned details before retrying.', 'b2bking' ),
				array_merge(
					array( 'role_id' => $role_id, 'failed_meta' => $failed_meta ),
					$rollback
				)
			);
		}

		if ( ! empty( $post_data ) ) {
			$post_attempted  = true;
			$post_data['ID'] = $role_id;
			$result          = wp_update_post( $post_data, true );
			$updated         = get_post( $role_id );
			$post_failed     = is_wp_error( $result ) || ! $updated;
			foreach ( array( 'post_title', 'menu_order' ) as $property ) {
				if ( ! $updated || ! isset( $post_data[ $property ] ) ) {
					continue;
				}

				if ( 'post_title' === $property && (string) $updated->$property !== (string) $post_data[ $property ] ) {
					$post_failed = true;
				} elseif ( 'menu_order' === $property && intval( $updated->$property ) !== intval( $post_data[ $property ] ) ) {
					$post_failed = true;
				}
			}
			if ( $post_failed ) {
				$rollback = $restore_changes();
				return new WP_Error(
					'b2bking_mcp_role_update_failed',
					__( 'The registration role post update could not be verified. The previous values were restored where possible; inspect the returned details before retrying.', 'b2bking' ),
					array_merge(
						array( 'role_id' => $role_id, 'post_update_error' => is_wp_error( $result ) ? $result->get_error_message() : '' ),
						$rollback
					)
				);
			}
		}

		clean_post_cache( $role_id );
		$updated_role = get_post( $role_id );
		$role         = self::codematrix_b2b_mcp_format_role( $updated_role, self::codematrix_b2b_mcp_group_names() );
		$role['notes'] = self::codematrix_b2b_mcp_role_notes( $role );

		return $role;
	}

	private static function codematrix_b2b_mcp_role_notes( $role ) {
		$notes = array();
		if ( 'automatic' === $role['approval'] && $role['group_id'] ) {
			/* translators: %s: group name */
			$notes[] = sprintf( __( 'Anyone who registers with this role immediately gets the prices and payment methods of group "%s". Use manual approval if the group benefits should be reviewed first.', 'b2bking' ), $role['group_name'] );
		}
		if ( ! intval( get_option( 'b2bking_registration_roles_dropdown_setting', 1 ) ) ) {
			$notes[] = __( 'The role dropdown is disabled (registration_roles_dropdown), so customers can only register with this role through its shortcode.', 'b2bking' );
		}
		/* translators: %d: role ID */
		$notes[] = sprintf( __( 'Add fields for this role with create-registration-field and role_ids [%d].', 'b2bking' ), $role['id'] );

		return $notes;
	}

	private static function codematrix_b2b_mcp_format_role( $role, $groups ) {
		$approval = (string) get_post_meta( $role->ID, 'b2bking_custom_role_approval', true );
		$group_id = self::codematrix_b2b_mcp_role_group_id( $role->ID );
		$group    = $group_id && isset( $groups[ $group_id ] ) ? $groups[ $group_id ] : '';
		$enabled  = 1 === intval( get_post_meta( $role->ID, 'b2bking_custom_role_status', true ) );
		$raw      = (string) get_post_meta( $role->ID, 'b2bking_custom_role_automatic_approval_group', true );

		if ( 1 === intval( get_post_meta( $role->ID, 'b2bking_non_selectable', true ) ) ) {
			$outcome = __( 'Placeholder option ("please select"); cannot be chosen.', 'b2bking' );
		} elseif ( 'manual' === $approval ) {
			/* translators: %s: group name */
			$outcome = $group ? sprintf( __( 'Pending until approved; group "%s" is pre-selected at approval.', 'b2bking' ), $group ) : __( 'Pending until approved; the group is chosen at approval.', 'b2bking' );
		} elseif ( 0 === strpos( $raw, 'saleskinggroup_' ) ) {
			$outcome = __( 'Registers a SalesKing sales agent.', 'b2bking' );
		} else {
			/* translators: %s: group name */
			$outcome = $group ? sprintf( __( 'Active immediately as B2B in group "%s".', 'b2bking' ), $group ) : __( 'Active immediately as B2C.', 'b2bking' );
		}

		return array(
			'id'          => intval( $role->ID ),
			'name'        => self::codematrix_b2b_mcp_title( $role ),
			'enabled'     => $enabled,
			'placeholder' => 1 === intval( get_post_meta( $role->ID, 'b2bking_non_selectable', true ) ),
			'approval'    => 'manual' === $approval ? 'manual' : 'automatic',
			'group_id'    => $group_id ? $group_id : null,
			'group_name'  => $group,
			'outcome'     => $outcome,
			'sort_order'  => intval( $role->menu_order ),
			'shortcode'   => '[b2bking_b2b_registration_only registration_role_id=' . intval( $role->ID ) . ']',
		);
	}

	public static function codematrix_b2b_mcp_create_registration_field( $input ) {
		self::codematrix_b2b_mcp_ensure_post_types();
		if ( ! self::codematrix_b2b_mcp_can_create_config_post() ) {
			return new WP_Error( 'b2bking_mcp_forbidden_field_create', __( 'You are not allowed to create B2BKing registration fields.', 'b2bking' ) );
		}
		$meta = self::codematrix_b2b_mcp_prepare_field_meta( $input, 0 );
		if ( is_wp_error( $meta ) ) {
			return $meta;
		}

		$field_id = wp_insert_post(
			array(
				'post_type'   => 'b2bking_custom_field',
				'post_status' => 'draft',
				'post_title'  => $meta['b2bking_custom_field_field_label'],
				'menu_order'  => isset( $input['sort_order'] ) ? intval( $input['sort_order'] ) : self::codematrix_b2b_mcp_next_menu_order( 'b2bking_custom_field' ),
			),
			true
		);
		if ( is_wp_error( $field_id ) ) {
			return $field_id;
		}

		$unverified_meta = array();
		foreach ( $meta as $key => $value ) {
			update_post_meta( $field_id, $key, $value );
			$stored = get_post_meta( $field_id, $key, true );
			if ( ! metadata_exists( 'post', $field_id, $key ) || maybe_serialize( $stored ) !== maybe_serialize( $value ) ) {
				$unverified_meta[] = $key;
			}
		}
		$created_field = get_post( $field_id );
		if ( ! $created_field || $created_field->post_title !== $meta['b2bking_custom_field_field_label'] || ( isset( $input['sort_order'] ) && intval( $created_field->menu_order ) !== intval( $input['sort_order'] ) ) ) {
			return new WP_Error( 'b2bking_mcp_field_post_failed', __( 'The registration field was created as a draft but its initial post data could not be verified.', 'b2bking' ), array( 'field_id' => intval( $field_id ), 'status' => get_post_status( $field_id ) ) );
		}

		if ( ! empty( $unverified_meta ) ) {
			return new WP_Error( 'b2bking_mcp_field_meta_failed', __( 'The registration field was created as a draft but not published because some settings could not be verified.', 'b2bking' ), array( 'field_id' => intval( $field_id ), 'unverified_meta' => $unverified_meta, 'status' => 'draft' ) );
		}

		$publish_result = wp_update_post( array( 'ID' => $field_id, 'post_status' => 'publish' ), true );
		clean_post_cache( $field_id );
		if ( is_wp_error( $publish_result ) || 'publish' !== get_post_status( $field_id ) ) {
			return new WP_Error( 'b2bking_mcp_field_publish_failed', __( 'The registration field settings were saved, but the field remains a draft because publishing could not be verified.', 'b2bking' ), array( 'field_id' => intval( $field_id ), 'status' => get_post_status( $field_id ) ) );
		}

		b2bking()->clear_caches_transients();

		$field          = self::codematrix_b2b_mcp_format_field( get_post( $field_id ) );
		$field['notes'] = array( __( 'Ask the merchant to purge page caches so the registration form shows the new field.', 'b2bking' ) );

		return $field;
	}

	public static function codematrix_b2b_mcp_update_registration_field( $input ) {
		self::codematrix_b2b_mcp_ensure_post_types();
		$field_id = self::codematrix_b2b_mcp_positive_id( $input['field_id'] );
		if ( 0 === $field_id ) {
			return new WP_Error( 'b2bking_mcp_invalid_field', __( 'A positive integer field_id is required.', 'b2bking' ) );
		}
		$field = get_post( $field_id );
		if ( ! $field || 'b2bking_custom_field' !== $field->post_type || 'trash' === $field->post_status ) {
			return new WP_Error( 'b2bking_mcp_invalid_field', __( 'A valid B2BKing registration field is required.', 'b2bking' ) );
		}
		if ( ! self::codematrix_b2b_mcp_can_edit_config_post( $field_id ) ) {
			return new WP_Error( 'b2bking_mcp_forbidden_field', __( 'You are not allowed to edit this B2BKing registration field.', 'b2bking' ) );
		}

		$meta = self::codematrix_b2b_mcp_prepare_field_meta( $input, $field_id );
		if ( is_wp_error( $meta ) ) {
			return $meta;
		}

		$post_data = array();
		if ( isset( $meta['b2bking_custom_field_field_label'] ) ) {
			$post_data['post_title'] = $meta['b2bking_custom_field_field_label'];
		}
		if ( isset( $input['sort_order'] ) ) {
			$post_data['menu_order'] = intval( $input['sort_order'] );
		}

		// Snapshot the original values before writing so a failed multi-key update can be reverted.
		$meta_snapshot = array();
		foreach ( $meta as $key => $value ) {
			$meta_snapshot[ $key ] = array(
				'exists' => metadata_exists( 'post', $field_id, $key ),
				'value'  => get_post_meta( $field_id, $key, true ),
			);
		}

		$post_snapshot = array(
			'post_title' => $field->post_title,
			'menu_order' => intval( $field->menu_order ),
		);
		$attempted_meta = array();
		$post_attempted = false;

		$restore_changes = static function () use ( $field_id, $meta_snapshot, $post_snapshot, $post_data, &$attempted_meta, &$post_attempted ) {
			$unrestored_meta = array();
			foreach ( $attempted_meta as $key ) {
				$snapshot = $meta_snapshot[ $key ];
				if ( $snapshot['exists'] ) {
					update_post_meta( $field_id, $key, $snapshot['value'] );
				} else {
					delete_post_meta( $field_id, $key );
				}
				$exists = metadata_exists( 'post', $field_id, $key );
				$value  = get_post_meta( $field_id, $key, true );
				if ( $exists !== $snapshot['exists'] || ( $exists && maybe_serialize( $value ) !== maybe_serialize( $snapshot['value'] ) ) ) {
					$unrestored_meta[] = $key;
				}
			}

			$unrestored_post = array();
			if ( $post_attempted && ! empty( $post_data ) ) {
				$restore_post = array( 'ID' => $field_id );
				foreach ( array_keys( $post_data ) as $property ) {
					$restore_post[ $property ] = $post_snapshot[ $property ];
				}
				wp_update_post( $restore_post );
				$restored = get_post( $field_id );
				foreach ( array_keys( $post_data ) as $property ) {
					if ( ! $restored || ( 'post_title' === $property && (string) $restored->$property !== (string) $post_snapshot[ $property ] ) || ( 'menu_order' === $property && intval( $restored->$property ) !== intval( $post_snapshot[ $property ] ) ) ) {
						$unrestored_post[] = $property;
					}
				}
			}

			clean_post_cache( $field_id );
			b2bking()->clear_caches_transients();

			return array(
				'unrestored_meta'        => $unrestored_meta,
				'unrestored_post_fields' => $unrestored_post,
			);
		};

		$failed_meta = array();
		foreach ( $meta as $key => $value ) {
			$attempted_meta[] = $key;
			update_post_meta( $field_id, $key, $value );
			$stored = get_post_meta( $field_id, $key, true );
			if ( ! metadata_exists( 'post', $field_id, $key ) || maybe_serialize( $stored ) !== maybe_serialize( $value ) ) {
				$failed_meta[] = $key;
			}
			if ( ! empty( $failed_meta ) ) {
				break;
			}
		}

		if ( ! empty( $failed_meta ) ) {
			$rollback = $restore_changes();
			return new WP_Error(
				'b2bking_mcp_field_update_failed',
				__( 'The registration field update could not be verified. The previous values were restored where possible; inspect the returned details before retrying.', 'b2bking' ),
				array_merge(
					array( 'field_id' => $field_id, 'failed_meta' => $failed_meta ),
					$rollback
				)
			);
		}

		if ( ! empty( $post_data ) ) {
			$post_attempted  = true;
			$post_data['ID'] = $field_id;
			$result          = wp_update_post( $post_data, true );
			$updated         = get_post( $field_id );
			$post_failed     = is_wp_error( $result ) || ! $updated;
			foreach ( array( 'post_title', 'menu_order' ) as $property ) {
				if ( ! $updated || ! isset( $post_data[ $property ] ) ) {
					continue;
				}

				if ( 'post_title' === $property && (string) $updated->$property !== (string) $post_data[ $property ] ) {
					$post_failed = true;
				} elseif ( 'menu_order' === $property && intval( $updated->$property ) !== intval( $post_data[ $property ] ) ) {
					$post_failed = true;
				}
			}
			if ( $post_failed ) {
				$rollback = $restore_changes();
				return new WP_Error(
					'b2bking_mcp_field_update_failed',
					__( 'The registration field post update could not be verified. The previous values were restored where possible; inspect the returned details before retrying.', 'b2bking' ),
					array_merge(
						array( 'field_id' => $field_id, 'post_update_error' => is_wp_error( $result ) ? $result->get_error_message() : '' ),
						$rollback
					)
				);
			}
		}

		clean_post_cache( $field_id );
		b2bking()->clear_caches_transients();

		return self::codematrix_b2b_mcp_format_field( get_post( $field_id ) );
	}

	/**
	 * Validates field input and returns the meta to store. For updates ($field_id > 0)
	 * only supplied properties are returned; for new fields every key gets a value.
	 */
	private static function codematrix_b2b_mcp_prepare_field_meta( $input, $field_id ) {
		$is_new  = 0 === $field_id;
		$current = function ( $key, $default = '' ) use ( $field_id ) {
			return $field_id ? get_post_meta( $field_id, $key, true ) : $default;
		};
		$meta    = array();

		if ( isset( $input['label'] ) ) {
			$label = sanitize_text_field( $input['label'] );
			if ( '' === $label ) {
				return new WP_Error( 'b2bking_mcp_invalid_field_label', __( 'A non-empty field label is required.', 'b2bking' ) );
			}
			$meta['b2bking_custom_field_field_label'] = $label;
		}

		$connection = isset( $input['billing_connection'] ) ? $input['billing_connection'] : ( $is_new ? 'none' : $current( 'b2bking_custom_field_billing_connection', 'none' ) );
		if ( isset( $input['billing_connection'] ) ) {
			if ( ! in_array( $connection, self::codematrix_b2b_mcp_billing_connections(), true ) ) {
				return new WP_Error( 'b2bking_mcp_invalid_billing_connection', __( 'Unsupported billing_connection.', 'b2bking' ) );
			}
			$meta['b2bking_custom_field_billing_connection'] = $connection;
		}

		$type = isset( $input['type'] ) ? $input['type'] : ( $is_new ? 'text' : $current( 'b2bking_custom_field_field_type', 'text' ) );
		if ( in_array( $connection, array( 'billing_vat', 'billing_countrystate', 'billing_country', 'billing_state' ), true ) ) {
			$type = 'text';
		}
		if ( isset( $input['type'] ) || isset( $input['billing_connection'] ) || $is_new ) {
			$meta['b2bking_custom_field_field_type'] = $type;
		}

		if ( isset( $input['options'] ) ) {
			$options = array();
			foreach ( (array) $input['options'] as $option ) {
				$option = sanitize_text_field( $option );
				if ( '' !== $option ) {
					$options[] = str_replace( ',', '[,]', $option );
				}
			}
			$meta['b2bking_custom_field_user_choices'] = implode( ',', $options );
		}
		$choices = isset( $meta['b2bking_custom_field_user_choices'] ) ? $meta['b2bking_custom_field_user_choices'] : $current( 'b2bking_custom_field_user_choices' );
		if ( in_array( $type, array( 'select', 'checkbox', 'radio' ), true ) && '' === trim( (string) $choices ) ) {
			return new WP_Error( 'b2bking_mcp_field_options_required', __( 'select, checkbox and radio fields need options.', 'b2bking' ) );
		}

		if ( 'billing_vat' === $connection && ( isset( $input['billing_connection'] ) || self::codematrix_b2b_mcp_bool_input( $input, 'enabled' ) ) ) {
			foreach ( self::codematrix_b2b_mcp_field_posts() as $other ) {
				if ( intval( $other->ID ) !== $field_id && 'billing_vat' === get_post_meta( $other->ID, 'b2bking_custom_field_billing_connection', true ) && 1 === intval( get_post_meta( $other->ID, 'b2bking_custom_field_status', true ) ) ) {
					/* translators: %d: field ID */
					return new WP_Error( 'b2bking_mcp_vat_field_exists', sprintf( __( 'An enabled VAT field already exists (ID %d). B2BKing supports one VAT field; update that field instead.', 'b2bking' ), $other->ID ) );
				}
			}
		}

		if ( isset( $input['role_ids'] ) ) {
			$role_ids = self::codematrix_b2b_mcp_positive_ids( $input['role_ids'] );
			if ( false === $role_ids ) {
				return new WP_Error( 'b2bking_mcp_invalid_role', __( 'role_ids must contain only positive integer IDs.', 'b2bking' ) );
			}
			foreach ( $role_ids as $role_id ) {
				if ( 'b2bking_custom_role' !== get_post_type( $role_id ) || 'trash' === get_post_status( $role_id ) ) {
					/* translators: %d: role ID */
					return new WP_Error( 'b2bking_mcp_invalid_role', sprintf( __( 'Registration role %d does not exist.', 'b2bking' ), $role_id ) );
				}
			}
			if ( empty( $role_ids ) ) {
				$meta['b2bking_custom_field_registration_role'] = 'allroles';
				$meta['b2bking_custom_field_multiple_roles']    = '';
			} elseif ( 1 === count( $role_ids ) ) {
				$meta['b2bking_custom_field_registration_role'] = 'role_' . $role_ids[0];
				$meta['b2bking_custom_field_multiple_roles']    = '';
			} else {
				$meta['b2bking_custom_field_registration_role'] = 'multipleroles';
				$meta['b2bking_custom_field_multiple_roles']    = 'role_' . implode( ',role_', $role_ids );
			}
		}

		$flags = array(
			'enabled'                     => 'b2bking_custom_field_status',
			'required'                    => 'b2bking_custom_field_required',
			'editable_after_registration' => 'b2bking_custom_field_editable',
			'required_at_checkout'        => 'b2bking_custom_field_required_billing',
			'checkout_only'               => 'b2bking_custom_field_billing_exclusive',
			'vies_validation'             => 'b2bking_custom_field_VAT_VIES_validation',
		);
		foreach ( $flags as $property => $key ) {
			$value = self::codematrix_b2b_mcp_bool_input( $input, $property );
			if ( null !== $value ) {
				$meta[ $key ] = $value ? 1 : 0;
			}
		}

		$show_at_checkout = self::codematrix_b2b_mcp_bool_input( $input, 'show_at_checkout' );
		if ( true === $show_at_checkout && ! in_array( $connection, array( 'none', 'billing_vat' ), true ) ) {
			return new WP_Error( 'b2bking_mcp_checkout_not_applicable', __( 'show_at_checkout only applies to fields without a billing connection or to the VAT field; WooCommerce already shows its own billing fields at checkout.', 'b2bking' ) );
		}
		if ( null !== $show_at_checkout ) {
			$meta['b2bking_custom_field_add_to_billing'] = $show_at_checkout ? 1 : 0;
		}

		if ( isset( $input['checkout_audiences'] ) || ( true === $show_at_checkout && '' === (string) $current( 'b2bking_custom_field_multiple_groups' ) ) ) {
			$audiences = isset( $input['checkout_audiences'] ) ? (array) $input['checkout_audiences'] : array( 'b2b' );
			$values    = array();
			foreach ( $audiences as $audience ) {
				if ( in_array( $audience, array( 'b2b', 'b2c' ), true ) ) {
					$values[] = 'group_' . $audience;
				} elseif ( 'guests' === $audience ) {
					$values[] = 'group_loggedout';
				} elseif ( 0 !== self::codematrix_b2b_mcp_positive_id( $audience ) && self::codematrix_b2b_mcp_valid_group( self::codematrix_b2b_mcp_positive_id( $audience ) ) ) {
					$values[] = 'group_' . self::codematrix_b2b_mcp_positive_id( $audience );
				} else {
					/* translators: %s: audience */
					return new WP_Error( 'b2bking_mcp_invalid_audience', sprintf( __( 'Invalid checkout audience "%s". Use "b2b", "b2c", "guests" or group IDs.', 'b2bking' ), sanitize_text_field( (string) $audience ) ) );
				}
			}
			$meta['b2bking_custom_field_multiple_groups'] = implode( ',', array_unique( $values ) );
		}

		if ( isset( $input['vat_countries'] ) || ( $is_new && 'billing_vat' === $connection ) || ( isset( $input['billing_connection'] ) && 'billing_vat' === $connection && '' === (string) $current( 'b2bking_custom_field_VAT_countries' ) ) ) {
			$countries = isset( $input['vat_countries'] ) ? array_map( 'strtoupper', (array) $input['vat_countries'] ) : self::codematrix_b2b_mcp_eu_countries();
			$valid     = WC()->countries->get_countries();
			foreach ( $countries as $country ) {
				if ( ! isset( $valid[ $country ] ) ) {
					/* translators: %s: country code */
					return new WP_Error( 'b2bking_mcp_invalid_country', sprintf( __( 'Unknown country code "%s".', 'b2bking' ), sanitize_text_field( $country ) ) );
				}
			}
			$meta['b2bking_custom_field_VAT_countries'] = implode( ',', array_unique( $countries ) );
		}

		if ( isset( $input['placeholder'] ) ) {
			$meta['b2bking_custom_field_field_placeholder'] = sanitize_text_field( $input['placeholder'] );
		}

		if ( $is_new ) {
			$meta += array(
				'b2bking_custom_field_status'             => 1,
				'b2bking_custom_field_required'           => 0,
				'b2bking_custom_field_registration_role'  => 'allroles',
				'b2bking_custom_field_multiple_roles'     => '',
				'b2bking_custom_field_editable'           => 1,
				'b2bking_custom_field_field_placeholder'  => '',
				'b2bking_custom_field_user_choices'       => '',
				'b2bking_custom_field_billing_connection' => $connection,
				'b2bking_custom_field_add_to_billing'     => 0,
				'b2bking_custom_field_required_billing'   => 0,
				'b2bking_custom_field_billing_exclusive'  => 0,
				'b2bking_custom_field_VAT_VIES_validation' => 0,
				'b2bking_custom_field_multiple_groups'    => '',
			);
		} elseif ( empty( $meta ) && ! isset( $input['sort_order'] ) ) {
			return new WP_Error( 'b2bking_mcp_nothing_to_update', __( 'Provide at least one property to update.', 'b2bking' ) );
		}

		return $meta;
	}

	private static function codematrix_b2b_mcp_format_field( $field ) {
		$id         = intval( $field->ID );
		$roles      = self::codematrix_b2b_mcp_field_role_ids( $id );
		$connection = (string) get_post_meta( $id, 'b2bking_custom_field_billing_connection', true );
		$connection = '' === $connection ? 'none' : $connection;

		$choices = (string) get_post_meta( $id, 'b2bking_custom_field_user_choices', true );
		$options = array();
		if ( '' !== trim( $choices ) ) {
			$helper  = b2bking();
			$pieces  = method_exists( $helper, 'escape_user_choices' ) ? explode( ',', $helper->escape_user_choices( $choices ) ) : explode( ',', $choices );
			$pieces  = method_exists( $helper, 'unescape_user_choices' ) ? $helper->unescape_user_choices( $pieces ) : $pieces;
			$options = array_values( array_filter( array_map( 'trim', $pieces ), 'strlen' ) );
		}

		$audiences = array();
		foreach ( array_filter( explode( ',', (string) get_post_meta( $id, 'b2bking_custom_field_multiple_groups', true ) ) ) as $audience ) {
			$audience = trim( $audience );
			if ( 'group_b2b' === $audience || 'group_b2c' === $audience ) {
				$audiences[] = substr( $audience, 6 );
			} elseif ( 'group_loggedout' === $audience ) {
				$audiences[] = 'guests';
			} elseif ( 0 === strpos( $audience, 'group_' ) ) {
				$audiences[] = intval( substr( $audience, 6 ) );
			}
		}

		$data = array(
			'id'                          => $id,
			'label'                       => (string) get_post_meta( $id, 'b2bking_custom_field_field_label', true ),
			'type'                        => (string) get_post_meta( $id, 'b2bking_custom_field_field_type', true ),
			'enabled'                     => 1 === intval( get_post_meta( $id, 'b2bking_custom_field_status', true ) ),
			'required'                    => 1 === intval( get_post_meta( $id, 'b2bking_custom_field_required', true ) ),
			'roles'                       => $roles,
			'editable_after_registration' => 1 === intval( get_post_meta( $id, 'b2bking_custom_field_editable', true ) ),
			'placeholder'                 => (string) get_post_meta( $id, 'b2bking_custom_field_field_placeholder', true ),
			'options'                     => $options,
			'billing_connection'          => $connection,
			'show_at_checkout'            => 1 === intval( get_post_meta( $id, 'b2bking_custom_field_add_to_billing', true ) ),
			'required_at_checkout'        => 1 === intval( get_post_meta( $id, 'b2bking_custom_field_required_billing', true ) ),
			'checkout_only'               => 1 === intval( get_post_meta( $id, 'b2bking_custom_field_billing_exclusive', true ) ),
			'checkout_audiences'          => $audiences,
			'sort_order'                  => intval( $field->menu_order ),
		);

		if ( 'billing_vat' === $connection ) {
			$data['vat'] = array(
				'vies_validation' => 1 === intval( get_post_meta( $id, 'b2bking_custom_field_VAT_VIES_validation', true ) ),
				'countries'       => array_values( array_filter( explode( ',', (string) get_post_meta( $id, 'b2bking_custom_field_VAT_countries', true ) ) ) ),
			);
		}
		if ( 'custom_mapping' === $connection ) {
			$data['custom_meta_key'] = (string) get_post_meta( $id, 'b2bking_custom_field_mapping', true );
		}

		return $data;
	}

	private static function codematrix_b2b_mcp_field_types() {
		return array( 'text', 'textarea', 'number', 'tel', 'select', 'checkbox', 'radio', 'email', 'file', 'date', 'time' );
	}

	/**
	 * Billing connections available through MCP. "custom_mapping" (arbitrary user meta key)
	 * is deliberately excluded so registrants can never be made to write sensitive user meta.
	 */
	private static function codematrix_b2b_mcp_billing_connections() {
		return array( 'none', 'billing_first_name', 'billing_last_name', 'billing_company', 'billing_countrystate', 'billing_country', 'billing_state', 'billing_address_1', 'billing_address_2', 'billing_city', 'billing_postcode', 'billing_phone', 'billing_vat' );
	}

	private static function codematrix_b2b_mcp_eu_countries() {
		return array( 'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE' );
	}

	private static function codematrix_b2b_mcp_role_posts() {
		self::codematrix_b2b_mcp_ensure_post_types();
		return get_posts(
			array(
				'post_type'   => 'b2bking_custom_role',
				'post_status' => 'publish',
				'numberposts' => -1,
				'orderby'     => 'menu_order',
				'order'       => 'ASC',
			)
		);
	}

	private static function codematrix_b2b_mcp_field_posts() {
		self::codematrix_b2b_mcp_ensure_post_types();
		return get_posts(
			array(
				'post_type'   => 'b2bking_custom_field',
				'post_status' => 'publish',
				'numberposts' => -1,
				'orderby'     => 'menu_order',
				'order'       => 'ASC',
			)
		);
	}

	/**
	 * Registration roles a field is shown for: 'all' or a list of role IDs.
	 */
	private static function codematrix_b2b_mcp_field_role_ids( $field_id ) {
		$setting = (string) get_post_meta( $field_id, 'b2bking_custom_field_registration_role', true );
		if ( 'multipleroles' === $setting ) {
			return self::codematrix_b2b_mcp_prefixed_ids( get_post_meta( $field_id, 'b2bking_custom_field_multiple_roles', true ), 'role_' );
		}
		if ( 0 === strpos( $setting, 'role_' ) ) {
			return array( intval( substr( $setting, 5 ) ) );
		}

		return 'all';
	}

	private static function codematrix_b2b_mcp_role_group_id( $role_id ) {
		$group = (string) get_post_meta( $role_id, 'b2bking_custom_role_automatic_approval_group', true );
		return 0 === strpos( $group, 'group_' ) ? intval( substr( $group, 6 ) ) : 0;
	}

	/*
	 * Customers
	 */

	public static function codematrix_b2b_mcp_list_customers( $input = array() ) {
		$input      = wp_parse_args( is_array( $input ) ? $input : array(), array( 'page' => 1, 'per_page' => 20 ) );
		$meta_query = array( 'relation' => 'AND' );

		if ( ! empty( $input['group_id'] ) ) {
			$group_id = self::codematrix_b2b_mcp_positive_id( $input['group_id'] );
			if ( 0 === $group_id || ! self::codematrix_b2b_mcp_valid_group( $group_id ) ) {
				return new WP_Error( 'b2bking_mcp_invalid_group', __( 'A valid published B2BKing group ID is required.', 'b2bking' ) );
			}
			$meta_query[] = array( 'key' => apply_filters( 'b2bking_group_key_name', 'b2bking_customergroup' ), 'value' => (string) $group_id );
			$meta_query[] = array( 'key' => 'b2bking_b2buser', 'value' => 'yes' );
		}
		if ( isset( $input['type'] ) && 'b2b' === $input['type'] ) {
			$meta_query[] = array( 'key' => 'b2bking_b2buser', 'value' => 'yes' );
		} elseif ( isset( $input['type'] ) && 'b2c' === $input['type'] ) {
			$meta_query[] = array(
				'relation' => 'OR',
				array( 'key' => 'b2bking_b2buser', 'value' => 'yes', 'compare' => '!=' ),
				array( 'key' => 'b2bking_b2buser', 'compare' => 'NOT EXISTS' ),
			);
		}
		if ( isset( $input['approval'] ) && 'pending' === $input['approval'] ) {
			$meta_query[] = array( 'key' => 'b2bking_account_approved', 'value' => 'no' );
		}

		$args = array(
			'number'      => intval( $input['per_page'] ),
			'paged'       => intval( $input['page'] ),
			'count_total' => true,
			'orderby'     => 'registered',
			'order'       => 'DESC',
		);
		if ( count( $meta_query ) > 1 ) {
			$args['meta_query'] = $meta_query;
		}
		if ( ! empty( $input['search'] ) ) {
			$args['search']         = '*' . sanitize_text_field( $input['search'] ) . '*';
			$args['search_columns'] = array( 'user_login', 'user_email', 'display_name' );
		}

		$query     = new WP_User_Query( $args );
		$customers = array();
		foreach ( $query->get_results() as $user ) {
			$customers[] = self::codematrix_b2b_mcp_format_customer( $user );
		}

		return array( 'customers' => $customers, 'total' => intval( $query->get_total() ) );
	}

	public static function codematrix_b2b_mcp_get_customer_configuration( $input ) {
		$user = self::codematrix_b2b_mcp_resolve_user( $input );
		if ( is_wp_error( $user ) ) {
			return $user;
		}

		return self::codematrix_b2b_mcp_format_customer( $user, true );
	}

	public static function codematrix_b2b_mcp_assign_customer_group( $input ) {
		$user = self::codematrix_b2b_mcp_resolve_user( $input );
		if ( is_wp_error( $user ) ) {
			return $user;
		}

		$group_id = self::codematrix_b2b_mcp_nonnegative_id( $input['group_id'] );
		if ( 0 === $group_id && ! in_array( $input['group_id'], array( 0, '0' ), true ) ) {
			return new WP_Error( 'b2bking_mcp_invalid_group', __( 'group_id must be 0 or a published group ID.', 'b2bking' ) );
		}
		if ( $group_id > 0 && ! self::codematrix_b2b_mcp_valid_group( $group_id ) ) {
			return new WP_Error( 'b2bking_mcp_invalid_group', __( 'A valid published B2BKing group is required.', 'b2bking' ) );
		}

		/* translators: %d: parent user ID */
		$subaccount = self::codematrix_b2b_mcp_subaccount_error( $user, __( 'This user is a subaccount and uses the group of its parent account (user %d). Change the parent account\'s group instead; its subaccounts follow automatically.', 'b2bking' ) );
		if ( $subaccount ) {
			return $subaccount;
		}

		// Capture the same two-level subaccount hierarchy that update_user_group() updates.
		$affected_subaccounts = array();
		if ( 'no' !== get_option( 'b2bking_enable_parent_account_equivalence', 'yes' ) && method_exists( b2bking(), 'get_user_subaccounts' ) ) {
			$direct_subaccounts = b2bking()->get_user_subaccounts( $user->ID );
			foreach ( $direct_subaccounts as $subaccount_id ) {
				$subaccount_id = self::codematrix_b2b_mcp_positive_id( $subaccount_id );
				if ( $subaccount_id > 0 ) {
					$affected_subaccounts[ $subaccount_id ] = true;
					foreach ( b2bking()->get_user_subaccounts( $subaccount_id ) as $nested_id ) {
						$nested_id = self::codematrix_b2b_mcp_positive_id( $nested_id );
						if ( $nested_id > 0 ) {
							$affected_subaccounts[ $nested_id ] = true;
						}
					}
				}
			}
		}

		if ( 0 === $group_id ) {
			update_user_meta( $user->ID, 'b2bking_b2buser', 'no' );
			b2bking()->update_user_group( $user->ID, 'no' );
		} else {
			update_user_meta( $user->ID, 'b2bking_b2buser', 'yes' );
			b2bking()->update_user_group( $user->ID, $group_id );
		}

		self::codematrix_b2b_mcp_sync_user_wp_roles( $user, $group_id );
		// Invalidate cached group-dependent data even when a persistence check below fails.
		b2bking()->clear_caches_transients( $user->ID );
		$actual_b2b_user = get_user_meta( $user->ID, 'b2bking_b2buser', true );
		$actual_group    = b2bking()->get_user_group( $user->ID );
		$expected_group  = 0 === $group_id ? 'no' : (string) $group_id;
		$partial_changes = array();
		if ( ( 0 === $group_id && 'no' !== $actual_b2b_user ) || ( 0 !== $group_id && 'yes' !== $actual_b2b_user ) || (string) $actual_group !== $expected_group ) {
			$partial_changes['parent'] = array( 'b2b_user' => $actual_b2b_user, 'group_id' => $actual_group );
		}
		foreach ( array_keys( $affected_subaccounts ) as $subaccount_id ) {
			$subaccount_group = b2bking()->get_user_group( $subaccount_id );
			if ( (string) $subaccount_group !== $expected_group ) {
				$partial_changes['subaccounts'][ $subaccount_id ] = array( 'expected_group' => $expected_group, 'actual_group' => $subaccount_group );
			}
		}
		if ( ! empty( $partial_changes ) ) {
			return new WP_Error(
				'b2bking_mcp_persistence_failed',
				__( 'The customer group change could not be verified for the parent account and/or its subaccounts. Review partial_changes before retrying.', 'b2bking' ),
				array( 'user_id' => intval( $user->ID ), 'expected_group' => $expected_group, 'partial_changes' => $partial_changes )
			);
		}
		return self::codematrix_b2b_mcp_format_customer( $user );
	}

	/**
	 * With parent account equivalence on (the default), subaccounts use their top parent account's
	 * group, prices and rules, and wp-admin does not let them be changed directly. Returns a WP_Error
	 * naming the parent for such subaccounts, or null when the user can be changed directly.
	 */
	private static function codematrix_b2b_mcp_subaccount_error( $user, $message ) {
		if ( ! b2bking()->is_subaccount( $user->ID ) || 'no' === get_option( 'b2bking_enable_parent_account_equivalence', 'yes' ) ) {
			return null;
		}

		return new WP_Error( 'b2bking_mcp_subaccount', sprintf( $message, intval( b2bking()->find_first_parent_account( $user->ID ) ) ) );
	}

	public static function codematrix_b2b_mcp_approve_customer( $input ) {
		$user = self::codematrix_b2b_mcp_resolve_user( $input );
		if ( is_wp_error( $user ) ) {
			return $user;
		}

		$subaccount = self::codematrix_b2b_mcp_subaccount_error( $user, __( 'This user is a subaccount and follows the approval and group status of its parent account (user %d). Approve the parent account instead.', 'b2bking' ) );
		if ( $subaccount ) {
			return $subaccount;
		}

		if ( user_can( $user->ID, 'manage_options' ) || user_can( $user->ID, 'manage_woocommerce' ) ) {
			return new WP_Error( 'b2bking_mcp_unsupported_user', __( 'Store managers and administrators cannot be approved through this ability.', 'b2bking' ) );
		}

		// Pending means exactly what the B2BKing admin shows as awaiting approval (registrations and B2B applications).
		if ( 'no' !== get_user_meta( $user->ID, 'b2bking_account_approved', true ) ) {
			return new WP_Error( 'b2bking_mcp_not_pending', __( 'This user is not pending approval. Use assign-customer-group to change the group of an active customer.', 'b2bking' ) );
		}

		if ( isset( $input['group_id'] ) ) {
			$group_id = self::codematrix_b2b_mcp_nonnegative_id( $input['group_id'] );
			if ( 0 === $group_id && ! in_array( $input['group_id'], array( 0, '0' ), true ) ) {
				return new WP_Error( 'b2bking_mcp_invalid_group', __( 'group_id must be 0 or a positive integer group ID.', 'b2bking' ) );
			}
		} else {
			$suggested = (string) get_user_meta( $user->ID, 'b2bking_default_approval_manual', true );
			if ( ! preg_match( '/^group_([0-9]+)$/', $suggested, $matches ) ) {
				return new WP_Error( 'b2bking_mcp_group_required', __( 'The registration role does not pre-select a valid group. Pass group_id (a B2B group ID, or 0 to approve as B2C in hybrid mode).', 'b2bking' ) );
			}
			$group_id = intval( $matches[1] );
		}
		if ( $group_id < 0 ) {
			return new WP_Error( 'b2bking_mcp_invalid_group', __( 'group_id must be 0 or a published group ID.', 'b2bking' ) );
		}
		if ( $group_id > 0 && ! self::codematrix_b2b_mcp_valid_group( $group_id ) ) {
			return new WP_Error( 'b2bking_mcp_invalid_group', __( 'A valid published B2BKing group is required.', 'b2bking' ) );
		}
		// The admin only offers approval as B2C in hybrid mode.
		if ( 0 === $group_id && ( 'hybrid' !== get_option( 'b2bking_plugin_status_setting', 'b2b' ) || ! apply_filters( 'b2bking_allow_approve_b2c', true ) ) ) {
			return new WP_Error( 'b2bking_mcp_b2c_approval_unavailable', __( 'Approving as B2C is only available in hybrid mode. Pass the ID of the B2B group to approve the user into.', 'b2bking' ) );
		}

		// Same steps and order as approving a user in the B2BKing admin.
		if ( $group_id > 0 ) {
			do_action( 'b2bking_account_approved_finish', $user->user_email );
		} else {
			do_action( 'b2bking_approved_user_as_b2c', $user->ID, $user->user_email );
			update_user_meta( $user->ID, 'b2bking_b2b_application_pending', 'no' );
		}

		update_user_meta( $user->ID, 'b2bking_account_approved', 'yes' );
		delete_user_meta( $user->ID, 'b2bking_account_deactivated' );

		if ( $group_id > 0 ) {
			b2bking()->update_user_group( $user->ID, $group_id );
			update_user_meta( $user->ID, 'b2bking_b2buser', 'yes' );
		} else {
			update_user_meta( $user->ID, 'b2bking_b2buser', 'no' );
		}

		self::codematrix_b2b_mcp_sync_user_wp_roles( $user, $group_id );
		// Invalidate cached customer state even when the persistence check below fails.
		b2bking()->clear_caches_transients( $user->ID );
		$actual_approved = get_user_meta( $user->ID, 'b2bking_account_approved', true );
		$actual_b2b_user = get_user_meta( $user->ID, 'b2bking_b2buser', true );
		$actual_group    = b2bking()->get_user_group( $user->ID );
		$deactivated     = get_user_meta( $user->ID, 'b2bking_account_deactivated', true );
		$group_mismatch  = $group_id > 0 && (string) $actual_group !== (string) $group_id;
		if ( 'yes' !== $actual_approved || ( 0 === $group_id && 'no' !== $actual_b2b_user ) || ( 0 !== $group_id && 'yes' !== $actual_b2b_user ) || $group_mismatch || ! empty( $deactivated ) ) {
			return new WP_Error( 'b2bking_mcp_approval_persistence_failed', __( 'The approval state could not be verified. For B2B approvals, the approval email may already have been sent; inspect the customer before retrying.', 'b2bking' ), array( 'user_id' => intval( $user->ID ), 'account_approved' => $actual_approved, 'b2b_user' => $actual_b2b_user, 'group_id' => $actual_group, 'deactivated' => $deactivated, 'approval_email_may_have_been_sent' => $group_id > 0 ) );
		}
		$customer         = self::codematrix_b2b_mcp_format_customer( $user );
		$customer['note'] = $group_id > 0 ? __( 'Approved as B2B. The customer was sent the "account approved" email.', 'b2bking' ) : __( 'Approved as B2C. No approval email is sent for B2C approvals.', 'b2bking' );

		return $customer;
	}

	/**
	 * Keeps the optional WordPress roles mode (b2bking_use_wp_roles) in sync with the group.
	 */
	private static function codematrix_b2b_mcp_sync_user_wp_roles( $user, $group_id ) {
		if ( ! apply_filters( 'b2bking_use_wp_roles', false ) ) {
			return;
		}

		$b2c_role = apply_filters( 'b2bking_b2c_role_name', 'b2bking_role_b2cuser' );
		$user->remove_role( $b2c_role );
		foreach ( array_keys( self::codematrix_b2b_mcp_group_names() ) as $group ) {
			$user->remove_role( 'b2bking_role_' . $group );
		}

		$role = 0 === $group_id ? $b2c_role : 'b2bking_role_' . $group_id;
		$user->add_role( $role );
		// set_role() removes all other roles, so never apply it to administrators or store managers.
		if ( apply_filters( 'b2bking_use_wp_roles_only_b2b', false ) && ! user_can( $user, 'manage_options' ) && ! user_can( $user, 'manage_woocommerce' ) ) {
			$user->set_role( $role );
		}
	}

	private static function codematrix_b2b_mcp_format_customer( $user, $detailed = false ) {
		$group_id = b2bking()->get_user_group( $user->ID );
		$group_id = is_numeric( $group_id ) ? intval( $group_id ) : 0;
		$approval = get_user_meta( $user->ID, 'b2bking_account_approved', true );
		$role     = (string) get_user_meta( $user->ID, 'b2bking_registration_role', true );
		$role_id  = 0 === strpos( $role, 'role_' ) ? intval( substr( $role, 5 ) ) : 0;
		$type     = get_user_meta( $user->ID, 'b2bking_account_type', true );

		$data = array(
			'user_id'              => intval( $user->ID ),
			'email'                => $user->user_email,
			'name'                 => $user->display_name,
			'company'              => (string) get_user_meta( $user->ID, 'billing_company', true ),
			'is_b2b'               => 'yes' === get_user_meta( $user->ID, 'b2bking_b2buser', true ),
			'group_id'             => $group_id,
			'group_name'           => $group_id ? (string) get_post_field( 'post_title', $group_id ) : '',
			'approval_status'      => $approval,
			'pending_approval'     => 'no' === $approval,
			'account_type'         => $type,
			'registration_role_id' => $role_id ? $role_id : null,
			'wp_roles'             => array_values( (array) $user->roles ),
		);

		if ( 'subaccount' === $type ) {
			$data['parent_user_id'] = intval( get_user_meta( $user->ID, 'b2bking_account_parent', true ) );
		}

		if ( ! $detailed ) {
			return $data;
		}

		$suggested = (string) get_user_meta( $user->ID, 'b2bking_default_approval_manual', true );

		$data['registration_role_name']    = $role_id ? (string) get_post_field( 'post_title', $role_id ) : '';
		$data['registered']                = $user->user_registered;
		$data['subaccount_ids']            = array_values( array_map( 'intval', b2bking()->get_user_subaccounts( $user->ID ) ) );
		$data['vat_status']                = (string) get_user_meta( $user->ID, 'b2bking_user_vat_status', true );
		$data['payment_shipping_override'] = 'manual' === get_user_meta( $user->ID, 'b2bking_user_shipping_payment_methods_override', true );
		$data['approval_group_suggestion'] = 0 === strpos( $suggested, 'group_' ) ? intval( substr( $suggested, 6 ) ) : null;
		$data['registration_fields']       = array();

		foreach ( self::codematrix_b2b_mcp_field_posts() as $field ) {
			$value = get_user_meta( $user->ID, 'b2bking_custom_field_' . $field->ID, true );
			if ( '' === $value || null === $value || false === $value ) {
				continue;
			}
			if ( 'file' === get_post_meta( $field->ID, 'b2bking_custom_field_field_type', true ) ) {
				$value = __( '(file uploaded; view it in wp-admin)', 'b2bking' );
			} elseif ( is_array( $value ) ) {
				$value = implode( ', ', array_filter( $value, 'is_scalar' ) );
			} elseif ( ! is_scalar( $value ) ) {
				continue;
			}
			$data['registration_fields'][] = array(
				'field_id' => intval( $field->ID ),
				'label'    => (string) get_post_meta( $field->ID, 'b2bking_custom_field_field_label', true ),
				'value'    => (string) $value,
			);
		}

		return $data;
	}

	private static function codematrix_b2b_mcp_resolve_user( $input ) {
		if ( ! is_array( $input ) ) {
			return new WP_Error( 'b2bking_mcp_invalid_customer_identifier', __( 'Provide exactly one customer identifier: user_id or email.', 'b2bking' ) );
		}

		$has_user_id = array_key_exists( 'user_id', $input );
		$has_email   = array_key_exists( 'email', $input );

		// Count supplied keys, not merely non-empty values: a blank second identifier is still ambiguous input.
		if ( $has_user_id === $has_email ) {
			return new WP_Error( 'b2bking_mcp_invalid_customer_identifier', __( 'Provide exactly one customer identifier: user_id or email, not both.', 'b2bking' ) );
		}

		if ( $has_user_id ) {
			$user_id = self::codematrix_b2b_mcp_positive_id( $input['user_id'] );
			if ( 0 === $user_id ) {
				return new WP_Error( 'b2bking_mcp_invalid_customer_identifier', __( 'user_id must be a positive integer WordPress user ID.', 'b2bking' ) );
			}
			$user = get_user_by( 'id', $user_id );
		} else {
			if ( ! is_string( $input['email'] ) || $input['email'] !== trim( $input['email'] ) ) {
				return new WP_Error( 'b2bking_mcp_invalid_customer_identifier', __( 'email must be a valid email address without surrounding whitespace.', 'b2bking' ) );
			}
			$email = sanitize_email( $input['email'] );
			if ( ! $email || $email !== $input['email'] || ! is_email( $email ) ) {
				return new WP_Error( 'b2bking_mcp_invalid_customer_identifier', __( 'email must be a valid email address.', 'b2bking' ) );
			}
			$user = get_user_by( 'email', $email );
		}

		return $user ? $user : new WP_Error( 'b2bking_mcp_user_not_found', __( 'The requested WordPress user was not found.', 'b2bking' ) );
	}

	/*
	 * Pricing
	 */

	public static function codematrix_b2b_mcp_get_product_pricing( $input = array() ) {
		$input  = wp_parse_args( is_array( $input ) ? $input : array(), array( 'page' => 1, 'per_page' => 10 ) );
		$groups = self::codematrix_b2b_mcp_group_names();

		if ( ! empty( $input['product_ids'] ) ) {
			$ids = self::codematrix_b2b_mcp_positive_ids( $input['product_ids'] );
			if ( false === $ids || empty( $ids ) || count( $ids ) > 20 ) {
				return new WP_Error( 'b2bking_mcp_invalid_product_ids', __( 'Provide between 1 and 20 positive integer product IDs.', 'b2bking' ) );
			}
			$total = count( $ids );
		} else {
			$found = self::codematrix_b2b_mcp_search_products( $input );
			$ids   = $found['ids'];
			$total = $found['total'];
		}

		if ( ! empty( $ids ) ) {
			update_postmeta_cache( $ids );
		}

		// Variations whose SKU or ID matched the search are always included under their parent.
		$matched = empty( $input['product_ids'] ) && ! empty( $input['search'] ) ? self::codematrix_b2b_mcp_matching_variations( $input['search'], $ids ) : array();

		$products  = array();
		$not_found = array();
		foreach ( $ids as $id ) {
			$product = wc_get_product( $id );
			if ( ! $product ) {
				$not_found[] = $id;
				continue;
			}
			$products[] = self::codematrix_b2b_mcp_format_product_pricing( $product, $groups, true, isset( $matched[ $id ] ) ? $matched[ $id ] : array() );
		}

		$result = array(
			'products'        => $products,
			'total'           => intval( $total ),
			'tier_value_type' => self::codematrix_b2b_mcp_tier_value_type(),
			'groups'          => self::codematrix_b2b_mcp_group_list( $groups ),
		);
		if ( ! empty( $not_found ) ) {
			$result['not_found'] = $not_found;
		}

		return $result;
	}

	public static function codematrix_b2b_mcp_set_group_prices( $input ) {
		$groups   = self::codematrix_b2b_mcp_group_names();
		$prepared = array();
		$errors     = array();
		$targets    = array();

		foreach ( (array) $input['items'] as $index => $item ) {
			$product = self::codematrix_b2b_mcp_priceable_product( isset( $item['product_id'] ) ? $item['product_id'] : 0 );
			if ( is_wp_error( $product ) ) {
				$errors[] = self::codematrix_b2b_mcp_item_error( $index, $product );
				continue;
			}

			$group = isset( $item['group_id'] ) ? $item['group_id'] : '';
			if ( is_string( $group ) && 'b2c' === strtolower( trim( $group ) ) ) {
				$group = 'b2c';
			} elseif ( ( is_int( $group ) && $group > 0 ) || ( is_string( $group ) && ctype_digit( $group ) && (int) $group > 0 ) ) {
				$group = (int) $group;
				if ( ! isset( $groups[ $group ] ) ) {
					$errors[] = self::codematrix_b2b_mcp_item_error( $index, new WP_Error( 'b2bking_mcp_invalid_group', __( 'group_id must be a published group ID or "b2c".', 'b2bking' ) ) );
					continue;
				}
			} else {
				$errors[] = self::codematrix_b2b_mcp_item_error( $index, new WP_Error( 'b2bking_mcp_invalid_group', __( 'group_id must be a published group ID or "b2c".', 'b2bking' ) ) );
				continue;
			}

			if ( 'b2c' === $group && ( array_key_exists( 'regular_price', $item ) || array_key_exists( 'sale_price', $item ) ) ) {
				$errors[] = self::codematrix_b2b_mcp_item_error( $index, new WP_Error( 'b2bking_mcp_b2c_prices', __( 'B2C prices are the WooCommerce regular and sale prices; change them with WooCommerce. For "b2c" only tiers can be set.', 'b2bking' ) ) );
				continue;
			}

			// Each item is validated against the stored prices, so one target may appear only once per call.
			$id     = $product->get_id();
			$target = $id . '|' . $group;
			if ( isset( $targets[ $target ] ) ) {
				/* translators: 1: product ID, 2: item index */
				$errors[] = self::codematrix_b2b_mcp_item_error( $index, new WP_Error( 'b2bking_mcp_duplicate_item', sprintf( __( 'Product %1$d and this group_id are already in item %2$d; combine them into one item.', 'b2bking' ), $id, $targets[ $target ] ) ) );
				continue;
			}
			$targets[ $target ] = $index;

			$percentage = 'percentage_discount' === self::codematrix_b2b_mcp_tier_value_type( $id, 0, $product );
			$changes    = self::codematrix_b2b_mcp_prepare_price_changes(
				$item,
				get_post_meta( $id, 'b2bking_regular_product_price_group_' . $group, true ),
				get_post_meta( $id, 'b2bking_sale_product_price_group_' . $group, true ),
				$percentage
			);
			if ( is_wp_error( $changes ) ) {
				$errors[] = self::codematrix_b2b_mcp_item_error( $index, $changes );
				continue;
			}

			$prepared[] = array( 'product' => $product, 'group' => $group, 'changes' => $changes, 'index' => $index );
		}

		if ( ! empty( $errors ) ) {
			return new WP_Error( 'b2bking_mcp_invalid_items', __( 'Nothing was saved because some items are invalid: ', 'b2bking' ) . implode( ' ', $errors ) );
		}

		$results      = array();
		$write_errors = array();
		$touched      = array();
		foreach ( $prepared as $entry ) {
			$id      = $entry['product']->get_id();
			$group   = $entry['group'];
			$changes = $entry['changes'];
			$keys    = array(
				'regular' => 'b2bking_regular_product_price_group_' . $group,
				'sale'    => 'b2bking_sale_product_price_group_' . $group,
				'tiers'   => 'b2bking_product_pricetiers_group_' . $group,
			);

			foreach ( $keys as $change => $key ) {
				if ( ! array_key_exists( $change, $changes ) ) {
					continue;
				}
				if ( '' === $changes[ $change ] ) {
					delete_post_meta( $id, $key );
				} else {
					update_post_meta( $id, $key, $changes[ $change ] );
				}
				$stored  = get_post_meta( $id, $key, true );
				$exists  = metadata_exists( 'post', $id, $key );
				$verified = '' === $changes[ $change ] ? ! $exists : ( $exists && (string) $stored === (string) $changes[ $change ] );
				if ( ! $verified ) {
					$write_errors[] = self::codematrix_b2b_mcp_item_error( $entry['index'], new WP_Error( 'b2bking_mcp_persistence_failed', sprintf( __( 'The %s value for product %d could not be verified after saving.', 'b2bking' ), $change, $id ) ) );
				}
			}

			$touched[ $entry['product']->get_parent_id() ? $entry['product']->get_parent_id() : $id ] = true;
			$results[] = array(
				'product_id'    => $id,
				'group_id'      => $group,
				'regular_price' => self::codematrix_b2b_mcp_price_value( get_post_meta( $id, $keys['regular'], true ) ),
				'sale_price'    => self::codematrix_b2b_mcp_price_value( get_post_meta( $id, $keys['sale'], true ) ),
				'tiers'         => self::codematrix_b2b_mcp_parse_tiers( get_post_meta( $id, $keys['tiers'], true ) ),
			);
		}

		self::codematrix_b2b_mcp_clear_product_caches( array_keys( $touched ) );
		if ( ! empty( $write_errors ) ) {
			return new WP_Error( 'b2bking_mcp_persistence_failed', __( 'Some group price changes could not be verified. Review partial_results before retrying.', 'b2bking' ), array( 'partial_results' => $results, 'errors' => $write_errors ) );
		}

		$result = array(
			'updated'         => count( $results ),
			'results'         => $results,
			'tier_value_type' => self::codematrix_b2b_mcp_tier_value_type(),
		);
		if ( 1 === intval( get_option( 'b2bking_disable_group_tiered_pricing_setting', 0 ) ) ) {
			$result['warning'] = __( 'Group and tiered pricing is disabled in B2BKing > Settings > Other > Components, so these prices are saved but not applied.', 'b2bking' );
		}
		if ( self::codematrix_b2b_mcp_wpml_active() ) {
			$result['note'] = __( 'WPML is active: prices were saved on the given product IDs. If translated products do not copy B2BKing price fields, set prices on the translations too.', 'b2bking' );
		}

		return $result;
	}

	public static function codematrix_b2b_mcp_list_customer_prices( $input ) {
		global $wpdb;

		$user = self::codematrix_b2b_mcp_resolve_user( $input );
		if ( is_wp_error( $user ) ) {
			return $user;
		}

		/* translators: %d: parent user ID */
		$subaccount = self::codematrix_b2b_mcp_subaccount_error( $user, __( 'This user is a subaccount and receives the customer prices of its parent account (user %d). List the parent account\'s prices instead.', 'b2bking' ) );
		if ( $subaccount ) {
			return $subaccount;
		}

		$input    = wp_parse_args( $input, array( 'page' => 1, 'per_page' => 20 ) );
		$per_page = min( 50, max( 1, intval( $input['per_page'] ) ) );
		$offset   = ( max( 1, intval( $input['page'] ) ) - 1 ) * $per_page;
		$keys = array(
			'b2bking_regular_price_user_' . $user->ID,
			'b2bking_sale_price_user_' . $user->ID,
			'b2bking_product_pricetiers_user_' . $user->ID,
		);
		// Numeric logins can be another customer's canonical user-ID suffix.
		if ( ! ctype_digit( (string) $user->user_login ) ) {
			$keys[] = 'b2bking_regular_price_user_' . $user->user_login;
			$keys[] = 'b2bking_sale_price_user_' . $user->user_login;
			$keys[] = 'b2bking_product_pricetiers_user_' . $user->user_login;
		}
		$in       = implode( ',', array_fill( 0, count( $keys ), '%s' ) );
		$where    = $wpdb->prepare( "pm.meta_key IN ($in) AND pm.meta_value != '' AND p.post_type IN ('product','product_variation') AND p.post_status NOT IN ('trash','auto-draft')", $keys ); // phpcs:ignore WordPress.DB.PreparedSQLPlaceholders
		if ( class_exists( 'B2bking_Price_Storage' ) && ! B2bking_Price_Storage::is_standard() ) {
			$storage = B2bking_Price_Storage::query_customer_products( $user->ID, max( 1, intval( $input['page'] ) ), $per_page );
			$total   = $storage['total'];
			$ids     = $storage['products'];
		} else {
			$total = (int) $wpdb->get_var( "SELECT COUNT(DISTINCT p.ID) FROM {$wpdb->posts} p INNER JOIN {$wpdb->postmeta} pm ON pm.post_id = p.ID WHERE $where" ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
			$ids   = array_map( 'intval', (array) $wpdb->get_col( $wpdb->prepare( "SELECT DISTINCT p.ID FROM {$wpdb->posts} p INNER JOIN {$wpdb->postmeta} pm ON pm.post_id = p.ID WHERE $where ORDER BY p.post_title ASC, p.ID ASC LIMIT %d OFFSET %d", $per_page, $offset ) ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		}

		$group_id = b2bking()->get_user_group( $user->ID );
		$prices   = array();
		foreach ( $ids as $id ) {
			$product = wc_get_product( $id );
			if ( ! $product ) {
				continue;
			}
			$customer = b2bking()->get_user_product_prices( $id, $user->ID );
			$prices[] = array(
				'product_id'          => $id,
				'name'                => wp_strip_all_tags( $product->get_name() ),
				'sku'                 => $product->get_sku(),
				'regular_price'       => self::codematrix_b2b_mcp_price_value( $customer['regular'] ),
				'sale_price'          => self::codematrix_b2b_mcp_price_value( $customer['sale'] ),
				'tiers'               => self::codematrix_b2b_mcp_parse_tiers( b2bking()->get_user_product_tiers( $id, $user->ID ) ),
				'group_regular_price' => is_numeric( $group_id ) ? self::codematrix_b2b_mcp_price_value( get_post_meta( $id, 'b2bking_regular_product_price_group_' . $group_id, true ) ) : null,
				'woocommerce_price'   => self::codematrix_b2b_mcp_price_value( get_post_meta( $id, '_regular_price', true ) ),
			);
		}

		return array(
			'user_id'         => intval( $user->ID ),
			'prices'          => $prices,
			'total'           => $total,
			'tier_value_type' => self::codematrix_b2b_mcp_tier_value_type(),
		);
	}

	public static function codematrix_b2b_mcp_set_customer_prices( $input ) {
		$user = self::codematrix_b2b_mcp_resolve_user( $input );
		if ( is_wp_error( $user ) ) {
			return $user;
		}
		if ( ! method_exists( b2bking(), 'set_user_product_prices' ) || ! method_exists( b2bking(), 'set_user_product_tiers' ) ) {
			return new WP_Error( 'b2bking_mcp_unsupported', __( 'Customer price lists require a newer B2BKing version.', 'b2bking' ) );
		}
		/* translators: %d: parent user ID */
		$subaccount = self::codematrix_b2b_mcp_subaccount_error( $user, __( 'This user is a subaccount and receives the customer prices of its parent account (user %d). Set the prices on the parent account instead.', 'b2bking' ) );
		if ( $subaccount ) {
			return $subaccount;
		}

		$prepared = array();
		$errors     = array();
		$targets    = array();

		foreach ( (array) $input['items'] as $index => $item ) {
			$product = self::codematrix_b2b_mcp_priceable_product( isset( $item['product_id'] ) ? $item['product_id'] : 0 );
			if ( is_wp_error( $product ) ) {
				$errors[] = self::codematrix_b2b_mcp_item_error( $index, $product );
				continue;
			}

			// Each item is validated against the stored prices, so one product may appear only once per call.
			$id = $product->get_id();
			if ( isset( $targets[ $id ] ) ) {
				/* translators: 1: product ID, 2: item index */
				$errors[] = self::codematrix_b2b_mcp_item_error( $index, new WP_Error( 'b2bking_mcp_duplicate_item', sprintf( __( 'Product %1$d is already in item %2$d; combine them into one item.', 'b2bking' ), $id, $targets[ $id ] ) ) );
				continue;
			}
			$targets[ $id ] = $index;

			$current    = b2bking()->get_user_product_prices( $id, $user->ID );
			$percentage = 'percentage_discount' === self::codematrix_b2b_mcp_tier_value_type( $id, $user->ID, $product );
			$changes    = self::codematrix_b2b_mcp_prepare_price_changes( $item, $current['regular'], $current['sale'], $percentage );
			if ( is_wp_error( $changes ) ) {
				$errors[] = self::codematrix_b2b_mcp_item_error( $index, $changes );
				continue;
			}

			$prepared[] = array( 'product' => $product, 'changes' => $changes, 'current' => $current, 'index' => $index );
		}

		if ( ! empty( $errors ) ) {
			return new WP_Error( 'b2bking_mcp_invalid_items', __( 'Nothing was saved because some items are invalid: ', 'b2bking' ) . implode( ' ', $errors ) );
		}

		$results      = array();
		$write_errors = array();
		$touched      = array();
		foreach ( $prepared as $entry ) {
			$id      = $entry['product']->get_id();
			$changes = $entry['changes'];
			$prices_saved = true;
			$tiers_saved  = true;

			if ( array_key_exists( 'regular', $changes ) || array_key_exists( 'sale', $changes ) ) {
				$prices_saved = b2bking()->set_user_product_prices(
					$id,
					$user->ID,
					array_key_exists( 'regular', $changes ) ? $changes['regular'] : $entry['current']['regular'],
					array_key_exists( 'sale', $changes ) ? $changes['sale'] : $entry['current']['sale']
				);
			}
			if ( array_key_exists( 'tiers', $changes ) ) {
				$tiers_saved = b2bking()->set_user_product_tiers( $id, $user->ID, self::codematrix_b2b_mcp_tiers_for_helper( $changes['tiers'] ) );
			}

			$prices = b2bking()->get_user_product_prices( $id, $user->ID );
			$tiers  = b2bking()->get_user_product_tiers( $id, $user->ID );
			if ( ! $prices_saved || ! $tiers_saved ) {
				$write_errors[] = self::codematrix_b2b_mcp_item_error( $entry['index'], new WP_Error( 'b2bking_mcp_persistence_failed', sprintf( __( 'Customer prices or tiers for product %d could not be verified after saving.', 'b2bking' ), $id ) ) );
			}

			$results[] = array(
				'product_id'    => $id,
				'regular_price' => self::codematrix_b2b_mcp_price_value( $prices['regular'] ),
				'sale_price'    => self::codematrix_b2b_mcp_price_value( $prices['sale'] ),
				'tiers'         => self::codematrix_b2b_mcp_parse_tiers( $tiers ),
			);

			$touched[ $entry['product']->get_parent_id() ? $entry['product']->get_parent_id() : $id ] = true;
		}

		self::codematrix_b2b_mcp_clear_product_caches( array_keys( $touched ) );
		if ( ! empty( $write_errors ) ) {
			return new WP_Error( 'b2bking_mcp_persistence_failed', __( 'Some customer price changes could not be verified. Review partial_results before retrying.', 'b2bking' ), array( 'partial_results' => $results, 'errors' => $write_errors ) );
		}

		return array(
			'user_id'         => intval( $user->ID ),
			'updated'         => count( $results ),
			'results'         => $results,
			'tier_value_type' => self::codematrix_b2b_mcp_tier_value_type(),
		);
	}

	/**
	 * Validates regular/sale/tiers of one item and returns the values to store
	 * ('' clears). Keys are only present for supplied fields.
	 */
	private static function codematrix_b2b_mcp_prepare_price_changes( $item, $current_regular, $current_sale, $percentage ) {
		$changes = array();

		foreach ( array( 'regular' => 'regular_price', 'sale' => 'sale_price' ) as $change => $property ) {
			if ( ! array_key_exists( $property, $item ) ) {
				continue;
			}
			if ( null === $item[ $property ] || '' === $item[ $property ] ) {
				$changes[ $change ] = '';
				continue;
			}
			if ( ! is_numeric( $item[ $property ] ) || floatval( $item[ $property ] ) <= 0 ) {
				/* translators: %s: property name */
				return new WP_Error( 'b2bking_mcp_invalid_price', sprintf( __( '%s must be greater than 0 (use null to clear it).', 'b2bking' ), $property ) );
			}
			$changes[ $change ] = wc_format_decimal( $item[ $property ] );
		}

		$regular = array_key_exists( 'regular', $changes ) ? $changes['regular'] : $current_regular;
		$sale    = array_key_exists( 'sale', $changes ) ? $changes['sale'] : $current_sale;
		if ( '' !== (string) $sale && '' === (string) $regular && ( array_key_exists( 'sale', $changes ) || array_key_exists( 'regular', $changes ) ) ) {
			return new WP_Error( 'b2bking_mcp_sale_without_regular', __( 'A sale price requires a regular price. Provide both prices or clear the sale price when clearing the regular price.', 'b2bking' ) );
		}
		if ( '' !== (string) $regular && '' !== (string) $sale && b2bking()->tofloat( $sale ) >= b2bking()->tofloat( $regular ) ) {
			return new WP_Error( 'b2bking_mcp_invalid_sale_price', __( 'The sale price must be lower than the regular price.', 'b2bking' ) );
		}

		if ( array_key_exists( 'tiers', $item ) ) {
			$tiers = self::codematrix_b2b_mcp_build_tiers( $item['tiers'], $percentage );
			if ( is_wp_error( $tiers ) ) {
				return $tiers;
			}
			$changes['tiers'] = $tiers;
		}

		if ( empty( $changes ) ) {
			return new WP_Error( 'b2bking_mcp_nothing_to_update', __( 'Provide regular_price, sale_price and/or tiers.', 'b2bking' ) );
		}

		return $changes;
	}

	/**
	 * Converts tier input into B2BKing's "quantity:value;" format ('' when empty).
	 */
	private static function codematrix_b2b_mcp_build_tiers( $tiers, $percentage ) {
		if ( empty( $tiers ) ) {
			return '';
		}

		$clean = array();
		foreach ( (array) $tiers as $tier ) {
			$quantity = isset( $tier['quantity'] ) ? floatval( $tier['quantity'] ) : 0;
			$value    = isset( $tier['value'] ) ? $tier['value'] : ( isset( $tier['price'] ) ? $tier['price'] : null );
			if ( $quantity <= 0 ) {
				return new WP_Error( 'b2bking_mcp_invalid_tier', __( 'Each tier needs a quantity greater than 0.', 'b2bking' ) );
			}
			$quantity_key = wc_format_decimal( $quantity );
			if ( (float) $quantity_key <= 0 ) {
				return new WP_Error( 'b2bking_mcp_invalid_tier', __( 'Tier quantity is below the store precision and cannot be stored.', 'b2bking' ) );
			}
			if ( array_key_exists( $quantity_key, $clean ) ) {
				return new WP_Error( 'b2bking_mcp_duplicate_tier', __( 'Tier quantities must be unique after WooCommerce decimal normalization.', 'b2bking' ) );
			}
			if ( ! is_numeric( $value ) || floatval( $value ) <= 0 ) {
				return new WP_Error( 'b2bking_mcp_invalid_tier', __( 'Each tier needs a value greater than 0.', 'b2bking' ) );
			}
			if ( $percentage && floatval( $value ) >= 100 ) {
				return new WP_Error( 'b2bking_mcp_invalid_tier', __( 'This store uses percentage tiers, so tier values are discounts and must be below 100.', 'b2bking' ) );
			}
			$clean[ $quantity_key ] = wc_format_decimal( $value );
		}

		uksort(
			$clean,
			function ( $a, $b ) {
				return floatval( $a ) < floatval( $b ) ? -1 : ( floatval( $a ) > floatval( $b ) ? 1 : 0 );
			}
		);

		$string = '';
		foreach ( $clean as $quantity => $value ) {
			$string .= $quantity . ':' . $value . ';';
		}

		return $string;
	}

	private static function codematrix_b2b_mcp_tiers_for_helper( $tiers ) {
		$list = array();
		foreach ( self::codematrix_b2b_mcp_parse_tiers( $tiers ) as $tier ) {
			$list[] = array( 'quantity' => $tier['quantity'], 'price' => $tier['value'] );
		}

		return $list;
	}

	private static function codematrix_b2b_mcp_parse_tiers( $raw ) {
		$tiers = array();
		foreach ( array_filter( explode( ';', (string) $raw ) ) as $tier ) {
			$parts = explode( ':', $tier );
			if ( count( $parts ) < 2 || '' === trim( $parts[0] ) || '' === trim( $parts[1] ) ) {
				continue;
			}
			$tiers[] = array(
				'quantity' => self::codematrix_b2b_mcp_decimal( b2bking()->tofloat( $parts[0] ) ),
				'value'    => self::codematrix_b2b_mcp_decimal( b2bking()->tofloat( $parts[1] ) ),
			);
		}

		return $tiers;
	}

	private static function codematrix_b2b_mcp_format_product_pricing( $product, $groups, $with_variations, $matched_variations = array() ) {
		$id   = $product->get_id();
		$data = array(
			'id'                        => $id,
			'name'                      => wp_strip_all_tags( $product->get_name() ),
			'sku'                       => $product->get_sku(),
			'type'                      => $product->get_type(),
			'status'                    => get_post_status( $id ),
			'parent_id'                 => $product->get_parent_id() ? $product->get_parent_id() : null,
			'woocommerce_regular_price' => self::codematrix_b2b_mcp_price_value( get_post_meta( $id, '_regular_price', true ) ),
			'woocommerce_sale_price'    => self::codematrix_b2b_mcp_price_value( get_post_meta( $id, '_sale_price', true ) ),
		);

		if ( $product->is_type( array( 'variable', 'variable-subscription' ) ) ) {
			$children                 = self::codematrix_b2b_mcp_variation_ids( $id );
			$data['variations_total'] = count( $children );
			$data['note']             = __( 'Variable products are priced per variation; use the variation IDs.', 'b2bking' );
			if ( $with_variations ) {
				$matched            = array_values( array_intersect( array_map( 'intval', $matched_variations ), $children ) );
				$data['variations'] = array();
				$visible            = array_slice( array_values( array_unique( array_merge( $matched, $children ) ) ), 0, 25 );
				if ( ! empty( $matched ) ) {
					$data['matched_variation_ids'] = $matched;
				}
				if ( count( $children ) > count( $visible ) ) {
					/* translators: %d: number of variations shown */
					$data['note'] .= ' ' . sprintf( __( 'Only %d variations are listed; request others with product_ids.', 'b2bking' ), count( $visible ) );
				}
				if ( ! empty( $visible ) ) {
					update_postmeta_cache( $visible );
				}
				foreach ( $visible as $child_id ) {
					$child = wc_get_product( $child_id );
					if ( $child ) {
						$data['variations'][] = self::codematrix_b2b_mcp_format_product_pricing( $child, $groups, false );
					}
				}
			}
			return $data;
		}

		if ( $product->is_type( 'grouped' ) ) {
			$data['note'] = __( 'Grouped products have no price of their own; price their child products.', 'b2bking' );
			return $data;
		}

		$data['group_prices'] = array();
		foreach ( $groups as $group_id => $group_name ) {
			$regular = self::codematrix_b2b_mcp_price_value( get_post_meta( $id, 'b2bking_regular_product_price_group_' . $group_id, true ) );
			$sale    = self::codematrix_b2b_mcp_price_value( get_post_meta( $id, 'b2bking_sale_product_price_group_' . $group_id, true ) );
			$tiers   = self::codematrix_b2b_mcp_parse_tiers( get_post_meta( $id, 'b2bking_product_pricetiers_group_' . $group_id, true ) );
			if ( null === $regular && null === $sale && empty( $tiers ) ) {
				continue;
			}
			$data['group_prices'][] = array(
				'group_id'      => $group_id,
				'group_name'    => $group_name,
				'regular_price' => $regular,
				'sale_price'    => $sale,
				'tiers'         => $tiers,
			);
		}
		$data['b2c_tiers'] = self::codematrix_b2b_mcp_parse_tiers( get_post_meta( $id, 'b2bking_product_pricetiers_group_b2c', true ) );

		$customers = array();
		foreach ( (array) get_post_meta( $id ) as $key => $values ) {
			if ( preg_match( '/^b2bking_(?:regular_price|sale_price|product_pricetiers)_user_(.+)$/', $key, $match ) && '' !== (string) reset( $values ) ) {
				// Older price lists are keyed by username instead of user ID; count each customer once.
				$user = is_numeric( $match[1] ) ? false : get_user_by( 'login', $match[1] );
				$customers[ $user ? intval( $user->ID ) : $match[1] ] = true;
			}
		}
		$data['customer_price_count'] = count( $customers );

		return $data;
	}

	/**
	 * Products matching a search or category, using direct queries so storefront
	 * visibility filters of B2BKing or other plugins cannot hide products from the admin.
	 */
	private static function codematrix_b2b_mcp_search_products( $input ) {
		global $wpdb;

		$per_page = min( 20, max( 1, intval( $input['per_page'] ) ) );
		$offset   = ( max( 1, intval( $input['page'] ) ) - 1 ) * $per_page;
		$join     = '';
		$where    = array( "p.post_type = 'product'", "p.post_status NOT IN ('trash','auto-draft')" );

		$excluded = array_filter( array( intval( get_option( 'b2bking_offer_product_id_setting', 0 ) ), intval( get_option( 'b2bking_credit_product_id_setting', 0 ) ) ) );
		if ( ! empty( $excluded ) ) {
			$where[] = 'p.ID NOT IN (' . implode( ',', array_map( 'intval', $excluded ) ) . ')';
		}

		if ( ! empty( $input['search'] ) ) {
			$search  = sanitize_text_field( $input['search'] );
			$like    = '%' . $wpdb->esc_like( $search ) . '%';
			$join   .= " LEFT JOIN {$wpdb->postmeta} sku ON sku.post_id = p.ID AND sku.meta_key = '_sku'";
			$where[] = $wpdb->prepare(
				"(p.post_title LIKE %s OR sku.meta_value LIKE %s OR p.ID = %d OR p.ID IN (SELECT v.post_parent FROM {$wpdb->posts} v LEFT JOIN {$wpdb->postmeta} vs ON vs.post_id = v.ID AND vs.meta_key = '_sku' WHERE v.post_type = 'product_variation' AND (vs.meta_value LIKE %s OR v.ID = %d)))",
				$like,
				$like,
				absint( $search ),
				$like,
				absint( $search )
			);
		}

		if ( ! empty( $input['category_id'] ) ) {
			$category = self::codematrix_b2b_mcp_positive_id( $input['category_id'] );
			if ( 0 === $category || ! term_exists( $category, 'product_cat' ) ) {
				return array( 'ids' => array(), 'total' => 0 );
			}
			$children = get_term_children( $category, 'product_cat' );
			$terms    = array_map( 'intval', array_merge( array( $category ), is_wp_error( $children ) ? array() : $children ) );
			$join    .= " INNER JOIN {$wpdb->term_relationships} tr ON tr.object_id = p.ID INNER JOIN {$wpdb->term_taxonomy} tt ON tt.term_taxonomy_id = tr.term_taxonomy_id AND tt.taxonomy = 'product_cat'";
			$where[]  = 'tt.term_id IN (' . implode( ',', $terms ) . ')';
		}

		$where = implode( ' AND ', $where );
		$total = (int) $wpdb->get_var( "SELECT COUNT(DISTINCT p.ID) FROM {$wpdb->posts} p $join WHERE $where" ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		$ids   = $wpdb->get_col( $wpdb->prepare( "SELECT DISTINCT p.ID FROM {$wpdb->posts} p $join WHERE $where ORDER BY p.post_title ASC, p.ID ASC LIMIT %d OFFSET %d", $per_page, $offset ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared

		return array( 'ids' => array_map( 'intval', $ids ), 'total' => $total );
	}

	/**
	 * Variations of the given parents whose SKU or ID matches the search, as parent ID => variation IDs.
	 */
	private static function codematrix_b2b_mcp_matching_variations( $search, $parent_ids ) {
		global $wpdb;

		$parent_ids = array_filter( array_map( 'intval', (array) $parent_ids ) );
		if ( empty( $parent_ids ) ) {
			return array();
		}

		$search = sanitize_text_field( $search );
		$rows   = $wpdb->get_results(
			$wpdb->prepare(
				"SELECT v.ID, v.post_parent FROM {$wpdb->posts} v LEFT JOIN {$wpdb->postmeta} vs ON vs.post_id = v.ID AND vs.meta_key = '_sku' WHERE v.post_type = 'product_variation' AND v.post_status IN ('publish','private') AND v.post_parent IN (" . implode( ',', $parent_ids ) . ') AND (vs.meta_value LIKE %s OR v.ID = %d) ORDER BY v.menu_order ASC, v.ID ASC LIMIT 200', // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
				'%' . $wpdb->esc_like( $search ) . '%',
				absint( $search )
			)
		);

		$matched = array();
		foreach ( (array) $rows as $row ) {
			$matched[ intval( $row->post_parent ) ][] = intval( $row->ID );
		}

		return $matched;
	}

	private static function codematrix_b2b_mcp_variation_ids( $product_id ) {
		global $wpdb;

		return array_map(
			'intval',
			$wpdb->get_col(
				$wpdb->prepare(
					"SELECT ID FROM {$wpdb->posts} WHERE post_parent = %d AND post_type = 'product_variation' AND post_status IN ('publish','private') ORDER BY menu_order ASC, ID ASC",
					$product_id
				)
			)
		);
	}

	/**
	 * Returns a product whose own price fields can hold B2BKing prices, or WP_Error.
	 */
	private static function codematrix_b2b_mcp_priceable_product( $product_id ) {
		$product_id = intval( $product_id );
		$product    = $product_id ? wc_get_product( $product_id ) : false;
		if ( ! $product ) {
			/* translators: %d: product ID */
			return new WP_Error( 'b2bking_mcp_invalid_product', sprintf( __( 'Product %d does not exist.', 'b2bking' ), $product_id ) );
		}

		$system = array( intval( get_option( 'b2bking_offer_product_id_setting', 0 ) ), intval( get_option( 'b2bking_credit_product_id_setting', 0 ) ) );
		if ( in_array( $product_id, $system, true ) || '1' === get_post_meta( $product_id, '_b2bking_system_product', true ) ) {
			/* translators: %d: product ID */
			return new WP_Error( 'b2bking_mcp_system_product', sprintf( __( 'Product %d is an internal B2BKing product and cannot be priced.', 'b2bking' ), $product_id ) );
		}

		if ( $product->is_type( array( 'variable', 'variable-subscription', 'grouped' ) ) ) {
			$children = self::codematrix_b2b_mcp_variation_ids( $product_id );
			/* translators: 1: product ID, 2: variation IDs */
			return new WP_Error( 'b2bking_mcp_parent_product', sprintf( __( 'Product %1$d has no price of its own; set prices on its variations or child products (%2$s).', 'b2bking' ), $product_id, $children ? implode( ', ', array_slice( $children, 0, 20 ) ) : '-' ) );
		}

		if ( ! current_user_can( 'edit_post', $product_id ) ) {
			/* translators: %d: product ID */
			return new WP_Error( 'b2bking_mcp_forbidden_product', sprintf( __( 'You are not allowed to edit product %d.', 'b2bking' ), $product_id ) );
		}

		return $product;
	}

	private static function codematrix_b2b_mcp_item_error( $index, $error ) {
		/* translators: 1: item index, 2: error message */
		return sprintf( __( 'Item %1$d: %2$s', 'b2bking' ), intval( $index ), $error->get_error_message() );
	}

	private static function codematrix_b2b_mcp_clear_product_caches( $product_ids ) {
		if ( empty( $product_ids ) ) {
			return;
		}

		foreach ( $product_ids as $product_id ) {
			if ( function_exists( 'wc_delete_product_transients' ) ) {
				wc_delete_product_transients( $product_id );
			}
		}

		b2bking()->clear_caches_transients();
	}

	private static function codematrix_b2b_mcp_tier_value_type( $product_id = 0, $user_id = 0, $product = null ) {
		$percentage = (bool) apply_filters(
			'b2bking_use_percentage_tiered_pricing',
			1 === intval( get_option( 'b2bking_enter_percentage_tiered_setting', 0 ) ),
			intval( $product_id ),
			intval( $user_id )
		);
		if ( $percentage && $product instanceof WC_Product ) {
			$percentage = ! (bool) apply_filters( 'b2bking_tiered_price_percentage_substracts_flat_value', false, $product );
		}
		return $percentage ? 'percentage_discount' : 'price';
	}

	/**
	 * Stored price as a normalized decimal string ("12.5"), or null when empty. Strings avoid
	 * float noise such as 0.69999999999999996 on servers with a high serialize_precision.
	 */
	private static function codematrix_b2b_mcp_price_value( $value ) {
		if ( null === $value || '' === trim( (string) $value ) ) {
			return null;
		}

		return self::codematrix_b2b_mcp_decimal( b2bking()->tofloat( $value ) );
	}

	private static function codematrix_b2b_mcp_decimal( $value ) {
		return wc_format_decimal( floatval( $value ), false, true );
	}

	/*
	 * Visibility
	 */

	public static function codematrix_b2b_mcp_get_visibility( $input = array() ) {
		$input    = wp_parse_args( is_array( $input ) ? $input : array(), array( 'object_type' => 'category', 'page' => 1, 'per_page' => 50 ) );
		$groups   = self::codematrix_b2b_mcp_group_names();
		$taxonomy = self::codematrix_b2b_mcp_visibility_taxonomy();
		$items    = array();

		if ( 'product' === $input['object_type'] ) {
			if ( empty( $input['ids'] ) ) {
				return new WP_Error( 'b2bking_mcp_ids_required', __( 'Provide product ids to read product visibility.', 'b2bking' ) );
			}
			$product_ids = self::codematrix_b2b_mcp_positive_ids( $input['ids'] );
			if ( false === $product_ids ) {
				return new WP_Error( 'b2bking_mcp_invalid_ids', __( 'All product IDs must be positive integers.', 'b2bking' ) );
			}
			$total = 0;
			foreach ( $product_ids as $product_id ) {
				if ( 'product' !== get_post_type( $product_id ) ) {
					continue;
				}
				$manual = 'manual' === get_post_meta( $product_id, 'b2bking_product_visibility_override', true );
				$item   = array(
					'id'           => $product_id,
					'name'         => wp_strip_all_tags( get_post_field( 'post_title', $product_id ) ),
					'mode'         => $manual ? 'manual_override' : 'inherit_from_categories',
					'category_ids' => self::codematrix_b2b_mcp_product_category_ids( $product_id ),
				);
				$item  += $manual ? self::codematrix_b2b_mcp_stored_visibility( 'post', $product_id, $groups ) : self::codematrix_b2b_mcp_visibility_flags( self::codematrix_b2b_mcp_effective_product_visibility( $product_id, $groups ), $groups );
				$items[] = $item;
				$total++;
			}
		} else {
			$args = array(
				'taxonomy'                       => $taxonomy,
				'hide_empty'                     => false,
				'orderby'                        => 'name',
				'b2bking_visibility_cache_build' => true, // B2BKing's own flag: skip storefront category restrictions.
			);
			if ( ! empty( $input['ids'] ) ) {
				$category_ids = self::codematrix_b2b_mcp_positive_ids( $input['ids'] );
				if ( false === $category_ids ) {
					return new WP_Error( 'b2bking_mcp_invalid_ids', __( 'All category IDs must be positive integers.', 'b2bking' ) );
				}
				$args['include'] = $category_ids;
				$total           = count( $args['include'] );
			} else {
				$args['number'] = intval( $input['per_page'] );
				$args['offset'] = ( intval( $input['page'] ) - 1 ) * intval( $input['per_page'] );
				$total          = wp_count_terms( array( 'taxonomy' => $taxonomy, 'hide_empty' => false, 'b2bking_visibility_cache_build' => true ) );
				$total          = is_wp_error( $total ) ? 0 : intval( $total );
			}
			$terms = get_terms( $args );
			foreach ( is_wp_error( $terms ) ? array() : $terms as $term ) {
				$item    = array(
					'id'            => intval( $term->term_id ),
					'name'          => $term->name,
					'parent'        => intval( $term->parent ),
					'product_count' => intval( $term->count ),
				);
				$item   += self::codematrix_b2b_mcp_stored_visibility( 'term', $term->term_id, $groups );
				$users   = (string) get_term_meta( $term->term_id, 'b2bking_category_users_textarea', true );
				if ( '' !== trim( $users ) ) {
					$item['also_visible_to_users'] = $users;
				}
				$items[] = $item;
			}
		}

		return array(
			'object_type'          => 'product' === $input['object_type'] ? 'product' : 'category',
			'items'                => $items,
			'total'                => $total,
			'visibility_enforced'  => 1 !== intval( get_option( 'b2bking_all_products_visible_all_users_setting', 1 ) ) && 1 !== intval( get_option( 'b2bking_disable_visibility_setting', 0 ) ),
			'hidden_has_priority'  => 1 === intval( get_option( 'b2bking_hidden_has_priority_setting', 0 ) ),
			'groups'               => self::codematrix_b2b_mcp_group_list( $groups ),
		);
	}

	public static function codematrix_b2b_mcp_set_visibility( $input ) {
		$groups   = self::codematrix_b2b_mcp_group_names();
		$taxonomy = self::codematrix_b2b_mcp_visibility_taxonomy();
		$type = 'product' === $input['object_type'] ? 'product' : 'category';
		$ids  = self::codematrix_b2b_mcp_positive_ids( $input['ids'] );
		if ( false === $ids || empty( $ids ) ) {
			return new WP_Error( 'b2bking_mcp_invalid_ids', __( 'ids must be a non-empty list of positive integer IDs.', 'b2bking' ) );
		}
		$inherit_requested = true === self::codematrix_b2b_mcp_bool_input( $input, 'inherit_from_categories' );
		if ( 'category' === $type && $inherit_requested ) {
			return new WP_Error( 'b2bking_mcp_invalid_inheritance', __( 'inherit_from_categories is available for products only.', 'b2bking' ) );
		}
		$inherit = 'product' === $type && $inherit_requested;

		// Audience changes as meta key => 1/0.
		$changes = array();
		foreach ( array( 'guests' => 'b2bking_group_0', 'b2c' => 'b2bking_group_b2c' ) as $property => $key ) {
			$value = self::codematrix_b2b_mcp_bool_input( $input, $property );
			if ( null !== $value ) {
				$changes[ $key ] = $value ? 1 : 0;
			}
		}
		$all_groups = self::codematrix_b2b_mcp_bool_input( $input, 'all_groups' );
		if ( null !== $all_groups ) {
			foreach ( array_keys( $groups ) as $group_id ) {
				$changes[ 'b2bking_group_' . $group_id ] = $all_groups ? 1 : 0;
			}
		}
		$normalized_group_lists = array();
		foreach ( array( 'show_to_groups', 'hide_from_groups' ) as $property ) {
			$normalized = isset( $input[ $property ] ) ? self::codematrix_b2b_mcp_positive_ids( $input[ $property ] ) : array();
			if ( false === $normalized ) {
				return new WP_Error( 'b2bking_mcp_invalid_group', sprintf( __( '%s must contain only positive integer group IDs.', 'b2bking' ), $property ) );
			}
			$normalized_group_lists[ $property ] = $normalized;
		}
		foreach ( array( 'show_to_groups' => 1, 'hide_from_groups' => 0 ) as $property => $value ) {
			foreach ( $normalized_group_lists[ $property ] as $group_id ) {
				if ( ! isset( $groups[ $group_id ] ) ) {
					/* translators: %d: group ID */
					return new WP_Error( 'b2bking_mcp_invalid_group', sprintf( __( 'Group %d does not exist.', 'b2bking' ), $group_id ) );
				}
				if ( 0 === $value && in_array( $group_id, $normalized_group_lists['show_to_groups'], true ) ) {
					/* translators: %d: group ID */
					return new WP_Error( 'b2bking_mcp_conflict', sprintf( __( 'Group %d is in both show_to_groups and hide_from_groups.', 'b2bking' ), $group_id ) );
				}
				$changes[ 'b2bking_group_' . $group_id ] = $value;
			}
		}

		if ( $inherit && ! empty( $changes ) ) {
			return new WP_Error( 'b2bking_mcp_conflicting_visibility', __( 'inherit_from_categories cannot be combined with explicit visibility settings.', 'b2bking' ) );
		}
		if ( empty( $changes ) && ! $inherit ) {
			return new WP_Error( 'b2bking_mcp_nothing_to_update', __( 'Provide guests, b2c, all_groups, show_to_groups or hide_from_groups (or inherit_from_categories for products).', 'b2bking' ) );
		}

		// Validate every object before writing.
		foreach ( $ids as $id ) {
			if ( 'category' === $type ) {
				$term = get_term( $id, $taxonomy );
				if ( ! $term || is_wp_error( $term ) ) {
					/* translators: %d: category ID */
					return new WP_Error( 'b2bking_mcp_invalid_category', sprintf( __( 'Product category %d does not exist.', 'b2bking' ), $id ) );
				}
				if ( ! current_user_can( 'edit_term', $id ) ) {
					/* translators: %d: category ID */
					return new WP_Error( 'b2bking_mcp_forbidden_category', sprintf( __( 'You are not allowed to edit category %d.', 'b2bking' ), $id ) );
				}
			} elseif ( 'product' !== get_post_type( $id ) || ! current_user_can( 'edit_post', $id ) ) {
				/* translators: %d: product ID */
				return new WP_Error( 'b2bking_mcp_invalid_product', sprintf( __( 'Product %d does not exist or cannot be edited (use parent product IDs, not variations).', 'b2bking' ), $id ) );
			}
		}

		$notes        = array();
		$write_errors = array();
		foreach ( $ids as $id ) {
			if ( 'category' === $type ) {
				foreach ( $changes as $key => $value ) {
					update_term_meta( $id, $key, $value );
					if ( (string) get_term_meta( $id, $key, true ) !== (string) $value ) {
						$write_errors[] = sprintf( __( 'Category %1$d: visibility value %2$s could not be verified after saving.', 'b2bking' ), $id, $key );
					}
				}
				$write_errors = array_merge( $write_errors, self::codematrix_b2b_mcp_sync_wpml_term_visibility( $id, $changes ) );
				continue;
			}

			if ( $inherit ) {
				update_post_meta( $id, 'b2bking_product_visibility_override', 'default' );
				if ( 'default' !== get_post_meta( $id, 'b2bking_product_visibility_override', true ) ) {
					$write_errors[] = sprintf( __( 'Product %d: category inheritance could not be verified after saving.', 'b2bking' ), $id );
				}
				$write_errors = array_merge( $write_errors, self::codematrix_b2b_mcp_sync_wpml_product_visibility( $id, array( 'b2bking_product_visibility_override' => 'default' ) ) );
				continue;
			}

			$meta = $changes;
			if ( 'manual' !== get_post_meta( $id, 'b2bking_product_visibility_override', true ) ) {
				// First manual override: keep audiences that are not mentioned as they were through the categories.
				$effective = self::codematrix_b2b_mcp_effective_product_visibility( $id, $groups );
				foreach ( $effective as $key => $visible ) {
					if ( ! array_key_exists( $key, $meta ) ) {
						$meta[ $key ] = $visible ? 1 : 0;
					}
				}
				/* translators: %d: product ID */
				$notes[] = sprintf( __( 'Product %d now uses a manual visibility override; audiences you did not specify keep the visibility they had through its categories.', 'b2bking' ), $id );
			}
			$meta['b2bking_product_visibility_override'] = 'manual';
			foreach ( $meta as $key => $value ) {
				update_post_meta( $id, $key, $value );
				if ( (string) get_post_meta( $id, $key, true ) !== (string) $value ) {
					$write_errors[] = sprintf( __( 'Product %1$d: visibility value %2$s could not be verified after saving.', 'b2bking' ), $id, $key );
				}
			}
			$write_errors = array_merge( $write_errors, self::codematrix_b2b_mcp_sync_wpml_product_visibility( $id, $meta ) );
		}

		b2bking()->clear_caches_transients();

		$result = self::codematrix_b2b_mcp_get_visibility( array( 'object_type' => $type, 'ids' => array_slice( $ids, 0, 50 ) ) );
		if ( ! empty( $write_errors ) ) {
			return new WP_Error( 'b2bking_mcp_persistence_failed', __( 'Some visibility changes could not be verified. Review partial_results before retrying.', 'b2bking' ), array( 'partial_results' => $result, 'errors' => $write_errors ) );
		}
		if ( ! $result['visibility_enforced'] ) {
			$notes[] = __( 'Visibility control is currently off (all products visible), so these settings are saved but take effect only after update-store-configuration all_products_visible=false.', 'b2bking' );
		}
		$notes[]         = __( 'Ask the merchant to purge page caches and test with an account of each affected audience.', 'b2bking' );
		$result['notes'] = $notes;

		return $result;
	}

	private static function codematrix_b2b_mcp_visibility_taxonomy() {
		return apply_filters( 'b2bking_visibility_taxonomy', 'product_cat' );
	}

	private static function codematrix_b2b_mcp_stored_visibility( $object, $id, $groups ) {
		$flags = array(
			'b2bking_group_0'   => 1 === intval( get_metadata( $object, $id, 'b2bking_group_0', true ) ),
			'b2bking_group_b2c' => 1 === intval( get_metadata( $object, $id, 'b2bking_group_b2c', true ) ),
		);
		foreach ( array_keys( $groups ) as $group_id ) {
			$flags[ 'b2bking_group_' . $group_id ] = 1 === intval( get_metadata( $object, $id, 'b2bking_group_' . $group_id, true ) );
		}

		return self::codematrix_b2b_mcp_visibility_flags( $flags, $groups );
	}

	private static function codematrix_b2b_mcp_visibility_flags( $flags, $groups ) {
		$visible = array();
		$hidden  = array();
		foreach ( array_keys( $groups ) as $group_id ) {
			if ( ! empty( $flags[ 'b2bking_group_' . $group_id ] ) ) {
				$visible[] = $group_id;
			} else {
				$hidden[] = $group_id;
			}
		}

		return array(
			'guests'             => ! empty( $flags['b2bking_group_0'] ),
			'b2c'                => ! empty( $flags['b2bking_group_b2c'] ),
			'visible_to_groups'  => $visible,
			'hidden_from_groups' => $hidden,
		);
	}

	/**
	 * Visibility a product currently has through its categories (including parent
	 * categories), following the same logic as the storefront visibility query.
	 */
	private static function codematrix_b2b_mcp_effective_product_visibility( $product_id, $groups ) {
		$taxonomy = self::codematrix_b2b_mcp_visibility_taxonomy();
		$parents  = ! apply_filters( 'b2bking_category_visibility_direct_categories_only', false );
		$terms    = array();
		foreach ( self::codematrix_b2b_mcp_product_category_ids( $product_id ) as $term_id ) {
			$terms[] = $term_id;
			if ( $parents ) {
				$terms = array_merge( $terms, get_ancestors( $term_id, $taxonomy, 'taxonomy' ) );
			}
		}
		$terms    = array_unique( $terms );
		$priority = 1 === intval( get_option( 'b2bking_hidden_has_priority_setting', 0 ) );
		$keys     = array( 'b2bking_group_0', 'b2bking_group_b2c' );
		foreach ( array_keys( $groups ) as $group_id ) {
			$keys[] = 'b2bking_group_' . $group_id;
		}

		$flags = array();
		foreach ( $keys as $key ) {
			$any_visible = false;
			$any_hidden  = false;
			foreach ( $terms as $term_id ) {
				if ( 1 === intval( get_term_meta( $term_id, $key, true ) ) ) {
					$any_visible = true;
				} else {
					$any_hidden = true;
				}
			}
			$flags[ $key ] = $priority ? ! $any_hidden : $any_visible;
		}

		return $flags;
	}

	private static function codematrix_b2b_mcp_product_category_ids( $product_id ) {
		global $wpdb;

		return array_map(
			'intval',
			$wpdb->get_col(
				$wpdb->prepare(
					"SELECT tt.term_id FROM {$wpdb->term_relationships} tr INNER JOIN {$wpdb->term_taxonomy} tt ON tt.term_taxonomy_id = tr.term_taxonomy_id WHERE tr.object_id = %d AND tt.taxonomy = %s",
					$product_id,
					self::codematrix_b2b_mcp_visibility_taxonomy()
				)
			)
		);
	}

	/**
	 * Number of categories visible per audience meta key, plus the total number of categories.
	 */
	private static function codematrix_b2b_mcp_visible_category_counts() {
		global $wpdb;

		$taxonomy = self::codematrix_b2b_mcp_visibility_taxonomy();
		$counts   = array( 'total' => (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM {$wpdb->term_taxonomy} WHERE taxonomy = %s", $taxonomy ) ) );
		$rows     = $wpdb->get_results(
			$wpdb->prepare(
				"SELECT tm.meta_key, COUNT(*) AS total FROM {$wpdb->termmeta} tm INNER JOIN {$wpdb->term_taxonomy} tt ON tt.term_id = tm.term_id AND tt.taxonomy = %s WHERE tm.meta_key LIKE %s AND tm.meta_value = %s GROUP BY tm.meta_key",
				$taxonomy,
				$wpdb->esc_like( 'b2bking_group_' ) . '%',
				'1'
			)
		);
		foreach ( (array) $rows as $row ) {
			$counts[ $row->meta_key ] = intval( $row->total );
		}

		return $counts;
	}

	/**
	 * Gives a new audience (meta key) access to every category that has no value for it yet.
	 */
	private static function codematrix_b2b_mcp_grant_category_visibility( $meta_key ) {
		global $wpdb;

		$taxonomy = self::codematrix_b2b_mcp_visibility_taxonomy();
		$terms    = $wpdb->get_col( $wpdb->prepare( "SELECT term_id FROM {$wpdb->term_taxonomy} WHERE taxonomy = %s", $taxonomy ) );
		$result   = array(
			'granted' => 0,
			'total'   => is_array( $terms ) ? count( $terms ) : 0,
			'errors'  => array(),
		);

		if ( ! is_array( $terms ) ) {
			$result['errors'][] = __( 'Product category IDs could not be loaded from the database.', 'b2bking' );
			return $result;
		}

		foreach ( $terms as $term_id ) {
			$term_id = intval( $term_id );
			update_term_meta( $term_id, $meta_key, 1 );
			if ( 1 !== intval( get_term_meta( $term_id, $meta_key, true ) ) ) {
				$result['errors'][] = sprintf( __( 'Category %d: group visibility could not be verified after saving.', 'b2bking' ), $term_id );
				continue;
			}
			$result['granted']++;
		}

		return $result;
	}

	/**
	 * Copies changed category visibility to WPML translations, as the category edit screen does.
	 */
	private static function codematrix_b2b_mcp_sync_wpml_term_visibility( $term_id, $changes ) {
		$errors = array();
		if ( ! self::codematrix_b2b_mcp_wpml_active() || 'product_cat' !== self::codematrix_b2b_mcp_visibility_taxonomy() ) {
			return $errors;
		}

		$original_id = apply_filters( 'wpml_original_element_id', null, $term_id, 'tax_product_cat' );
		if ( ! empty( $original_id ) && intval( $original_id ) !== intval( $term_id ) ) {
			return $errors;
		}

		$languages = apply_filters( 'wpml_active_languages', null, 'orderby=id&order=desc' );
		foreach ( empty( $languages ) ? array() : $languages as $language ) {
			if ( empty( $language['language_code'] ) ) {
				continue;
			}
			$translation_id = intval( apply_filters( 'wpml_object_id', $term_id, 'product_cat', false, $language['language_code'] ) );
			if ( ! $translation_id || $translation_id === intval( $term_id ) ) {
				continue;
			}
			foreach ( $changes as $key => $value ) {
				update_term_meta( $translation_id, $key, $value );
				if ( (string) get_term_meta( $translation_id, $key, true ) !== (string) $value ) {
					$errors[] = sprintf( __( 'WPML category translation %1$d: visibility value %2$s could not be verified after saving.', 'b2bking' ), $translation_id, $key );
				}
			}
		}

		return $errors;
	}

	/**
	 * Copies changed product visibility to WPML translations, as the product edit screen does.
	 */
	private static function codematrix_b2b_mcp_sync_wpml_product_visibility( $product_id, $meta ) {
		$errors = array();
		if ( ! self::codematrix_b2b_mcp_wpml_active() ) {
			return $errors;
		}

		$original_id = apply_filters( 'wpml_original_element_id', null, $product_id, 'post_product' );
		if ( ! empty( $original_id ) && intval( $original_id ) !== intval( $product_id ) ) {
			return $errors;
		}

		$type         = apply_filters( 'wpml_element_type', 'product' );
		$trid         = apply_filters( 'wpml_element_trid', false, $product_id, $type );
		$translations = $trid ? apply_filters( 'wpml_get_element_translations', array(), $trid, $type ) : array();
		foreach ( (array) $translations as $translation ) {
			$translation_id = isset( $translation->element_id ) ? intval( $translation->element_id ) : 0;
			if ( ! $translation_id || $translation_id === intval( $product_id ) || 'product' !== get_post_type( $translation_id ) ) {
				continue;
			}
			foreach ( $meta as $key => $value ) {
				update_post_meta( $translation_id, $key, $value );
				if ( (string) get_post_meta( $translation_id, $key, true ) !== (string) $value ) {
					$errors[] = sprintf( __( 'WPML product translation %1$d: visibility value %2$s could not be verified after saving.', 'b2bking' ), $translation_id, $key );
				}
			}
		}

		return $errors;
	}

	/*
	 * Dynamic rules
	 */

	public static function codematrix_b2b_mcp_list_pricing_rules( $input = array() ) {
		self::codematrix_b2b_mcp_ensure_post_types();
		$input  = wp_parse_args( is_array( $input ) ? $input : array(), array( 'page' => 1, 'per_page' => 20, 'status' => 'all' ) );
		$status = array( 'publish', 'draft' );
		if ( 'enabled' === $input['status'] ) {
			$status = 'publish';
		} elseif ( 'disabled' === $input['status'] ) {
			$status = 'draft';
		}

		$meta_query = array( 'relation' => 'AND' );
		if ( ! empty( $input['type'] ) ) {
			$type   = sanitize_key( $input['type'] );
			$stored = array_search( $type, self::codematrix_b2b_mcp_rule_type_names(), true );
			$stored = false === $stored ? $type : $stored;
			if ( 'raise_price' === $type ) {
				$meta_query[] = array( 'key' => 'b2bking_rule_what', 'value' => 'discount_percentage' );
				$meta_query[] = array( 'key' => 'b2bking_rule_raise_price', 'value' => 'yes' );
			} else {
				$meta_query[] = array( 'key' => 'b2bking_rule_what', 'value' => $stored );
				if ( 'discount_percentage' === $type ) {
					$meta_query[] = array(
						'relation' => 'OR',
						array( 'key' => 'b2bking_rule_raise_price', 'value' => 'yes', 'compare' => '!=' ),
						array( 'key' => 'b2bking_rule_raise_price', 'compare' => 'NOT EXISTS' ),
					);
				}
			}
		}
		if ( ! empty( $input['group_id'] ) ) {
			$group_id = self::codematrix_b2b_mcp_positive_id( $input['group_id'] );
			if ( 0 === $group_id || ! self::codematrix_b2b_mcp_valid_group( $group_id ) ) {
				return new WP_Error( 'b2bking_mcp_invalid_group', __( 'A valid published B2BKing group ID is required.', 'b2bking' ) );
			}
			$group        = 'group_' . $group_id;
			$meta_query[] = array(
				'relation' => 'OR',
				array( 'key' => 'b2bking_rule_who', 'value' => $group ),
				array( 'key' => 'b2bking_rule_who_multiple_options', 'value' => '(^|,)' . $group . '(,|$)', 'compare' => 'REGEXP' ),
			);
		}

		$args = array(
			'post_type'      => 'b2bking_rule',
			'post_status'    => $status,
			'posts_per_page' => intval( $input['per_page'] ),
			'paged'          => intval( $input['page'] ),
			'orderby'        => 'date',
			'order'          => 'DESC',
		);
		if ( count( $meta_query ) > 1 ) {
			$args['meta_query'] = $meta_query;
		}

		$query  = new WP_Query( $args );
		$groups = self::codematrix_b2b_mcp_group_names();
		$rules  = array();

		self::codematrix_b2b_mcp_prime_rule_item_caches( $query->posts );
		foreach ( $query->posts as $rule ) {
			$rules[] = self::codematrix_b2b_mcp_format_rule( $rule, $groups );
		}

		return array( 'rules' => $rules, 'total' => intval( $query->found_posts ) );
	}

	/**
	 * Loads the products and categories named in rule scopes with two queries instead of one per item.
	 */
	private static function codematrix_b2b_mcp_prime_rule_item_caches( $rules ) {
		$posts = array();
		$terms = array();
		foreach ( $rules as $rule ) {
			$applies = get_post_meta( $rule->ID, 'b2bking_rule_applies', true );
			$items   = in_array( $applies, array( 'multiple_options', 'excluding_multiple_options' ), true ) ? get_post_meta( $rule->ID, 'b2bking_rule_applies_multiple_options', true ) : $applies;
			foreach ( array_slice( array_filter( array_map( 'trim', explode( ',', (string) $items ) ) ), 0, 10 ) as $item ) {
				if ( 0 === strpos( $item, 'product_' ) ) {
					$posts[] = intval( substr( $item, 8 ) );
				} elseif ( 0 === strpos( $item, 'category_' ) ) {
					$terms[] = intval( substr( $item, 9 ) );
				}
			}
		}

		if ( ! empty( $posts ) && function_exists( '_prime_post_caches' ) ) {
			_prime_post_caches( array_unique( $posts ), false, false );
		}
		if ( ! empty( $terms ) && function_exists( '_prime_term_caches' ) ) {
			_prime_term_caches( array_unique( $terms ), false );
		}
	}

	public static function codematrix_b2b_mcp_create_pricing_rule( $input ) {
		self::codematrix_b2b_mcp_ensure_post_types();
		if ( ! self::codematrix_b2b_mcp_can_create_config_post() ) {
			return new WP_Error( 'b2bking_mcp_forbidden_rule_create', __( 'You are not allowed to create B2BKing pricing rules.', 'b2bking' ) );
		}
		$name   = sanitize_text_field( $input['name'] );
		$type   = sanitize_key( $input['type'] );
		$amount = isset( $input['amount'] ) ? floatval( $input['amount'] ) : null;

		if ( '' === $name ) {
			return new WP_Error( 'b2bking_mcp_invalid_rule_name', __( 'A non-empty rule name is required.', 'b2bking' ) );
		}
		if ( self::codematrix_b2b_mcp_post_title_exists( 'b2bking_rule', $name ) ) {
			return new WP_Error( 'b2bking_mcp_rule_exists', __( 'A B2BKing pricing rule with this name already exists.', 'b2bking' ) );
		}

		$no_amount = array( 'free_shipping', 'hidden_price', 'tax_exemption' );
		if ( ! in_array( $type, $no_amount, true ) && ( null === $amount || $amount <= 0 ) ) {
			return new WP_Error( 'b2bking_mcp_invalid_rule_amount', __( 'An amount greater than 0 is required for this rule type.', 'b2bking' ) );
		}
		if ( 'discount_percentage' === $type && $amount > 100 ) {
			return new WP_Error( 'b2bking_mcp_invalid_rule_amount', __( 'A percentage discount cannot exceed 100.', 'b2bking' ) );
		}
		if ( 'raise_price' === $type && $amount > 1000 ) {
			return new WP_Error( 'b2bking_mcp_invalid_rule_amount', __( 'A price increase cannot exceed 1000 percent.', 'b2bking' ) );
		}

		// Who the rule applies to.
		$target   = isset( $input['target'] ) ? $input['target'] : 'all_b2b';
		$who_list = '';
		$targets  = array(
			'all_b2b'       => 'everyone_registered_b2b',
			'b2c'           => 'everyone_registered_b2c',
			'guests'        => 'user_0',
			'all_logged_in' => 'all_registered',
		);
		if ( isset( $targets[ $target ] ) ) {
			$who = $targets[ $target ];
		} elseif ( 'group' === $target ) {
			$group_id = isset( $input['group_id'] ) ? self::codematrix_b2b_mcp_positive_id( $input['group_id'] ) : 0;
			if ( ! self::codematrix_b2b_mcp_valid_group( $group_id ) ) {
				return new WP_Error( 'b2bking_mcp_invalid_group', __( 'A valid published B2BKing group is required.', 'b2bking' ) );
			}
			$who = 'group_' . $group_id;
		} elseif ( 'groups' === $target ) {
			$group_ids = isset( $input['group_ids'] ) ? self::codematrix_b2b_mcp_positive_ids( $input['group_ids'] ) : array();
			if ( false === $group_ids ) {
				return new WP_Error( 'b2bking_mcp_invalid_group', __( 'group_ids must contain only positive integer IDs.', 'b2bking' ) );
			}
			if ( empty( $group_ids ) ) {
				return new WP_Error( 'b2bking_mcp_invalid_group', __( 'group_ids is required when target is groups.', 'b2bking' ) );
			}
			foreach ( $group_ids as $group_id ) {
				if ( ! self::codematrix_b2b_mcp_valid_group( $group_id ) ) {
					/* translators: %d: group ID */
					return new WP_Error( 'b2bking_mcp_invalid_group', sprintf( __( 'Group %d does not exist.', 'b2bking' ), $group_id ) );
				}
			}
			$who      = 'multiple_options';
			$who_list = 'group_' . implode( ',group_', $group_ids );
		} else {
			return new WP_Error( 'b2bking_mcp_invalid_target', __( 'Unsupported target.', 'b2bking' ) );
		}

		// Which products it applies to.
		$scope        = isset( $input['scope'] ) ? $input['scope'] : 'all_products';
		$applies      = 'cart_total';
		$applies_list = '';
		if ( 'tax_exemption' === $type && 'all_products' !== $scope ) {
			return new WP_Error( 'b2bking_mcp_invalid_scope', __( 'Tax exemption rules always apply to the whole cart; use scope all_products.', 'b2bking' ) );
		}
		if ( 'fixed_price' === $type && 'all_products' === $scope ) {
			return new WP_Error( 'b2bking_mcp_invalid_scope', __( 'A fixed price for every product is almost always a mistake; choose products or categories.', 'b2bking' ) );
		}
		if ( 'all_products' !== $scope ) {
			$objects = array();
			if ( 'product' === $scope || 'category' === $scope ) {
				$object_id = isset( $input['object_id'] ) ? self::codematrix_b2b_mcp_positive_id( $input['object_id'] ) : 0;
				$objects   = $object_id > 0 ? array( $object_id ) : array();
			} elseif ( isset( $input['object_ids'] ) ) {
				$objects = self::codematrix_b2b_mcp_positive_ids( $input['object_ids'] );
				if ( false === $objects ) {
					return new WP_Error( 'b2bking_mcp_invalid_scope', __( 'object_ids must contain only positive integer IDs.', 'b2bking' ) );
				}
			}
			if ( empty( $objects ) ) {
				return new WP_Error( 'b2bking_mcp_invalid_scope', __( 'object_id (product/category scope) or object_ids (products/categories scope) is required.', 'b2bking' ) );
			}

			$prefix = in_array( $scope, array( 'product', 'products' ), true ) ? 'product_' : 'category_';
			foreach ( $objects as $object_id ) {
				if ( 'product_' === $prefix ) {
					if ( ! wc_get_product( $object_id ) ) {
						/* translators: %d: product ID */
						return new WP_Error( 'b2bking_mcp_invalid_product', sprintf( __( 'Product %d does not exist.', 'b2bking' ), $object_id ) );
					}
					if ( ! current_user_can( 'edit_post', $object_id ) ) {
						/* translators: %d: product ID */
						return new WP_Error( 'b2bking_mcp_forbidden_product', sprintf( __( 'You are not allowed to edit product %d.', 'b2bking' ), $object_id ) );
					}
				}
				if ( 'category_' === $prefix ) {
					if ( ! term_exists( $object_id, 'product_cat' ) ) {
						/* translators: %d: category ID */
						return new WP_Error( 'b2bking_mcp_invalid_category', sprintf( __( 'Product category %d does not exist.', 'b2bking' ), $object_id ) );
					}
					if ( ! current_user_can( 'edit_term', $object_id ) ) {
						/* translators: %d: category ID */
						return new WP_Error( 'b2bking_mcp_forbidden_category', sprintf( __( 'You are not allowed to edit category %d.', 'b2bking' ), $object_id ) );
					}
				}
			}

			if ( 1 === count( $objects ) && ! self::codematrix_b2b_mcp_wpml_active() ) {
				$applies = $prefix . $objects[0];
			} else {
				// Several items, or WPML: store as multiple options so translations are included.
				$applies      = 'multiple_options';
				$applies_list = self::codematrix_b2b_mcp_expand_wpml_rule_items( $prefix . implode( ',' . $prefix, $objects ) );
			}
		}

		// Type-specific settings.
		$stored_type = $type;
		$raise       = 'no';
		$show_sale   = self::codematrix_b2b_mcp_bool_input( $input, 'show_as_sale_price', false ) ? 1 : 0;
		$countries   = '';
		$requires    = '';
		$showtax     = '';
		if ( 'raise_price' === $type ) {
			$stored_type = 'discount_percentage';
			$raise       = 'yes';
			$show_sale   = 1;
		} elseif ( 'tax_exemption' === $type ) {
			$stored_type = 'tax_exemption_user';
			$valid       = WC()->countries->get_countries();
			$list        = empty( $input['countries'] ) ? array_keys( $valid ) : array_unique( array_map( 'strtoupper', (array) $input['countries'] ) );
			foreach ( $list as $country ) {
				if ( ! isset( $valid[ $country ] ) ) {
					/* translators: %s: country code */
					return new WP_Error( 'b2bking_mcp_invalid_country', sprintf( __( 'Unknown country code "%s".', 'b2bking' ), sanitize_text_field( $country ) ) );
				}
			}
			$countries = implode( ',', $list );
			$requires  = self::codematrix_b2b_mcp_bool_input( $input, 'require_validated_vat', false ) ? 'validated_vat' : 'nothing';
			$tax_modes = array( 'exempt' => 'no', 'charge_in_cart' => 'yes', 'withholding_display' => 'display_only' );
			$tax_mode  = isset( $input['tax_payment'], $tax_modes[ $input['tax_payment'] ] ) ? $input['tax_payment'] : 'exempt';
			$showtax   = $tax_modes[ $tax_mode ];
		}

		$duplicates = self::codematrix_b2b_mcp_similar_rule_ids( $stored_type, $raise, $who, $applies, $who_list, $applies_list );

		global $wpdb;
		$min_order = $wpdb->get_var( $wpdb->prepare( "SELECT MIN(menu_order) FROM {$wpdb->posts} WHERE post_type = %s AND post_status IN ('publish', 'draft')", 'b2bking_rule' ) );

		$rule_id = wp_insert_post(
			array(
				'post_type'   => 'b2bking_rule',
				'post_status' => 'draft',
				'post_title'  => $name,
				'menu_order'  => null === $min_order ? 0 : intval( $min_order ) - 100,
			),
			true
		);
		if ( is_wp_error( $rule_id ) ) {
			return $rule_id;
		}

		$meta = array(
			'b2bking_rule_what'                     => $stored_type,
			'b2bking_rule_raise_price'              => $raise,
			'b2bking_rule_who'                      => $who,
			'b2bking_rule_who_original'             => $who,
			'b2bking_rule_who_multiple_options'     => $who_list,
			'b2bking_rule_replacedwho'              => 'no',
			'b2bking_rule_applies'                  => $applies,
			'b2bking_rule_applies_multiple_options' => $applies_list,
			'b2bking_rule_howmuch'                  => in_array( $type, $no_amount, true ) ? '' : wc_format_decimal( $amount ),
			'b2bking_rule_quantity_value'           => isset( $input['calculation'] ) && 'quantity' === $input['calculation'] ? 'quantity' : 'value',
			'b2bking_rule_discount_show_everywhere' => $show_sale,
			'b2bking_rule_discountname'             => isset( $input['discount_label'] ) ? sanitize_text_field( $input['discount_label'] ) : '',
			'b2bking_rule_conditions'               => '',
			'b2bking_rule_countries'                => $countries,
			'b2bking_rule_requires'                 => $requires,
			'b2bking_rule_showtax'                  => $showtax,
			'b2bking_post_status_enabled'           => 1,
		);
		$unverified_meta = array();
		foreach ( $meta as $key => $value ) {
			update_post_meta( $rule_id, $key, $value );
			if ( (string) get_post_meta( $rule_id, $key, true ) !== (string) $value ) {
				$unverified_meta[] = $key;
			}
		}

		if ( ! empty( $unverified_meta ) ) {
			b2bking()->clear_caches_transients();
			B2bking_Admin::codematrix_b2b_calculate_rule_numbers_database();
			return new WP_Error( 'b2bking_mcp_rule_meta_failed', __( 'The rule was created as a draft but not published because some settings could not be verified.', 'b2bking' ), array( 'rule_id' => intval( $rule_id ), 'unverified_meta' => $unverified_meta, 'status' => 'draft' ) );
		}

		clean_post_cache( $rule_id );
		$created_rule = get_post( $rule_id );
		if ( ! $created_rule || 'b2bking_rule' !== $created_rule->post_type || 'draft' !== $created_rule->post_status || (string) $created_rule->post_title !== (string) $name ) {
			b2bking()->clear_caches_transients();
			B2bking_Admin::codematrix_b2b_calculate_rule_numbers_database();
			return new WP_Error(
				'b2bking_mcp_rule_post_failed',
				__( 'The rule was created as a draft but its initial post data could not be verified, so it was not published.', 'b2bking' ),
				array(
					'rule_id' => intval( $rule_id ),
					'post_type' => $created_rule ? $created_rule->post_type : '',
					'post_title' => $created_rule ? $created_rule->post_title : '',
					'status' => $created_rule ? $created_rule->post_status : get_post_status( $rule_id ),
				)
			);
		}

		$publish_result = wp_update_post( array( 'ID' => $rule_id, 'post_status' => 'publish' ), true );
		clean_post_cache( $rule_id );
		if ( is_wp_error( $publish_result ) || 'publish' !== get_post_status( $rule_id ) ) {
			b2bking()->clear_caches_transients();
			B2bking_Admin::codematrix_b2b_calculate_rule_numbers_database();
			return new WP_Error( 'b2bking_mcp_rule_publish_failed', __( 'The rule settings were saved, but the rule remains a draft because publishing could not be verified.', 'b2bking' ), array( 'rule_id' => intval( $rule_id ), 'status' => get_post_status( $rule_id ) ) );
		}

		b2bking()->clear_caches_transients();
		B2bking_Admin::codematrix_b2b_calculate_rule_numbers_database();

		$rule  = self::codematrix_b2b_mcp_format_rule( get_post( $rule_id ), self::codematrix_b2b_mcp_group_names() );
		$notes = array();
		if ( ! empty( $duplicates ) ) {
			/* translators: %s: rule IDs */
			$notes[] = sprintf( __( 'Other enabled rules of the same type, target and scope exist (IDs %s). Review them with list-pricing-rules; overlapping rules are hard for merchants to maintain.', 'b2bking' ), implode( ', ', $duplicates ) );
		}
		if ( 'free_shipping' === $type && ! self::codematrix_b2b_mcp_has_free_shipping_method() ) {
			$notes[] = __( 'No shipping zone has an enabled Free Shipping method, so this rule has nothing to unlock yet. Add a Free Shipping method to the zones (with a very high minimum amount).', 'b2bking' );
		}
		if ( 'tax_exemption' === $type && ! ( function_exists( 'wc_tax_enabled' ) && wc_tax_enabled() ) ) {
			$notes[] = __( 'WooCommerce taxes are disabled, so this rule has no effect until taxes and tax rates are configured.', 'b2bking' );
		}
		if ( in_array( $type, array( 'discount_percentage', 'discount_amount' ), true ) && ! $show_sale ) {
			$notes[] = __( 'The discount is applied in the cart as a discount line. Use show_as_sale_price true to show discounted prices on product pages.', 'b2bking' );
		}
		if ( ! empty( $notes ) ) {
			$rule['notes'] = $notes;
		}

		return $rule;
	}

	public static function codematrix_b2b_mcp_set_rule_status( $input ) {
		self::codematrix_b2b_mcp_ensure_post_types();
		$rule_id = self::codematrix_b2b_mcp_positive_id( $input['rule_id'] );
		if ( 0 === $rule_id ) {
			return new WP_Error( 'b2bking_mcp_invalid_rule', __( 'A positive integer rule_id is required.', 'b2bking' ) );
		}
		$rule = get_post( $rule_id );
		if ( ! $rule || 'b2bking_rule' !== $rule->post_type || 'trash' === $rule->post_status ) {
			return new WP_Error( 'b2bking_mcp_invalid_rule', __( 'A valid B2BKing rule is required.', 'b2bking' ) );
		}
		if ( ! current_user_can( 'edit_post', $rule_id ) ) {
			return new WP_Error( 'b2bking_mcp_forbidden_rule', __( 'You are not allowed to edit this B2BKing rule.', 'b2bking' ) );
		}

		if ( 'trash' === $input['status'] ) {
			if ( ! wp_trash_post( $rule_id ) ) {
				return new WP_Error( 'b2bking_mcp_trash_failed', __( 'The rule could not be trashed.', 'b2bking' ) );
			}
		} else {
			// Same direct status change as the rules list toggle, which avoids the rule editor save handler.
			b2bking()->update_status( 'enabled' === $input['status'] ? 'publish' : 'draft', $rule_id );
			clean_post_cache( $rule_id );
		}

		$expected_status = 'trash' === $input['status'] ? 'trash' : ( 'enabled' === $input['status'] ? 'publish' : 'draft' );
		$actual_status   = get_post_status( $rule_id );
		b2bking()->clear_caches_transients();
		if ( $actual_status !== $expected_status ) {
			return new WP_Error( 'b2bking_mcp_rule_status_failed', __( 'The rule status could not be verified after saving. Re-read the rule before retrying.', 'b2bking' ), array( 'rule_id' => $rule_id, 'expected_status' => $expected_status, 'actual_status' => $actual_status ) );
		}
		B2bking_Admin::codematrix_b2b_calculate_rule_numbers_database();

		if ( 'trash' === $input['status'] ) {
			return array( 'id' => $rule_id, 'status' => 'trash' );
		}

		return self::codematrix_b2b_mcp_format_rule( get_post( $rule_id ), self::codematrix_b2b_mcp_group_names() );
	}

	private static function codematrix_b2b_mcp_format_rule( $rule, $groups = null ) {
		$groups  = is_array( $groups ) ? $groups : self::codematrix_b2b_mcp_group_names();
		$type    = get_post_meta( $rule->ID, 'b2bking_rule_what', true );
		$who     = get_post_meta( $rule->ID, 'b2bking_rule_who', true );
		$applies = get_post_meta( $rule->ID, 'b2bking_rule_applies', true );
		$names   = self::codematrix_b2b_mcp_rule_type_names();
		$public  = isset( $names[ $type ] ) ? $names[ $type ] : $type;
		if ( 'discount_percentage' === $type && 'yes' === get_post_meta( $rule->ID, 'b2bking_rule_raise_price', true ) ) {
			$public = 'raise_price';
		}

		$data = array(
			'id'                 => intval( $rule->ID ),
			'name'               => self::codematrix_b2b_mcp_title( $rule ),
			'type'               => $public,
			'amount'             => get_post_meta( $rule->ID, 'b2bking_rule_howmuch', true ),
			'target'             => $who,
			'scope'              => $applies,
			'calculation'        => get_post_meta( $rule->ID, 'b2bking_rule_quantity_value', true ),
			'enabled'            => 'publish' === $rule->post_status,
			'target_description' => self::codematrix_b2b_mcp_describe_rule_items( 'multiple_options' === $who ? get_post_meta( $rule->ID, 'b2bking_rule_who_multiple_options', true ) : $who, $groups ),
			'scope_description'  => self::codematrix_b2b_mcp_describe_rule_items( in_array( $applies, array( 'multiple_options', 'excluding_multiple_options' ), true ) ? get_post_meta( $rule->ID, 'b2bking_rule_applies_multiple_options', true ) : $applies, $groups ),
		);

		if ( $public !== $type ) {
			$data['stored_type'] = $type;
		}
		if ( 'excluding_multiple_options' === $applies ) {
			$data['scope_description'] = __( 'All products except: ', 'b2bking' ) . $data['scope_description'];
		}
		if ( in_array( $public, array( 'discount_percentage', 'discount_amount' ), true ) ) {
			$data['show_as_sale_price'] = 1 === intval( get_post_meta( $rule->ID, 'b2bking_rule_discount_show_everywhere', true ) );
			$data['discount_label']     = (string) get_post_meta( $rule->ID, 'b2bking_rule_discountname', true );
		}
		if ( 'tax_exemption_user' === $type ) {
			$data['require_validated_vat'] = 'validated_vat' === get_post_meta( $rule->ID, 'b2bking_rule_requires', true );
			$tax_modes                     = array( 'no' => 'exempt', 'yes' => 'charge_in_cart', 'display_only' => 'withholding_display' );
			$showtax                       = (string) get_post_meta( $rule->ID, 'b2bking_rule_showtax', true );
			$data['tax_payment']           = isset( $tax_modes[ $showtax ] ) ? $tax_modes[ $showtax ] : 'exempt';
			$data['country_count']         = count( array_filter( explode( ',', (string) get_post_meta( $rule->ID, 'b2bking_rule_countries', true ) ) ) );
		}
		if ( '' !== (string) get_post_meta( $rule->ID, 'b2bking_rule_conditions', true ) ) {
			$data['has_conditions'] = true;
		}

		return $data;
	}

	/**
	 * Stored rule types that use a different name in these abilities. "tax_exemption" is the
	 * customer tax exemption here, while B2BKing stores it as tax_exemption_user and uses
	 * "tax_exemption" for the Zero Tax Product rule.
	 */
	private static function codematrix_b2b_mcp_rule_type_names() {
		return array(
			'tax_exemption_user' => 'tax_exemption',
			'tax_exemption'      => 'zero_tax_product',
		);
	}

	/**
	 * Human readable form of rule audience/scope values such as "group_12" or "product_5,category_7".
	 */
	private static function codematrix_b2b_mcp_describe_rule_items( $value, $groups ) {
		$labels = array(
			'everyone_registered_b2b' => __( 'All B2B customers', 'b2bking' ),
			'everyone_registered_b2c' => __( 'B2C customers', 'b2bking' ),
			'all_registered'          => __( 'All logged-in users', 'b2bking' ),
			'everyone_registered'     => __( 'All logged-in users', 'b2bking' ),
			'user_0'                  => __( 'Guests', 'b2bking' ),
			'cart_total'              => __( 'All products (cart total)', 'b2bking' ),
		);

		$parts = array();
		$items = array_values( array_filter( array_map( 'trim', explode( ',', (string) $value ) ) ) );
		foreach ( array_slice( $items, 0, 10 ) as $item ) {
			if ( isset( $labels[ $item ] ) ) {
				$parts[] = $labels[ $item ];
				continue;
			}
			$pieces = explode( '_', $item, 2 );
			$id     = isset( $pieces[1] ) ? intval( $pieces[1] ) : 0;
			switch ( $pieces[0] ) {
				case 'group':
					/* translators: %s: group name */
					$parts[] = sprintf( __( 'Group "%s"', 'b2bking' ), isset( $groups[ $id ] ) ? $groups[ $id ] : '#' . $id );
					break;
				case 'user':
					/* translators: %d: user ID */
					$parts[] = sprintf( __( 'User #%d', 'b2bking' ), $id );
					break;
				case 'product':
					/* translators: 1: product name, 2: product ID */
					$parts[] = sprintf( __( 'Product "%1$s" (#%2$d)', 'b2bking' ), wp_strip_all_tags( get_post_field( 'post_title', $id ) ), $id );
					break;
				case 'category':
					$term = get_term( $id, 'product_cat' );
					/* translators: 1: category name, 2: category ID */
					$parts[] = sprintf( __( 'Category "%1$s" (#%2$d)', 'b2bking' ), $term && ! is_wp_error( $term ) ? $term->name : '', $id );
					break;
				case 'tag':
					/* translators: %d: tag ID */
					$parts[] = sprintf( __( 'Tag #%d', 'b2bking' ), $id );
					break;
				default:
					$parts[] = $item;
			}
		}
		if ( count( $items ) > 10 ) {
			/* translators: %d: number of further items */
			$parts[] = sprintf( __( 'and %d more', 'b2bking' ), count( $items ) - 10 );
		}

		return implode( ', ', $parts );
	}

	/**
	 * Enabled rules with the same type, audience and scope (including the same group/product lists)
	 * as a rule about to be created.
	 */
	private static function codematrix_b2b_mcp_similar_rule_ids( $type, $raise, $who, $applies, $who_list, $applies_list ) {
		$meta_query = array(
			'relation' => 'AND',
			array( 'key' => 'b2bking_rule_what', 'value' => $type ),
			array( 'key' => 'b2bking_rule_who', 'value' => $who ),
			array( 'key' => 'b2bking_rule_applies', 'value' => $applies ),
		);
		if ( 'discount_percentage' === $type ) {
			$meta_query[] = 'yes' === $raise ? array( 'key' => 'b2bking_rule_raise_price', 'value' => 'yes' ) : array(
				'relation' => 'OR',
				array( 'key' => 'b2bking_rule_raise_price', 'value' => 'yes', 'compare' => '!=' ),
				array( 'key' => 'b2bking_rule_raise_price', 'compare' => 'NOT EXISTS' ),
			);
		}

		$candidates = get_posts(
			array(
				'post_type'   => 'b2bking_rule',
				'post_status' => 'publish',
				'numberposts' => 50,
				'fields'      => 'ids',
				'meta_query'  => $meta_query,
			)
		);

		$normalize = function ( $list ) {
			$items = array_unique( array_filter( array_map( 'trim', explode( ',', (string) $list ) ) ) );
			sort( $items );
			return implode( ',', $items );
		};

		$similar = array();
		foreach ( $candidates as $rule_id ) {
			if ( 'multiple_options' === $who && $normalize( get_post_meta( $rule_id, 'b2bking_rule_who_multiple_options', true ) ) !== $normalize( $who_list ) ) {
				continue;
			}
			if ( 'multiple_options' === $applies && $normalize( get_post_meta( $rule_id, 'b2bking_rule_applies_multiple_options', true ) ) !== $normalize( $applies_list ) ) {
				continue;
			}
			$similar[] = intval( $rule_id );
		}

		return array_slice( $similar, 0, 10 );
	}

	/**
	 * Adds WPML translations of products and categories to a rule item list, like the rule editors do.
	 */
	private static function codematrix_b2b_mcp_expand_wpml_rule_items( $items ) {
		if ( ! self::codematrix_b2b_mcp_wpml_active() ) {
			return $items;
		}

		$languages = apply_filters( 'wpml_active_languages', null, 'orderby=id&order=desc' );
		if ( empty( $languages ) ) {
			return $items;
		}

		$list = array_filter( array_map( 'trim', explode( ',', $items ) ) );
		$seen = array_flip( $list );
		foreach ( $list as $item ) {
			$parts = explode( '_', $item, 2 );
			if ( 2 !== count( $parts ) ) {
				continue;
			}
			$object_type = 'product' === $parts[0] ? 'post' : 'product_cat';
			foreach ( $languages as $language ) {
				$translation = apply_filters( 'wpml_object_id', intval( $parts[1] ), $object_type, false, $language['language_code'] );
				if ( ! empty( $translation ) && ! isset( $seen[ $parts[0] . '_' . $translation ] ) ) {
					$list[]                                 = $parts[0] . '_' . $translation;
					$seen[ $parts[0] . '_' . $translation ] = true;
				}
			}
		}

		return implode( ',', $list );
	}

	/*
	 * Helpers
	 */

	/**
	 * Reads a boolean input property, accepting the string forms the REST validator allows.
	 */
	private static function codematrix_b2b_mcp_bool_input( $input, $key, $default = null ) {
		if ( ! is_array( $input ) || ! array_key_exists( $key, $input ) || null === $input[ $key ] ) {
			return $default;
		}

		return rest_sanitize_boolean( $input[ $key ] );
	}

	private static function codematrix_b2b_mcp_title( $post ) {
		return wp_strip_all_tags( $post->post_title );
	}

	private static function codematrix_b2b_mcp_group_list( $groups ) {
		$list = array();
		foreach ( $groups as $group_id => $group_name ) {
			$list[] = array( 'id' => $group_id, 'name' => $group_name );
		}

		return $list;
	}

	private static function codematrix_b2b_mcp_prefixed_ids( $value, $prefix ) {
		$ids = array();
		foreach ( explode( ',', (string) $value ) as $item ) {
			$item = trim( $item );
			if ( 0 === strpos( $item, $prefix ) ) {
				$ids[] = intval( substr( $item, strlen( $prefix ) ) );
			}
		}

		return array_values( array_filter( $ids ) );
	}

	private static function codematrix_b2b_mcp_post_title_exists( $post_type, $title, $exclude_id = 0 ) {
		$existing = get_posts(
			array(
				'post_type'   => $post_type,
				'post_status' => array( 'publish', 'draft' ),
				'title'       => $title,
				'numberposts' => 2,
				'fields'      => 'ids',
			)
		);

		return ! empty( array_diff( array_map( 'intval', $existing ), array( intval( $exclude_id ) ) ) );
	}

	private static function codematrix_b2b_mcp_next_menu_order( $post_type ) {
		global $wpdb;

		$max = $wpdb->get_var( $wpdb->prepare( "SELECT MAX(menu_order) FROM {$wpdb->posts} WHERE post_type = %s AND post_status IN ('publish','draft')", $post_type ) );

		return null === $max ? 1 : intval( $max ) + 1;
	}

	private static function codematrix_b2b_mcp_wpml_active() {
		return defined( 'WPML_PLUGIN_FILE' ) || defined( 'ICL_SITEPRESS_VERSION' );
	}

	private static function codematrix_b2b_mcp_positive_id( $value ) {
		if ( is_int( $value ) ) {
			return $value > 0 ? $value : 0;
		}
		if ( ! is_string( $value ) || ! ctype_digit( $value ) ) {
			return 0;
		}

		$normalized = ltrim( $value, '0' );
		if ( '' === $normalized || strlen( $normalized ) > strlen( (string) PHP_INT_MAX ) || ( strlen( $normalized ) === strlen( (string) PHP_INT_MAX ) && strcmp( $normalized, (string) PHP_INT_MAX ) > 0 ) ) {
			return 0;
		}

		return (int) $normalized;
	}

	private static function codematrix_b2b_mcp_nonnegative_id( $value ) {
		if ( 0 === $value || '0' === $value ) {
			return 0;
		}
		return self::codematrix_b2b_mcp_positive_id( $value );
	}

	private static function codematrix_b2b_mcp_positive_ids( $values ) {
		if ( ! is_array( $values ) ) {
			return false;
		}

		$ids = array();
		foreach ( $values as $value ) {
			$id = self::codematrix_b2b_mcp_positive_id( $value );
			if ( 0 === $id ) {
				return false;
			}
			$ids[] = $id;
		}

		return array_values( array_unique( $ids ) );
	}

	private static function codematrix_b2b_mcp_valid_group( $group_id ) {
		$group_id = self::codematrix_b2b_mcp_positive_id( $group_id );
		if ( 0 === $group_id ) {
			return false;
		}
		self::codematrix_b2b_mcp_ensure_post_types();
		return 'b2bking_group' === get_post_type( $group_id ) && 'publish' === get_post_status( $group_id );
	}

	private static function codematrix_b2b_mcp_ensure_post_types() {
		if ( post_type_exists( 'b2bking_group' ) && post_type_exists( 'b2bking_rule' ) && post_type_exists( 'b2bking_custom_role' ) && post_type_exists( 'b2bking_custom_field' ) && class_exists( 'B2bking_Admin' ) ) {
			return;
		}

		require_once B2BKING_DIR . 'admin/class-b2bking-admin.php';
		if ( ! post_type_exists( 'b2bking_group' ) ) {
			B2bking_Admin::codematrix_b2b_register_post_type_customer_groups();
		}
		if ( ! post_type_exists( 'b2bking_rule' ) ) {
			B2bking_Admin::codematrix_b2b_register_post_type_dynamic_rules();
		}
		if ( ! post_type_exists( 'b2bking_custom_role' ) ) {
			B2bking_Admin::codematrix_b2b_register_post_type_custom_role();
		}
		if ( ! post_type_exists( 'b2bking_custom_field' ) ) {
			B2bking_Admin::codematrix_b2b_register_post_type_custom_field();
		}
	}
}

B2bking_Mcp::codematrix_b2b_mcp_init();
