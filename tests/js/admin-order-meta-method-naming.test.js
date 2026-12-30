'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const adminSource = fs.readFileSync(
  path.resolve(__dirname, '../../admin/class-b2bking-admin.php'),
  'utf8'
);

test('order-meta callbacks use CodeMatrix method names and preserve platform hooks', () => {
  const mappings = [
    ['woocommerce_process_shop_order', 'codematrix_b2b_woocommerce_process_shop_order'],
    ['get_filter_shop_order_meta', 'codematrix_b2b_get_filter_shop_order_meta'],
    ['shop_order_meta_search_fields', 'codematrix_b2b_shop_order_meta_search_fields'],
    ['process_admin_shop_order_marketing_by_meta', 'codematrix_b2b_process_admin_shop_order_marketing_by_meta'],
    ['display_admin_shop_order_by_meta_filter', 'codematrix_b2b_display_admin_shop_order_by_meta_filter']
  ];

  for (const [legacyMethod, currentMethod] of mappings) {
    assert.match(adminSource, new RegExp('function\\s+' + currentMethod + '\\s*\\('));
    assert.doesNotMatch(adminSource, new RegExp('function\\s+' + legacyMethod + '\\s*\\('));
    assert.ok(!adminSource.includes("'" + legacyMethod + "'"));
    assert.ok(adminSource.includes(currentMethod));
  }

  assert.ok(adminSource.includes("'woocommerce_process_shop_order_meta'"));
  assert.ok(adminSource.includes("'restrict_manage_posts'"));
  assert.ok(adminSource.includes("'woocommerce_order_list_table_restrict_manage_orders'"));
  assert.ok(adminSource.includes("'woocommerce_order_list_table_prepare_items_query_args'"));
  assert.ok(adminSource.includes("'woocommerce_shop_order_search_fields'"));
});
