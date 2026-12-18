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

function extractOfferAddHandler() {
  const startMarker = "const offerButton = event.target.closest('.b2bking_offer_add');";
  const endMarker = '// offer download';
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Offer add handler must exist');
  const end = source.indexOf(endMarker, start);
  assert.notEqual(end, -1, 'Offer add handler boundary must exist');
  return source.slice(start, end);
}

function extractRequiredSelectionBlock() {
  const startMarker = "const offerContainer = offerButton.closest('.b2bking_myaccount_individual_offer_container');";
  const endMarker = '// If there are unselected dropdowns, stop the process';
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Native offer required-select lookup must exist');
  const end = source.indexOf(endMarker, start);
  assert.notEqual(end, -1, 'Offer required-select validation boundary must exist');
  return source.slice(start, end);
}

function validateRequiredSelections(selects, containerExists = true) {
  const block = extractRequiredSelectionBlock();
  const script = [
    '(function(){',
    'const offerButton = { closest: () => containerExists ? { querySelectorAll: () => selects } : null };',
    block,
    'return {offerSelects, hasUnselectedDropdowns};',
    '})()'
  ].join('\n');

  return vm.runInNewContext(script, { selects, containerExists });
}

function extractProductAttributeCollection() {
  const startMarker = 'const productAttributes = {};';
  const endMarker = '// Preserve the original button markup for a retry after a failed request.';
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Offer product attribute collection must exist');
  const end = source.indexOf(endMarker, start);
  assert.notEqual(end, -1, 'Offer product attribute collection boundary must exist');
  return source.slice(start, end);
}

function collectProductAttributes(selects) {
  const block = extractProductAttributeCollection();
  const script = [
    '(function(){',
    'const offerSelects = selects;',
    block,
    'return productAttributes;',
    '})()'
  ].join('\n');

  return vm.runInNewContext(script, { selects });
}

test('offer add handler uses native DOM without jQuery', () => {
  const handler = extractOfferAddHandler();

  assert.ok(handler.includes("offerButton.closest('.b2bking_myaccount_individual_offer_container')"));
  assert.ok(handler.includes("offerContainer.querySelectorAll('.b2bking_offer_select')"));
  assert.ok(handler.includes('const selectedValue = select.value;'));
  assert.ok(handler.includes('const attributeId = select.id;'));
  assert.ok(handler.includes('const offerButtonIcon = offerButton.querySelector('));
  assert.equal(handler.includes('$('), false);
  assert.equal(handler.includes('jQuery('), false);
});

test('empty required offer dropdowns trigger native browser validation and block submission', () => {
  const emptySelect = {
    value: '',
    validityChecks: 0,
    reportValidity() {
      this.validityChecks += 1;
    }
  };
  const selectedSelect = {
    value: 'blue',
    validityChecks: 0,
    reportValidity() {
      this.validityChecks += 1;
    }
  };

  const result = validateRequiredSelections([emptySelect, selectedSelect]);

  assert.equal(result.hasUnselectedDropdowns, true);
  assert.equal(emptySelect.validityChecks, 1);
  assert.equal(selectedSelect.validityChecks, 0);
});

test('fully selected offer dropdowns do not trigger browser validation', () => {
  const selects = [
    { value: 'red', reportValidity() { throw new Error('Unexpected validity report'); } },
    { value: 'large', reportValidity() { throw new Error('Unexpected validity report'); } }
  ];

  const result = validateRequiredSelections(selects);

  assert.equal(result.hasUnselectedDropdowns, false);
  assert.equal(result.offerSelects.length, 2);
});

test('offer add handler safely handles a missing offer container', () => {
  const result = validateRequiredSelections([], false);

  assert.equal(result.hasUnselectedDropdowns, false);
  assert.equal(result.offerSelects.length, 0);
});

test('offer attributes are grouped by product ID and keep their original attribute names', () => {
  const result = collectProductAttributes([
    { id: 'pa_color_2906', value: 'blue' },
    { id: 'pa_size_2906', value: 'large' },
    { id: 'pa_material_3001', value: 'steel' },
    { id: 'pa_finish_3001', value: '' },
    { id: '', value: 'ignored' }
  ]);

  assert.deepEqual(JSON.parse(JSON.stringify(result)), {
    2906: {
      pa_color: 'blue',
      pa_size: 'large'
    },
    3001: {
      pa_material: 'steel'
    }
  });
});
