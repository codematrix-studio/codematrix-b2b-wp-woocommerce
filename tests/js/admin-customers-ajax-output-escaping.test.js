'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../includes/class-b2bking.php'),
  'utf8'
);

const start = source.indexOf('function codematrix_b2b_admin_customers_ajax305(){');
const end = source.indexOf('\n \t// Update conversation with user message meta', start);
assert.notEqual(start, -1, 'Missing Customers AJAX handler');
assert.notEqual(end, -1, 'Missing end of Customers AJAX handler');
const handler = source.slice(start, end);

test('Customers AJAX escapes user-controlled company and group values before HTML rendering', () => {
  assert.match(handler, /\$company_name = esc_html\( \$company_name \)/);
  assert.match(handler, /\$group_name = esc_html\( \$group_name \)/);
});

test('Customers AJAX escapes every dynamic admin link and credit data attribute', () => {
  assert.match(handler, /esc_url\( get_edit_user_link\( \$user_id \) \. '#b2bking_registration_data_container' \)/);
  assert.match(handler, /esc_url\( get_edit_user_link\( \$original_user_id \) \)/);
  assert.match(handler, /data-order="' \. esc_attr\( \$credit_balance \)/);
  assert.match(handler, /esc_url\( get_edit_user_link\( \$agent->ID \) \)/);
});
