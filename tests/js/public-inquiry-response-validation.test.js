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

const start = js.indexOf("// On clicking \"Send inquiry\" button");
const end = js.indexOf("/* Conversations END */", start);
assert.notEqual(start, -1, 'Expected new-inquiry handler');
assert.notEqual(end, -1, 'Expected end of conversations section');
const handler = js.slice(start, end);

test('new inquiry uses native DOM APIs instead of jQuery', () => {
  assert.match(handler, /inquiryMessageField\.value\.trim\(\)/);
  assert.match(handler, /inquiryButton\.querySelector\('\.b2bking_myaccount_start_conversation_button_icon'\)/);
  assert.match(handler, /document\.getElementById\('b2bking_myaccount_conversation_type'\)/);
  assert.match(handler, /document\.getElementById\('b2bking_myaccount_conversation_vendor'\)/);
  assert.doesNotMatch(handler, /(?:[$]|jQuery)\s*\(/);
});

test('new inquiry rejects empty and non-string AJAX responses before navigation', () => {
  assert.ok(handler.includes("typeof response !== 'string'"));
  assert.ok(handler.includes("response.trim() === ''"));
  assert.ok(handler.includes("response.trim().charAt(0) === '{'"));
  assert.ok(handler.includes("response.trim().charAt(0) === '['"));
  assert.ok(
    handler.indexOf("response.trim().charAt(0) === '{'") <
    handler.indexOf('window.location = conversationUrl.href')
  );
});

test('new inquiry parses the returned URL and blocks cross-origin redirects', () => {
  assert.ok(handler.includes('new URL(response.trim(), window.location.href)'));
  assert.ok(handler.includes('conversationUrl.origin !== window.location.origin'));
  assert.ok(handler.includes('window.location = conversationUrl.href'));
});

test('new inquiry preserves failure recovery for unexpected application responses', () => {
  assert.ok(handler.includes('.catch(function(error)'));
  assert.ok(handler.includes('inquiryButton.innerHTML = inquiryButtonOriginal'));
});

test('PHP inquiry endpoint returns JSON on nonce failure and a URL on success', () => {
  const endpointStart = php.indexOf('function b2bkingsendinquiry(){');
  const endpointEnd = php.indexOf('function b2bkingquoteupload(){', endpointStart);
  assert.notEqual(endpointStart, -1);
  assert.notEqual(endpointEnd, -1);
  const endpoint = php.slice(endpointStart, endpointEnd);
  assert.ok(endpoint.includes("check_ajax_referer( 'b2bking_security_nonce', 'security', false )"));
  assert.ok(endpoint.includes("wp_send_json_error( 'Invalid security token sent.', 403 )"));
  assert.ok(endpoint.includes("echo esc_url( add_query_arg( 'id', $conversationid"));
  assert.ok(endpoint.includes("wp_send_json_error( 'Invalid vendor.', 400 )"));
  assert.ok(endpoint.includes("wp_send_json_error( 'The selected user is not an available vendor.', 400 )"));
});
