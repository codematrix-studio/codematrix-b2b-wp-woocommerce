'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const js = fs.readFileSync(
  path.resolve(__dirname, '../../public/assets/js/public.js'),
  'utf8'
);
const php = fs.readFileSync(
  path.resolve(__dirname, '../../includes/class-b2bking.php'),
  'utf8'
);

function section(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Expected section start: ' + startMarker);
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, 'Expected section end: ' + endMarker);
  return source.slice(start, end);
}

const offerHandler = section(
  js,
  '// On clicking "add offer to cart"',
  '// offer download'
);

test('offer addition requires an explicit success response before redirecting', () => {
  assert.ok(offerHandler.includes('return response.text()'));
  assert.ok(offerHandler.includes("response.trim() !== 'success'"));
  assert.ok(
    offerHandler.indexOf("response.trim() !== 'success'") <
    offerHandler.indexOf('window.location = b2bking_display_settings.carturl')
  );
});

test('offer addition restores the button when the server returns an application error', () => {
  assert.ok(offerHandler.includes('.catch(function(error)'));
  assert.ok(offerHandler.includes('offerButton.innerHTML = offerButtonOriginal'));
});

test('PHP offer endpoint rejects accounts without access instead of reporting success', () => {
  const endpoint = section(php, 'function b2bkingaddoffer(){', '\n\tfunction ');
  assert.ok(endpoint.includes("wp_send_json_error( 'Invalid security token sent.' )"));
  assert.ok(endpoint.includes("wp_send_json_error( 'This offer is not available to your account.' )"));
  assert.ok(endpoint.indexOf("wp_send_json_error( 'This offer is not available to your account.' )") <
    endpoint.indexOf("echo 'success';"));
  assert.ok(endpoint.includes("echo 'success';"));
});
