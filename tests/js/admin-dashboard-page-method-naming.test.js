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

test('dashboard page renderer uses one CodeMatrix method across Admin and Core', () => {
  const method = 'codematrix_b2b_dashboard_page_content';
  assert.match(adminSource, new RegExp('function\\s+' + method + '\\s*\\('));
  assert.equal(adminSource.split(method).length - 1, 2);
  assert.equal(coreSource.split(method).length - 1, 1);
  const legacy = /(?<![A-Za-z0-9_])b2bking_dashboard_page_content(?![A-Za-z0-9_])/;
  assert.equal(legacy.test(adminSource), false);
  assert.equal(legacy.test(coreSource), false);
});
