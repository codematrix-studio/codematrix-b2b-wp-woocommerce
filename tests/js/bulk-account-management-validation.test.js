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
