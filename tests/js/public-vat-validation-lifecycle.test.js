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

function extractVatClickHandler() {
  const startMarker = '// VALIDATE VAT AT CHECKOUT REGISTRATION';
  const endMarker = 'function createCookie(name, value, days) {';
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'VAT click handler must exist');
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, 'VAT click handler must end before cookie helpers');
  return source.slice(start, end);
}

function extractResetVatFunction() {
  const startMarker = 'function resetVatValidation(clearVatField) {';
  const endMarker = '// Only re-run validation when the country value actually changes.';
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'VAT reset function must exist');
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, 'VAT reset function must end before country-change handling');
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
  const clickHandlerStart = source.indexOf("const validateButton = event.target.closest('#b2bking_checkout_registration_validate_vat_button');");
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


function createResetHarness({includeButton = true, includeVatField = true} = {}) {
  const calls = [];
  const body = {};
  const elements = {};
  if (includeButton) {
    elements.b2bking_checkout_registration_validate_vat_button = {
      textContent: 'Validating…',
      disabled: true
    };
  }
  if (includeVatField) {
    elements.b2bking_vat_number_registration_field = {
      value: 'DE123456789',
      readOnly: true
    };
  }
  const document = {
    body,
    getElementById(id) {
      return elements[id] || null;
    }
  };
  const context = {
    document,
    b2bking_display_settings: {validatevat: 'Validate VAT'},
    b2bking_invalidate_vat_validation() {
      calls.push('invalidate');
    },
    eraseCookie(name) {
      calls.push('erase:' + name);
    },
    $(target) {
      assert.equal(target, body);
      return {
        trigger(eventName) {
          calls.push('trigger:' + eventName);
        }
      };
    }
  };

  vm.runInNewContext(extractResetVatFunction(), context);

  return {
    calls,
    elements,
    reset(clearVatField) {
      context.resetVatValidation(clearVatField);
    }
  };
}

test('VAT reset restores the button and clears the VAT number when requested', () => {
  const harness = createResetHarness();

  harness.reset(true);

  assert.equal(harness.elements.b2bking_checkout_registration_validate_vat_button.textContent, 'Validate VAT');
  assert.equal(harness.elements.b2bking_checkout_registration_validate_vat_button.disabled, false);
  assert.equal(harness.elements.b2bking_vat_number_registration_field.readOnly, false);
  assert.equal(harness.elements.b2bking_vat_number_registration_field.value, '');
  assert.deepEqual(harness.calls, [
    'invalidate',
    'erase:b2bking_validated_vat_status',
    'erase:b2bking_validated_vat_number',
    'trigger:update_checkout'
  ]);
});

test('VAT reset keeps the entered number when field clearing is not requested', () => {
  const harness = createResetHarness();

  harness.reset(false);

  assert.equal(harness.elements.b2bking_vat_number_registration_field.readOnly, false);
  assert.equal(harness.elements.b2bking_vat_number_registration_field.value, 'DE123456789');
});

test('VAT reset safely handles checkout fragments without the VAT fields', () => {
  const harness = createResetHarness({includeButton: false, includeVatField: false});

  assert.doesNotThrow(() => harness.reset(true));
  assert.deepEqual(harness.calls, [
    'invalidate',
    'erase:b2bking_validated_vat_status',
    'erase:b2bking_validated_vat_number',
    'trigger:update_checkout'
  ]);
});


function createVatClickHarness(options = {}) {
  const calls = [];
  const requests = [];
  const warnings = [];
  const handlers = {};
  const button = {textContent: 'Validate VAT', disabled: false};
  const registrationVatField = createField(options.registrationVatValue || '');
  registrationVatField.readOnly = false;
  const blocksVatField = createField(options.blocksVatValue || '');
  const containerVatField = createField(options.containerVatValue || '');
  const vatNumberFieldIdField = {value: options.vatNumberFieldId || '42'};
  const billingCountryField = createField(options.billingCountry === undefined ? 'DE' : options.billingCountry);
  const shippingCountryField = createField(options.shippingCountry || 'GB');
  const fields = {
    b2bking_checkout_registration_validate_vat_button: button,
    b2bking_vat_number_registration_field_number: vatNumberFieldIdField,
    b2bking_vat_number_registration_field: options.includeRegistrationVatField === false ? null : registrationVatField,
    billing_country: options.includeBillingCountry === false ? null : billingCountryField,
    'shipping-country': shippingCountryField
  };
  if (options.includeBlocksVatField !== false) {
    fields['shipping-b2bking-b2bking_custom_field_' + vatNumberFieldIdField.value] = blocksVatField;
  }
  const body = {
    addEventListener(type, handler) {
      handlers[type] = handler;
    }
  };
  const document = {
    body,
    getElementById(id) {
      return fields[id] || null;
    },
    querySelector(selector) {
      if (selector === '.b2bking_vat_field_container input[type="text"]') {
        return options.includeContainerVatField ? containerVatField : null;
      }
      if (selector === '.wc-block-components-address-form-wrapper') {
        return options.hasBlocksAddressForm ? {} : null;
      }
      return null;
    }
  };
  let snapshotIsCurrent = true;
  const snapshots = [];
  const consoleApi = {warn(...args) { warnings.push(args); }};
  const context = {
    document,
    URLSearchParams,
    window: {console: consoleApi, location: {reload() { calls.push('reload'); }}},
    console: consoleApi,
    b2bking_display_settings: {
      ajaxurl: '/wp-admin/admin-ajax.php',
      security: 'test-nonce',
      validating: 'Validating…',
      validatevat: 'Validate VAT',
      vatvalid: 'VAT is valid',
      vatinvalid: 'VAT is invalid',
      vatinvalidcountry: 'VAT country is invalid'
    },
    b2bking_begin_vat_validation(vat, country, vatField, countryField) {
      const snapshot = {vat, country, vatField, countryField};
      snapshots.push(snapshot);
      return snapshot;
    },
    b2bking_is_current_vat_validation() { return snapshotIsCurrent; },
    createCookie(name, value) { calls.push('cookie:' + name + '=' + value); },
    eraseCookie(name) { calls.push('erase:' + name); },
    fetch(url, requestOptions) {
      return new Promise((resolve, reject) => requests.push({url, options: requestOptions, resolve, reject}));
    },
    $(target) {
      assert.equal(target, body);
      return {trigger(eventName) { calls.push('trigger:' + eventName); }};
    },
    wp: {data: {dispatch(storeName) {
      return {invalidateResolutionForStore() { calls.push('invalidate:' + storeName); }};
    }}}
  };
  vm.runInNewContext(extractVatClickHandler(), context);

  return {
    button, registrationVatField, blocksVatField, containerVatField,
    requests, calls, warnings, snapshots,
    dispatchClick(insideButton = true) {
      const target = {closest(selector) {
        assert.equal(selector, '#b2bking_checkout_registration_validate_vat_button');
        return insideButton ? button : null;
      }};
      handlers.click({target});
    },
    setSnapshotCurrent(value) { snapshotIsCurrent = value; }
  };
}

async function flushVatClickPromises() {
  await new Promise(resolve => setImmediate(resolve));
  await new Promise(resolve => setImmediate(resolve));
}

test('VAT validation handler ignores clicks outside the validate button', () => {
  const harness = createVatClickHarness();
  harness.dispatchClick(false);
  assert.equal(harness.requests.length, 0);
  assert.equal(harness.button.textContent, 'Validate VAT');
});

test('VAT validation prefers the configured Blocks field and posts the selected country', () => {
  const harness = createVatClickHarness({
    blocksVatValue: '  BLOCKS-123  ',
    registrationVatValue: 'REGISTERED-456'
  });
  harness.dispatchClick();

  const request = harness.requests[0];
  const body = new URLSearchParams(request.options.body);
  assert.equal(harness.button.textContent, 'Validating…');
  assert.equal(request.url, '/wp-admin/admin-ajax.php');
  assert.equal(request.options.method, 'POST');
  assert.equal(request.options.credentials, 'same-origin');
  assert.equal(body.get('action'), 'b2bkingvalidatevat');
  assert.equal(body.get('security'), 'test-nonce');
  assert.equal(body.get('vat'), 'BLOCKS-123');
  assert.equal(body.get('country'), 'DE');
  assert.equal(harness.snapshots[0].vatField, harness.blocksVatField);
});

test('valid VAT response locks the field, stores validation and refreshes Checkout Blocks', async () => {
  const harness = createVatClickHarness({
    blocksVatValue: 'BLOCKS-123',
    registrationVatValue: 'REGISTERED-456',
    hasBlocksAddressForm: true
  });
  harness.dispatchClick();
  harness.requests[0].resolve({ok: true, text: () => Promise.resolve('valid')});
  await flushVatClickPromises();

  assert.equal(harness.registrationVatField.readOnly, true);
  assert.equal(harness.button.disabled, true);
  assert.equal(harness.button.textContent, 'VAT is valid');
  assert.ok(harness.calls.includes('cookie:b2bking_validated_vat_status=validated_vat'));
  assert.ok(harness.calls.includes('cookie:b2bking_validated_vat_number=BLOCKS-123'));
  assert.ok(harness.calls.includes('trigger:update_checkout'));
  assert.ok(harness.calls.includes('invalidate:wc/store/cart'));
  assert.ok(harness.calls.includes('invalidate:wc/store/checkout'));
  assert.ok(harness.calls.includes('reload'));
});

test('valid VAT response does not reload classic checkout without the Blocks address form', async () => {
  const harness = createVatClickHarness({registrationVatValue: 'REGISTERED-456'});
  harness.dispatchClick();
  harness.requests[0].resolve({ok: true, text: () => Promise.resolve('valid')});
  await flushVatClickPromises();

  assert.equal(harness.registrationVatField.readOnly, true);
  assert.equal(harness.calls.includes('reload'), false);
  assert.equal(harness.snapshots[0].vatField, harness.registrationVatField);
});

test('invalid VAT response updates the button and removes the validation-status cookie', async () => {
  const harness = createVatClickHarness({registrationVatValue: 'REGISTERED-456'});
  harness.dispatchClick();
  harness.requests[0].resolve({ok: true, text: () => Promise.resolve('invalid')});
  await flushVatClickPromises();

  assert.equal(harness.button.textContent, 'VAT is invalid');
  assert.ok(harness.calls.includes('erase:b2bking_validated_vat_status'));
});

test('invalid-country VAT response displays the dedicated country message', async () => {
  const harness = createVatClickHarness({registrationVatValue: 'REGISTERED-456'});
  harness.dispatchClick();
  harness.requests[0].resolve({ok: true, text: () => Promise.resolve('invalidcountry')});
  await flushVatClickPromises();

  assert.equal(harness.button.textContent, 'VAT country is invalid');
  assert.ok(harness.calls.includes('erase:b2bking_validated_vat_status'));
});

test('VAT validation request failure restores the button and reports the error', async () => {
  const harness = createVatClickHarness({registrationVatValue: 'REGISTERED-456'});
  harness.dispatchClick();
  harness.requests[0].reject(new Error('network failure'));
  await flushVatClickPromises();

  assert.equal(harness.button.disabled, false);
  assert.equal(harness.button.textContent, 'Validate VAT');
  assert.equal(harness.warnings.length, 1);
});

test('stale VAT validation responses do not update controls or validation cookies', async () => {
  const harness = createVatClickHarness({registrationVatValue: 'REGISTERED-456'});
  harness.dispatchClick();
  harness.setSnapshotCurrent(false);
  harness.requests[0].resolve({ok: true, text: () => Promise.resolve('valid')});
  await flushVatClickPromises();

  assert.equal(harness.button.disabled, false);
  assert.equal(harness.button.textContent, 'Validating…');
  assert.equal(harness.registrationVatField.readOnly, false);
  assert.deepEqual(harness.calls, []);
});
