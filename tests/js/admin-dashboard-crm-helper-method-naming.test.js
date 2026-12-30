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
const coreSource = read('../../includes/class-b2bking.php');
const runtimeSmoke = read('../runtime/wp-smoke.php');
const crmPanelTest = read('./admin-crm-panel-response-validation.test.js');

test('remaining CRM and dashboard helpers use CodeMatrix names across Core and test consumers', () => {
  const methods = [
    'render_crm_panel',
    'get_dashboard_data',
    'get_header_bar',
    'get_global_admin_script_dependencies'
  ];

  for (const method of methods) {
    const currentMethod = 'codematrix_b2b_' + method;
    const legacyMethod = method === 'get_header_bar' || method === 'get_global_admin_script_dependencies'
      ? method
      : 'b2bking_' + method;
    assert.match(adminSource, new RegExp('function\\s+' + currentMethod + '\\s*\\('));
    assert.doesNotMatch(adminSource, new RegExp('function\\s+' + legacyMethod + '\\s*\\('));
  }

  assert.ok(coreSource.includes('B2BKing_Admin::codematrix_b2b_render_crm_panel('));
  assert.ok(coreSource.includes('B2bking_Admin::codematrix_b2b_get_dashboard_data('));
  assert.ok(coreSource.includes('B2bking_Admin::codematrix_b2b_get_header_bar()'));
  assert.ok(adminSource.includes('self::codematrix_b2b_get_global_admin_script_dependencies('));
  assert.ok(runtimeSmoke.includes("new ReflectionMethod( 'B2BKing_Admin', 'codematrix_b2b_get_global_admin_script_dependencies' )"));
  assert.ok(crmPanelTest.includes('static function codematrix_b2b_render_crm_panel('));
  assert.ok(crmPanelTest.includes('public static function codematrix_b2b_get_dashboard_data('));
});
