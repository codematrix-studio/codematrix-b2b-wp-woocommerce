'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const php = fs.readFileSync(
  path.resolve(__dirname, '../../includes/class-b2bking.php'),
  'utf8'
);
const js = fs.readFileSync(
  path.resolve(__dirname, '../../public/assets/js/public.js'),
  'utf8'
);
const registrationFiles = fs.readFileSync(
  path.resolve(__dirname, '../../modules/registration-files/class-b2bking-registration-files.php'),
  'utf8'
);

function methodBody(name, nextName) {
  const start = php.indexOf('function ' + name + '(');
  const end = php.indexOf('function ' + nextName + '(', start + 1);
  assert.notEqual(start, -1, 'Missing method: ' + name);
  assert.notEqual(end, -1, 'Missing next method: ' + nextName);
  return php.slice(start, end);
}

test('quote Turnstile verification fails closed and issues a short-lived ticket', () => {
  const handler = methodBody('b2bkingquoteverify', 'b2bkingquoteupload');
  assert.match(php, /wp_ajax_b2bkingquoteverify/);
  assert.match(handler, /check_ajax_referer\( 'b2bking_security_nonce', 'security', false \)/);
  assert.match(handler, /is_wp_error\( \$verification \)/);
  assert.match(handler, /wp_remote_retrieve_response_code\( \$verification \)/);
  assert.match(handler, /true !== \$result->success/);
  assert.match(handler, /random_bytes\( 32 \)/);
  assert.match(handler, /set_transient\( 'b2bking_quote_ticket_'/);
  assert.doesNotMatch(handler, /if \(!is_wp_error\(\$verification\)\)/);
});

test('quote file uploads require a valid quote ticket when Turnstile is enabled', () => {
  const handler = methodBody('b2bkingquoteupload', 'b2bkingrequestquotecart');
  assert.match(handler, /b2bking_validate_quote_ticket\(\)/);
  assert.match(handler, /quote security session is missing or expired/);
  assert.match(handler, /array\( 'attachment', B2bking_Registration_Files::POST_TYPE \)/, 'protected records and legacy media attachments are both accepted');
});

test('final quote requests consume the same ticket after challenge verification', () => {
  const handler = methodBody('b2bkingrequestquotecart', 'b2bkingvalidatevat');
  assert.match(handler, /b2bking_validate_quote_ticket\( true \)/);
  assert.doesNotMatch(handler, /Cloudflare Turnstile verification/);
});

test('frontend verifies Turnstile once and forwards the ticket to uploads and final submission', () => {
  assert.match(js, /action', 'b2bkingquoteverify'/);
  assert.match(js, /cf-turnstile-response/);
  assert.match(js, /await b2bking_verify_quote_challenge\(\)/);
  assert.match(js, /datavar\.quote_ticket = await/);
  assert.match(js, /fd\.append\('quote_ticket', datavar\.quote_ticket \|\| ''\)/);
  assert.match(js, /b2bking_serialize_quote_request_data\(datavar\)/);
});

test('quote attachments must belong to the same verified ticket and user', () => {
  const upload = methodBody('b2bkingquoteupload', 'b2bkingrequestquotecart');
  const request = methodBody('b2bkingrequestquotecart', 'b2bkingvalidatevat');
  assert.match(upload, /b2bking_quote_upload_/);
  assert.match(upload, /set_transient\( \$file_key, \$attachment_id, 10 \* MINUTE_IN_SECONDS \)/);
  assert.ok(upload.indexOf("_b2bking_rf_quote_pending'") < upload.indexOf('set_transient( $file_key'), 'the cleanup marker is stored before session binding can fail');
  assert.match(request, /b2bking_quote_upload_/);
  assert.match(request, /get_transient\( \$file_key \)/);
  assert.match(request, /\(int\) \$file_post->post_author !== get_current_user_id\(\)/);
  assert.match(request, /_b2bking_rf_quote_linked/);
  assert.match(request, /_b2bking_rf_quote_conversation/);
  assert.ok(request.indexOf("b2bking_conversation_message_1', $message") < request.indexOf("_b2bking_rf_quote_linked"), 'submitted files are marked linked only after the quote message is stored');
  const deleteHandler = registrationFiles.slice(registrationFiles.indexOf('public static function before_delete_post('), registrationFiles.indexOf('/**\n\t * Serves a shared file', registrationFiles.indexOf('public static function before_delete_post(')));
  assert.match(deleteHandler, /'b2bking_conversation' !== \$post->post_type/);
  assert.match(deleteHandler, /_b2bking_rf_quote_conversation/);
  assert.match(deleteHandler, /wp_delete_attachment\( \(int\) \$file_id, true \)/);
  assert.match(deleteHandler, /wp_delete_post\( \(int\) \$file_id, true \)/);
  assert.match(request, /delete_transient\( \$file_key \)/);
  assert.match(request, /A quote attachment was not uploaded in this verified session/);
});

test('abandoned verified quote uploads are scheduled for cleanup and submitted files are preserved', () => {
  const upload = methodBody('b2bkingquoteupload', 'b2bkingrequestquotecart');
  const cleanup = registrationFiles.slice(
    registrationFiles.indexOf('public static function cleanup()'),
    registrationFiles.indexOf('private static function uploader_hash(')
  );
  assert.match(upload, /_b2bking_rf_quote_pending/);
  assert.match(upload, /update_post_meta\( \$attachment_id, '_b2bking_rf_context', 'quote' \)/, 'public Media Library fallback uploads receive quote context');
  assert.doesNotMatch(upload, /B2bking_Registration_Files::schedule_cleanup\(\)/, 'the private cleanup scheduler is not called from outside its class');
  assert.match(registrationFiles, /public static function handle_upload[\s\S]*?if \( is_int\( \$id \) && \$id && 'quote' === \$context && \( self::record\( \$id \) \|\| 'attachment' === get_post_type\( \$id \) \) \) \{\s*self::schedule_cleanup\(\);/);
  assert.match(registrationFiles, /private static function schedule_cleanup\(\)/);
  assert.match(cleanup, /_b2bking_rf_quote_pending/);
  assert.match(cleanup, /_b2bking_rf_quote_linked/);
  assert.match(cleanup, /2 \* DAY_IN_SECONDS/);
  assert.match(cleanup, /p\.post_type IN \(%s, %s\)/);
  assert.match(cleanup, /wp_delete_attachment\( \(int\) \$quote_id, true \)/);
  assert.match(cleanup, /wp_delete_post\( \(int\) \$quote_id, true \)/);
});

test('legacy quote attachments are included in protected-file migration as shared files', () => {
  const count = registrationFiles.slice(
    registrationFiles.indexOf('public static function legacy_count('),
    registrationFiles.indexOf('private static function query_int(')
  );
  const quoteSql = registrationFiles.slice(
    registrationFiles.indexOf('private static function quote_sql('),
    registrationFiles.indexOf('private static function order_sql(')
  );
  const step = registrationFiles.slice(
    registrationFiles.indexOf('private static function step('),
    registrationFiles.indexOf('private static function process(')
  );
  const process = registrationFiles.slice(
    registrationFiles.indexOf('private static function process('),
    registrationFiles.indexOf('private static function finish(')
  );
  assert.match(count, /self::quote_sql\( 'p\.ID', '' \)/);
  assert.match(quoteSql, /_b2bking_rf_quote_pending/);
  assert.match(quoteSql, /p\.post_type = 'attachment'/);
  assert.match(quoteSql, /p\.post_parent = 0/);
  assert.match(step, /self::quote_sql\( 'DISTINCT p\.ID'/);
  assert.match(step, /\$context = 'quote'/);
  assert.match(process, /array\( 'po', 'quote', 'shared' \)/, 'migrated quote files remain available through signed shared URLs');
});

test('legacy quote attachments referenced by conversation URLs are included in migration', () => {
  const count = registrationFiles.slice(
    registrationFiles.indexOf('public static function legacy_count('),
    registrationFiles.indexOf('private static function query_int(')
  );
  const legacyQuoteSql = registrationFiles.slice(
    registrationFiles.indexOf('private static function legacy_quote_sql('),
    registrationFiles.indexOf('private static function order_sql(')
  );
  const step = registrationFiles.slice(
    registrationFiles.indexOf('private static function step('),
    registrationFiles.indexOf('private static function process(')
  );
  const referenceCheck = registrationFiles.slice(
    registrationFiles.indexOf('private static function is_quote_reference('),
    registrationFiles.indexOf('private static function orders_meta_table(')
  );
  assert.match(count, /self::legacy_quote_sql\( 'p\.ID', '' \)/);
  assert.match(legacyQuoteSql, /b2bking_conversation_message_%/);
  assert.match(legacyQuoteSql, /m\.meta_key REGEXP '\^b2bking_conversation_message_/);
  assert.match(legacyQuoteSql, /LOCATE\(p\.guid, m\.meta_value\) > 0/);
  assert.match(legacyQuoteSql, /b2bking_uploaded_file_prefix/);
  assert.match(legacyQuoteSql, /p\.post_type = 'attachment'/);
  assert.match(step, /self::legacy_quote_sql\( 'DISTINCT p\.ID'/);
  assert.match(step, /self::is_quote_reference\( \$id \)/);
  assert.match(step, /\$context = 'shared'/);
  assert.match(referenceCheck, /b2bking_conversation_message_%/);
  assert.match(referenceCheck, /esc_like\( \$guid \)/);
});

test('protected storage denies direct HTTP access to encrypted files on Apache and IIS', () => {
  assert.match(registrationFiles, /! file_exists\( \$dir \. '\/\.htaccess' \)/);
  assert.match(registrationFiles, /Require all denied/);
  assert.match(registrationFiles, /Deny from all/);
  assert.match(registrationFiles, /! file_exists\( \$dir \. '\/web\.config' \)/);
  assert.match(registrationFiles, /accessType=\\?"Deny\\?" users=\\?"\*\\?"/);
  assert.match(registrationFiles, /! file_exists\( \$dir \. '\/index\.php' \)/);
});
