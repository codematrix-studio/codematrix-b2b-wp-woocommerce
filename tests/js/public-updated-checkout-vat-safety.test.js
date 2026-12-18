'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../public/assets/js/public.js'),
  'utf8'
);

function extractUpdatedCheckoutVatHandler() {
  const startMarker = '// WooCommerce emits updated_checkout through its jQuery event system.';
  const endMarker = '// A later VAT/country change invalidates any in-flight validation response';
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'WooCommerce updated_checkout VAT handler must exist');
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, 'Updated checkout VAT handler must end before VAT validation lifecycle');
  return source.slice(start, end);
}

function createHarness(initialValues = {}) {
  const handlers = {};
  const visibilityChanges = [];
  const values = Object.assign({}, initialValues);
  const document = {
    querySelector(selector) {
      assert.equal(selector, '#b2bking_custom_billing_vat_countries_field input');
      return Object.prototype.hasOwnProperty.call(values, selector)
        ? {value: values[selector]}
        : null;
    },
    getElementById(id) {
      assert.equal(id, 'billing_country');
      const selector = '#billing_country';
      return Object.prototype.hasOwnProperty.call(values, selector)
        ? {value: values[selector]}
        : null;
    }
  };

  function $(target) {
    assert.equal(target, document);
    return {
      on(eventName, callback) {
        handlers[eventName] = callback;
      }
    };
  }

  vm.runInNewContext(extractUpdatedCheckoutVatHandler(), {
    document,
    $,
    setVatFieldVisibility(isVisible) {
      visibilityChanges.push(isVisible);
    }
  });

  return {
    values,
    visibilityChanges,
    dispatchUpdatedCheckout() {
      assert.equal(typeof handlers.updated_checkout, 'function');
      handlers.updated_checkout();
    }
  };
}

test('updated checkout hides VAT when the billing-country value is temporarily missing', () => {
  const harness = createHarness({
    '#b2bking_custom_billing_vat_countries_field input': 'DE,FR'
  });

  assert.doesNotThrow(() => harness.dispatchUpdatedCheckout());
  assert.deepEqual(harness.visibilityChanges, [false]);
});

test('updated checkout hides VAT when the configured VAT-country value is null', () => {
  const harness = createHarness({
    '#b2bking_custom_billing_vat_countries_field input': null,
    '#billing_country': 'DE'
  });

  assert.doesNotThrow(() => harness.dispatchUpdatedCheckout());
  assert.deepEqual(harness.visibilityChanges, [false]);
});

test('updated checkout shows VAT when a non-empty billing country is eligible', () => {
  const harness = createHarness({
    '#b2bking_custom_billing_vat_countries_field input': 'DE,FR',
    '#billing_country': 'DE'
  });

  harness.dispatchUpdatedCheckout();

  assert.deepEqual(harness.visibilityChanges, [true]);
});

test('updated checkout leaves VAT visibility unchanged when the VAT-country field is absent', () => {
  const harness = createHarness({
    '#billing_country': 'DE'
  });

  harness.dispatchUpdatedCheckout();

  assert.deepEqual(harness.visibilityChanges, []);
});
