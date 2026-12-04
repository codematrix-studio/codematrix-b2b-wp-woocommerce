<?php
/**
 * End-to-end MCP Adapter HTTP transport smoke tests.
 *
 * Requires WordPress 6.9+, WooCommerce, CodeMatrix B2B and the official MCP Adapter plugin.
 */

function codematrix_mcp_assert( $condition, $message ) {
	if ( ! $condition ) {
		fwrite( STDERR, 'FAIL: ' . $message . PHP_EOL );
		exit( 1 );
	}
	echo 'PASS: ' . $message . PHP_EOL;
}

function codematrix_mcp_request( $user_id, $payload, $session_id = null, $method = 'POST' ) {
	wp_set_current_user( $user_id );
	$request = new WP_REST_Request( $method, '/mcp/mcp-adapter-default-server' );
	$request->set_header( 'Content-Type', 'application/json' );
	$request->set_header( 'Accept', 'application/json, text/event-stream' );
	if ( null !== $session_id ) {
		$request->set_header( 'Mcp-Session-Id', $session_id );
		$request->set_header( 'MCP-Protocol-Version', '2025-11-25' );
	}
	if ( 'POST' === $method ) {
		$request->set_body( wp_json_encode( $payload ) );
	}
	return rest_do_request( $request );
}

function codematrix_mcp_structured_content( $response ) {
	$payload = json_decode( wp_json_encode( $response->get_data(), JSON_UNESCAPED_SLASHES ), true );
	return is_array( $payload ) && isset( $payload['result']['structuredContent'] ) && is_array( $payload['result']['structuredContent'] )
		? $payload['result']['structuredContent']
		: array();
}

function codematrix_mcp_open_session( $user_id, $client_name ) {
	$response = codematrix_mcp_request(
		$user_id,
		array(
			'jsonrpc' => '2.0',
			'id'      => 1,
			'method'  => 'initialize',
			'params'  => array(
				'protocolVersion' => '2025-11-25',
				'capabilities'    => new stdClass(),
				'clientInfo'      => array(
					'name'    => $client_name,
					'version' => '1.0.0',
				),
			),
		)
	);
	codematrix_mcp_assert( 200 === $response->get_status(), $client_name . ' MCP initialize request succeeds' );
	$headers = $response->get_headers();
	$session_id = $headers['Mcp-Session-Id'] ?? $headers['mcp-session-id'] ?? '';
	codematrix_mcp_assert( is_string( $session_id ) && '' !== $session_id, $client_name . ' receives an MCP session ID' );

	$notification = codematrix_mcp_request(
		$user_id,
		array(
			'jsonrpc' => '2.0',
			'method'  => 'notifications/initialized',
		),
		$session_id
	);
	codematrix_mcp_assert( 202 === $notification->get_status(), $client_name . ' initialized notification is accepted' );

	return $session_id;
}

require_once ABSPATH . 'wp-admin/includes/plugin.php';
codematrix_mcp_assert( is_plugin_active( 'mcp-adapter/mcp-adapter.php' ), 'official MCP Adapter plugin is active' );
codematrix_mcp_assert( isset( rest_get_server()->get_routes()['/mcp/mcp-adapter-default-server'] ), 'default MCP HTTP endpoint is registered' );

$admin = get_user_by( 'login', 'admin' );
$subscriber = get_user_by( 'login', 'ci_subscriber' );
codematrix_mcp_assert( $admin instanceof WP_User && $subscriber instanceof WP_User, 'administrator and Subscriber test accounts exist' );

// The HTTP transport requires an authenticated WordPress user.
$anonymous = codematrix_mcp_request(
	0,
	array(
		'jsonrpc' => '2.0',
		'id'      => 99,
		'method'  => 'initialize',
		'params'  => array(
			'protocolVersion' => '2025-11-25',
			'capabilities'    => new stdClass(),
			'clientInfo'      => array( 'name' => 'anonymous-ci', 'version' => '1.0.0' ),
		),
	)
);
codematrix_mcp_assert( $anonymous->get_status() >= 400, 'anonymous MCP transport initialization is denied' );

$admin_session = codematrix_mcp_open_session( $admin->ID, 'codematrix-admin-ci' );
$list = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 2,
		'method'  => 'tools/list',
		'params'  => new stdClass(),
	),
	$admin_session
);
codematrix_mcp_assert( 200 === $list->get_status(), 'administrator can list MCP tools' );
$list_json = wp_json_encode( $list->get_data() );
codematrix_mcp_assert(
	false !== strpos( $list_json, 'mcp-adapter-discover-abilities' )
	&& false !== strpos( $list_json, 'mcp-adapter-get-ability-info' )
	&& false !== strpos( $list_json, 'mcp-adapter-execute-ability' ),
	'default MCP server exposes its three meta-tools'
);

$discover = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 3,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-discover-abilities',
			'arguments' => new stdClass(),
		),
	),
	$admin_session
);
$discover_json = wp_json_encode( $discover->get_data(), JSON_UNESCAPED_SLASHES );
echo 'MCP discovery response: ' . $discover_json . PHP_EOL;
codematrix_mcp_assert( 200 === $discover->get_status(), 'administrator can call MCP ability discovery' );
codematrix_mcp_assert(
	false !== strpos( $discover_json, 'b2bking/get-guide' )
	&& false !== strpos( $discover_json, 'b2bking/set-group-prices' ),
	'MCP discovery exposes the public B2BKing read and write abilities'
);

$execute_read = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 4,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/get-guide',
				'parameters'   => array( 'topic' => 'overview' ),
			),
		),
	),
	$admin_session
);
$execute_read_json = wp_json_encode( $execute_read->get_data() );
codematrix_mcp_assert( 200 === $execute_read->get_status(), 'administrator can invoke a B2BKing read ability over MCP' );
codematrix_mcp_assert(
	false !== strpos( $execute_read_json, 'overview' )
	&& false !== strpos( $execute_read_json, 'success' ),
	'MCP execution returns the B2BKing guide result'
);

$test_products = get_posts(
	array(
		'post_type'   => 'product',
		'post_status' => 'publish',
		'numberposts' => 20,
	)
);
$mapped_product_id = 0;
foreach ( $test_products as $test_product ) {
	if ( 'CI Shopify mapped product' === get_the_title( $test_product ) ) {
		$mapped_product_id = (int) $test_product->ID;
		break;
	}
}
codematrix_mcp_assert( $mapped_product_id > 0, 'MCP write tests use a real test product' );

$create_group = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 6,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/create-group',
				'parameters'   => array(
					'name'                => 'CodeMatrix MCP CI Group',
					'category_visibility' => 'none',
				),
			),
		),
	),
	$admin_session
);
$create_group_result = codematrix_mcp_structured_content( $create_group );
$group_id = isset( $create_group_result['data']['id'] ) ? (int) $create_group_result['data']['id'] : 0;
codematrix_mcp_assert( 200 === $create_group->get_status() && ! empty( $create_group_result['success'] ) && $group_id > 0, 'administrator creates a B2B group through MCP' );

$set_price = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 7,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/set-group-prices',
				'parameters'   => array(
					'items' => array(
						array(
							'product_id'    => $mapped_product_id,
							'group_id'      => $group_id,
							'regular_price' => 125.5,
						),
					),
				),
			),
		),
	),
	$admin_session
);
$set_price_result = codematrix_mcp_structured_content( $set_price );
$price_meta_key = 'b2bking_regular_product_price_group_' . $group_id;
$stored_price = get_post_meta( $mapped_product_id, $price_meta_key, true );
codematrix_mcp_assert( 200 === $set_price->get_status() && ! empty( $set_price_result['success'] ) && 1 === (int) ( $set_price_result['data']['updated'] ?? 0 ), 'administrator executes a B2B group price write through MCP' );
codematrix_mcp_assert( abs( (float) $stored_price - 125.5 ) < 0.00001, 'MCP group price write is persisted in WordPress post meta' );

$category = wp_insert_term( 'CodeMatrix MCP CI Category', 'product_cat' );
codematrix_mcp_assert( ! is_wp_error( $category ) && ! empty( $category['term_id'] ), 'visibility test category is created' );
$category_id = (int) $category['term_id'];
$set_visibility = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 10,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/set-visibility',
				'parameters'   => array(
					'object_type'    => 'category',
					'ids'            => array( $category_id ),
					'show_to_groups' => array( $group_id ),
				),
			),
		),
	),
	$admin_session
);
$visibility_result = codematrix_mcp_structured_content( $set_visibility );
$visibility_meta = get_term_meta( $category_id, 'b2bking_group_' . $group_id, true );
codematrix_mcp_assert( 200 === $set_visibility->get_status() && ! empty( $visibility_result['success'] ), 'administrator sets category visibility through MCP' );
codematrix_mcp_assert( '1' === (string) $visibility_meta, 'MCP category visibility write is persisted in term meta' );
wp_delete_term( $category_id, 'product_cat' );

$discount_column_option = 'b2bking_show_discount_in_table_setting';
$original_discount_column = (int) get_option( $discount_column_option, 0 );
$temporary_discount_column = 1 === $original_discount_column ? false : true;
$update_configuration = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 11,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/update-store-configuration',
				'parameters'   => array( 'tiered_table_discount_column' => $temporary_discount_column ),
			),
		),
	),
	$admin_session
);
$configuration_result = codematrix_mcp_structured_content( $update_configuration );
codematrix_mcp_assert( 200 === $update_configuration->get_status() && ! empty( $configuration_result['success'] ), 'administrator updates an allowlisted store setting through MCP' );
codematrix_mcp_assert( (int) get_option( $discount_column_option, 0 ) === ( $temporary_discount_column ? 1 : 0 ), 'MCP store configuration change is persisted in wp_options' );

$restore_configuration = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 12,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/update-store-configuration',
				'parameters'   => array( 'tiered_table_discount_column' => (bool) $original_discount_column ),
			),
		),
	),
	$admin_session
);
$restore_result = codematrix_mcp_structured_content( $restore_configuration );
codematrix_mcp_assert( 200 === $restore_configuration->get_status() && ! empty( $restore_result['success'] ), 'MCP store configuration test restores the original setting' );
codematrix_mcp_assert( (int) get_option( $discount_column_option, 0 ) === $original_discount_column, 'original store setting is restored in wp_options' );

$get_methods = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 13,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/get-payment-shipping-methods',
				'parameters'   => array( 'audience' => 'guests' ),
			),
		),
	),
	$admin_session
);
$methods_result = codematrix_mcp_structured_content( $get_methods );
$payment_methods = $methods_result['data']['payment_methods'] ?? array();
codematrix_mcp_assert( ! empty( $methods_result['success'] ) && ! empty( $payment_methods[0]['id'] ), 'MCP returns WooCommerce payment gateway IDs for the guest audience' );
$gateway_id = (string) $payment_methods[0]['id'];
$initial_gateway_allowed = ! empty( $payment_methods[0]['allowed'] );
$toggle_field = $initial_gateway_allowed ? 'block_payment_methods' : 'allow_payment_methods';
$restore_field = $initial_gateway_allowed ? 'allow_payment_methods' : 'block_payment_methods';

$toggle_method = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 14,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/set-payment-shipping-methods',
				'parameters'   => array(
					'audience'    => 'guests',
					$toggle_field => array( $gateway_id ),
				),
			),
		),
	),
	$admin_session
);
$toggle_result = codematrix_mcp_structured_content( $toggle_method );
codematrix_mcp_assert( 200 === $toggle_method->get_status() && ! empty( $toggle_result['success'] ), 'administrator changes a guest payment-method rule through MCP' );

$verify_method = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 15,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/get-payment-shipping-methods',
				'parameters'   => array( 'audience' => 'guests' ),
			),
		),
	),
	$admin_session
);
$verify_result = codematrix_mcp_structured_content( $verify_method );
$verified_methods = $verify_result['data']['payment_methods'] ?? array();
$verified_gateway = array_values( array_filter( $verified_methods, static function ( $method ) use ( $gateway_id ) {
	return $gateway_id === (string) $method['id'];
} ) );
codematrix_mcp_assert( ! empty( $verified_gateway ) && (bool) $verified_gateway[0]['allowed'] !== $initial_gateway_allowed, 'MCP payment-method restriction is visible in the read-back' );

$restore_method = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 16,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/set-payment-shipping-methods',
				'parameters'   => array(
					'audience'      => 'guests',
					$restore_field => array( $gateway_id ),
				),
			),
		),
	),
	$admin_session
);
$restore_method_result = codematrix_mcp_structured_content( $restore_method );
$gateway_option_key = 'b2bking_logged_out_users_payment_method_' . $gateway_id;
codematrix_mcp_assert( 200 === $restore_method->get_status() && ! empty( $restore_method_result['success'] ), 'MCP payment-method test restores the original rule' );
codematrix_mcp_assert( (int) get_option( $gateway_option_key, 1 ) === ( $initial_gateway_allowed ? 1 : 0 ), 'original guest payment-method option is restored' );

$group_payment_read = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 31,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/get-payment-shipping-methods',
				'parameters'   => array( 'audience' => 'group', 'group_id' => $group_id ),
			),
		),
	),
	$admin_session
);
$group_payment_result = codematrix_mcp_structured_content( $group_payment_read );
$group_payment_methods = $group_payment_result['data']['payment_methods'] ?? array();
$group_gateway = array_values( array_filter( $group_payment_methods, static function ( $method ) use ( $gateway_id ) {
	return $gateway_id === (string) $method['id'];
} ) );
codematrix_mcp_assert( ! empty( $group_gateway ), 'MCP returns payment gateways for a specific B2B group' );
$initial_group_payment_allowed = ! empty( $group_gateway[0]['allowed'] );
$group_payment_toggle_field = 'block_payment_methods';
$group_payment_restore_field = $initial_group_payment_allowed ? 'allow_payment_methods' : 'block_payment_methods';

$group_payment_toggle = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 32,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/set-payment-shipping-methods',
				'parameters'   => array(
					'audience'               => 'group',
					'group_id'               => $group_id,
					$group_payment_toggle_field => array( $gateway_id ),
				),
			),
		),
	),
	$admin_session
);
$group_payment_toggle_result = codematrix_mcp_structured_content( $group_payment_toggle );
codematrix_mcp_assert( 200 === $group_payment_toggle->get_status() && ! empty( $group_payment_toggle_result['success'] ), 'administrator changes a B2B-group payment restriction through MCP' );

$original_subscriber_b2b = get_user_meta( $subscriber->ID, 'b2bking_b2buser', true );
$original_subscriber_group = get_user_meta( $subscriber->ID, 'b2bking_customergroup', true );
update_user_meta( $subscriber->ID, 'b2bking_b2buser', 'yes' );
update_user_meta( $subscriber->ID, 'b2bking_customergroup', $group_id );
b2bking()->clear_caches_transients( $subscriber->ID );
wp_set_current_user( $subscriber->ID );
$payment_probe = (object) array( 'id' => $gateway_id, 'title' => 'CI payment gateway' );
$filtered_gateways = apply_filters( 'woocommerce_available_payment_gateways', array( $gateway_id => $payment_probe ) );
codematrix_mcp_assert( ! isset( $filtered_gateways[ $gateway_id ] ), 'WooCommerce checkout filter removes a payment gateway blocked for the current B2B group' );
wp_set_current_user( $admin->ID );
update_user_meta( $subscriber->ID, 'b2bking_b2buser', $original_subscriber_b2b );
update_user_meta( $subscriber->ID, 'b2bking_customergroup', $original_subscriber_group );
b2bking()->clear_caches_transients( $subscriber->ID );

$group_payment_verify = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 33,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/get-payment-shipping-methods',
				'parameters'   => array( 'audience' => 'group', 'group_id' => $group_id ),
			),
		),
	),
	$admin_session
);
$group_payment_verify_result = codematrix_mcp_structured_content( $group_payment_verify );
$group_payment_verify_methods = $group_payment_verify_result['data']['payment_methods'] ?? array();
$group_payment_verify_gateway = array_values( array_filter( $group_payment_verify_methods, static function ( $method ) use ( $gateway_id ) {
	return $gateway_id === (string) $method['id'];
} ) );
codematrix_mcp_assert( ! empty( $group_payment_verify_gateway ) && false === (bool) $group_payment_verify_gateway[0]['allowed'], 'B2B-group payment restriction is visible in read-back' );

$group_payment_restore = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 34,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/set-payment-shipping-methods',
				'parameters'   => array(
					'audience'                => 'group',
					'group_id'                => $group_id,
					$group_payment_restore_field => array( $gateway_id ),
				),
			),
		),
	),
	$admin_session
);
$group_payment_restore_result = codematrix_mcp_structured_content( $group_payment_restore );
$group_gateway_option_key = 'b2bking_group_payment_method_' . $gateway_id;
codematrix_mcp_assert( 200 === $group_payment_restore->get_status() && ! empty( $group_payment_restore_result['success'] ), 'MCP restores the original B2B-group payment rule' );
codematrix_mcp_assert( (int) get_option( $group_gateway_option_key, 1 ) === ( $initial_group_payment_allowed ? 1 : 0 ), 'original B2B-group payment option is restored' );

$shipping_zone = new WC_Shipping_Zone();
$shipping_zone->set_zone_name( 'CodeMatrix MCP CI Zone' );
$shipping_zone_id = (int) $shipping_zone->save();
$shipping_instance_id = (int) $shipping_zone->add_shipping_method( 'flat_rate' );
codematrix_mcp_assert( $shipping_zone_id > 0 && $shipping_instance_id > 0, 'temporary WooCommerce shipping zone and flat-rate instance are created' );
WC_Cache_Helper::get_transient_version( 'shipping', true );

$get_shipping_methods = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 26,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/get-payment-shipping-methods',
				'parameters'   => array( 'audience' => 'guests' ),
			),
		),
	),
	$admin_session
);
$get_shipping_result = codematrix_mcp_structured_content( $get_shipping_methods );
$shipping_key = 'flat_rate:' . $shipping_instance_id;
$ci_shipping_methods = $get_shipping_result['data']['shipping_methods'] ?? array();
$ci_shipping_method = array_values( array_filter( $ci_shipping_methods, static function ( $method ) use ( $shipping_key ) {
	return $shipping_key === (string) $method['key'];
} ) );
codematrix_mcp_assert( ! empty( $ci_shipping_method ), 'MCP read response includes the temporary zone shipping method key' );
$initial_shipping_allowed = ! empty( $ci_shipping_method[0]['allowed'] );
$toggle_shipping_field = $initial_shipping_allowed ? 'block_shipping_methods' : 'allow_shipping_methods';
$restore_shipping_field = $initial_shipping_allowed ? 'allow_shipping_methods' : 'block_shipping_methods';

$toggle_shipping = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 27,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/set-payment-shipping-methods',
				'parameters'   => array(
					'audience'          => 'guests',
					$toggle_shipping_field => array( $shipping_key ),
				),
			),
		),
	),
	$admin_session
);
$toggle_shipping_result = codematrix_mcp_structured_content( $toggle_shipping );
codematrix_mcp_assert( 200 === $toggle_shipping->get_status() && ! empty( $toggle_shipping_result['success'] ), 'administrator changes a guest shipping-method rule through MCP' );

$verify_shipping = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 28,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/get-payment-shipping-methods',
				'parameters'   => array( 'audience' => 'guests' ),
			),
		),
	),
	$admin_session
);
$verify_shipping_result = codematrix_mcp_structured_content( $verify_shipping );
$verified_shipping_methods = $verify_shipping_result['data']['shipping_methods'] ?? array();
$verified_shipping_method = array_values( array_filter( $verified_shipping_methods, static function ( $method ) use ( $shipping_key ) {
	return $shipping_key === (string) $method['key'];
} ) );
codematrix_mcp_assert( ! empty( $verified_shipping_method ) && (bool) $verified_shipping_method[0]['allowed'] !== $initial_shipping_allowed, 'MCP shipping-method restriction is visible in the read-back' );

$restore_shipping = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 29,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/set-payment-shipping-methods',
				'parameters'   => array(
					'audience'            => 'guests',
					$restore_shipping_field => array( $shipping_key ),
				),
			),
		),
	),
	$admin_session
);
$restore_shipping_result = codematrix_mcp_structured_content( $restore_shipping );
codematrix_mcp_assert( 200 === $restore_shipping->get_status() && ! empty( $restore_shipping_result['success'] ), 'MCP shipping-method test restores the original rule' );
$restore_shipping_check = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 30,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/get-payment-shipping-methods',
				'parameters'   => array( 'audience' => 'guests' ),
			),
		),
	),
	$admin_session
);
$restored_shipping_result = codematrix_mcp_structured_content( $restore_shipping_check );
$restored_shipping_methods = $restored_shipping_result['data']['shipping_methods'] ?? array();
$restored_shipping_method = array_values( array_filter( $restored_shipping_methods, static function ( $method ) use ( $shipping_key ) {
	return $shipping_key === (string) $method['key'];
} ) );
codematrix_mcp_assert( ! empty( $restored_shipping_method ) && (bool) $restored_shipping_method[0]['allowed'] === $initial_shipping_allowed, 'original guest shipping-method rule is restored' );

$group_shipping_read = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 35,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/get-payment-shipping-methods',
				'parameters'   => array( 'audience' => 'group', 'group_id' => $group_id ),
			),
		),
	),
	$admin_session
);
$group_shipping_result = codematrix_mcp_structured_content( $group_shipping_read );
$group_shipping_methods = $group_shipping_result['data']['shipping_methods'] ?? array();
$group_shipping_method = array_values( array_filter( $group_shipping_methods, static function ( $method ) use ( $shipping_key ) {
	return $shipping_key === (string) $method['key'];
} ) );
codematrix_mcp_assert( ! empty( $group_shipping_method ), 'MCP returns shipping methods for a specific B2B group' );
$initial_group_shipping_allowed = ! empty( $group_shipping_method[0]['allowed'] );
$group_shipping_toggle_field = 'block_shipping_methods';
$group_shipping_restore_field = $initial_group_shipping_allowed ? 'allow_shipping_methods' : 'block_shipping_methods';

$group_shipping_toggle = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 36,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/set-payment-shipping-methods',
				'parameters'   => array(
					'audience'                 => 'group',
					'group_id'                 => $group_id,
					$group_shipping_toggle_field => array( $shipping_key ),
				),
			),
		),
	),
	$admin_session
);
$group_shipping_toggle_result = codematrix_mcp_structured_content( $group_shipping_toggle );
codematrix_mcp_assert( 200 === $group_shipping_toggle->get_status() && ! empty( $group_shipping_toggle_result['success'] ), 'administrator changes a B2B-group shipping restriction through MCP' );

update_user_meta( $subscriber->ID, 'b2bking_b2buser', 'yes' );
update_user_meta( $subscriber->ID, 'b2bking_customergroup', $group_id );
b2bking()->clear_caches_transients( $subscriber->ID );
wp_set_current_user( $subscriber->ID );
$shipping_probe = new WC_Shipping_Rate( $shipping_key, 'CI flat rate', '5.00', array(), 'flat_rate', $shipping_instance_id );
$filtered_rates = apply_filters( 'woocommerce_package_rates', array( $shipping_key => $shipping_probe ), array() );
codematrix_mcp_assert( ! isset( $filtered_rates[ $shipping_key ] ), 'WooCommerce shipping rates filter removes a method blocked for the current B2B group' );
wp_set_current_user( $admin->ID );
update_user_meta( $subscriber->ID, 'b2bking_b2buser', $original_subscriber_b2b );
update_user_meta( $subscriber->ID, 'b2bking_customergroup', $original_subscriber_group );
b2bking()->clear_caches_transients( $subscriber->ID );

$group_shipping_verify = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 37,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/get-payment-shipping-methods',
				'parameters'   => array( 'audience' => 'group', 'group_id' => $group_id ),
			),
		),
	),
	$admin_session
);
$group_shipping_verify_result = codematrix_mcp_structured_content( $group_shipping_verify );
$group_shipping_verify_methods = $group_shipping_verify_result['data']['shipping_methods'] ?? array();
$group_shipping_verify_method = array_values( array_filter( $group_shipping_verify_methods, static function ( $method ) use ( $shipping_key ) {
	return $shipping_key === (string) $method['key'];
} ) );
codematrix_mcp_assert( ! empty( $group_shipping_verify_method ) && false === (bool) $group_shipping_verify_method[0]['allowed'], 'B2B-group shipping restriction is visible in read-back' );

$group_shipping_restore = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 38,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/set-payment-shipping-methods',
				'parameters'   => array(
					'audience'                  => 'group',
					'group_id'                  => $group_id,
					$group_shipping_restore_field => array( $shipping_key ),
				),
			),
		),
	),
	$admin_session
);
$group_shipping_restore_result = codematrix_mcp_structured_content( $group_shipping_restore );
codematrix_mcp_assert( 200 === $group_shipping_restore->get_status() && ! empty( $group_shipping_restore_result['success'] ), 'MCP restores the original B2B-group shipping rule' );

$group_shipping_restore_check = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 39,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/get-payment-shipping-methods',
				'parameters'   => array( 'audience' => 'group', 'group_id' => $group_id ),
			),
		),
	),
	$admin_session
);
$group_shipping_restore_result = codematrix_mcp_structured_content( $group_shipping_restore_check );
$group_shipping_restored_methods = $group_shipping_restore_result['data']['shipping_methods'] ?? array();
$group_shipping_restored_method = array_values( array_filter( $group_shipping_restored_methods, static function ( $method ) use ( $shipping_key ) {
	return $shipping_key === (string) $method['key'];
} ) );
codematrix_mcp_assert( ! empty( $group_shipping_restored_method ) && (bool) $group_shipping_restored_method[0]['allowed'] === $initial_group_shipping_allowed, 'original B2B-group shipping rule is restored' );

$shipping_zone->delete();
WC_Cache_Helper::get_transient_version( 'shipping', true );

$set_customer_price = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 8,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/set-customer-prices',
				'parameters'   => array(
					'email' => $subscriber->user_email,
					'items' => array(
						array(
							'product_id'    => $mapped_product_id,
							'regular_price' => '88.75',
						),
					),
				),
			),
		),
	),
	$admin_session
);
$customer_price_result = codematrix_mcp_structured_content( $set_customer_price );
$customer_prices = b2bking()->get_user_product_prices( $mapped_product_id, $subscriber->ID );
codematrix_mcp_assert( 200 === $set_customer_price->get_status() && ! empty( $customer_price_result['success'] ) && 1 === (int) ( $customer_price_result['data']['updated'] ?? 0 ), 'administrator sets an individual customer price through MCP using email resolution' );
codematrix_mcp_assert( abs( (float) $customer_prices['regular'] - 88.75 ) < 0.00001, 'MCP customer price is persisted for the resolved WordPress user' );

$assign_group = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 21,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/assign-customer-group',
				'parameters'   => array(
					'user_id'  => $subscriber->ID,
					'group_id' => $group_id,
				),
			),
		),
	),
	$admin_session
);
$assign_group_result = codematrix_mcp_structured_content( $assign_group );
codematrix_mcp_assert( 200 === $assign_group->get_status() && ! empty( $assign_group_result['success'] ), 'administrator assigns a customer to a B2B group through MCP' );
codematrix_mcp_assert( 'yes' === get_user_meta( $subscriber->ID, 'b2bking_b2buser', true ) && (string) $group_id === (string) b2bking()->get_user_group( $subscriber->ID ), 'MCP group assignment is persisted for the customer' );

$remove_group = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 22,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/assign-customer-group',
				'parameters'   => array(
					'user_id'  => $subscriber->ID,
					'group_id' => 0,
				),
			),
		),
	),
	$admin_session
);
$remove_group_result = codematrix_mcp_structured_content( $remove_group );
codematrix_mcp_assert( 200 === $remove_group->get_status() && ! empty( $remove_group_result['success'] ), 'administrator removes the customer from B2B through MCP' );
codematrix_mcp_assert( 'no' === get_user_meta( $subscriber->ID, 'b2bking_b2buser', true ) && 'no' === (string) b2bking()->get_user_group( $subscriber->ID ), 'MCP customer group removal is persisted' );

$parent_id = wp_insert_user(
	array(
		'user_login' => 'ci_parent_account',
		'user_pass'  => wp_generate_password(),
		'user_email' => 'ci-parent@example.test',
		'role'       => 'subscriber',
	)
);
$child_id = wp_insert_user(
	array(
		'user_login' => 'ci_child_account',
		'user_pass'  => wp_generate_password(),
		'user_email' => 'ci-child@example.test',
		'role'       => 'subscriber',
	)
);
$grandchild_id = wp_insert_user(
	array(
		'user_login' => 'ci_grandchild_account',
		'user_pass'  => wp_generate_password(),
		'user_email' => 'ci-grandchild@example.test',
		'role'       => 'subscriber',
	)
);
codematrix_mcp_assert( ! is_wp_error( $parent_id ) && ! is_wp_error( $child_id ) && ! is_wp_error( $grandchild_id ), 'two-level subaccount test users are created' );
update_user_meta( $parent_id, 'b2bking_account_type', 'parent' );
update_user_meta( $parent_id, 'b2bking_subaccounts_list', (string) $child_id );
update_user_meta( $child_id, 'b2bking_account_type', 'subaccount' );
update_user_meta( $child_id, 'b2bking_account_parent', $parent_id );
update_user_meta( $child_id, 'b2bking_b2buser', 'yes' );
update_user_meta( $child_id, 'b2bking_subaccounts_list', (string) $grandchild_id );
update_user_meta( $grandchild_id, 'b2bking_account_type', 'subaccount' );
update_user_meta( $grandchild_id, 'b2bking_account_parent', $child_id );
update_user_meta( $grandchild_id, 'b2bking_b2buser', 'yes' );

$assign_hierarchy = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 23,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/assign-customer-group',
				'parameters'   => array(
					'user_id'  => $parent_id,
					'group_id' => $group_id,
				),
			),
		),
	),
	$admin_session
);
$assign_hierarchy_result = codematrix_mcp_structured_content( $assign_hierarchy );
codematrix_mcp_assert( 200 === $assign_hierarchy->get_status() && ! empty( $assign_hierarchy_result['success'] ), 'MCP group assignment succeeds for a parent account with two subaccount levels' );
codematrix_mcp_assert(
	(string) $group_id === (string) b2bking()->get_user_group( $parent_id )
	&& (string) $group_id === (string) b2bking()->get_user_group( $child_id )
	&& (string) $group_id === (string) b2bking()->get_user_group( $grandchild_id ),
	'parent, child and grandchild all receive the assigned B2B group'
);

$direct_subaccount_change = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 25,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/assign-customer-group',
				'parameters'   => array(
					'user_id'  => $child_id,
					'group_id' => 0,
				),
			),
		),
	),
	$admin_session
);
$direct_subaccount_json = wp_json_encode( $direct_subaccount_change->get_data(), JSON_UNESCAPED_SLASHES );
codematrix_mcp_assert(
	200 === $direct_subaccount_change->get_status()
	&& false !== strpos( $direct_subaccount_json, '"isError":true' )
	&& false !== strpos( strtolower( $direct_subaccount_json ), 'subaccount' ),
	'MCP rejects direct group changes for a subaccount'
);
codematrix_mcp_assert( (string) $group_id === (string) b2bking()->get_user_group( $child_id ), 'rejected direct subaccount change leaves the inherited group unchanged' );

$remove_hierarchy = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 24,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/assign-customer-group',
				'parameters'   => array(
					'user_id'  => $parent_id,
					'group_id' => 0,
				),
			),
		),
	),
	$admin_session
);
$remove_hierarchy_result = codematrix_mcp_structured_content( $remove_hierarchy );
codematrix_mcp_assert( 200 === $remove_hierarchy->get_status() && ! empty( $remove_hierarchy_result['success'] ), 'MCP B2B group removal succeeds for the parent account' );
codematrix_mcp_assert(
	'no' === (string) b2bking()->get_user_group( $parent_id )
	&& 'no' === (string) b2bking()->get_user_group( $child_id )
	&& 'no' === (string) b2bking()->get_user_group( $grandchild_id ),
	'B2B group removal propagates through both subaccount levels'
);

$create_rule = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 17,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/create-pricing-rule',
				'parameters'   => array(
					'name'              => 'CodeMatrix MCP CI Pricing Rule',
					'type'              => 'discount_percentage',
					'amount'            => 10,
					'target'            => 'all_b2b',
					'scope'             => 'all_products',
					'show_as_sale_price' => false,
				),
			),
		),
	),
	$admin_session
);
$create_rule_result = codematrix_mcp_structured_content( $create_rule );
$rule_id = isset( $create_rule_result['data']['id'] ) ? (int) $create_rule_result['data']['id'] : 0;
codematrix_mcp_assert( 200 === $create_rule->get_status() && ! empty( $create_rule_result['success'] ) && $rule_id > 0, 'administrator creates a dynamic pricing rule through MCP' );
codematrix_mcp_assert( 'publish' === get_post_status( $rule_id ), 'new MCP pricing rule is published only after its metadata is saved' );

$pricing_product = wc_get_product( $mapped_product_id );
$pricing_product->set_regular_price( '100.00' );
$pricing_product->set_price( '100.00' );
$pricing_product->set_stock_status( 'instock' );
$pricing_product->save();
if ( ! is_object( WC()->cart ) ) {
	if ( ! is_object( WC()->session ) ) {
		WC()->session = new WC_Session_Handler();
		WC()->session->init();
	}
	if ( ! is_object( WC()->customer ) ) {
		WC()->customer = new WC_Customer( $admin->ID, true );
	}
	WC()->cart = new WC_Cart();
}
WC()->cart->empty_cart( true );
$public_pricing = new B2bking_Public();

$original_subscriber_b2b_for_price = get_user_meta( $subscriber->ID, 'b2bking_b2buser', true );
$original_subscriber_group_for_price = get_user_meta( $subscriber->ID, 'b2bking_customergroup', true );
update_user_meta( $subscriber->ID, 'b2bking_b2buser', 'yes' );
update_user_meta( $subscriber->ID, 'b2bking_customergroup', $group_id );
b2bking()->clear_caches_transients( $subscriber->ID );
wp_set_current_user( $subscriber->ID );
$individual_price = $public_pricing->b2bking_individual_pricing_fixed_price( 100, $pricing_product );
$individual_price = $public_pricing->b2bking_tiered_pricing_fixed_price( $individual_price, $pricing_product );
codematrix_mcp_assert( abs( (float) $individual_price - 88.75 ) < 0.00001, 'individual customer price takes precedence over the B2B group price' );
update_user_meta( $subscriber->ID, 'b2bking_b2buser', $original_subscriber_b2b_for_price );
update_user_meta( $subscriber->ID, 'b2bking_customergroup', $original_subscriber_group_for_price );
b2bking()->clear_caches_transients( $subscriber->ID );

$original_parent_b2b_for_price = get_user_meta( $parent_id, 'b2bking_b2buser', true );
$original_parent_group_for_price = get_user_meta( $parent_id, 'b2bking_customergroup', true );
update_user_meta( $parent_id, 'b2bking_b2buser', 'yes' );
update_user_meta( $parent_id, 'b2bking_customergroup', $group_id );
b2bking()->clear_caches_transients( $parent_id );
wp_set_current_user( $parent_id );
$group_price = $public_pricing->b2bking_tiered_pricing_fixed_price( 100, $pricing_product );
echo 'PRICE_DEBUG: ' . wp_json_encode(
	array(
		'user_id'           => get_current_user_id(),
		'user_b2b'          => get_user_meta( $parent_id, 'b2bking_b2buser', true ),
		'user_group_meta'   => get_user_meta( $parent_id, 'b2bking_customergroup', true ),
		'resolved_group'    => b2bking()->get_user_group( $parent_id ),
		'group_price_meta'  => get_post_meta( $mapped_product_id, 'b2bking_regular_product_price_group_' . $group_id, true ),
		'individual_prices' => b2bking()->get_user_product_prices( $mapped_product_id, $parent_id ),
		'user_tiers'        => b2bking()->get_user_product_tiers( $mapped_product_id, $parent_id ),
		'cart_is_object'    => is_object( WC()->cart ),
		'price_result'      => $group_price,
	),
	JSON_UNESCAPED_SLASHES
) . PHP_EOL;
codematrix_mcp_assert( abs( (float) $group_price - 125.5 ) < 0.00001, 'B2B group regular price is applied by the WooCommerce product pricing method' );

$pricing_product->set_regular_price( '125.50' );
$pricing_product->set_price( '125.50' );
$pricing_product->save();
WC()->cart->empty_cart( true );
$cart_item_key = WC()->cart->add_to_cart( $mapped_product_id, 1 );
codematrix_mcp_assert( false !== $cart_item_key, 'B2B test product is added to the WooCommerce cart' );
WC()->cart->calculate_totals();
$cart_subtotal_before_rule = (float) WC()->cart->get_subtotal();
remove_action( 'woocommerce_cart_calculate_fees', array( 'B2bking_Dynamic_Rules', 'b2bking_dynamic_rule_cart_discount' ) );
WC()->cart->fees_api()->remove_all_fees();
B2bking_Dynamic_Rules::b2bking_dynamic_rule_cart_discount( WC()->cart );
$dynamic_discount_fees = WC()->cart->get_fees();
$dynamic_discount_total = array_sum( array_map( static function ( $fee ) {
	return (float) $fee->amount;
}, $dynamic_discount_fees ) );
codematrix_mcp_assert( abs( $cart_subtotal_before_rule - 125.5 ) < 0.02, 'B2B group price is reflected in the WooCommerce cart subtotal' );
codematrix_mcp_assert( abs( $dynamic_discount_total + 12.55 ) < 0.02, 'published 10 percent all-B2B pricing rule applies the expected cart discount fee' );
WC()->cart->empty_cart( true );
update_user_meta( $parent_id, 'b2bking_b2buser', $original_parent_b2b_for_price );
update_user_meta( $parent_id, 'b2bking_customergroup', $original_parent_group_for_price );
b2bking()->clear_caches_transients( $parent_id );
wp_set_current_user( $admin->ID );

$disable_rule = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 18,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/set-rule-status',
				'parameters'   => array( 'rule_id' => $rule_id, 'status' => 'disabled' ),
			),
		),
	),
	$admin_session
);
$disable_rule_result = codematrix_mcp_structured_content( $disable_rule );
codematrix_mcp_assert( 200 === $disable_rule->get_status() && ! empty( $disable_rule_result['success'] ) && 'draft' === get_post_status( $rule_id ), 'MCP disables a pricing rule by returning it to draft' );

$enable_rule = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 19,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/set-rule-status',
				'parameters'   => array( 'rule_id' => $rule_id, 'status' => 'enabled' ),
			),
		),
	),
	$admin_session
);
$enable_rule_result = codematrix_mcp_structured_content( $enable_rule );
codematrix_mcp_assert( 200 === $enable_rule->get_status() && ! empty( $enable_rule_result['success'] ) && 'publish' === get_post_status( $rule_id ), 'MCP re-enables the pricing rule' );

$trash_rule = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 20,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/set-rule-status',
				'parameters'   => array( 'rule_id' => $rule_id, 'status' => 'trash' ),
			),
		),
	),
	$admin_session
);
$trash_rule_result = codematrix_mcp_structured_content( $trash_rule );
codematrix_mcp_assert( 200 === $trash_rule->get_status() && ! empty( $trash_rule_result['success'] ) && 'trash' === get_post_status( $rule_id ), 'MCP trashes the temporary pricing rule after lifecycle checks' );

$missing_customer = codematrix_mcp_request(
	$admin->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 9,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/set-customer-prices',
				'parameters'   => array(
					'user_id' => 999999,
					'items'   => array(
						array(
							'product_id'    => $mapped_product_id,
							'regular_price' => '99.00',
						),
					),
				),
			),
		),
	),
	$admin_session
);
$missing_customer_json = wp_json_encode( $missing_customer->get_data(), JSON_UNESCAPED_SLASHES );
codematrix_mcp_assert(
	200 === $missing_customer->get_status()
	&& false !== strpos( $missing_customer_json, '"isError":true' )
	&& false !== strpos( strtolower( $missing_customer_json ), 'not found' ),
	'MCP customer price ability rejects an unknown WordPress user ID'
);

$subscriber_session = codematrix_mcp_open_session( $subscriber->ID, 'codematrix-subscriber-ci' );
$execute_write = codematrix_mcp_request(
	$subscriber->ID,
	array(
		'jsonrpc' => '2.0',
		'id'      => 5,
		'method'  => 'tools/call',
		'params'  => array(
			'name'      => 'mcp-adapter-execute-ability',
			'arguments' => array(
				'ability_name' => 'b2bking/set-group-prices',
				'parameters'   => array(
					'items' => array(
						array(
							'product_id' => $mapped_product_id,
							'group_id'      => $group_id,
							'regular_price' => 55.25,
						),
					),
				),
			),
		),
	),
	$subscriber_session
);
$execute_write_json = wp_json_encode( $execute_write->get_data(), JSON_UNESCAPED_SLASHES );
codematrix_mcp_assert( 200 === $execute_write->get_status(), 'Subscriber MCP write attempt receives a protocol-level tool result' );
codematrix_mcp_assert(
	false !== strpos( $execute_write_json, '"isError":true' )
	&& ( false !== strpos( strtolower( $execute_write_json ), 'permission' ) || false !== strpos( strtolower( $execute_write_json ), 'capability' ) )
	&& false === strpos( strtolower( $execute_write_json ), 'invalid input' ),
	'MCP transport denies Subscriber execution of a valid B2BKing write request'
);
$price_after_denied_write = get_post_meta( $mapped_product_id, $price_meta_key, true );
codematrix_mcp_assert( abs( (float) $price_after_denied_write - 125.5 ) < 0.00001, 'denied MCP write does not change the stored group price' );

delete_post_meta( $mapped_product_id, $price_meta_key );
wp_delete_post( $group_id, true );

// Close both sessions to keep the test database clean.
foreach ( array( $admin_session => $admin->ID, $subscriber_session => $subscriber->ID ) as $session_id => $user_id ) {
	$delete = codematrix_mcp_request( $user_id, null, $session_id, 'DELETE' );
	codematrix_mcp_assert( 200 === $delete->get_status(), 'MCP session is terminated cleanly' );
}

echo 'MCP Adapter HTTP transport smoke tests passed.' . PHP_EOL;
