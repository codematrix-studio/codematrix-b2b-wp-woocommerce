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

test('adding an offer validates a published B2BKing offer and available cart', () => {
  const handler = methodBody('b2bkingaddoffer', 'codematrix_b2b_validate_credit_add_to_cart');
  assert.match(handler, /is_scalar\( \$_POST\['offer'\] \)/);
  assert.match(handler, /ctype_digit\( \$offer_input \)/);
  assert.match(handler, /'b2bking_offer' !== get_post_type\( \$offer_id \)/);
  assert.match(handler, /'publish' !== get_post_status\( \$offer_id \)/);
  assert.match(handler, /! function_exists\( 'WC' \) \|\| ! WC\(\) \|\| ! WC\(\)->cart/);
  assert.match(handler, /is_string\( \$offer_details \)/);
});

test('offer variation attributes accept only scalar names and values', () => {
  const handler = methodBody('b2bkingaddoffer', 'codematrix_b2b_validate_credit_add_to_cart');
  assert.match(handler, /isset\( \$_POST\['product_attributes'\] \) && is_array\( \$_POST\['product_attributes'\] \)/);
  assert.match(handler, /is_scalar\( \$attribute_name \) \|\| ! is_scalar\( \$attribute_value \)/);
  assert.match(handler, /sanitize_key\( \(string\) \$attribute_name \)/);
  assert.match(handler, /sanitize_text_field\( \(string\) \$attribute_value \)/);
});
