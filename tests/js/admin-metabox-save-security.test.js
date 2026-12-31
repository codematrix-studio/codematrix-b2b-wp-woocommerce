'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const php = fs.readFileSync(
  path.resolve(__dirname, '../../admin/class-b2bking-admin.php'),
  'utf8'
);
const runtimeSmoke = fs.readFileSync(
  path.resolve(__dirname, '../runtime/wp-smoke.php'),
  'utf8'
);

function methodBody(name) {
  const start = php.indexOf('function ' + name + '(');
  assert.notEqual(start, -1, 'Missing method: ' + name);
  const next = php.slice(start + 10).match(/\n\s*function\s+[A-Za-z0-9_]+\s*\(/);
  assert.ok(next, 'Missing next method boundary after ' + name);
  return php.slice(start, start + 10 + next.index);
}

test('B2B metabox forms emit per-post security nonces for protected post types', () => {
  assert.ok(php.includes("add_action( 'edit_form_top', array( $this, 'codematrix_b2b_admin_metabox_security_fields' ), 1 )"));
  const renderer = methodBody('codematrix_b2b_admin_metabox_security_fields');
  assert.ok(renderer.includes("'b2bking_group'"));
  assert.ok(renderer.includes("'b2bking_rule'"));
  assert.ok(renderer.includes("'b2bking_custom_role'"));
  assert.ok(renderer.includes("'b2bking_custom_field'"));
  assert.ok(renderer.includes("'b2bking_quote_field'"));
  assert.ok(renderer.includes("'b2bking_offer'"));
  assert.ok(renderer.includes("'b2bking_conversation'"));
  assert.ok(renderer.includes("wp_nonce_field( 'b2bking_save_metabox_' . $post->post_type . '_' . absint( $post->ID ), 'b2bking_metabox_nonce', false )"));
});

test('metabox save authorization checks allowed post type, autosave, edit capability and nonce', () => {
  const helper = methodBody('codematrix_b2b_verify_admin_metabox_save');
  assert.ok(helper.includes("in_array( $post->post_type, $allowed_post_types, true )"));
  assert.ok(helper.includes("DOING_AUTOSAVE"));
  assert.ok(helper.includes("wp_is_post_autosave( $post_id )"));
  assert.ok(helper.includes("wp_is_post_revision( $post_id )"));
  assert.ok(helper.includes("current_user_can( 'edit_post', $post_id )"));
  assert.ok(helper.includes("wp_verify_nonce( $core_nonce, 'update-post_' . $post_id )"));
  assert.ok(helper.includes("wp_verify_nonce( $metabox_nonce, 'b2bking_save_metabox_' . $post->post_type . '_' . $post_id )"));
});

test('custom role, field, group, rule, offer and conversation metabox saves require the shared guard', () => {
  for (const name of [
    'codematrix_b2b_save_custom_role_metaboxes',
    'codematrix_b2b_save_custom_field_metaboxes',
    'codematrix_b2b_save_groups_metaboxes',
    'codematrix_b2b_save_rules_metaboxes',
    'codematrix_b2b_save_offers_metaboxes',
    'codematrix_b2b_save_conversations_metaboxes',
  ]) {
    assert.ok(methodBody(name).includes('codematrix_b2b_verify_admin_metabox_save'), name);
  }
});

test('product visibility, information-table and group-pricing saves require product edit authorization', () => {
  for (const name of [
    'codematrix_b2b_product_visibility_meta_update',
    'codematrix_b2b_additional_panel_product_save',
    'codematrix_b2b_individual_product_pricing_data_save',
  ]) {
    assert.ok(methodBody(name).includes("codematrix_b2b_verify_admin_metabox_save"), name);
  }
});

test('runtime smoke fixture calls the renamed Dynamic Rules save method', () => {
  assert.ok(runtimeSmoke.includes('->codematrix_b2b_save_rules_metaboxes('));
  assert.ok(!runtimeSmoke.includes('->save_rules_metaboxes('));
});

test('additional product panel normalizes WooCommerce product objects before authorization', () => {
  const handler = methodBody('codematrix_b2b_additional_panel_product_save');
  assert.ok(handler.indexOf("$post_id = $post_id->get_id()") < handler.indexOf("codematrix_b2b_verify_admin_metabox_save"));
});
