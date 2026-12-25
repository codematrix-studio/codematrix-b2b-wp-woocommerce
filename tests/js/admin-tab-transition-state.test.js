'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../admin/assets/js/admin.js'),
  'utf8'
);

test('admin tab transition keeps a reassignable previous segment reference', () => {
  assert.match(source, /let previous = \$\('\.ui\.tab\.segment\.active'\)/);
  assert.match(source, /previous = current/);
});
