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

const placeholder = section(
  adminSource,
  'function save_placeholder_text(element){',
  '/* registration fields on click quick edit ROLE */'
);
const role = section(
  adminSource,
  "addNativeDelegatedHandler('change', '.b2bking_edit_role_input'",
  '/* registration fields on click quick edit LABEL */'
);
const label = section(
  adminSource,
  'function save_label_text(element){',
  'function show_success_toast(text){'
);

test('placeholder API error restores preview and preserves the edited value for retry', () => {
  assert.match(placeholder, /if \(response === 'success'\)[\s\S]*?show_success_toast\(\);\s*\} else \{/);
  assert.match(placeholder, /startingtextfield\.textContent = startingtext;[\s\S]*?startingtextfield\.style\.display = 'none'/);
  assert.match(placeholder, /edittextinput\.value = editedtext;[\s\S]*?edittextinput\.style\.display = 'block'/);
  assert.match(placeholder, /b2bking_field_preview input'\)\.placeholder = startingtext/);
  assert.match(placeholder, /showB2BKingAdminRequestError\('Registration field placeholder save', \(response && response\.data\) \|\| b2bking\.error\)/);
});

test('role API error restores the previous role label and reopens the selector', () => {
  assert.match(role, /if \(response === 'success'\)[\s\S]*?show_success_toast\(\);\s*\} else \{/);
  assert.match(role, /roleText\.textContent = previousRoleText;[\s\S]*?roleText\.style\.display = 'none'/);
  assert.match(role, /roleSelect\.style\.display = 'block'/);
  assert.match(role, /showB2BKingAdminRequestError\('Registration field role save', \(response && response\.data\) \|\| b2bking\.error\)/);
});

test('label API error restores the preview and keeps the edited label available for retry', () => {
  assert.match(label, /if \(response === 'success'\)[\s\S]*?show_success_toast\(\);\s*\} else \{/);
  assert.match(label, /edittextinput\.value = editedtext;[\s\S]*?edittextinput\.style\.display = 'block'/);
  assert.match(label, /b2bking_label_text_preview'\)\.textContent = startingtext/);
  assert.match(label, /b2bking_duplicate_icon_hover_label'\)\.style\.display = 'none'/);
  assert.match(label, /showB2BKingAdminRequestError\('Registration field label save', \(response && response\.data\) \|\| b2bking\.error\)/);
});

test('transport failures remain separately handled for all three registration editors', () => {
  for (const [name, code] of [
    ['placeholder', placeholder],
    ['role', role],
    ['label', label]
  ]) {
    assert.match(code, /\.fail\(function\(xhr, status, error\)/, name + ' must retain network failure recovery');
    assert.match(code, /error \|\| status/, name + ' must report transport failure details');
  }
});

test('PHP placeholder, role and label handlers return JSON errors for nonce/capability failures', () => {
  const placeholderHandler = section(
    phpSource,
    'public function b2bkingsavefieldplaceholder(){',
    'public function b2bkingsavefieldrole(){'
  );
  const roleHandler = section(
    phpSource,
    'public function b2bkingsavefieldrole(){',
    'public function codematrix_b2b_save_posts_per_page3838(){'
  );
  const labelHandler = section(
    phpSource,
    'public function b2bkingsavefieldlabel(){',
    'public function b2bkingduplicatefield(){'
  );

  for (const [name, code] of [
    ['placeholder', placeholderHandler],
    ['role', roleHandler],
    ['label', labelHandler]
  ]) {
    assert.match(code, /wp_send_json_error\(/, name + ' handler must use wp_send_json_error');
    assert.match(code, /echo 'success'/, name + ' handler must preserve its plain success response');
  }
});
