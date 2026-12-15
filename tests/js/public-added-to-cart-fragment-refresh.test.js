'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../public/assets/js/public.js'),
  'utf8'
);

function extractSection(startMarker, endMarker, description) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, description + ' start marker must exist');
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, description + ' end marker must exist');
  return source.slice(start, end);
}

function assertCustomAddFlowKeepsWooCommerceEvents(block, description) {
  assert.match(
    block,
    /\$\(\s*document\.body\s*\)\.trigger\(\s*'wc_fragment_refresh'\s*\)/,
    description + ' must refresh cart fragments directly'
  );
  assert.match(
    block,
    /if\s*\(parseInt\(b2bking_display_settings\.added_cart_event\)\s*===\s*1\)\s*\{\s*jQuery\(document\.body\)\.trigger\('added_to_cart'\);\s*\}/,
    description + ' must preserve the optional WooCommerce added_to_cart compatibility event'
  );
}

test('cream bulk add refreshes fragments and preserves the optional WooCommerce event', () => {
  const block = extractSection(
    "$( document.body ).trigger( 'b2bking_added_item_cart' );",
    '// deselect checkboxes',
    'Cream bulk add'
  );

  assertCustomAddFlowKeepsWooCommerceEvents(block, 'Cream bulk add');
});

test('order-form add refreshes fragments and preserves the optional WooCommerce event', () => {
  const block = extractSection(
    'let subtotal = response;',
    '// update product qty icon',
    'Order-form add'
  );

  assertCustomAddFlowKeepsWooCommerceEvents(block, 'Order-form add');
});

test('public script does not register a second added_to_cart fragment retry listener', () => {
  assert.doesNotMatch(
    source,
    /jQuery\(\s*document\.body\s*\)\.on\(\s*['"]added_to_cart['"]/,
    'WooCommerce owns added_to_cart handling; the plugin must not schedule duplicate fragment refreshes'
  );
});
