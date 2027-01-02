'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const repositoryRoot = path.resolve(__dirname, '../..');
const adminSource = fs.readFileSync(
  path.join(repositoryRoot, 'admin/assets/js/adminglobal.js'),
  'utf8'
);
const phpSource = fs.readFileSync(
  path.join(repositoryRoot, 'includes/class-b2bking.php'),
  'utf8'
);

function section(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Expected section start: ' + startMarker);
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, 'Expected section end: ' + endMarker);
  return source.slice(start, end);
}

const downloadHandler = section(
  adminSource,
  "addNativeDelegatedHandler('click', '.b2bking_user_registration_user_data_container_element_download'",
  'updateAddToBilling();'
);
const downloadPhpHandler = section(
  phpSource,
  'function b2bkinghandledownloadrequest(){',
  'function codematrix_b2b_create_subaccount1065(){'
);

test('registration attachment download validates a non-empty HTTP or HTTPS response before creating a link', () => {
  assert.match(downloadHandler, /const responseUrl = typeof response === 'string' \? response\.trim\(\) : ''/);
  assert.match(downloadHandler, /responseUrl\.indexOf\('http:\/\/'\) !== 0/);
  assert.match(downloadHandler, /responseUrl\.indexOf\('https:\/\/'\) !== 0/);
  assert.match(downloadHandler, /if \(!responseUrl \|\| \(responseUrl\.indexOf/);
  assert.match(downloadHandler, /const url = responseUrl/);
  assert.match(downloadHandler, /a\.href = url/);
});

test('WordPress JSON errors report the attachment-download failure and return before DOM changes', () => {
  const errorBranch = section(
    downloadHandler,
    'if (!responseUrl ||',
    '\n\t\t\t\t\tconst url = responseUrl'
  );
  assert.match(errorBranch, /showB2BKingAdminRequestError\(/);
  assert.match(errorBranch, /'Registration attachment download'/);
  assert.match(errorBranch, /\(response && response\.data\) \|\| b2bking\.error/);
  assert.match(errorBranch, /return/);
  assert.doesNotMatch(errorBranch, /createElement|\.click\(/);
});

test('download filename excludes URL query and fragment data and no object-URL revocation is attempted', () => {
  assert.match(downloadHandler, /url\.split\(\/\[\?\#\]\/\)\[0\]\.split\('\/'\)\.pop\(\) \|\| 'attachment'/);
  assert.doesNotMatch(downloadHandler, /revokeObjectURL/);
});

test('registration attachment network failures remain handled separately', () => {
  assert.match(downloadHandler, /\.fail\(function\(xhr, status, error\)/);
  assert.match(
    downloadHandler,
    /showB2BKingAdminRequestError\('Registration attachment download', error \|\| status\)/
  );
});

test('PHP attachment handler returns JSON errors for nonce/capability failures and a URL string when URL mode is enabled', () => {
  assert.match(downloadPhpHandler, /check_ajax_referer\( 'b2bking_security_nonce', 'security' \)/);
  assert.match(downloadPhpHandler, /wp_send_json_error\(/);
  assert.match(downloadPhpHandler, /current_user_can\(/);
  assert.match(downloadPhpHandler, /wp_get_attachment_url\(\s*\$requested_file\s*\)/);
  assert.match(downloadPhpHandler, /if \(intval\(apply_filters\('b2bking_download_file_go_to', 0\)\) === 1\)/);
  assert.match(downloadPhpHandler, /echo esc_url\(\$file\)/);
});
