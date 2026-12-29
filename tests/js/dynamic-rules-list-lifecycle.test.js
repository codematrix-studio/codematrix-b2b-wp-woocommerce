'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const repositoryRoot = path.resolve(__dirname, '../..');
const source = fs.readFileSync(
  path.join(repositoryRoot, 'modules/dynamic-rules/admin/assets/js/dynamic-rules-pro.js'),
  'utf8'
);
const editorTemplate = fs.readFileSync(
  path.join(repositoryRoot, 'modules/dynamic-rules/includes/templates/dynamic-rule-pro-editor.php'),
  'utf8'
);
const editorScript = fs.readFileSync(
  path.join(repositoryRoot, 'modules/dynamic-rules/admin/assets/js/dynamic-rule-pro-editor.js'),
  'utf8'
);

function extractBetween(startMarker, endMarker, label) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, label + ': start marker must exist');
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, label + ': end marker must exist');
  return source.slice(start, end);
}

test('Dynamic Rules manager owns the active list root, generation and page timers', () => {
  for (const declaration of [
    'this.root = null;',
    'this.pageActive = false;',
    'this.pageGeneration = 0;',
    'this.pageTimeouts = new Set();',
    'this.loadRulesRequest = null;',
    'this.pendingLoad = false;',
    'this.loadingTimeout = null;',
    'this.animationTimeout = null;',
    'this.bulkActionsTimeout = null;'
  ]) {
    assert.ok(source.includes(declaration), 'Missing lifecycle state: ' + declaration);
  }

  const isCurrentPage = extractBetween(
    '        isCurrentPage(generation) {',
    '        schedulePageTimeout(callback, delay) {',
    'Dynamic Rules page identity guard'
  );
  assert.match(isCurrentPage, /this\.pageActive/);
  assert.match(isCurrentPage, /generation === this\.pageGeneration/);
  assert.match(isCurrentPage, /this\.root\.isConnected/);
  assert.match(isCurrentPage, /document\.getElementById\('b2bking_dynamic_rules_pro_main_container'\) === this\.root/);
});

test('Dynamic Rules same-root reinitialization preserves the current controller and request', () => {
  const reinitialize = extractBetween(
    '        reinitialize() {',
    '        isCurrentPage(generation) {',
    'Dynamic Rules reinitialize'
  );
  assert.match(reinitialize, /if \(!root\)\s*\{\s*this\.cleanupPage\(\);\s*return;/);
  assert.match(reinitialize, /this\.pageActive\s*&&\s*this\.root === root/);
  assert.match(reinitialize, /this\.eventController\s*&&\s*!this\.eventController\.signal\.aborted/);
  const sameRootGuard = reinitialize.indexOf('this.root === root');
  const sameRootReturn = reinitialize.indexOf('return;', sameRootGuard);
  const replacementCleanup = reinitialize.indexOf('this.cleanupPage();', sameRootReturn);

  assert.notEqual(sameRootGuard, -1);
  assert.notEqual(sameRootReturn, -1);
  assert.ok(
    sameRootGuard < sameRootReturn && sameRootReturn < replacementCleanup,
    'The same active root must return before cleaning up a replaced page'
  );
});

test('Dynamic Rules page cleanup invalidates callbacks before releasing page resources', () => {
  const cleanup = extractBetween(
    '        cleanupPage() {',
    '        bindEvents() {',
    'Dynamic Rules cleanup'
  );
  assert.match(cleanup, /this\.pageGeneration\+\+/);
  assert.match(cleanup, /this\.pageActive = false/);
  assert.match(cleanup, /this\.clearPageTimers\(\)/);
  assert.match(cleanup, /this\.loadRulesRequest\.abort\(\)/);
  assert.match(cleanup, /this\.loadRulesRequest = null/);
  assert.match(cleanup, /this\.pendingLoad = false/);
  assert.match(cleanup, /this\.eventController\.abort\(\)/);
  assert.match(cleanup, /this\.eventController = null/);
  assert.match(cleanup, /removeClass\('loading b2bking_bulk_actions_active'\)/);
  assert.match(cleanup, /this\.root = null/);
  assert.ok(
    cleanup.indexOf('this.pageGeneration++') < cleanup.indexOf('this.loadRulesRequest.abort()'),
    'Callback generation must be invalidated before the old list request is aborted'
  );
});

test('Dynamic Rules list load callbacks reject stale page generations and track the read request', () => {
  const loadRules = extractBetween(
    '        loadRules() {',
    '        clearFilters() {',
    'Dynamic Rules loadRules'
  );
  assert.match(loadRules, /if \(!this\.isCurrentPage\(this\.pageGeneration\)\) return/);
  assert.match(loadRules, /if \(this\.isLoading\) \{\s*(?:\/\/[^\n]*\n\s*)*this\.pendingLoad = true;\s*return;\s*\}/);
  assert.match(loadRules, /const generation = this\.pageGeneration/);
  assert.match(loadRules, /const request = \$\.ajax\(/);
  assert.equal(
    loadRules.split('if (!this.isCurrentPage(generation) || this.pendingLoad) return;').length - 1,
    2,
    'Success and error callbacks must ignore stale list responses when a newer reload is queued'
  );
  assert.equal(
    loadRules.split('if (!this.isCurrentPage(generation)) return;').length - 1,
    1,
    'The complete callback must still reject stale page generations'
  );
  assert.match(loadRules, /this\.loadRulesRequest = request/);
  assert.match(loadRules, /if \(this\.loadRulesRequest === request\) \{\s*this\.loadRulesRequest = null;\s*\}/);
  assert.match(loadRules, /if \(this\.pendingLoad\) \{\s*this\.pendingLoad = false;\s*this\.loadRules\(\);\s*\}/);
});

test('Dynamic Rules mutations ignore late callbacks after the list page has changed', () => {
  const methods = [
    ['        toggleRuleStatus(ruleId, enabled) {', '        updateRuleVisualState(ruleId, enabled) {', 2],
    ['        deleteRule(ruleId) {', '        loadRules() {', 2],
    ['        performOrderUpdate(newOrder) {', '        debounceSearch(searchTerm) {', 2],
    ['        bulkEnableRules() {', '        bulkDisableRules() {', 2],
    ['        bulkDisableRules() {', '        bulkDeleteRules() {', 2],
    ['        bulkDeleteRules() {', '    }\n\n    // Initialize or release the manager', 2]
  ];

  for (const [start, end, expectedGuards] of methods) {
    const block = extractBetween(start, end, start.trim());
    assert.equal(
      block.split('if (!this.isCurrentPage(generation)) return;').length - 1,
      expectedGuards,
      start.trim() + ' must guard both success and error callbacks'
    );
    assert.match(block, /const generation = this\.pageGeneration/);
  }

  const updateOrder = extractBetween(
    '        updateRuleOrder(newOrder) {',
    '        performOrderUpdate(newOrder) {',
    'Dynamic Rules order debounce'
  );
  assert.match(updateOrder, /this\.isCurrentPage\(this\.pageGeneration\)/);
  assert.match(updateOrder, /this\.schedulePageTimeout\(/);
});

test('Dynamic Rules page delays are registered through its cancellable timeout scheduler', () => {
  const scheduler = extractBetween(
    '        schedulePageTimeout(callback, delay) {',
    '        clearPageTimeout(timerId) {',
    'Dynamic Rules page timeout scheduler'
  );
  assert.match(scheduler, /const generation = this\.pageGeneration/);
  assert.match(scheduler, /window\.setTimeout\(/);
  assert.match(scheduler, /this\.pageTimeouts\.add\(timerId\)/);
  assert.match(scheduler, /if \(!this\.isCurrentPage\(generation\)\)/);

  const timerCalls = source.match(/\b(?:window\.)?setTimeout\s*\(/g) || [];
  assert.equal(
    timerCalls.length,
    1,
    'No page-specific raw setTimeout may bypass the lifecycle registry'
  );
});

test('Dynamic Rules new loading cycle cancels deferred hide and entrance-animation timers', () => {
  const showLoading = extractBetween(
    '        showLoading() {',
    '        hideLoading() {',
    'Dynamic Rules showLoading'
  );
  const cancelPreviousHide = showLoading.indexOf('this.clearPageTimeout(this.loadingTimeout);');
  const resetPreviousHide = showLoading.indexOf('this.loadingTimeout = null;');
  const cancelPreviousAnimation = showLoading.indexOf('this.clearPageTimeout(this.animationTimeout);');
  const resetPreviousAnimation = showLoading.indexOf('this.animationTimeout = null;');
  const startNewCycle = showLoading.indexOf('this.loadingStartTime = Date.now();');

  assert.ok(cancelPreviousHide !== -1, 'A new loading cycle must cancel any scheduled hide timer');
  assert.ok(resetPreviousHide > cancelPreviousHide, 'The cancelled hide timer reference must be cleared');
  assert.ok(cancelPreviousAnimation > resetPreviousHide, 'A new loading cycle must cancel the prior result entrance animation');
  assert.ok(resetPreviousAnimation > cancelPreviousAnimation, 'The cancelled animation timer reference must be cleared');
  assert.ok(startNewCycle > resetPreviousAnimation, 'The new loading duration must start after clearing the old timers');
});

test('Dynamic Rules preferences tolerate blocked local storage and reject invalid stored values', () => {
  const storageHelpers = extractBetween(
    '        getStoredPreference(key, fallback = null) {',
    '        loadSavedView() {',
    'Dynamic Rules preference storage helpers'
  );
  assert.match(storageHelpers, /try \{\s*const value = window\.localStorage\.getItem\(key\);\s*return value === null \? fallback : value;\s*\} catch \(error\) \{\s*return fallback;\s*\}/);
  assert.match(storageHelpers, /try \{\s*window\.localStorage\.setItem\(key, String\(value\)\);\s*return true;\s*\} catch \(error\) \{/);
  assert.equal(
    (source.match(/window\.localStorage\.(?:getItem|setItem)\(/g) || []).length,
    2,
    'All Dynamic Rules preference storage access must pass through the guarded helpers'
  );

  const loadSavedView = extractBetween(
    '        loadSavedView() {',
    '        loadSavedFilterPreference() {',
    'Dynamic Rules saved view preference'
  );
  assert.match(loadSavedView, /savedView === 'list' \? 'list' : 'grid'/);

  const loadSavedItemsPerPage = extractBetween(
    '        loadSavedItemsPerPage() {',
    '        saveItemsPerPage() {',
    'Dynamic Rules saved page-size preference'
  );
  assert.match(loadSavedItemsPerPage, /\[20, 50, 100\]\.includes\(savedItemsPerPage\)/);

  const preferenceMethods = extractBetween(
    '        getStoredPreference(key, fallback = null) {',
    '        escapeHtml(text) {',
    'Dynamic Rules preference methods'
  );
  const blockedWindow = {};
  Object.defineProperty(blockedWindow, 'localStorage', {
    get() {
      throw new Error('Storage access blocked');
    }
  });
  const BlockedPreferenceStorage = vm.runInNewContext(`(class PreferenceStorage {\n${preferenceMethods}\n})`, { window: blockedWindow });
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
    ['b2bking_dynamic_rules_pro_view', 'list'],
    ['b2bking_dynamic_rules_pro_items_per_page', '50']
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
  const WritablePreferenceStorage = vm.runInNewContext(`(class PreferenceStorage {\n${preferenceMethods}\n})`, { window: writableWindow });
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
  assert.equal(values.get('b2bking_dynamic_rules_pro_items_per_page'), '50');

  values.set('b2bking_dynamic_rules_pro_view', 'unknown-view');
  values.set('b2bking_dynamic_rules_pro_items_per_page', '35');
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

test('Dynamic Rules lifecycle handler releases the old list when the AJAX shell leaves the page', () => {
  const initializer = extractBetween(
    '    function initializeDynamicRulesProPage() {',
    '    $(document).ready(initializeDynamicRulesProPage);',
    'Dynamic Rules AJAX page initializer'
  );
  assert.match(initializer, /if \(root\)/);
  assert.match(initializer, /existingInstance\.reinitialize\(\)/);
  assert.match(initializer, /existingInstance\.cleanupPage\(\)/);
  assert.match(source, /b2bking_ajax_page_loaded\.b2bkingDynamicRulesProLifecycle/);
});


test('Dynamic Rules sale-price card interaction is bound by the persistent editor script', () => {
  const start = editorScript.indexOf("addNativeEditorListener('click', '#discount_saleprice_field_container'");
  const end = editorScript.indexOf("addNativeEditorListener('change', '#b2bking_dynamic_rule_discount_show_everywhere_checkbox_input_pro'", start);
  assert.notEqual(start, -1, 'Sale-price card click handler exists in the persistent editor script');
  assert.notEqual(end, -1, 'Sale-price card handlers are closed before checkbox state synchronization');
  const handler = editorScript.slice(start, end);

  assert.match(handler, /target\\.closest\\('.b2bking_dynamic_rule_pro_toggle_switch, \\.b2bking-help-tip'\\)/);
  assert.match(handler, /checkbox\\.checked = !checkbox\\.checked/);
  assert.match(handler, /checkbox\\.dispatchEvent\\(new Event\\('change', \\{ bubbles: true \\}\\)\\)/);
  assert.match(handler, /event\\.key !== ' ' && event\\.key !== 'Enter'/);
  assert.doesNotMatch(editorTemplate, /var clickable = document\\.getElementById\\('discount_saleprice_field_container'\\)/);
});
