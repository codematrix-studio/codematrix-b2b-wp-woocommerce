'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../includes/class-b2bking.php'),
  'utf8'
);

const start = source.indexOf('function codematrix_b2b_admin_customers_ajax305(){');
const end = source.indexOf('\n \t// Update conversation with user message meta', start);
assert.notEqual(start, -1, 'Missing Customers AJAX handler');
assert.notEqual(end, -1, 'Missing end of Customers AJAX handler');
const handler = source.slice(start, end);

test('Customers AJAX pagination validates scalar input and prevents zero-length division', () => {
  assert.match(handler, /isset\( \$_POST\['start'\] \) && is_scalar\( \$_POST\['start'\] \)/);
  assert.match(handler, /isset\( \$_POST\['length'\] \) && is_scalar\( \$_POST\['length'\] \)/);
  assert.match(handler, /\$length = \$length_input > 0 \? min\( 100, \$length_input \) : 10/);
  assert.match(handler, /\$pagenr = \(int\) floor\( \$start \/ \$length \) \+ 1/);
  assert.match(handler, /isset\( \$_POST\['search'\] \) && is_array\( \$_POST\['search'\] \)/);
  assert.match(handler, /is_scalar\( \$_POST\['search'\]\['value'\] \)/);
});

test('Customers search de-duplicates users with constant-time ID lookups', () => {
  assert.match(handler, /\$user_id = \(int\) \$user->ID/);
  assert.match(handler, /isset\( \$seen_ids\[ \$user_id \] \)/);
  assert.match(handler, /\$seen_ids\[ \$user_id \] = true/);
  assert.doesNotMatch(handler, /in_array\(\s*\$user->ID\s*,\s*\$seen_ids/);
});
