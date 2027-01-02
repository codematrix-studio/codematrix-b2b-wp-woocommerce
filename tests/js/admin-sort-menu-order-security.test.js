'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const php = fs.readFileSync(
  path.resolve(__dirname, '../../includes/class-b2bking.php'),
  'utf8'
);
const js = fs.readFileSync(
  path.resolve(__dirname, '../../admin/assets/js/adminglobal.js'),
  'utf8'
);

const start = php.indexOf('function codematrix_b2b_update_sort_menu_order406(){');
const end = php.indexOf('\n\tfunction b2bking_hidden_items_not_purchasable', start);
assert.notEqual(start, -1, 'Missing menu-order AJAX handler');
assert.notEqual(end, -1, 'Missing end of menu-order AJAX handler');
const handler = php.slice(start, end);

test('admin menu reorder requires a valid nonce and edit capabilities', () => {
  assert.match(handler, /check_ajax_referer\(\s*'b2bking_security_nonce',\s*'security',\s*false\s*\)/);
  assert.match(handler, /current_user_can\(\s*\$post_type_object->cap->edit_posts\s*\)/);
  assert.match(handler, /current_user_can\(\s*'edit_post',\s*\$post_id\s*\)/);
});

test('admin menu reorder validates post type and submitted IDs before updating', () => {
  assert.match(handler, /get_post_type_object\(\s*\$post_type_input\s*\)/);
  assert.match(handler, /is_scalar\(\s*\$_POST\['order'\]\s*\)/);
  assert.match(handler, /count\(\s*\$posted_ids\s*\) !== count\(\s*\$page_ids\s*\)/);
  assert.match(handler, /array_unique\(\s*\$posted_ids\s*\)/);
  assert.match(handler, /array_diff\(\s*\$posted_ids,\s*\$page_ids\s*\)/);
});

test('admin menu reorder client request sends the WordPress security nonce', () => {
  assert.match(
    js,
    /const queryString = \{\s*"action": "b2bking_update_sort_menu_order",\s*"security": b2bking\.security,/
  );
});

test('VAT toggle AJAX returns a controlled error when WooCommerce is unavailable', () => {
  const vatStart = php.indexOf('function codematrix_b2b_tax_toggle_ajax1876()');
  const vatEnd = php.indexOf('\n\tfunction b2b_toggle_tax_display', vatStart);
  assert.notEqual(vatStart, -1, 'Missing VAT toggle AJAX handler');
  assert.notEqual(vatEnd, -1, 'Missing end of VAT toggle AJAX handler');
  const vatHandler = php.slice(vatStart, vatEnd);
  assert.match(vatHandler, /function_exists\(\s*'WC'\s*\)/);
  assert.match(vatHandler, /wp_send_json_error\(\s*'WooCommerce is unavailable\.',\s*503\s*\)/);
  assert.match(vatHandler, /isset\(\s*\$woocommerce->session\s*\)/);
});
