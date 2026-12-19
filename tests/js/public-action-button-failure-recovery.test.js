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

test('Conversation message restores its original button after request failure', () => {
  const code = section("const messageButton = event.target.closest('#b2bking_conversation_message_submit')", "/* Conversations END */");
  assert.match(code, /const messageButtonOriginal = messageButton\.innerHTML/);
  assert.match(code, /messageButton\.isConnected/);
  assert.match(code, /messageButton\.innerHTML = messageButtonOriginal/);
});

test('New inquiry restores its original button after request failure', () => {
  const code = section("const inquiryButton = event.target.closest('#b2bking_myaccount_send_inquiry_button')", "/* Conversations END */");
  assert.match(code, /const inquiryButtonOriginal = inquiryButton\.innerHTML/);
  assert.match(code, /inquiryButton\.isConnected/);
  assert.match(code, /inquiryButton\.innerHTML = inquiryButtonOriginal/);
  assert.match(code, /querySelector\('\.b2bking_myaccount_start_conversation_button_icon'\)/);
});

test('Offer add restores its original button after request failure', () => {
  const code = section("const offerButton = event.target.closest('.b2bking_offer_add')", "// offer download");
  assert.match(code, /const offerButtonOriginal = offerButton\.innerHTML/);
  assert.match(code, /offerButton\.isConnected/);
  assert.match(code, /offerButton\.innerHTML = offerButtonOriginal/);
});

test('Subaccount deletion restores its original button after request failure', () => {
  const code = section("const deleteSubaccountButton = event.target.closest('.b2bking_subaccounts_edit_account_container_content_bottom_button_delete')", "/* Subaccounts END */");
  assert.match(code, /const deleteSubaccountButtonOriginal = deleteSubaccountButton\.innerHTML/);
  assert.match(code, /deleteSubaccountButton\.isConnected/);
  assert.match(code, /deleteSubaccountButton\.innerHTML = deleteSubaccountButtonOriginal/);
});

test('Purchase-list deletion restores the replaced icon after request failure', () => {
  const code = section("const button = event.target instanceof Element ? event.target.closest('.b2bking_bulkorder_form_container_bottom_delete_button')", "// on click 'update' in purchase list");
  assert.match(code, /let buttonLoader = null/);
  assert.match(code, /buttonLoader\.replaceWith\(buttonIcon\)/);
  assert.match(code, /button\.isConnected && buttonLoader && buttonLoader\.isConnected && buttonIcon/);
});

test('Purchase-list update restores the replaced icon after request failure', () => {
  const code = section("const button = event.target instanceof Element ? event.target.closest('.b2bking_bulkorder_form_container_bottom_update_button')", "// if this is a purchase list");
  assert.match(code, /let buttonLoader = null/);
  assert.match(code, /buttonLoader\.replaceWith\(buttonIcon\)/);
  assert.match(code, /button\.isConnected && buttonLoader && buttonLoader\.isConnected && buttonIcon/);
});

test('Subaccount login button becomes available again after request failure', () => {
  const code = section("// Subaccounts Login as Sub", "/* Purchase Lists START */");
  assert.match(code, /const loginButtonWasDisabled = loginButton\.disabled/);
  assert.match(code, /loginButton\.disabled = true/);
  assert.match(code, /loginButton\.isConnected/);
  assert.match(code, /loginButton\.disabled = loginButtonWasDisabled/);
});

test('Save-cart-to-purchase-list button becomes available again after request failure', () => {
  const code = section("const button = event.target.closest('.b2bking_add_cart_to_purchase_list_button')", "// Обновляет состояние добавления товара в список покупок");
  assert.match(code, /const saveButtonWasDisabled = button\.disabled/);
  assert.match(code, /button\.disabled = true/);
  assert.match(code, /button\.isConnected/);
  assert.match(code, /button\.disabled = saveButtonWasDisabled/);
});
