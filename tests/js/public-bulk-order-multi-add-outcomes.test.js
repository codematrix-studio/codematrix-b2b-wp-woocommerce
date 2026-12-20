'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../public/assets/js/public.js'),
  'utf8'
);

function section(startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Expected section start: ' + startMarker);
  const end = source.indexOf(endMarker, start);
  assert.notEqual(end, -1, 'Expected section end: ' + endMarker);
  return source.slice(start, end);
}

const multiAddHandler = section('// add to cart button MULTIPLE addition', 'function orderformaddmultiple');
const stockResponseHandler = section("action: 'b2bking_get_stock_quantity_addable_multiple'", 'function orderformaddmultiple');
const cartHandler = section('function orderformaddmultiple(additions, addSelectedButton)', '// add to cart button');

test('Empty Cream multi-add selection releases the automatic pagination waiter asynchronously', () => {
  assert.match(multiAddHandler, /if \(multiple_add\.length === 0\)/);
  assert.match(multiAddHandler, /window\.setTimeout\(function\(\)[\s\S]*?trigger\('b2bking_multiadded_item_cart', \[\{sourceButton: eventButton\}\]\)[\s\S]*?\}, 0\)/);
});

test('Cream multi-add rejects a missing or non-object stock quantity map', () => {
  assert.match(stockResponseHandler, /const quantities_addable = response && response\.data/);
  assert.match(stockResponseHandler, /!quantities_addable \|\| typeof quantities_addable !== 'object'/);
});

test('Cream multi-add rejects array-shaped stock quantity responses', () => {
  assert.match(stockResponseHandler, /Array\.isArray\(quantities_addable\)/);
});

test('Cream multi-add rejects stock responses that omit a requested product', () => {
  assert.match(stockResponseHandler, /Object\.prototype\.hasOwnProperty\.call\(quantities_addable, productID\)/);
});

test('Cream multi-add converts and validates each returned stock quantity', () => {
  assert.match(stockResponseHandler, /const qtyaddable = Number\(quantities_addable\[productID\]\)/);
  assert.match(stockResponseHandler, /!Number\.isFinite\(qtyaddable\)/);
});

test('Cream multi-add only submits product additions that passed stock eligibility checks', () => {
  assert.match(stockResponseHandler, /if \(addition\)\s*\{\s*additions\.push\(addition\)/);
});

test('Cream multi-add skips an empty cart request and restores the add-selected control', () => {
  const emptyResult = stockResponseHandler.slice(stockResponseHandler.indexOf('if (additions.length === 0)'));
  assert.match(emptyResult, /delete eventButton\.dataset\.requestPending/);
  assert.match(emptyResult, /selectedCartIcon\.classList\.remove\('b2bking_invisible_img'\)/);
  assert.match(emptyResult, /selectedLoaderIcon\.classList\.add\('b2bking_invisible_img'\)/);
  assert.match(emptyResult, /trigger\('b2bking_multiadded_item_cart', \[\{sourceButton: eventButton\}\]\)/);
  assert.ok(emptyResult.indexOf('return;') < emptyResult.indexOf('orderformaddmultiple(additions, eventButton)'));
});

test('Cream cart completion clears the exact clicked button pending marker on success and failure', () => {
  assert.match(stockResponseHandler, /orderformaddmultiple\(additions, eventButton\)/);
  assert.match(cartHandler, /function orderformaddmultiple\(additions, addSelectedButton\)/);
  assert.equal((cartHandler.match(/addSelectedButton && addSelectedButton\.isConnected/g) || []).length, 2);
  assert.equal((cartHandler.match(/delete addSelectedButton\.dataset\.requestPending/g) || []).length, 2);
});


test('Invalid multi-add input releases the pagination waiter without advancing', () => {
  const blocked = multiAddHandler.slice(multiAddHandler.indexOf('if (stop_general)'));
  assert.match(blocked, /window\.setTimeout\(function\(\)[\s\S]*?trigger\('b2bking_multiadded_item_cart', \[\{failed: true, sourceButton: eventButton\}\]\)/);
});

test('Stock lookup failure releases the pagination waiter with a failure outcome', () => {
  assert.match(stockResponseHandler, /bulk-order stock lookup failed[\s\S]*?trigger\('b2bking_multiadded_item_cart', \[\{failed: true, sourceButton: eventButton\}\]\)/);
});

test('Cart submission failure releases the pagination waiter with a failure outcome', () => {
  assert.match(cartHandler, /adding multiple products failed[\s\S]*?trigger\('b2bking_multiadded_item_cart', \[\{failed: true, sourceButton: addSelectedButton\}\]\)/);
});

test('Automatic pagination does not advance after a failed or blocked multi-add', () => {
  const code = section("const bulkOrderContainer = paginationButton.closest('.b2bking_bulkorder_container_final');", 'function executePaginationLogic');
  assert.match(code, /function\(event, outcome\)/);
  assert.match(code, /outcome\.sourceButton !== addSelectedButton/);
  assert.match(code, /if \(outcome\.failed\) return/);
  assert.match(code, /on\('b2bking_multiadded_item_cart\.creamPagination'/);
});
