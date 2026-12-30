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

test('Public account and registration helpers use CodeMatrix names across Core consumers', () => {
  const mappings = [
    ['b2bking_approval_pending_frontend_text', 'codematrix_b2b_approval_pending_frontend_text'],
    ['b2bking_registration_file_upload_failed_notice', 'codematrix_b2b_registration_file_upload_failed_notice'],
    ['b2bking_internal_bulkorder_shortcode', 'codematrix_b2b_internal_bulkorder_shortcode'],
    ['get_all_subaccounts', 'codematrix_b2b_get_all_subaccounts'],
    ['b2bking_init_set_excluded_categories', 'codematrix_b2b_init_set_excluded_categories']
  ];

  for (const [legacyMethod, currentMethod] of mappings) {
    assert.match(publicSource, new RegExp('function\\s+' + currentMethod + '\\s*\\('));
    assert.doesNotMatch(publicSource, new RegExp('function\\s+' + legacyMethod + '\\s*\\('));
    assert.equal(new RegExp('(?<![A-Za-z0-9_])' + legacyMethod + '(?![A-Za-z0-9_])').test(publicSource), false);
  }

  assert.match(coreSource, /codematrix_b2b_get_all_subaccounts\s*\(/);
  assert.doesNotMatch(coreSource, /(?<![A-Za-z0-9_])get_all_subaccounts\s*\(/);

  assert.ok(publicSource.includes("get_option( 'b2bking_approval_pending_frontend_text_setting', '' )"));
  assert.ok(!publicSource.includes("get_option( 'codematrix_b2b_approval_pending_frontend_text_setting', '' )"));
});
