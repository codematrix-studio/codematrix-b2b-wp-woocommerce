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

const statusToggle = section(
  adminSource,
  "addNativeDelegatedHandler('change', '.b2bking_switch_input', function(){",
  "addNativeDelegatedHandler('change', '.b2bking_switch_input_required', function(){"
);
const requiredToggle = section(
  adminSource,
  "addNativeDelegatedHandler('change', '.b2bking_switch_input_required', function(){",
  '// on clicking Registration Form Shortcodes button'
);
const cacheRequest = section(
  statusToggle,
  "action: 'b2bking_clear_rules_caches'",
  "}).fail(function(xhr, status, error)"
);

test('field status toggle restores checkbox, opacity and draft/published label on API-level failure', () => {
  const failureBranch = section(
    statusToggle,
    "} else {\n\t\t\t\t\tcheckbox.prop('checked', previousEnabled);",
    "}).fail(function(xhr, status, error)"
  );

  assert.match(failureBranch, /checkbox\.prop\('checked', previousEnabled\)/);
  assert.match(failureBranch, /set_registration_fields_opacity\(\)/);
  assert.match(failureBranch, /poststate\.text\(previousEnabled \? b2bking\.enabled : b2bking\.disabled\)/);
  assert.match(failureBranch, /showB2BKingAdminRequestError\('Registration field status toggle', \(response && response\.data\) \|\| b2bking\.error\)/);
});

test('required-field toggle restores the checkbox and required preview on API-level failure', () => {
  assert.match(requiredToggle, /\} else \{\s*checkbox\.prop\('checked', previousRequired\)/);
  assert.match(
    requiredToggle,
    /checkbox\.parent\(\)\.parent\(\)\.find\('\.b2bking_preview \.required'\)\.css\('display', previousRequired \? 'inline-block' : 'none'\)/
  );
  assert.match(requiredToggle, /showB2BKingAdminRequestError\('Required-field toggle', \(response && response\.data\) \|\| b2bking\.error\)/);
});

test('rules-cache application-level failure is reported without reverting the already-saved field status', () => {
  assert.match(cacheRequest, /if \(response === 'success'\)/);
  assert.match(cacheRequest, /showB2BKingAdminRequestError\('Registration rules cache refresh', \(response && response\.data\) \|\| b2bking\.error\)/);
  assert.doesNotMatch(cacheRequest, /checkbox\.prop\('checked'/);
});

test('transport-level failures remain handled separately for both field toggles and cache refresh', () => {
  assert.equal((statusToggle.match(/\.fail\(function\(xhr, status, error\)/g) || []).length, 2);
  assert.equal((requiredToggle.match(/\.fail\(function\(xhr, status, error\)/g) || []).length, 1);
  assert.match(statusToggle, /showB2BKingAdminRequestError\('Registration field status toggle', error \|\| status\)/);
  assert.match(requiredToggle, /showB2BKingAdminRequestError\('Required-field toggle', error \|\| status\)/);
});

test('PHP field-toggle handlers return plain success but JSON error payloads for nonce/capability failures', () => {
  const statusHandler = section(
    phpSource,
    'function b2bkingchangefield(){',
    'public function b2bkingchangefieldrequired(){'
  );
  const requiredHandler = section(
    phpSource,
    'public function b2bkingchangefieldrequired(){',
    'public function b2bking_refresh_dashboard_data(){'
  );

  assert.match(statusHandler, /wp_send_json_error\(/);
  assert.match(statusHandler, /echo 'success'/);
  assert.match(requiredHandler, /wp_send_json_error\(/);
  assert.match(requiredHandler, /echo 'success'/);
});
