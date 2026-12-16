'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const repositoryRoot = path.resolve(__dirname, '../..');
const source = fs.readFileSync(
  path.join(repositoryRoot, 'modules/group-rules/admin/assets/js/group-rules-pro.js'),
  'utf8'
);

function extractBetween(startMarker, endMarker, label) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, label + ': start marker must exist');
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, label + ': end marker must exist');
  return source.slice(start, end);
}

test('Group Rules preferences tolerate blocked localStorage and validate persisted values', () => {
  const preferenceMethods = extractBetween(
    '        getStoredPreference(key, fallback = null) {',
    '        escapeHtml(text) {',
    'Group Rules preference methods'
  );

  assert.match(preferenceMethods, /try \{\s*const value = window\.localStorage\.getItem\(key\);\s*return value === null \? fallback : value;\s*\} catch \(error\) \{\s*return fallback;\s*\}/);
  assert.match(preferenceMethods, /try \{\s*window\.localStorage\.setItem\(key, String\(value\)\);\s*return true;\s*\} catch \(error\) \{/);
  assert.equal(
    (source.match(/window\.localStorage\.(?:getItem|setItem)\(/g) || []).length,
    2,
    'All Group Rules preference storage access must pass through the guarded helpers'
  );

  const blockedWindow = {};
  Object.defineProperty(blockedWindow, 'localStorage', {
    get() {
      throw new Error('Storage access blocked');
    }
  });
  const BlockedPreferenceStorage = vm.runInNewContext(
    `(class PreferenceStorage {\n${preferenceMethods}\n})`,
    { window: blockedWindow }
  );
  const blockedInstance = new BlockedPreferenceStorage();
  blockedInstance.itemsPerPage = 20;
  blockedInstance.switchView = function(view) {
    this.selectedView = view;
  };

  assert.equal(blockedInstance.getStoredPreference('view', 'grid'), 'grid');
  assert.equal(blockedInstance.setStoredPreference('view', 'list'), false);
  assert.doesNotThrow(() => blockedInstance.loadSavedView());
  assert.equal(blockedInstance.selectedView, 'grid');
  assert.doesNotThrow(() => blockedInstance.loadSavedFilterPreference());
  assert.equal(blockedInstance.filtersEnabled, false);
  assert.doesNotThrow(() => blockedInstance.loadSavedItemsPerPage());
  assert.equal(blockedInstance.itemsPerPage, 20);

  const values = new Map([
    ['b2bking_group_rules_pro_view', 'list'],
    ['b2bking_group_rules_pro_items_per_page', '50']
  ]);
  const writableWindow = {
    localStorage: {
      getItem(key) {
        return values.has(key) ? values.get(key) : null;
      },
      setItem(key, value) {
        values.set(key, value);
      }
    }
  };
  const WritablePreferenceStorage = vm.runInNewContext(
    `(class PreferenceStorage {\n${preferenceMethods}\n})`,
    { window: writableWindow }
  );
  const writableInstance = new WritablePreferenceStorage();
  writableInstance.itemsPerPage = 20;
  writableInstance.switchView = function(view) {
    this.selectedView = view;
  };
  writableInstance.loadSavedView();
  writableInstance.loadSavedItemsPerPage();
  writableInstance.saveItemsPerPage();

  assert.equal(writableInstance.selectedView, 'list');
  assert.equal(writableInstance.itemsPerPage, 50);
  assert.equal(values.get('b2bking_group_rules_pro_items_per_page'), '50');

  values.set('b2bking_group_rules_pro_view', 'unknown-view');
  values.set('b2bking_group_rules_pro_items_per_page', '35');
  const invalidPreferenceInstance = new WritablePreferenceStorage();
  invalidPreferenceInstance.itemsPerPage = 20;
  invalidPreferenceInstance.switchView = function(view) {
    this.selectedView = view;
  };
  invalidPreferenceInstance.loadSavedView();
  invalidPreferenceInstance.loadSavedItemsPerPage();

  assert.equal(invalidPreferenceInstance.selectedView, 'grid');
  assert.equal(invalidPreferenceInstance.itemsPerPage, 20);
});
