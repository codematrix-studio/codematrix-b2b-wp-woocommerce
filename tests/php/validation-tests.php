<?php
/**
 * Standalone tests for validation helpers that do not require a WordPress runtime.
 *
 * Run with: php tests/php/validation-tests.php
 */

define( 'WPINC', 'wp-includes' );
define( 'ABSPATH', dirname( __DIR__, 2 ) . '/' );

$GLOBALS['test_capabilities'] = array();
$GLOBALS['test_filters']      = array();
$GLOBALS['test_post_meta']     = array();
$GLOBALS['test_post_meta_fail_once'] = array();
$GLOBALS['test_users']         = array();
$GLOBALS['test_term_meta']           = array();
$GLOBALS['test_term_meta_fail_ids']  = array();
$GLOBALS['test_visibility_term_ids'] = array();
$GLOBALS['test_visibility_group_ids'] = array();

function metadata_exists( $type, $object_id, $meta_key ) {
	$store = 'term' === $type ? $GLOBALS['test_term_meta'] : $GLOBALS['test_post_meta'];
	return isset( $store[ $object_id ] ) && array_key_exists( $meta_key, $store[ $object_id ] );
}

function get_terms( $args = array() ) {
	return $GLOBALS['test_visibility_term_ids'];
}

function get_posts( $args = array() ) {
	return $GLOBALS['test_visibility_group_ids'];
}

$GLOBALS['test_options'] = array();
$GLOBALS['test_fail_option_updates'] = false;
$GLOBALS['test_wp_roles'] = null;

function wp_roles() {
	return $GLOBALS['test_wp_roles'];
}

function get_option( $key, $default = false ) {
	return array_key_exists( $key, $GLOBALS['test_options'] ) ? $GLOBALS['test_options'][ $key ] : $default;
}

function update_option( $key, $value ) {
	if ( $GLOBALS['test_fail_option_updates'] ) {
		return false;
	}
	$GLOBALS['test_options'][ $key ] = $value;
	return true;
}


function update_term_meta( $term_id, $key, $value ) {
	if ( in_array( (int) $term_id, $GLOBALS['test_term_meta_fail_ids'], true ) ) {
		return false;
	}
	$GLOBALS['test_term_meta'][ (int) $term_id ][ $key ] = $value;
	return true;
}

function get_term_meta( $term_id, $key, $single = false ) {
	return isset( $GLOBALS['test_term_meta'][ (int) $term_id ][ $key ] ) ? $GLOBALS['test_term_meta'][ (int) $term_id ][ $key ] : '';
}

class Test_Visibility_WPDB {
	public $term_taxonomy = 'wp_term_taxonomy';

	public function prepare( $query, ...$args ) {
		return $query;
	}

	public function get_col( $query ) {
		return array( 101, 102, 103 );
	}
}


function get_userdata( $user_id ) {
	return isset( $GLOBALS['test_users'][ (int) $user_id ] ) ? $GLOBALS['test_users'][ (int) $user_id ] : false;
}

function get_post_meta( $post_id, $key, $single = false ) {
	return isset( $GLOBALS['test_post_meta'][ $post_id ][ $key ] ) ? $GLOBALS['test_post_meta'][ $post_id ][ $key ] : '';
}

function update_post_meta( $post_id, $key, $value ) {
	if ( ! empty( $GLOBALS['test_post_meta_fail_once'][ $key ] ) ) {
		unset( $GLOBALS['test_post_meta_fail_once'][ $key ] );
		return false;
	}
	$GLOBALS['test_post_meta'][ $post_id ][ $key ] = $value;
	return true;
}

function delete_post_meta( $post_id, $key ) {
	unset( $GLOBALS['test_post_meta'][ $post_id ][ $key ] );
	return true;
}

function wc_format_decimal( $value ) {
	return is_numeric( $value ) ? (string) ( 0 + $value ) : '';
}

function apply_filters( $hook, $value ) {
	return array_key_exists( $hook, $GLOBALS['test_filters'] ) ? $GLOBALS['test_filters'][ $hook ] : $value;
}

function current_user_can( $capability, ...$args ) {
	return ! empty( $GLOBALS['test_capabilities'][ $capability ] );
}

function get_taxonomy( $taxonomy ) {
	return (object) array( 'cap' => (object) array( 'edit_terms' => 'manage_product_terms' ) );
}

function __( $text, $domain = null ) {
	return $text;
}

function add_action( $hook, $callback ) {
	// The tested validation helpers do not need the WordPress hook system.
}

function sanitize_text_field( $value ) {
	return is_string( $value ) ? trim( strip_tags( $value ) ) : '';
}

function sanitize_email( $value ) {
	return is_string( $value ) ? filter_var( $value, FILTER_SANITIZE_EMAIL ) : '';
}

function is_email( $value ) {
	return is_string( $value ) && false !== filter_var( $value, FILTER_VALIDATE_EMAIL );
}

function get_user_by( $field, $value ) {
	if ( ( 'id' === $field && 12 === (int) $value ) || ( 'email' === $field && 'test@example.com' === $value ) ) {
		return (object) array( 'ID' => 12, 'user_email' => 'test@example.com' );
	}
	return false;
}

class WP_Error {
	public $code;
	public function __construct( $code, $message = '' ) {
		$this->code = $code;
	}
}

function is_wp_error( $value ) {
	return $value instanceof WP_Error;
}

require_once dirname( __DIR__, 2 ) . '/includes/class-b2bking-global-helper.php';
require_once dirname( __DIR__, 2 ) . '/includes/components/class-b2bking-shopify-rest.php';
require_once dirname( __DIR__, 2 ) . '/includes/components/class-b2bking-mcp.php';
require_once dirname( __DIR__, 2 ) . '/admin/class-b2bking-settings.php';
require_once dirname( __DIR__, 2 ) . '/modules/dynamic-rules/class-dynamic-rules-pro.php';

$tests  = 0;
$failed = 0;

function check_result( $label, $expected, $actual ) {
	global $tests, $failed;
	++$tests;
	if ( $expected !== $actual ) {
		++$failed;
		fwrite( STDERR, "FAIL: {$label}; expected " . var_export( $expected, true ) . ', got ' . var_export( $actual, true ) . PHP_EOL );
	}
}

function invoke_private_static( $class, $method, $arguments ) {
	$reflection = new ReflectionMethod( $class, $method );
	return $reflection->invokeArgs( null, $arguments );
}

// Dynamic Rules metadata persistence must verify writes and restore the snapshot.
$dynamic_rules = ( new ReflectionClass( 'B2BKing_Dynamic_Rules_Pro' ) )->newInstanceWithoutConstructor();
$persist_rule_meta = new ReflectionMethod( 'B2BKing_Dynamic_Rules_Pro', 'codematrix_b2b_dynamic_rule_persist_rule_meta' );
$persist_rule_meta->setAccessible( true );

$GLOBALS['test_post_meta'][901] = array(
	'existing_first'  => 'before-first',
	'existing_second' => 'before-second',
);
check_result(
	'Dynamic Rules metadata persistence accepts verified writes',
	true,
	$persist_rule_meta->invoke( $dynamic_rules, 901, array(
		'existing_first' => 'after-first',
		'new_value'      => 'created',
	) )
);
check_result( 'Dynamic Rules metadata persistence stores updated value', 'after-first', $GLOBALS['test_post_meta'][901]['existing_first'] );
check_result( 'Dynamic Rules metadata persistence stores new value', 'created', $GLOBALS['test_post_meta'][901]['new_value'] );

$GLOBALS['test_post_meta'][902] = array(
	'existing_first'  => 'before-first',
	'existing_second' => 'before-second',
);
$GLOBALS['test_post_meta_fail_once']['existing_second'] = true;
check_result(
	'Dynamic Rules metadata persistence rejects an unverified write',
	false,
	$persist_rule_meta->invoke( $dynamic_rules, 902, array(
		'existing_first'  => 'after-first',
		'existing_second' => 'after-second',
		'new_value'       => 'created',
	) )
);
check_result( 'Dynamic Rules metadata rollback restores earlier values', 'before-first', $GLOBALS['test_post_meta'][902]['existing_first'] );
check_result( 'Dynamic Rules metadata rollback preserves the failed key', 'before-second', $GLOBALS['test_post_meta'][902]['existing_second'] );
check_result( 'Dynamic Rules metadata rollback removes newly introduced keys', false, metadata_exists( 'post', 902, 'new_value' ) );

// Shopify REST input validation.
check_result( 'Shopify accepts a normal shop key', true, B2bking_Shopify_Rest::codematrix_b2b_shopify_rest_validate_shop( 'example-shop' ) );
check_result( 'Shopify rejects an empty shop key', false, B2bking_Shopify_Rest::codematrix_b2b_shopify_rest_validate_shop( '' ) );
check_result( 'Shopify rejects surrounding whitespace', false, B2bking_Shopify_Rest::codematrix_b2b_shopify_rest_validate_shop( ' example-shop ' ) );
check_result( 'Shopify rejects a non-string shop key', false, B2bking_Shopify_Rest::codematrix_b2b_shopify_rest_validate_shop( array( 'example-shop' ) ) );
check_result( 'Shopify rejects markup in shop key', false, B2bking_Shopify_Rest::codematrix_b2b_shopify_rest_validate_shop( '<script>' ) );
check_result( 'Shopify rejects a shop key over 255 bytes', false, B2bking_Shopify_Rest::codematrix_b2b_shopify_rest_validate_shop( str_repeat( 'a', 256 ) ) );

check_result( 'Shopify accepts numeric product ID', true, B2bking_Shopify_Rest::codematrix_b2b_shopify_rest_validate_product_id( '12345' ) );
check_result( 'Shopify accepts opaque GraphQL product ID', true, B2bking_Shopify_Rest::codematrix_b2b_shopify_rest_validate_product_id( 'gid://shopify/Product/12345' ) );
check_result( 'Shopify accepts omitted product ID', true, B2bking_Shopify_Rest::codematrix_b2b_shopify_rest_validate_product_id( '' ) );
check_result( 'Shopify rejects whitespace-padded product ID', false, B2bking_Shopify_Rest::codematrix_b2b_shopify_rest_validate_product_id( ' 12345 ' ) );
check_result( 'Shopify rejects non-string product ID', false, B2bking_Shopify_Rest::codematrix_b2b_shopify_rest_validate_product_id( 12345 ) );
check_result( 'Shopify rejects product ID over 255 bytes', false, B2bking_Shopify_Rest::codematrix_b2b_shopify_rest_validate_product_id( str_repeat( 'x', 256 ) ) );

check_result( 'Shopify accepts first page', true, B2bking_Shopify_Rest::codematrix_b2b_shopify_rest_validate_page( 1 ) );
check_result( 'Shopify accepts maximum page', true, B2bking_Shopify_Rest::codematrix_b2b_shopify_rest_validate_page( 10000 ) );
check_result( 'Shopify accepts digit-only page string', true, B2bking_Shopify_Rest::codematrix_b2b_shopify_rest_validate_page( '25' ) );
check_result( 'Shopify rejects page zero', false, B2bking_Shopify_Rest::codematrix_b2b_shopify_rest_validate_page( 0 ) );
check_result( 'Shopify rejects page above maximum', false, B2bking_Shopify_Rest::codematrix_b2b_shopify_rest_validate_page( 10001 ) );
check_result( 'Shopify rejects partially numeric page', false, B2bking_Shopify_Rest::codematrix_b2b_shopify_rest_validate_page( '2abc' ) );
check_result( 'Shopify rejects negative page', false, B2bking_Shopify_Rest::codematrix_b2b_shopify_rest_validate_page( '-1' ) );
check_result( 'Shopify rejects floating-point page', false, B2bking_Shopify_Rest::codematrix_b2b_shopify_rest_validate_page( 1.5 ) );
check_result( 'Shopify rejects boolean page', false, B2bking_Shopify_Rest::codematrix_b2b_shopify_rest_validate_page( true ) );

// MCP numeric identifier normalization.
check_result( 'MCP accepts positive integer ID', 12, invoke_private_static( 'B2bking_Mcp', 'codematrix_b2b_mcp_positive_id', array( 12 ) ) );
check_result( 'MCP accepts digit string with leading zeroes', 12, invoke_private_static( 'B2bking_Mcp', 'codematrix_b2b_mcp_positive_id', array( '0012' ) ) );
check_result( 'MCP rejects zero as positive ID', 0, invoke_private_static( 'B2bking_Mcp', 'codematrix_b2b_mcp_positive_id', array( '0' ) ) );
check_result( 'MCP rejects negative ID', 0, invoke_private_static( 'B2bking_Mcp', 'codematrix_b2b_mcp_positive_id', array( '-12' ) ) );
check_result( 'MCP rejects decimal ID', 0, invoke_private_static( 'B2bking_Mcp', 'codematrix_b2b_mcp_positive_id', array( '12.0' ) ) );
check_result( 'MCP rejects float ID', 0, invoke_private_static( 'B2bking_Mcp', 'codematrix_b2b_mcp_positive_id', array( 12.0 ) ) );
check_result( 'MCP rejects boolean ID', 0, invoke_private_static( 'B2bking_Mcp', 'codematrix_b2b_mcp_positive_id', array( true ) ) );
check_result( 'MCP rejects integer overflow string', 0, invoke_private_static( 'B2bking_Mcp', 'codematrix_b2b_mcp_positive_id', array( str_repeat( '9', strlen( (string) PHP_INT_MAX ) + 1 ) ) ) );

check_result( 'MCP accepts explicit zero for nonnegative ID', 0, invoke_private_static( 'B2bking_Mcp', 'codematrix_b2b_mcp_nonnegative_id', array( '0' ) ) );
check_result( 'MCP rejects negative nonnegative ID', 0, invoke_private_static( 'B2bking_Mcp', 'codematrix_b2b_mcp_nonnegative_id', array( '-1' ) ) );
check_result( 'MCP accepts and deduplicates positive ID list', array( 2, 3 ), invoke_private_static( 'B2bking_Mcp', 'codematrix_b2b_mcp_positive_ids', array( array( 2, '03', 2 ) ) ) );
check_result( 'MCP rejects a list containing an invalid ID', false, invoke_private_static( 'B2bking_Mcp', 'codematrix_b2b_mcp_positive_ids', array( array( 2, '-3' ) ) ) );
check_result( 'MCP rejects a non-array ID list', false, invoke_private_static( 'B2bking_Mcp', 'codematrix_b2b_mcp_positive_ids', array( '2,3' ) ) );
check_result( 'MCP resolves a valid customer ID', 12, invoke_private_static( 'B2bking_Mcp', 'codematrix_b2b_mcp_resolve_user', array( array( 'user_id' => 12 ) ) )->ID );
check_result( 'MCP resolves a valid customer email', 'test@example.com', invoke_private_static( 'B2bking_Mcp', 'codematrix_b2b_mcp_resolve_user', array( array( 'email' => 'test@example.com' ) ) )->user_email );
check_result( 'MCP rejects both customer identifiers', true, is_wp_error( invoke_private_static( 'B2bking_Mcp', 'codematrix_b2b_mcp_resolve_user', array( array( 'user_id' => 12, 'email' => 'test@example.com' ) ) ) ) );
check_result( 'MCP rejects a blank second customer identifier', true, is_wp_error( invoke_private_static( 'B2bking_Mcp', 'codematrix_b2b_mcp_resolve_user', array( array( 'user_id' => 12, 'email' => '' ) ) ) ) );
check_result( 'MCP rejects a null customer identifier', true, is_wp_error( invoke_private_static( 'B2bking_Mcp', 'codematrix_b2b_mcp_resolve_user', array( array( 'user_id' => null ) ) ) ) );
check_result( 'MCP rejects overflowing customer ID', true, is_wp_error( invoke_private_static( 'B2bking_Mcp', 'codematrix_b2b_mcp_resolve_user', array( array( 'user_id' => str_repeat( '9', strlen( (string) PHP_INT_MAX ) + 1 ) ) ) ) ) );
check_result( 'MCP rejects email with surrounding whitespace', true, is_wp_error( invoke_private_static( 'B2bking_Mcp', 'codematrix_b2b_mcp_resolve_user', array( array( 'email' => ' test@example.com ' ) ) ) ) );
check_result( 'MCP rejects email that requires sanitization', true, is_wp_error( invoke_private_static( 'B2bking_Mcp', 'codematrix_b2b_mcp_resolve_user', array( array( 'email' => '<test@example.com>' ) ) ) ) );

// MCP ability permission checks. Capabilities are isolated per assertion.
$GLOBALS['test_capabilities'] = array( 'manage_woocommerce' => true, 'edit_user' => true, 'list_users' => true, 'edit_products' => true );
$GLOBALS['test_filters'] = array();
check_result( 'MCP read permission requires manage_woocommerce', true, B2bking_Mcp::codematrix_b2b_mcp_can_read() );
check_result( 'MCP write permission requires manage_woocommerce', true, B2bking_Mcp::codematrix_b2b_mcp_can_write() );

$GLOBALS['test_capabilities']['publish_products'] = true;
check_result( 'MCP configuration post creation requires publish_products', true, B2bking_Mcp::codematrix_b2b_mcp_can_create_config_post() );
$GLOBALS['test_capabilities']['publish_products'] = false;
check_result( 'MCP configuration post creation denies users without publish_products', false, B2bking_Mcp::codematrix_b2b_mcp_can_create_config_post() );
$GLOBALS['test_capabilities']['edit_post'] = true;
check_result( 'MCP configuration post editing requires edit_post for the target', true, B2bking_Mcp::codematrix_b2b_mcp_can_edit_config_post( 42 ) );
$GLOBALS['test_capabilities']['edit_post'] = false;
check_result( 'MCP configuration post editing denies users without edit_post', false, B2bking_Mcp::codematrix_b2b_mcp_can_edit_config_post( 42 ) );
check_result( 'MCP configuration post editing rejects invalid IDs', false, B2bking_Mcp::codematrix_b2b_mcp_can_edit_config_post( '0' ) );
check_result( 'MCP configuration post editing rejects malformed IDs', false, B2bking_Mcp::codematrix_b2b_mcp_can_edit_config_post( '42x' ) );

$GLOBALS['test_capabilities']['manage_product_terms'] = true;
check_result( 'MCP group visibility grants require product category edit capability', true, B2bking_Mcp::codematrix_b2b_mcp_can_edit_visibility_terms() );
$GLOBALS['test_capabilities']['manage_product_terms'] = false;
check_result( 'MCP group visibility grants deny users without product category edit capability', false, B2bking_Mcp::codematrix_b2b_mcp_can_edit_visibility_terms() );

// Creating a group with visibility control must verify every category grant.
$GLOBALS['wpdb'] = new Test_Visibility_WPDB();
$GLOBALS['test_term_meta'] = array();
$GLOBALS['test_term_meta_fail_ids'] = array();
$visibility_grants = invoke_private_static( 'B2bking_Mcp', 'codematrix_b2b_mcp_grant_category_visibility', array( 'b2bking_group_77' ) );
check_result( 'MCP group visibility grants every category', 3, $visibility_grants['granted'] );
check_result( 'MCP group visibility grant reports no errors when all categories save', array(), $visibility_grants['errors'] );

$GLOBALS['test_term_meta'] = array();
$GLOBALS['test_term_meta_fail_ids'] = array( 102 );
$visibility_grants = invoke_private_static( 'B2bking_Mcp', 'codematrix_b2b_mcp_grant_category_visibility', array( 'b2bking_group_78' ) );
check_result( 'MCP group visibility grant counts only verified categories after a write failure', 2, $visibility_grants['granted'] );
check_result( 'MCP group visibility grant reports failed category IDs', true, 1 === count( $visibility_grants['errors'] ) && false !== strpos( $visibility_grants['errors'][0], '102' ) );

// WordPress role synchronization must report failed option persistence.
$GLOBALS['test_wp_roles'] = (object) array(
	'roles' => array( 'b2bking_role_77' => array( 'name' => 'Old group', 'capabilities' => array( 'read' => true ) ) ),
	'role_names' => array( 'b2bking_role_77' => 'Old group' ),
	'use_db' => true,
	'role_key' => 'wp_user_roles',
);
$GLOBALS['test_options']['wp_user_roles'] = $GLOBALS['test_wp_roles']->roles;
$GLOBALS['test_fail_option_updates'] = false;
check_result( 'MCP group WordPress role rename verifies saved option', true, invoke_private_static( 'B2bking_Mcp', 'codematrix_b2b_mcp_rename_wp_role', array( 'b2bking_role_77', 'New group' ) ) );
check_result( 'MCP group WordPress role rename persists the display name', 'New group', $GLOBALS['test_options']['wp_user_roles']['b2bking_role_77']['name'] );

$GLOBALS['test_wp_roles'] = (object) array(
	'roles' => array( 'b2bking_role_77' => array( 'name' => 'Old group', 'capabilities' => array( 'read' => true ) ) ),
	'role_names' => array( 'b2bking_role_77' => 'Old group' ),
	'use_db' => true,
	'role_key' => 'wp_user_roles',
);
$GLOBALS['test_options']['wp_user_roles'] = $GLOBALS['test_wp_roles']->roles;
$GLOBALS['test_fail_option_updates'] = true;
check_result( 'MCP group WordPress role rename reports failed option persistence', false, invoke_private_static( 'B2bking_Mcp', 'codematrix_b2b_mcp_rename_wp_role', array( 'b2bking_role_77', 'Failed group' ) ) );

// Enabling visibility control initializes missing category defaults and reports failed writes.
$GLOBALS['test_visibility_term_ids'] = array( 201 );
$GLOBALS['test_visibility_group_ids'] = array( 77 );
$GLOBALS['test_term_meta'] = array( 201 => array( 'b2bking_group_77' => 0 ) );
$GLOBALS['test_term_meta_fail_ids'] = array();
$settings = ( new ReflectionClass( 'B2bking_Settings' ) )->newInstanceWithoutConstructor();
$visibility_errors = $settings->codematrix_b2b_check_visibility_setting_change( 1, 0, 'b2bking_all_products_visible_all_users_setting' );
check_result( 'Visibility setting initializes missing category defaults without errors', array(), $visibility_errors );
check_result( 'Visibility setting preserves an existing explicit hidden value', 0, $GLOBALS['test_term_meta'][201]['b2bking_group_77'] );
check_result( 'Visibility setting initializes missing guest visibility as visible', 1, $GLOBALS['test_term_meta'][201]['b2bking_group_0'] );

$GLOBALS['test_visibility_term_ids'] = array( 202 );
$GLOBALS['test_visibility_group_ids'] = array( 77 );
$GLOBALS['test_term_meta'] = array();
$GLOBALS['test_term_meta_fail_ids'] = array( 202 );
$visibility_errors = $settings->codematrix_b2b_check_visibility_setting_change( 1, 0, 'b2bking_all_products_visible_all_users_setting' );
check_result( 'Visibility setting reports category metadata write failures', 3, count( $visibility_errors ) );

$GLOBALS['test_fail_option_updates'] = false;


$GLOBALS['test_capabilities']['manage_woocommerce'] = false;
check_result( 'MCP read permission denies users without manage_woocommerce', false, B2bking_Mcp::codematrix_b2b_mcp_can_read() );
check_result( 'MCP write permission denies users without manage_woocommerce', false, B2bking_Mcp::codematrix_b2b_mcp_can_write() );
$GLOBALS['test_capabilities']['manage_woocommerce'] = true;
$GLOBALS['test_filters']['b2bking_mcp_write_enabled'] = false;
check_result( 'MCP global write kill switch denies writes', false, B2bking_Mcp::codematrix_b2b_mcp_can_write() );
unset( $GLOBALS['test_filters']['b2bking_mcp_write_enabled'] );
check_result( 'MCP customer read permission allows editable customer', true, B2bking_Mcp::codematrix_b2b_mcp_can_read_customer( array( 'user_id' => 12 ) ) );
$GLOBALS['test_capabilities']['edit_user'] = false;
check_result( 'MCP customer read permission denies non-editable customer', false, B2bking_Mcp::codematrix_b2b_mcp_can_read_customer( array( 'user_id' => 12 ) ) );
$GLOBALS['test_capabilities']['edit_user'] = true;
check_result( 'MCP customer write permission allows editable customer', true, B2bking_Mcp::codematrix_b2b_mcp_can_write_customer( array( 'user_id' => 12 ) ) );
$GLOBALS['test_capabilities']['edit_user'] = false;
check_result( 'MCP customer write permission denies non-editable customer', false, B2bking_Mcp::codematrix_b2b_mcp_can_write_customer( array( 'user_id' => 12 ) ) );
$GLOBALS['test_capabilities']['edit_user'] = true;
$GLOBALS['test_capabilities']['edit_products'] = false;
check_result( 'MCP customer-specific pricing permission requires edit_products', false, B2bking_Mcp::codematrix_b2b_mcp_can_write_customer_prices( array( 'user_id' => 12 ) ) );
$GLOBALS['test_capabilities']['edit_products'] = true;
check_result( 'MCP customer-specific pricing permission allows product editor', true, B2bking_Mcp::codematrix_b2b_mcp_can_write_customer_prices( array( 'user_id' => 12 ) ) );
$GLOBALS['test_capabilities']['list_users'] = false;
check_result( 'MCP customer listing permission requires list_users', false, B2bking_Mcp::codematrix_b2b_mcp_can_list_customers() );
$GLOBALS['test_capabilities']['list_users'] = true;
check_result( 'MCP customer listing permission allows list_users', true, B2bking_Mcp::codematrix_b2b_mcp_can_list_customers() );
$GLOBALS['test_filters']['b2bking_use_wp_roles'] = true;
$GLOBALS['test_capabilities']['promote_user'] = false;
check_result( 'MCP customer group write requires promote_user when WordPress roles mode is enabled', false, B2bking_Mcp::codematrix_b2b_mcp_can_write_customer( array( 'user_id' => 12 ) ) );
check_result( 'MCP customer-specific pricing does not require promote_user', true, B2bking_Mcp::codematrix_b2b_mcp_can_write_customer_prices( array( 'user_id' => 12 ) ) );
$GLOBALS['test_capabilities']['promote_user'] = true;
check_result( 'MCP customer group write allows promote_user in WordPress roles mode', true, B2bking_Mcp::codematrix_b2b_mcp_can_write_customer( array( 'user_id' => 12 ) ) );
unset( $GLOBALS['test_filters']['b2bking_use_wp_roles'] );

check_result( 'Shopify REST permission requires manage_woocommerce', true, B2bking_Shopify_Rest::codematrix_b2b_shopify_rest_permission_check() );
$GLOBALS['test_capabilities']['manage_woocommerce'] = false;
check_result( 'Shopify REST permission denies users without manage_woocommerce', false, B2bking_Shopify_Rest::codematrix_b2b_shopify_rest_permission_check() );
$GLOBALS['test_capabilities']['manage_woocommerce'] = true;




// Customer pricing must not interpret a numeric login as another user's ID-based key.
$GLOBALS['test_users'][12] = (object) array( 'ID' => 12, 'user_login' => '34' );
$GLOBALS['test_post_meta'][55] = array(
	'b2bking_regular_price_user_34'     => '999.00',
	'b2bking_sale_price_user_34'        => '899.00',
	'b2bking_product_pricetiers_user_34' => '5:800;',
);
check_result( 'Customer prices ignore ambiguous numeric legacy login keys', array( 'regular' => '', 'sale' => '' ), B2bking_Globalhelper::get_user_product_prices( 55, 12 ) );
check_result( 'Customer tiers ignore ambiguous numeric legacy login keys', '', B2bking_Globalhelper::get_user_product_tiers( 55, 12 ) );
check_result( 'Customer price save succeeds without touching ambiguous legacy keys', true, B2bking_Globalhelper::set_user_product_prices( 55, 12, '100', '90' ) );
check_result( 'Customer price save preserves another user canonical regular price', '999.00', $GLOBALS['test_post_meta'][55]['b2bking_regular_price_user_34'] );
check_result( 'Customer tier save succeeds without touching ambiguous legacy keys', true, B2bking_Globalhelper::set_user_product_tiers( 55, 12, array( array( 'quantity' => '2', 'price' => '80' ) ) ) );
check_result( 'Customer tier save preserves another user canonical tiers', '5:800;', $GLOBALS['test_post_meta'][55]['b2bking_product_pricetiers_user_34'] );

// WooCommerce order-pay payment metadata must be accessed through the order CRUD object for HPOS.
$public_php         = file_get_contents( dirname( __DIR__, 2 ) . '/public/class-b2bking-public.php' );
$order_pay_start   = strpos( $public_php, '// order pay params' );
$order_pay_end     = strpos( $public_php, '// expose cart to frontend', $order_pay_start );
$order_pay_block   = false !== $order_pay_start && false !== $order_pay_end
	? substr( $public_php, $order_pay_start, $order_pay_end - $order_pay_start )
	: '';
check_result(
	'Order-pay payment method is loaded through WooCommerce order CRUD',
	true,
	false !== strpos( $order_pay_block, 'wc_get_order( $order_id )' )
);
check_result(
	'Order-pay reads custom payment metadata through the order object',
	true,
	false !== strpos( $order_pay_block, '$order->get_meta( \'_payment_method\' )' )
);
check_result(
	'Order-pay uses the payment-method getter when custom metadata is absent',
	true,
	false !== strpos( $order_pay_block, '$order->get_payment_method()' )
);
check_result(
	'Order-pay does not read order metadata directly from the posts table',
	0,
	preg_match( '/get_post_meta\\s*\\(\\s*\\$order_id/', $order_pay_block )
);

// Bulk-order tier totals must preserve fractional form, cart and variation quantities in both calculation passes.
$public_js         = file_get_contents( dirname( __DIR__, 2 ) . '/public/assets/js/public.js' );
$bulk_totals_start = strpos( $public_js, 'function calculateBulkOrderTotals(){' );
$bulk_totals_end   = strpos( $public_js, 'function orderformaddmultiple(', $bulk_totals_start );
$bulk_totals_js    = false !== $bulk_totals_start && false !== $bulk_totals_end
	? substr( $public_js, $bulk_totals_start, $bulk_totals_end - $bulk_totals_start )
	: '';
check_result(
	'Bulk-order tier calculation adds global cart quantity in both passes without integer truncation',
	2,
	substr_count( $bulk_totals_js, 'totalQuantity = window.B2bkingTieredPricingUtils.sumQuantities(totalQuantity, totalCartQuantity);' )
);
$tiered_utils_js = file_get_contents( dirname( __DIR__, 2 ) . '/public/assets/js/tiered-pricing-utils.js' );
check_result(
	'Bulk-order tier calculation resolves tier prices through the shared utility in both passes',
	2,
	substr_count( $bulk_totals_js, 'resolveTieredPrice(price, tieredprice, totalQuantity)' )
);
check_result(
	'Shared tier utility parses fractional thresholds and prices without integer truncation',
	2,
	substr_count( $tiered_utils_js, "Number(values[0].trim().replace(',', '.'))" )
		+ substr_count( $tiered_utils_js, "Number(values[1].trim().replace(',', '.'))" )
);
check_result(
	'Bulk-order tier calculation does not truncate cart quantities with parseInt',
	0,
	substr_count( $bulk_totals_js, 'parseInt(b2bking_display_settings.cart_quantities' )
);

fwrite( STDOUT, sprintf( "Executed %d validation tests; %d failed.%s", $tests, $failed, PHP_EOL ) );
exit( 0 === $failed ? 0 : 1 );
