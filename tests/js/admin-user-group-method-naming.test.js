'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const adminSource = fs.readFileSync(
  path.resolve(__dirname, '../../admin/class-b2bking-admin.php'),
  'utf8'
);

test('user-group Admin callbacks use CodeMatrix names and retain their registrations', () => {
  const mappings = [
    ['b2bking_add_change_user_group_action', 'codematrix_b2b_add_change_user_group_action'],
    ['b2bking_handle_change_user_group_action', 'codematrix_b2b_handle_change_user_group_action'],
    ['add_filter_by_group_filter', 'codematrix_b2b_add_filter_by_group_filter'],
    ['filter_users_by_filter_by_group', 'codematrix_b2b_filter_users_by_filter_by_group']
  ];

  for (const [legacyMethod, currentMethod] of mappings) {
    assert.match(adminSource, new RegExp('function\\s+' + currentMethod + '\\s*\\('));
    assert.ok(adminSource.includes(currentMethod));
    assert.doesNotMatch(adminSource, new RegExp('function\\s+' + legacyMethod + '\\s*\\('));
    assert.ok(!adminSource.includes("'" + legacyMethod + "'"));
  }
});
