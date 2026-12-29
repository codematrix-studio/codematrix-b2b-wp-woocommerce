const { test, expect } = require('@playwright/test');
const { loginAsAdmin } = require('./helpers/admin-login');

const baseUrl = process.env.WP_BASE_URL || 'http://127.0.0.1:8080';
const adminUser = process.env.WP_ADMIN_USER || 'admin';
const adminPassword = process.env.WP_ADMIN_PASSWORD || 'ci-test-password';

function matchesGroupRuleAction(response, action) {
  const requestBody = response.request().postData() || '';
  const params = new URLSearchParams(requestBody);

  return response.url().includes('/wp-admin/admin-ajax.php') &&
    params.get('action') === action &&
    response.status() === 200;
}

function matchesGroupRuleSave(response) {
  return matchesGroupRuleAction(response, 'b2bking_group_rules_pro_save_rule');
}

function matchesGroupRuleDelete(response) {
  return matchesGroupRuleAction(response, 'b2bking_group_rules_pro_delete_rule');
}

function matchesGroupRulesAjax(response, expected = {}) {
  const requestBody = response.request().postData() || '';
  const params = new URLSearchParams(requestBody);

  return response.url().includes('/wp-admin/admin-ajax.php') &&
    params.get('action') === 'b2bking_group_rules_pro_load_rules' &&
    response.status() === 200 &&
    Object.entries(expected).every(([key, value]) => params.get(key) === value);
}

test('Group Rules editor keeps its controllers when the editor script is loaded again', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await loginAsAdmin(page, { baseUrl, adminUser, adminPassword });

  const response = await page.goto(`${baseUrl}/wp-admin/admin.php?page=b2bking_group_rule_pro_editor`, {
    waitUntil: 'domcontentloaded',
  });
  expect(response?.status(), 'Group Rules editor page HTTP status').toBe(200);
  await expect(page.locator('#b2bking_group_rule_pro_editor_main_container')).toBeVisible({ timeout: 10000 });

  await page.waitForFunction(() =>
    window.b2bkingGroupRuleEditorEventController &&
    window.b2bkingGroupRuleGoldBorderEventController &&
    window.b2bkingGroupRuleEditorRoot
  );

  const scriptUrl = await page.evaluate(() =>
    performance.getEntriesByType('resource')
      .map(entry => entry.name)
      .find(url => url.includes('/modules/group-rules/admin/assets/js/group-rule-pro-editor.js'))
  );
  expect(scriptUrl, 'Group Rules editor script URL from Resource Timing').toBeTruthy();

  await page.evaluate(() => {
    window.__previousGroupRuleEditorState = {
      root: window.b2bkingGroupRuleEditorRoot,
      editorController: window.b2bkingGroupRuleEditorEventController,
      goldController: window.b2bkingGroupRuleGoldBorderEventController,
      generation: window.b2bkingGroupRuleEditorGeneration
    };
  });

  await page.addScriptTag({ url: scriptUrl });

  expect(
    await page.evaluate(() => window.b2bkingGroupRuleEditorRoot === window.__previousGroupRuleEditorState.root),
    'Reloading the editor script retains the active Group Rules editor root'
  ).toBe(true);
  expect(
    await page.evaluate(() =>
      window.b2bkingGroupRuleEditorEventController === window.__previousGroupRuleEditorState.editorController &&
      !window.b2bkingGroupRuleEditorEventController.signal.aborted
    ),
    'Reloading the editor script preserves the current Group Rules listener controller'
  ).toBe(true);
  expect(
    await page.evaluate(() =>
      window.b2bkingGroupRuleGoldBorderEventController === window.__previousGroupRuleEditorState.goldController &&
      !window.b2bkingGroupRuleGoldBorderEventController.signal.aborted
    ),
    'Reloading the editor script preserves the current Group Rules gold-border controller'
  ).toBe(true);
  expect(
    await page.evaluate(() => window.b2bkingGroupRuleEditorGeneration === window.__previousGroupRuleEditorState.generation),
    'Reloading the editor script does not reset its stale-response generation'
  ).toBe(true);
  expect(pageErrors, 'Uncaught Group Rules editor script reload errors').toEqual([]);
});

test('Group Rules controller stays singleton when its script is loaded again', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await loginAsAdmin(page, { baseUrl, adminUser, adminPassword });

  const initialLoadPromise = page.waitForResponse(matchesGroupRulesAjax);
  await page.goto(`${baseUrl}/wp-admin/admin.php?page=b2bking_group_rules_pro`);
  await expect(page.locator('#b2bking_group_rules_pro_main_container')).toBeVisible({ timeout: 10000 });
  await initialLoadPromise;

  await page.waitForFunction(() =>
    window.b2bkingGroupRulesProInstance &&
    typeof window.b2bkingGroupRulesProInstance.reinitialize === 'function'
  );

  const scriptUrl = await page.evaluate(() =>
    performance.getEntriesByType('resource')
      .map(entry => entry.name)
      .find(url => url.includes('/modules/group-rules/admin/assets/js/group-rules-pro.js'))
  );
  expect(scriptUrl, 'Group Rules controller script URL from Resource Timing').toBeTruthy();

  await page.evaluate(() => {
    const instance = window.b2bkingGroupRulesProInstance;
    window.__b2bkingOriginalGroupRulesInstance = instance;
    window.__b2bkingGroupRulesPageGeneration = instance.pageGeneration;
    window.__b2bkingGroupRulesEventController = instance.eventController;
  });

  // Re-evaluate the real module, then invoke the exported root-aware initializer
  // used by the admin AJAX loader.
  await page.addScriptTag({ url: scriptUrl });
  await page.waitForFunction(() =>
    typeof window.b2bkingGroupRulesProInitialize === 'function'
  );
  await page.evaluate(() => window.b2bkingGroupRulesProInitialize());

  expect(
    await page.evaluate(() =>
      window.b2bkingGroupRulesProInstance === window.__b2bkingOriginalGroupRulesInstance
    ),
    'Re-executing group-rules-pro.js must reuse the existing controller'
  ).toBe(true);
  expect(
    await page.evaluate(() =>
      window.b2bkingGroupRulesProInstance.eventController === window.__b2bkingGroupRulesEventController &&
      window.b2bkingGroupRulesProInstance.eventController &&
      !window.b2bkingGroupRulesProInstance.eventController.signal.aborted
    ),
    'Same-page script re-evaluation must preserve the active page event controller'
  ).toBe(true);
  expect(
    await page.evaluate(() => window.b2bkingGroupRulesProInstance.pageGeneration),
    'Same-page script re-evaluation must not advance the page generation'
  ).toBe(await page.evaluate(() => window.__b2bkingGroupRulesPageGeneration));
  expect(pageErrors, 'Uncaught browser JavaScript errors').toEqual([]);
});

test('Group Rules list aborts page handlers and timers when AJAX navigation leaves the list', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await loginAsAdmin(page, { baseUrl, adminUser, adminPassword });

  const initialLoadPromise = page.waitForResponse(matchesGroupRulesAjax);
  await page.goto(`${baseUrl}/wp-admin/admin.php?page=b2bking_group_rules_pro`);
  await expect(page.locator('#b2bking_group_rules_pro_main_container')).toBeVisible({ timeout: 10000 });
  await initialLoadPromise;

  await page.waitForFunction(() => {
    const instance = window.b2bkingGroupRulesProInstance;
    return instance && instance.pageActive && instance.eventController &&
      !instance.eventController.signal.aborted;
  });

  await page.evaluate(() => {
    const instance = window.b2bkingGroupRulesProInstance;
    window.__b2bkingPreviousGroupRulesManager = instance;
    window.__b2bkingPreviousGroupRulesController = instance.eventController;
    window.__b2bkingPreviousGroupRulesGeneration = instance.pageGeneration;
    window.__b2bkingGroupRulesOldTimerRan = false;

    // Record timer cancellation so this lifecycle check does not depend on
    // how long the real AJAX navigation takes on a particular PHP runner.
    window.__b2bkingClearedGroupRulesTimerIds = [];
    window.__b2bkingOriginalClearTimeout = window.clearTimeout;
    window.clearTimeout = function(timerId) {
      window.__b2bkingClearedGroupRulesTimerIds.push(timerId);
      return window.__b2bkingOriginalClearTimeout.call(window, timerId);
    };

    window.__b2bkingGroupRulesOldTimerId = instance.schedulePageTimeout(() => {
      window.__b2bkingGroupRulesOldTimerRan = true;
    }, 60000);

    window.__b2bkingGroupRulesOldTimerCount = instance.pageTimeouts.size;
  });

  expect(
    await page.evaluate(() => window.__b2bkingGroupRulesOldTimerCount),
    'The Group Rules page owns a registered delayed callback before navigation'
  ).toBeGreaterThan(0);

  const destinationResponse = page.waitForResponse(response => {
    const params = new URLSearchParams(response.request().postData() || '');
    return response.url().includes('/wp-admin/admin-ajax.php') &&
      params.get('action') === 'b2bking_get_page_content' &&
      params.get('page') === 'dynamic_rules_pro' &&
      response.status() === 200;
  });
  await page.evaluate(() => window.page_switch('dynamic_rules_pro'));
  await destinationResponse;
  await expect(page.locator('#b2bking_dynamic_rules_pro_main_container')).toBeVisible({ timeout: 15000 });

  await page.waitForFunction(() =>
    window.__b2bkingPreviousGroupRulesController.signal.aborted
  );

  expect(
    await page.evaluate(() => {
      const instance = window.__b2bkingPreviousGroupRulesManager;
      return !instance.pageActive &&
        instance.root === null &&
        instance.eventController === null &&
        instance.pageTimeouts.size === 0 &&
        instance.pageGeneration > window.__b2bkingPreviousGroupRulesGeneration;
    }),
    'Leaving Group Rules must invalidate its page generation and release root, listeners and timers'
  ).toBe(true);

  const timerCleanup = await page.evaluate(() => {
    const wasCleared = window.__b2bkingClearedGroupRulesTimerIds.includes(
      window.__b2bkingGroupRulesOldTimerId
    );
    const callbackRan = window.__b2bkingGroupRulesOldTimerRan;
    window.clearTimeout = window.__b2bkingOriginalClearTimeout;
    return { wasCleared, callbackRan };
  });
  expect(
    timerCleanup.wasCleared,
    'The timer owned by the previous Group Rules page must be cancelled during navigation'
  ).toBe(true);
  expect(
    timerCleanup.callbackRan,
    'A delayed callback owned by the previous Group Rules page must not run after navigation'
  ).toBe(false);
  expect(pageErrors, 'Uncaught browser JavaScript errors').toEqual([]);
});

test('Group Rules editor aborts stale save callbacks and timers when AJAX navigation leaves the editor', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await loginAsAdmin(page, { baseUrl, adminUser, adminPassword });

  await page.goto(`${baseUrl}/wp-admin/admin.php?page=b2bking_group_rule_pro_editor`, {
    waitUntil: 'domcontentloaded'
  });
  await expect(page.locator('#b2bking_group_rule_pro_editor_main_container')).toBeVisible();
  await expect(page.locator('#b2bking_group_rule_pro_editor_form')).toBeVisible();
  await page.locator('#b2bking_rule_name').fill('CM Group Rule Stale Save Fixture');
  await page.locator('#b2bking_rule_select_applies').selectOption('total_spent');
  await page.locator('#b2bking_rule_operator').selectOption('greater_equal');
  await page.locator('#b2bking_rule_threshold').fill('100');

  const groupId = String(process.env.CRM_FIXTURE_GROUP_ID || '');
  if (groupId) {
    const targetGroup = page.locator(`.group-option[data-group="group_${groupId}"]`);
    if (await targetGroup.count()) {
      await targetGroup.click();
    }
  }

  await expect(page.locator('#b2bking_rule_source_groups_proxy')).toHaveValue('all_groups');
  await page.waitForFunction(() =>
    window.b2bkingGroupRuleEditorEventController &&
    window.b2bkingGroupRuleGoldBorderEventController
  );

  await page.evaluate(() => {
    window.__oldGroupRuleEditorController = window.b2bkingGroupRuleEditorEventController;
    window.__oldGroupRuleGoldController = window.b2bkingGroupRuleGoldBorderEventController;
    window.__oldGroupRuleEditorUrl = window.location.href;

    // Replace any debounce timers created by the filled form with long pending
    // page-owned timers, so the navigation cleanup can be asserted deterministically.
    [
      'b2bkingGroupRuleEditorRuleNameTimeout',
      'b2bkingGroupRuleEditorRollingDaysTimeout',
      'b2bkingGroupRuleEditorThresholdTimeout',
      'b2bkingGroupRuleEditorRestoreButtonTimeout',
      'b2bkingGroupRuleEditorNotificationTimeout'
    ].forEach(name => {
      if (window[name]) {
        window.clearTimeout(window[name]);
      }
      window[name] = null;
    });
    window.b2bkingGroupRuleEditorRuleNameTimeout = window.setTimeout(() => { window.__groupRuleStaleTimerRan = true; }, 60000);
    window.b2bkingGroupRuleEditorRollingDaysTimeout = window.setTimeout(() => { window.__groupRuleStaleTimerRan = true; }, 60000);
    window.b2bkingGroupRuleEditorThresholdTimeout = window.setTimeout(() => { window.__groupRuleStaleTimerRan = true; }, 60000);
    window.b2bkingGroupRuleEditorRestoreButtonTimeout = window.setTimeout(() => { window.__groupRuleStaleTimerRan = true; }, 60000);
    window.b2bkingGroupRuleEditorNotificationTimeout = window.setTimeout(() => { window.__groupRuleStaleTimerRan = true; }, 60000);

    window.__originalGroupRuleJqueryAjax = jQuery.ajax;
    jQuery.ajax = function(options) {
      if (options && options.data && options.data.action === 'b2bking_group_rules_pro_save_rule') {
        window.__pendingGroupRuleSave = options;
        return {};
      }
      return window.__originalGroupRuleJqueryAjax.apply(this, arguments);
    };
  });

  await page.locator('#b2bking_group_rule_pro_editor_save_top').click();
  await page.waitForFunction(() => !!window.__pendingGroupRuleSave, { timeout: 10000 });

  const listResponsePromise = page.waitForResponse(response => {
    const params = new URLSearchParams(response.request().postData() || '');
    return response.url().includes('/wp-admin/admin-ajax.php') &&
      params.get('action') === 'b2bking_get_page_content' &&
      params.get('page') === 'group_rules_pro' &&
      response.status() === 200;
  });
  await page.evaluate(() => window.page_switch('group_rules_pro'));
  await listResponsePromise;
  await expect(page.locator('#b2bking_group_rules_pro_main_container')).toBeVisible({ timeout: 15000 });

  expect(
    await page.evaluate(() => window.__oldGroupRuleEditorController.signal.aborted),
    'AJAX navigation aborts the previous Group Rules editor listeners'
  ).toBe(true);
  expect(
    await page.evaluate(() => window.__oldGroupRuleGoldController.signal.aborted),
    'AJAX navigation aborts the previous Group Rules gold-border listeners'
  ).toBe(true);
  expect(
    await page.evaluate(() => [
      window.b2bkingGroupRuleEditorRuleNameTimeout,
      window.b2bkingGroupRuleEditorRollingDaysTimeout,
      window.b2bkingGroupRuleEditorThresholdTimeout,
      window.b2bkingGroupRuleEditorRestoreButtonTimeout,
      window.b2bkingGroupRuleEditorNotificationTimeout
    ].every(timer => timer === null)),
    'AJAX navigation clears all editor-owned debounce, notification and button timers'
  ).toBe(true);
  expect(
    await page.evaluate(() => window.b2bkingGroupRuleEditorSubmittingForm),
    'The departed editor form no longer holds the save guard'
  ).toBe(null);

  await page.evaluate(() => {
    const pending = window.__pendingGroupRuleSave;
    pending.success({ success: true, data: { rule_id: 987654 } });
    pending.complete();
    jQuery.ajax = window.__originalGroupRuleJqueryAjax;
  });

  await expect(page.locator('#b2bking_group_rules_pro_main_container')).toBeVisible();
  await expect(page.locator('.b2bking_group_rule_pro_editor_save_success_notification')).toHaveCount(0);
  expect(
    await page.evaluate(() => window.location.href === window.__oldGroupRuleEditorUrl),
    'A late save callback from the departed editor must not rewrite the current page URL'
  ).toBe(false);
  expect(
    await page.evaluate(() => window.location.href.includes('rule_id=987654')),
    'A late save callback must not insert its rule_id into the new list URL'
  ).toBe(false);
  expect(
    await page.evaluate(() => window.__groupRuleStaleTimerRan === true),
    'No timer from the departed Group Rules editor may fire'
  ).toBe(false);
  expect(pageErrors, 'Uncaught Group Rules editor lifecycle browser errors').toEqual([]);
});

test('Group Rules list queues a search refresh while an older request is active', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await loginAsAdmin(page, { baseUrl, adminUser, adminPassword });

  const initialLoadPromise = page.waitForResponse(response =>
    matchesGroupRulesAjax(response, { search: '' })
  );
  await page.goto(`${baseUrl}/wp-admin/admin.php?page=b2bking_group_rules_pro`);
  await expect(page.locator('#b2bking_group_rules_pro_main_container')).toBeVisible({ timeout: 10000 });
  await initialLoadPromise;
  await page.waitForFunction(() => {
    const instance = window.b2bkingGroupRulesProInstance;
    return instance && !instance.isLoading && !instance.pendingLoad;
  });

  await expect(page.locator('#filter_toggle')).toBeVisible();
  await page.locator('#filter_toggle').click();
  await expect(page.locator('.b2bking_grulespro_filters')).toHaveClass(/show-filters/);

  let initialListRequestIntercepted = false;
  let initialListRequestReleased = false;
  let continueInitialListRequest = null;
  const groupRulesAjaxUrl = '**/wp-admin/admin-ajax.php';

  await page.route(groupRulesAjaxUrl, async route => {
    const requestParams = new URLSearchParams(route.request().postData() || '');
    if (
      !initialListRequestIntercepted &&
      requestParams.get('action') === 'b2bking_group_rules_pro_load_rules' &&
      requestParams.get('search') === ''
    ) {
      initialListRequestIntercepted = true;
      await new Promise(resolve => {
        continueInitialListRequest = async () => {
          if (initialListRequestReleased) {
            return;
          }
          initialListRequestReleased = true;
          await route.continue();
          resolve();
        };
      });
      return;
    }
    await route.continue();
  });

  const searchTerm = `CM Group Rules queued search ${Date.now()}`;
  try {
    await page.evaluate(() => window.b2bkingGroupRulesProInstance.loadRules());
    await expect.poll(() => initialListRequestIntercepted).toBe(true);

    const queuedSearchResponsePromise = page.waitForResponse(response =>
      matchesGroupRulesAjax(response, { search: searchTerm })
    );
    await page.locator('#rule_search').fill(searchTerm);
    await expect.poll(() =>
      page.evaluate(() => window.b2bkingGroupRulesProInstance.pendingLoad)
    ).toBe(true);

    await continueInitialListRequest();
    const queuedSearchResponse = await queuedSearchResponsePromise;
    const payload = await queuedSearchResponse.json();

    expect(payload.success, 'Queued Group Rules search request succeeds').toBe(true);
    await expect.poll(() =>
      page.evaluate(() => {
        const instance = window.b2bkingGroupRulesProInstance;
        return !instance.isLoading && !instance.pendingLoad;
      })
    ).toBe(true);
  } finally {
    if (continueInitialListRequest && !initialListRequestReleased) {
      await continueInitialListRequest();
    }
    await page.unroute(groupRulesAjaxUrl);
  }

  expect(pageErrors, 'Uncaught Group Rules browser JavaScript errors').toEqual([]);
});

test('Group Rules editor creates, updates, lists and deletes a real rule through the browser', async ({ page }) => {
  test.skip(!process.env.CRM_FIXTURE_GROUP_ID, 'A published B2BKing fixture group is required');

  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  const groupId = String(process.env.CRM_FIXTURE_GROUP_ID);
  const uniqueTitle = `CM Group Rules Browser ${Date.now()}`;
  let createdRuleId = null;

  await loginAsAdmin(page, { baseUrl, adminUser, adminPassword });

  try {
    await page.goto(`${baseUrl}/wp-admin/admin.php?page=b2bking_group_rule_pro_editor`, {
      waitUntil: 'domcontentloaded'
    });
    await expect(page.locator('#b2bking_group_rule_pro_editor_main_container')).toBeVisible();
    await expect(page.locator('#b2bking_group_rule_pro_editor_form')).toBeVisible();

    await page.locator('#b2bking_rule_name').fill(uniqueTitle);
    await page.locator('#b2bking_rule_select_applies').selectOption('total_spent');
    await page.locator('#b2bking_rule_operator').selectOption('greater_equal');
    await page.locator('#b2bking_rule_threshold').fill('100');

    // "All Groups" is the editor's default source scope. Select the isolated
    // published CRM fixture group as the rule's target group.
    await expect(page.locator('input[name="b2bking_rule_source_groups"][value="all_groups"]')).toBeChecked();
    const targetGroupCard = page.locator(`.group-option[data-group="group_${groupId}"]`);
    await expect(targetGroupCard).toBeVisible();
    await targetGroupCard.click();
    await expect(page.locator(`input[name="b2bking_rule_target_group"][value="group_${groupId}"]`)).toBeChecked();

    const createResponsePromise = page.waitForResponse(matchesGroupRuleSave);
    await page.locator('#b2bking_group_rule_pro_editor_save_top').click();
    const createResponse = await createResponsePromise;
    const createPayload = new URLSearchParams(createResponse.request().postData() || '');
    const createJson = await createResponse.json();

    expect(createJson.success, 'Group Rule create request succeeds').toBe(true);
    expect(createPayload.get('rule_name')).toBe(uniqueTitle);
    expect(createPayload.get('rule_applies')).toBe('total_spent');
    expect(createPayload.get('rule_operator')).toBe('greater_equal');
    expect(createPayload.get('rule_threshold')).toBe('100');
    expect(createPayload.get('rule_target_group')).toBe(`group_${groupId}`);

    createdRuleId = String(createJson.data.rule_id);
    expect(createdRuleId).toMatch(/^[1-9][0-9]*$/);
    await expect(page.locator('input[name="rule_id"]')).toHaveValue(createdRuleId);
    await expect(page.locator('.b2bking_group_rule_pro_editor_header_text h1')).toContainText(/Edit Group Rule/i);

    const updatedTitle = `${uniqueTitle} Updated`;
    await page.locator('#b2bking_rule_name').fill(updatedTitle);
    const updateResponsePromise = page.waitForResponse(matchesGroupRuleSave);
    await page.locator('#b2bking_group_rule_pro_editor_save_top').click();
    const updateResponse = await updateResponsePromise;
    const updatePayload = new URLSearchParams(updateResponse.request().postData() || '');
    const updateJson = await updateResponse.json();

    expect(updateJson.success, 'Group Rule update request succeeds').toBe(true);
    expect(updatePayload.get('rule_id'), 'The update reuses the created Group Rule ID').toBe(createdRuleId);
    expect(updatePayload.get('rule_name')).toBe(updatedTitle);
    expect(String(updateJson.data.rule_id)).toBe(createdRuleId);

    // Reload the actual editor URL to verify that saved values are restored
    // from persisted rule metadata, not merely left in the current DOM.
    const savedEditorUrl = page.url();
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('#b2bking_group_rule_pro_editor_form')).toBeVisible();
    await expect(page.locator('#b2bking_rule_name')).toHaveValue(updatedTitle);
    await expect(page.locator('#b2bking_rule_select_applies')).toHaveValue('total_spent');
    await expect(page.locator('#b2bking_rule_operator')).toHaveValue('greater_equal');
    await expect(page.locator('#b2bking_rule_threshold')).toHaveValue('100');
    await expect(page.locator(`input[name="b2bking_rule_target_group"][value="group_${groupId}"]`)).toBeChecked();
    expect(page.url(), 'Reload must keep the saved Group Rule editor URL').toBe(savedEditorUrl);

    const listResponsePromise = page.waitForResponse(response =>
      matchesGroupRulesAjax(response, { search: '' })
    );
    await page.goto(`${baseUrl}/wp-admin/admin.php?page=b2bking_group_rules_pro`, {
      waitUntil: 'domcontentloaded'
    });
    await expect(page.locator('#b2bking_group_rules_pro_main_container')).toBeVisible();
    await listResponsePromise;

    // The Group Rules filters are collapsed by default; open them through the
    // actual UI before searching so the test follows the same path as a user.
    await expect(page.locator('#filter_toggle')).toBeVisible();
    await page.locator('#filter_toggle').click();
    await expect(page.locator('.b2bking_grulespro_filters')).toHaveClass(/show-filters/);
    await expect(page.locator('#rule_search')).toBeVisible();

    const searchResponsePromise = page.waitForResponse(response =>
      matchesGroupRulesAjax(response, { search: updatedTitle })
    );
    await page.locator('#rule_search').fill(updatedTitle);
    await searchResponsePromise;

    const ruleCard = page.locator(`.b2bking_group_rules_pro_rule_card[data-rule-id="${createdRuleId}"]`);
    await expect(ruleCard).toBeVisible();
    await expect(ruleCard).toContainText(updatedTitle);
    await expect(ruleCard).toContainText('All Groups');
    await expect(ruleCard).toContainText(/Fixture Group/);

    page.once('dialog', dialog => dialog.accept());
    const deleteResponsePromise = page.waitForResponse(matchesGroupRuleDelete);
    const refreshedListPromise = page.waitForResponse(response =>
      matchesGroupRulesAjax(response, { search: updatedTitle })
    );
    await ruleCard.locator('.b2bking_group_rules_pro_rule_delete, .b2bking_group_rules_pro_rule_action_delete').first().click();
    const deleteResponse = await deleteResponsePromise;
    const deleteJson = await deleteResponse.json();

    expect(deleteJson.success, 'Group Rule delete request succeeds').toBe(true);
    await refreshedListPromise;
    await expect(ruleCard).toHaveCount(0);
    createdRuleId = null;

    expect(pageErrors, 'Uncaught Group Rules browser JavaScript errors').toEqual([]);
  } finally {
    // If an earlier assertion fails, remove only the rule created by this test
    // through the same authenticated Group Rules AJAX endpoint.
    if (createdRuleId) {
      await page.evaluate(async ruleId => {
        const params = new URLSearchParams({
          action: 'b2bking_group_rules_pro_delete_rule',
          nonce: window.b2bking.security,
          rule_id: ruleId
        });
        await fetch(window.ajaxurl || '/wp-admin/admin-ajax.php', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
          body: params.toString()
        });
      }, createdRuleId).catch(() => {});
    }
  }
});
