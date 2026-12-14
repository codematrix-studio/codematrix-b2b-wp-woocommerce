'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../public/assets/js/public.js'),
  'utf8'
);

test('Bulk-order stock lookup restores the add-selected loader after request failure', () => {
  const actionIndex = source.indexOf("action: 'b2bking_get_stock_quantity_addable_multiple'");
  assert.notEqual(actionIndex, -1, 'The bulk-order stock lookup request must exist');

  const catchIndex = source.indexOf(".catch(function(error) {", actionIndex);
  assert.notEqual(catchIndex, -1, 'The stock lookup request chain must handle failures');

  const recoveryEnd = source.indexOf("$('.b2bking_cream_add_selected_loader_icon').addClass('b2bking_invisible_img');", catchIndex);
  assert.notEqual(recoveryEnd, -1, 'The loader icon must be hidden after a failed stock lookup');

  const recovery = source.slice(catchIndex, recoveryEnd + 110);
  assert.match(recovery, /console\.warn\('CodeMatrix B2B: bulk-order stock lookup failed\.'/,
    'The failure must be logged for diagnostics');
  assert.match(recovery, /b2bking_cream_add_selected_cart_icon/);
  assert.match(recovery, /removeClass\('b2bking_invisible_img'\)/,
    'The normal add-selected icon must be restored');
  assert.match(recovery, /b2bking_cream_add_selected_loader_icon/);
  assert.match(recovery, /addClass\('b2bking_invisible_img'\)/,
    'The loading icon must be hidden');
});
