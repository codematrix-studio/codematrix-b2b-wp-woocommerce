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

test('agent and dynamic-price helpers use CodeMatrix names in Public and Core', () => {
  const mappings = [
    ['check_user_is_agent_with_access', 'codematrix_b2b_check_user_is_agent_with_access', 5, 5],
    ['get_current_agent_id', 'codematrix_b2b_get_current_agent_id', 4, 4],
    ['dynamic_replace_prices_with_quotes', 'codematrix_b2b_dynamic_replace_prices_with_quotes', 13, 6]
  ];

  for (const [legacyMethod, currentMethod, publicCount, coreCount] of mappings) {
    assert.match(publicSource, new RegExp('function\\s+' + currentMethod + '\\s*\\('));
    assert.match(coreSource, new RegExp('function\\s+' + currentMethod + '\\s*\\('));
    assert.equal(publicSource.split(currentMethod).length - 1, publicCount);
    assert.equal(coreSource.split(currentMethod).length - 1, coreCount);
    const stale = new RegExp('(?<![A-Za-z0-9_])' + legacyMethod + '(?![A-Za-z0-9_])');
    assert.equal(stale.test(publicSource), false, 'Stale Public method: ' + legacyMethod);
    assert.equal(stale.test(coreSource), false, 'Stale Core method: ' + legacyMethod);
  }
});

test('purchase-order rename helper keeps its Public internal calls synchronized', () => {
  const currentMethod = 'codematrix_b2b_dynamic_rename_purchase_order_method';
  assert.match(publicSource, new RegExp('function\\s+' + currentMethod + '\\s*\\('));
  assert.equal(publicSource.split(currentMethod).length - 1, 3);
  assert.equal(
    new RegExp('(?<![A-Za-z0-9_])dynamic_rename_purchase_order_method(?![A-Za-z0-9_])').test(publicSource),
    false
  );
});
