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

const handlers = [
  {
    name: 'bulk user group assignment',
    jsStart: "addNativeDelegatedHandler('click', '#b2bking_set_users_in_group'",
    jsEnd: '// On clicking set category in bulk',
    action: 'b2bkingbulksetusers',
    phpStart: 'function b2bkingbulksetusers(){',
    phpEnd: 'function b2bkingbulksetcategory(){',
    success: 'b2bking.users_have_been_moved',
    context: 'Bulk user group assignment'
  },
  {
    name: 'bulk category assignment',
    jsStart: "addNativeDelegatedHandler('click', '#b2bking_set_category_in_bulk'",
    jsEnd: '// On clicking set accounts as subaccounts',
    action: 'b2bkingbulksetcategory',
    phpStart: 'function b2bkingbulksetcategory(){',
    phpEnd: 'function b2bkingbulksetsubaccounts(){',
    success: 'b2bking.categories_have_been_set',
    context: 'Bulk category assignment'
  },
  {
    name: 'bulk subaccount assignment',
    jsStart: "addNativeDelegatedHandler('click', '#b2bking_set_accounts_as_subaccounts'",
    jsEnd: '// On clicking set accounts as regular accounts',
    action: 'b2bkingbulksetsubaccounts',
    phpStart: 'function b2bkingbulksetsubaccounts(){',
    phpEnd: 'function b2bkingbulksetsubaccountsregular(){',
    success: 'b2bking.subaccounts_have_been_set',
    context: 'Bulk subaccount assignment'
  },
  {
    name: 'bulk regular-account restoration',
    jsStart: "addNativeDelegatedHandler('click', '#b2bking_set_subaccounts_regular_button'",
    jsEnd: '// On clicking transfer subaccounts',
    action: 'b2bkingbulksetsubaccountsregular',
    phpStart: 'function b2bkingbulksetsubaccountsregular(){',
    phpEnd: 'function b2bkingtransfersubaccounts(){',
    success: 'b2bking.subaccounts_have_been_set',
    context: 'Bulk regular-account restoration'
  }
];

for (const handler of handlers) {
  test(handler.name + ' reports WordPress JSON errors instead of showing success', () => {
    const js = section(adminSource, handler.jsStart, handler.jsEnd);
    assert.match(js, new RegExp("action: '" + handler.action + "'"));
    assert.match(js, /if \(response === 'success'\)/);
    assert.match(js, new RegExp(handler.success.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    assert.match(js, /showB2BKingAdminRequestError\(/);
    assert.ok(js.includes("'" + handler.context + "'"));
    assert.match(js, /\(response && response\.data\) \|\| b2bking\.error/);
    assert.doesNotMatch(
      section(js, '} else {', '}).fail(function(xhr, status, error)'),
      /"success"/,
      'The application-error branch must not show a success dialog'
    );
  });
}

test('all four bulk actions retain their separate transport-failure handlers', () => {
  for (const handler of handlers) {
    const js = section(adminSource, handler.jsStart, handler.jsEnd);
    assert.match(js, /\.fail\(function\(xhr, status, error\)/, handler.name);
    assert.ok(js.includes("'" + handler.context + "', error || status"), handler.name);
  }
});

test('all four PHP bulk handlers return JSON errors for nonce/capability failures and plain success after completion', () => {
  for (const handler of handlers) {
    const php = section(phpSource, handler.phpStart, handler.phpEnd);
    assert.match(php, /check_ajax_referer\( 'b2bking_security_nonce', 'security' \)/, handler.name);
    assert.match(php, /wp_send_json_error\(/, handler.name);
    assert.match(php, /current_user_can\(/, handler.name);
    assert.match(php, /echo 'success'/, handler.name);
  }
});
