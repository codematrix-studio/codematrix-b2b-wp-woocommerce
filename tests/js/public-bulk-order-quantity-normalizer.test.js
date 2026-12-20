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

function extractNormalizer() {
  const startMarker = '// Normalize classic bulk-order quantities, including rows inserted after initial render.';
  const endMarker = '// Увеличение изображения товара в bulk-order форме.';
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Classic bulk-order quantity normalizer must exist');
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, 'Quantity normalizer must end before the image preview handlers');
  return source.slice(start, end);
}

function createHarness({min = '0', max = '', step = '1', value = '1'} = {}) {
  const handlers = {};

  class FakeElement {
    constructor() {
      this.value = value;
      this.attributes = {min, max, step};
    }

    matches(selector) {
      return selector === '.b2bking_bulkorder_form_container_content_line_qty_classic';
    }

    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(this.attributes, name)
        ? this.attributes[name]
        : null;
    }
  }

  const input = new FakeElement();
  const context = {
    b2bking_display_settings: {form_enforce_qty: '1'},
    document: {
      body: {
        addEventListener(eventName, handler) {
          handlers[eventName] = handler;
        }
      }
    },
    Element: FakeElement
  };

  vm.runInNewContext(extractNormalizer(), context);

  return {
    input,
    apply() {
      assert.equal(typeof handlers.input, 'function', 'Input normalizer must be registered');
      handlers.input({target: input});
    }
  };
}

test('classic bulk-order quantity preserves fractional values when step is any', () => {
  const harness = createHarness({min: '1.2', max: '5', step: 'any', value: '3.75'});
  harness.apply();

  assert.equal(Number(harness.input.value), 3.75);
});

test('classic bulk-order quantity stays on a valid step below an off-grid maximum', () => {
  const harness = createHarness({min: '1', max: '4', step: '2', value: '4.9'});
  harness.apply();

  assert.equal(Number(harness.input.value), 3);
  assert.equal((Number(harness.input.value) - 1) % 2, 0);
  assert.ok(Number(harness.input.value) <= 4);
});

test('classic bulk-order quantity replaces a non-positive step with a unit step', () => {
  const harness = createHarness({min: '1', max: '6', step: '-2', value: '3.6'});
  harness.apply();

  assert.equal(Number(harness.input.value), 4);
});

test('classic bulk-order quantity resets a non-numeric value to the minimum', () => {
  const harness = createHarness({min: '2.25', max: '8', step: '0.5', value: 'invalid'});
  harness.apply();

  assert.equal(Number(harness.input.value), 2.25);
});
