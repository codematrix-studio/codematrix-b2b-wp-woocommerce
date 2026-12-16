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

test('Group Rules list queues one refresh when search changes during an active request', () => {
  const loadRules = extractBetween(
    '        loadRules() {',
    '        clearFilters() {',
    'Group Rules loadRules'
  );
  const cleanup = extractBetween(
    '        cleanupPage() {',
    '        bindEvents() {',
    'Group Rules page cleanup'
  );

  assert.match(source, /this\.pendingLoad = false;/);
  assert.match(loadRules, /if \(this\.isLoading\) \{\s*\/\/[^\n]*\n\s*this\.pendingLoad = true;\s*return;\s*\}/);
  assert.equal(
    loadRules.split('if (!this.isCurrentPage(generation) || this.pendingLoad) return;').length - 1,
    2,
    'Success and error callbacks must skip stale list responses while a newer reload is queued'
  );
  assert.match(loadRules, /if \(this\.pendingLoad\) \{\s*this\.pendingLoad = false;\s*this\.loadRules\(\);\s*\}/);
  assert.match(cleanup, /this\.pendingLoad = false;/);

  const filterValues = {
    '#rules_search': '',
    '#rule_search': '',
    '#source_group_filter': '',
    '#target_group_filter': '',
    '#condition_filter': '',
    '#status_filter': ''
  };
  const requests = [];
  function jquery(selector) {
    return {
      is() {
        return true;
      },
      val() {
        return filterValues[selector] || '';
      }
    };
  }
  jquery.ajax = options => {
    requests.push(options);
    return { abort() {} };
  };

  const GroupRulesLoader = vm.runInNewContext(
    `(class GroupRulesLoader {\n${loadRules}\n})`,
    {
      $: jquery,
      ajaxurl: '/wp-admin/admin-ajax.php',
      b2bking: { security: 'test-nonce' }
    }
  );
  const instance = new GroupRulesLoader();
  let showLoadingCalls = 0;
  Object.assign(instance, {
    pageGeneration: 1,
    isLoading: false,
    pendingLoad: false,
    loadRulesRequest: null,
    currentPage: 1,
    itemsPerPage: 20,
    rules: [],
    totalItems: 0,
    totalPages: 0,
    isCurrentPage(generation) {
      return generation === this.pageGeneration;
    },
    showLoading() {
      showLoadingCalls += 1;
    },
    hideLoading() {},
    renderRules() {},
    renderPagination() {},
    showMessage() {}
  });

  instance.loadRules();
  assert.equal(requests.length, 1);
  assert.equal(instance.isLoading, true);
  assert.equal(showLoadingCalls, 1, 'Starting a request must begin a fresh loading cycle even when the legacy loader is visible');

  filterValues['#rule_search'] = 'newest rule';
  instance.loadRules();
  assert.equal(instance.pendingLoad, true);
  assert.equal(requests.length, 1, 'A second request waits for the active request to complete');
  assert.equal(showLoadingCalls, 1, 'A queued refresh must not start a loading cycle before the active request completes');

  requests[0].success({
    success: true,
    data: { rules: ['stale'], total_items: 1, total_pages: 1, current_page: 1 }
  });
  assert.deepEqual(instance.rules, [], 'The older response must not replace the latest requested result');

  requests[0].complete();
  assert.equal(requests.length, 2, 'Completing the older request starts exactly one queued reload');
  assert.equal(requests[1].data.search, 'newest rule');
  assert.equal(showLoadingCalls, 2, 'The follow-up request must start a fresh loading cycle');
  assert.equal(instance.pendingLoad, false);
  assert.equal(instance.isLoading, true);

  requests[1].success({
    success: true,
    data: { rules: ['newest'], total_items: 1, total_pages: 1, current_page: 1 }
  });
  requests[1].complete();

  assert.deepEqual(instance.rules, ['newest']);
  assert.equal(instance.isLoading, false);
  assert.equal(instance.pendingLoad, false);
});



test('Group Rules bulk status failures reload actual mixed server state', () => {
  const bulkActions = extractBetween(
    '        bulkEnableRules() {',
    '        bulkDeleteRules() {',
    'Group Rules bulk status actions'
  );
  const scenarios = [
    { method: 'bulkEnableRules', callback: 'success', response: { success: false }, optimistic: true },
    { method: 'bulkEnableRules', callback: 'error', optimistic: true },
    { method: 'bulkDisableRules', callback: 'success', response: { success: false }, optimistic: false },
    { method: 'bulkDisableRules', callback: 'error', optimistic: false }
  ];

  scenarios.forEach(scenario => {
    let request;
    const jquery = function() { return {}; };
    jquery.ajax = options => {
      request = options;
      return {};
    };
    const Manager = vm.runInNewContext(
      `(class BulkStatusManager {\n${bulkActions}\n})`,
      {
        $: jquery,
        ajaxurl: '/wp-admin/admin-ajax.php',
        b2bking: {
          security: 'test-nonce',
          grpro_settings_saved_successfully: 'Saved',
          grpro_failed_to_save_settings: 'Failed',
          grpro_error_saving_settings: 'Request error'
        }
      }
    );
    const instance = new Manager();
    const visualUpdates = [];
    let reloadCalls = 0;
    Object.assign(instance, {
      pageGeneration: 1,
      getSelectedRuleIds() { return [11, 12]; },
      isCurrentPage(generation) { return generation === this.pageGeneration; },
      updateMultipleRulesVisualState(ids, enabled) { visualUpdates.push(enabled); },
      updateMultipleRulesData() {},
      closeBulkActions() {},
      showMessage() {},
      loadRules() { reloadCalls += 1; }
    });

    instance[scenario.method]();
    assert.ok(request, scenario.method + ' must create an AJAX request');
    assert.deepEqual(visualUpdates, [scenario.optimistic], 'The selected controls receive the optimistic state');
    if (scenario.callback === 'success') {
      request.success(scenario.response);
    } else {
      request.error();
    }

    assert.equal(reloadCalls, 1, scenario.method + ' must reload the authoritative state after failure');
    assert.deepEqual(
      visualUpdates,
      [scenario.optimistic],
      'Failure must not force every selected rule to the same state when the previous selection could be mixed'
    );
  });
});

test('Group Rules bulk delete failures reload the authoritative list', () => {
  const bulkDelete = extractBetween(
    '        bulkDeleteRules() {',
    '\n\n    }\n\n    // Keep one manager instance',
    'Group Rules bulk deletion handler'
  );
  const scenarios = [
    { callback: 'success', response: { success: false, data: 'Partial deletion' } },
    { callback: 'error' }
  ];

  scenarios.forEach(scenario => {
    let request;
    const jquery = function() { return {}; };
    jquery.ajax = options => { request = options; return {}; };
    const Manager = vm.runInNewContext(
      `(class BulkDeleteManager {\n${bulkDelete}\n})`,
      {
        $: jquery,
        ajaxurl: '/wp-admin/admin-ajax.php',
        confirm: () => true,
        b2bking: {
          security: 'test-nonce',
          grpro_confirm_delete_rules: 'Delete %d rules?',
          grpro_deleting_rules: 'Deleting %d rules',
          grpro_failed_to_delete_rules: 'Delete failed',
          grpro_rules_deleted_successfully: 'Deleted %d rules'
        }
      }
    );
    const instance = new Manager();
    let reloadCalls = 0;
    let closeCalls = 0;
    const messages = [];
    Object.assign(instance, {
      pageGeneration: 1,
      getSelectedRuleIds() { return [21, 22]; },
      isCurrentPage(generation) { return generation === this.pageGeneration; },
      showMessage(type, message) { messages.push({ type, message }); },
      loadRules() { reloadCalls += 1; },
      closeBulkActions() { closeCalls += 1; }
    });

    instance.bulkDeleteRules();
    assert.ok(request, 'Bulk delete must create an AJAX request');
    assert.equal(request.data.action, 'b2bking_group_rules_pro_bulk_delete');
    if (scenario.callback === 'success') {
      request.success(scenario.response);
    } else {
      request.error();
    }

    assert.equal(reloadCalls, 1, 'A failed or uncertain deletion must reload the authoritative list');
    assert.equal(closeCalls, 0, 'The bulk-actions panel remains available after a failed deletion');
    assert.equal(messages.at(-1).type, 'error', 'The failure must remain visible to the administrator');
  });
});

test('Group Rules new loading cycle cancels stale loading and animation timers', () => {
  const showLoading = extractBetween(
    '        showLoading() {',
    '        hideLoading() {',
    'Group Rules showLoading'
  );
  const cancelLoading = showLoading.indexOf('this.clearPageTimeout(this.loadingTimeout);');
  const resetLoading = showLoading.indexOf('this.loadingTimeout = null;');
  const cancelAnimation = showLoading.indexOf('this.clearPageTimeout(this.animationTimeout);');
  const resetAnimation = showLoading.indexOf('this.animationTimeout = null;');
  const startNewCycle = showLoading.indexOf('this.loadingStartTime = Date.now();');

  assert.ok(cancelLoading !== -1, 'A new loading cycle must cancel the previous hide timer');
  assert.ok(resetLoading > cancelLoading, 'The previous hide timer reference must be cleared');
  assert.ok(cancelAnimation > resetLoading, 'A new loading cycle must cancel the previous entrance animation');
  assert.ok(resetAnimation > cancelAnimation, 'The previous animation timer reference must be cleared');
  assert.ok(startNewCycle > resetAnimation, 'The new loading cycle must start after stale callbacks are cancelled');
});
