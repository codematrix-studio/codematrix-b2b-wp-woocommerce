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

const checkoutRegistration = section(
  '/* Checkout Registration Fields Checkbox*/',
  '// Переносим диапазон ступенчатой цены'
);

test('checkout registration visibility is reapplied after WooCommerce replaces checkout fragments', () => {
  assert.match(
    checkoutRegistration,
    /\$\(document\.body\)\.on\('updated_checkout',\s*showHideCheckout\)/
  );
});

test('checkout refresh handler is registered only when registration fields use the create-account toggle', () => {
  const condition = checkoutRegistration.indexOf(
    'if (parseInt(b2bking_display_settings.ischeckout) === 1 && parseInt(b2bking_display_settings.validate_vat_checkout) !== 1)'
  );
  const refreshHandler = checkoutRegistration.indexOf(
    "$(document.body).on('updated_checkout', showHideCheckout)"
  );
  const functionDefinition = checkoutRegistration.indexOf('function showHideCheckout()');

  assert.ok(condition !== -1 && refreshHandler > condition);
  assert.ok(functionDefinition > refreshHandler);
});

test('refreshed registration fields retain the existing checkbox visibility and required-state behavior', () => {
  assert.match(checkoutRegistration, /const shouldShowFields = !createAccountCheckbox \|\| createAccountCheckbox\.checked/);
  assert.match(checkoutRegistration, /element\.style\.display = shouldShowFields \? 'block' : 'none'/);
  assert.match(checkoutRegistration, /element\.setAttribute\('required', 'required'\)/);
  assert.match(checkoutRegistration, /element\.removeAttribute\('required'\)/);
});
