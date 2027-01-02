'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const php = fs.readFileSync(
  path.resolve(__dirname, '../../includes/class-b2bking.php'),
  'utf8'
);

function methodBody(name, nextName) {
  const start = php.indexOf('function ' + name + '(');
  const end = php.indexOf('function ' + nextName + '(', start + 1);
  assert.notEqual(start, -1, 'Missing method: ' + name);
  assert.notEqual(end, -1, 'Missing next method: ' + nextName);
  return php.slice(start, end);
}

test('custom field AJAX settings require per-post edit permission', () => {
  for (const name of [
    'b2bkingchangefield',
    'b2bkingchangefieldrequired',
    'b2bkingsavefieldplaceholder',
    'b2bkingsavefieldrole',
    'b2bkingsavefieldlabel',
  ]) {
    const body = methodBody(name, ({
      b2bkingchangefield: 'b2bkingchangefieldrequired',
      b2bkingchangefieldrequired: 'codematrix_b2b_refresh_dashboard_data',
      b2bkingsavefieldplaceholder: 'b2bkingsavefieldrole',
      b2bkingsavefieldrole: 'codematrix_b2b_save_posts_per_page',
      b2bkingsavefieldlabel: 'b2bkingduplicatefield',
    })[name]);
    assert.match(body, /current_user_can\(\s*'edit_post',\s*\$field_id\s*\)/, name);
    assert.match(body, /is_scalar\(\s*\$_POST\['fieldid'\]\s*\)/, name);
  }
});

test('field settings reject unsupported post types and invalid toggle values', () => {
  const toggle = methodBody('b2bkingchangefield', 'b2bkingchangefieldrequired');
  const required = methodBody('b2bkingchangefieldrequired', 'codematrix_b2b_refresh_dashboard_data');
  assert.match(toggle, /in_array\(\s*\$enabled_input,\s*array\(\s*'true',\s*'false'\s*\),\s*true\s*\)/);
  assert.match(toggle, /Unsupported field type/);
  assert.match(required, /Unsupported field type/);
});

test('admin page size is validated and clamped to a safe range', () => {
  const settings = methodBody('codematrix_b2b_save_posts_per_page', 'b2bkingsavefieldlabel');
  assert.match(settings, /is_numeric\(\s*\$value_input\s*\)/);
  assert.match(settings, /min\(\s*100,\s*max\(\s*1,/);
});

test('customer editor validates the target customer and editable custom fields', () => {
  const editor = methodBody('b2bkingupdateuserdata', 'codematrix_b2b_dismiss_activate_woocommerce_admin_notice');
  assert.match(editor, /get_userdata\(\s*\$user_id\s*\)/);
  assert.match(editor, /'b2bking_custom_field' !== get_post_type\(\s*\$field_id\s*\)/);
  assert.match(editor, /current_user_can\(\s*'edit_post',\s*\$field_id\s*\)/);
  assert.match(editor, /'b2bking_group' !== get_post_type\(\s*\$group\s*\)/);
  assert.match(editor, /'publish' !== get_post_status\(\s*\$group\s*\)/);
  assert.match(editor, /'b2cuser' === \$group_input/);
});

test('subaccount switching validates scalar numeric account IDs and guards WooCommerce cart access', () => {
  const login = methodBody('b2bkingloginsubaccount', 'b2bkingswitchtoagent');
  const back = methodBody('b2bkingswitchtoagent', 'b2bkingsaveordercustomer');
  assert.match(login, /is_scalar\(\s*\$_POST\['customer'\]\s*\)/);
  assert.match(login, /absint\(\s*wp_unslash\(\s*\$_POST\['customer'\]\s*\)\s*\)/);
  assert.match(back, /is_scalar\(\s*\$_POST\['agent'\]\s*\)/);
  assert.match(back, /Invalid account-switch details/);
  assert.equal((login.match(/function_exists\( 'WC' \)/g) || []).length, 1);
  assert.equal((back.match(/function_exists\( 'WC' \)/g) || []).length, 1);
});


test('backend order customer selection accepts only an empty value or an existing numeric user ID', () => {
  const handler = methodBody('b2bkingsaveordercustomer', 'codematrix_b2b_auto_apply_tax_exemption_manual_order');
  assert.match(handler, /is_scalar\(\s*\$_POST\['customer'\]\s*\)/);
  assert.match(handler, /ctype_digit\(\s*\$customer_input\s*\)/);
  assert.match(handler, /get_userdata\(\s*\$customer_id\s*\)/);
  assert.match(handler, /Invalid customer selection/);
});

test('offer email AJAX validates the editable offer, URL, and PDF payload size', () => {
  const handler = methodBody('b2bkingemailoffer', 'codematrix_b2b_categories_restrict');
  assert.match(handler, /'b2bking_offer' !== get_post_type\(\s*\$offer_id\s*\)/);
  assert.match(handler, /current_user_can\(\s*'edit_post',\s*\$offer_id\s*\)/);
  assert.match(handler, /esc_url_raw\(\s*\$offer_link_input\s*\)/);
  assert.match(handler, /is_scalar\(\s*\$_POST\['pdfdata'\]\s*\)/);
  assert.match(handler, /15 \* 1024 \* 1024/);
});


test('subaccount creation validates required scalar fields, email, permissions, and custom metadata', () => {
  const handler = methodBody('codematrix_b2b_create_subaccount', 'codematrix_b2b_update_subaccount');
  assert.match(handler, /\$required_fields = array\( 'username', 'password', 'name', 'lastName', 'jobTitle', 'phone', 'email' \)/);
  assert.match(handler, /is_scalar\( \$_POST\[ \$required_field \] \)/);
  assert.match(handler, /sanitize_email\(/);
  assert.match(handler, /! is_email\( \$email \)/);
  assert.match(handler, /\$permission_fields = array\(/);
  assert.match(handler, /is_scalar\( \$_POST\[ \$permission_field \] \)/);
  assert.match(handler, /wp_unslash\( \(string\) \$_POST\[ \$field_name \] \)/);
});

test('subaccount updates verify the numeric child ID, ownership metadata, and scalar fields', () => {
  const handler = methodBody('codematrix_b2b_update_subaccount', 'codematrix_b2b_approve_order');
  assert.match(handler, /ctype_digit\( \$subaccount_id_input \)/);
  assert.match(handler, /get_user_meta\( \$subaccount_id, 'b2bking_account_parent', true \)/);
  assert.match(handler, /in_array\( \$subaccount_id, \$current_user_subaccounts, true \)/);
  assert.match(handler, /\$required_fields = array\( 'name', 'lastName', 'jobTitle', 'phone' \)/);
  assert.match(handler, /is_wp_error\( \$update_result \)/);
});


test('bulk subaccount assignment validates IDs and prevents parent-child cycles', () => {
  const assign = methodBody('b2bkingbulksetsubaccounts', 'b2bkingbulksetsubaccountsregular');
  assert.match(assign, /is_scalar\( \$_POST\['option_first'\] \)/);
  assert.match(assign, /ctype_digit\( \$option_second \)/);
  assert.match(assign, /get_userdata\( \$parent_id \)/);
  assert.match(assign, /\$creates_cycle/);
  assert.match(assign, /get_user_meta\( \$ancestor_id, 'b2bking_account_parent', true \)/);

  const regular = methodBody('b2bkingbulksetsubaccountsregular', 'b2bkingtransfersubaccounts');
  assert.match(regular, /is_scalar\( \$_POST\['option_first'\] \)/);
  assert.match(regular, /ctype_digit\( \$subaccount_id_trimmed \)/);
  assert.match(regular, /get_userdata\( absint\( \$subaccount_id_trimmed \) \)/);
});


test('subaccount transfer validates scalar account IDs and blocks descendant cycles', () => {
  const handler = methodBody('b2bkingtransfersubaccounts', 'codematrix_b2b_hide_prices_guest_users');
  assert.match(handler, /is_scalar\( \$_POST\['option_first'\] \)/);
  assert.match(handler, /ctype_digit\( \$source_input \)/);
  assert.match(handler, /ctype_digit\( \$target_input \)/);
  assert.match(handler, /while \( \$ancestor_id && ! in_array\( \$ancestor_id, \$visited_ancestors, true \) \)/);
  assert.match(handler, /get_user_meta\( \$ancestor_id, 'b2bking_account_parent', true \)/);
  assert.match(handler, /is_string\( \$subaccounts_list \)/);
});


test('subaccount updates re-check parent eligibility and unslash permission values', () => {
  const handler = methodBody('codematrix_b2b_update_subaccount', 'codematrix_b2b_approve_order');
  assert.match(handler, /get_option\( 'b2bking_enable_subaccounts_setting', 1 \)/);
  assert.match(handler, /b2bking_allow_subaccount_creation_editing/);
  assert.match(handler, /b2bking_allow_multiple_subaccount_levels/);
  assert.match(handler, /get_user_meta\(\s*\$current_user,\s*'b2bking_b2buser'/);
  for (const field of [
    'permissionBuy',
    'permissionBuyApproval',
    'permissionViewOrders',
    'permissionViewSubscriptions',
    'permissionViewOffers',
    'permissionViewConversations',
    'permissionViewLists',
  ]) {
    assert.match(handler, new RegExp("sanitize_text_field\\( wp_unslash\\( \\(string\\) \\$_POST\\['" + field + "'\\] \\) \\)"), field);
  }
});


test('registration field duplication validates ID, supported type, and per-post permission', () => {
  const handler = methodBody('b2bkingduplicatefield', 'b2bkingemailoffer');
  assert.match(handler, /is_scalar\( \$_POST\['fieldid'\] \)/);
  assert.match(handler, /ctype_digit\( \$fieldid_input \)/);
  assert.match(handler, /get_post_type\( \$fieldid \)/);
  assert.match(handler, /b2bking_custom_field/);
  assert.match(handler, /b2bking_custom_role/);
  assert.match(handler, /b2bking_quote_field/);
  assert.match(handler, /current_user_can\( 'edit_post', \$fieldid \)/);
});


test('CRM AJAX handlers validate customer and attachment IDs before accessing records', () => {
  const panel = methodBody('codematrix_b2b_crm_panel_ajax', 'codematrix_b2b_crm_download_file_ajax');
  assert.match(panel, /is_scalar\( \$_POST\['user_id'\] \)/);
  assert.match(panel, /get_userdata\( \$user_id \)/);

  const download = methodBody('codematrix_b2b_crm_download_file_ajax', 'codematrix_b2b_crm_upload_file_ajax');
  const upload = methodBody('codematrix_b2b_crm_upload_file_ajax', 'codematrix_b2b_crm_remove_file_ajax');
  const remove = methodBody('codematrix_b2b_crm_remove_file_ajax', 'codematrix_b2b_crm_save_notes_ajax');
  const notes = methodBody('codematrix_b2b_crm_save_notes_ajax', 'codematrix_b2b_admin_customers_ajax');

  for (const handler of [download, upload, remove, notes]) {
    assert.match(handler, /is_scalar\( \$_POST\['user_id'\] \)/);
    assert.match(handler, /get_userdata\( \$user_id \)/);
  }
  for (const handler of [download, upload, remove]) {
    assert.match(handler, /is_scalar\( \$_POST\['attachment_id'\] \)/);
    assert.match(handler, /ctype_digit\( \$attachment_input \)/);
  }
  for (const handler of [download, upload]) {
    assert.match(handler, /get_post_type\( \$attachment_id \) !== 'attachment'/);
  }
});

test('account approval, deactivation and rejection validate target user IDs', () => {
  const approve = methodBody('b2bkingapproveuser', 'b2bkingdeactivateuser');
  const deactivate = methodBody('b2bkingdeactivateuser', 'codematrix_b2b_prevent_deactivated_user_login');
  const reject = methodBody('b2bkingrejectuser', 'b2bkinghandledownloadrequest');

  for (const handler of [approve, deactivate, reject]) {
    assert.match(handler, /is_scalar\( \$_POST\['user'\] \)/);
    assert.match(handler, /ctype_digit\( \$user_input \)/);
    assert.match(handler, /get_userdata\( \$user_id \)/);
  }
  assert.match(approve, /is_scalar\( \$_POST\['chosen_group'\] \)/);
  assert.match(approve, /'b2bking_group' === get_post_type\( \$group_id \)/);
  assert.match(approve, /'salesking_group' === get_post_type\( \$salesking_group_id \)/);
  assert.match(approve, /get_option\( 'b2bking_plugin_status_setting', 'b2b' \) === 'hybrid'/);
  assert.match(approve, /b2bking_validate_registration_approval_group/);
});

test('bulk customer group assignment accepts only published B2B groups or the B2C sentinel', () => {
  const handler = methodBody('b2bkingbulksetusers', 'b2bkingbulksetcategory');
  assert.match(handler, /is_scalar\( \$_POST\['chosen_group'\] \)/);
  assert.match(handler, /ctype_digit\( \$group_input \)/);
  assert.match(handler, /'b2bking_group' !== get_post_type\( \$group \)/);
  assert.match(handler, /'publish' !== get_post_status\( \$group \)/);
  assert.match(handler, /'b2cuser' === \$group_input/);
});

test('bulk category visibility validates option shape and published target groups', () => {
  const handler = methodBody('b2bkingbulksetcategory', 'b2bkingbulksetsubaccounts');
  assert.match(handler, /is_scalar\( \$_POST\['chosen_option'\] \)/);
  assert.match(handler, /in_array\( \$option, \$special_options, true \)/);
  assert.match(handler, /notvisiblegroup\|visiblegroup/);
  assert.match(handler, /_\(\[1-9\]\[0-9\]\*\)\$/);
  assert.match(handler, /'b2bking_group' !== get_post_type\( \$selected_group_id \)/);
  assert.match(handler, /'publish' !== get_post_status\( \$selected_group_id \)/);
  assert.match(handler, /is_wp_error\( \$terms \)/);
});

test('B2B account upgrade requires a logged-in user and scalar redirect target', () => {
  const source = fs.readFileSync(
    require('node:path').resolve(__dirname, '../../includes/class-b2bking.php'),
    'utf8'
  );
  const start = source.indexOf('function handle_form_become_b2b_loggedin(');
  const end = source.indexOf('function b2bkingsaveordercustomer(', start + 1);
  assert.notEqual(start, -1);
  assert.notEqual(end, -1);
  const handler = source.slice(start, end);
  assert.match(handler, /check_admin_referer\( 'b2bking_become_b2b' \)/);
  assert.match(handler, /! is_user_logged_in\(\)/);
  assert.match(handler, /is_scalar\( \$_POST\['redirectto'\] \)/);
  assert.match(handler, /wp_unslash\( \(string\) \$_POST\['redirectto'\] \)/);
});
