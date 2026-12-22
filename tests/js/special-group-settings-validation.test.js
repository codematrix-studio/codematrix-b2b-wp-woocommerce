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

for (const [handlerName, nextName, prefix] of [
  ['b2bking_b2c_special_group_save_settings', 'b2bking_logged_out_special_group_save_settings', 'b2bking_b2c_users_'],
  ['b2bking_logged_out_special_group_save_settings', 'b2bkingbulksetvariationprices', 'b2bking_logged_out_users_'],
]) {
  test(handlerName + ' accepts only scalar 0/1 settings and requires WooCommerce', () => {
    const handler = methodBody(handlerName, nextName);
    assert.ok(handler.includes("! function_exists( 'WC' ) || ! WC() || ! isset( WC()->shipping ) || ! isset( WC()->payment_gateways )"));
    assert.ok(handler.includes('is_scalar( $_POST[ $option_name ] )'));
    assert.ok(handler.includes("in_array( $value, array( '0', '1' ), true )"));
    assert.ok(handler.includes("update_option( $option_name, (int) $value )"));
    assert.ok(handler.includes(prefix));
    assert.ok(handler.includes('WC_Cache_Helper::get_transient_version'));
    assert.ok(!handler.includes('intval($user_setting)'));
  });
}
