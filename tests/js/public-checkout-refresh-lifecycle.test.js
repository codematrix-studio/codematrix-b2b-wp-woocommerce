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

function extractCheckoutRefreshLifecycle() {
  const startMarker = 'let b2bkingBillingCountryCheckoutTimer = null;';
  const endMarker = '// WooCommerce emits updated_checkout through its jQuery event system.';
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Checkout refresh timers must exist');
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, 'Checkout refresh handlers must end before the updated_checkout hook');
  return source.slice(start, end);
}

function createField(value, checked = false) {
  return {
    value,
    checked,
    isConnected: true,
    matches(selector) {
      if (selector === '#billing_country') {
        return this.kind === 'country';
      }
      if (selector === 'input[name="payment_method"]') {
        return this.kind === 'payment';
      }
      return false;
    }
  };
}

function createHarness(paymentRefreshEnabled = 1) {
  const timers = new Map();
  const clearedTimers = [];
  const registeredHandlers = {};
  const triggeredEvents = [];
  let nextTimerId = 1;
  let billingCountry = null;
  let selectedPaymentMethod = null;

  const body = {
    addEventListener(type, handler) {
      if (!registeredHandlers[type]) {
        registeredHandlers[type] = [];
      }
      registeredHandlers[type].push(handler);
    }
  };
  const document = {
    body,
    querySelector(selector) {
      if (selector === '#billing_country') {
        return billingCountry;
      }
      if (selector === 'input[name="payment_method"]:checked') {
        return selectedPaymentMethod;
      }
      return null;
    }
  };
  const chain = {
    trigger(eventName) {
      triggeredEvents.push(eventName);
      return this;
    }
  };

  const context = {
    window: {
      setTimeout(callback, delay) {
        const id = nextTimerId++;
        timers.set(id, {callback, delay});
        return id;
      },
      clearTimeout(id) {
        clearedTimers.push(id);
        timers.delete(id);
      }
    },
    document,
    b2bking_display_settings: {
      enable_payment_method_change_refresh: paymentRefreshEnabled
    },
    $() {
      return chain;
    },
    jQuery() {
      return chain;
    }
  };

  vm.runInNewContext(extractCheckoutRefreshLifecycle(), context);

  return {
    context,
    document,
    body,
    timers,
    clearedTimers,
    triggeredEvents,
    registeredHandlers,
    dispatchChange(event) {
      (registeredHandlers.change || []).forEach(handler => handler(event));
    },
    setBillingCountry(field) {
      billingCountry = field;
    },
    setSelectedPaymentMethod(field) {
      selectedPaymentMethod = field;
    },
    runTimer(id) {
      const timer = timers.get(id);
      assert.ok(timer, 'Timer ' + id + ' must still be pending');
      timers.delete(id);
      timer.callback();
    }
  };
}

test('rapid billing-country changes replace the prior checkout refresh timer', () => {
  const harness = createHarness();
  const field = Object.assign(createField('US'), {kind: 'country'});
  harness.setBillingCountry(field);

  harness.dispatchChange({target: field});
  const first = Array.from(harness.timers.entries()).find(([, timer]) => timer.delay === 1750);
  assert.ok(first);

  field.value = 'GB';
  harness.dispatchChange({target: field});
  const latest = Array.from(harness.timers.entries()).find(([, timer]) => timer.delay === 1750);

  assert.ok(latest);
  assert.notEqual(latest[0], first[0]);
  assert.equal(harness.clearedTimers.includes(first[0]), true);
  assert.equal(harness.timers.has(first[0]), false);

  harness.runTimer(latest[0]);
  assert.deepEqual(harness.triggeredEvents, ['update_checkout']);
});

test('billing-country refresh is ignored when the value changes before its timer fires', () => {
  const harness = createHarness();
  const field = Object.assign(createField('US'), {kind: 'country'});
  harness.setBillingCountry(field);

  harness.dispatchChange({target: field});
  const timer = Array.from(harness.timers.entries()).find(([, item]) => item.delay === 1750);
  assert.ok(timer);

  field.value = 'CA';
  harness.runTimer(timer[0]);

  assert.deepEqual(harness.triggeredEvents, []);
});

test('billing-country refresh is ignored when WooCommerce replaces the country field', () => {
  const harness = createHarness();
  const oldField = Object.assign(createField('US'), {kind: 'country'});
  const replacementField = Object.assign(createField('US'), {kind: 'country'});
  harness.setBillingCountry(oldField);

  harness.dispatchChange({target: oldField});
  const timer = Array.from(harness.timers.entries()).find(([, item]) => item.delay === 1750);
  assert.ok(timer);

  oldField.isConnected = false;
  harness.setBillingCountry(replacementField);
  harness.runTimer(timer[0]);

  assert.deepEqual(harness.triggeredEvents, []);
});

test('rapid payment-method changes replace the prior checkout refresh timer', () => {
  const harness = createHarness();
  const first = Object.assign(createField('card', true), {kind: 'payment'});
  const second = Object.assign(createField('bank', true), {kind: 'payment'});
  harness.setSelectedPaymentMethod(first);

  harness.dispatchChange({target: first});
  const firstTimer = Array.from(harness.timers.entries()).find(([, timer]) => timer.delay === 250);
  assert.ok(firstTimer);

  first.checked = false;
  second.checked = true;
  harness.setSelectedPaymentMethod(second);
  harness.dispatchChange({target: second});
  const secondTimer = Array.from(harness.timers.entries()).find(([, timer]) => timer.delay === 250);

  assert.ok(secondTimer);
  assert.notEqual(secondTimer[0], firstTimer[0]);
  assert.equal(harness.clearedTimers.includes(firstTimer[0]), true);

  harness.runTimer(secondTimer[0]);
  assert.deepEqual(harness.triggeredEvents, ['update_checkout']);
});

test('payment-method refresh is ignored after its radio is replaced or deselected', () => {
  const harness = createHarness();
  const oldField = Object.assign(createField('card', true), {kind: 'payment'});
  const replacementField = Object.assign(createField('card', true), {kind: 'payment'});
  harness.setSelectedPaymentMethod(oldField);

  harness.dispatchChange({target: oldField});
  const timer = Array.from(harness.timers.entries()).find(([, item]) => item.delay === 250);
  assert.ok(timer);

  oldField.isConnected = false;
  oldField.checked = false;
  harness.setSelectedPaymentMethod(replacementField);
  harness.runTimer(timer[0]);

  assert.deepEqual(harness.triggeredEvents, []);
});

test('payment-method checkout refresh remains disabled when the plugin setting is off', () => {
  const harness = createHarness(0);
  const field = Object.assign(createField('card', true), {kind: 'payment'});
  harness.setSelectedPaymentMethod(field);

  harness.dispatchChange({target: field});

  assert.equal(harness.timers.size, 0);
  assert.deepEqual(harness.triggeredEvents, []);
});
