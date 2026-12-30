'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const adminSource = fs.readFileSync(
  path.resolve(__dirname, '../../admin/class-b2bking-admin.php'),
  'utf8'
);
const coreSource = fs.readFileSync(
  path.resolve(__dirname, '../../includes/class-b2bking.php'),
  'utf8'
);

test('visibility callbacks use CodeMatrix method names and preserve WordPress/WPML hooks', () => {
  const adminMappings = [
    ['b2bking_page_visibility_metabox', 'codematrix_b2b_page_visibility_metabox'],
    ['b2bking_page_visibility_metabox_content', 'codematrix_b2b_page_visibility_metabox_content'],
    ['b2bking_sync_wpml_category_visibility_meta', 'codematrix_b2b_sync_wpml_category_visibility_meta'],
    ['b2bking_sync_wpml_product_visibility_meta', 'codematrix_b2b_sync_wpml_product_visibility_meta']
  ];

  for (const [legacyMethod, currentMethod] of adminMappings) {
    assert.match(adminSource, new RegExp('function\\s+' + currentMethod + '\\s*\\('));
    assert.doesNotMatch(adminSource, new RegExp('function\\s+' + legacyMethod + '\\s*\\('));
    assert.ok(adminSource.includes(currentMethod));
  }

  assert.match(coreSource, /function\s+codematrix_b2b_general_visibility_blocks_parse_query\s*\(/);
  assert.ok(coreSource.includes("array($this, 'codematrix_b2b_general_visibility_blocks_parse_query')"));

  assert.ok(adminSource.includes("array($this, 'codematrix_b2b_page_visibility_metabox')"));
  assert.ok(adminSource.includes("'add_meta_boxes'"));
  assert.ok(coreSource.includes("'parse_query'"));
  assert.ok(adminSource.includes("'b2bking_sync_wpml_category_visibility_meta'"));
  assert.ok(adminSource.includes("'b2bking_sync_wpml_product_visibility_meta'"));
});
