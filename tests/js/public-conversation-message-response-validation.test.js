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

const handler = section(
  js,
  '// On clicking "Send message" inside conversation in My account',
  '// Переключение панели создания обращения'
);

test('conversation message handler uses native DOM APIs instead of jQuery', () => {
  assert.match(handler, /messageButton\.querySelector\('\.b2bking_myaccount_conversation_endpoint_button_icon'\)/);
  assert.match(handler, /document\.getElementById\('b2bking_conversation_user_new_message'\)/);
  assert.match(handler, /document\.getElementById\('b2bking_conversation_id'\)/);
  assert.doesNotMatch(handler, /(?:[$]|jQuery)\s*\(/);
});

test('conversation message handler reads the response body before reloading', () => {
  assert.ok(handler.includes('return response.text()'));
  assert.ok(handler.includes("if (response.trim() !== '')"));
  assert.ok(
    handler.indexOf("if (response.trim() !== '')") <
    handler.indexOf('window.location.reload()')
  );
});

test('conversation message handler keeps the empty success response contract', () => {
  assert.ok(handler.includes("if (response.trim() !== '')"));
  assert.ok(handler.includes('Unexpected conversation message response.'));
});

test('conversation message handler restores the button after application-level errors', () => {
  assert.ok(handler.includes('.catch(function(error)'));
  assert.ok(handler.includes('messageButton.innerHTML = messageButtonOriginal'));
});

test('PHP conversation message endpoint returns JSON for nonce errors and no body on success', () => {
  const start = php.indexOf('function b2bkingconversationmessage(){');
  const end = php.indexOf('// Create new conversation by user', start);
  assert.notEqual(start, -1);
  assert.notEqual(end, -1);
  const phpHandler = php.slice(start, end);
  assert.ok(phpHandler.includes("check_ajax_referer( 'b2bking_security_nonce', 'security', false )"));
  assert.ok(phpHandler.includes("wp_send_json_error( 'Invalid security token sent.', 403 )"));
  assert.ok(phpHandler.includes("wp_send_json_error( 'Unauthorized conversation.', 403 )"));
  assert.ok(phpHandler.includes('! is_user_logged_in()'));
  assert.ok(!phpHandler.includes('echo '));
  assert.ok(!phpHandler.includes('wp_send_json_success'));
});
