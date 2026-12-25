'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../admin/assets/js/adminglobal.js'),
  'utf8'
);

test('admin user search stores selected logins in WeakMap and keeps Select2 integration events', () => {
  const start = source.indexOf('const selectedUserLogins = new WeakMap()');
  assert.notEqual(start, -1, 'Selected-user WeakMap must exist');
  const end = source.indexOf('/* Product Visibility */', start);
  assert.notEqual(end, -1, 'User visibility handler boundary must exist');
  const block = source.slice(start, end);

  assert.match(block, /function initializeUserSearchDropdown\(selectElement, placeholder\)/);
  assert.match(block, /selectedUserLogins\.set\(selectElement, data\.user_login\)/);
  assert.match(block, /selectedUserLogins\.delete\(selectElement\)/);
  assert.match(block, /selectedUserLogins\.get\(categoryUsersSelect\)/);
  assert.match(block, /selectedUserLogins\.delete\(categoryUsersSelect\)/);
  assert.match(block, /jQuery\(categoryUsersSelect\)\.select2\('data'\)/);
  assert.match(block, /jQuery\(categoryUsersSelect\)\.val\(null\)\.trigger\('change'\)/);
  assert.match(block, /document\.querySelectorAll\('#b2bking_all_users_dropdown'\)/);
  assert.doesNotMatch(block, /\.data\('selected-user-login'|\.removeData\('selected-user-login'/);
});
