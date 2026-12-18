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

function extractQuoteRequiredFieldsValidation() {
  const startMarker = '// Validate quote request fields using native form controls.';
  const endMarker = "\n\t\t\tif (empty === 'no'){";
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Native quote required-field validation must exist');
  const end = source.indexOf(endMarker, start);
  assert.notEqual(end, -1, 'Quote required-field validation boundary must exist');
  return source.slice(start, end);
}

function createField(value = '') {
  return {
    value,
    checked: false,
    required: false,
    validityChecks: 0,
    reportValidity() {
      this.validityChecks += 1;
      return false;
    }
  };
}

function runValidation({ fields = {}, checkboxGroups = {} } = {}) {
  const timers = [];
  const lookups = [];
  const validation = extractQuoteRequiredFieldsValidation();
  const document = {
    getElementById(id) {
      lookups.push(id);
      return Object.prototype.hasOwnProperty.call(fields, id) ? fields[id] : null;
    },
    querySelectorAll(selector) {
      return Object.prototype.hasOwnProperty.call(checkboxGroups, selector)
        ? checkboxGroups[selector]
        : [];
    }
  };

  const empty = vm.runInNewContext(
    '(function() {\n' + validation + '\nreturn empty;\n})()',
    {
      document,
      setTimeout(callback, delay) {
        timers.push({ callback, delay });
      }
    }
  );

  return { empty, fields, timers, lookups };
}

test('quote required-field validation uses native DOM without jQuery', () => {
  const validation = extractQuoteRequiredFieldsValidation();

  assert.match(validation, /document\.getElementById\('b2bking_request_custom_quote_name'\)/);
  assert.match(validation, /document\.getElementById\('b2bking_request_custom_quote_email'\)/);
  assert.match(validation, /document\.getElementById\('b2bking_quote_required_ids'\)/);
  assert.match(validation, /document\.querySelectorAll\('input\[name\^=/);
  assert.match(validation, /Array\.prototype\.some\.call\(checkboxFields/);
  assert.doesNotMatch(validation, /\$\s*\(|\bjQuery\s*\(/);
});

test('empty quote name and email fields are reported and their required flags are restored', () => {
  const name = createField('');
  const email = createField('');
  const result = runValidation({
    fields: {
      b2bking_request_custom_quote_name: name,
      b2bking_request_custom_quote_email: email
    }
  });

  assert.equal(result.empty, 'yes');
  assert.equal(name.required, true);
  assert.equal(email.required, true);
  assert.equal(name.validityChecks, 1);
  assert.equal(email.validityChecks, 1);
  assert.equal(result.timers.length, 2);
  assert.deepEqual(result.timers.map(timer => timer.delay), [800, 800]);

  result.timers.forEach(timer => timer.callback());
  assert.equal(name.required, false);
  assert.equal(email.required, false);
});

test('required checkbox groups pass when any option is checked', () => {
  const first = createField();
  const second = createField();
  second.checked = true;
  const selector = 'input[name^="b2bking_custom_field_12_option_"]';
  const result = runValidation({
    fields: {
      b2bking_quote_required_ids: createField('12'),
      b2bking_field_12: createField('')
    },
    checkboxGroups: {
      [selector]: [first, second]
    }
  });

  assert.equal(result.empty, 'no');
  assert.equal(first.required, false);
  assert.equal(first.validityChecks, 0);
  assert.equal(result.fields.b2bking_field_12.validityChecks, 0);
});

test('an unchecked required checkbox group reports its first option only', () => {
  const first = createField();
  const second = createField();
  const selector = 'input[name^="b2bking_custom_field_13_option_"]';
  const result = runValidation({
    fields: {
      b2bking_quote_required_ids: createField('13'),
      b2bking_field_13: createField('')
    },
    checkboxGroups: {
      [selector]: [first, second]
    }
  });

  assert.equal(result.empty, 'yes');
  assert.equal(first.required, true);
  assert.equal(first.validityChecks, 1);
  assert.equal(second.required, false);
  assert.equal(second.validityChecks, 0);
  assert.equal(result.lookups.includes('b2bking_field_13'), false);

  result.timers.forEach(timer => timer.callback());
  assert.equal(first.required, false);
});

test('an empty required custom field is reported and its required flag is restored', () => {
  const customField = createField('');
  const result = runValidation({
    fields: {
      b2bking_quote_required_ids: createField('21'),
      b2bking_field_21: customField
    }
  });

  assert.equal(result.empty, 'yes');
  assert.equal(customField.required, true);
  assert.equal(customField.validityChecks, 1);
  assert.equal(result.timers.length, 1);
  result.timers[0].callback();
  assert.equal(customField.required, false);
});

test('missing optional quote form fields do not throw during validation', () => {
  const result = runValidation();

  assert.equal(result.empty, 'no');
  assert.deepEqual(result.timers, []);
});
