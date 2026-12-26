'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../public/assets/js/public.js'),
  'utf8'
);

test('bulk-order initial prices are read with native DOM and preserve missing-field behavior', () => {
  assert.match(source, /const initialPricesField = document\.getElementById\('b2bking_initial_prices'\);/);
  assert.match(source, /const initialhtmlprices = initialPricesField \? initialPricesField\.value : undefined;/);
  assert.doesNotMatch(source, /\$\('#b2bking_initial_prices'\)\.val\(\)/);
});
