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

function extractFormatterSource() {
  const startMarker = 'const b2bking_accountingsubtotals_timers = {};';
  const endMarker = '// Read VAT toggle preference, sent with AJAX search calls';
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Accounting subtotal formatter must exist');
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, 'Formatter block must end before VAT preference helper');
  return source.slice(start, end);
}

function createTarget() {
  return {isConnected: true};
}

function createHarness() {
  const timers = new Map();
  const clearedTimers = [];
  const requests = [];
  let nextTimerId = 1;

  const context = {
    b2bking_display_settings: {
      ajaxurl: '/wp-admin/admin-ajax.php',
      security: 'test-nonce'
    },
    URLSearchParams,
    window: {
      console: {warn() {}}
    },
    setTimeout(callback, delay) {
      const id = nextTimerId++;
      timers.set(id, {callback, delay});
      return id;
    },
    clearTimeout(id) {
      clearedTimers.push(id);
      timers.delete(id);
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

  vm.runInNewContext(extractFormatterSource(), context);

  return {
    context,
    timers,
    clearedTimers,
    requests,
    format(price, callback, areaId, element) {
      context.b2bking_format_price_via_ajax(price, callback, areaId, element);
    },
    runTimer(id) {
      const timer = timers.get(id);
      assert.ok(timer, 'Timer ' + id + ' must still be scheduled');
      timers.delete(id);
      timer.callback();
    },
    resolveRequest(index, value) {
      requests[index].resolve({
        ok: true,
        text() {
          return Promise.resolve(value);
        }
      });
    }
  };
}

async function flushPromises() {
  await new Promise(resolve => setImmediate(resolve));
  await new Promise(resolve => setImmediate(resolve));
}

test('same product subtotal in two forms gets independent timers and responses', async () => {
  const harness = createHarness();
  const firstSubtotal = createTarget();
  const secondSubtotal = createTarget();
  const rendered = [];

  harness.format(10, value => rendered.push(['first', value]), 'line_subtotal_42', firstSubtotal);
  harness.format(20, value => rendered.push(['second', value]), 'line_subtotal_42', secondSubtotal);

  assert.equal(harness.timers.size, 2, 'Each actual subtotal element owns a separate debounce timer');

  const timerIds = Array.from(harness.timers.keys());
  harness.runTimer(timerIds[0]);
  harness.runTimer(timerIds[1]);
  assert.equal(harness.requests.length, 2);

  harness.resolveRequest(0, '10.00');
  harness.resolveRequest(1, '20.00');
  await flushPromises();

  assert.deepEqual(rendered, [
    ['first', '10.00'],
    ['second', '20.00']
  ]);
});

test('recalculating the same subtotal element replaces only its own pending timer', () => {
  const harness = createHarness();
  const subtotal = createTarget();
  const first = () => {};
  const second = () => {};

  harness.format(10, first, 'line_subtotal_42', subtotal);
  const firstTimer = Array.from(harness.timers.keys())[0];

  harness.format(12, second, 'line_subtotal_42', subtotal);
  const secondTimer = Array.from(harness.timers.keys())[0];

  assert.notEqual(secondTimer, firstTimer);
  assert.equal(harness.clearedTimers.includes(firstTimer), true);
  assert.equal(harness.timers.size, 1);
  assert.equal(harness.timers.has(secondTimer), true);
});

test('a response from a detached subtotal element cannot update its old row', async () => {
  const harness = createHarness();
  const subtotal = createTarget();
  const rendered = [];

  harness.format(10, value => rendered.push(value), 'line_subtotal_42', subtotal);
  const timerId = Array.from(harness.timers.keys())[0];
  harness.runTimer(timerId);
  assert.equal(harness.requests.length, 1);

  subtotal.isConnected = false;
  harness.resolveRequest(0, 'stale-row-price');
  await flushPromises();

  assert.deepEqual(rendered, []);
});

test('a newer request on the same scoped subtotal suppresses an older response already in flight', async () => {
  const harness = createHarness();
  const subtotal = createTarget();
  const rendered = [];

  harness.format(10, value => rendered.push(value), 'line_subtotal_42', subtotal);
  const firstTimer = Array.from(harness.timers.keys())[0];
  harness.runTimer(firstTimer);

  harness.format(20, value => rendered.push(value), 'line_subtotal_42', subtotal);
  const secondTimer = Array.from(harness.timers.keys())[0];
  harness.runTimer(secondTimer);

  assert.equal(harness.requests.length, 2);

  harness.resolveRequest(0, 'old-price');
  harness.resolveRequest(1, 'new-price');
  await flushPromises();

  assert.deepEqual(rendered, ['new-price']);
});

test('legacy areas without a DOM scope retain their existing area-level debouncing', () => {
  const harness = createHarness();

  harness.format(10, () => {}, 'bottom_total');
  const firstTimer = Array.from(harness.timers.keys())[0];

  harness.format(20, () => {}, 'bottom_total');
  const latestTimer = Array.from(harness.timers.keys())[0];

  assert.notEqual(latestTimer, firstTimer);
  assert.equal(harness.clearedTimers.includes(firstTimer), true);
  assert.equal(harness.timers.size, 1);
});
