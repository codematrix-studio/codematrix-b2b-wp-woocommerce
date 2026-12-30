'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const coreSource = fs.readFileSync(
  path.resolve(__dirname, '../../includes/class-b2bking.php'),
  'utf8'
);
const quoteTicketTest = fs.readFileSync(
  path.resolve(__dirname, './quote-turnstile-ticket.test.js'),
  'utf8'
);

test('Core page and quote helpers use CodeMatrix names without changing AJAX actions', () => {
  const methods = [
    'get_edit_post_type_page',
    'price_is_already_formatted',
    'is_login_page',
    'quote_turnstile_required',
    'validate_quote_ticket'
  ];

  for (const method of methods) {
    const currentMethod = 'codematrix_b2b_' + method;
    const legacyMethod = 'b2bking_' + method;
    assert.match(coreSource, new RegExp('function\\s+' + currentMethod + '\\s*\\('));
    assert.doesNotMatch(coreSource, new RegExp('function\\s+' + legacyMethod + '\\s*\\('));
    assert.equal(new RegExp('(?<![A-Za-z0-9_])' + legacyMethod + '(?![A-Za-z0-9_])').test(coreSource), false);
  }

  assert.ok(coreSource.includes("'wp_ajax_b2bkingquoteverify'"));
  assert.ok(coreSource.includes("'wp_ajax_b2kingquoteupload'") === false);
  assert.ok(coreSource.includes("'wp_ajax_b2bkingquoteupload'"));
  assert.ok(coreSource.includes("'wp_ajax_b2bkingrequestquotecart'"));
  assert.ok(quoteTicketTest.includes('codematrix_b2b_validate_quote_ticket'));
  assert.ok(!quoteTicketTest.includes('b2bking_validate_quote_ticket'));
});
