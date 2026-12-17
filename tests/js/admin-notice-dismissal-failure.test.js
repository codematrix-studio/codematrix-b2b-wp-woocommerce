'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const repositoryRoot = path.resolve(__dirname, '../..');
const adminNoticeSource = fs.readFileSync(
  path.join(repositoryRoot, 'admin/assets/js/adminnotice.js'),
  'utf8'
);

const helperStart = adminNoticeSource.indexOf('function sendNoticeDismissal(action) {');
const helperEnd = adminNoticeSource.indexOf('\n\tfunction init() {', helperStart);
assert.notEqual(helperStart, -1, 'Expected shared notice-dismissal helper');
assert.notEqual(helperEnd, -1, 'Expected end of shared notice-dismissal helper');
const helperSource = adminNoticeSource.slice(helperStart, helperEnd);

function createContext(fetchImplementation) {
  const warnings = [];
  const context = {
    ajaxurl: '/wp-admin/admin-ajax.php',
    b2bking_notice: { security: 'test-nonce' },
    URLSearchParams,
    fetch: fetchImplementation,
    window: {
      console: {
        warn(...args) {
          warnings.push(args);
        }
      }
    }
  };

  vm.runInNewContext(helperSource, context);
  return { context, warnings };
}

test('admin notice script has no jQuery reference', () => {
  assert.doesNotMatch(adminNoticeSource, /\bjQuery\b|\$[),]/);
});

test('notice dismissal sends the action and nonce with same-origin credentials', async () => {
  let request;
  const { context, warnings } = createContext(async (url, options) => {
    request = { url, options };
    return { ok: true };
  });

  await context.sendNoticeDismissal('b2bking_dismiss_review_admin_notice');

  assert.equal(request.url, '/wp-admin/admin-ajax.php');
  assert.equal(request.options.method, 'POST');
  assert.equal(request.options.credentials, 'same-origin');
  assert.equal(
    request.options.headers['Content-Type'],
    'application/x-www-form-urlencoded; charset=UTF-8'
  );
  const body = new URLSearchParams(request.options.body);
  assert.equal(body.get('action'), 'b2bking_dismiss_review_admin_notice');
  assert.equal(body.get('security'), 'test-nonce');
  assert.equal(warnings.length, 0);
});

test('network failures are caught and reported without an unhandled rejection', async () => {
  const failure = new Error('Network unavailable');
  const { context, warnings } = createContext(async () => {
    throw failure;
  });

  await assert.doesNotReject(
    context.sendNoticeDismissal('b2bking_dismiss_onboarding_admin_notice')
  );

  assert.equal(warnings.length, 1);
  assert.equal(warnings[0][0], 'B2BKing: admin notice dismissal failed.');
  assert.equal(warnings[0][1], failure);
});

test('non-success HTTP responses are treated as dismissal failures', async () => {
  const { context, warnings } = createContext(async () => ({
    ok: false,
    status: 403
  }));

  await assert.doesNotReject(
    context.sendNoticeDismissal('b2bking_dismiss_groupsrules_howto_admin_notice')
  );

  assert.equal(warnings.length, 1);
  assert.equal(warnings[0][0], 'B2BKing: admin notice dismissal failed.');
  assert.match(warnings[0][1].message, /dismissal request failed/i);
});

test('all admin notice dismissal requests share the failure-safe fetch helper', () => {
  assert.equal(
    (adminNoticeSource.match(/\bfetch\s*\(/g) || []).length,
    1,
    'Only the shared dismissal helper should call fetch directly'
  );
  assert.match(adminNoticeSource, /sendNoticeDismissal\('b2bking_dismiss_onboarding_admin_notice'\)/);
  assert.match(adminNoticeSource, /sendNoticeDismissal\('b2bking_dismiss_review_admin_notice_temporary'\)/);
  assert.match(adminNoticeSource, /sendNoticeDismissal\('b2bking_dismiss_review_admin_notice'\)/);
  assert.match(adminNoticeSource, /sendNoticeDismissal\('b2bking_dismiss_activate_woocommerce_admin_notice'\)/);
  assert.match(adminNoticeSource, /sendNoticeDismissal\('b2bking_dismiss_groupsrules_howto_admin_notice'\)/);
});
