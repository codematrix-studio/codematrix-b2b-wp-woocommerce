'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../public/assets/js/public.js'),
  'utf8'
);

test('tiered pricing clears previous highlighted cells with native DOM', () => {
  const start = source.indexOf('function setHoverColorTable(');
  const end = source.indexOf('\n\t\tfunction b2bkingGetRangePriceText', start);
  assert.notEqual(start, -1, 'Missing tiered pricing hover handler');
  assert.notEqual(end, -1, 'Missing end of tiered pricing hover handler');
  const block = source.slice(start, end);

  assert.match(block, /document\.querySelectorAll\('\.b2bking_has_color'\)/);
  assert.match(block, /cell\.classList\.remove\('b2bking_has_color'\)/);
  assert.doesNotMatch(block, /\$\('\.b2bking_has_color'\)\.removeClass/);
});
