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

const duplicateHandler = section(
  adminSource,
  "addNativeDelegatedHandler('click', '.b2bking_duplicate_icon_hover_label'",
  'function save_label_text(element){'
);
const duplicatePhpHandler = section(
  phpSource,
  'public function b2bkingduplicatefield(){',
  'public function b2bkingemailoffer(){'
);

test('registration-field duplication reloads only after the plain success response', () => {
  assert.match(duplicateHandler, /if \(response === 'success'\)\s*\{/);
  const successBranch = section(
    duplicateHandler,
    "if (response === 'success') {",
    '} else {'
  );
  assert.match(successBranch, /show_success_toast\(b2bking\.duplicated_finish\)/);
  assert.match(successBranch, /window\.location\.reload\(\)/);
});

test('registration-field duplication reports WordPress JSON errors without reloading', () => {
  const errorBranch = section(
    duplicateHandler,
    '} else {',
    '}).fail(function(xhr, status, error)'
  );
  assert.match(errorBranch, /showB2BKingAdminRequestError\(/);
  assert.match(errorBranch, /'Registration field duplication'/);
  assert.match(errorBranch, /\(response && response\.data\) \|\| b2bking\.error/);
  assert.doesNotMatch(errorBranch, /window\.location\.reload\(\)|show_success_toast/);
});

test('transport failures remain handled separately from application-level failures', () => {
  assert.match(duplicateHandler, /\.fail\(function\(xhr, status, error\)/);
  assert.match(
    duplicateHandler,
    /showB2BKingAdminRequestError\('Registration field duplication', error \|\| status\)/
  );
  assert.equal((duplicateHandler.match(/showB2BKingAdminRequestError\(/g) || []).length, 2);
});

test('duplicate request retains its action, nonce and source field identifier', () => {
  assert.match(duplicateHandler, /action: 'b2bkingduplicatefield'/);
  assert.match(duplicateHandler, /security: b2bking\.security/);
  assert.match(duplicateHandler, /const duplicateFieldRow = this\.parentElement && this\.parentElement\.parentElement/);
  assert.match(duplicateHandler, /const duplicateFieldId = duplicateFieldRow \? duplicateFieldRow\.id\.split\('-'\)\[1\] : ''/);
  assert.match(duplicateHandler, /fieldid: duplicateFieldId/);
  assert.doesNotMatch(duplicateHandler, /\$\(this\)/);
});

test('PHP duplicate-field handler returns JSON errors for nonce/capability failures and plain success on completion', () => {
  assert.match(duplicatePhpHandler, /check_ajax_referer\( 'b2bking_security_nonce', 'security' \)/);
  assert.match(duplicatePhpHandler, /wp_send_json_error\(/);
  assert.match(duplicatePhpHandler, /current_user_can\(/);
  assert.match(duplicatePhpHandler, /b2bking\(\)->duplicate_post\(\$fieldid\)/);
  assert.match(duplicatePhpHandler, /echo 'success'/);
});
