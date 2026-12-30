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
    ['b2bking_register_post_type_conversation', 'codematrix_b2b_register_post_type_conversation'],
    ['b2bking_register_post_type_group_rules', 'codematrix_b2b_register_post_type_group_rules'],
    ['b2bking_register_post_type_quote_field', 'codematrix_b2b_register_post_type_quote_field']
  ];

  for (const [legacyMethod, currentMethod] of mappings.slice(0, 6)) {
    assert.match(adminSource, new RegExp('function\\s+' + currentMethod + '\\s*\\('));
    assert.ok(adminSource.includes(currentMethod));
    assert.ok(publicSource.includes(currentMethod));
    assert.ok(activatorSource.includes(currentMethod));
    assert.doesNotMatch(adminSource, new RegExp('function\\s+' + legacyMethod + '\\s*\\('));
    assert.ok(!publicSource.includes(legacyMethod));
    assert.ok(!activatorSource.includes(legacyMethod));
  }

  for (const [legacyMethod, currentMethod] of mappings.slice(6)) {
    assert.match(adminSource, new RegExp('function\\s+' + currentMethod + '\\s*\\('));
    assert.ok(adminSource.includes("array($this, '" + currentMethod + "')"));
    assert.doesNotMatch(adminSource, new RegExp('function\\s+' + legacyMethod + '\\s*\\('));
  }

  for (const currentMethod of mappings.slice(0, 4).map(([, current]) => current)) {
    assert.ok(mcpSource.includes('B2bking_Admin::' + currentMethod + '('));
  }
});
