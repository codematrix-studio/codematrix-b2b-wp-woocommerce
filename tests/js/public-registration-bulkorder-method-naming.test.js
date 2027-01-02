'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../public/class-b2bking-public.php'),
  'utf8'
);

test('Public registration and bulk-order helpers use CodeMatrix method names', () => {
  const mappings = [
    ['b2bking_approval_pending_frontend_text', 'codematrix_b2b_approval_pending_frontend_text', 3],
    ['b2bking_registration_file_upload_failed_notice', 'codematrix_b2b_registration_file_upload_failed_notice', 5],
    ['b2bking_internal_bulkorder_shortcode', 'codematrix_b2b_internal_bulkorder_shortcode', 6],
    ['b2bking_init_set_excluded_categories', 'codematrix_b2b_init_set_excluded_categories', 2]
  ];

  for (const [legacyMethod, currentMethod, expectedOccurrences] of mappings) {
    assert.match(source, new RegExp(String.raw`function\s+${currentMethod}\s*\(`));
    assert.equal(source.split(currentMethod).length - 1, expectedOccurrences);
    assert.doesNotMatch(source, new RegExp(String.raw`(?<![A-Za-z0-9_])${legacyMethod}(?![A-Za-z0-9_])`));
  }

  assert.ok(source.includes('$this->codematrix_b2b_init_set_excluded_categories();'));
  assert.ok(source.includes("add_shortcode('b2bking_bulkorder'"));
  assert.ok(source.includes("add_shortcode('b2bking_variations_table'"));
  assert.ok(source.includes("do_action( 'b2bking_registration_file_upload_failed'"));
});


const blocksCheckoutSource = fs.readFileSync(
  path.resolve(__dirname, '../../includes/blocks/class-b2bking-blocks-checkout-fields-registration.php'),
  'utf8'
);

test('Blocks checkout registers the renamed public order-meta callback', () => {
  assert.match(source, /function\\s+codematrix_b2b_add_custom_fields_to_order_meta\\s*\\(/);
  assert.match(
    blocksCheckoutSource,
    /array\\(\\s*'B2bking_Public'\\s*,\\s*'codematrix_b2b_add_custom_fields_to_order_meta'\\s*\\)/
  );
  assert.doesNotMatch(blocksCheckoutSource, /'B2bking_Public'\\s*,\\s*'b2bking_add_custom_fields_to_order_meta'/);
});
