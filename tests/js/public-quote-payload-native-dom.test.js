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

function extractBaseQuotePayload() {
  const startMarker = "const quoteTextIdsField = document.getElementById('b2bking_quote_text_ids');";
  const endMarker = 'quotecheckboxidssplit.forEach(function(item){';
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Native quote payload field lookups must exist');
  const end = source.indexOf(endMarker, start);
  assert.notEqual(end, -1, 'Quote checkbox payload boundary must exist');
  return source.slice(start, end);
}

function buildPayload(fields, location = 'standard') {
  const block = extractBaseQuotePayload();
  return vm.runInNewContext(
    '(function() {\n' + block + '\nreturn {datavar: datavar, quotetextids: quotetextids, quotecheckboxids: quotecheckboxids, quotefileids: quotefileids};\n})()',
    {
      document: {
        getElementById(id) {
          return Object.prototype.hasOwnProperty.call(fields, id) ? fields[id] : null;
        }
      },
      b2bking_display_settings: {
        security: 'test-nonce',
        custom_quote_request: 'Custom quote request'
      },
      location,
      quoteButton: { value: 'product-42' },
      quoteNameField: { value: 'Buyer Name' },
      quoteEmailField: { value: 'buyer@example.com' }
    }
  );
}

test('base quote payload reads form controls through native DOM APIs', () => {
  const block = extractBaseQuotePayload();

  assert.match(source, /validateEmail\(quoteEmailField \? quoteEmailField\.value : undefined\)/);
  assert.match(block, /document\.getElementById\('b2bking_quote_text_ids'\)/);
  assert.match(block, /document\.getElementById\('b2bking_quote_checkbox_ids'\)/);
  assert.match(block, /document\.getElementById\('b2bking_quote_file_ids'\)/);
  assert.match(block, /document\.getElementById\('b2bking_request_custom_quote_textarea'\)/);
  assert.match(block, /document\.getElementById\(id\)/);
  assert.doesNotMatch(block, /\$\s*\(|\bjQuery\s*\(/);
});

test('base quote payload preserves configured fields and custom text values', () => {
  const result = buildPayload({
    b2bking_quote_text_ids: { value: '17,18' },
    b2bking_quote_checkbox_ids: { value: '21' },
    b2bking_quote_file_ids: { value: '31' },
    b2bking_request_custom_quote_textarea: { value: 'Please quote these items.' },
    b2bking_field_17: { value: 'Steel parts' },
    b2bking_field_18: { value: '500 units' }
  });

  assert.equal(result.quotetextids, '17,18');
  assert.equal(result.quotecheckboxids, '21');
  assert.equal(result.quotefileids, '31');
  assert.equal(result.datavar.action, 'b2bkingrequestquotecart');
  assert.equal(result.datavar.security, 'test-nonce');
  assert.equal(result.datavar.message, 'Please quote these items.');
  assert.equal(result.datavar.name, 'Buyer Name');
  assert.equal(result.datavar.email, 'buyer@example.com');
  assert.equal(result.datavar.title, 'Custom quote request');
  assert.equal(result.datavar.location, 'standard');
  assert.equal(result.datavar.type, 'quote');
  assert.equal(result.datavar.b2bking_field_17, 'Steel parts');
  assert.equal(result.datavar.b2bking_field_18, '500 units');
});

test('product-page quote payload keeps its product identifier', () => {
  const result = buildPayload({
    b2bking_quote_text_ids: { value: '' },
    b2bking_quote_checkbox_ids: { value: '' },
    b2bking_quote_file_ids: { value: '' },
    b2bking_request_custom_quote_textarea: { value: 'Quote this product.' }
  }, 'productpage');

  assert.equal(result.datavar.location, 'productpage');
  assert.equal(result.datavar.product, 'product-42');
});


function extractCheckboxQuotePayload() {
  const startMarker = 'quotecheckboxidssplit.forEach(function(item){';
  const endMarker = '// Verify once; the short-lived ticket authorizes every attachment upload and the final request.';
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Native quote checkbox payload loop must exist');
  const end = source.indexOf(endMarker, start);
  assert.notEqual(end, -1, 'Quote file-upload payload boundary must exist');
  return source.slice(start, end);
}

function buildCheckboxPayload(options) {
  const block = extractCheckboxQuotePayload();
  const script = [
    '(function() {',
    'const datavar = {};',
    'const quotecheckboxidssplit = ["44"];',
    block,
    'return datavar;',
    '})()'
  ].join('\n');

  return vm.runInNewContext(script, {
    document: {
      querySelectorAll(selector) {
        assert.equal(
          selector,
          'input[name^="b2bking_custom_field_44_option_"]:checked'
        );
        return options;
      }
    }
  });
}

test('quote checkbox payload reads checked options and their label text through native DOM', () => {
  const block = extractCheckboxQuotePayload();
  assert.ok(block.includes("document.querySelectorAll('input[name^="));
  assert.ok(block.includes("field.parentElement.querySelector('span')"));
  assert.ok(block.includes("return optionLabel ? optionLabel.textContent : ''"));
  assert.ok(block.includes(".join(', ')"));
  assert.equal(block.includes('$('), false);
  assert.equal(block.includes('jQuery('), false);
});

test('quote checkbox payload joins selected option labels in DOM order', () => {
  const options = [
    { parentElement: { querySelector: () => ({ textContent: 'Red' }) } },
    { parentElement: { querySelector: () => ({ textContent: 'Blue' }) } }
  ];
  const result = buildCheckboxPayload(options);
  assert.equal(result.b2bking_field_44, 'Red, Blue');
});

test('quote checkbox payload preserves empty labels and safely handles no selected options', () => {
  const options = [
    { parentElement: { querySelector: () => ({ textContent: 'First' }) } },
    { parentElement: { querySelector: () => null } },
    { parentElement: null }
  ];
  const result = buildCheckboxPayload(options);
  assert.equal(result.b2bking_field_44, 'First, , ');
  assert.equal(buildCheckboxPayload([]).b2bking_field_44, '');
});
