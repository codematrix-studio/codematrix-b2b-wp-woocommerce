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

test('bulk purchase list creation requires scalar fields and a valid logged-in author', () => {
  const handler = methodBody('codematrix_b2b_bulkorder_save_list', 'codematrix_b2b_purchase_list_update');
  assert.match(handler, /get_current_user_id\(\)/);
  assert.match(handler, /is_scalar\( \$_POST\['productstring'\] \)/);
  assert.match(handler, /is_scalar\( \$_POST\['title'\] \)/);
  assert.match(handler, /is_scalar\( \$_POST\['pricelist'\] \)/);
  assert.match(handler, /'' === trim\( \$title_input \)/);
  assert.match(handler, /wp_insert_post\( \$purchase_list, true \)/);
  assert.match(handler, /is_wp_error\( \$purchase_list_id \)/);
});

test('purchase list update validates scalar numeric ID and retains account ownership checks', () => {
  const handler = methodBody('codematrix_b2b_purchase_list_update', 'codematrix_b2b_purchase_list_delete');
  assert.match(handler, /is_scalar\( \$_POST\['listid'\] \)/);
  assert.match(handler, /ctype_digit\( \$list_id_input \)/);
  assert.match(handler, /\$list->post_type !== 'b2bking_list'/);
  assert.match(handler, /in_array\( intval\( \$list->post_author \), \$allowed_accounts, true \)/);
  assert.match(handler, /is_scalar\( \$_POST\['productstring'\] \)/);
});

test('purchase list deletion validates scalar numeric ID and retains account ownership checks', () => {
  const handler = methodBody('codematrix_b2b_purchase_list_delete', 'codematrix_b2b_save_cart_to_purchase_list');
  assert.match(handler, /is_scalar\( \$_POST\['listid'\] \)/);
  assert.match(handler, /ctype_digit\( \$list_id_input \)/);
  assert.match(handler, /\$list->post_type !== 'b2bking_list'/);
  assert.match(handler, /in_array\( intval\( \$list->post_author \), \$allowed_accounts, true \)/);
  assert.match(handler, /wp_delete_post\( \$list_id \)/);
});

test('purchase list download validates scalar list ID, account ownership and item data', () => {
  const handler = methodBody('b2bkingdownloadpurchaselist', 'codematrix_b2b_bulkorder_save_list');
  assert.match(handler, /is_scalar\( \$_GET\['list'\] \)/);
  assert.match(handler, /ctype_digit\( \$list_input \)/);
  assert.match(handler, /'b2bking_list' !== \$list->post_type/);
  assert.match(handler, /in_array\( \(int\) \$list->post_author, \$allowed_accounts, true \)/);
  assert.match(handler, /is_string\( \$list_details \)/);
  assert.match(handler, /ctype_digit\( trim\( \$item\[0\] \) \)/);
  assert.match(handler, /is_finite\( \(float\) \$item\[1\] \)/);
});

test('adding products to purchase lists validates product, quantity, variation and list ownership', () => {
  const handler = methodBody('codematrix_b2b_add_product_to_purchase_list', 'codematrix_b2b_send_feedback');
  assert.match(handler, /is_scalar\( \$_POST\['product_id'\] \)/);
  assert.match(handler, /is_finite\( \(float\) \$quantity_input \)/);
  assert.match(handler, /wc_stock_amount/);
  assert.match(handler, /'publish' !== get_post_status\( \$product_id \)/);
  assert.match(handler, /\$variation->is_type\( 'variation' \)/);
  assert.match(handler, /\(int\) \$variation->get_parent_id\(\) !== \$product_id/);
  assert.match(handler, /\(int\) \$list->post_author !== \$current_user_id/);
  assert.match(handler, /is_wp_error\( \$new_list_id \)/);
});

test('purchase list download validates saved product identifiers and positive quantities', () => {
  const handler = methodBody('b2bkingdownloadpurchaselist', 'codematrix_b2b_bulkorder_save_list');
  assert.match(handler, /count\( \$item \) !== 2/);
  assert.match(handler, /! ctype_digit\( trim\( \$item\[0\] \) \)/);
  assert.match(handler, /\(float\) \$item\[1\] <= 0/);
});

test('saving the cart as a purchase list requires a logged-in user, WooCommerce cart and scalar title', () => {
  const handler = methodBody('codematrix_b2b_save_cart_to_purchase_list', 'codematrix_b2b_add_product_to_purchase_list');
  assert.match(handler, /! is_user_logged_in\(\)/);
  assert.match(handler, /! function_exists\( 'WC' \) \|\| ! WC\(\) \|\| ! WC\(\)->cart/);
  assert.match(handler, /is_scalar\( \$_POST\['title'\] \)/);
  assert.match(handler, /'' === trim\( \$title \)/);
  assert.match(handler, /wp_insert_post\( \$purchase_list, true \)/);
  assert.match(handler, /is_wp_error\( \$purchase_list_id \)/);
});

test('purchase list download streams CSV only after nonce, login and account-family authorization', () => {
  const handler = methodBody('b2bkingdownloadpurchaselist', 'codematrix_b2b_bulkorder_save_list');
  assert.match(handler, /check_ajax_referer\( 'b2bking_security_nonce', 'security', false \)/);
  assert.match(handler, /! is_user_logged_in\(\)/);
  assert.match(handler, /is_scalar\( \$_GET\['list'\] \)/);
  assert.match(handler, /ctype_digit\( \$list_input \)/);
  assert.match(handler, /'b2bking_list' !== \$list->post_type/);
  assert.match(handler, /'publish' !== \$list->post_status/);
  assert.match(handler, /in_array\( \(int\) \$list->post_author, \$allowed_accounts, true \)/);
  assert.match(handler, /b2bking_account_permission_view_lists/);
});

test('purchase list download exports only valid products and quantities to CSV', () => {
  const handler = methodBody('b2bkingdownloadpurchaselist', 'codematrix_b2b_bulkorder_save_list');
  assert.match(handler, /is_string\( \$list_details \)/);
  assert.match(handler, /count\( \$item \) !== 2/);
  assert.match(handler, /! ctype_digit\( trim\( \$item\[0\] \) \)/);
  assert.match(handler, /! is_finite\( \(float\) \$item\[1\] \)/);
  assert.match(handler, /wc_get_product\( \$product_id \)/);
  assert.match(handler, /fputcsv\( \$output/);
  assert.match(handler, /sanitize_file_name\( 'purchase-list-' \. \$list_id \. '\.csv' \)/);
  assert.match(handler, /headers_sent\(\)/);
  assert.match(handler, /'X-Content-Type-Options: nosniff'/);
  assert.match(handler, /array\( '=', '\+', '-', '@'/);
});

test('purchase list download is registered to the implemented AJAX handler', () => {
  assert.match(php, /add_action\( 'wp_ajax_b2bkingdownloadpurchaselist', array\(\$this, 'b2bkingdownloadpurchaselist'\) \)/);
  assert.match(php, /function b2bkingdownloadpurchaselist\(\)/);
});
