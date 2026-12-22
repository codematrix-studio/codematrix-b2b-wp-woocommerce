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
  const handler = methodBody('b2bking_bulkorder_save_list', 'b2bking_purchase_list_update');
  assert.match(handler, /get_current_user_id\(\)/);
  assert.match(handler, /is_scalar\( \$_POST\['productstring'\] \)/);
  assert.match(handler, /is_scalar\( \$_POST\['title'\] \)/);
  assert.match(handler, /is_scalar\( \$_POST\['pricelist'\] \)/);
  assert.match(handler, /'' === trim\( \$title_input \)/);
  assert.match(handler, /wp_insert_post\( \$purchase_list, true \)/);
  assert.match(handler, /is_wp_error\( \$purchase_list_id \)/);
});

test('purchase list update validates scalar numeric ID and retains account ownership checks', () => {
  const handler = methodBody('b2bking_purchase_list_update', 'b2bking_purchase_list_delete');
  assert.match(handler, /is_scalar\( \$_POST\['listid'\] \)/);
  assert.match(handler, /ctype_digit\( \$list_id_input \)/);
  assert.match(handler, /\$list->post_type !== 'b2bking_list'/);
  assert.match(handler, /in_array\( intval\( \$list->post_author \), \$allowed_accounts, true \)/);
  assert.match(handler, /is_scalar\( \$_POST\['productstring'\] \)/);
});

test('purchase list deletion validates scalar numeric ID and retains account ownership checks', () => {
  const handler = methodBody('b2bking_purchase_list_delete', 'b2bking_save_cart_to_purchase_list');
  assert.match(handler, /is_scalar\( \$_POST\['listid'\] \)/);
  assert.match(handler, /ctype_digit\( \$list_id_input \)/);
  assert.match(handler, /\$list->post_type !== 'b2bking_list'/);
  assert.match(handler, /in_array\( intval\( \$list->post_author \), \$allowed_accounts, true \)/);
  assert.match(handler, /wp_delete_post\( \$list_id \)/);
});

test('purchase list download validates scalar list ID, account ownership and item data', () => {
  const handler = methodBody('b2bkingdownloadpurchaselist', 'b2bkingbulksetvariationprices');
  assert.match(handler, /is_scalar\( \$_REQUEST\['list'\] \)/);
  assert.match(handler, /ctype_digit\( \$list_input \)/);
  assert.match(handler, /\$list->post_type !== 'b2bking_list'/);
  assert.match(handler, /in_array\( intval\( \$list->post_author \), \$allowed_accounts, true \)/);
  assert.match(handler, /is_string\( \$list_details \)/);
  assert.match(handler, /ctype_digit\( trim\( \$item\[0\] \) \)/);
  assert.match(handler, /is_finite\( \(float\) \$item\[1\] \)/);
});
