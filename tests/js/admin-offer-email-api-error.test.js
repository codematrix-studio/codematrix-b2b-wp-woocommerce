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

const offerHandler = section(
  adminSource,
  "addNativeDelegatedHandler('click', '.b2bking_email_offer_button'",
  "addNativeDelegatedHandler('click', '.b2bking_make_offer'"
);
const pdfBranch = section(
  offerHandler,
  'if (attachPdf) {',
  '// Send email without PDF'
);
const phpHandler = section(
  phpSource,
  'function b2bkingemailoffer(){',
  '\n\tfunction '
);

test('offer email with PDF reports success only for the plain success response', () => {
  assert.match(pdfBranch, /datavar\.pdfdata = base64/);
  assert.match(pdfBranch, /if \(response === 'success'\)/);
  const successBranch = section(pdfBranch, "if (response === 'success') {", '} else {');
  assert.match(successBranch, /Swal\.fire\(/);
  assert.match(successBranch, /b2bking\.email_has_been_sent/);
});

test('offer email with PDF reports WordPress JSON errors instead of showing a success dialog', () => {
  const responseCheck = pdfBranch.indexOf("if (response === 'success')");
  const errorStart = pdfBranch.indexOf('} else {', responseCheck);
  const errorEnd = pdfBranch.indexOf('}).fail(function(xhr, status, error)', errorStart);
  assert.ok(responseCheck !== -1 && errorStart !== -1 && errorEnd !== -1);
  const errorBranch = pdfBranch.slice(errorStart, errorEnd);
  assert.match(errorBranch, /showB2BKingAdminRequestError\(/);
  assert.match(errorBranch, /'Offer email with PDF'/);
  assert.match(errorBranch, /\(response && response\.data\) \|\| b2bking\.error/);
  assert.doesNotMatch(errorBranch, /Swal\.fire/);
});

test('offer email without PDF validates the response before showing success', () => {
  const start = offerHandler.indexOf('// Send email without PDF');
  const branch = offerHandler.slice(start);
  assert.match(branch, /if \(response === 'success'\)/);
  const successStart = branch.indexOf("if (response === 'success') {");
  const errorStart = branch.indexOf('} else {', successStart);
  const successBranch = branch.slice(successStart, errorStart);
  const errorEnd = branch.indexOf('}).fail(function(xhr, status, error)', errorStart);
  const errorBranch = branch.slice(errorStart, errorEnd);
  assert.match(successBranch, /b2bking\.email_has_been_sent/);
  assert.match(errorBranch, /showB2BKingAdminRequestError\(/);
  assert.match(errorBranch, /'Offer email without PDF'/);
  assert.doesNotMatch(errorBranch, /Swal\.fire/);
});

test('both offer email paths retain independent transport-failure handling', () => {
  assert.match(pdfBranch, /\.fail\(function\(xhr, status, error\)/);
  assert.match(pdfBranch, /showB2BKingAdminRequestError\('Offer email with PDF', error \|\| status\)/);
  const noPdf = offerHandler.slice(offerHandler.indexOf('// Send email without PDF'));
  assert.match(noPdf, /\.fail\(function\(xhr, status, error\)/);
  assert.match(noPdf, /showB2BKingAdminRequestError\('Offer email without PDF', error \|\| status\)/);
});

test('PHP offer-email handler returns JSON errors for nonce/permission failures and plain success after processing', () => {
  assert.match(phpHandler, /check_ajax_referer\( 'b2bking_security_nonce', 'security' \)/);
  assert.match(phpHandler, /wp_send_json_error\(/);
  assert.match(phpHandler, /current_user_can\(/);
  assert.match(phpHandler, /do_action\( 'b2bking_new_offer'/);
  assert.match(phpHandler, /echo 'success'/);
});
