'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const read = (relativePath) => fs.readFileSync(
  path.resolve(__dirname, relativePath),
  'utf8'
);

const helperSource = read('../../includes/class-b2bking-global-helper.php');
const coreSource = read('../../includes/class-b2bking.php');
const adminSource = read('../../admin/class-b2bking-admin.php');
const publicSource = read('../../public/class-b2bking-public.php');
const dynamicRulesSource = read('../../public/class-b2bking-dynamic-rules.php');
const conditionsSource = read('../../includes/components/class-b2bking-dynamic-rule-conditions.php');
const groupRulesSource = read('../../modules/group-rules/class-group-rules-pro.php');

test('renamed global helper methods use CodeMatrix names across consumers', () => {
  assert.match(helperSource, /function\s+codematrix_b2b_wc_get_price_to_display\s*\(/);
  assert.match(helperSource, /function\s+codematrix_b2b_has_taxonomy\s*\(/);
  assert.match(helperSource, /function\s+codematrix_b2b_clear_rules_caches\s*\(/);
  assert.match(helperSource, /function\s+codematrix_b2b_sync_wpml_product_meta_change\s*\\(/);
  assert.match(helperSource, /function\s+codematrix_b2b_sync_wpml_product_meta\s*\\(/);
  assert.match(helperSource, /function\s+codematrix_b2b_sync_wpml_variation_meta\s*\\(/);
  assert.match(helperSource, /function\s+codematrix_b2b_sync_wpml_completed_translation\s*\\(/);
  assert.doesNotMatch(helperSource, /function\s+sync_wpml_(?:product_meta_change|product_meta|variation_meta|completed_translation)\s*\\(/);
  assert.doesNotMatch(coreSource, /['\"]sync_wpml_(?:product_meta_change|product_meta|variation_meta|completed_translation)['\"]/);
  for (const method of ['codematrix_b2b_sync_wpml_product_meta_change', 'codematrix_b2b_sync_wpml_product_meta', 'codematrix_b2b_sync_wpml_variation_meta', 'codematrix_b2b_sync_wpml_completed_translation']) {
    assert.ok(coreSource.includes(method));
  }
  assert.match(coreSource, /function\s+codematrix_b2b_clear_rules_caches\s*\(/);

  for (const source of [coreSource, helperSource, publicSource, dynamicRulesSource]) {
    assert.doesNotMatch(source, /b2bking\(\)->wc_get_price_to_display\s*\(/);
  }

  for (const source of [coreSource, dynamicRulesSource, conditionsSource]) {
    assert.doesNotMatch(source, /b2bking\(\)->has_taxonomy\s*\(/);
    assert.ok(source.includes('codematrix_b2b_has_taxonomy'));
  }

  for (const source of [coreSource, adminSource, publicSource, groupRulesSource]) {
    assert.doesNotMatch(source, /b2bking\(\)->clear_rules_caches\s*\(/);
    assert.ok(source.includes('codematrix_b2b_clear_rules_caches'));
  }

  assert.ok(coreSource.includes("array($this, 'codematrix_b2b_clear_rules_caches')"));
  assert.ok(coreSource.includes("'wp_ajax_clear_rules_caches'"));
  assert.ok(publicSource.includes('wc_get_price_to_display('));
  assert.ok(dynamicRulesSource.includes('wc_get_price_to_display('));
});
