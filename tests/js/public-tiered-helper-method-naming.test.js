'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const publicSource = fs.readFileSync(
  path.resolve(__dirname, '../../public/class-b2bking-public.php'),
  'utf8'
);
const tieredUtilsTest = fs.readFileSync(
  path.resolve(__dirname, './tiered-pricing-utils.test.js'),
  'utf8'
);

test('tiered pricing PHP helpers use CodeMatrix names and retain their call graph', () => {
  const methods = [
    'tiered_range_price_will_be_replaced',
    'get_tiered_quantity_grid',
    'get_tiered_quantity_start',
    'get_tiered_quantity_range',
    'format_tiered_quantity'
  ];

  for (const method of methods) {
    const currentMethod = 'codematrix_b2b_' + method;
    const legacyMethod = 'b2bking_' + method;
    assert.match(publicSource, new RegExp('function\\s+' + currentMethod + '\\s*\\('));
    assert.doesNotMatch(publicSource, new RegExp('function\\s+' + legacyMethod + '\\s*\\('));
    assert.ok(publicSource.includes(currentMethod));
  }

  assert.ok(tieredUtilsTest.includes('codematrix_b2b_get_tiered_quantity_grid'));
  assert.ok(!tieredUtilsTest.includes('b2bking_get_tiered_quantity_grid'));
});
