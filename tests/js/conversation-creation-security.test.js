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

test('conversation creation requires an authenticated user and scalar required fields', () => {
  const handler = methodBody('b2bkingsendinquiry', 'b2bkingquoteupload');
  assert.match(handler, /check_ajax_referer\( 'b2bking_security_nonce', 'security', false \)/);
  assert.match(handler, /! is_user_logged_in\(\)/);
  assert.match(handler, /is_scalar\( \$_POST\['message'\] \)/);
  assert.match(handler, /is_scalar\( \$_POST\['title'\] \)/);
  assert.match(handler, /is_scalar\( \$_POST\['type'\] \)/);
  assert.match(handler, /'' === trim\( \$message_input \)/);
  assert.match(handler, /wc_get_account_endpoint_url/);
});

test('conversation creation validates vendor IDs and only updates a recognized vendor list', () => {
  const handler = methodBody('b2bkingsendinquiry', 'b2bkingquoteupload');
  assert.match(handler, /is_scalar\( \$_POST\['vendor'\] \)/);
  assert.match(handler, /ctype_digit\( \$vendor_input \)/);
  assert.match(handler, /get_userdata\( \$vendor_id \)/);
  assert.match(handler, /dokan_store_name/);
  assert.match(handler, /wcfmmp_store_name/);
  assert.match(handler, /marketking\(\)->get_store_name_display/);
  assert.match(handler, /array_unique\( \$vendor_conversations \)/);
});

test('conversation posts are authored by the current user and checked after insertion', () => {
  const handler = methodBody('b2bkingsendinquiry', 'b2bkingquoteupload');
  assert.match(handler, /'post_author' => \$current_user_id/);
  assert.match(handler, /wp_insert_post\( \$args, true \)/);
  assert.match(handler, /is_wp_error\( \$conversationid \)/);
});
