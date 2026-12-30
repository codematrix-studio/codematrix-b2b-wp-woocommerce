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
  const publicMethods = [
    'approval_pending_frontend_text',
    'registration_file_upload_failed_notice',
    'internal_bulkorder_shortcode',
    'get_all_subaccounts',
    'init_set_excluded_categories'
  ];

  for (const method of publicMethods) {
    const currentMethod = 'codematrix_b2b_' + method;
    const legacyMethod = 'b2bking_' + method;
    assert.match(publicSource, new RegExp('function\\s+' + currentMethod + '\\s*\\('));
    assert.doesNotMatch(publicSource, new RegExp('function\\s+' + legacyMethod + '\\s*\\('));
    assert.ok(publicSource.includes(currentMethod));
  }

  assert.match(coreSource, /codematrix_b2b_get_all_subaccounts\s*\(/);
  assert.doesNotMatch(coreSource, /get_all_subaccounts\s*\(/);
});
