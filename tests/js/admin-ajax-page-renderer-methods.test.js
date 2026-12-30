'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const coreSource = fs.readFileSync(
  path.resolve(__dirname, '../../includes/class-b2bking.php'),
  'utf8'
);

const adminSource = fs.readFileSync(
  path.resolve(__dirname, '../../admin/class-b2bking-admin.php'),
  'utf8'
);

test('AJAX page navigation calls the current Admin renderer methods', () => {
  const mappings = [
    ['b2bking_groups_page_content', 'codematrix_b2b_render_groups_page'],
    ['b2bking_b2c_users_page_content', 'codematrix_b2b_render_b2c_users_page'],
    ['b2bking_logged_out_users_page_content', 'codematrix_b2b_render_logged_out_users_page'],
    ['b2bking_reports_page_content', 'codematrix_b2b_render_reports_page'],
    ['b2bking_customers_page_content', 'codematrix_b2b_render_customers_page'],
    ['b2bking_tools_page_content', 'codematrix_b2b_render_tools_page']
  ];

  for (const [legacyName, currentName] of mappings) {
    assert.match(adminSource, new RegExp('function\\s+' + currentName + '\\s*\\('));
    assert.match(coreSource, new RegExp('B2bking_Admin::' + currentName + '\\s*\\('));
    assert.doesNotMatch(
      coreSource,
      new RegExp('B2bking_Admin::' + legacyName + '\\s*\\(')
    );
  }
});
