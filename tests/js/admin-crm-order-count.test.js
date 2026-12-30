'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../admin/class-b2bking-admin.php'),
  'utf8'
);

const start = source.indexOf('static function codematrix_b2b_render_crm_panel');
const end = source.indexOf('\n\tpublic static function codematrix_b2b_get_dashboard_data', start);
assert.notEqual(start, -1, 'Missing CRM panel renderer');
assert.notEqual(end, -1, 'Missing end of CRM panel renderer');
const renderer = source.slice(start, end);

test('CRM panel counts all customer orders without loading every order ID', () => {
  assert.match(renderer, /\$order_count_result = wc_get_orders\(\[/);
  assert.match(renderer, /'limit'\s*=>\s*1/);
  assert.match(renderer, /'paginate'\s*=>\s*true/);
  assert.match(renderer, /\$order_count_result->total/);
  assert.doesNotMatch(renderer, /wc_get_orders\(\[\s*'customer'\s*=>\s*\$user_id,\s*'limit'\s*=>\s*-1,\s*'return'\s*=>\s*'ids'/);
});
