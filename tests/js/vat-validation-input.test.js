'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const php = fs.readFileSync(
  path.resolve(__dirname, '../../includes/class-b2bking.php'),
  'utf8'
);

function methodBody(name, nextName) {
  const start = php.indexOf('function ' + name + '(');
  const end = php.indexOf('function ' + nextName + '(', start + 1);
  assert.notEqual(start, -1, 'Missing method: ' + name);
  assert.notEqual(end, -1, 'Missing next method: ' + nextName);
  return php.slice(start, end);
}

test('VAT validation accepts only scalar inputs and bounds their length', () => {
  const handler = methodBody('b2bkingvalidatevat', 'b2bkingapproveuser');
  assert.match(handler, /is_scalar\( \$_POST\['vat'\] \)/);
  assert.match(handler, /is_scalar\( \$_POST\['country'\] \)/);
  assert.match(handler, /strlen\( \$vat_number_inputted \) > 64/);
  assert.match(handler, /strlen\( \$country_inputted \) > 64/);
});

test('VAT validation handles missing WooCommerce country services without a PHP fatal', () => {
  const handler = methodBody('b2bkingvalidatevat', 'b2bkingapproveuser');
  assert.match(handler, /! function_exists\( 'WC' \) \|\| ! WC\(\) \|\| ! isset\( WC\(\)->countries \)/);
  assert.match(handler, /echo 'invalid';\s*exit\(\);/);
});
