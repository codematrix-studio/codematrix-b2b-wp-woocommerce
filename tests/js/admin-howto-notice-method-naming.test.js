'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../admin/class-b2bking-admin.php'),
  'utf8'
);

test('Admin how-to notice callbacks use CodeMatrix method names', () => {
  const methods = [
    'groupsrules_howto',
    'quotefields_howto',
    'groups_howto',
    'conversations_howto',
    'offers_howto',
    'rules_howto',
    'roles_howto',
    'fields_howto',
    'customers_howto'
  ];

  for (const suffix of methods) {
    const currentMethod = 'codematrix_b2b_' + suffix;
    const legacyMethod = 'b2bking_' + suffix;
    assert.match(source, new RegExp('function\\s+' + currentMethod + '\\s*\\('));
    assert.equal(source.split(currentMethod).length - 1, 2);
    assert.equal(
      new RegExp('(?<![A-Za-z0-9_])' + legacyMethod + '(?![A-Za-z0-9_])').test(source),
      false,
      'Stale Admin callback: ' + legacyMethod
    );
    assert.ok(source.includes("add_action( 'admin_notices'"), 'Admin notices hook must remain registered');
  }

  for (const suffix of [
    'groupsrules',
    'quotefields',
    'groups',
    'conversations',
    'offers',
    'rules',
    'roles',
    'fields',
    'customers'
  ]) {
    assert.ok(source.includes('class="b2bking_' + suffix + '_howto_notice'));
    assert.ok(!source.includes('class="codematrix_b2b_' + suffix + '_howto_notice'));
  }

  assert.ok(source.includes('b2bking_dismiss_groups_howto_notice'));
});
