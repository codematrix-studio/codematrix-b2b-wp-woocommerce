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
codematrix_runtime_assert( is_plugin_active( 'codematrix-b2b/b2bking.php' ), 'CodeMatrix B2B plugin is active' );
codematrix_runtime_assert( function_exists( 'b2bking' ), 'B2BKing bootstrap function is available' );
codematrix_runtime_assert( class_exists( 'B2bking' ), 'main B2BKing class is loaded' );
codematrix_runtime_assert( class_exists( 'B2bking_Shopify_Rest' ), 'Shopify REST integration class is loaded' );
codematrix_runtime_assert( function_exists( 'WC' ) && WC(), 'WooCommerce is loaded' );
codematrix_runtime_assert( defined( 'WC_PLUGIN_FILE' ), 'WooCommerce plugin file constant is defined' );

require_once dirname( __DIR__, 2 ) . '/modules/price-storage/class-b2bking-price-storage-myisam.php';
global $wpdb;
$postmeta_engine = $wpdb->get_var(
	$wpdb->prepare(
		'SELECT ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = %s',
		$wpdb->postmeta
	)
);
codematrix_runtime_assert( ! $wpdb->last_error && is_string( $postmeta_engine ) && '' !== $postmeta_engine, 'WordPress postmeta storage engine can be identified' );
codematrix_runtime_assert( in_array( strtolower( $postmeta_engine ), array( 'innodb', 'myisam' ), true ), 'WordPress postmeta uses a supported restore engine' );
codematrix_runtime_assert( ( 'myisam' === strtolower( $postmeta_engine ) ) === B2bking_Price_Storage_MyISAM::applies(), 'Price Storage selects the correct restore path for the postmeta engine' );

codematrix_runtime_assert( class_exists( 'B2bking_Price_Storage_Job' ), 'Price Storage job runner is loaded' );
$price_job_query_fault = static function ( $query ) {
	if ( false !== strpos( $query, B2bking_Price_Storage::JOB_OPTION ) && 0 === strpos( ltrim( $query ), 'SELECT option_value' ) ) {
		return 'SELECT option_value FROM b2bking_missing_price_storage_job_table';
	}
	return $query;
};
add_filter( 'query', $price_job_query_fault );
$failed_price_job = B2bking_Price_Storage_Job::get_job( true );
remove_filter( 'query', $price_job_query_fault );
codematrix_runtime_assert( 'error' === $failed_price_job['status'] && '' !== $failed_price_job['last_error'], 'Price Storage job read SQL errors fail closed instead of returning an idle job' );

$price_table_query_fault = static function ( $query ) {
	if ( 0 === strpos( ltrim( $query ), 'SHOW TABLES LIKE' ) ) {
		return 'SELECT * FROM b2bking_missing_price_storage_table';
	}
	return $query;
};
add_filter( 'query', $price_table_query_fault );
$table_check_failed_closed = false;
try {
	B2bking_Price_Storage::table_exists( true );
} catch ( RuntimeException $error ) {
	$table_check_failed_closed = '' !== $error->getMessage();
}
remove_filter( 'query', $price_table_query_fault );
codematrix_runtime_assert( $table_check_failed_closed, 'Price Storage table existence SQL errors throw instead of being cached as a missing table' );

B2bking_Price_Storage::clear_read_cache( 1, 'ci-sql-error' );
$price_read_query_fault = static function ( $query ) {
	if ( false !== strpos( $query, 'SELECT regular_price, sale_price, tiers FROM' ) ) {
		return 'SELECT * FROM b2bking_missing_customer_prices_table';
	}
	return $query;
};
add_filter( 'query', $price_read_query_fault );
$price_read_failed_closed = false;
try {
	$found_price = false;
	B2bking_Price_Storage::get_table_value( 1, 'ci-sql-error', 'regular_price', $found_price );
} catch ( RuntimeException $error ) {
	$price_read_failed_closed = '' !== $error->getMessage();
}
remove_filter( 'query', $price_read_query_fault );
codematrix_runtime_assert( $price_read_failed_closed, 'Price Storage optimized price read SQL errors throw instead of being cached as a missing price' );

$price_config_query_fault = static function ( $query ) {
	if ( false !== strpos( $query, B2bking_Price_Storage::OPTION ) && 0 === strpos( ltrim( $query ), 'SELECT option_value' ) ) {
		return 'SELECT option_value FROM b2bking_missing_price_storage_config_table';
	}
	return $query;
};
add_filter( 'query', $price_config_query_fault );
$price_config_failed_closed = false;
try {
	B2bking_Price_Storage::get_state( true );
} catch ( RuntimeException $error ) {
	$price_config_failed_closed = '' !== $error->getMessage();
}
remove_filter( 'query', $price_config_query_fault );
codematrix_runtime_assert( $price_config_failed_closed, 'Price Storage config read SQL errors throw instead of defaulting to standard storage' );

$server = rest_get_server();
$routes = $server->get_routes();
codematrix_runtime_assert( isset( $routes['/wc/v3/b2bking/status'] ), 'Shopify status REST route is registered' );
codematrix_runtime_assert( isset( $routes['/wc/v3/b2bking/mappings'] ), 'Shopify mappings REST route is registered' );

wp_set_current_user( 0 );
$anonymous_request  = new WP_REST_Request( 'GET', '/wc/v3/b2bking/status' );
$anonymous_response = rest_do_request( $anonymous_request );
codematrix_runtime_assert( $anonymous_response->get_status() >= 400, 'anonymous status request is denied' );

$subscriber_id = wp_insert_user(
	array(
		'user_login' => 'ci_subscriber',
		'user_pass'  => wp_generate_password(),
		'user_email' => 'ci-subscriber@example.test',
		'role'       => 'subscriber',
	)
);
codematrix_runtime_assert( ! is_wp_error( $subscriber_id ), 'insufficient-capability test account is created' );
wp_set_current_user( $subscriber_id );
$subscriber_request  = new WP_REST_Request( 'GET', '/wc/v3/b2bking/status' );
$subscriber_response = rest_do_request( $subscriber_request );
codematrix_runtime_assert( $subscriber_response->get_status() >= 400, 'subscriber without WooCommerce management capability is denied' );

$admin = get_user_by( 'login', 'admin' );
codematrix_runtime_assert( $admin instanceof WP_User, 'CI administrator account exists' );
wp_set_current_user( $admin->ID );

codematrix_runtime_assert( function_exists( 'wp_get_abilities' ) && function_exists( 'wp_get_ability' ) && function_exists( 'wp_has_ability_category' ), 'WordPress Abilities API is available' );
$registered_abilities = wp_get_abilities( array( 'namespace' => 'b2bking' ) );
codematrix_runtime_assert( wp_has_ability_category( 'b2bking' ), 'B2BKing Abilities API category is registered' );
codematrix_runtime_assert( isset( $registered_abilities['b2bking/get-guide'] ), 'B2BKing guide ability is registered' );
$guide_ability = wp_get_ability( 'b2bking/get-guide' );
$write_ability = wp_get_ability( 'b2bking/set-group-prices' );
codematrix_runtime_assert( $guide_ability instanceof WP_Ability && $write_ability instanceof WP_Ability, 'read and write ability objects are available' );
codematrix_runtime_assert( true === $guide_ability->check_permissions() && true === $write_ability->check_permissions(), 'administrator passes MCP read and write ability permission callbacks' );
$guide_result = $guide_ability->execute( array( 'topic' => 'overview' ) );
codematrix_runtime_assert( is_array( $guide_result ) && 'overview' === $guide_result['topic'], 'MCP guide ability executes through the WordPress Abilities API' );

wp_set_current_user( $subscriber_id );
codematrix_runtime_assert( false === $guide_ability->check_permissions() && false === $write_ability->check_permissions(), 'subscriber is denied MCP read and write ability permissions' );
wp_set_current_user( $admin->ID );

$status_request  = new WP_REST_Request( 'GET', '/wc/v3/b2bking/status' );
$status_response = rest_do_request( $status_request );
codematrix_runtime_assert( 200 === $status_response->get_status(), 'administrator can read Shopify status' );
$status = $status_response->get_data();
codematrix_runtime_assert( is_array( $status ) && ! empty( $status['active'] ) && isset( $status['version'], $status['group_ids'] ), 'Shopify status response has the expected fields' );

$product_id = wp_insert_post(
	array(
		'post_type'   => 'product',
		'post_status' => 'publish',
		'post_title'  => 'CI Shopify mapped product',
	)
);
$other_shop_product_id = wp_insert_post(
	array(
		'post_type'   => 'product',
		'post_status' => 'publish',
		'post_title'  => 'CI product from another shop',
	)
);
codematrix_runtime_assert( $product_id > 0 && $other_shop_product_id > 0, 'mapped and foreign-shop test products are created' );

update_post_meta( $product_id, '_b2bking_shopify_shop', 'ci-example-shop' );
update_post_meta( $product_id, '_b2bking_shopify_product_id', 'gid://shopify/Product/ci-product-1' );
update_post_meta( $product_id, '_b2bking_shopify_variant_id', 'ci-parent-variant' );
update_post_meta( $product_id, '_b2bking_shopify_image_fingerprint', 'ci-image-fingerprint' );
update_post_meta( $other_shop_product_id, '_b2bking_shopify_shop', 'ci-other-shop' );
update_post_meta( $other_shop_product_id, '_b2bking_shopify_product_id', 'gid://shopify/Product/other-shop-product' );

$variation_id = wp_insert_post(
	array(
		'post_type'   => 'product_variation',
		'post_status' => 'publish',
		'post_parent' => $product_id,
		'post_title'  => 'CI mapped variation',
	)
);
$unmapped_variation_id = wp_insert_post(
	array(
		'post_type'   => 'product_variation',
		'post_status' => 'publish',
		'post_parent' => $product_id,
		'post_title'  => 'CI unmapped variation',
	)
);
codematrix_runtime_assert( $variation_id > 0 && $unmapped_variation_id > 0, 'mapped and unmapped variation records are created' );
update_post_meta( $variation_id, '_b2bking_shopify_variant_id', 'gid://shopify/ProductVariant/ci-variant-1' );

$mappings_request = new WP_REST_Request( 'GET', '/wc/v3/b2bking/mappings' );
$mappings_request->set_param( 'shop', 'ci-example-shop' );
$mappings_response = rest_do_request( $mappings_request );
codematrix_runtime_assert( 200 === $mappings_response->get_status(), 'administrator can query Shopify mappings' );
$mappings = $mappings_response->get_data();
codematrix_runtime_assert( is_array( $mappings ) && isset( $mappings['products'], $mappings['total_pages'] ) && is_array( $mappings['products'] ), 'Shopify mappings response has the expected fields' );
codematrix_runtime_assert( 1 === count( $mappings['products'] ) && (int) $mappings['products'][0]['id'] === (int) $product_id, 'Shopify mappings are isolated to the requested shop' );
codematrix_runtime_assert( 1 === count( $mappings['products'][0]['variations'] ) && (int) $mappings['products'][0]['variations'][0]['id'] === (int) $variation_id, 'only variations with a Shopify variant ID are returned' );

$filtered_request = new WP_REST_Request( 'GET', '/wc/v3/b2bking/mappings' );
$filtered_request->set_param( 'shop', 'ci-example-shop' );
$filtered_request->set_param( 'product_id', 'gid://shopify/Product/ci-product-1' );
$filtered_response = rest_do_request( $filtered_request );
$filtered_data = $filtered_response->get_data();
codematrix_runtime_assert( 200 === $filtered_response->get_status() && 1 === count( $filtered_data['products'] ), 'opaque Shopify product ID filter returns its matching product' );

$foreign_request = new WP_REST_Request( 'GET', '/wc/v3/b2bking/mappings' );
$foreign_request->set_param( 'shop', 'ci-example-shop' );
$foreign_request->set_param( 'product_id', 'gid://shopify/Product/other-shop-product' );
$foreign_response = rest_do_request( $foreign_request );
$foreign_data = $foreign_response->get_data();
codematrix_runtime_assert( 200 === $foreign_response->get_status() && empty( $foreign_data['products'] ), 'product ID from another shop does not cross the shop boundary' );

$second_page_request = new WP_REST_Request( 'GET', '/wc/v3/b2bking/mappings' );
$second_page_request->set_param( 'shop', 'ci-example-shop' );
$second_page_request->set_param( 'page', '2' );
$second_page_response = rest_do_request( $second_page_request );
codematrix_runtime_assert( 200 === $second_page_response->get_status() && empty( $second_page_response->get_data()['products'] ), 'valid pagination beyond the last page returns an empty page' );

$invalid_page_request = new WP_REST_Request( 'GET', '/wc/v3/b2bking/mappings' );
$invalid_page_request->set_param( 'shop', 'ci-example-shop' );
$invalid_page_request->set_param( 'page', '2abc' );
$invalid_page_response = rest_do_request( $invalid_page_request );
codematrix_runtime_assert( 400 === $invalid_page_response->get_status(), 'malformed Shopify page parameter is rejected' );

echo 'WordPress/WooCommerce runtime smoke tests passed.' . PHP_EOL;
