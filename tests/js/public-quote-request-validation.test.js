'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const php = fs.readFileSync(
  path.resolve(__dirname, '../../includes/class-b2bking.php'),
  'utf8'
);

function methodBody(name, nextName) {
  const start = php.indexOf('function ' + name + '(');
  const end = php.indexOf('function ' + nextName + '(', start + 1);
  assert.notEqual(start, -1, 'Missing method: ' + name);
  assert.notEqual(end, -1, 'Missing next method: ' + nextName);
  return php.slice(start, end);
}

test('public quote requests validate scalar request data and WooCommerce cart availability', () => {
  const handler = methodBody('b2bkingrequestquotecart', 'b2bkingvalidatevat');
  assert.ok(handler.includes("! function_exists( 'WC' ) || ! WC() || ! WC()->cart || ! function_exists( 'wc_get_product' )"));
  assert.ok(handler.includes("is_scalar( $_POST['message'] )"));
  assert.ok(handler.includes("is_scalar( $_POST['location'] )"));
  assert.ok(handler.includes("array( 'standard', 'shortcode', 'productpage' )"));
  assert.ok(handler.includes("strlen( $message_input ) > 20000"));
});

test('product-page quote requests only load published products or variations', () => {
  const handler = methodBody('b2bkingrequestquotecart', 'b2bkingvalidatevat');
  assert.ok(handler.includes("is_scalar( $_POST['product'] )"));
  assert.ok(handler.includes("array( 'product', 'product_variation' )"));
  assert.ok(handler.includes("'publish' !== get_post_status( $product_id )"));
});

test('quote custom fields are limited to known quote field posts and scalar values', () => {
  const handler = methodBody('b2bkingrequestquotecart', 'b2bkingvalidatevat');
  assert.ok(handler.includes("array( 'b2bking_quote_field', 'b2bking_custom_field' )"));
  assert.ok(handler.includes("is_scalar( $_POST[ $field_key ] )"));
  assert.ok(handler.includes("esc_html( $label )"));
  assert.ok(handler.includes("esc_html( $value )"));
  assert.ok(handler.includes("esc_url( $value )"));
});

test('guest quote requests preserve guest access while validating name and email', () => {
  const handler = methodBody('b2bkingrequestquotecart', 'b2bkingvalidatevat');
  assert.ok(handler.includes("is_guest_quote"));
  assert.ok(handler.includes("is_email( $guest_email )"));
  assert.ok(handler.includes("wp_send_json_error( 'A valid name and email are required for guest quote requests.', 400 )"));
});

test('quote vendor references resolve to existing users before list metadata is updated', () => {
  const handler = methodBody('b2bkingrequestquotecart', 'b2bkingvalidatevat');
  assert.ok(handler.includes("is_scalar( $_POST['vendor'] )"));
  assert.ok(handler.includes("get_userdata( absint( $vendor_input ) )"));
  assert.ok(handler.includes("$_POST['vendor'] = (string) absint( $vendor_user->ID )"));
  assert.ok(handler.includes("if ( $vendorobj )"));
  assert.ok(handler.includes("function_exists( 'marketking' )"));
});

test('quote conversation insertion handles database errors', () => {
  const handler = methodBody('b2bkingrequestquotecart', 'b2bkingvalidatevat');
  assert.ok(handler.includes("'post_author' => $current_user_id"));
  assert.ok(handler.includes("wp_insert_post( $args, true )"));
  assert.ok(handler.includes("is_wp_error( $conversationid )"));
});
