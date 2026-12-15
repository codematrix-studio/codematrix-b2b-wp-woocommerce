'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const repositoryRoot = path.resolve(__dirname, '../..');
const adminSource = fs.readFileSync(
  path.join(repositoryRoot, 'admin/assets/js/admin.js'),
  'utf8'
);

const submitMarker = "adminForm.addEventListener('submit', function() {";
const submitStart = adminSource.indexOf(submitMarker);
assert.notEqual(submitStart, -1, 'Expected settings form submit handler');
const bodyStart = submitStart + submitMarker.length;
const bodyEnd = adminSource.indexOf('\n\t\t\t});', bodyStart);
assert.notEqual(bodyEnd, -1, 'Expected end of settings form submit handler');
const submitBody = adminSource.slice(bodyStart, bodyEnd);

function runSubmitHandler(elements) {
  const calls = [];
  const context = {
    document: {
      querySelector(selector) {
        return elements[selector] || null;
      }
    },
    rememberB2BKingSettingsAccordionState() {
      calls.push('remember-accordion');
    },
    settingsSavedNoticeKey: 'b2bking_settings_saved_notice',
    setB2BKingSessionStorageItem(key, value) {
      calls.push(['save-notice', key, value]);
    }
  };

  vm.runInNewContext('(function(){' + submitBody + '})()', context);
  return calls;
}

test('settings form submission survives a missing hidden tab input and still saves the notice state', () => {
  const calls = runSubmitHandler({});

  assert.deepEqual(calls, [
    'remember-accordion',
    ['save-notice', 'b2bking_settings_saved_notice', '1']
  ]);
});

test('settings form submission preserves the hidden tab value when no active tab exists', () => {
  const tabInput = { value: 'previous-tab' };
  const calls = runSubmitHandler({
    '#b2bking_current_tab_setting_input': tabInput
  });

  assert.equal(tabInput.value, 'previous-tab');
  assert.deepEqual(calls, [
    'remember-accordion',
    ['save-notice', 'b2bking_settings_saved_notice', '1']
  ]);
});

test('settings form submission copies the active tab only when both elements are present', () => {
  const tabInput = { value: 'old-tab' };
  const calls = runSubmitHandler({
    '#b2bking_current_tab_setting_input': tabInput,
    '.item.active': { dataset: { tab: 'mainsettings' } }
  });

  assert.equal(tabInput.value, 'mainsettings');
  assert.deepEqual(calls, [
    'remember-accordion',
    ['save-notice', 'b2bking_settings_saved_notice', '1']
  ]);
});

test('settings form submission ignores an active element without a tab identifier', () => {
  const tabInput = { value: 'previous-tab' };
  const calls = runSubmitHandler({
    '#b2bking_current_tab_setting_input': tabInput,
    '.item.active': { dataset: {} }
  });

  assert.equal(tabInput.value, 'previous-tab');
  assert.deepEqual(calls, [
    'remember-accordion',
    ['save-notice', 'b2bking_settings_saved_notice', '1']
  ]);
});
