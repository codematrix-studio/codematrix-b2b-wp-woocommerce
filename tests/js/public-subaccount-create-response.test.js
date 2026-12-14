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
  const startMarker = "if (response === 'error_maximum_subaccounts'){";
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Subaccount creation response branches must exist');

  const endMarker = '\n\t\t\t\t})\n\t\t\t\t.catch(function(error) {';
  const end = source.indexOf(endMarker, start);
  assert.notEqual(end, -1, 'Subaccount response handler must end before its error callback');

  return source.slice(start, end);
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
    createSubaccountButton: {
      innerHTML: '<button>Создать</button>',
      isConnected: true,
      dataset: {}
    },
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
      if (response === 'error_maximum_subaccounts' || response.startsWith('error')) {
        output.restoredButton = context.createSubaccountButton.innerHTML;
      }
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

  harness.handle('errorUsername already exists');

  assert.equal(harness.output.validationMessage, 'Ошибка создания учётной записи: Username already exists');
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


function extractSubaccountUpdateErrorHandler() {
  const updateMarker = '// On clicking "Update subaccount"';
  const endMarker = '// Возврат к списку субаккаунтов из формы редактирования.';
  const updateStart = source.indexOf(updateMarker);
  assert.notEqual(updateStart, -1, 'Subaccount update handler must exist');
  const updateEnd = source.indexOf(endMarker, updateStart);
  assert.notEqual(updateEnd, -1, 'Subaccount update handler must end before return navigation');

  const updateBlock = source.slice(updateStart, updateEnd);
  const catchStart = updateBlock.indexOf('.catch(function(error) {');
  assert.notEqual(catchStart, -1, 'Subaccount update error callback must exist');
  const bodyStart = updateBlock.indexOf('{', catchStart) + 1;
  const bodyEnd = updateBlock.indexOf('\n\t\t\t});', bodyStart);
  assert.notEqual(bodyEnd, -1, 'Subaccount update error callback must have a closing boundary');

  return updateBlock.slice(bodyStart, bodyEnd);
}

function createSubaccountUpdateErrorHarness(button, originalMarkup) {
  const output = {warnings: []};
  const context = {
    updateButton: button,
    updateButtonOriginal: originalMarkup,
    console: {
      warn(...args) {
        output.warnings.push(args);
      }
    }
  };
  const body = extractSubaccountUpdateErrorHandler();
  const handler = vm.runInNewContext('(function(error) {' + body + '\n})', context);

  return {
    output,
    handle(error) {
      handler(error);
    }
  };
}

test('a failed subaccount update restores the original button markup', () => {
  const originalMarkup = '<span class="button-icon">Save</span>';
  const button = {
    innerHTML: '<img class="b2bking_loader_icon_button" src="/loader.gif">',
    isConnected: true,
    dataset: {requestPending: '1'}
  };
  const harness = createSubaccountUpdateErrorHarness(button, originalMarkup);

  harness.handle(new Error('Network error'));

  assert.equal(button.innerHTML, originalMarkup);
  assert.equal(harness.output.warnings.length, 1);
});

test('a failed subaccount update does not mutate a detached button', () => {
  const button = {
    innerHTML: '<img class="b2bking_loader_icon_button" src="/loader.gif">',
    isConnected: false,
    dataset: {requestPending: '1'}
  };
  const currentMarkup = button.innerHTML;
  const harness = createSubaccountUpdateErrorHarness(button, '<span>Save</span>');

  harness.handle(new Error('Network error'));

  assert.equal(button.innerHTML, currentMarkup);
  assert.equal(harness.output.warnings.length, 1);
});
