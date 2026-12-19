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

function extractOrderPayRefreshLifecycle() {
  const startMarker = 'let b2bkingOrderPayRefreshGeneration = 0;';
  const endMarker = '// Normalize classic bulk-order quantities, including rows inserted after initial render.';
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Order-pay refresh generation must exist');
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, 'Order-pay refresh block must end before bulk-order quantity handling');
  return source.slice(start, end);
}

function createInput(value) {
  return {
    value,
    isConnected: true,
    matches(selector) {
      return selector === 'form#order_review input[name="payment_method"]';
    }
  };
}

function createHarness() {
  const listeners = {};
  const requests = [];
  const renderedFragments = [];
  const checkoutEvents = [];
  const disabledStates = [];
  let currentOrderReview = {isConnected: true};
  let selectedPaymentMethodInput = null;

  const body = {
    addEventListener(type, handler) {
      listeners[type] = handler;
    },
    trigger(eventName) {
      checkoutEvents.push(eventName);
    }
  };

  const document = {
    body,
    getElementById(id) {
      return id === 'order_review' ? currentOrderReview : null;
    },
    querySelector(selector) {
      return selector === 'form#order_review input[name="payment_method"]:checked'
        ? selectedPaymentMethodInput
        : null;
    }
  };

  const jquery = function(selector) {
    return {
      val() {
        if (selector === 'input[name="payment_method"]:checked') {
          return selectedPaymentMethodInput ? selectedPaymentMethodInput.value : '';
        }
        return '';
      },
      text() {
        return 'Payment method';
      },
      prop(name, value) {
        if (selector === '#place_order' && name === 'disabled') {
          disabledStates.push(value);
        }
        return this;
      },
      html(value) {
        if (selector === '#order_review') {
          renderedFragments.push(value);
        }
        return this;
      },
      css() { return this; },
      filter() { return this; },
      slideUp() { return this; },
      trigger(eventName) {
        checkoutEvents.push(eventName);
        return this;
      }
    };
  };
  jquery.param = data => new URLSearchParams(data).toString();

  const context = {
    document,
    window: {
      location: {search: '?key=ci-order-key'},
      console: {warn() {}}
    },
    b2bking_display_settings: {
      have_payment_method_rules: 'yes',
      orderid: 77,
      paymentmethod: '',
      security: 'ci-nonce'
    },
    $: jquery,
    jQuery: jquery,
    URLSearchParams,
    setTimeout() {
      return 1;
    },
    fetch(url, options) {
      let resolve;
      let reject;
      const promise = new Promise((resolvePromise, rejectPromise) => {
        resolve = resolvePromise;
        reject = rejectPromise;
      });
      requests.push({url, options, resolve, reject});
      return promise;
    }
  };

  vm.runInNewContext(extractOrderPayRefreshLifecycle(), context);

  return {
    context,
    listeners,
    requests,
    renderedFragments,
    checkoutEvents,
    disabledStates,
    setSelectedPaymentMethod(value) {
      selectedPaymentMethod = value;
    },
    setOrderReview(root) {
      if (currentOrderReview) {
        currentOrderReview.isConnected = false;
      }
      currentOrderReview = root;
      if (currentOrderReview) {
        currentOrderReview.isConnected = true;
      }
    },
    changePaymentMethod(input) {
      selectedPaymentMethodInput = input;
      listeners.click({target: input});
    },
    setSelectedPaymentMethod(input) {
      selectedPaymentMethodInput = input;
    },
    resolveRequest(index, fragments) {
      requests[index].resolve({
        ok: true,
        json: () => Promise.resolve({fragments})
      });
    }
  };
}

async function flushPromises() {
  await new Promise(resolve => setImmediate(resolve));
  await new Promise(resolve => setImmediate(resolve));
}

test('only the latest order-pay payment-method response may replace the review fragment', async () => {
  const harness = createHarness();

  harness.changePaymentMethod(createInput('card'));
  harness.changePaymentMethod(createInput('bank'));

  assert.equal(harness.requests.length, 2);
  assert.deepEqual(harness.disabledStates, [true, true]);

  // The newer response arrives first.
  harness.resolveRequest(1, 'bank-fragment');
  await flushPromises();

  // The older response arrives later and must be ignored.
  harness.resolveRequest(0, 'card-fragment');
  await flushPromises();

  assert.deepEqual(harness.renderedFragments, ['bank-fragment']);
  assert.deepEqual(harness.checkoutEvents, ['updated_checkout']);
  assert.deepEqual(harness.disabledStates, [true, true, false]);
});

test('order-pay response is ignored after WooCommerce replaces the order-review root', async () => {
  const harness = createHarness();
  harness.changePaymentMethod(createInput('card'));

  assert.equal(harness.requests.length, 1);
  harness.setOrderReview({isConnected: true});

  harness.resolveRequest(0, 'stale-fragment');
  await flushPromises();

  assert.deepEqual(harness.renderedFragments, []);
  assert.deepEqual(harness.checkoutEvents, []);
  assert.deepEqual(harness.disabledStates, [true]);
});

test('order-pay response is ignored when the selected radio changes before the response arrives', async () => {
  const harness = createHarness();
  harness.changePaymentMethod(createInput('card'));

  assert.equal(harness.requests.length, 1);
  harness.setSelectedPaymentMethod(createInput('bank'));
  harness.resolveRequest(0, 'stale-card-fragment');
  await flushPromises();

  assert.deepEqual(harness.renderedFragments, []);
  assert.deepEqual(harness.checkoutEvents, []);
  assert.deepEqual(harness.disabledStates, [true]);
});

test('order-pay refresh does not send a request when the order-review root is absent', () => {
  const harness = createHarness();
  harness.setOrderReview(null);
  harness.changePaymentMethod(createInput('card'));

  assert.equal(harness.requests.length, 0);
  assert.deepEqual(harness.renderedFragments, []);
});
