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

function extractQuoteButtonHelpers() {
  const startMarker = 'function quote_button_reset(message){';
  const endMarker = '/* Request a custom quote END*/';
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Quote button reset helper must exist');
  const end = source.indexOf(endMarker, start);
  assert.notEqual(end, -1, 'Quote button helper section boundary must exist');
  return source.slice(start, end);
}

function createHarness(button) {
  const output = { alerts: [], lookups: [] };
  const context = vm.createContext({
    alert(message) {
      output.alerts.push(message);
    },
    document: {
      getElementById(id) {
        output.lookups.push(id);
        return button;
      }
    },
    b2bking_display_settings: {
      send_quote_request: 'Send quote request',
      sending_please_wait: '<span class="spinner"></span> Sending…'
    }
  });

  vm.runInContext(extractQuoteButtonHelpers(), context);
  return { context, output };
}

test('quote button helpers use native DOM without jQuery', () => {
  const helpers = extractQuoteButtonHelpers();
  assert.ok(helpers.includes("document.getElementById('b2bking_request_custom_quote_button')"));
  assert.ok(helpers.includes('quoteRequestButton.disabled = false'));
  assert.ok(helpers.includes('quoteRequestButton.disabled = true'));
  assert.ok(helpers.includes('quoteRequestButton.textContent = b2bking_display_settings.send_quote_request'));
  assert.ok(helpers.includes('quoteRequestButton.innerHTML = b2bking_display_settings.sending_please_wait'));
  assert.equal(helpers.includes('$('), false);
  assert.equal(helpers.includes('jQuery('), false);
});

test('quote button reset re-enables the control, restores its text and shows the supplied message', () => {
  const button = {
    disabled: true,
    textContent: 'Sending…',
    innerHTML: '<span class="spinner"></span> Sending…'
  };
  const harness = createHarness(button);

  harness.context.quote_button_reset('The request failed.');

  assert.equal(button.disabled, false);
  assert.equal(button.textContent, 'Send quote request');
  assert.equal(button.innerHTML, '<span class="spinner"></span> Sending…');
  assert.deepEqual(harness.output.alerts, ['The request failed.']);
  assert.deepEqual(harness.output.lookups, ['b2bking_request_custom_quote_button']);
});

test('quote button loader disables the control and preserves configured HTML feedback', () => {
  const button = {
    disabled: false,
    textContent: 'Send quote request',
    innerHTML: 'Send quote request'
  };
  const harness = createHarness(button);

  harness.context.quote_button_loader();

  assert.equal(button.disabled, true);
  assert.equal(button.innerHTML, '<span class="spinner"></span> Sending…');
  assert.deepEqual(harness.output.lookups, ['b2bking_request_custom_quote_button']);
});

test('quote button helpers safely handle a page without the quote submit button', () => {
  const harness = createHarness(null);

  assert.doesNotThrow(() => harness.context.quote_button_loader());
  assert.doesNotThrow(() => harness.context.quote_button_reset());
  assert.deepEqual(
    harness.output.alerts,
    ['The file could not be uploaded securely. Please try again.']
  );
  assert.equal(harness.output.lookups.length, 2);
});
