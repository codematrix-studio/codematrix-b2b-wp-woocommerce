'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const adminSource = fs.readFileSync(
  path.resolve(__dirname, '../../admin/class-b2bking-admin.php'),
  'utf8'
);

test('Admin metabox transport and security helpers use CodeMatrix names', () => {
  const mappings = [
    ['b2bking_product_form_transport_fields', 'codematrix_b2b_product_form_transport_fields'],
    ['b2bking_admin_metabox_security_fields', 'codematrix_b2b_admin_metabox_security_fields'],
    ['b2bking_verify_admin_metabox_save', 'codematrix_b2b_verify_admin_metabox_save'],
    ['b2bking_decode_compact_product_request', 'codematrix_b2b_decode_compact_product_request'],
    ['b2bking_guard_compact_product_request', 'codematrix_b2b_guard_compact_product_request']
  ];

  for (const [legacyMethod, currentMethod] of mappings) {
    assert.match(adminSource, new RegExp('function\\s+' + currentMethod + '\\s*\\('));
    assert.doesNotMatch(adminSource, new RegExp('function\\s+' + legacyMethod + '\\s*\\('));
    assert.ok(!adminSource.includes("'" + legacyMethod + "'"));
  }

  assert.ok(adminSource.includes("'edit_form_top'"));
  assert.ok(adminSource.includes("'save_post'"));
});
