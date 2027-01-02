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

test('quote attachment upload validates nonce, received file and protected-storage result', () => {
  const handler = methodBody('b2bkingquoteupload', 'b2bkingrequestquotecart');
  assert.match(handler, /check_ajax_referer\( 'b2bking_security_nonce', 'security', false \)/);
  assert.match(handler, /isset\( \$_FILES\['file'\] \) \|\| ! is_array\( \$_FILES\['file'\] \)/);
  assert.match(handler, /class_exists\( 'B2bking_Registration_Files' \)/);
  assert.match(handler, /is_wp_error\( \$attachment_id \) \|\| ! is_int\( \$attachment_id \) \|\| \$attachment_id < 1/);
  assert.match(handler, /wp_update_post\( array\(/);
  assert.match(handler, /is_wp_error\( \$attachment_update \)/);
  assert.match(handler, /file_url\( \$attachment_id \)/);
  assert.doesNotMatch(handler, /! is_user_logged_in\(\)/);
});

test('checkout attachment upload validates context and preserves the MIME allowlist', () => {
  const handler = methodBody('codematrix_b2b_checkout_ajax_file_upload', 'handle_form_become_b2b_loggedin');
  assert.match(handler, /check_ajax_referer\( 'b2bking_security_nonce', 'security', false \)/);
  assert.match(handler, /isset\( \$_FILES\['file'\] \) \|\| ! is_array\( \$_FILES\['file'\] \)/);
  assert.match(handler, /is_scalar\( \$_POST\['b2bking_registration_file'\] \)/);
  assert.match(handler, /b2bking_checkout_file_upload_contexts/);
  assert.match(handler, /in_array\( \$upload_context_input, \$allowed_contexts, true \)/);
  assert.match(handler, /'mimes' => \$allowed_file_types/);
  assert.match(handler, /is_wp_error\( \$attachment_id \) \|\| ! is_int\( \$attachment_id \) \|\| \$attachment_id < 1/);
  assert.match(handler, /! in_array\( get_post_type\( \$attachment_id \), array\( 'attachment', B2bking_Registration_Files::POST_TYPE \), true \)/);
  assert.doesNotMatch(handler, /! is_user_logged_in\(\)/);
});
