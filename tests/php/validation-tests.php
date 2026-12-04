<?php
/**
 * Standalone tests for validation helpers that do not require a WordPress runtime.
 *
 * Run with: php tests/php/validation-tests.php
 */

define( 'WPINC', 'wp-includes' );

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

require_once dirname( __DIR__, 2 ) . '/includes/components/class-b2bking-shopify-rest.php';
require_once dirname( __DIR__, 2 ) . '/includes/components/class-b2bking-mcp.php';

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

// Shopify REST input validation.
check_result( 'Shopify accepts a normal shop key', true, B2bking_Shopify_Rest::validate_shop( 'example-shop' ) );
check_result( 'Shopify rejects an empty shop key', false, B2bking_Shopify_Rest::validate_shop( '' ) );
check_result( 'Shopify rejects surrounding whitespace', false, B2bking_Shopify_Rest::validate_shop( ' example-shop ' ) );
check_result( 'Shopify rejects a non-string shop key', false, B2bking_Shopify_Rest::validate_shop( array( 'example-shop' ) ) );
check_result( 'Shopify rejects markup in shop key', false, B2bking_Shopify_Rest::validate_shop( '<script>' ) );
check_result( 'Shopify rejects a shop key over 255 bytes', false, B2bking_Shopify_Rest::validate_shop( str_repeat( 'a', 256 ) ) );

check_result( 'Shopify accepts numeric product ID', true, B2bking_Shopify_Rest::validate_product_id( '12345' ) );
check_result( 'Shopify accepts opaque GraphQL product ID', true, B2bking_Shopify_Rest::validate_product_id( 'gid://shopify/Product/12345' ) );
check_result( 'Shopify accepts omitted product ID', true, B2bking_Shopify_Rest::validate_product_id( '' ) );
check_result( 'Shopify rejects whitespace-padded product ID', false, B2bking_Shopify_Rest::validate_product_id( ' 12345 ' ) );
check_result( 'Shopify rejects non-string product ID', false, B2bking_Shopify_Rest::validate_product_id( 12345 ) );
check_result( 'Shopify rejects product ID over 255 bytes', false, B2bking_Shopify_Rest::validate_product_id( str_repeat( 'x', 256 ) ) );

check_result( 'Shopify accepts first page', true, B2bking_Shopify_Rest::validate_page( 1 ) );
check_result( 'Shopify accepts maximum page', true, B2bking_Shopify_Rest::validate_page( 10000 ) );
check_result( 'Shopify accepts digit-only page string', true, B2bking_Shopify_Rest::validate_page( '25' ) );
check_result( 'Shopify rejects page zero', false, B2bking_Shopify_Rest::validate_page( 0 ) );
check_result( 'Shopify rejects page above maximum', false, B2bking_Shopify_Rest::validate_page( 10001 ) );
check_result( 'Shopify rejects partially numeric page', false, B2bking_Shopify_Rest::validate_page( '2abc' ) );
check_result( 'Shopify rejects negative page', false, B2bking_Shopify_Rest::validate_page( '-1' ) );
check_result( 'Shopify rejects floating-point page', false, B2bking_Shopify_Rest::validate_page( 1.5 ) );
check_result( 'Shopify rejects boolean page', false, B2bking_Shopify_Rest::validate_page( true ) );

// MCP numeric identifier normalization.
check_result( 'MCP accepts positive integer ID', 12, invoke_private_static( 'B2bking_Mcp', 'positive_id', array( 12 ) ) );
check_result( 'MCP accepts digit string with leading zeroes', 12, invoke_private_static( 'B2bking_Mcp', 'positive_id', array( '0012' ) ) );
check_result( 'MCP rejects zero as positive ID', 0, invoke_private_static( 'B2bking_Mcp', 'positive_id', array( '0' ) ) );
check_result( 'MCP rejects negative ID', 0, invoke_private_static( 'B2bking_Mcp', 'positive_id', array( '-12' ) ) );
check_result( 'MCP rejects decimal ID', 0, invoke_private_static( 'B2bking_Mcp', 'positive_id', array( '12.0' ) ) );
check_result( 'MCP rejects float ID', 0, invoke_private_static( 'B2bking_Mcp', 'positive_id', array( 12.0 ) ) );
check_result( 'MCP rejects boolean ID', 0, invoke_private_static( 'B2bking_Mcp', 'positive_id', array( true ) ) );
check_result( 'MCP rejects integer overflow string', 0, invoke_private_static( 'B2bking_Mcp', 'positive_id', array( str_repeat( '9', strlen( (string) PHP_INT_MAX ) + 1 ) ) ) );

check_result( 'MCP accepts explicit zero for nonnegative ID', 0, invoke_private_static( 'B2bking_Mcp', 'nonnegative_id', array( '0' ) ) );
check_result( 'MCP rejects negative nonnegative ID', 0, invoke_private_static( 'B2bking_Mcp', 'nonnegative_id', array( '-1' ) ) );
check_result( 'MCP accepts and deduplicates positive ID list', array( 2, 3 ), invoke_private_static( 'B2bking_Mcp', 'positive_ids', array( array( 2, '03', 2 ) ) ) );
check_result( 'MCP rejects a list containing an invalid ID', false, invoke_private_static( 'B2bking_Mcp', 'positive_ids', array( array( 2, '-3' ) ) ) );
check_result( 'MCP rejects a non-array ID list', false, invoke_private_static( 'B2bking_Mcp', 'positive_ids', array( '2,3' ) ) );
check_result( 'MCP resolves a valid customer ID', 12, invoke_private_static( 'B2bking_Mcp', 'resolve_user', array( array( 'user_id' => 12 ) ) )->ID );
check_result( 'MCP resolves a valid customer email', 'test@example.com', invoke_private_static( 'B2bking_Mcp', 'resolve_user', array( array( 'email' => 'test@example.com' ) ) )->user_email );
check_result( 'MCP rejects both customer identifiers', true, is_wp_error( invoke_private_static( 'B2bking_Mcp', 'resolve_user', array( array( 'user_id' => 12, 'email' => 'test@example.com' ) ) ) ) );
check_result( 'MCP rejects a blank second customer identifier', true, is_wp_error( invoke_private_static( 'B2bking_Mcp', 'resolve_user', array( array( 'user_id' => 12, 'email' => '' ) ) ) ) );
check_result( 'MCP rejects a null customer identifier', true, is_wp_error( invoke_private_static( 'B2bking_Mcp', 'resolve_user', array( array( 'user_id' => null ) ) ) ) );
check_result( 'MCP rejects overflowing customer ID', true, is_wp_error( invoke_private_static( 'B2bking_Mcp', 'resolve_user', array( array( 'user_id' => str_repeat( '9', strlen( (string) PHP_INT_MAX ) + 1 ) ) ) ) ) );
check_result( 'MCP rejects email with surrounding whitespace', true, is_wp_error( invoke_private_static( 'B2bking_Mcp', 'resolve_user', array( array( 'email' => ' test@example.com ' ) ) ) ) );
check_result( 'MCP rejects email that requires sanitization', true, is_wp_error( invoke_private_static( 'B2bking_Mcp', 'resolve_user', array( array( 'email' => '<test@example.com>' ) ) ) ) );


fwrite( STDOUT, sprintf( "Executed %d validation tests; %d failed.%s", $tests, $failed, PHP_EOL ) );
exit( 0 === $failed ? 0 : 1 );
