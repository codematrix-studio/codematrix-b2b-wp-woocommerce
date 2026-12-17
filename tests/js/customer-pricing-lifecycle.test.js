'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../modules/customer-pricing/customer-pricing.js'),
  'utf8'
);

function extract(startMarker, endMarker, label) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, label + ': start marker must exist');
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, label + ': end marker must exist');
  return source.slice(start, end);
}

test('CRM pricing list requests ignore success and failure responses after their wrapper is removed', () => {
  const block = extract('function loadCrmPricing($wrap, page) {', 'function initPricingTooltips($scope) {', 'CRM pricing loader');

  assert.match(block, /if \(!isConnectedPricingElement\(\$wrap\)\) \{ return; \}/);
  assert.equal((block.match(/!isConnectedPricingElement\(\$wrap\)/g) || []).length, 3);
  const successGuard = block.indexOf('if (!isConnectedPricingElement($wrap) ||');
  const successDomUpdate = block.indexOf('$table.html(response');
  const failureGuard = block.lastIndexOf('if (!isConnectedPricingElement($wrap) ||');
  const failureDomUpdate = block.lastIndexOf("$table.html('<div class=\"b2bking-crm-empty-state\"");
  assert.ok(successGuard !== -1 && successGuard < successDomUpdate);
  assert.ok(failureGuard !== -1 && failureGuard < failureDomUpdate);
  assert.match(block, /b2bking-request-id/);
});

test('customer price save mutations are not aborted, but stale row callbacks do not touch removed DOM', () => {
  const block = extract('function saveCustomerPrice($row, $status, quiet, $button) {', 'function getTiers($row) {', 'Customer price save');

  assert.match(block, /return \$\.post\(ajaxurl/);
  assert.match(block, /if \(!isConnectedPricingElement\(\$row\)\) \{/);
  assert.ok(block.indexOf('if (!isConnectedPricingElement($row)) {') < block.indexOf('updateTierButton($row)'));
  assert.match(block, /!quiet && isConnectedPricingElement\(\$row\) && isConnectedPricingElement\(\$status\)/);
  assert.doesNotMatch(block, /request\.abort\(\)|xhr\.abort\(\)/);
});

test('save-all operations finish their requests but only update a still-connected button and status', () => {
  const block = extract('function saveAllPrices($button, $container, rowSelector, $status) {', "addNativeDelegatedHandler('click', '.b2bking-customer-pricing-save-all'", 'Save all prices');

  assert.match(block, /saveCustomerPrice\(\$\(this\), \$\(this\)\.find\('\.b2bking-customer-price-status'\), true\)/);
  assert.match(block, /remaining === 0 && isConnectedPricingElement\(\$button\) && isConnectedPricingElement\(\$status\)/);
  assert.doesNotMatch(block, /request\.abort\(\)|xhr\.abort\(\)/);
});

test('product pricing modal ignores responses from a closed or superseded modal', () => {
  const block = extract(
    "addNativeDelegatedHandler('click', '.b2bking-product-customer-prices'",
    'function initUserSearch()',
    'Product pricing modal'
  );

  assert.match(block, /customerPricingProductModalGeneration\+\+/);
  assert.match(block, /const modalGeneration = customerPricingProductModalGeneration/);
  assert.match(block, /const modalPopup = Swal\.getPopup\(\)/);
  assert.equal((block.match(/modalGeneration !== Number\(window\.b2bkingCustomerPricingProductModalGeneration\)/g) || []).length, 2);
  assert.match(block, /!modalPopup\.isConnected/);
  assert.match(block, /Swal\.getPopup\(\) !== modalPopup/);

  const sharedGenerationGuard = 'if (modalGeneration !== Number(window.b2bkingCustomerPricingProductModalGeneration) ||';
  const successGuard = block.indexOf(sharedGenerationGuard);
  const successUpdate = block.indexOf('Swal.update({ html: response');
  const failureGuard = block.lastIndexOf(sharedGenerationGuard);
  const failureUpdate = block.lastIndexOf("Swal.update({ html: setting('error', 'Error')");

  assert.ok(successGuard !== -1 && successGuard < successUpdate);
  assert.ok(failureGuard !== -1 && failureGuard < failureUpdate);
});

test('reloading Customer Pricing closes only its own old modal and advances modal generation', () => {
  const controllerSetup = source.slice(0, source.indexOf('function addNativeDelegatedHandler'));
  assert.match(controllerSetup, /window\.b2bkingCustomerPricingEventController\.abort\(\)/);
  assert.match(controllerSetup, /previousPopup\.classList\.contains\('b2bking-crm-swal-popup'\)/);
  assert.match(controllerSetup, /Swal\.close\(\)/);
  assert.match(controllerSetup, /Number\(window\.b2bkingCustomerPricingProductModalGeneration \|\| 0\) \+ 1/);
  assert.match(controllerSetup, /window\.b2bkingCustomerPricingProductModalGeneration = customerPricingProductModalGeneration/);
  assert.match(controllerSetup, /previousPopup\.classList\.contains\('b2bking-crm-swal-popup'\)/);
});


test('Customer Pricing uses block-scoped declarations for local state', () => {
  assert.doesNotMatch(source, /\bvar\s+[A-Za-z_$][\w$]*/);
  assert.match(source, /let customerPricingProductModalGeneration =/);
  assert.match(source, /let allSucceeded = true/);
  assert.match(source, /let remaining = requests\.length/);
});

test('Customer Pricing search debounce timers are cleared on script re-evaluation', () => {
  const setup = source.slice(0, source.indexOf('function addNativeDelegatedHandler'));
  assert.match(setup, /window\.b2bkingCustomerPricingDebounceTimers\.forEach\(function\(timerId\)/);
  assert.match(setup, /window\.clearTimeout\(timerId\)/);
  assert.match(setup, /window\.b2bkingCustomerPricingDebounceTimers\.clear\(\)/);
  assert.match(setup, /window\.b2bkingCustomerPricingDebounceTimers = customerPricingDebounceTimers/);
});

test('Customer Pricing search debounce removes itself and ignores detached search inputs', () => {
  const block = extract(
    "addNativeDelegatedHandler('input', '.b2bking-customer-pricing-search'",
    "addNativeDelegatedHandler('keypress', '.b2bking-customer-pricing-search'",
    'Customer Pricing search debounce'
  );

  assert.match(block, /const previousTimer = \$input\.data\('b2bking-search-timer'\)/);
  assert.match(block, /customerPricingDebounceTimers\.delete\(previousTimer\)/);
  assert.match(block, /customerPricingDebounceTimers\.delete\(timerId\)/);
  assert.match(block, /if \(!isConnectedPricingElement\(\$input\)\)/);
  assert.match(block, /customerPricingDebounceTimers\.add\(timerId\)/);
});
