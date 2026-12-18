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
