<?php
/**
 * Minimal reactivation smoke test. Does not recreate records from wp-smoke.php.
 */

function codematrix_reactivation_assert( $condition, $message ) {
	if ( ! $condition ) {
		fwrite( STDERR, 'FAIL: ' . $message . PHP_EOL );
		exit( 1 );
	}
	echo 'PASS: ' . $message . PHP_EOL;
}

require_once ABSPATH . 'wp-admin/includes/plugin.php';
codematrix_reactivation_assert( is_plugin_active( 'codematrix-b2b/b2bking.php' ), 'CodeMatrix B2B remains active after reactivation' );
codematrix_reactivation_assert( function_exists( 'b2bking' ), 'B2BKing bootstrap is loaded after reactivation' );
codematrix_reactivation_assert( class_exists( 'B2bking' ), 'main B2BKing class is loaded after reactivation' );
codematrix_reactivation_assert( function_exists( 'WC' ) && WC(), 'WooCommerce remains loaded after reactivation' );

$routes = rest_get_server()->get_routes();
codematrix_reactivation_assert( isset( $routes['/wc/v3/b2bking/status'] ), 'Shopify status route is registered after reactivation' );

$admin = get_user_by( 'login', 'admin' );
wp_set_current_user( $admin ? $admin->ID : 0 );
$request  = new WP_REST_Request( 'GET', '/wc/v3/b2bking/status' );
$response = rest_do_request( $request );
codematrix_reactivation_assert( 200 === $response->get_status(), 'administrator can read status after reactivation' );

echo 'WordPress/WooCommerce reactivation smoke test passed.' . PHP_EOL;
