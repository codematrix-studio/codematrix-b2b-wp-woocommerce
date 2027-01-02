'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../admin/class-b2bking-settings.php'),
  'utf8'
);

const adminSource = fs.readFileSync(
  path.resolve(__dirname, '../../admin/class-b2bking-admin.php'),
  'utf8'
);

test('Admin menu and settings entry methods use CodeMatrix names', () => {
  const mappings = [
    ['b2bking_settings_page', 'codematrix_b2b_register_admin_menu'],
    ['b2bking_action_links', 'codematrix_b2b_filter_plugin_action_links'],
    ['b2bking_settings_init', 'codematrix_b2b_initialize_plugin_settings'],
    ['b2bking_settings_page_content', 'codematrix_b2b_render_settings_page'],
    ['b2bking_maybe_redirect_to_welcome_page', 'codematrix_b2b_maybe_redirect_to_welcome_page'],
    ['b2bking_welcome_page_content', 'codematrix_b2b_render_welcome_page'],
    ['b2bking_tools_page_content', 'codematrix_b2b_render_tools_page'],
    ['b2bking_reports_page_content', 'codematrix_b2b_render_reports_page'],
    ['b2bking_customers_page_content', 'codematrix_b2b_render_customers_page'],
    ['b2bking_groups_page_content', 'codematrix_b2b_render_groups_page'],
    ['b2bking_b2c_users_page_content', 'codematrix_b2b_render_b2c_users_page'],
    ['b2bking_logged_out_users_page_content', 'codematrix_b2b_render_logged_out_users_page'],
    ['b2bking_onboarding_notification', 'codematrix_b2b_show_onboarding_notice'],
    ['b2bking_review_notification', 'codematrix_b2b_show_review_notice'],
    ['b2bking_private_store_deactivated_notification', 'codematrix_b2b_show_private_store_deactivated_notice']
  ];

  for (const [legacyName, currentName] of mappings) {
    assert.equal(adminSource.includes(legacyName), false);
    assert.ok(adminSource.includes('function ' + currentName));
    assert.ok(adminSource.includes(currentName));
  }
});
test('Settings methods use CodeMatrix names and updated internal references', () => {
  const mappings = [
    ['b2bking_approval_required_all_users_setting_content', 'codematrix_b2b_render_approval_required_all_users_setting_content'],
    ['b2bking_registration_at_checkout_setting_content', 'codematrix_b2b_render_registration_at_checkout_setting_content'],
    ['b2bking_registration_roles_dropdown_setting_content', 'codematrix_b2b_render_registration_roles_dropdown_setting_content'],
    ['b2bking_registration_roles_dropdown_setting_description', 'codematrix_b2b_registration_roles_dropdown_setting_description'],
    ['b2bking_approval_required_all_users_setting_description', 'codematrix_b2b_approval_required_all_users_setting_description'],
    ['b2bking_registration_at_checkout_setting_description', 'codematrix_b2b_registration_at_checkout_setting_description'],
    ['b2bking_isactivetab', 'codematrix_b2b_is_active_tab'],
    ['b2bking_current_tab_setting_content', 'codematrix_b2b_render_current_tab_setting_content']
  ];

  for (const [legacyName, currentName] of mappings) {
    assert.doesNotMatch(source, new RegExp('\\b' + legacyName + '\\b'));
    assert.match(source, new RegExp('function\\s+' + currentName + '\\s*\\('));
    assert.match(source, new RegExp('\\b' + currentName + '\\b'));
  }
});

test('Private Admin helpers use CodeMatrix names', () => {
  const mappings = [
    ['b2bking_is_undecoded_compact_product_request', 'codematrix_b2b_is_undecoded_compact_product_request'],
    ['b2bking_compact_product_request_error', 'codematrix_b2b_get_compact_product_request_error'],
    ['b2bking_product_post_input', 'codematrix_b2b_get_product_post_input'],
    ['b2bking_is_welcome_page', 'codematrix_b2b_is_welcome_page']
  ];

  for (const [legacyName, currentName] of mappings) {
    assert.equal(adminSource.includes(legacyName), false);
    assert.ok(adminSource.includes('function ' + currentName + '(') || adminSource.includes('function ' + currentName + ' ('));
    assert.ok(adminSource.includes(currentName));
  }
});


const emailControlsSource = fs.readFileSync(
  path.resolve(__dirname, '../../includes/components/class-b2bking-email-controls.php'),
  'utf8'
);

const dynamicRuleEditorSource = fs.readFileSync(
  path.resolve(__dirname, '../../modules/dynamic-rules/includes/templates/dynamic-rule-pro-editor.php'),
  'utf8'
);

test('Settings consumers call the declared generic Email Controls methods', () => {
  for (const method of ['sanitize_controls', 'sanitize_wc_settings', 'render_settings_tab']) {
    assert.match(emailControlsSource, new RegExp('function\\s+' + method + '\\s*\\('));
    assert.ok(source.includes(method));
  }

  assert.match(source, /codematrix_b2b_email_controls\(\)->render_settings_tab\(/);
  assert.doesNotMatch(source, /codematrix_b2b_email_controls_(?:sanitize_controls|sanitize_wc_settings|render_settings_tab)/);
});

test('Dynamic Rules editor calls the declared generic condition label method', () => {
  assert.match(dynamicRuleEditorSource, /B2bking_Dynamic_Rule_Conditions::get_applicable_products_total_quantity_label\(\)/);
  assert.doesNotMatch(dynamicRuleEditorSource, /B2bking_Dynamic_Rule_Conditions::codematrix_b2b_/);
});
