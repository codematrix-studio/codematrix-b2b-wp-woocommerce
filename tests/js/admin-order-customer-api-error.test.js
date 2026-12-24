'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const repositoryRoot = path.resolve(__dirname, '../..');
const adminSource = fs.readFileSync(
  path.join(repositoryRoot, 'admin/assets/js/adminglobal.js'),
  'utf8'
);
const phpSource = fs.readFileSync(
  path.join(repositoryRoot, 'includes/class-b2bking.php'),
  'utf8'
);

function section(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Expected section start: ' + startMarker);
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, 'Expected section end: ' + endMarker);
  return source.slice(start, end);
}

const customerChange = section(
  adminSource,
  "const customerUserSelect = document.getElementById('customer_user');",
  '// on document load, also get and set the current customer'
);
const initialSync = section(
  adminSource,
  '// on document load, also get and set the current customer',
  '// Initialize user selector with AJAX search'
);
const phpHandler = section(
  phpSource,
  'function b2bkingsaveordercustomer(){',
  '// Auto-apply Tax Exemption dynamic rules to manual backend orders.'
);

test('changing the order customer reports WordPress JSON errors', () => {
  assert.match(customerChange, /customerUserSelect\.addEventListener\(['"]change['"]/);
  assert.match(customerChange, /const customer = this\.value/);
  assert.match(customerChange, /action: 'b2bkingsaveordercustomer'/);
  assert.match(customerChange, /if \(response && response\.success === false\)/);
  assert.match(customerChange, /showB2BKingAdminRequestError\(/);
  assert.match(customerChange, /'Order customer save'/);
  assert.match(customerChange, /response\.data \|\| b2bking\.error/);
});

test('initial order-customer synchronization reports WordPress JSON errors', () => {
  assert.match(initialSync, /action: 'b2bkingsaveordercustomer'/);
  assert.match(initialSync, /if \(response && response\.success === false\)/);
  assert.match(initialSync, /showB2BKingAdminRequestError\(/);
  assert.match(initialSync, /'Initial order customer synchronization'/);
  assert.match(initialSync, /response\.data \|\| b2bking\.error/);
});

test('both successful empty responses remain valid and do not require a success string', () => {
  for (const [name, code] of [
    ['customer change', customerChange],
    ['initial synchronization', initialSync]
  ]) {
    assert.doesNotMatch(code, /response === ['"]success['"]/);
    assert.match(code, /if \(response && response\.success === false\)/, name);
    assert.match(code, /\.fail\(function\(xhr, status, error\)/, name);
  }
});

test('transport failures remain handled separately for both order-customer requests', () => {
  assert.match(
    customerChange,
    /showB2BKingAdminRequestError\('Order customer save', error \|\| status\)/
  );
  assert.match(
    initialSync,
    /showB2BKingAdminRequestError\('Initial order customer synchronization', error \|\| status\)/
  );
});

test('PHP order-customer handler sends JSON errors for nonce failures and stores the customer on success', () => {
  assert.match(phpHandler, /check_ajax_referer\( 'b2bking_security_nonce', 'security', false \)/);
  assert.match(phpHandler, /wp_send_json_error\(/);
  assert.match(phpHandler, /update_user_meta\( get_current_user_id\(\), 'b2bking_backend_customer_order_search', \$customer_id \)/);
  assert.doesNotMatch(phpHandler, /echo ['"]success['"]|wp_send_json_success\(/);
});
