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
const coreSource = read('../../includes/class-b2bking.php');
const helperSource = read('../../includes/class-b2bking-global-helper.php');
const dynamicRulesSource = read('../../modules/dynamic-rules/class-dynamic-rules-pro.php');
const runtimeSmoke = read('../runtime/wp-smoke.php');

test('rule calculation and product-list helpers use CodeMatrix names across all consumers', () => {
  const methods = [
    'append_saved_rule_terms',
    'calculate_rule_numbers_database',
    'refresh_minmaxmultiple_rules_products',
    'build_minmaxmultiple_products_string',
    'get_all_products_in_category_list'
  ];

  for (const method of methods) {
    const currentMethod = 'codematrix_b2b_' + method;
    const legacyMethod = 'b2bking_' + method;
    assert.match(adminSource, new RegExp('function\\s+' + currentMethod + '\\s*\\('));
    assert.doesNotMatch(adminSource, new RegExp('function\\s+' + legacyMethod + '\\s*\\('));
    assert.ok(adminSource.includes(currentMethod));
  }

  const currentStaticCall = 'B2bking_Admin::codematrix_b2b_calculate_rule_numbers_database()';
  assert.ok(coreSource.includes(currentStaticCall));
  assert.ok(helperSource.includes(currentStaticCall));
  assert.ok(dynamicRulesSource.includes(currentStaticCall));
  assert.ok(runtimeSmoke.includes(currentStaticCall));
  assert.ok(!coreSource.includes('B2bking_Admin::b2bking_calculate_rule_numbers_database()'));
  assert.ok(!helperSource.includes('B2bking_Admin::b2bking_calculate_rule_numbers_database()'));
  assert.ok(!dynamicRulesSource.includes('B2bking_Admin::b2bking_calculate_rule_numbers_database()'));
  assert.ok(!runtimeSmoke.includes('B2bking_Admin::b2bking_calculate_rule_numbers_database()'));
});
