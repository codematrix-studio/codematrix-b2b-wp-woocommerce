'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const read = (relativePath) => fs.readFileSync(
  path.resolve(__dirname, relativePath),
  'utf8'
);

const publicSource = read('../../public/class-b2bking-public.php');
const coreSource = read('../../includes/class-b2bking.php');
const helperSource = read('../../includes/class-b2bking-global-helper.php');
const runtimeSmoke = read('../runtime/wp-smoke.php');

test('offer, account endpoint and user-list helpers use CodeMatrix names across consumers', () => {
  const declarations = [
    [publicSource, 'codematrix_b2b_get_all_offer_products_integrations'],
    [coreSource, 'codematrix_b2b_get_all_offer_products_integrations'],
    [helperSource, 'codematrix_b2b_get_all_offer_products_integrations'],
    [publicSource, 'codematrix_b2b_user_has_offer_in_cart'],
    [coreSource, 'codematrix_b2b_user_has_offer_in_cart'],
    [publicSource, 'codematrix_b2b_user_is_in_list'],
    [coreSource, 'codematrix_b2b_user_is_in_list'],
    [publicSource, 'codematrix_b2b_custom_endpoints'],
    [publicSource, 'codematrix_b2b_account_endpoints']
  ];

  for (const [source, method] of declarations) {
    assert.match(source, new RegExp('function\\s+' + method + '\\s*\\('));
  }

  assert.ok(coreSource.includes('B2bking_Public::codematrix_b2b_account_endpoints()'));
  assert.ok(coreSource.includes('B2bking_Public::codematrix_b2b_custom_endpoints()'));
  assert.ok(runtimeSmoke.includes('b2bking()->codematrix_b2b_user_is_in_list('));
  assert.ok(coreSource.includes("get_option('b2bking_account_endpoints_flushed'"));
  assert.ok(coreSource.includes("update_option('b2bking_account_endpoints_flushed'"));
  assert.ok(helperSource.includes("delete_option('b2bking_account_endpoints_flushed')"));
  assert.ok(coreSource.includes("b2bking_account_endpoints_flushed"));
  assert.ok(helperSource.includes("b2bking_account_endpoints_flushed"));
  assert.equal(coreSource.includes('codematrix_b2b_account_endpoints_flushed'), false);
  assert.equal(helperSource.includes('codematrix_b2b_account_endpoints_flushed'), false);

  for (const [source, legacy] of [
    [publicSource, 'get_all_offer_products_integrations'],
    [coreSource, 'get_all_offer_products_integrations'],
    [helperSource, 'get_all_offer_products_integrations'],
    [publicSource, 'user_has_offer_in_cart'],
    [coreSource, 'user_has_offer_in_cart'],
    [publicSource, 'b2bking_user_is_in_list'],
    [coreSource, 'b2bking_user_is_in_list'],
    [publicSource, 'b2bking_custom_endpoints'],
    [publicSource, 'b2bking_account_endpoints']
  ]) {
    assert.equal(new RegExp('(?<![A-Za-z0-9_])' + legacy + '(?![A-Za-z0-9_])').test(source), false, 'Stale method reference: ' + legacy);
  }
});
