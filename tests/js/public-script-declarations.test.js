'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../public/assets/js/public.js'),
  'utf8'
);

const accountingSubtotalHelpers = source.split('function b2bking_get_vat()')[0];

test('accounting subtotal helper state uses block-scoped declarations', () => {
  assert.doesNotMatch(accountingSubtotalHelpers, /\\bvar\\s+[A-Za-z_$][\\w$]*/);
  for (const name of [
    'b2bking_accountingsubtotals_timers',
    'b2bking_accountingsubtotals_request_ids',
    'b2bking_accountingsubtotals_scope_ids'
  ]) {
    assert.match(accountingSubtotalHelpers, new RegExp('const ' + name + ' ='));
  }
  assert.match(
    accountingSubtotalHelpers,
    /let b2bking_accountingsubtotals_next_scope_id =/
  );
});
