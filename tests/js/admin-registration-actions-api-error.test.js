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

const actions = [
  {
    name: 'registration approval',
    jsStart: "addNativeDelegatedHandler('click', '.b2bking_user_registration_user_data_container_element_approval_button_approve'",
    jsEnd: "addNativeDelegatedHandler('click', '.b2bking_user_registration_user_data_container_element_approval_button_reject'",
    phpStart: 'function b2bkingapproveuser(){',
    phpEnd: 'function b2bkingdeactivateuser(){',
    action: 'b2bkingapproveuser',
    context: 'Registration approval',
    successAction: 'window.location.reload()'
  },
  {
    name: 'registration rejection',
    jsStart: "addNativeDelegatedHandler('click', '.b2bking_user_registration_user_data_container_element_approval_button_reject'",
    jsEnd: "addNativeDelegatedHandler('click', '.b2bking_user_registration_user_data_container_element_approval_button_deactivate'",
    phpStart: 'function b2bkingrejectuser(){',
    phpEnd: 'function b2bkinghandledownloadrequest(){',
    action: 'b2bkingrejectuser',
    context: 'Registration rejection',
    successAction: 'window.location = b2bking.reject_redirection_url'
  },
  {
    name: 'registration deactivation',
    jsStart: "addNativeDelegatedHandler('click', '.b2bking_user_registration_user_data_container_element_approval_button_deactivate'",
    jsEnd: '// Download registration files',
    phpStart: 'function b2bkingdeactivateuser(){',
    phpEnd: 'function b2bkingrejectuser(){',
    action: 'b2bkingdeactivateuser',
    context: 'Registration deactivation',
    successAction: 'window.location.reload()'
  }
];

const jsHandlers = actions.map(action => ({
  ...action,
  js: section(adminSource, action.jsStart, action.jsEnd)
}));
const phpHandlers = actions.map(action => ({
  ...action,
  php: section(phpSource, action.phpStart, action.phpEnd)
}));

for (const action of jsHandlers) {
  test(action.name + ' navigates only after the plain success response', () => {
    assert.match(action.js, new RegExp("action: '" + action.action + "'"));
    assert.match(action.js, /if \(response === 'success'\)/);
    const successBranch = section(
      action.js,
      "if (response === 'success') {",
      '} else {'
    );
    assert.ok(successBranch.includes(action.successAction));
  });

  test(action.name + ' reports a WordPress JSON error without navigating', () => {
    const responseCheck = action.js.indexOf("if (response === 'success')");
    assert.notEqual(responseCheck, -1, action.name + ' must check the AJAX response');
    const errorStart = action.js.indexOf('} else {', responseCheck);
    const errorEnd = action.js.indexOf('}).fail(function(xhr, status, error)', errorStart);
    assert.ok(errorStart !== -1 && errorEnd !== -1, action.name + ' must have an application-error branch');
    const errorBranch = action.js.slice(errorStart, errorEnd);
    assert.match(errorBranch, /showB2BKingAdminRequestError\(/);
    assert.ok(errorBranch.includes("'" + action.context + "'"));
    assert.match(errorBranch, /\(response && response\.data\) \|\| b2bking\.error/);
    assert.doesNotMatch(errorBranch, /window\.location/);
  });
}

test('registration approval, rejection and deactivation retain separate transport-failure handling', () => {
  for (const action of jsHandlers) {
    assert.match(action.js, /\.fail\(function\(xhr, status, error\)/, action.name);
    assert.ok(
      action.js.includes("'" + action.context + "', error || status"),
      action.name
    );
  }
});

test('all registration action PHP handlers return JSON errors and plain success responses', () => {
  for (const action of phpHandlers) {
    assert.match(action.php, /check_ajax_referer\( 'b2bking_security_nonce', 'security' \)/, action.name);
    assert.match(action.php, /wp_send_json_error\(/, action.name);
    assert.match(action.php, /current_user_can\(/, action.name);
    assert.match(action.php, /echo 'success'/, action.name);
  }
});
