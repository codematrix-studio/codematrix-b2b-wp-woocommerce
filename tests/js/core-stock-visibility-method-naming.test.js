'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const coreSource = fs.readFileSync(
  path.resolve(__dirname, '../../includes/class-b2bking.php'),
  'utf8'
);

test('Core stock and visibility helpers use CodeMatrix names and preserve WooCommerce stock hooks', () => {
  const methods = [
    'get_visibility_set_transient_live',
    'get_visibility_set_transient',
    'b2bking_direct_update_product_stock',
    'b2bking_update_product_stock',
    'b2bking_get_quantity_in_cart',
    'b2bking_get_stock_quantity_addable_self',
    'b2bking_increase_stock_levels',
    'b2bking_reduce_stock_levels',
    'b2bking_trigger_stock_change_notifications'
  ];

  for (const legacyMethod of methods) {
    const currentMethod = 'codematrix_b2b_' + legacyMethod.replace(/^b2bking_/, '');
    assert.match(coreSource, new RegExp('function\\s+' + currentMethod + '\\s*\\('));
    assert.doesNotMatch(coreSource, new RegExp('function\\s+' + legacyMethod + '\\s*\\('));
    assert.equal(new RegExp('(?<![A-Za-z0-9_])' + legacyMethod + '(?![A-Za-z0-9_])').test(coreSource), false);
  }

  for (const hook of [
    'woocommerce_updated_product_stock',
    'woocommerce_variation_before_set_stock',
    'woocommerce_product_before_set_stock',
    'woocommerce_restore_order_stock',
    'woocommerce_reduce_order_stock',
    'woocommerce_can_reduce_order_stock',
    'woocommerce_order_item_quantity'
  ]) {
    assert.ok(coreSource.includes("'" + hook + "'"), 'Missing WooCommerce stock hook: ' + hook);
  }
});
