'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const quantityUtils = require('../../public/assets/js/tiered-pricing-utils.js');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../public/assets/js/public.js'),
  'utf8'
);

function extractVariationHandler() {
  const startMarker = '// Support Required Multiple Quantity Step for Individual Variations';
  const endMarker = '// WooCommerce handles its own added_to_cart event.';
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Variation quantity handler must exist');
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, 'Variation quantity handler must end before cart fragment listener');
  return source.slice(start, end);
}

function createHarness(initialQuantity) {
  const body = {};
  const variationTarget = {};
  const input = {
    value: initialQuantity,
    attributes: {},
    changeCount: 0,
    changeSnapshot: null,
    val(value) {
      if (arguments.length === 0) return this.value;
      this.value = value;
      return this;
    },
    attr(name, value) {
      if (arguments.length === 1) return this.attributes[name];
      this.attributes[name] = value;
      return this;
    },
    trigger(eventName) {
      if (eventName === 'change') {
        this.changeCount++;
        this.changeSnapshot = {
          value: this.value,
          attributes: Object.assign({}, this.attributes)
        };
      }
      return this;
    }
  };

  let variationHandler = null;
  function $(target) {
    if (target === 'body') {
      return {
        on(eventName, selector, handler) {
          if (eventName === 'show_variation') {
            variationHandler = handler;
          }
        }
      };
    }
    if (target === variationTarget) {
      return {
        closest(selector) {
          assert.equal(selector, '.variations_form');
          return {
            find(inputSelector) {
              assert.equal(inputSelector, '[name=quantity]');
              return input;
            }
          };
        }
      };
    }
    throw new Error('Unexpected jQuery target');
  }

  vm.runInNewContext(extractVariationHandler(), {
    $,
    window: {B2bkingTieredPricingUtils: quantityUtils}
  });

  return {
    input,
    applyVariation(variation) {
      assert.equal(typeof variationHandler, 'function', 'WooCommerce variation handler must be registered');
      variationHandler.call(variationTarget, {}, variation);
    }
  };
}

test('variation quantity aligns fractional steps relative to its minimum quantity', () => {
  const harness = createHarness('4');
  harness.applyVariation({min_qty: '1.2', max_qty: '5', step: '0.5'});

  assert.equal(harness.input.value, 4.2);
  assert.equal(harness.input.attributes.min, 1.2);
  assert.equal(harness.input.attributes.max, 5);
  assert.equal(harness.input.attributes.step, 0.5);
});

test('variation quantity rounds down to the last valid step when rounding up exceeds maximum', () => {
  const harness = createHarness('4.9');
  harness.applyVariation({min_qty: '1.2', max_qty: '5', step: '0.5'});

  assert.equal(harness.input.value, 4.7);
  assert.ok(harness.input.value <= harness.input.attributes.max);
  assert.equal(quantityUtils.alignQuantity(harness.input.value, 1.2, 0.5, 'floor'), harness.input.value);
});

test('empty quantity and unlimited maximum safely fall back to the variation minimum', () => {
  const harness = createHarness('');
  const variation = {min_qty: '2', max_qty: '', step: undefined};
  harness.applyVariation(variation);

  assert.equal(harness.input.value, 2);
  assert.equal(harness.input.attributes.min, 2);
  assert.equal(harness.input.attributes.max, 999999999);
  assert.equal(harness.input.attributes.step, 1);
  assert.equal(variation.max_qty, '', 'The WooCommerce variation object must not be mutated');
});

test('invalid or zero variation step falls back to a positive unit step', () => {
  const harness = createHarness('1.2');
  harness.applyVariation({min_qty: '0.25', max_qty: '2', step: '0'});

  assert.equal(harness.input.attributes.step, 1);
  assert.equal(harness.input.value, 1.25);
});

test('variation constraints are applied before a single quantity change event', () => {
  const harness = createHarness('3');
  harness.applyVariation({min_qty: '1', max_qty: '8', step: '2'});

  assert.equal(harness.input.changeCount, 1);
  assert.deepEqual(harness.input.changeSnapshot, {
    value: 3,
    attributes: {step: 2, min: 1, max: 8}
  });
});
