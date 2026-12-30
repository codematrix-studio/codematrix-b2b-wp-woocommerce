'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const adminSource = fs.readFileSync(
  path.resolve(__dirname, '../../admin/class-b2bking-admin.php'),
  'utf8'
);

test('renamed Admin helpers use the CodeMatrix namespace', () => {
  const mappings = [
    ['b2bking_custom_role_metaboxes', 'codematrix_b2b_custom_role_metaboxes'],
    ['b2bking_custom_role_settings_metabox_content', 'codematrix_b2b_custom_role_settings_metabox_content'],
    ['b2bking_save_custom_role_metaboxes', 'codematrix_b2b_save_custom_role_metaboxes'],
    ['b2bking_add_columns_custom_role_menu', 'codematrix_b2b_add_columns_custom_role_menu'],
    ['b2bking_columns_custom_role_data', 'codematrix_b2b_columns_custom_role_data'],
    ['b2bking_groups_metaboxes', 'codematrix_b2b_groups_metaboxes'],
    ['b2bking_group_payment_shipping_metabox_content', 'codematrix_b2b_group_payment_shipping_metabox_content'],
    ['b2bking_group_users_metabox_content', 'codematrix_b2b_group_users_metabox_content'],
    ['b2bking_group_rules_metabox_content', 'codematrix_b2b_group_rules_metabox_content'],
    ['b2bking_save_groups_metaboxes', 'codematrix_b2b_save_groups_metaboxes'],
    ['b2bking_rules_metaboxes', 'codematrix_b2b_rules_metaboxes'],
    ['b2bking_rule_details_metabox_content', 'codematrix_b2b_rule_details_metabox_content'],
    ['b2bking_save_rules_metaboxes', 'codematrix_b2b_save_rules_metaboxes'],
    ['b2bking_add_columns_rule_menu', 'codematrix_b2b_add_columns_rule_menu'],
    ['b2bking_columns_rule_data', 'codematrix_b2b_columns_rule_data'],
    ['b2bking_offer_details_metabox_content', 'codematrix_b2b_offer_details_metabox_content'],
    ['b2bking_offer_customtext_metabox_content', 'codematrix_b2b_offer_customtext_metabox_content'],
    ['b2bking_offer_access_metabox_content', 'codematrix_b2b_offer_access_metabox_content'],
    ['b2bking_add_columns_group_menu', 'codematrix_b2b_add_columns_group_menu'],
    ['b2bking_columns_group_data', 'codematrix_b2b_columns_group_data'],
    ['b2bking_show_user_meta_profile', 'codematrix_b2b_show_user_meta_profile'],
    ['b2bking_save_user_meta_customer_group', 'codematrix_b2b_save_user_meta_customer_group'],
    ['b2bking_add_columns_user_table', 'codematrix_b2b_add_columns_user_table'],
    ['b2bking_retrieve_group_column_contents_users_table', 'codematrix_b2b_retrieve_group_column_contents_users_table'],
    ['b2bking_enable_visibility_settings_add_category', 'codematrix_b2b_enable_visibility_settings_add_category'],
    ['b2bking_enable_visibility_settings_edit_category', 'codematrix_b2b_enable_visibility_settings_edit_category'],
    ['b2bking_save_category_visibility_meta_settings', 'codematrix_b2b_save_category_visibility_meta_settings'],
    ['b2bking_product_visibility_metabox', 'codematrix_b2b_product_visibility_metabox'],
    ['b2bking_product_dynamic_rules_metabox_content', 'codematrix_b2b_product_dynamic_rules_metabox_content'],
    ['b2bking_product_visibility_metabox_content', 'codematrix_b2b_product_visibility_metabox_content']
  ];

  for (const [legacyName, currentName] of mappings) {
    assert.doesNotMatch(adminSource, new RegExp('function\\s+' + legacyName + '\\s*\\('));
    assert.match(adminSource, new RegExp('function\\s+' + currentName + '\\s*\\('));
    assert.ok(adminSource.includes(currentName));
  }
});
