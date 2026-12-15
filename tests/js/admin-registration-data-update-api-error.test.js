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

const updateHandler = section(
  adminSource,
  "addNativeDelegatedHandler('click', '#b2bking_update_registration_data_button'",
  '// on clicking "add tier" in the product page'
);
const phpHandler = section(
  phpSource,
  'function b2bkingupdateuserdata(){',
  '\n\tfunction '
);

test('registration data update checks the response type before calling startsWith', () => {
  const typeGuard = updateHandler.indexOf("if (typeof response !== 'string')");
  const startsWith = updateHandler.indexOf("response.startsWith('vatfailed')");
  assert.ok(typeGuard !== -1 && startsWith !== -1 && typeGuard < startsWith);
  assert.match(updateHandler, /\(response && response\.data\) \|\| b2bking\.error/);
});

test('WordPress JSON errors are reported and return before VAT parsing or success notifications', () => {
  const errorBranch = section(
    updateHandler,
    "if (typeof response !== 'string')",
    "if (response.startsWith('vatfailed'))"
  );
  assert.match(errorBranch, /showB2BKingAdminRequestError\(/);
  assert.match(errorBranch, /'Registration data update'/);
  assert.match(errorBranch, /\(response && response\.data\) \|\| b2bking\.error/);
  assert.match(errorBranch, /return/);
  assert.doesNotMatch(errorBranch, /startsWith|Swal\.fire/);
});

test('VAT validation failures preserve the existing vatfailed message and warning dialog', () => {
  assert.match(updateHandler, /response\.startsWith\('vatfailed'\)/);
  assert.match(updateHandler, /response\.slice\(9\)\.slice\(0, -7\)/);
  assert.match(updateHandler, /b2bking\.user_has_been_updated_vat_failed/);
  assert.match(updateHandler, /'warning'/);
});

test('the plain success response shows the existing registration-data success dialog', () => {
  const successBranch = section(
    updateHandler,
    "} else if (response === 'success') {",
    '} else {'
  );
  assert.match(successBranch, /b2bking\.success/);
  assert.match(successBranch, /b2bking\.user_has_been_updated/);
  assert.match(successBranch, /'success'/);
});

test('unexpected string responses are reported instead of being treated as success', () => {
  const successCheck = updateHandler.indexOf("} else if (response === 'success') {");
  const errorStart = updateHandler.indexOf('} else {', successCheck);
  const errorEnd = updateHandler.indexOf("}).fail(function(xhr, status, error)", errorStart);
  assert.ok(successCheck !== -1 && errorStart !== -1 && errorEnd !== -1);
  const fallbackBranch = updateHandler.slice(errorStart, errorEnd);
  assert.ok(fallbackBranch.includes('showB2BKingAdminRequestError('));
  assert.match(fallbackBranch, /'Registration data update'/);
  assert.ok(!fallbackBranch.includes('b2bking.user_has_been_updated') && !fallbackBranch.includes('Swal.fire'));
});

test('transport failures remain handled separately and PHP response contracts remain unchanged', () => {
  assert.match(
    updateHandler,
    /showB2BKingAdminRequestError\('Registration data update', error \|\| status\)/
  );

  assert.match(phpHandler, /check_ajax_referer\( 'b2bking_security_nonce', 'security' \)/);
  assert.match(phpHandler, /wp_send_json_error\(/);
  assert.match(phpHandler, /echo 'vatfailed'/);
  assert.match(phpHandler, /echo 'vatfailed'\s*\.\s*\$error_details/);
  assert.match(phpHandler, /echo 'success'/);
});
