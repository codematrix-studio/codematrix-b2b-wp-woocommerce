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
      b2bkingchangefieldrequired: 'b2bking_refresh_dashboard_data',
      b2bkingsavefieldplaceholder: 'b2bkingsavefieldrole',
      b2bkingsavefieldrole: 'b2bking_save_posts_per_page',
      b2bkingsavefieldlabel: 'b2bkingduplicatefield',
    })[name]);
    assert.match(body, /current_user_can\(\s*'edit_post',\s*\$field_id\s*\)/, name);
    assert.match(body, /is_scalar\(\s*\$_POST\['fieldid'\]\s*\)/, name);
  }
});

test('field settings reject unsupported post types and invalid toggle values', () => {
  const toggle = methodBody('b2bkingchangefield', 'b2bkingchangefieldrequired');
  const required = methodBody('b2bkingchangefieldrequired', 'b2bking_refresh_dashboard_data');
  assert.match(toggle, /in_array\(\s*\$enabled_input,\s*array\(\s*'true',\s*'false'\s*\),\s*true\s*\)/);
  assert.match(toggle, /Unsupported field type/);
  assert.match(required, /Unsupported field type/);
});

test('admin page size is validated and clamped to a safe range', () => {
  const settings = methodBody('b2bking_save_posts_per_page', 'b2bkingsavefieldlabel');
  assert.match(settings, /is_numeric\(\s*\$value_input\s*\)/);
  assert.match(settings, /min\(\s*100,\s*max\(\s*1,/);
});

test('customer editor validates the target customer and editable custom fields', () => {
  const editor = methodBody('b2bkingupdateuserdata', 'b2bking_dismiss_activate_woocommerce_admin_notice');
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
