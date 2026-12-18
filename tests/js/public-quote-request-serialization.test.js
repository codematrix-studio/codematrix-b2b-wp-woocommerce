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

function extractQuoteRequestSerializer() {
  const startMarker = 'function b2bking_serialize_quote_request_data(data){';
  const endMarker = '\n\t\tfunction b2bking_get_quote_vendor_values';
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Native quote request serializer must exist');
  const end = source.indexOf(endMarker, start);
  assert.notEqual(end, -1, 'Quote serializer boundary must exist');
  return source.slice(start, end);
}

function serialize(data) {
  const helper = extractQuoteRequestSerializer();
  return vm.runInNewContext(
    helper + '\nb2bking_serialize_quote_request_data;',
    { URLSearchParams }
  )(data);
}

test('quote request serializer uses URLSearchParams and no jQuery', () => {
  const helper = extractQuoteRequestSerializer();

  assert.ok(helper.includes('new URLSearchParams()'));
  assert.ok(helper.includes('Object.keys(data).forEach'));
  assert.ok(helper.includes("value == null ? '' : String(value)"));
  assert.ok(helper.includes('params.append(key'));
  assert.ok(helper.includes('return params.toString()'));
  assert.equal(helper.includes('$('), false);
  assert.equal(helper.includes('jQuery('), false);
});

test('quote request serializer preserves scalar values and URL-decodes special characters', () => {
  const serialized = serialize({
    action: 'b2bkingrequestquotecart',
    message: 'Parts & tools + 20% / доставка',
    name: 'Buyer Name',
    email: 'buyer@example.com',
    quantity: 42,
    enabled: false
  });
  const params = new URLSearchParams(serialized);

  assert.equal(params.get('action'), 'b2bkingrequestquotecart');
  assert.equal(params.get('message'), 'Parts & tools + 20% / доставка');
  assert.equal(params.get('name'), 'Buyer Name');
  assert.equal(params.get('email'), 'buyer@example.com');
  assert.equal(params.get('quantity'), '42');
  assert.equal(params.get('enabled'), 'false');
});

test('quote request serializer preserves jQuery param nullish-value semantics', () => {
  const serialized = serialize({
    absent: undefined,
    empty: null,
    present: ''
  });
  const params = new URLSearchParams(serialized);

  assert.equal(params.get('absent'), '');
  assert.equal(params.get('empty'), '');
  assert.equal(params.get('present'), '');
});

test('both quote request submission paths use the native serializer', () => {
  const start = source.indexOf('/* Request a custom quote START*/');
  const end = source.indexOf('/* Request a custom quote END*/', start);
  assert.notEqual(start, -1);
  assert.notEqual(end, -1);
  const section = source.slice(start, end);

  assert.equal(
    (section.match(/body: b2bking_serialize_quote_request_data\(datavar\),/g) || []).length,
    2
  );
  assert.equal(section.includes('$.param(datavar)'), false);
});
