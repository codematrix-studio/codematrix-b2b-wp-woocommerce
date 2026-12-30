'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const read = (relativePath) => fs.readFileSync(
  path.resolve(__dirname, relativePath),
  'utf8'
);

const adminSource = read('../../admin/class-b2bking-admin.php');
const publicSource = read('../../public/class-b2bking-public.php');
const activatorSource = read('../../includes/class-b2bking-activator.php');
const mcpSource = read('../../includes/components/class-b2bking-mcp.php');

test('CPT registration methods use CodeMatrix names across all consumers', () => {
  const mappings = [
    ['b2bking_register_post_type_customer_groups', 'codematrix_b2b_register_post_type_customer_groups'],
    ['b2bking_register_post_type_dynamic_rules', 'codematrix_b2b_register_post_type_dynamic_rules'],
    ['b2bking_register_post_type_custom_role', 'codematrix_b2b_register_post_type_custom_role'],
    ['b2bking_register_post_type_custom_field', 'codematrix_b2b_register_post_type_custom_field'],
    ['b2bking_register_post_type_offer', 'codematrix_b2b_register_post_type_offer'],
    ['b2bking_register_post_type_conversation', 'codematrix_b2b_register_post_type_conversation']
  ];

  for (const [legacyMethod, currentMethod] of mappings) {
    assert.match(adminSource, new RegExp('function\\s+' + currentMethod + '\\s*\\('));
    assert.match(adminSource, new RegExp("['\\"]" + currentMethod + "['\\"]"));
    assert.match(publicSource, new RegExp("['\\"]" + currentMethod + "['\\"]"));
    assert.match(activatorSource, new RegExp('->' + currentMethod + '\\s*\\('));
    assert.doesNotMatch(adminSource, new RegExp('function\\s+' + legacyMethod + '\\s*\\('));
    assert.doesNotMatch(publicSource, new RegExp(legacyMethod));
    assert.doesNotMatch(activatorSource, new RegExp(legacyMethod));
  }

  for (const currentMethod of mappings.slice(0, 4).map(([, current]) => current)) {
    assert.match(mcpSource, new RegExp('B2bking_Admin::' + currentMethod + '\\s*\\('));
  }
});
