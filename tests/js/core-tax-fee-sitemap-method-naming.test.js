'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const coreSource = fs.readFileSync(
  path.resolve(__dirname, '../../includes/class-b2bking.php'),
  'utf8'
);

test('Core tax, fee, order-pay and sitemap helpers use CodeMatrix method names', () => {
  const mappings = [
    ['b2bking_get_tax_display_override', 'codematrix_b2b_get_tax_display_override'],
    ['add_gateways_fees', 'codematrix_b2b_add_gateways_fees'],
    ['remove_fees', 'codematrix_b2b_remove_fees'],
    ['get_products_hidden_from_public_sitemaps', 'codematrix_b2b_get_products_hidden_from_public_sitemaps']
  ];

  for (const [legacyMethod, currentMethod] of mappings) {
    assert.match(coreSource, new RegExp('function\\s+' + currentMethod + '\\s*\\('));
    assert.doesNotMatch(coreSource, new RegExp('function\\s+' + legacyMethod + '\\s*\\('));
    assert.equal(new RegExp('(?<![A-Za-z0-9_])' + legacyMethod + '(?![A-Za-z0-9_])').test(coreSource), false);
  }

  assert.match(coreSource, /function\s+codematrix_b2b_woocommerce_order_pay\s*\(/);
  assert.match(coreSource, /\$this->codematrix_b2b_woocommerce_order_pay\s*\(/);
  assert.doesNotMatch(coreSource, /function\s+woocommerce_order_pay\s*\(/);
  assert.doesNotMatch(coreSource, /\$this->woocommerce_order_pay\s*\(/);
  assert.ok(coreSource.includes('$woocommerce_order_pay = ob_get_clean();'));
});
