'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../admin/class-b2bking-admin.php'),
  'utf8'
);

test('remaining Admin callbacks use CodeMatrix PHP method names and preserve platform hooks', () => {
  const methods = [
    'guard_compact_product_insert',
    'completely_remove_b2c_options',
    'fix_gateway_manage_buttons_precise',
    'save_price_import',
    'product_rules_metabox',
    'release_system_product',
    'admin_order_meta_billing',
    'action_woocommerce_coupon_options_usage_restriction',
    'action_woocommerce_coupon_options_save'
  ];

  for (const suffix of methods) {
    const currentMethod = 'codematrix_b2b_' + suffix;
    const legacyMethod = 'b2bking_' + suffix;
    assert.match(source, new RegExp('function\\s+' + currentMethod + '\\s*\\('));
    assert.equal(source.split(currentMethod).length - 1, 2);
    assert.equal(
      new RegExp('(?<![A-Za-z0-9_])' + legacyMethod + '(?![A-Za-z0-9_])').test(source),
      suffix === 'release_system_product',
      'Unexpected legacy PHP method token: ' + legacyMethod
    );
  }

  assert.ok(source.includes("'wp_insert_post_data'"));
  assert.ok(source.includes("'admin_footer'"));
  assert.ok(source.includes("'add_meta_boxes'"));
  assert.ok(source.includes("'woocommerce_order_get_formatted_billing_address'"));
  assert.ok(source.includes("'woocommerce_coupon_options_usage_restriction'"));
  assert.ok(source.includes("'woocommerce_coupon_options_save'"));

  assert.ok(source.includes("'admin_post_b2bking_price_import'"));
  assert.ok(source.includes("'admin_post_b2bking_release_system_product'"));
  assert.ok(source.includes("value=\"b2bking_release_system_product\""));
  assert.ok(source.includes("wp_nonce_field('b2bking_release_system_product_'"));
  assert.ok(source.includes("check_admin_referer('b2bking_release_system_product_'"));
  assert.doesNotMatch(source, /function\\s+b2bking_release_system_product\\s*\\(/);
  assert.doesNotMatch(source, /array\\(\\$this,\\s*'b2bking_release_system_product'\\)/);
});
