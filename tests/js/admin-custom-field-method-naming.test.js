'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const adminSource = fs.readFileSync(
  path.resolve(__dirname, '../../admin/class-b2bking-admin.php'),
  'utf8'
);

test('Custom Field Admin callbacks use CodeMatrix names and retain their registrations', () => {
  const mappings = [
    ['b2bking_custom_field_metaboxes', 'codematrix_b2b_custom_field_metaboxes'],
    ['b2bking_custom_field_settings_metabox_content', 'codematrix_b2b_custom_field_settings_metabox_content'],
    ['b2bking_custom_field_billing_connection_metabox_content', 'codematrix_b2b_custom_field_billing_connection_metabox_content'],
    ['b2bking_save_custom_field_metaboxes', 'codematrix_b2b_save_custom_field_metaboxes'],
    ['b2bking_add_columns_custom_field_menu', 'codematrix_b2b_add_columns_custom_field_menu'],
    ['b2bking_columns_custom_field_data', 'codematrix_b2b_columns_custom_field_data']
  ];

  for (const [legacyMethod, currentMethod] of mappings) {
    assert.match(adminSource, new RegExp('function\\s+' + currentMethod + '\\s*\\('));
    assert.equal(adminSource.split(currentMethod).length - 1, 2);
    assert.doesNotMatch(adminSource, new RegExp('function\\s+' + legacyMethod + '\\s*\\('));
    assert.ok(!adminSource.includes("'" + legacyMethod + "'"));
  }
});
