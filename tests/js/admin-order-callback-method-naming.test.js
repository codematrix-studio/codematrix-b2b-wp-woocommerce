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
const publicSource = read('../../public/class-b2bking-public.php');

test('order and billing callbacks use CodeMatrix method names without changing WooCommerce hooks', () => {
  const adminMappings = [
    ['b2bking_add_new_order_admin_list_column', 'codematrix_b2b_add_new_order_admin_list_column'],
    ['b2bking_add_new_order_admin_list_column_content', 'codematrix_b2b_add_new_order_admin_list_column_content'],
    ['b2bking_shop_order_custom_columns', 'codematrix_b2b_shop_order_custom_columns'],
    ['b2bking_admin_shop_order_edit_columns', 'codematrix_b2b_admin_shop_order_edit_columns']
  ];

  for (const [legacyMethod, currentMethod] of adminMappings) {
    assert.match(adminSource, new RegExp(String.raw`function\s+${currentMethod}\s*\(`));
    assert.equal((adminSource.match(new RegExp(String.raw`function\s+${currentMethod}\s*\(`, 'g')) || []).length, 1);
    assert.ok(adminSource.includes("'" + currentMethod + "'"));
    assert.doesNotMatch(adminSource, new RegExp(String.raw`function\s+${legacyMethod}\s*\(`));
    assert.ok(!adminSource.includes("'" + legacyMethod + "'"));
  }

  const billingMethod = 'codematrix_b2b_custom_woocommerce_billing_fields';
  assert.match(adminSource, new RegExp(String.raw`function\s+${billingMethod}\s*\(`));
  assert.match(publicSource, new RegExp(String.raw`function\s+${billingMethod}\s*\(`));
  assert.equal((adminSource.match(/function\s+codematrix_b2b_custom_woocommerce_billing_fields\s*\(/g) || []).length, 1);
  assert.equal((publicSource.match(/function\s+codematrix_b2b_custom_woocommerce_billing_fields\s*\(/g) || []).length, 1);
  assert.ok(adminSource.includes("'" + billingMethod + "'"));
  assert.ok(publicSource.includes("'" + billingMethod + "'"));
  assert.ok(!adminSource.includes("'b2bking_custom_woocommerce_billing_fields'"));
  assert.ok(!publicSource.includes("'b2bking_custom_woocommerce_billing_fields'"));
  const billingBlocksMethod = 'codematrix_b2b_custom_woocommerce_billing_fields_blocks';
  assert.match(publicSource, new RegExp('function\\s+' + billingBlocksMethod + '\\s*\\('));
  assert.equal(publicSource.split(billingBlocksMethod).length - 1, 2);
  assert.ok(!publicSource.includes("'b2bking_custom_woocommerce_billing_fields_blocks'"));

  for (const hook of [
    'woocommerce_admin_billing_fields',
    'woocommerce_billing_fields',
    'manage_edit-shop_order_columns',
    'manage_woocommerce_page_wc-orders_columns',
    'manage_shop_order_posts_custom_column',
    'manage_woocommerce_page_wc-orders_custom_column'
  ]) {
    assert.ok(adminSource.includes(hook) || publicSource.includes(hook), 'Missing platform hook: ' + hook);
  }

  assert.ok(adminSource.includes("apply_filters( 'b2bking_edit_shop_order_columns', $columns )"));
});
