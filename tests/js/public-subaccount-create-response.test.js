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

function extractSubaccountCreateResponseHandler() {
  const clickMarker = "if (!event.target.closest('.b2bking_subaccounts_new_account_container_content_bottom_button')) return;";
  const start = source.indexOf('.then(function(response) {', source.indexOf(clickMarker));
  assert.notEqual(start, -1, 'Subaccount creation response handler must exist');

  const bodyStart = source.indexOf('{', start) + 1;
  const endMarker = '\n\t\t\t\t})\n\t\t\t\t.catch(function(error) {';
  const bodyEnd = source.indexOf(endMarker, bodyStart);
  assert.notEqual(bodyEnd, -1, 'Subaccount response handler must end before its error callback');

  return source.slice(bodyStart, bodyEnd);
}

function createHarness() {
  const output = {
    validationMessage: '',
    restoredButton: '',
    redirect: '',
    consoleLogs: []
  };

  const context = {
    buttonoriginal: '<button>Создать</button>',
    b2bking_display_settings: {
      newSubaccountAccountError: 'Ошибка создания учётной записи:',
      newSubaccountMaximumSubaccountsError: 'Достигнут лимит субаккаунтов.',
      subaccountsurl: '/my-account/subaccounts/'
    },
    window: {
      location: ''
    },
    console: {
      log(...args) {
        output.consoleLogs.push(args);
      }
    },
    $(selector) {
      if (selector === '.b2bking_subaccounts_new_account_container_content_bottom_validation_errors') {
        return {
          html(value) {
            output.validationMessage = value;
          }
        };
      }
      if (selector === '.b2bking_subaccounts_new_account_container_content_bottom_button') {
        return {
          html(value) {
            output.restoredButton = value;
          }
        };
      }
      throw new Error('Unexpected selector: ' + selector);
    }
  };

  const handlerBody = extractSubaccountCreateResponseHandler();
  const handler = vm.runInNewContext('(function(response) {' + handlerBody + '\n})', context);

  return {
    output,
    handle(response) {
      handler(response);
      output.redirect = context.window.location;
    }
  };
}

test('the maximum-subaccounts response uses its dedicated validation message', () => {
  const harness = createHarness();

  harness.handle('error_maximum_subaccounts');

  assert.equal(harness.output.validationMessage, 'Достигнут лимит субаккаунтов.');
  assert.equal(harness.output.restoredButton, '<button>Создать</button>');
  assert.equal(harness.output.redirect, '');
});

test('other server errors retain the generic subaccount-creation message', () => {
  const harness = createHarness();

  harness.handle('error_bad_username');

  assert.equal(harness.output.validationMessage, 'Ошибка создания учётной записи: bad_username');
  assert.equal(harness.output.restoredButton, '<button>Создать</button>');
  assert.equal(harness.output.redirect, '');
});

test('the subaccount creation response handler does not log server error contents', () => {
  const harness = createHarness();

  harness.handle('error_bad_username');

  assert.deepEqual(harness.output.consoleLogs, []);
});

test('a successful subaccount creation still redirects to the subaccounts endpoint', () => {
  const harness = createHarness();

  harness.handle('success');

  assert.equal(harness.output.redirect, '/my-account/subaccounts/');
  assert.equal(harness.output.validationMessage, '');
  assert.equal(harness.output.restoredButton, '');
});

test('custom subaccount field values are not written to the browser console', () => {
  const updateStart = source.indexOf('// On clicking "Update subaccount"');
  const returnStart = source.indexOf('// Возврат к списку субаккаунтов из формы редактирования.', updateStart);
  assert.notEqual(updateStart, -1);
  assert.notEqual(returnStart, -1);

  const updateBlock = source.slice(updateStart, returnStart);
  assert.equal(updateBlock.includes('console.log(value)'), false);
});
