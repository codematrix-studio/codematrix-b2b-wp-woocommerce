'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const mcpSource = fs.readFileSync(
  path.resolve(__dirname, '../../includes/components/class-b2bking-mcp.php'),
  'utf8'
);

const adminSource = fs.readFileSync(
  path.resolve(__dirname, '../../admin/class-b2bking-admin.php'),
  'utf8'
);

test('MCP fallback registers post types through the current Admin methods', () => {
  const mappings = [
    ['b2bking_register_post_type_customer_groups', 'register_post_type_customer_groups'],
    ['b2bking_register_post_type_dynamic_rules', 'register_post_type_dynamic_rules'],
    ['b2bking_register_post_type_custom_role', 'register_post_type_custom_role'],
    ['b2bking_register_post_type_custom_field', 'register_post_type_custom_field']
  ];

  for (const [legacyMethod, currentMethod] of mappings) {
    assert.match(adminSource, new RegExp('function\\s+' + currentMethod + '\\s*\\('));
    assert.match(mcpSource, new RegExp('B2bking_Admin::' + currentMethod + '\\s*\\('));
    assert.doesNotMatch(mcpSource, new RegExp('B2bking_Admin::' + legacyMethod + '\\s*\\('));
  }
});
