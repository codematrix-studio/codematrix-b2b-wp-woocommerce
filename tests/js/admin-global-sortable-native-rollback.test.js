'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../admin/assets/js/adminglobal.js'),
  'utf8'
);

test('sortable row rollback uses native DOM while retaining jQuery UI serialization', () => {
  const start = source.indexOf('function enable_sortable_type(type)');
  assert.notEqual(start, -1, 'Sortable initializer must exist');
  const end = source.indexOf("if (typeof tippy === 'function')", start);
  assert.notEqual(end, -1, 'Sortable initializer boundary must exist');
  const block = source.slice(start, end);

  assert.match(source.slice(Math.max(0, start - 100), start), /new WeakMap\(\)/);
  assert.match(block, /previousSortRowsByTbody\.set\(this, Array\.from\(this\.children\)/);
  assert.match(block, /previousSortRowsByTbody\.get\(tbodyElement\)/);
  assert.match(block, /document\.createDocumentFragment\(\)/);
  assert.match(block, /rowsFragment\.appendChild\(row\)/);
  assert.match(block, /tbodyElement\.appendChild\(rowsFragment\)/);
  assert.match(block, /previousSortRowsByTbody\.delete\(tbodyElement\)/);
  assert.match(block, /jQuery\('#the-list'\)\.sortable\('serialize'\)/);
  assert.match(block, /document\.createElement\('tr'\)/);
  assert.match(block, /document\.createElement\('td'\)/);
  assert.match(block, /placeholderCell\.colSpan = cols/);
  assert.match(block, /placeholderCell\.textContent = '\\u00a0'/);
  assert.match(block, /placeholderRow\.appendChild\(placeholderCell\)/);
  assert.doesNotMatch(block, /jQuery\('<tr class=\\"ui-sortable-placeholder/);
  assert.doesNotMatch(block, /\.data\(|\.removeData\(|\$tbody\.append\(/);
});
