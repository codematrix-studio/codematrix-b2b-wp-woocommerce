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

function extractVatLifecycle() {
  const startMarker = 'let b2bkingVatValidationGeneration = 0;';
  const endMarker = '// VALIDATE VAT AT CHECKOUT REGISTRATION';
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'VAT validation generation must exist');
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, 'VAT lifecycle helpers must end before the click handler');
  return source.slice(start, end);
}

function createField(value) {
  return {
    value,
    isConnected: true
  };
}

function createHarness() {
  const context = {};
  vm.runInNewContext(extractVatLifecycle(), context);
  return {
    context,
    begin(vat, country, vatField, countryField) {
      return context.b2bking_begin_vat_validation(vat, country, vatField, countryField);
    },
    isCurrent(snapshot) {
      return context.b2bking_is_current_vat_validation(snapshot);
    },
    invalidate() {
      context.b2bking_invalidate_vat_validation();
    }
  };
}

test('a VAT validation snapshot is current while its VAT and country fields match', () => {
  const harness = createHarness();
  const vatField = createField('DE123456789');
  const countryField = createField('DE');
  const snapshot = harness.begin('DE123456789', 'DE', vatField, countryField);

  assert.equal(harness.isCurrent(snapshot), true);
});

test('a changed VAT number invalidates the previous validation response', () => {
  const harness = createHarness();
  const vatField = createField('DE123456789');
  const countryField = createField('DE');
  const snapshot = harness.begin(vatField.value, countryField.value, vatField, countryField);

  vatField.value = 'FR123456789';
  assert.equal(harness.isCurrent(snapshot), false);
});

test('a changed billing country invalidates the previous validation response', () => {
  const harness = createHarness();
  const vatField = createField('DE123456789');
  const countryField = createField('DE');
  const snapshot = harness.begin(vatField.value, countryField.value, vatField, countryField);

  countryField.value = 'FR';
  assert.equal(harness.isCurrent(snapshot), false);
});

test('detached VAT or country fields invalidate the previous response', () => {
  const harness = createHarness();
  const vatField = createField('DE123456789');
  const countryField = createField('DE');
  const snapshot = harness.begin(vatField.value, countryField.value, vatField, countryField);

  vatField.isConnected = false;
  assert.equal(harness.isCurrent(snapshot), false);

  const secondSnapshot = harness.begin(vatField.value, countryField.value, vatField, countryField);
  vatField.isConnected = true;
  countryField.isConnected = false;
  assert.equal(harness.isCurrent(secondSnapshot), false);
});

test('a newer validation or explicit invalidation suppresses an older response', () => {
  const harness = createHarness();
  const vatField = createField('DE123456789');
  const countryField = createField('DE');
  const oldSnapshot = harness.begin(vatField.value, countryField.value, vatField, countryField);

  const newSnapshot = harness.begin(vatField.value, countryField.value, vatField, countryField);
  assert.equal(harness.isCurrent(oldSnapshot), false);
  assert.equal(harness.isCurrent(newSnapshot), true);

  harness.invalidate();
  assert.equal(harness.isCurrent(newSnapshot), false);
});

test('the click response and error callbacks verify the snapshot before changing VAT state', () => {
  const clickHandlerStart = source.indexOf("if (!event.target.closest('#b2bking_checkout_registration_validate_vat_button')) return;");
  const resetStart = source.indexOf('function resetVatValidation(clearVatField) {');
  assert.notEqual(clickHandlerStart, -1);
  assert.notEqual(resetStart, -1);

  const clickBlock = source.slice(clickHandlerStart, resetStart);
  assert.ok(clickBlock.includes('const vatValidationSnapshot = b2bking_begin_vat_validation('));
  assert.ok(clickBlock.includes('if (!b2bking_is_current_vat_validation(vatValidationSnapshot))'));
  assert.ok(clickBlock.includes('b2bking_display_settings.validatevat'));

  const resetBlock = source.slice(resetStart, source.indexOf('// Only re-run validation when the country value actually changes.', resetStart));
  assert.ok(resetBlock.includes('b2bking_invalidate_vat_validation()'));
});
