'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const adminSource = fs.readFileSync(
  path.resolve(__dirname, '../../admin/class-b2bking-admin.php'),
  'utf8'
);

test('CRM rule helper methods use CodeMatrix names and preserve internal calls', () => {
  const methods = [
    'get_crm_rule_edit_url',
    'crm_add_rule_ids',
    'get_crm_rule_match_labels',
    'get_crm_replace_quote_rules',
    'get_crm_customer_rules'
  ];

  for (const method of methods) {
    const currentMethod = 'codematrix_b2b_' + method;
    const legacyMethod = 'b2bking_' + method;
    assert.match(adminSource, new RegExp('function\\s+' + currentMethod + '\\s*\\('));
    assert.doesNotMatch(adminSource, new RegExp('function\\s+' + legacyMethod + '\\s*\\('));
    assert.ok(adminSource.includes(currentMethod));
  }
});
