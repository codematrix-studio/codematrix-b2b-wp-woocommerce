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

const cacheHandler = section(
  adminSource,
  "addNativeDelegatedHandler('click', '#b2bking_clear_caches_button'",
  '// Quote fields'
);
const cachePhpHandler = section(
  phpSource,
  'function b2bkingclearcaches(){',
  'function order_offer_again_validation('
);

test('cache-clearing success notification is shown only for the plain success response', () => {
  assert.match(cacheHandler, /if \(response === 'success'\)\s*\{/);
  const successBranch = section(
    cacheHandler,
    "if (response === 'success') {",
    '} else {'
  );
  assert.match(successBranch, /b2bking\.caches_have_cleared/);
  assert.match(successBranch, /"success"/);
});

test('cache-clearing WordPress JSON errors use the shared admin request notification', () => {
  const errorBranch = section(
    cacheHandler,
    '} else {',
    '}).fail(function(xhr, status, error)'
  );
  assert.match(errorBranch, /showB2BKingAdminRequestError\(/);
  assert.match(errorBranch, /'Cache clearing'/);
  assert.match(errorBranch, /\(response && response\.data\) \|\| b2bking\.error/);
  assert.doesNotMatch(errorBranch, /caches_have_cleared|"success"/);
});

test('cache-clearing transport failures remain handled separately', () => {
  assert.match(cacheHandler, /\.fail\(function\(xhr, status, error\)/);
  assert.match(
    cacheHandler,
    /showB2BKingAdminRequestError\('Cache clearing', error \|\| status\)/
  );
  assert.equal((cacheHandler.match(/showB2BKingAdminRequestError\(/g) || []).length, 2);
});

test('cache-clearing PHP handler returns JSON errors for invalid nonce or permissions and plain success after clearing', () => {
  assert.match(cachePhpHandler, /check_ajax_referer\( 'b2bking_security_nonce', 'security' \)/);
  assert.match(cachePhpHandler, /wp_send_json_error\(/);
  assert.match(cachePhpHandler, /current_user_can\(/);
  assert.match(cachePhpHandler, /b2bking\(\)->clear_caches_transients\(\)/);
  assert.match(cachePhpHandler, /echo 'success'/);
});
