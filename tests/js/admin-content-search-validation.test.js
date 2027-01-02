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

test('dynamic rule content search normalizes scalar search and allowed type arrays', () => {
  const handler = methodBody('codematrix_b2b_admin_content_search', 'codematrix_b2b_save_brands_setting');
  assert.match(handler, /is_scalar\( \$_REQUEST\['search'\] \)/);
  assert.match(handler, /is_array\( \$_REQUEST\['types'\] \)/);
  assert.match(handler, /\$allowed_search_types = array\( 'products', 'categories', 'tags', 'brands' \)/);
  assert.match(handler, /sanitize_key\( \(string\) \$search_type \)/);
  assert.match(handler, /in_array\( \$search_type, \$allowed_search_types, true \)/);
});

test('dynamic rule content search bounds result count and handles taxonomy errors', () => {
  const handler = methodBody('codematrix_b2b_admin_content_search', 'codematrix_b2b_save_brands_setting');
  assert.match(handler, /min\( 100, max\( 1, absint\( \$products_results_number \) \) \)/);
  assert.match(handler, /is_wp_error\( \$categories \)/);
  assert.match(handler, /is_wp_error\( \$tags \)/);
  assert.match(handler, /is_wp_error\( \$brands \)/);
});
