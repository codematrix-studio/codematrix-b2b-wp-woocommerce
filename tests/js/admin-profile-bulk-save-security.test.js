'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const php = fs.readFileSync(
  path.resolve(__dirname, '../../admin/class-b2bking-admin.php'),
  'utf8'
);

function methodBody(name) {
  const methodPattern = new RegExp('function\\s+' + name + '\\s*\\(');
  const match = methodPattern.exec(php);
  const start = match ? match.index : -1;
  assert.notEqual(start, -1, 'Missing method: ' + name);
  const next = php.slice(start + match[0].length).match(/\n\s*function\s+[A-Za-z0-9_]+\s*\(/);
  assert.ok(next, 'Missing next method boundary after ' + name);
  return php.slice(start, start + match[0].length + next.index);
}

test('user profile group changes accept only B2C or a published B2B group', () => {
  const handler = methodBody('b2bking_save_user_meta_customer_group');
  assert.ok(handler.includes("current_user_can( 'edit_user', $user_id )"));
  assert.ok(handler.includes("is_scalar( $_POST['b2bking_customergroup'] )"));
  assert.ok(handler.includes("wp_unslash( (string) $_POST['b2bking_customergroup'] )"));
  assert.ok(handler.includes("'b2cuser' !== $customer_group"));
  assert.ok(handler.includes("ctype_digit( $customer_group )"));
  assert.ok(handler.includes("'b2bking_group' !== $group->post_type"));
  assert.ok(handler.includes("'publish' !== $group->post_status"));
});

test('user profile shipping and payment settings accept only known override and binary values', () => {
  const handler = methodBody('b2bking_save_user_meta_customer_group');
  assert.ok(handler.includes("array( 'default', 'manual' )"));
  assert.ok(handler.includes("is_scalar( $_POST[ $meta_key ] )"));
  assert.ok(handler.includes("array( '0', '1' )"));
  assert.ok(handler.includes("isset( WC()->shipping, WC()->payment_gateways )"));
});

test('bulk group action is exact, capability-checked and validates the destination group', () => {
  const handler = methodBody('b2bking_handle_change_user_group_action');
  assert.ok(handler.includes("preg_match"));
  assert.ok(handler.includes("b2bking_change_group_"));
  assert.ok(handler.includes("(b2c|[1-9][0-9]*)"));
  assert.ok(handler.includes("current_user_can( apply_filters( 'b2bking_backend_capability_needed', 'manage_woocommerce' ) )"));
  assert.ok(handler.includes("is_array( $user_ids )"));
  assert.ok(handler.includes("'b2bking_group' !== $group_post->post_type"));
  assert.ok(handler.includes("'publish' !== $group_post->post_status"));
  assert.ok(handler.includes("current_user_can( 'edit_user', $user_id )"));
});

test('bulk group action skips privileged users and counts only processed customer accounts', () => {
  const handler = methodBody('b2bking_handle_change_user_group_action');
  assert.ok(handler.includes("user_can( $user, 'manage_options' )"));
  assert.ok(handler.includes("user_can( $user, 'manage_woocommerce' )"));
  assert.ok(handler.includes("$processed_user_ids[] = $user_id"));
  assert.ok(handler.includes("count( $processed_user_ids )"));
  assert.ok(handler.includes("b2bking_clear_rules_caches"));
});

test('variation pricing save verifies the parent product nonce and edit capability', () => {
  const handler = methodBody('save_variation_settings_fields');
  assert.ok(handler.includes("wp_get_post_parent_id( $post_id )"));
  assert.ok(handler.includes("b2bking_verify_admin_metabox_save( $parent_product_id, array( 'product' ) )"));
});

test('coupon restriction save validates coupon post type, edit capability and scalar input', () => {
  const handler = methodBody('b2bking_action_woocommerce_coupon_options_save');
  assert.ok(handler.includes("'shop_coupon' !== get_post_type( $post_id )"));
  assert.ok(handler.includes("current_user_can( 'edit_post', $post_id )"));
  assert.ok(handler.includes("is_scalar( $_POST['b2bking_customer_user_role'] )"));
  assert.ok(handler.includes("strlen( $value ) > 5000"));
});

test('category visibility saves require taxonomy capabilities and an existing product category', () => {
  const handler = methodBody('b2bking_save_category_visibility_meta_settings');
  assert.ok(handler.includes("get_taxonomy( 'product_cat' )"));
  assert.ok(handler.includes("get_term( $term_id, 'product_cat' )"));
  assert.ok(handler.includes("current_user_can( $taxonomy->cap->edit_terms )"));
  assert.ok(handler.includes("current_user_can( 'edit_term', $term_id )"));
  assert.ok(handler.includes("is_scalar( $_POST['action'] )"));
});

test('category visibility accepts only scalar 0/1 values and bounds the user visibility field', () => {
  const handler = methodBody('b2bking_save_category_visibility_meta_settings');
  assert.ok(handler.includes("is_scalar( $_POST[ $field_name ] )"));
  assert.ok(handler.includes("array( '0', '1' )"));
  assert.ok(handler.includes("strlen( $users_visibility ) <= 20000"));
  assert.ok(handler.includes("b2bking_sync_wpml_category_visibility_meta"));
});
