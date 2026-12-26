'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../public/assets/js/public.js'),
  'utf8'
);

function extractBlock(startMarker, endMarker, description) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, description + ' start must exist');
  const end = source.indexOf(endMarker, start);
  assert.notEqual(end, -1, description + ' end must exist');
  return source.slice(start, end);
}

test('cream multiselect calculations and state updates use native DOM APIs', () => {
  const helpers = extractBlock(
    'function get_cream_active_items_nr(bulkOrderScope){',
    'function get_cream_cart_icon_count',
    'Cream multiselect helper block'
  );

  assert.ok(helpers.includes("scope.querySelectorAll('.b2bking_cream_select_checkbox')"));
  assert.ok(helpers.includes('checkbox.checked'));
  assert.ok(helpers.includes('quantityField.value'));
  assert.ok(helpers.includes("subtotalElement.getAttribute('data-value')"));
  assert.ok(helpers.includes("row.classList.add('b2bking_multiselected_row')"));
  assert.ok(helpers.includes("row.classList.remove('b2bking_multiselected_row')"));
  assert.ok(helpers.includes("scope.querySelector('.b2bking_cream_add_selected')"));
  assert.ok(helpers.includes("bottomTotal.classList.toggle('inactive', !(total > 0))"));
  assert.equal(helpers.includes('$('), false);
  assert.equal(helpers.includes('jQuery('), false);
});

test('cream floating-button visibility uses native DOM and scroll position', () => {
  const handler = extractBlock(
    'function checkButtonVisibility(bulkOrderScope){',
    'const checkAllCreamButtonVisibility',
    'Cream floating-button visibility handler'
  );

  assert.ok(handler.includes("scope.querySelector('#b2bking_cream_add_selected')"));
  assert.ok(handler.includes("scope.querySelector('.b2bking_bulkorder_form_container_bottom')"));
  assert.ok(handler.includes("button.classList.contains('active')"));
  assert.ok(handler.includes("button.classList.add('floating')"));
  assert.ok(handler.includes("button.classList.remove('floating')"));
  assert.ok(handler.includes('window.pageYOffset'));
  assert.equal(handler.includes('jQuery('), false);
  assert.equal(handler.includes('$('), false);
});
