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
  '// On clicking "Create new subaccount"',
  '// On clicking "Update subaccount"'
);
const updateSubaccount = section(
  '// On clicking "Update subaccount"',
  '// Возврат к списку субаккаунтов'
);
const deleteSubaccount = section(
  '// on clicking delete user, run same function as reject user',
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

test('subaccount creation reads form fields and permissions using native DOM', () => {
  assert.ok(createSubaccount.includes(`document.querySelector('input[name="b2bking_subaccounts_new_account_username"]')`));
  assert.ok(createSubaccount.includes(`document.querySelector('input[name="b2bking_subaccounts_new_account_email_address"]')`));
  assert.ok(createSubaccount.includes(`document.querySelector('input[name="b2bking_subaccounts_new_account_container_content_element_checkbox_buy"]').checked`));
  assert.ok(createSubaccount.includes("customFieldsInput.value.split(';')"));
  assert.ok(createSubaccount.includes(`document.querySelector('input[name="'+textinput+'"]')`));
  assert.ok(createSubaccount.includes(`document.querySelector('select[name="'+textinput+'"]')`));
  assert.equal(createSubaccount.includes('$('), false);
  assert.equal(createSubaccount.includes('jQuery('), false);
});

test('subaccount creation preserves native validation output and button loader handling', () => {
  assert.ok(createSubaccount.includes('setValidationErrorsHtml(validationErrors)'));
  assert.ok(createSubaccount.includes('setValidationErrorsText(b2bking_display_settings.newSubaccountAccountError)'));
  assert.ok(createSubaccount.includes('validationErrorsContainers.forEach'));
  assert.ok(createSubaccount.includes('createSubaccountButton.querySelector'));
  assert.ok(createSubaccount.includes('document.createElement(\'img\')'));
  assert.ok(createSubaccount.includes('createSubaccountIcon.parentNode.removeChild(createSubaccountIcon)'));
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

test('subaccount update reads its fields, permissions and custom values using native DOM', () => {
  assert.ok(updateSubaccount.includes('const subaccountId = updateButton.value.trim();'));
  assert.ok(updateSubaccount.includes(`document.querySelector('input[name="b2bking_subaccounts_new_account_name"]')`));
  assert.ok(updateSubaccount.includes(`document.querySelector('input[name="b2bking_subaccounts_new_account_phone_number"]')`));
  assert.ok(updateSubaccount.includes(`document.querySelector('input[name="b2bking_subaccounts_new_account_container_content_element_checkbox_buy"]').checked`));
  assert.ok(updateSubaccount.includes("customFieldsInput.value.split(';')"));
  assert.ok(updateSubaccount.includes(`document.querySelector('input[name="'+textinput+'"]')`));
  assert.ok(updateSubaccount.includes(`document.querySelector('select[name="'+textinput+'"]')`));
  assert.equal(updateSubaccount.includes('$('), false);
  assert.equal(updateSubaccount.includes('jQuery('), false);
});

test('subaccount update replaces the loader using the clicked button native DOM', () => {
  assert.ok(updateSubaccount.includes("updateButton.querySelector('.b2bking_subaccounts_new_account_container_content_bottom_button_icon')"));
  assert.ok(updateSubaccount.includes("document.createElement('img')"));
  assert.ok(updateSubaccount.includes('updateSubaccountIcon.parentNode.removeChild(updateSubaccountIcon)'));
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

test('subaccount deletion reads the trimmed ID and uses native DOM for its loader', () => {
  assert.ok(deleteSubaccount.includes("document.querySelector('.b2bking_subaccounts_edit_account_container_content_bottom_button')"));
  assert.ok(deleteSubaccount.includes("subaccountIdField.value.trim()"));
  assert.ok(deleteSubaccount.includes('user: subaccountId'));
  assert.ok(deleteSubaccount.includes("deleteSubaccountButton.querySelector('.b2bking_subaccounts_new_account_container_content_bottom_button_icon')"));
  assert.ok(deleteSubaccount.includes("document.createElement('img')"));
  assert.equal(deleteSubaccount.includes('$('), false);
  assert.equal(deleteSubaccount.includes('jQuery('), false);
});
