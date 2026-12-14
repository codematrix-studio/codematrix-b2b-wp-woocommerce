'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../public/assets/js/public.js'),
  'utf8'
);

function section(startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Expected section start: ' + startMarker);
  const end = source.indexOf(endMarker, start);
  assert.notEqual(end, -1, 'Expected section end: ' + endMarker);
  return source.slice(start, end);
}

test('Subaccount creation scopes its loader and restores the clicked button', () => {
  const code = section('// On clicking "Create new subaccount"', '// On clicking "Update subaccount"');
  assert.match(code, /var createSubaccountButton = event\.target\.closest/);
  assert.match(code, /createSubaccountButton\.dataset\.requestPending === '1'/);
  assert.match(code, /createSubaccountButton\.innerHTML = buttonoriginal/);
  assert.match(code, /delete createSubaccountButton\.dataset\.requestPending/);
  assert.match(code, /find\('\.b2bking_subaccounts_new_account_container_content_bottom_button_icon'\)/);
});

test('Order approval blocks duplicate requests and restores the button after failure', () => {
  const code = section('// click on approve / reject order', "document.addEventListener('click', function(event){");
  assert.match(code, /approveOrderButton\.disabled = true/);
  assert.match(code, /approveOrderButton\.disabled = approveOrderWasDisabled/);
  assert.match(code, /approveOrderButton\.isConnected/);
});

test('Order rejection blocks duplicate requests and restores the button after failure', () => {
  const code = section("var rejectOrderButton = event.target.closest", '/* Subaccounts END */');
  assert.match(code, /rejectOrderButton\.disabled/);
  assert.match(code, /rejectOrderButton\.disabled = true/);
  assert.match(code, /rejectOrderButton\.disabled = rejectOrderWasDisabled/);
});

test('Return-to-agent action blocks duplicates and restores the button after failure', () => {
  const code = section("var returnAgentButton = event.target.closest", '/* Purchase Lists START */');
  assert.match(code, /returnAgentButton\.disabled = true/);
  assert.match(code, /returnAgentButton\.disabled = returnAgentWasDisabled/);
  assert.match(code, /returnAgentButton\.isConnected/);
});

test('Classic bulk-order add-to-cart uses the clicked form button and restores it after failure', () => {
  const code = section('// on click add to cart', 'function get_sumupvar_qty_other_elements');
  assert.match(code, /var bulkorderAddButton = this/);
  assert.match(code, /bulkorderAddButton\.dataset\.requestPending === '1'/);
  assert.match(code, /bulkorderAddButton\.innerHTML = bulkorderAddButtonOriginal/);
  assert.match(code, /\$\(bulkorderAddButton\)\.html\(svg/);
});

test('Subaccount update blocks duplicate submissions and restores retry state', () => {
  const code = section('// On clicking "Update subaccount"', '// Возврат к списку субаккаунтов');
  assert.match(code, /updateButton\.dataset\.requestPending === '1'/);
  assert.match(code, /updateButton\.dataset\.requestPending = '1'/);
  assert.match(code, /updateButton\.innerHTML = updateButtonOriginal/);
  assert.match(code, /delete updateButton\.dataset\.requestPending/);
});

test('Product-page add-to-list ignores clicks while the request button is disabled', () => {
  const code = section("var button = event.target.closest('.b2bking_purchaselist_productpage_add_button')", '// Tiered Pricing Table Active Color Hover Script');
  assert.match(code, /if \(!button \|\| button\.disabled\) return/);
  assert.match(code, /button\.disabled = true/);
  assert.match(code, /\.catch\(showError\)/);
});

test('Purchase-list deletion prevents duplicate requests and unlocks after failure', () => {
  const code = section("const button = event.target instanceof Element ? event.target.closest('.b2bking_bulkorder_form_container_bottom_delete_button')", "// on click 'update' in purchase list");
  assert.match(code, /button\.dataset\.requestPending === '1'/);
  assert.match(code, /button\.dataset\.requestPending = '1'/);
  assert.match(code, /delete button\.dataset\.requestPending/);
  assert.match(code, /buttonLoader\.replaceWith\(buttonIcon\)/);
});
