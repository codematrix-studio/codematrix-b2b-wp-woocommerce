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

test('self-service subaccount deletion verifies exact parent ownership before changing data', () => {
  const handler = methodBody('b2bkingrejectuser', 'b2bkinghandledownloadrequest');
  assert.match(handler, /is_scalar\( \$_POST\['issubaccount'\] \)/);
  assert.match(handler, /'yes' === sanitize_text_field\( wp_unslash\( \(string\) \$_POST\['issubaccount'\] \) \)/);
  assert.match(handler, /in_array\( \$user_id, \$subaccounts_list, true \)/);
  assert.match(handler, /get_user_meta\( \$user_id, 'b2bking_account_parent', true \) === \$current_user/);
  assert.match(handler, /wc_get_orders/);
  assert.match(handler, /count\( \$subaccounts_array \)/);
});

test('bulk customer reassignment skips administrators and shop managers', () => {
  const handler = methodBody('b2bkingbulksetusers', 'b2bkingbulksetcategory');
  assert.match(handler, /user_can\( \$user, 'manage_options' \)/);
  assert.match(handler, /user_can\( \$user, 'manage_woocommerce' \)/);
});

test('bulk subaccount assignment validates parent and protects privileged accounts', () => {
  const handler = methodBody('b2bkingbulksetsubaccounts', 'b2bkingbulksetsubaccountsregular');
  assert.match(handler, /user_can\( \$parent_id, 'manage_options' \)/);
  assert.match(handler, /user_can\( \$parent_id, 'manage_woocommerce' \)/);
  assert.match(handler, /b2bking_allow_multiple_subaccount_levels/);
  assert.match(handler, /user_can\( \$subaccount_id_trimmed, 'manage_options' \)/);
  assert.match(handler, /user_can\( \$subaccount_id_trimmed, 'manage_woocommerce' \)/);
});

test('bulk subaccount restoration does not mutate privileged accounts', () => {
  const handler = methodBody('b2bkingbulksetsubaccountsregular', 'b2bkingtransfersubaccounts');
  assert.match(handler, /user_can\( \$subaccount_id_trimmed, 'manage_options' \)/);
  assert.match(handler, /user_can\( \$subaccount_id_trimmed, 'manage_woocommerce' \)/);
});
test('subaccount transfer requires valid non-privileged parent accounts and direct children', () => {
  const handler = methodBody('b2bkingtransfersubaccounts', 'codematrix_b2b_hide_prices_guest_users');
  assert.match(handler, /user_can\( \$source_id, 'manage_options' \)/);
  assert.match(handler, /user_can\( \$target_id, 'manage_woocommerce' \)/);
  assert.match(handler, /b2bking_allow_multiple_subaccount_levels/);
  assert.match(handler, /Both accounts must be B2B accounts/);
  assert.match(handler, /! \$parent_id \|\| \( \$parent_id !== \$source_id && \$parent_id !== \$target_id \)/);
  assert.match(handler, /user_can\( \$subaccount_id, 'manage_woocommerce' \)/);
});

test('bulk variation price updates validate published group, variable product and price type', () => {
  const handler = methodBody('b2bkingbulksetvariationprices', 'b2bkingdownloadpricelist');
  assert.match(handler, /is_scalar\( \$_POST\['group_id'\] \)/);
  assert.match(handler, /'b2bking_group' !== get_post_type\( \$groupid \)/);
  assert.match(handler, /'publish' !== get_post_status\( \$groupid \)/);
  assert.match(handler, /'product' !== get_post_type\( \$productid \)/);
  assert.match(handler, /in_array\( \$regularsale, array\( 'regular', 'sale', 'tiered' \), true \)/);
  assert.match(handler, /is_type\( 'variable' \)/);
  assert.match(handler, /'product_variation' !== get_post_type\( \$variation_id \)/);
  assert.match(handler, /clear_caches_transients/);
});
