'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../public/assets/js/public.js'),
  'utf8'
);

test('optional quote file fields are uploaded only when a file is selected', () => {
  const start = source.indexOf('const quotefileids = quoteFileIdsField ? quoteFileIdsField.value :');
  const end = source.indexOf('// If MARKETKING addon exists, pass vendor.', start);
  assert.notEqual(start, -1, 'Missing quote attachment field setup');
  assert.notEqual(end, -1, 'Missing quote attachment processing boundary');

  const block = source.slice(start, end);
  assert.ok(block.includes("const quotefileids = quoteFileIdsField ? quoteFileIdsField.value : '';"));
  assert.ok(block.includes('const selectedQuoteFileIds = quotefileidssplit.filter(function(item){'));
  assert.ok(block.includes("const fileField = document.getElementById('b2bking_field_' + item);"));
  assert.ok(block.includes('fileField && fileField.files && fileField.files.length > 0'));
  assert.ok(block.includes('if (selectedQuoteFileIds.length > 0){'));
  assert.ok(block.includes('const nroffiles = selectedQuoteFileIds.length;'));
  assert.ok(block.includes('selectedQuoteFileIds.forEach(function(item, index, array){'));
  assert.ok(!block.includes('quotefileidssplit.forEach(function(item, index, array){'));
});
