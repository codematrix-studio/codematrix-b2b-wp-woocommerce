'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../public/assets/js/public.js'),
  'utf8'
);

test('Single bulk-order stock lookup restores the original button after request failure', () => {
  const requestIndex = source.indexOf("action: 'b2bking_get_stock_quantity_addable'");
  assert.notEqual(requestIndex, -1, 'The single-product stock lookup request must exist');

  const handlerStart = source.lastIndexOf("const previousButtonContent = thisbutton.html();", requestIndex);
  assert.notEqual(handlerStart, -1, 'The button content must be saved before the loading indicator is shown');

  const catchIndex = source.indexOf(".catch(function(error) {", requestIndex);
  assert.notEqual(catchIndex, -1, 'The stock lookup request must handle failures');

  const restoreIndex = source.indexOf("thisbutton.html(previousButtonContent);", catchIndex);
  assert.notEqual(restoreIndex, -1, 'The original button content must be restored after failure');

  const recovery = source.slice(catchIndex, restoreIndex + 80);
  assert.match(recovery, /eventButton\.isConnected/,
    'Recovery must skip a button that has been detached from the document');
});
