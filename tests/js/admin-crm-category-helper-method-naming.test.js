'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const adminSource = fs.readFileSync(
  path.resolve(__dirname, '../../admin/class-b2bking-admin.php'),
  'utf8'
);

test('CRM, category and offer-visibility helpers use CodeMatrix method names', () => {
  const mappings = [
    ['b2bking_get_all_categories_and_children', 'codematrix_b2b_get_all_categories_and_children'],
    ['b2bking_show_user_meta_profile_demo', 'codematrix_b2b_show_user_meta_profile_demo'],
    ['set_offer_credit_visible', 'codematrix_b2b_set_offer_credit_visible'],
    ['b2bking_get_crm_rule_type_label', 'codematrix_b2b_get_crm_rule_type_label'],
    ['b2bking_get_crm_rule_howmuch', 'codematrix_b2b_get_crm_rule_howmuch']
  ];

  for (const [legacyMethod, currentMethod] of mappings) {
    assert.match(adminSource, new RegExp('function\\s+' + currentMethod + '\\s*\\('));
    assert.doesNotMatch(adminSource, new RegExp('function\\s+' + legacyMethod + '\\s*\\('));
    assert.ok(adminSource.includes(currentMethod));
  }
});
