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
  assert.match(code, /const createSubaccountButton = event\.target\.closest/);
  assert.match(code, /createSubaccountButton\.dataset\.requestPending === '1'/);
  assert.match(code, /createSubaccountButton\.innerHTML = buttonoriginal/);
  assert.match(code, /delete createSubaccountButton\.dataset\.requestPending/);
  assert.match(code, /createSubaccountButton\.querySelector\('\.b2bking_subaccounts_new_account_container_content_bottom_button_icon'\)/);
  assert.match(code, /document\.createElement\('img'\)/);
  assert.match(code, /createSubaccountIcon\.parentNode\.removeChild\(createSubaccountIcon\)/);
});

test('Order approval blocks duplicate requests and restores the button after failure', () => {
  const code = section('// click on approve / reject order', "document.addEventListener('click', function(event){");
  assert.match(code, /approveOrderButton\.disabled = true/);
  assert.match(code, /approveOrderButton\.disabled = approveOrderWasDisabled/);
  assert.match(code, /approveOrderButton\.isConnected/);
});

test('Order rejection blocks duplicate requests and restores the button after failure', () => {
  const code = section("const rejectOrderButton = event.target.closest", '/* Subaccounts END */');
  assert.match(code, /rejectOrderButton\.disabled/);
  assert.match(code, /rejectOrderButton\.disabled = true/);
  assert.match(code, /rejectOrderButton\.disabled = rejectOrderWasDisabled/);
});

test('Return-to-agent action blocks duplicates and restores the button after failure', () => {
  const code = section("const returnAgentButton = event.target.closest", '/* Purchase Lists START */');
  assert.match(code, /returnAgentButton\.disabled = true/);
  assert.match(code, /returnAgentButton\.disabled = returnAgentWasDisabled/);
  assert.match(code, /returnAgentButton\.isConnected/);
});

test('Classic bulk-order add-to-cart uses the clicked form button and restores it after failure', () => {
  const code = section('// on click add to cart', 'function get_sumupvar_qty_other_elements');
  assert.match(code, /const bulkorderAddButton = this/);
  assert.match(code, /bulkorderAddButton\.dataset\.requestPending === '1'/);
  assert.match(code, /bulkorderAddButton\.innerHTML = bulkorderAddButtonOriginal/);
  assert.match(code, /bulkorderAddButton\.innerHTML = svg \+ b2bking_display_settings\.added_cart/);
  assert.match(code, /document\.createElement\('img'\)/);
  assert.match(code, /bulkorderAddButtonIcon\.parentNode\.removeChild\(bulkorderAddButtonIcon\)/);
  assert.match(code, /\$\( document\.body \)\.trigger\( 'wc_fragment_refresh' \)/);
});

test('Subaccount update blocks duplicate submissions and restores retry state', () => {
  const code = section('// On clicking "Update subaccount"', '// Возврат к списку субаккаунтов');
  assert.match(code, /updateButton\.dataset\.requestPending === '1'/);
  assert.match(code, /updateButton\.dataset\.requestPending = '1'/);
  assert.match(code, /updateButton\.innerHTML = updateButtonOriginal/);
  assert.match(code, /delete updateButton\.dataset\.requestPending/);
});

test('Product-page add-to-list ignores clicks while the request button is disabled', () => {
  const code = section("const button = event.target.closest('.b2bking_purchaselist_productpage_add_button')", '// Tiered Pricing Table Active Color Hover Script');
  assert.match(code, /if \(!button \|\| button\.disabled \|\| button\.dataset\.requestPending === '1'\) return/);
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


test('Subaccount deletion prevents duplicate requests and unlocks after failure', () => {
  const code = section("// on clicking delete user, run same function as reject user", '/* Subaccounts END */');
  assert.match(code, /deleteSubaccountButton\.dataset\.requestPending === '1'/);
  assert.match(code, /deleteSubaccountButton\.dataset\.requestPending = '1'/);
  assert.match(code, /delete deleteSubaccountButton\.dataset\.requestPending/);
  assert.match(code, /deleteSubaccountButton\.querySelector\('\.b2bking_subaccounts_new_account_container_content_bottom_button_icon'\)/);
  assert.match(code, /document\.createElement\('img'\)/);
  assert.match(code, /deleteSubaccountIcon\.parentNode\.removeChild\(deleteSubaccountIcon\)/);
  assert.equal(code.includes('$('), false);
  assert.equal(code.includes('jQuery('), false);
});

test('Bulk-order list saving prevents duplicate submissions and restores its state', () => {
  const code = section("const saveButton = event.target.closest('.b2bking_bulkorder_form_container_bottom_save_button')", '// Each bulk-order product search input');
  assert.match(code, /saveButton\.dataset\.requestPending === '1'/);
  assert.match(code, /saveButton\.dataset\.requestPending = '1'/);
  assert.match(code, /delete saveButton\.dataset\.requestPending/);
  assert.match(code, /saveButton\.isConnected/);
});

test('Purchase-list update prevents duplicate requests and unlocks after failure', () => {
  const code = section("const button = event.target instanceof Element ? event.target.closest('.b2bking_bulkorder_form_container_bottom_update_button')", '// if this is a purchase list');
  assert.match(code, /button\.dataset\.requestPending === '1'/);
  assert.match(code, /button\.dataset\.requestPending = '1'/);
  assert.match(code, /delete button\.dataset\.requestPending/);
});

test('Cream multi-add blocks repeated clicks and restores the action after request failure', () => {
  const code = section("// add to cart button MULTIPLE addition", 'function orderformaddmultiple');
  assert.match(code, /eventButton\.dataset\.requestPending === '1'/);
  assert.match(code, /eventButton\.dataset\.requestPending = '1'/);
  assert.match(code, /delete eventButton\.dataset\.requestPending/);
  assert.match(code, /bulk-order stock lookup failed/);
});

test('Single bulk-order add blocks repeated clicks and releases its guard on every stock/cart outcome', () => {
  const code = section("// add to cart button\n", '// bulk variations table hide show variations');
  assert.match(code, /eventButton\.dataset\.requestPending === '1'/);
  assert.match(code, /eventButton\.dataset\.requestPending = '1'/);
  assert.match(code, /delete eventButton\.dataset\.requestPending/);
  assert.match(code, /order-form add to cart failed/);
});

test('Cream pagination blocks duplicate requests and unlocks on success, empty results and failure', () => {
  const code = section('function executePaginationLogic', '// Переключение видимости вариаций в cream bulk-order.');
  assert.match(code, /paginationElement\.dataset\.requestPending === '1'/);
  assert.match(code, /paginationElement\.dataset\.requestPending = '1'/);
  assert.match(code, /delete paginationElement\.dataset\.requestPending/);
  assert.match(code, /Cream bulk-order pagination failed/);
});

test('Product-page add-to-list tracks its pending request and releases it after completion', () => {
  const code = section("const button = event.target.closest('.b2bking_purchaselist_productpage_add_button')", '// Tiered Pricing Table Active Color Hover Script');
  assert.match(code, /button\.dataset\.requestPending === '1'/);
  assert.match(code, /button\.dataset\.requestPending = '1'/);
  assert.match(code, /delete button\.dataset\.requestPending/);
});

test('Purchase-list initial batch lookup handles network and HTTP failures', () => {
  const code = section('// if this is a purchase list', "document.body.addEventListener('click', function(event) {\n\t\t\tconst button = event.target.closest('.b2bking_add_cart_to_purchase_list_button')");
  assert.match(code, /purchase-list product data lookup failed/);
  assert.match(code, /\.catch\(function\(error\)/);
});
