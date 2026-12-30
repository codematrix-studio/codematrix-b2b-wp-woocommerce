'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const adminSource = fs.readFileSync(
  path.resolve(__dirname, '../../admin/class-b2bking-admin.php'),
  'utf8'
);

test('common Admin callbacks use CodeMatrix names and retain their hook registrations', () => {
  const mappings = [
    ['b2bking_show_header_bar_b2bking_posts', 'codematrix_b2b_render_post_type_header_bar'],
    ['b2bking_hide_backend_page', 'codematrix_b2b_hide_backend_page'],
    ['b2bking_reorder_menu', 'codematrix_b2b_reorder_menu'],
    ['b2bking_options_capability', 'codematrix_b2b_filter_options_capability'],
    ['b2bking_plugin_dependencies', 'codematrix_b2b_show_woocommerce_dependency_notice']
  ];

  for (const [legacyMethod, currentMethod] of mappings) {
    assert.match(adminSource, new RegExp('function\\s+' + currentMethod + '\\s*\\('));
    assert.ok(adminSource.includes(currentMethod));
    assert.doesNotMatch(adminSource, new RegExp('function\\s+' + legacyMethod + '\\s*\\('));
    assert.ok(!adminSource.includes("'" + legacyMethod + "'"));
  }

  for (const hook of ['in_admin_header', 'admin_head', 'admin_menu', 'option_page_capability_b2bking', 'admin_notices']) {
    assert.ok(adminSource.includes("'" + hook + "'"), 'Missing platform hook: ' + hook);
  }
});
