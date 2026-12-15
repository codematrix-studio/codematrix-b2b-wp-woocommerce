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
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, 'Expected section end: ' + endMarker);
  return source.slice(start, end);
}

const createSubaccount = section(
  "action: 'b2bking_create_subaccount'",
  '// On clicking "Update subaccount"'
);
const updateSubaccount = section(
  "action: 'b2bking_update_subaccount'",
  '// Возврат к списку субаккаунтов'
);
const deleteSubaccount = section(
  "action: 'b2bkingrejectuser'",
  '// Показываем настройку согласования заказов'
);

test('subaccount creation rejects non-string WordPress AJAX errors before parsing the legacy response', () => {
  const typeGuard = createSubaccount.indexOf("if (typeof response !== 'string')");
  const startsWith = createSubaccount.indexOf("response.startsWith('error')");
  assert.ok(typeGuard !== -1 && startsWith > typeGuard);
  assert.match(createSubaccount.slice(typeGuard, startsWith), /newSubaccountAccountError/);
  assert.match(createSubaccount.slice(typeGuard, startsWith), /delete createSubaccountButton\.dataset\.requestPending/);
});

test('subaccount creation keeps the existing maximum-limit and legacy error response handling', () => {
  assert.ok(createSubaccount.indexOf("response === 'error_maximum_subaccounts'") !== -1);
  assert.ok(createSubaccount.indexOf("response.startsWith('error')") !== -1);
  assert.ok(createSubaccount.indexOf('window.location = b2bking_display_settings.subaccountsurl') !== -1);
});

test('subaccount update reads the response body and redirects only when the returned ID matches', () => {
  assert.match(updateSubaccount, /return response\.text\(\)/);
  assert.match(updateSubaccount, /response\.trim\(\) !== String\(subaccountId\)/);
  assert.ok(
    updateSubaccount.indexOf("response.trim() !== String(subaccountId)") <
    updateSubaccount.indexOf('window.location = b2bking_display_settings.subaccountsurl')
  );
});

test('failed subaccount updates retain the existing button recovery path', () => {
  assert.match(updateSubaccount, /\.catch\(function\(error\)/);
  assert.match(updateSubaccount, /updateButton\.innerHTML = updateButtonOriginal/);
  assert.match(updateSubaccount, /delete updateButton\.dataset\.requestPending/);
});


test('subaccount deletion reads the AJAX body and redirects only for the exact success response', () => {
  assert.ok(deleteSubaccount.includes('return response.text()'));
  assert.ok(deleteSubaccount.includes("response.trim() !== 'success'"));
  assert.ok(
    deleteSubaccount.indexOf("response.trim() !== 'success'") <
    deleteSubaccount.indexOf('window.location = b2bking_display_settings.subaccountsurl')
  );
});

test('failed subaccount deletion restores the button and clears its pending marker', () => {
  assert.ok(deleteSubaccount.includes('.catch(function(error)'));
  assert.ok(deleteSubaccount.includes('deleteSubaccountButton.innerHTML = deleteSubaccountButtonOriginal'));
  assert.ok(deleteSubaccount.includes('delete deleteSubaccountButton.dataset.requestPending'));
});
