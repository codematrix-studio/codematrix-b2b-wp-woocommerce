<?php
/**
 * WordPress/WooCommerce runtime smoke tests.
 *
 * Run inside an installed WordPress site with WooCommerce and this plugin active:
 * wp eval-file tests/runtime/wp-smoke.php
 */

function codematrix_runtime_assert( $condition, $message ) {
	if ( ! $condition ) {
		fwrite( STDERR, 'FAIL: ' . $message . PHP_EOL );
		exit( 1 );
	}
	echo 'PASS: ' . $message . PHP_EOL;
}

require_once ABSPATH . 'wp-admin/includes/plugin.php';
$active_plugins = (array) get_option( 'active_plugins', array() );
echo 'Active plugin basenames: ' . implode( ', ', $active_plugins ) . PHP_EOL;
echo 'CodeMatrix plugin active: ' . ( is_plugin_active( 'codematrix-b2b/b2bking.php' ) ? 'yes' : 'no' ) . PHP_EOL;
echo 'Main plugin file exists: ' . ( file_exists( WP_PLUGIN_DIR . '/codematrix-b2b/b2bking.php' ) ? 'yes' : 'no' ) . PHP_EOL;
echo 'b2bking_run exists: ' . ( function_exists( 'b2bking_run' ) ? 'yes' : 'no' ) . PHP_EOL;

codematrix_runtime_assert( function_exists( 'b2bking' ), 'B2BKing bootstrap function is available' );
codematrix_runtime_assert( class_exists( 'B2bking' ), 'main B2BKing class is loaded' );
codematrix_runtime_assert( class_exists( 'B2bking_Shopify_Rest' ), 'Shopify REST integration class is loaded' );
codematrix_runtime_assert( function_exists( 'WC' ) && WC(), 'WooCommerce is loaded' );
codematrix_runtime_assert( defined( 'WC_PLUGIN_FILE' ), 'WooCommerce plugin file constant is defined' );

$server = rest_get_server();
$routes = $server->get_routes();
codematrix_runtime_assert( isset( $routes['/wc/v3/b2bking/status'] ), 'Shopify status REST route is registered' );
codematrix_runtime_assert( isset( $routes['/wc/v3/b2bking/mappings'] ), 'Shopify mappings REST route is registered' );

wp_set_current_user( 0 );
$anonymous_request = new WP_REST_Request( 'GET', '/wc/v3/b2bking/status' );
$anonymous_response = rest_do_request( $anonymous_request );
codematrix_runtime_assert( $anonymous_response->get_status() >= 400, 'anonymous status request is denied' );

$admin = get_user_by( 'login', 'admin' );
codematrix_runtime_assert( $admin instanceof WP_User, 'CI administrator account exists' );
wp_set_current_user( $admin->ID );

$status_request = new WP_REST_Request( 'GET', '/wc/v3/b2bking/status' );
$status_response = rest_do_request( $status_request );
codematrix_runtime_assert( 200 === $status_response->get_status(), 'administrator can read Shopify status' );
$status = $status_response->get_data();
codematrix_runtime_assert( is_array( $status ) && ! empty( $status['active'] ) && isset( $status['version'], $status['group_ids'] ), 'Shopify status response has the expected fields' );

$mappings_request = new WP_REST_Request( 'GET', '/wc/v3/b2bking/mappings' );
$mappings_request->set_param( 'shop', 'ci-example-shop' );
$mappings_response = rest_do_request( $mappings_request );
codematrix_runtime_assert( 200 === $mappings_response->get_status(), 'administrator can query an empty Shopify mapping set' );
$mappings = $mappings_response->get_data();
codematrix_runtime_assert( is_array( $mappings ) && isset( $mappings['products'], $mappings['total_pages'] ) && is_array( $mappings['products'] ), 'Shopify mappings response has the expected fields' );

$invalid_page_request = new WP_REST_Request( 'GET', '/wc/v3/b2bking/mappings' );
$invalid_page_request->set_param( 'shop', 'ci-example-shop' );
$invalid_page_request->set_param( 'page', '2abc' );
$invalid_page_response = rest_do_request( $invalid_page_request );
codematrix_runtime_assert( 400 === $invalid_page_response->get_status(), 'malformed Shopify page parameter is rejected' );

echo 'WordPress/WooCommerce runtime smoke tests passed.' . PHP_EOL;
