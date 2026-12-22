'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const php = fs.readFileSync(
  path.resolve(__dirname, '../../includes/class-b2bking.php'),
  'utf8'
);

function methodBody(name, nextName) {
  const start = php.indexOf('function ' + name + '(');
  const end = php.indexOf('function ' + nextName + '(', start + 1);
  assert.notEqual(start, -1, 'Missing method: ' + name);
  assert.notEqual(end, -1, 'Missing next method: ' + nextName);
  return php.slice(start, end);
}

test('conversation replies reject guests and validate scalar message and conversation ID', () => {
  const handler = methodBody('b2bkingconversationmessage', 'b2bkingsendinquiry');
  assert.match(handler, /check_ajax_referer\( 'b2bking_security_nonce', 'security', false \)/);
  assert.match(handler, /! is_user_logged_in\(\)/);
  assert.match(handler, /is_scalar\( \$_POST\['message'\] \)/);
  assert.match(handler, /is_scalar\( \$_POST\['conversationid'\] \)/);
  assert.match(handler, /ctype_digit\( \$conversation_input \)/);
  assert.match(handler, /'b2bking_conversation' !== \$conversation->post_type/);
});

test('conversation replies only update conversations owned by the current account family', () => {
  const handler = methodBody('b2bkingconversationmessage', 'b2bkingsendinquiry');
  assert.match(handler, /b2bking_subaccounts_list/);
  assert.match(handler, /b2bking_account_permission_view_conversations/);
  assert.match(handler, /b2bking_conversation_permission_list/);
  assert.match(handler, /get_userdata\( absint\( \$allowed_user_id \) \)/);
  assert.match(handler, /in_array\( \$conversationuser, \$allowed_user_logins, true \)/);
  assert.match(handler, /Unauthorized conversation/);
});
