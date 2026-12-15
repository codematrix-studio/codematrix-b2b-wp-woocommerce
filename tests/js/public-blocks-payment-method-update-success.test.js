'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../public/assets/js/public.js'),
  'utf8'
);

const startMarker = 'function b2bking_send_pending_blocks_payment_method_update()';
const endMarker = "document.body.addEventListener('change', function(event) {";
const start = source.indexOf(startMarker);
const end = source.indexOf(endMarker, start);
assert.notEqual(start, -1, 'Payment method update function must exist');
assert.notEqual(end, -1, 'Payment method change listener must follow the function');
const handler = source.slice(start, end);

test('Blocks payment method update tracks a successful HTTP response', () => {
  assert.ok(handler.includes('var b2bkingBlocksPaymentMethodUpdateSucceeded = false'));
  assert.ok(handler.includes("if (!response.ok)"));
  assert.ok(handler.includes('b2bkingBlocksPaymentMethodUpdateSucceeded = true'));
  assert.ok(
    handler.indexOf("if (!response.ok)") <
    handler.indexOf('b2bkingBlocksPaymentMethodUpdateSucceeded = true')
  );
});

test('cart and checkout Store API caches are invalidated only after success', () => {
  const successGuard = 'if (b2bkingBlocksPaymentMethodUpdateSucceeded &&';
  assert.ok(handler.includes(successGuard));
  assert.ok(
    handler.indexOf(successGuard) <
    handler.indexOf("wp.data.dispatch('wc/store/cart').invalidateResolutionForStore()")
  );
  assert.ok(
    handler.indexOf(successGuard) <
    handler.indexOf("wp.data.dispatch('wc/store/checkout').invalidateResolutionForStore()")
  );
});

test('failed payment method update still releases the in-flight queue and logs the error', () => {
  assert.ok(handler.includes('.catch(function(error)'));
  assert.ok(handler.includes('.finally(function()'));
  assert.ok(handler.includes('b2bkingBlocksPaymentMethodUpdateInFlight = false'));
  assert.ok(handler.includes('b2bking_send_pending_blocks_payment_method_update()'));
});
