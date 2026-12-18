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

function extractDeliveryCountryVatLifecycle() {
  const startMarker = '// Check if delivery country is different than shop country.';
  const endMarker = '// Validate visible custom required fields before the classic checkout is submitted.';
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Delivery-country VAT request generation must exist');
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, 'Delivery-country VAT lifecycle must end before checkout validation');
  return source.slice(start, end);
}

const vatCheckoutUpdatedHandler = source
  .split('// WooCommerce emits updated_checkout through its jQuery event system.')[1]
  .split('// A later VAT/country change invalidates any in-flight validation response.')[0];

function createField(value) {
  return {
    value,
    isConnected: true,
    matches(selector) {
      return selector === '#shipping_country';
    }
  };
}

function createHarness() {
  const handlers = {};
  const requests = [];
  const timers = new Map();
  const triggeredEvents = [];
  const warnings = [];
  let currentShippingCountry = null;
  let nextTimerId = 1;

  const body = {
    addEventListener(type, handler) {
      if (!handlers[type]) handlers[type] = [];
      handlers[type].push(handler);
    }
  };

  const document = {
    body,
    querySelector(selector) {
      return selector === '#shipping_country' ? currentShippingCountry : null;
    }
  };

  const context = {
    document,
    window: {
      console: {
        warn(...args) {
          warnings.push(args);
        }
      }
    },
    b2bking_display_settings: {
      differentdeliverycountrysetting: 1,
      ajaxurl: '/wp-admin/admin-ajax.php',
      security: 'test-nonce'
    },
    URLSearchParams,
    fetch(url, options) {
      let resolve;
      let reject;
      const promise = new Promise((resolvePromise, rejectPromise) => {
        resolve = resolvePromise;
        reject = rejectPromise;
      });
      requests.push({url, options, resolve, reject});
      return promise;
    },
    setTimeout(callback, delay) {
      const id = nextTimerId++;
      timers.set(id, {callback, delay});
      return id;
    },
    $(target) {
      assert.equal(target, body);
      return {
        trigger(eventName) {
          triggeredEvents.push(eventName);
        }
      };
    }
  };

  vm.runInNewContext(extractDeliveryCountryVatLifecycle(), context);

  return {
    requests,
    timers,
    triggeredEvents,
    warnings,
    dispatchChange(field) {
      (handlers.change || []).forEach(handler => handler({target: field}));
    },
    setShippingCountry(field) {
      currentShippingCountry = field;
    },
    runTimer(id) {
      const timer = timers.get(id);
      assert.ok(timer, 'Timer ' + id + ' must still be pending');
      timers.delete(id);
      timer.callback();
    }
  };
}

async function flushPromises() {
  await new Promise(resolve => setImmediate(resolve));
}

test('only the latest delivery-country VAT response schedules checkout refresh', async () => {
  const harness = createHarness();
  const field = createField('US');
  harness.setShippingCountry(field);

  harness.dispatchChange(field);
  field.value = 'CA';
  harness.dispatchChange(field);

  assert.equal(harness.requests.length, 2);
  harness.requests[0].resolve({ok: true, text: () => Promise.resolve('success')});
  await flushPromises();
  assert.equal(harness.timers.size, 0);

  harness.requests[1].resolve({ok: true, text: () => Promise.resolve('success')});
  await flushPromises();
  const timer = Array.from(harness.timers.entries()).find(([, item]) => item.delay === 250);
  assert.ok(timer);

  harness.runTimer(timer[0]);
  assert.deepEqual(harness.triggeredEvents, ['update_checkout']);
});

test('a response is ignored when the delivery-country value changes without another event', async () => {
  const harness = createHarness();
  const field = createField('US');
  harness.setShippingCountry(field);

  harness.dispatchChange(field);
  field.value = 'GB';
  harness.requests[0].resolve({ok: true, text: () => Promise.resolve('success')});
  await flushPromises();

  assert.equal(harness.timers.size, 0);
  assert.deepEqual(harness.triggeredEvents, []);
});

test('a response is ignored after WooCommerce replaces the delivery-country field', async () => {
  const harness = createHarness();
  const oldField = createField('US');
  harness.setShippingCountry(oldField);

  harness.dispatchChange(oldField);
  oldField.isConnected = false;
  harness.setShippingCountry(createField('US'));
  harness.requests[0].resolve({ok: true, text: () => Promise.resolve('success')});
  await flushPromises();

  assert.equal(harness.timers.size, 0);
  assert.deepEqual(harness.triggeredEvents, []);
});

test('the delayed checkout refresh is ignored when the country changes after the response', async () => {
  const harness = createHarness();
  const field = createField('US');
  harness.setShippingCountry(field);

  harness.dispatchChange(field);
  harness.requests[0].resolve({ok: true, text: () => Promise.resolve('success')});
  await flushPromises();
  const timer = Array.from(harness.timers.entries()).find(([, item]) => item.delay === 250);
  assert.ok(timer);

  field.value = 'DE';
  harness.runTimer(timer[0]);

  assert.deepEqual(harness.triggeredEvents, []);
});


test('an HTTP 200 nonce error does not refresh checkout', async () => {
  const harness = createHarness();
  const field = createField('US');
  harness.setShippingCountry(field);

  harness.dispatchChange(field);
  harness.requests[0].resolve({
    ok: true,
    text: () => Promise.resolve('{"success":false,"data":"Invalid security token sent."}')
  });
  await flushPromises();

  assert.equal(harness.timers.size, 0);
  assert.deepEqual(harness.triggeredEvents, []);
  assert.equal(harness.warnings.length, 1);
  assert.match(String(harness.warnings[0][1]), /unexpected response/i);
});

test('stale request failures are ignored while the current failure is reported', async () => {
  const harness = createHarness();
  const field = createField('US');
  harness.setShippingCountry(field);

  harness.dispatchChange(field);
  field.value = 'CA';
  harness.dispatchChange(field);

  harness.requests[0].reject(new Error('stale failure'));
  await flushPromises();
  assert.equal(harness.warnings.length, 0);

  harness.requests[1].reject(new Error('current failure'));
  await flushPromises();
  assert.equal(harness.warnings.length, 1);
  assert.match(String(harness.warnings[0][0]), /delivery country VAT check failed/i);
});


function createVatCheckoutUpdatedHarness({vatCountries, billingCountry, hasVatField = true, hasBillingCountryField = true} = {}) {
  const document = {
    querySelector(selector) {
      assert.equal(selector, '#b2bking_custom_billing_vat_countries_field input');
      return hasVatField ? {value: vatCountries} : null;
    },
    getElementById(id) {
      assert.equal(id, 'billing_country');
      return hasBillingCountryField ? {value: billingCountry} : null;
    }
  };
  let updatedCheckoutHandler = null;
  const visibilityCalls = [];
  const context = {
    document,
    setVatFieldVisibility(isVisible) {
      visibilityCalls.push(isVisible);
    },
    $(target) {
      assert.equal(target, document);
      return {
        on(eventName, handler) {
          assert.equal(eventName, 'updated_checkout');
          updatedCheckoutHandler = handler;
        }
      };
    }
  };

  vm.runInNewContext(vatCheckoutUpdatedHandler, context);

  return {
    visibilityCalls,
    runUpdatedCheckout() {
      assert.equal(typeof updatedCheckoutHandler, 'function');
      updatedCheckoutHandler();
    }
  };
}

test('updated_checkout recalculates VAT visibility from the replacement checkout fields', () => {
  const harness = createVatCheckoutUpdatedHarness({
    vatCountries: 'US,CA,GB',
    billingCountry: 'CA'
  });

  harness.runUpdatedCheckout();

  assert.deepEqual(harness.visibilityCalls, [true]);
});

test('updated_checkout hides VAT fields when the billing country is unsupported', () => {
  const harness = createVatCheckoutUpdatedHarness({
    vatCountries: 'US,CA,GB',
    billingCountry: 'DE'
  });

  harness.runUpdatedCheckout();

  assert.deepEqual(harness.visibilityCalls, [false]);
});

test('updated_checkout hides VAT fields when the billing country is empty', () => {
  const harness = createVatCheckoutUpdatedHarness({
    vatCountries: 'US,CA,GB',
    billingCountry: ''
  });

  harness.runUpdatedCheckout();

  assert.deepEqual(harness.visibilityCalls, [false]);
});

test('updated_checkout does not change VAT visibility when the supported-country field is absent', () => {
  const harness = createVatCheckoutUpdatedHarness({
    billingCountry: 'CA',
    hasVatField: false
  });

  harness.runUpdatedCheckout();

  assert.deepEqual(harness.visibilityCalls, []);
});
