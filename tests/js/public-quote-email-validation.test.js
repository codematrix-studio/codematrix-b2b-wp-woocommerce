'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../public/assets/js/public.js'),
  'utf8'
);

function extractQuoteEmailValidator() {
  const startMarker = 'function validateEmail(email) {';
  const endMarker = '\n\t\tfunction quote_button_reset';
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Quote email validator must exist');

  const end = source.indexOf(endMarker, start);
  assert.notEqual(end, -1, 'Quote email validator must end before the button helpers');

  return source.slice(start, end);
}

function createHarness(field) {
  const output = { lookupIds: [], validityChecks: 0 };
  const context = {
    document: {
      getElementById(id) {
        output.lookupIds.push(id);
        return field;
      }
    }
  };

  const validator = vm.runInNewContext(
    '(' + extractQuoteEmailValidator() + ')',
    context
  );

  return {
    output,
    validate(email) {
      return validator(email);
    }
  };
}

test('quote requests accept a long top-level domain when the browser considers the email valid', () => {
  const email = 'buyer@example.museum';
  const field = {
    value: email,
    checkValidity() {
      harness.output.validityChecks += 1;
      return true;
    }
  };
  const harness = createHarness(field);

  assert.equal(harness.validate(email), true);
  assert.equal(harness.output.validityChecks, 1);
  assert.deepEqual(harness.output.lookupIds, ['b2bking_request_custom_quote_email']);
});

test('quote requests reject an email that fails native input validation', () => {
  const email = 'buyer@example.invalid';
  const field = {
    value: email,
    checkValidity() {
      harness.output.validityChecks += 1;
      return false;
    }
  };
  const harness = createHarness(field);

  assert.equal(harness.validate(email), false);
  assert.equal(harness.output.validityChecks, 1);
});

test('quote requests without a rendered email field keep the logged-in B2B flow', () => {
  const harness = createHarness(null);

  assert.equal(harness.validate(''), true);
  assert.equal(harness.output.validityChecks, 0);
});

test('quote requests do not validate a stale value that differs from the current email field', () => {
  const field = {
    value: 'buyer@example.com',
    checkValidity() {
      harness.output.validityChecks += 1;
      return true;
    }
  };
  const harness = createHarness(field);

  assert.equal(harness.validate('stale@example.com'), false);
  assert.equal(harness.output.validityChecks, 0);
});
