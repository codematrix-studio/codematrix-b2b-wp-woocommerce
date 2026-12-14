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

function extractQueueSource() {
  const startMarker = 'var b2bkingBlocksPaymentMethodUpdateGeneration = 0;';
  const endMarker = '\n\t\t\t});\n\t\t\t\n\t\t}';
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Blocks payment-method queue must exist');
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, 'Blocks payment-method listener must close before the outer checkout branch');
  const listenerEnd = end + '\n\t\t\t});'.length;
  return 'if (true) {\n' + source.slice(start, listenerEnd) + '\n}';
}

function createPaymentInput(value) {
  return {
    value,
    isConnected: true,
    matches(selector) {
      return selector === 'input[name="radio-control-wc-payment-method-options"]';
    }
  };
}

function createHarness() {
  const requests = [];
  const invalidations = [];
  const warnings = [];
  let selectedInput = null;
  let changeHandler = null;

  const body = {
    addEventListener(type, handler) {
      if (type === 'change') {
        changeHandler = handler;
      }
    }
  };

  const document = {
    body,
    querySelector(selector) {
      return selector === 'input[name="radio-control-wc-payment-method-options"]:checked'
        ? selectedInput
        : null;
    }
  };

  const jquery = {
    param(data) {
      return new URLSearchParams(data).toString();
    }
  };

  const context = {
    document,
    window: {
      console: {
        warn(message, error) {
          warnings.push({message, error});
        }
      }
    },
    b2bking_display_settings: {
      ajaxurl: '/wp-admin/admin-ajax.php'
    },
    $: jquery,
    wp: {
      data: {
        dispatch(store) {
          return {
            invalidateResolutionForStore() {
              invalidations.push(store);
            }
          };
        }
      }
    },
    fetch(url, options) {
      let resolve;
      let reject;
      const promise = new Promise((resolvePromise, rejectPromise) => {
        resolve = resolvePromise;
        reject = rejectPromise;
      });
      requests.push({
        url,
        options,
        resolve,
        reject,
        params: new URLSearchParams(options.body)
      });
      return promise;
    }
  };

  vm.runInNewContext(extractQueueSource(), context);

  return {
    requests,
    invalidations,
    warnings,
    change(input) {
      selectedInput = input;
      changeHandler({target: input});
    },
    setSelectedInput(input) {
      selectedInput = input;
    },
    resolve(index) {
      requests[index].resolve({ok: true, status: 200});
    },
    reject(index, error = new Error('Network error')) {
      requests[index].reject(error);
    }
  };
}

async function flushPromises() {
  await new Promise(resolve => setImmediate(resolve));
  await new Promise(resolve => setImmediate(resolve));
}

test('Blocks payment-method requests are serialized and intermediate choices are coalesced', async () => {
  const harness = createHarness();

  harness.change(createPaymentInput('card'));
  assert.equal(harness.requests.length, 1);
  assert.equal(harness.requests[0].params.get('payment_method'), 'card');

  harness.change(createPaymentInput('bank'));
  harness.change(createPaymentInput('invoice'));
  assert.equal(harness.requests.length, 1, 'No second session request starts while the first is in flight');

  harness.resolve(0);
  await flushPromises();

  assert.equal(harness.requests.length, 2);
  assert.equal(
    harness.requests[1].params.get('payment_method'),
    'invoice',
    'Only the latest pending payment method is sent after the previous request finishes'
  );

  harness.resolve(1);
  await flushPromises();

  assert.deepEqual(harness.invalidations, [
    'wc/store/cart',
    'wc/store/checkout'
  ], 'Only the latest completed request invalidates Store API resolutions');
});

test('a failed in-flight update does not block the latest pending payment method', async () => {
  const harness = createHarness();

  harness.change(createPaymentInput('card'));
  harness.change(createPaymentInput('bank'));
  assert.equal(harness.requests.length, 1);

  harness.reject(0);
  await flushPromises();

  assert.equal(harness.requests.length, 2);
  assert.equal(harness.requests[1].params.get('payment_method'), 'bank');
  harness.resolve(1);
  await flushPromises();

  assert.equal(harness.warnings.length, 0, 'A superseded failure is not reported as the current selection failure');
  assert.deepEqual(harness.invalidations, [
    'wc/store/cart',
    'wc/store/checkout'
  ]);
});

test('a pending method is discarded if its radio is no longer the selected connected input', async () => {
  const harness = createHarness();
  const first = createPaymentInput('card');
  const pending = createPaymentInput('bank');

  harness.change(first);
  harness.change(pending);
  pending.isConnected = false;
  harness.setSelectedInput(null);

  harness.resolve(0);
  await flushPromises();

  assert.equal(harness.requests.length, 1);
  assert.deepEqual(harness.invalidations, []);
});
