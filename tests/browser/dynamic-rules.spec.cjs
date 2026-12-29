const { test, expect } = require('@playwright/test');
const { loginAsAdmin } = require('./helpers/admin-login');

const baseUrl = process.env.WP_BASE_URL || 'http://127.0.0.1:8080';
const adminUser = process.env.WP_ADMIN_USER || 'admin';
const adminPassword = process.env.WP_ADMIN_PASSWORD || 'ci-test-password';

function matchesRulesAjax(response, expected = {}) {
  const requestBody = response.request().postData() || '';
  const params = new URLSearchParams(requestBody);

  return response.url().includes('/wp-admin/admin-ajax.php') &&
    params.get('action') === 'b2bking_dynamic_rules_pro_load_rules' &&
    response.status() === 200 &&
    Object.entries(expected).every(([key, value]) => params.get(key) === value);
}

function matchesRuleSave(response, expected = {}) {
  const requestBody = response.request().postData() || '';
  const params = new URLSearchParams(requestBody);

  return response.url().includes('/wp-admin/admin-ajax.php') &&
    params.get('action') === 'b2bking_dynamic_rules_pro_save_rule' &&
    response.status() === 200 &&
    Object.entries(expected).every(([key, value]) => params.get(key) === value);
}

function matchesBulkAction(response, action) {
  const requestBody = response.request().postData() || '';
  const params = new URLSearchParams(requestBody);

  return response.url().includes('/wp-admin/admin-ajax.php') &&
    params.get('action') === action &&
    response.status() === 200;
}

async function openDynamicRulesList(page) {
  const initialLoadPromise = page.waitForResponse(response =>
    matchesRulesAjax(response, { search: '' })
  );
  await page.goto(`${baseUrl}/wp-admin/admin.php?page=b2bking_dynamic_rules_pro`);
  await expect(page.locator('#b2bking_dynamic_rules_pro_main_container')).toBeVisible();
  return initialLoadPromise;
}

async function waitForRuleCardEntranceAnimations(page) {
  await page.waitForFunction(() => {
    const cards = Array.from(document.querySelectorAll('.b2bking_dynamic_rules_pro_rule_card'));
    if (!cards.length) {
      return false;
    }

    return cards.every(card => {
      if (!card.classList.contains('animate-in') && !card.classList.contains('no-animate')) {
        return false;
      }

      const style = window.getComputedStyle(card);
      const matrix = new DOMMatrixReadOnly(style.transform === 'none' ? undefined : style.transform);
      const expectedOpacity = card.classList.contains('enabled') ? 1 : 0.45;

      return Math.abs(matrix.m42) < 0.5 &&
        Math.abs(Number.parseFloat(style.opacity) - expectedOpacity) < 0.02;
    });
  }, { timeout: 15000 });
}

async function waitForRuleCardLayoutToSettle(page) {
  await page.waitForFunction(() => {
    const toolbar = document.querySelector('#b2bking_dynamic_rules_pro_bulk_toolbar');
    if (!toolbar) {
      return false;
    }

    const toolbarRect = toolbar.getBoundingClientRect();
    const toolbarStyle = window.getComputedStyle(toolbar);
    // jQuery's slideDown initially makes the toolbar "visible" at a fraction
    // of a pixel. Wait until its actual content height is available.
    if (toolbarStyle.display === 'none' || toolbarRect.height < 10 ||
        toolbarRect.height + 1 < toolbar.scrollHeight) {
      return false;
    }

    const cards = Array.from(document.querySelectorAll('.b2bking_dynamic_rules_pro_rule_card'));
    if (!cards.length) {
      return false;
    }

    const signature = cards.map(card => {
      const rect = card.getBoundingClientRect();
      return [rect.x, rect.y, rect.width, rect.height]
        .map(value => Math.round(value * 10) / 10)
        .join(',');
    }).join('|');

    if (window.__b2bkingRuleCardLayoutSignature === signature) {
      return true;
    }

    window.__b2bkingRuleCardLayoutSignature = signature;
    return false;
  }, { polling: 50, timeout: 10000 });
}

test.beforeEach(async ({ page }) => {
  const loginResponse = await page.goto(`${baseUrl}/wp-login.php`, { waitUntil: 'domcontentloaded' });
  expect(loginResponse?.status(), 'WordPress login page HTTP status').toBe(200);
  await expect(page.locator('#loginform')).toBeVisible({ timeout: 10000 });
  // Fill the password first, then restore the username as Chromium may autofill it.
  // Fill username first and password last to avoid Chromium autofill clearing the password.
  await page.locator('#user_login').fill(adminUser);
  await page.locator('#user_pass').fill(adminPassword);
  await expect(page.locator('#user_login')).toHaveValue(adminUser);
  await expect(page.locator('#user_pass')).toHaveValue(adminPassword);
  await page.locator('#wp-submit').click();
  await page.waitForURL(url => new URL(url).pathname.includes('/wp-admin/'), { timeout: 15000 });

  const authCookies = await page.context().cookies(baseUrl);
  expect(authCookies.some(cookie => cookie.name.startsWith('wordpress_logged_in_')), 'WordPress login cookie is present').toBe(true);
});

test('Dynamic Rules list aborts page handlers and timers when AJAX navigation leaves the list', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  const initialLoadPromise = page.waitForResponse(response =>
    matchesRulesAjax(response, { search: '' })
  );
  await page.goto(`${baseUrl}/wp-admin/admin.php?page=b2bking_dynamic_rules_pro`);
  await expect(page.locator('#b2bking_dynamic_rules_pro_main_container')).toBeVisible({ timeout: 10000 });
  await initialLoadPromise;

  await page.waitForFunction(() => {
    const instance = window.b2bkingDynamicRulesProInstance;
    return instance && instance.pageActive && instance.root &&
      instance.eventController && !instance.eventController.signal.aborted;
  });

  await page.evaluate(() => {
    const instance = window.b2bkingDynamicRulesProInstance;
    window.__b2bkingPreviousDynamicRulesManager = instance;
    window.__b2bkingPreviousDynamicRulesController = instance.eventController;
    window.__b2bkingPreviousDynamicRulesGeneration = instance.pageGeneration;
    window.__b2bkingDynamicRulesOldTimerRan = false;

    // Keep the probe pending for the full AJAX navigation and cleanup assertions.
    instance.schedulePageTimeout(() => {
      window.__b2bkingDynamicRulesOldTimerRan = true;
    }, 5000);
    window.__b2bkingDynamicRulesOldTimerCount = instance.pageTimeouts.size;
  });

  expect(
    await page.evaluate(() => window.__b2bkingDynamicRulesOldTimerCount),
    'The Dynamic Rules page owns a registered delayed callback before navigation'
  ).toBeGreaterThan(0);

  const destinationResponse = page.waitForResponse(response => {
    const params = new URLSearchParams(response.request().postData() || '');
    return response.url().includes('/wp-admin/admin-ajax.php') &&
      params.get('action') === 'b2bking_get_page_content' &&
      params.get('page') === 'group_rules_pro' &&
      response.status() === 200;
  });
  await page.evaluate(() => window.page_switch('group_rules_pro'));
  await destinationResponse;
  await expect(page.locator('#b2bking_group_rules_pro_main_container')).toBeVisible({ timeout: 15000 });

  await page.waitForFunction(() =>
    window.__b2bkingPreviousDynamicRulesController.signal.aborted
  );

  expect(
    await page.evaluate(() => {
      const instance = window.__b2bkingPreviousDynamicRulesManager;
      return !instance.pageActive &&
        instance.root === null &&
        instance.eventController === null &&
        instance.pageTimeouts.size === 0 &&
        instance.pageGeneration > window.__b2bkingPreviousDynamicRulesGeneration;
    }),
    'Leaving Dynamic Rules must invalidate its page generation and release root, listeners and timers'
  ).toBe(true);

  await page.waitForTimeout(5100);
  expect(
    await page.evaluate(() => window.__b2bkingDynamicRulesOldTimerRan),
    'A delayed callback owned by the previous Dynamic Rules page must not run after navigation'
  ).toBe(false);
  expect(pageErrors, 'Uncaught browser JavaScript errors').toEqual([]);
});

test('Dynamic Rules list loads over AJAX and supports search, filters, views and pagination', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  const ajaxResponse = await openDynamicRulesList(page);
  await page.locator('#filter_toggle').click();
  await expect(page.locator('.b2bking_rulespro_filters')).toHaveClass(/show-filters/);
  await expect(page.locator('.b2bking_dynamic_rules_pro_rule_card')).toHaveCount(20);
  const totalRules = Number(await page.locator('#pagination_total').textContent());
  expect(totalRules).toBeGreaterThanOrEqual(25);
  await expect(page.locator('#pagination_next')).toBeEnabled();

  const searchResponsePromise = page.waitForResponse(response =>
    matchesRulesAjax(response, { search: 'CM Browser Fixture 25' })
  );
  await page.locator('#rule_search').fill('CM Browser Fixture 25');
  const searchResponse = await searchResponsePromise;
  const searchPayload = await searchResponse.json();
  await expect(
    page.locator('.b2bking_dynamic_rules_pro_rule_card'),
    `Search response payload: ${JSON.stringify(searchPayload)}`
  ).toHaveCount(1, { timeout: 5000 });
  await expect(page.locator('.b2bking_dynamic_rules_pro_rule_card').first()).toContainText('CM Browser Fixture 25');
  // Wait for the page-owned debounce and the list request to finish; background
  // WordPress/WooCommerce requests make a global networkidle wait unreliable.
  await page.waitForFunction(() => {
    const instance = window.b2bkingDynamicRulesProInstance;
    return instance &&
      !instance.isLoading &&
      instance.searchTimeout === null &&
      !document.body.classList.contains('loading');
  });

  const clearSearchResponse = page.waitForResponse(response => matchesRulesAjax(response, { search: '' }));
  await page.locator('#clear_filters').click();
  await clearSearchResponse;
  await expect(page.locator('body')).not.toHaveClass(/loading/);
  await expect(page.locator('.b2bking_dynamic_rules_pro_rule_card')).toHaveCount(20);

  const statusFilterResponse = page.waitForResponse(response =>
    matchesRulesAjax(response, { search: '', status_filter: 'enabled' })
  );
  await page.locator('#status_filter').selectOption('enabled');
  await statusFilterResponse;
  await expect(page.locator('body')).not.toHaveClass(/loading/);
  await expect(
    page.locator('.b2bking_dynamic_rules_pro_rule_card').filter({ hasText: 'CM Browser Fixture 25' })
  ).toHaveCount(1);
  const clearStatusResponse = page.waitForResponse(response =>
    matchesRulesAjax(response, { search: '', status_filter: '' })
  );
  await page.locator('#clear_filters').click();
  await clearStatusResponse;
  await expect(page.locator('body')).not.toHaveClass(/loading/);
  await page.waitForLoadState('networkidle');

  await page.locator('.b2bking_dynamic_rules_pro_view_btn[data-view="list"]').click();
  await expect(page.locator('#rules_list')).toHaveClass(/active/);
  await page.locator('.b2bking_dynamic_rules_pro_view_btn[data-view="grid"]').click();
  await expect(page.locator('#rules_grid')).toHaveClass(/active/);

  await expect(page.locator('#pagination_next')).toBeEnabled();
  const nextPageResponsePromise = page.waitForResponse(response =>
    matchesRulesAjax(response, { search: '', page: '2' }),
    { timeout: 15000 }
  );
  await page.locator('#pagination_next').click();
  const nextPageResponse = await nextPageResponsePromise;
  const nextPagePayload = await nextPageResponse.json();
  expect(nextPagePayload.success, `Pagination response: ${JSON.stringify(nextPagePayload)}`).toBe(true);
  await expect(page.locator('#pagination_start')).toHaveText('21', { timeout: 10000 });
  await expect(page.locator('.b2bking_dynamic_rules_pro_rule_card')).toHaveCount(totalRules - 20);

  expect(pageErrors, 'Uncaught browser JavaScript errors').toEqual([]);
});

test('Dynamic Rules editor ignores a late save response after AJAX navigation leaves the editor', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await loginAsAdmin(page, { baseUrl, adminUser, adminPassword });

  await page.goto(`${baseUrl}/wp-admin/admin.php?page=b2bking_dynamic_rule_pro_editor`, {
    waitUntil: 'domcontentloaded'
  });
  await expect(page.locator('#b2bking_dynamic_rule_pro_editor_main_container')).toBeVisible();
  await expect(page.locator('#b2bking_dynamic_rule_pro_editor_form')).toBeVisible();

  await page.locator('#b2bking_rule_name_pro').fill('CM Dynamic Rule Stale Save Fixture');
  const ruleTypeSelect = page.locator('#b2bking_rule_select_what_pro');
  const ruleTypeButton = page.locator('.b2bking-custom-rule-type-dropdown .b2bking-custom-dropdown-button');
  await ruleTypeButton.click();
  await page.locator('.b2bking-custom-dropdown-option[data-value="discount_percentage"]').click();
  await expect(ruleTypeSelect).toHaveValue('discount_percentage');
  await page.locator('.applies-option[data-applies="cart_total"]').click();
  await page.locator('#b2bking_rule_select_who_pro').selectOption('all_registered');
  await page.locator('#b2bking_rule_select_howmuch_pro').fill('10');

  await page.waitForFunction(() =>
    window.b2bkingDynamicRuleEditorRoot &&
    window.b2bkingRuleEditorEventController &&
    !window.b2bkingRuleEditorEventController.signal.aborted
  );

  await page.evaluate(() => {
    window.__oldDynamicRuleEditorRoot = window.b2bkingDynamicRuleEditorRoot;
    window.__oldDynamicRuleEditorController = window.b2bkingRuleEditorEventController;
    window.__oldDynamicRuleEditorGeneration = window.b2bkingDynamicRuleEditorGeneration;
    window.__oldDynamicRuleEditorUrl = window.location.href;
    window.__dynamicRuleEditorStaleTimerRan = false;
    window.__dynamicRuleEditorStaleTimer = scheduleDynamicRuleEditorTimeout(function() {
      window.__dynamicRuleEditorStaleTimerRan = true;
    }, 60000);

    window.__originalDynamicRuleEditorAjax = jQuery.ajax;
    jQuery.ajax = function(options) {
      if (options && options.data && options.data.action === 'b2bking_dynamic_rules_pro_save_rule') {
        window.__pendingDynamicRuleSave = options;
        return {};
      }
      return window.__originalDynamicRuleEditorAjax.apply(this, arguments);
    };
  });

  await page.locator('#b2bking_dynamic_rule_pro_editor_save_top').click();
  await page.waitForFunction(() => !!window.__pendingDynamicRuleSave, { timeout: 10000 });
  expect(
    await page.evaluate(() => window.b2bkingDynamicRuleEditorSubmitting),
    'The Dynamic Rules save guard is active while the request is pending'
  ).toBe(true);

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
    await page.evaluate(() => window.__oldDynamicRuleEditorController.signal.aborted),
    'AJAX navigation aborts the previous Dynamic Rules editor listeners'
  ).toBe(true);
  expect(
    await page.evaluate(() =>
      window.b2bkingDynamicRuleEditorGeneration > window.__oldDynamicRuleEditorGeneration
    ),
    'AJAX navigation advances the Dynamic Rules editor generation'
  ).toBe(true);
  expect(
    await page.evaluate(() => window.b2bkingDynamicRuleEditorSubmitting === false && window.isSubmitting === false),
    'Leaving the editor releases its page-owned submission guard'
  ).toBe(true);
  expect(
    await page.evaluate(() =>
      window.b2bkingDynamicRuleEditorTimeouts.length === 0 &&
      window.b2bkingDynamicRuleEditorRestoreButtonTimeout === null &&
      window.b2bkingDynamicRuleEditorCardNumbersFrameOne === null &&
      window.b2bkingDynamicRuleEditorCardNumbersFrameTwo === null
    ),
    'AJAX navigation clears all Dynamic Rules editor timers and pending card-number animation frames'
  ).toBe(true);
  expect(
    await page.evaluate(() => window.__dynamicRuleEditorStaleTimerRan === false),
    'A delayed callback from the departed Dynamic Rules editor must not run'
  ).toBe(true);

  await page.evaluate(() => {
    const pending = window.__pendingDynamicRuleSave;
    pending.success({ success: true, data: { rule_id: 987654 } });
    pending.complete();
    jQuery.ajax = window.__originalDynamicRuleEditorAjax;
  });

  await expect(page.locator('#b2bking_group_rules_pro_main_container')).toBeVisible();
  await expect(page.locator('.b2bking_dynamic_rule_pro_editor_save_success_notification')).toHaveCount(0);
  expect(
    await page.evaluate(() => window.location.href.includes('rule_id=987654')),
    'A late Dynamic Rules save callback must not insert its rule_id into the new page URL'
  ).toBe(false);
  expect(
    await page.evaluate(() => window.location.href === window.__oldDynamicRuleEditorUrl),
    'A late Dynamic Rules save callback must not restore the departed editor URL'
  ).toBe(false);
  expect(pageErrors, 'Uncaught Dynamic Rules stale-save browser errors').toEqual([]);
});

test('Dynamic Rules editor keeps its controllers when the editor script is loaded again', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  // The beforeEach hook has already authenticated this browser context.
  expect(new URL(page.url()).pathname, 'WordPress admin session from beforeEach').toContain('/wp-admin/');

  const response = await page.goto(`${baseUrl}/wp-admin/admin.php?page=b2bking_dynamic_rule_pro_editor`, {
    waitUntil: 'domcontentloaded',
  });
  expect(response?.status(), 'Dynamic Rules editor page HTTP status').toBe(200);
  await expect(page.locator('#b2bking_dynamic_rule_pro_editor_main_container')).toBeVisible({ timeout: 10000 });

  await page.waitForFunction(() =>
    window.b2bkingRuleEditorEventController &&
    window.b2bkingDynamicRuleGoldBorderEventController &&
    window.b2bkingDynamicRuleEditorRoot
  );

  const scriptUrl = await page.evaluate(() =>
    performance.getEntriesByType('resource')
      .map(entry => entry.name)
      .find(url => url.includes('/modules/dynamic-rules/admin/assets/js/dynamic-rule-pro-editor.js'))
  );
  expect(scriptUrl, 'Dynamic Rules editor script URL from Resource Timing').toBeTruthy();

  await page.evaluate(() => {
    window.__previousDynamicRuleEditorState = {
      root: window.b2bkingDynamicRuleEditorRoot,
      editorController: window.b2bkingRuleEditorEventController,
      goldController: window.b2bkingDynamicRuleGoldBorderEventController,
      dropdownController: window.b2bkingCustomRuleTypeDropdownController || null
    };
  });

  await page.addScriptTag({ url: scriptUrl });

  expect(
    await page.evaluate(() => window.b2bkingDynamicRuleEditorRoot === window.__previousDynamicRuleEditorState.root),
    'Reloading the editor script retains the active editor root'
  ).toBe(true);
  expect(
    await page.evaluate(() =>
      window.b2bkingRuleEditorEventController === window.__previousDynamicRuleEditorState.editorController &&
      !window.b2bkingRuleEditorEventController.signal.aborted
    ),
    'Reloading the editor script preserves the current editor listener controller'
  ).toBe(true);
  expect(
    await page.evaluate(() =>
      window.b2bkingDynamicRuleGoldBorderEventController === window.__previousDynamicRuleEditorState.goldController &&
      !window.b2bkingDynamicRuleGoldBorderEventController.signal.aborted
    ),
    'Reloading the editor script preserves the current gold-border controller'
  ).toBe(true);
  expect(pageErrors, 'Uncaught Dynamic Rules editor script reload errors').toEqual([]);
});

test('Add New Rule opens the editor and initializes its form', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  await openDynamicRulesList(page);
  const addRuleButton = page.locator('.b2bking_rulespro_add_rule_btn');
  await expect(addRuleButton).toBeVisible({ timeout: 5000 });
  await addRuleButton.click();
  await expect(page).toHaveURL(/page=b2bking_dynamic_rule_pro_editor/, { timeout: 5000 });
  await expect(page.locator('#b2bking_dynamic_rule_pro_editor_main_container')).toBeVisible({ timeout: 5000 });
  await expect(page.getByRole('heading', { name: 'Create New Dynamic Rule' })).toBeVisible({ timeout: 5000 });
  await expect(page.locator('#b2bking_dynamic_rule_pro_editor_form')).toBeVisible({ timeout: 5000 });
  await expect(page.locator('#b2bking_rule_name_pro')).toBeVisible({ timeout: 5000 });
  const ruleTypeSelect = page.locator('#b2bking_rule_select_what_pro');
  await expect(ruleTypeSelect).toHaveCount(1);
  const ruleTypeDropdown = page.locator('.b2bking-custom-rule-type-dropdown');
  const ruleTypeButton = ruleTypeDropdown.locator('.b2bking-custom-dropdown-button');
  await expect(ruleTypeButton).toBeVisible();
  await ruleTypeButton.click();
  await expect(page.locator('.b2bking-custom-dropdown-list')).toBeVisible();
  await page.locator('.b2bking-custom-dropdown-option[data-value="discount_percentage"]').click();
  await expect(ruleTypeSelect).toHaveValue('discount_percentage');
  await expect(ruleTypeButton).toContainText('Discount (Percentage)');

  await page.locator('#b2bking_rule_name_pro').fill('CM Browser Editor Interaction');
  await expect(page.locator('#b2bking_rule_name_pro')).toHaveValue('CM Browser Editor Interaction');

  // Use the real admin page-switch function. The navigation response replaces
  // #wpbody-content and must dispatch the lifecycle event consumed by the editor.
  await expect(page.locator('body > .b2bking-custom-dropdown-list')).toHaveCount(1);
  const groupRulesResponse = page.waitForResponse(response => {
    const params = new URLSearchParams(response.request().postData() || '');
    return response.url().includes('/wp-admin/admin-ajax.php') &&
      params.get('action') === 'b2bking_get_page_content' &&
      params.get('page') === 'group_rules_pro' &&
      response.status() === 200;
  });
  await page.evaluate(() => window.page_switch('group_rules_pro'));
  await groupRulesResponse;
  await expect(page.locator('#b2bking_group_rules_pro_main_container')).toBeVisible({ timeout: 15000 });
  await expect(page.locator('body > .b2bking-custom-dropdown-list')).toHaveCount(0);
  expect(
    await page.evaluate(() => window.b2bkingCustomRuleTypeDropdownController),
    'Custom rule dropdown event controller is released by the real AJAX page switch'
  ).toBe(null);

  expect(pageErrors, 'Uncaught browser JavaScript errors').toEqual([]);
});


test('Create and update a Dynamic Rule through the browser editor', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await openDynamicRulesList(page);
  const addRuleButton = page.locator('.b2bking_rulespro_add_rule_btn');
  await expect(addRuleButton).toBeVisible();
  await addRuleButton.click();
  await expect(page).toHaveURL(/page=b2bking_dynamic_rule_pro_editor/);

  const ruleName = 'CM Browser UI Save Test';
  const updatedRuleName = 'CM Browser UI Updated Test';

  await page.locator('#b2bking_rule_name_pro').fill(ruleName);

  const ruleTypeSelect = page.locator('#b2bking_rule_select_what_pro');
  const ruleTypeButton = page.locator('.b2bking-custom-rule-type-dropdown .b2bking-custom-dropdown-button');
  await ruleTypeButton.click();
  await page.locator('.b2bking-custom-dropdown-option[data-value="discount_percentage"]').click();
  await expect(ruleTypeSelect).toHaveValue('discount_percentage');
  await expect(page.locator('#how-much-card')).toBeVisible();

  const salePriceCard = page.locator('#discount_saleprice_field_container');
  const salePriceToggle = page.locator('#b2bking_dynamic_rule_discount_show_everywhere_checkbox_input_pro');
  await expect(salePriceToggle).toBeChecked();

  // The card must expose the same toggle behavior to keyboard users.
  await salePriceCard.focus();
  await salePriceCard.press('Space');
  await expect(salePriceToggle).not.toBeChecked();
  await salePriceCard.press('Enter');
  await expect(salePriceToggle).toBeChecked();

  await salePriceCard.click();
  await expect(salePriceToggle).not.toBeChecked();

  await page.locator('.applies-option[data-applies="cart_total"]').click();
  await expect(page.locator('#b2bking_rule_select_applies_pro')).toHaveValue('cart_total');
  await page.locator('#b2bking_rule_select_who_pro').selectOption('all_registered');
  await page.locator('#b2bking_rule_select_howmuch_pro').fill('10');

  const createResponsePromise = page.waitForResponse(response =>
    matchesRuleSave(response, { rule_name: ruleName, rule_what: 'discount_percentage', rule_applies: 'cart_total', rule_who: 'all_registered' })
  );
  await page.locator('#b2bking_dynamic_rule_pro_editor_save_top').click();
  const createResponse = await createResponsePromise;
  const createPayload = await createResponse.json();
  expect(createPayload.success, JSON.stringify(createPayload)).toBe(true);
  const ruleId = String(createPayload.data.rule_id);
  expect(Number(ruleId)).toBeGreaterThan(0);

  await expect(page).toHaveURL(new RegExp(`[?&]rule_id=${ruleId}(?:&|$)`));
  await expect(page.getByRole('heading', { name: 'Edit Dynamic Rule' })).toBeVisible();
  await expect(page.locator('#b2bking_dynamic_rule_pro_editor_save_top .btn-text')).toHaveText('Update Rule');

  // Reopening the editor must restore the persisted disabled sale-price state.
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Edit Dynamic Rule' })).toBeVisible();
  await expect(salePriceToggle).not.toBeChecked();

  // Enable it again and verify that the enabled state also survives a reload.
  await page.locator('#discount_saleprice_field_container').click();
  await expect(salePriceToggle).toBeChecked();
  await page.locator('#b2bking_rule_name_pro').fill(updatedRuleName);
  const updateResponsePromise = page.waitForResponse(response =>
    matchesRuleSave(response, { rule_id: ruleId, rule_name: updatedRuleName, rule_what: 'discount_percentage', rule_applies: 'cart_total', rule_who: 'all_registered' })
  );
  await page.locator('#b2bking_dynamic_rule_pro_editor_save_top').click();
  const updateResponse = await updateResponsePromise;
  const updatePayload = await updateResponse.json();
  expect(updatePayload.success, JSON.stringify(updatePayload)).toBe(true);
  expect(String(updatePayload.data.rule_id)).toBe(ruleId);

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Edit Dynamic Rule' })).toBeVisible();
  await expect(salePriceToggle).toBeChecked();
  await expect(page.locator('#b2bking_rule_name_pro')).toHaveValue(updatedRuleName);
  await expect(page.locator('#b2bking_dynamic_rule_pro_editor_save_top .btn-text')).toHaveText('Update Rule');

  await openDynamicRulesList(page);
  await page.waitForFunction(() => {
    const instance = window.b2bkingDynamicRulesProInstance;
    return instance && !instance.isLoading && !instance.pendingLoad;
  });
  await page.locator('#filter_toggle').click();
  await expect(page.locator('.b2bking_rulespro_filters')).toHaveClass(/show-filters/);

  // Hold an older list request open while the user enters a new search term.
  // The list manager must queue the newer request instead of dropping it.
  let initialListRequestIntercepted = false;
  let initialListRequestReleased = false;
  let continueInitialListRequest = null;
  const dynamicRulesAjaxUrl = '**/wp-admin/admin-ajax.php';
  await page.route(dynamicRulesAjaxUrl, async route => {
    const requestParams = new URLSearchParams(route.request().postData() || '');
    if (
      !initialListRequestIntercepted &&
      requestParams.get('action') === 'b2bking_dynamic_rules_pro_load_rules' &&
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

  try {
    await page.evaluate(() => window.b2bkingDynamicRulesProInstance.loadRules());
    await expect.poll(() => initialListRequestIntercepted).toBe(true);

    const listSearchResponsePromise = page.waitForResponse(response =>
      matchesRulesAjax(response, { search: updatedRuleName })
    );
    await page.locator('#rule_search').fill(updatedRuleName);
    await expect.poll(() =>
      page.evaluate(() => window.b2bkingDynamicRulesProInstance.pendingLoad)
    ).toBe(true);

    await continueInitialListRequest();
    const listSearchResponse = await listSearchResponsePromise;
    const listPayload = await listSearchResponse.json();
    expect(listPayload.success, JSON.stringify(listPayload)).toBe(true);
    await expect(
      page.locator('.b2bking_dynamic_rules_pro_rule_card').filter({ hasText: updatedRuleName })
    ).toHaveCount(1);
  } finally {
    if (continueInitialListRequest && !initialListRequestReleased) {
      await continueInitialListRequest();
    }
    await page.unroute(dynamicRulesAjaxUrl);
  }

  expect(pageErrors, 'Uncaught browser JavaScript errors').toEqual([]);
});


test('Bulk enable, disable and delete Dynamic Rules through the browser list', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await openDynamicRulesList(page);
  await expect(page.locator('body')).not.toHaveClass(/loading/);
  // The admin AJAX loader can request this script a second time on the same page.
  // Re-execute it deliberately and verify that the controller remains a singleton.
  await page.waitForFunction(() =>
    window.b2bkingDynamicRulesProInstance &&
    typeof window.b2bkingDynamicRulesProInstance.reinitialize === 'function'
  );
  const dynamicRulesScriptUrl = await page.evaluate(() =>
    performance.getEntriesByType('resource')
      .map(entry => entry.name)
      .find(url => url.includes('/modules/dynamic-rules/admin/assets/js/dynamic-rules-pro.js'))
  );
  expect(dynamicRulesScriptUrl, 'Dynamic Rules controller script URL from Resource Timing').toBeTruthy();
  await page.evaluate(() => {
    const instance = window.b2bkingDynamicRulesProInstance;
    window.__b2bkingOriginalDynamicRulesInstance = instance;
    window.__b2bkingDynamicRulesPageGeneration = instance.pageGeneration;
    window.__b2bkingDynamicRulesEventController = instance.eventController;
  });

  // Re-evaluate the real module file, then invoke its exported root-aware initializer.
  // The initializer is the same entry point used by adminglobal.js after an AJAX load.
  await page.addScriptTag({ url: dynamicRulesScriptUrl });
  await page.waitForFunction(() =>
    typeof window.b2bkingDynamicRulesProInitialize === 'function'
  );
  await page.evaluate(() => window.b2bkingDynamicRulesProInitialize());

  expect(
    await page.evaluate(() =>
      window.b2bkingDynamicRulesProInstance === window.__b2bkingOriginalDynamicRulesInstance
    ),
    'Re-executing dynamic-rules-pro.js must reuse the existing controller'
  ).toBe(true);
  expect(
    await page.evaluate(() =>
      window.b2bkingDynamicRulesProInstance.eventController === window.__b2bkingDynamicRulesEventController &&
      window.b2bkingDynamicRulesProInstance.eventController &&
      !window.b2bkingDynamicRulesProInstance.eventController.signal.aborted
    ),
    'Same-page script re-evaluation must preserve the active list event controller'
  ).toBe(true);
  expect(
    await page.evaluate(() => window.b2bkingDynamicRulesProInstance.pageGeneration),
    'Same-page script re-evaluation must not advance the list page generation'
  ).toBe(await page.evaluate(() => window.__b2bkingDynamicRulesPageGeneration));
  await expect(page.locator('body')).not.toHaveClass(/loading/);

  // Cards animate into place after the AJAX loading state is cleared.
  await waitForRuleCardEntranceAnimations(page);

  const fixtureNames = ['CM Browser Fixture 02', 'CM Browser Fixture 04'];
  const fixtureCards = fixtureNames.map(name =>
    page.locator('.b2bking_dynamic_rules_pro_rule_card').filter({ hasText: name })
  );
  for (const card of fixtureCards) {
    await expect(card).toHaveCount(1);
  }

  const bulkToolbar = page.locator('#b2bking_dynamic_rules_pro_bulk_toolbar');
  await page.locator('#bulk_actions').click();
  await expect(bulkToolbar).toBeVisible();
  // The toolbar uses slideDown(200), which temporarily shifts the cards.
  await waitForRuleCardLayoutToSettle(page);

  for (const card of fixtureCards) {
    const selectionArea = card.locator('.b2bking_dynamic_rules_pro_rule_selection');
    await selectionArea.click();
    await expect(card.locator('.b2bking_dynamic_rules_pro_rule_checkbox')).toBeChecked();
  }
  await expect(page.locator('#bulk_enable_rules')).toBeEnabled();

  const enableResponsePromise = page.waitForResponse(response =>
    matchesBulkAction(response, 'b2bking_dynamic_rules_pro_bulk_enable')
  );
  await page.locator('#bulk_enable_rules').click();
  const enableResponse = await enableResponsePromise;
  const enablePayload = await enableResponse.json();
  expect(enablePayload.success, JSON.stringify(enablePayload)).toBe(true);
  for (const card of fixtureCards) {
    await expect(card).toHaveClass(/enabled/);
  }
  await expect(bulkToolbar).toBeHidden();

  await page.locator('#bulk_actions').click();
  await expect(bulkToolbar).toBeVisible();
  for (const card of fixtureCards) {
    const selectionArea = card.locator('.b2bking_dynamic_rules_pro_rule_selection');
    await selectionArea.click();
    await expect(card.locator('.b2bking_dynamic_rules_pro_rule_checkbox')).toBeChecked();
  }

  const disableResponsePromise = page.waitForResponse(response =>
    matchesBulkAction(response, 'b2bking_dynamic_rules_pro_bulk_disable')
  );
  await page.locator('#bulk_disable_rules').click();
  const disableResponse = await disableResponsePromise;
  const disablePayload = await disableResponse.json();
  expect(disablePayload.success, JSON.stringify(disablePayload)).toBe(true);
  for (const card of fixtureCards) {
    await expect(card).not.toHaveClass(/enabled/);
  }
  await expect(bulkToolbar).toBeHidden();

  await page.locator('#bulk_actions').click();
  await expect(bulkToolbar).toBeVisible();
  for (const card of fixtureCards) {
    const selectionArea = card.locator('.b2bking_dynamic_rules_pro_rule_selection');
    await selectionArea.click();
    await expect(card.locator('.b2bking_dynamic_rules_pro_rule_checkbox')).toBeChecked();
  }

  page.once('dialog', dialog => dialog.accept());
  const deleteResponsePromise = page.waitForResponse(response =>
    matchesBulkAction(response, 'b2bking_dynamic_rules_pro_bulk_delete')
  );
  const listReloadPromise = page.waitForResponse(response =>
    matchesRulesAjax(response, { search: '' })
  );
  await page.locator('#bulk_delete_rules').click();
  const deleteResponse = await deleteResponsePromise;
  const deletePayload = await deleteResponse.json();
  expect(deletePayload.success, JSON.stringify(deletePayload)).toBe(true);
  await listReloadPromise;
  await expect(
    page.locator('.b2bking_dynamic_rules_pro_rule_card').filter({ hasText: 'CM Browser Fixture 02' })
  ).toHaveCount(0);
  await expect(
    page.locator('.b2bking_dynamic_rules_pro_rule_card').filter({ hasText: 'CM Browser Fixture 04' })
  ).toHaveCount(0);
  await expect(page.locator('body')).not.toHaveClass(/loading/);

  const singleDeleteCard = page.locator('.b2bking_dynamic_rules_pro_rule_card').filter({ hasText: 'CM Browser Fixture 06' });
  await expect(singleDeleteCard).toHaveCount(1);
  page.once('dialog', dialog => dialog.accept());
  const singleDeleteResponsePromise = page.waitForResponse(response =>
    matchesBulkAction(response, 'b2bking_dynamic_rules_pro_delete_rule')
  );
  const singleDeleteReloadPromise = page.waitForResponse(response =>
    matchesRulesAjax(response, { search: '' })
  );
  await singleDeleteCard.locator('.b2bking_dynamic_rules_pro_rule_delete').click();
  const singleDeleteResponse = await singleDeleteResponsePromise;
  const singleDeletePayload = await singleDeleteResponse.json();
  expect(singleDeletePayload.success, JSON.stringify(singleDeletePayload)).toBe(true);
  await singleDeleteReloadPromise;
  await expect(
    page.locator('.b2bking_dynamic_rules_pro_rule_card').filter({ hasText: 'CM Browser Fixture 06' })
  ).toHaveCount(0);

  expect(pageErrors, 'Uncaught browser JavaScript errors').toEqual([]);
});




test('storefront serves the production bundle with native registration visibility logic', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  const publicBundleResponsePromise = page.waitForResponse(response =>
    response.request().resourceType() === 'script' &&
    response.url().includes('/public/assets/js/public.min.js')
  );

  await page.goto(`${baseUrl}/?pagename=cm-browser-variable-product-test`);

  const publicBundleResponse = await publicBundleResponsePromise;
  expect(publicBundleResponse.status()).toBe(200);
  expect(publicBundleResponse.url()).toContain('/public/assets/js/public.min.js');

  const publicBundle = await publicBundleResponse.text();
  expect(publicBundle).toContain('.b2bking_custom_registration_container');
  expect(publicBundle).toContain('.b2bking_custom_registration_allroles');
  expect(publicBundle).toContain('classList.contains');

  const checkoutValidationIndex = publicBundle.indexOf('b2bking_js_based_invalid');
  expect(checkoutValidationIndex).toBeGreaterThan(-1);
  const checkoutValidationBundle = publicBundle.slice(
    Math.max(0, checkoutValidationIndex - 1500),
    checkoutValidationIndex + 100
  );
  expect(checkoutValidationBundle).toContain('getComputedStyle');
  expect(checkoutValidationBundle).toContain('.b2bking_custom_field_req_required');
  expect(checkoutValidationBundle).toContain('form.woocommerce-checkout #place_order');

  expect(pageErrors, 'Uncaught browser JavaScript errors').toEqual([]);
});

test('Select and add a variable-product variation through the storefront', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  // beforeEach authenticates as an administrator; the fixture rule targets all registered users.
  await page.goto(`${baseUrl}/?pagename=cm-browser-variable-product-test`);
  const variationForm = page.locator('form.variations_form');
  await expect(variationForm).toBeVisible();
  await expect(variationForm.locator('select[name="attribute_size"]')).toBeVisible();

  const addToCart = variationForm.locator('.single_add_to_cart_button');
  await expect(addToCart).toHaveClass(/disabled/);
  await expect(addToCart).toHaveClass(/wc-variation-selection-needed/);
  await variationForm.locator('select[name="attribute_size"]').selectOption('small');

  const variationId = variationForm.locator('input.variation_id');
  await expect(variationId).not.toHaveValue('0');
  await expect(variationId).not.toHaveValue('');
  await expect(addToCart).not.toHaveClass(/disabled/);
  await expect(addToCart).not.toHaveClass(/wc-variation-selection-needed/);
  await expect(addToCart).toBeEnabled();
  const selectedVariationId = Number(await variationId.inputValue());

  const quantity = variationForm.locator('input.qty');
  await expect(quantity).toHaveAttribute('min', '2.5');
  await expect(quantity).toHaveAttribute('max', '4.5');
  await expect(quantity).toHaveValue('2.5');
  await quantity.fill('3');
  await expect(quantity).toHaveValue('3');

  const addToCartResponsePromise = page.waitForResponse(response => {
    const request = response.request();
    const responseUrl = new URL(response.url());
    return request.method() === 'POST' &&
      responseUrl.searchParams.get('pagename') === 'cm-browser-variable-product-test';
  });
  await addToCart.click();
  const addToCartResponse = await addToCartResponsePromise;
  expect(addToCartResponse.status()).toBeLessThan(400);

  // Variable-product pages also expose an empty screen-reader reset alert and
  // a variation-price alert. Verify the completed add-to-cart request in the cart
  // instead of querying the ambiguous generic ARIA alert role.
  await page.goto(`${baseUrl}/?pagename=cm-browser-cart-test`);
  await expect(page.locator('form.woocommerce-cart-form')).toBeVisible();
  const variationCartRow = page.locator('tr.cart_item').filter({
    hasText: 'CM Browser Variable Storefront Product',
  });
  await expect(variationCartRow).toHaveCount(1);
  // The classic theme includes the selected variation in the product name;
  // Store API below verifies the structured Size attribute separately.
  await expect(variationCartRow).toContainText(/small/i);
  await expect(variationCartRow.locator('input.qty')).toHaveValue('3');

  // Exercise the Store API with the selected fixed-attribute variation.
  // WooCommerce accepts the variation ID directly when all its attributes are fixed.
  const storeApiResult = await page.evaluate(async variationIdValue => {
    const apiUrl = (route, params = {}) => {
      const url = new URL('/', window.location.origin);
      url.searchParams.set('rest_route', `/wc/store/v1/${route}`);
      Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
      return url.toString();
    };
    const readResponse = async response => {
      const contentType = response.headers.get('content-type') || '';
      const body = contentType.includes('application/json')
        ? await response.json()
        : await response.text();
      return { status: response.status, body };
    };
    const getCart = async () => {
      const response = await fetch(apiUrl('cart'), {
        credentials: 'same-origin',
        cache: 'no-store',
      });
      const result = await readResponse(response);
      return {
        ...result,
        headers: {
          cartToken: response.headers.get('Cart-Token'),
          nonce: response.headers.get('Nonce'),
        },
      };
    };
    const authHeaders = cart => {
      if (cart.headers?.cartToken) return { 'Cart-Token': cart.headers.cartToken };
      if (cart.headers?.nonce) return { Nonce: cart.headers.nonce };
      return null;
    };
    const initial = await getCart();
    if (initial.status !== 200 || !Array.isArray(initial.body.items)) {
      return { stage: 'get-initial-cart', status: initial.status, body: initial.body };
    }
    const initialHeaders = authHeaders(initial);
    if (!initialHeaders) return { stage: 'get-initial-token' };

    for (const cartItem of initial.body.items) {
      const response = await fetch(apiUrl('cart/remove-item', { key: cartItem.key }), {
        method: 'POST',
        credentials: 'same-origin',
        headers: initialHeaders,
      });
      const result = await readResponse(response);
      if (result.status < 200 || result.status >= 300) {
        return { stage: 'clear-cart', status: result.status, body: result.body };
      }
    }

    const empty = await getCart();
    const addHeaders = authHeaders(empty);
    if (empty.status !== 200 || empty.body.items.length !== 0 || !addHeaders) {
      return { stage: 'verify-empty-cart', status: empty.status, body: empty.body };
    }

    const addResponse = await fetch(apiUrl('cart/add-item', {
      id: variationIdValue,
      quantity: 3,
    }), {
      method: 'POST',
      credentials: 'same-origin',
      headers: addHeaders,
    });
    const added = await readResponse(addResponse);
    if (added.status !== 201) {
      return { stage: 'add-variation', status: added.status, body: added.body };
    }
    const addedItem = added.body.items?.find(item =>
      item.name === 'CM Browser Variable Storefront Product'
    );
    if (!addedItem || addedItem.quantity !== 3 ||
        !Array.isArray(addedItem.variation) ||
        !addedItem.variation.some(attribute => String(attribute.value).toLowerCase() === 'small')) {
      return { stage: 'verify-added-variation', body: added.body };
    }
    // The variation's Required Multiple rule (0.5) must override its larger 0.75 metadata step.
    const limits = addedItem.quantity_limits || {};
    if (Number(limits.minimum) !== 2.5 ||
        Number(limits.maximum) !== 4.5 ||
        Number(limits.multiple_of) !== 0.5) {
      return { stage: 'verify-variation-required-multiple', quantityLimits: limits };
    }

    const afterAdd = await getCart();
    const updateHeaders = authHeaders(afterAdd);
    const updateResponse = await fetch(apiUrl('cart/update-item', {
      key: addedItem.key,
      quantity: 4,
    }), {
      method: 'POST',
      credentials: 'same-origin',
      headers: updateHeaders,
    });
    const updated = await readResponse(updateResponse);
    if (updated.status !== 200) {
      return {
        stage: 'update-variation',
        status: updated.status,
        body: updated.body,
        quantityLimits: addedItem.quantity_limits,
      };
    }
    const updatedItem = updated.body.items?.find(item => item.key === addedItem.key);
    if (!updatedItem || updatedItem.quantity !== 4) {
      return { stage: 'verify-updated-variation', body: updated.body };
    }

    const beforeOverLimit = await getCart();
    const overLimitResponse = await fetch(apiUrl('cart/update-item', {
      key: addedItem.key,
      quantity: 5,
    }), {
      method: 'POST',
      credentials: 'same-origin',
      headers: authHeaders(beforeOverLimit),
    });
    const overLimit = await readResponse(overLimitResponse);
    if (overLimit.status < 400) {
      return { stage: 'over-limit-not-rejected', status: overLimit.status, body: overLimit.body };
    }

    const beforeRemove = await getCart();
    const retainedItem = beforeRemove.body.items?.find(item => item.key === addedItem.key);
    if (!retainedItem || retainedItem.quantity !== 4) {
      return { stage: 'verify-quantity-after-rejected-update', body: beforeRemove.body };
    }
    const removeResponse = await fetch(apiUrl('cart/remove-item', { key: addedItem.key }), {
      method: 'POST',
      credentials: 'same-origin',
      headers: authHeaders(beforeRemove),
    });
    const removed = await readResponse(removeResponse);
    if (removed.status < 200 || removed.status >= 300) {
      return { stage: 'remove-variation', status: removed.status, body: removed.body };
    }
    const finalCart = await getCart();
    return {
      stage: 'complete',
      addStatus: added.status,
      updateStatus: updated.status,
      overLimitStatus: overLimit.status,
      removeStatus: removed.status,
      finalItemCount: finalCart.body.items?.length,
    };
  }, selectedVariationId);

  expect(storeApiResult.stage, JSON.stringify(storeApiResult)).toBe('complete');
  expect(storeApiResult.addStatus).toBe(201);
  expect(storeApiResult.updateStatus).toBe(200);
  expect(storeApiResult.overLimitStatus).toBeGreaterThanOrEqual(400);
  expect(storeApiResult.removeStatus).toBe(200);
  expect(storeApiResult.finalItemCount).toBe(0);

  expect(pageErrors, 'Uncaught browser JavaScript errors').toEqual([]);
});

test('Apply a published cart-total Dynamic Rule on the classic storefront cart', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await openDynamicRulesList(page);
  await page.locator('.b2bking_rulespro_add_rule_btn').click();
  await expect(page).toHaveURL(/page=b2bking_dynamic_rule_pro_editor/);

  const ruleName = 'CM Browser UI Storefront Test';
  await page.locator('#b2bking_rule_name_pro').fill(ruleName);

  const ruleTypeSelect = page.locator('#b2bking_rule_select_what_pro');
  await page.locator('.b2bking-custom-rule-type-dropdown .b2bking-custom-dropdown-button').click();
  await page.locator('.b2bking-custom-dropdown-option[data-value="discount_percentage"]').click();
  await expect(ruleTypeSelect).toHaveValue('discount_percentage');
  const showEverywhere = page.locator('#b2bking_dynamic_rule_discount_show_everywhere_checkbox_input_pro');
  await expect(showEverywhere).toBeChecked();
  await page.locator('#discount_saleprice_field_container').click();
  await expect(showEverywhere).not.toBeChecked();

  await page.locator('.applies-option[data-applies="cart_total"]').click();
  await expect(page.locator('#b2bking_rule_select_applies_pro')).toHaveValue('cart_total');
  await page.locator('#b2bking_rule_select_who_pro').selectOption('all_registered');
  await page.locator('#b2bking_rule_select_howmuch_pro').fill('15');

  const saveResponsePromise = page.waitForResponse(response =>
    matchesRuleSave(response, { rule_name: ruleName, rule_what: 'discount_percentage', rule_applies: 'cart_total', rule_who: 'all_registered', rule_show_everywhere: '0' })
  );
  await page.locator('#b2bking_dynamic_rule_pro_editor_save_top').click();
  const saveResponse = await saveResponsePromise;
  const savePayload = await saveResponse.json();
  expect(savePayload.success, JSON.stringify(savePayload)).toBe(true);
  expect(Number(savePayload.data.rule_id)).toBeGreaterThan(0);

  await page.goto(`${baseUrl}/?post_type=product&name=cm-browser-storefront-product`);
  await expect(page.locator('form.cart')).toBeVisible();
  await expect(page.locator('.single_add_to_cart_button')).toBeVisible();
  await page.locator('.single_add_to_cart_button').click();
  await expect(page.getByRole('alert')).toContainText('has been added to your cart');

  await page.goto(`${baseUrl}/?pagename=cm-browser-cart-test`);
  await expect(page.locator('form.woocommerce-cart-form')).toBeVisible();
  const parseMoney = value => {
    const normalized = String(value).replace(/,/g, '');
    const matches = normalized.match(/\d+(?:\.\d+)?/g);
    if (!matches) {
      return NaN;
    }
    const amount = Number(matches[matches.length - 1]);
    return /[-−–]/.test(normalized) ? -amount : amount;
  };
  const subtotal = parseMoney(await page.locator('.cart_totals tr.cart-subtotal .woocommerce-Price-amount').textContent());

  const discountFee = page.locator('.cart_totals tr.fee').filter({ hasText: 'Total Cart Discount' });
  await expect(discountFee).toHaveCount(1);
  const feeAmount = parseMoney(await discountFee.locator('.woocommerce-Price-amount').textContent());
  const expectedFee = -Number((subtotal * 0.15).toFixed(2));
  expect(feeAmount).toBeCloseTo(expectedFee, 2);

  const orderTotal = parseMoney(await page.locator('.cart_totals tr.order-total .woocommerce-Price-amount').textContent());
  expect(orderTotal).toBeCloseTo(subtotal + expectedFee, 2);

  // Continue the same session into checkout and verify that the cart-level
  // Dynamic Rule fee is carried into the checkout order review.
  const checkoutButton = page.locator('.checkout-button');
  await expect(checkoutButton).toBeVisible();
  await checkoutButton.click();
  await expect(page.locator('body')).toHaveClass(/woocommerce-checkout/);
  // Blocks can hydrate after the checkout document is navigated. Wait for either
  // supported checkout form before selecting the markup-specific assertions.
  await page.waitForFunction(() => document.querySelector(
    'form.wc-block-components-form.wc-block-checkout__form, form.checkout'
  ));

  let checkoutSubtotal;
  let checkoutFeeAmount;
  let checkoutOrderTotal;

  const blockCheckout = page.locator('form.wc-block-components-form.wc-block-checkout__form');
  if (await blockCheckout.count()) {
    // WooCommerce renders the checkout block as a DIV container, not a form
    // with a stable checkout-specific class. Plain-permalink CI uses a page-ID URL.
    await expect(blockCheckout).toBeVisible();
    const subtotalValue = page.locator(
      '.wp-block-woocommerce-checkout-order-summary-subtotal-block .wc-block-components-totals-item__value'
    );
    const discountRow = page.locator('.wc-block-components-totals-fees__total-cart-discount');
    const totalValue = page.locator(
      '.wc-block-components-totals-footer-item .wc-block-components-totals-item__value'
    );

    await expect(subtotalValue).toBeVisible();
    await expect(discountRow).toHaveCount(1);
    await expect(totalValue).toBeVisible();

    checkoutSubtotal = parseMoney(await subtotalValue.textContent());
    checkoutFeeAmount = parseMoney(
      await discountRow.locator('.wc-block-components-totals-item__value').textContent()
    );
    checkoutOrderTotal = parseMoney(await totalValue.textContent());
  } else {
    // Retain coverage for stores configured with the classic checkout shortcode.
    await expect(page.locator('form.checkout')).toBeVisible();
    await expect(page.locator('#order_review')).toBeVisible();

    checkoutSubtotal = parseMoney(
      await page.locator('#order_review tr.cart-subtotal .woocommerce-Price-amount').textContent()
    );
    const checkoutDiscountFee = page.locator('#order_review tr.fee').filter({ hasText: 'Total Cart Discount' });
    await expect(checkoutDiscountFee).toHaveCount(1);
    checkoutFeeAmount = parseMoney(
      await checkoutDiscountFee.locator('.woocommerce-Price-amount').textContent()
    );
    checkoutOrderTotal = parseMoney(
      await page.locator('#order_review tr.order-total .woocommerce-Price-amount').textContent()
    );
  }

  expect(checkoutFeeAmount).toBeCloseTo(-Number((checkoutSubtotal * 0.15).toFixed(2)), 2);
  expect(checkoutOrderTotal).toBeCloseTo(checkoutSubtotal + checkoutFeeAmount, 2);
  expect(checkoutOrderTotal).toBeCloseTo(orderTotal, 2);

  // Exercise the Store API cart lifecycle in the same browser session:
  // read the cart, remove its item, add it back through the public Cart API,
  // and verify that the Dynamic Rules fee is present in the returned cart.
  const storeApiResult = await page.evaluate(async () => {
    // CI installs WordPress with plain permalinks, where /wp-json/ pretty routes
    // are not guaranteed to be rewritten. Use the canonical rest_route query.
    const apiUrl = (route, params = {}) => {
      const url = new URL('/', window.location.origin);
      url.searchParams.set('rest_route', `/wc/store/v1/${route}`);
      Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
      return url.toString();
    };
    const getCart = async () => {
      const response = await fetch(apiUrl('cart'), {
        credentials: 'same-origin',
        cache: 'no-store',
      });
      const contentType = response.headers.get('content-type') || '';
      const body = contentType.includes('application/json')
        ? await response.json()
        : await response.text();
      return {
        status: response.status,
        body,
        cartToken: response.headers.get('Cart-Token'),
        nonce: response.headers.get('Nonce'),
      };
    };
    const authHeaders = cart => {
      if (cart.cartToken) {
        return { 'Cart-Token': cart.cartToken };
      }
      if (cart.nonce) {
        return { Nonce: cart.nonce };
      }
      return null;
    };

    const initial = await getCart();
    if (initial.status !== 200 || !Array.isArray(initial.body.items)) {
      return { stage: 'get-initial-cart', status: initial.status, body: initial.body };
    }
    const item = initial.body.items.find(entry => entry.name === 'CM Browser Storefront Product');
    const initialHeaders = authHeaders(initial);
    if (!item || !initialHeaders) {
      return {
        stage: 'find-item-or-cart-token',
        status: initial.status,
        hasItem: Boolean(item),
        hasCartToken: Boolean(initial.cartToken),
        hasNonce: Boolean(initial.nonce),
      };
    }

    // Browser tests can share the WooCommerce session cookie even though
    // Playwright creates a fresh page. Remove every pre-existing line so this
    // Store API assertion is independent of earlier storefront tests.
    for (const cartItem of initial.body.items) {
      const removeResponse = await fetch(
        apiUrl('cart/remove-item', { key: cartItem.key }),
        { method: 'POST', credentials: 'same-origin', headers: initialHeaders }
      );
      const removeContentType = removeResponse.headers.get('content-type') || '';
      const removeBody = removeContentType.includes('application/json')
        ? await removeResponse.json()
        : await removeResponse.text();
      if (!removeResponse.ok) {
        return { stage: 'remove-item', status: removeResponse.status, body: removeBody };
      }
    }

    const emptyCart = await getCart();
    if (emptyCart.status !== 200 || emptyCart.body.items.length !== 0) {
      return { stage: 'verify-empty-cart', status: emptyCart.status, body: emptyCart.body };
    }
    const addHeaders = authHeaders(emptyCart);
    if (!addHeaders) {
      return { stage: 'get-add-token', status: emptyCart.status, body: emptyCart.body };
    }

    const addResponse = await fetch(
      apiUrl('cart/add-item', { id: item.id, quantity: 1 }),
      { method: 'POST', credentials: 'same-origin', headers: addHeaders }
    );
    const addContentType = addResponse.headers.get('content-type') || '';
    const addBody = addContentType.includes('application/json')
      ? await addResponse.json()
      : await addResponse.text();
    return {
      stage: 'add-item',
      status: addResponse.status,
      body: addBody,
    };
  });

  expect(storeApiResult.stage, JSON.stringify(storeApiResult)).toBe('add-item');
  // Store API add-item returns 201 Created when it inserts a new cart line.
  expect(storeApiResult.status, JSON.stringify(storeApiResult)).toBe(201);
  expect(storeApiResult.body.items).toHaveLength(1);
  expect(storeApiResult.body.items[0].name).toBe('CM Browser Storefront Product');
  expect(storeApiResult.body.items[0].quantity).toBe(1);
  const storeApiDiscountFee = storeApiResult.body.fees.find(
    fee => fee.name === 'Total Cart Discount'
  );
  expect(storeApiDiscountFee, JSON.stringify(storeApiResult.body.fees)).toBeTruthy();

  const storeApiLineTotal = Number(storeApiResult.body.items[0].totals.line_total);
  const storeApiExpectedFee = -Math.round(storeApiLineTotal * 0.15);
  expect(Number(storeApiResult.body.totals.total_fees)).toBe(storeApiExpectedFee);
  expect(Number(storeApiResult.body.totals.total_price)).toBe(storeApiLineTotal + storeApiExpectedFee);

  // Submit the current cart through the public Store API using the built-in
  // cheque gateway enabled only by the isolated runtime fixture.
  const checkoutResult = await page.evaluate(async expectedTotal => {
    const apiUrl = (route, params = {}) => {
      const url = new URL('/', window.location.origin);
      url.searchParams.set('rest_route', `/wc/store/v1/${route}`);
      Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
      return url.toString();
    };
    const readResponse = async response => {
      const contentType = response.headers.get('content-type') || '';
      const body = contentType.includes('application/json')
        ? await response.json()
        : await response.text();
      return {
        status: response.status,
        body,
        headers: {
          cartToken: response.headers.get('Cart-Token'),
          nonce: response.headers.get('Nonce'),
        },
      };
    };
    const authHeaders = result => {
      if (result.headers?.cartToken) return { 'Cart-Token': result.headers.cartToken };
      if (result.headers?.nonce) return { Nonce: result.headers.nonce };
      return null;
    };

    const cartResponse = await fetch(apiUrl('cart'), {
      credentials: 'same-origin',
      cache: 'no-store',
    });
    const cart = await readResponse(cartResponse);
    const cartHeaders = authHeaders(cart);
    if (cart.status !== 200 || !cartHeaders || !Array.isArray(cart.body.items) || cart.body.items.length !== 1) {
      return { stage: 'read-cart-before-checkout', status: cart.status, body: cart.body };
    }

    const draftResponse = await fetch(apiUrl('checkout'), {
      credentials: 'same-origin',
      headers: cartHeaders,
      cache: 'no-store',
    });
    const draft = await readResponse(draftResponse);
    if (draft.status !== 200 || draft.body.status !== 'checkout-draft') {
      return { stage: 'get-checkout-draft', status: draft.status, body: draft.body };
    }
    const checkoutHeaders = authHeaders(draft) || cartHeaders;

    const address = {
      first_name: 'CodeMatrix',
      last_name: 'Browser Test',
      company: '',
      address_1: '123 Test Street',
      address_2: '',
      city: 'San Francisco',
      state: 'CA',
      postcode: '94103',
      country: 'US',
      email: 'cm-browser-checkout@example.test',
      phone: '4155550100',
    };
    const submitResponse = await fetch(apiUrl('checkout'), {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        ...checkoutHeaders,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        billing_address: address,
        shipping_address: address,
        customer_note: 'CM Browser Store API checkout acceptance',
        payment_method: 'cheque',
        payment_data: [],
        expected_total: String(expectedTotal),
      }),
    });
    const submitted = await readResponse(submitResponse);
    if (submitted.status < 200 || submitted.status >= 300 ||
        !submitted.body.order_id || !submitted.body.order_key) {
      return { stage: 'submit-checkout', status: submitted.status, body: submitted.body };
    }

    const orderResponse = await fetch(apiUrl(`order/${submitted.body.order_id}`, {
      key: submitted.body.order_key,
      billing_email: 'cm-browser-checkout@example.test',
    }), {
      credentials: 'same-origin',
      headers: authHeaders(submitted) || checkoutHeaders,
      cache: 'no-store',
    });
    const order = await readResponse(orderResponse);
    if (order.status !== 200 || !Array.isArray(order.body.items)) {
      return { stage: 'read-created-order', status: order.status, body: order.body };
    }

    return {
      stage: 'complete',
      submitStatus: submitted.status,
      orderStatus: submitted.body.status,
      paymentStatus: submitted.body.payment_result?.payment_status,
      orderId: submitted.body.order_id,
      orderKeyReturned: Boolean(submitted.body.order_key),
      persistedOrderStatus: order.body.status,
      paymentMethod: submitted.body.payment_method,
      itemCount: order.body.items.length,
      itemName: order.body.items[0]?.name,
      totalFees: Number(order.body.totals?.total_fees),
      totalPrice: Number(order.body.totals?.total_price),
    };
  }, Number(storeApiResult.body.totals.total_price));

  expect(checkoutResult.stage, JSON.stringify(checkoutResult)).toBe('complete');
  expect(checkoutResult.submitStatus).toBeGreaterThanOrEqual(200);
  expect(checkoutResult.submitStatus).toBeLessThan(300);
  expect(checkoutResult.orderId).toBeGreaterThan(0);
  expect(checkoutResult.orderKeyReturned).toBe(true);
  expect(checkoutResult.orderStatus).toBe('on-hold');
  expect(checkoutResult.paymentStatus).toBe('success');
  expect(checkoutResult.persistedOrderStatus).toBe('on-hold');
  expect(checkoutResult.paymentMethod).toBe('cheque');
  expect(checkoutResult.itemCount).toBe(1);
  expect(checkoutResult.itemName).toBe('CM Browser Storefront Product');
  expect(checkoutResult.totalFees).toBe(storeApiExpectedFee);
  expect(checkoutResult.totalPrice).toBe(storeApiLineTotal + storeApiExpectedFee);

  // Exercise the classic shortcode checkout path as well. The Store API order above
  // has emptied the cart, so add the disposable product again for this separate order.
  await page.goto(`${baseUrl}/?post_type=product&name=cm-browser-storefront-product`);
  await expect(page.locator('form.cart')).toBeVisible();
  await page.locator('.single_add_to_cart_button').click();
  await expect(page.getByRole('alert')).toContainText('has been added to your cart');

  await page.goto(`${baseUrl}/?pagename=cm-browser-classic-checkout-test`);
  const classicCheckoutForm = page.locator('form.checkout');
  await expect(classicCheckoutForm).toBeVisible();
  await page.locator('#billing_first_name').fill('CodeMatrix');
  await page.locator('#billing_last_name').fill('Classic Browser Test');
  await page.locator('#billing_country').selectOption('US');
  await page.locator('#billing_address_1').fill('123 Test Street');
  await page.locator('#billing_city').fill('San Francisco');
  const billingState = page.locator('#billing_state');
  if (await billingState.evaluate(element => element.tagName.toLowerCase()) === 'select') {
    await billingState.selectOption('CA');
  } else {
    await billingState.fill('CA');
  }
  await page.locator('#billing_postcode').fill('94103');
  await page.locator('#billing_phone').fill('4155550100');
  await page.locator('#billing_email').fill('cm-browser-classic-checkout@example.test');
  await page.locator('input[name="payment_method"][value="cheque"]').check();

  // Capture the AJAX body before the browser processes the immediate order-received navigation.
  let classicCheckoutPayloadText = null;
  await page.route(/wc-ajax=checkout/, async route => {
    const response = await route.fetch();
    classicCheckoutPayloadText = await response.text();
    await route.fulfill({ response, body: classicCheckoutPayloadText });
  });
  await page.locator('#place_order').click();
  await page.waitForURL(/order-received/);
  await page.unroute(/wc-ajax=checkout/);
  expect(classicCheckoutPayloadText, 'Classic checkout AJAX response body').toBeTruthy();
  const classicCheckoutPayload = JSON.parse(classicCheckoutPayloadText);
  expect(classicCheckoutPayload.result, JSON.stringify(classicCheckoutPayload)).toBe('success');
  expect(classicCheckoutPayload.redirect).toContain('order-received');

  await page.goto(classicCheckoutPayload.redirect);
  // WooCommerce's order-received markup is theme-dependent; assert semantic content
  // rather than legacy .woocommerce-* wrappers that block themes may not render.
  await expect(page.getByRole('heading', { name: 'Order received' })).toBeVisible();
  const classicOrderDetails = page.getByRole('table');
  await expect(classicOrderDetails).toContainText('CM Browser Storefront Product');
  await expect(classicOrderDetails).toContainText('Total Cart Discount');
  const classicOrderUrl = new URL(page.url());
  expect(Number(classicOrderUrl.searchParams.get('order-received'))).toBeGreaterThan(0);

  expect(pageErrors, 'Uncaught browser JavaScript errors').toEqual([]);
});


test('Block Store API checkout for subaccounts without purchase permission', async ({ page }) => {
  await page.context().clearCookies();
  await page.goto(`${baseUrl}/wp-login.php`, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#loginform')).toBeVisible();
  await page.locator('#user_login').fill('cm_browser_subaccount');
  await page.locator('#user_pass').fill('CM_Browser_Subaccount_Pass_123!');
  await page.locator('#wp-submit').click();
  await page.waitForLoadState('domcontentloaded');

  await page.goto(`${baseUrl}/?post_type=product&name=cm-browser-storefront-product`);
  await expect(page.locator('form.cart')).toBeVisible();
  const productId = Number(await page.locator('.single_add_to_cart_button').getAttribute('value'));
  expect(productId).toBeGreaterThan(0);

  const checkoutAttempt = await page.evaluate(async id => {
    const apiUrl = (route, params = {}) => {
      const url = new URL('/', window.location.origin);
      url.searchParams.set('rest_route', `/wc/store/v1/${route}`);
      Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
      return url.toString();
    };
    const readResponse = async response => {
      const contentType = response.headers.get('content-type') || '';
      const body = contentType.includes('application/json')
        ? await response.json()
        : await response.text();
      return {
        status: response.status,
        body,
        headers: {
          cartToken: response.headers.get('Cart-Token'),
          nonce: response.headers.get('Nonce'),
        },
      };
    };
    const authHeaders = result => {
      if (result.headers?.cartToken) return { 'Cart-Token': result.headers.cartToken };
      if (result.headers?.nonce) return { Nonce: result.headers.nonce };
      return null;
    };

    const initialCartResponse = await fetch(apiUrl('cart'), {
      credentials: 'same-origin',
      cache: 'no-store',
    });
    const initialCart = await readResponse(initialCartResponse);
    const initialHeaders = authHeaders(initialCart);
    if (initialCart.status !== 200 || !initialHeaders) {
      return { stage: 'get-initial-cart', status: initialCart.status, body: initialCart.body };
    }

    const addResponse = await fetch(apiUrl('cart/add-item', { id, quantity: 1 }), {
      method: 'POST',
      credentials: 'same-origin',
      headers: initialHeaders,
    });
    const added = await readResponse(addResponse);
    if (added.status !== 201) {
      return { stage: 'add-product', status: added.status, body: added.body };
    }

    const cartResponse = await fetch(apiUrl('cart'), {
      credentials: 'same-origin',
      cache: 'no-store',
    });
    const cart = await readResponse(cartResponse);
    const cartHeaders = authHeaders(cart);
    if (cart.status !== 200 || !cartHeaders || cart.body.items?.length !== 1) {
      return { stage: 'verify-cart', status: cart.status, body: cart.body };
    }

    const draftResponse = await fetch(apiUrl('checkout'), {
      credentials: 'same-origin',
      headers: cartHeaders,
      cache: 'no-store',
    });
    const draft = await readResponse(draftResponse);
    if (draft.status !== 200) {
      return { stage: 'get-checkout-draft', status: draft.status, body: draft.body };
    }
    if (Number(draft.body.customer_id) <= 1) {
      return { stage: 'verify-subaccount-session', customerId: draft.body.customer_id, body: draft.body };
    }

    const address = {
      first_name: 'CM Browser',
      last_name: 'Subaccount',
      company: '',
      address_1: '123 Test Street',
      address_2: '',
      city: 'San Francisco',
      state: 'CA',
      postcode: '94103',
      country: 'US',
      email: 'cm-browser-subaccount-order@example.test',
      phone: '4155550100',
    };
    const submitResponse = await fetch(apiUrl('checkout'), {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        ...(authHeaders(draft) || cartHeaders),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        billing_address: address,
        shipping_address: address,
        customer_note: 'CM Browser subaccount permission acceptance',
        payment_method: 'cheque',
        payment_data: [],
        expected_total: String(cart.body.totals.total_price),
      }),
    });
    const submitted = await readResponse(submitResponse);
    return {
      stage: 'checkout-attempted',
      addStatus: added.status,
      customerId: Number(draft.body.customer_id),
      checkoutStatus: submitted.status,
      body: submitted.body,
    };
  }, productId);

  expect(checkoutAttempt.stage, JSON.stringify(checkoutAttempt)).toBe('checkout-attempted');
  expect(checkoutAttempt.addStatus).toBe(201);
  expect(checkoutAttempt.customerId).toBeGreaterThan(1);
  expect(checkoutAttempt.checkoutStatus, JSON.stringify(checkoutAttempt)).toBe(403);
  expect(checkoutAttempt.body.code).toBe('b2bking_subaccount_checkout_permission_denied');
});

test('Allow Store API checkout for subaccounts with purchase permission and persist parent-account metadata', async ({ page }) => {
  await page.context().clearCookies();
  await page.goto(`${baseUrl}/wp-login.php`, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#loginform')).toBeVisible();
  await page.locator('#user_login').fill('cm_browser_subaccount_allowed');
  await page.locator('#user_pass').fill('CM_Browser_Subaccount_Pass_123!');
  await page.locator('#wp-submit').click();
  await page.waitForLoadState('domcontentloaded');

  await page.goto(`${baseUrl}/?post_type=product&name=cm-browser-storefront-product`);
  await expect(page.locator('form.cart')).toBeVisible();
  const productId = Number(await page.locator('.single_add_to_cart_button').getAttribute('value'));
  expect(productId).toBeGreaterThan(0);

  const checkoutResult = await page.evaluate(async id => {
    const apiUrl = (route, params = {}) => {
      const url = new URL('/', window.location.origin);
      url.searchParams.set('rest_route', `/wc/store/v1/${route}`);
      Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
      return url.toString();
    };
    const readResponse = async response => {
      const contentType = response.headers.get('content-type') || '';
      const body = contentType.includes('application/json')
        ? await response.json()
        : await response.text();
      return {
        status: response.status,
        body,
        headers: {
          cartToken: response.headers.get('Cart-Token'),
          nonce: response.headers.get('Nonce'),
        },
      };
    };
    const authHeaders = result => {
      if (result.headers?.cartToken) return { 'Cart-Token': result.headers.cartToken };
      if (result.headers?.nonce) return { Nonce: result.headers.nonce };
      return null;
    };

    const initial = await readResponse(await fetch(apiUrl('cart'), {
      credentials: 'same-origin',
      cache: 'no-store',
    }));
    const initialHeaders = authHeaders(initial);
    if (initial.status !== 200 || !initialHeaders) {
      return { stage: 'read-initial-cart', status: initial.status, body: initial.body };
    }

    const added = await readResponse(await fetch(apiUrl('cart/add-item', { id, quantity: 1 }), {
      method: 'POST',
      credentials: 'same-origin',
      headers: initialHeaders,
    }));
    if (added.status !== 201) {
      return { stage: 'add-product', status: added.status, body: added.body };
    }

    const cart = await readResponse(await fetch(apiUrl('cart'), {
      credentials: 'same-origin',
      cache: 'no-store',
    }));
    const cartHeaders = authHeaders(cart);
    if (cart.status !== 200 || !cartHeaders || cart.body.items?.length !== 1) {
      return { stage: 'verify-cart', status: cart.status, body: cart.body };
    }

    const draft = await readResponse(await fetch(apiUrl('checkout'), {
      credentials: 'same-origin',
      headers: cartHeaders,
      cache: 'no-store',
    }));
    if (draft.status !== 200) {
      return { stage: 'checkout-draft', status: draft.status, body: draft.body };
    }
    if (Number(draft.body.customer_id) <= 1) {
      return { stage: 'verify-allowed-subaccount-session', customerId: draft.body.customer_id, body: draft.body };
    }

    const address = {
      first_name: 'CM Browser',
      last_name: 'Allowed Subaccount',
      company: 'CodeMatrix Test',
      address_1: '123 Test Street',
      address_2: '',
      city: 'San Francisco',
      state: 'CA',
      postcode: '94103',
      country: 'US',
      email: 'cm-browser-subaccount-allowed-order@example.test',
      phone: '4155550100',
    };
    const submitted = await readResponse(await fetch(apiUrl('checkout'), {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        ...(authHeaders(draft) || cartHeaders),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        billing_address: address,
        shipping_address: address,
        customer_note: 'CM Browser allowed subaccount checkout acceptance',
        payment_method: 'cheque',
        payment_data: [],
        expected_total: String(cart.body.totals.total_price),
      }),
    }));
    if (submitted.status < 200 || submitted.status >= 300 ||
        !submitted.body.order_id || !submitted.body.order_key) {
      return { stage: 'submit-checkout', status: submitted.status, body: submitted.body };
    }

    const order = await readResponse(await fetch(apiUrl(`order/${submitted.body.order_id}`, {
      key: submitted.body.order_key,
      billing_email: address.email,
    }), {
      credentials: 'same-origin',
      headers: authHeaders(submitted) || cartHeaders,
      cache: 'no-store',
    }));
    if (order.status !== 200 || !Array.isArray(order.body.items)) {
      return { stage: 'read-created-order', status: order.status, body: order.body };
    }

    return {
      stage: 'complete',
      addStatus: added.status,
      checkoutStatus: submitted.status,
      orderStatus: submitted.body.status,
      paymentStatus: submitted.body.payment_result?.payment_status,
      orderId: submitted.body.order_id,
      persistedStatus: order.body.status,
      checkoutCustomerId: Number(draft.body.customer_id),
      itemCount: order.body.items.length,
      itemName: order.body.items[0]?.name,
      totalPrice: Number(order.body.totals?.total_price),
      cartTotal: Number(cart.body.totals.total_price),
    };
  }, productId);

  expect(checkoutResult.stage, JSON.stringify(checkoutResult)).toBe('complete');
  expect(checkoutResult.addStatus).toBe(201);
  expect(checkoutResult.checkoutStatus).toBe(200);
  expect(checkoutResult.orderId).toBeGreaterThan(0);
  expect(checkoutResult.orderStatus).toBe('on-hold');
  expect(checkoutResult.paymentStatus).toBe('success');
  expect(checkoutResult.persistedStatus).toBe('on-hold');
  expect(checkoutResult.checkoutCustomerId).toBeGreaterThan(1);
  expect(checkoutResult.itemCount).toBe(1);
  expect(checkoutResult.itemName).toBe('CM Browser Storefront Product');
  expect(checkoutResult.totalPrice).toBe(checkoutResult.cartTotal);
});


test('Route Store API subaccount orders through parent approval gateway', async ({ page }) => {
  await page.context().clearCookies();
  await page.goto(`${baseUrl}/wp-login.php`, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#loginform')).toBeVisible();
  await page.locator('#user_login').fill('cm_browser_subaccount_approval');
  await page.locator('#user_pass').fill('CM_Browser_Subaccount_Pass_123!');
  await page.locator('#wp-submit').click();
  await page.waitForLoadState('domcontentloaded');

  await page.goto(`${baseUrl}/?post_type=product&name=cm-browser-fractional-approval-product`);
  await expect(page.locator('form.cart')).toBeVisible();
  const productId = Number(await page.locator('.single_add_to_cart_button').getAttribute('value'));
  expect(productId).toBeGreaterThan(0);

  const approvalCheckout = await page.evaluate(async id => {
    const apiUrl = (route, params = {}) => {
      const url = new URL('/', window.location.origin);
      url.searchParams.set('rest_route', `/wc/store/v1/${route}`);
      Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
      return url.toString();
    };
    const readResponse = async response => {
      const contentType = response.headers.get('content-type') || '';
      const body = contentType.includes('application/json')
        ? await response.json()
        : await response.text();
      return {
        status: response.status,
        body,
        headers: {
          cartToken: response.headers.get('Cart-Token'),
          nonce: response.headers.get('Nonce'),
        },
      };
    };
    const authHeaders = result => {
      if (result.headers?.cartToken) return { 'Cart-Token': result.headers.cartToken };
      if (result.headers?.nonce) return { Nonce: result.headers.nonce };
      return null;
    };

    const initial = await readResponse(await fetch(apiUrl('cart'), {
      credentials: 'same-origin',
      cache: 'no-store',
    }));
    const initialHeaders = authHeaders(initial);
    if (initial.status !== 200 || !initialHeaders) {
      return { stage: 'read-initial-cart', status: initial.status, body: initial.body };
    }

    const added = await readResponse(await fetch(apiUrl('cart/add-item', { id, quantity: 1 }), {
      method: 'POST',
      credentials: 'same-origin',
      headers: initialHeaders,
    }));
    if (added.status !== 201) {
      return { stage: 'add-product', status: added.status, body: added.body };
    }

    const cart = await readResponse(await fetch(apiUrl('cart'), {
      credentials: 'same-origin',
      cache: 'no-store',
    }));
    const cartHeaders = authHeaders(cart);
    if (cart.status !== 200 || !cartHeaders || cart.body.items?.length !== 1) {
      return { stage: 'verify-cart', status: cart.status, body: cart.body };
    }

    const draft = await readResponse(await fetch(apiUrl('checkout'), {
      credentials: 'same-origin',
      headers: cartHeaders,
      cache: 'no-store',
    }));
    if (draft.status !== 200 || Number(draft.body.customer_id) <= 1) {
      return { stage: 'verify-approval-subaccount-session', status: draft.status, customerId: draft.body.customer_id, body: draft.body };
    }

    const address = {
      first_name: 'CM Browser',
      last_name: 'Approval Subaccount',
      company: 'CodeMatrix Test',
      address_1: '123 Test Street',
      address_2: '',
      city: 'San Francisco',
      state: 'CA',
      postcode: '94103',
      country: 'US',
      email: 'cm-browser-approval-fractional-order@example.test',
      phone: '4155550100',
    };
    const submitted = await readResponse(await fetch(apiUrl('checkout'), {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        ...(authHeaders(draft) || cartHeaders),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        billing_address: address,
        shipping_address: address,
        customer_note: 'CM Browser subaccount parent approval acceptance',
        payment_method: 'b2bking-approval-gateway',
        payment_data: [],
        expected_total: String(cart.body.totals.total_price),
      }),
    }));
    if (submitted.status < 200 || submitted.status >= 300 ||
        !submitted.body.order_id || !submitted.body.order_key) {
      return { stage: 'submit-approval-checkout', status: submitted.status, body: submitted.body };
    }

    const order = await readResponse(await fetch(apiUrl(`order/${submitted.body.order_id}`, {
      key: submitted.body.order_key,
      billing_email: address.email,
    }), {
      credentials: 'same-origin',
      headers: authHeaders(submitted) || cartHeaders,
      cache: 'no-store',
    }));
    if (order.status !== 200 || !Array.isArray(order.body.items)) {
      return { stage: 'read-approval-order', status: order.status, body: order.body };
    }

    return {
      stage: 'complete',
      addStatus: added.status,
      checkoutStatus: submitted.status,
      customerId: Number(draft.body.customer_id),
      orderTotal: order.body.totals?.total_price,
      paymentMethod: submitted.body.payment_method,
      paymentStatus: submitted.body.payment_result?.payment_status,
      orderStatus: submitted.body.status,
      persistedStatus: order.body.status,
      orderId: submitted.body.order_id,
      orderKey: submitted.body.order_key,
      billingEmail: address.email,
      redirectUrl: submitted.body.payment_result?.redirect_url,
      itemCount: order.body.items.length,
      itemName: order.body.items[0]?.name,
    };
  }, productId);

  expect(approvalCheckout.stage, JSON.stringify(approvalCheckout)).toBe('complete');
  expect(approvalCheckout.addStatus).toBe(201);
  expect(approvalCheckout.checkoutStatus).toBe(200);
  expect(approvalCheckout.customerId).toBeGreaterThan(1);
  expect(approvalCheckout.paymentMethod).toBe('b2bking-approval-gateway');
  expect(approvalCheckout.paymentStatus).toBe('success');
  expect(approvalCheckout.orderStatus).toBe('pcompany');
  expect(approvalCheckout.persistedStatus).toBe('pcompany');
  expect(approvalCheckout.orderId).toBeGreaterThan(0);
  expect(approvalCheckout.redirectUrl).toContain('order-received');
  expect(approvalCheckout.itemCount).toBe(1);
  expect(approvalCheckout.itemName).toBe('CM Browser Fractional Approval Product');
  expect(Number(approvalCheckout.orderTotal)).toBeGreaterThan(0);
  expect(Number(approvalCheckout.orderTotal)).toBeLessThan(100); // non-zero order total below $1.00 (Store API minor units)

  // Trigger WooCommerce thank-you hooks that mark the order for parent approval.
  await page.goto(approvalCheckout.redirectUrl);
  await expect(page.getByRole('heading', { name: 'Order received' })).toBeVisible();

  const subaccountNonce = await page.evaluate(() => window.b2bking_display_settings?.security || null);
  expect(subaccountNonce, 'B2BKing frontend security nonce for the subaccount').toBeTruthy();
  const unauthorizedApproval = await page.evaluate(async ({ orderId, nonce }) => {
    const response = await fetch(window.b2bking_display_settings.ajaxurl, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        action: 'b2bking_approve_order',
        security: nonce,
        orderid: String(orderId),
      }),
    });
    return { status: response.status, body: await response.text() };
  }, { orderId: approvalCheckout.orderId, nonce: subaccountNonce });
  expect(unauthorizedApproval.status).toBe(200);
  expect(unauthorizedApproval.body).toContain('Unauthorized');
  expect(unauthorizedApproval.body).toContain('success');
  
  const pendingBeforeParentApproval = await page.evaluate(async ({ orderId, orderKey, billingEmail }) => {
    const url = new URL(`/index.php?rest_route=/wc/store/v1/order/${orderId}`, window.location.origin);
    url.searchParams.set('key', orderKey);
    url.searchParams.set('billing_email', billingEmail);
    const response = await fetch(url, { credentials: 'same-origin', cache: 'no-store' });
    const body = await response.json();
    return { status: response.status, orderStatus: body.status };
  }, {
    orderId: approvalCheckout.orderId,
    orderKey: approvalCheckout.orderKey,
    billingEmail: approvalCheckout.billingEmail,
  });
  expect(pendingBeforeParentApproval.status).toBe(200);
  expect(pendingBeforeParentApproval.orderStatus).toBe('pcompany');

  await page.context().clearCookies();
  await page.goto(`${baseUrl}/wp-login.php`, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#loginform')).toBeVisible();
  await page.locator('#user_login').fill('cm_browser_parent');
  await page.locator('#user_pass').fill('CM_Browser_Subaccount_Pass_123!');
  await page.locator('#wp-submit').click();
  await page.waitForLoadState('domcontentloaded');
  await page.goto(`${baseUrl}/?post_type=product&name=cm-browser-storefront-product`);

  const parentNonce = await page.evaluate(() => window.b2bking_display_settings?.security || null);
  expect(parentNonce, 'B2BKing frontend security nonce for the parent account').toBeTruthy();
  const parentApproval = await page.evaluate(async ({ orderId, nonce }) => {
    const response = await fetch(window.b2bking_display_settings.ajaxurl, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        action: 'b2bking_approve_order',
        security: nonce,
        orderid: String(orderId),
      }),
    });
    return { status: response.status, body: await response.text() };
  }, { orderId: approvalCheckout.orderId, nonce: parentNonce });
  expect(parentApproval.status).toBe(200);
  expect(parentApproval.body.trim()).toBe('success');

  // The subaccount that owns the order must now see the Pay Now link on its order details.
  await page.context().clearCookies();
  await page.goto(`${baseUrl}/wp-login.php`, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#loginform')).toBeVisible();
  await page.locator('#user_login').fill('cm_browser_subaccount_approval');
  await page.locator('#user_pass').fill('CM_Browser_Subaccount_Pass_123!');
  await page.locator('#wp-submit').click();
  await page.waitForLoadState('domcontentloaded');
  await page.goto(`${baseUrl}/?page_id=8&view-order=${approvalCheckout.orderId}`);
  const payNowLink = page.locator('a.b2bking_pay_now_link');
  await expect(payNowLink).toBeVisible();
  await expect(payNowLink).toHaveText('Pay Now');
  const payNowUrl = await payNowLink.getAttribute('href');
  expect(payNowUrl).toContain('order-pay');
  expect(payNowUrl).toContain(approvalCheckout.orderKey);

  // Open the actual WooCommerce order-pay page, but do not submit a payment.
  await page.goto(payNowUrl);
  await expect(page.locator('form#order_review')).toBeVisible();
  const availablePaymentMethods = await page.locator('input[name="payment_method"]').evaluateAll(
    inputs => inputs.map(input => input.value)
  );
  expect(availablePaymentMethods).toContain('cheque');

  // Cleanup reads the persisted order and verifies its pending-payment status and approval metadata.
});

test('Create and approve a nested subaccount order through its direct parent', async ({ page }) => {
  const loginAs = async username => {
    await page.context().clearCookies();
    await page.goto(`${baseUrl}/wp-login.php`, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('#loginform')).toBeVisible();
    await page.locator('#user_login').fill(username);
    await page.locator('#user_pass').fill('CM_Browser_Subaccount_Pass_123!');
    await page.locator('#wp-submit').click();
    await page.waitForLoadState('domcontentloaded');
    await page.goto(`${baseUrl}/?post_type=product&name=cm-browser-fractional-approval-product&cm_browser_session=${encodeURIComponent(username)}`);
  };

  await loginAs('cm_browser_nested_subaccount');
  await expect(page.locator('form.cart')).toBeVisible();
  const productId = Number(await page.locator('.single_add_to_cart_button').getAttribute('value'));
  expect(productId).toBeGreaterThan(0);

  const nestedCheckout = await page.evaluate(async ({ id, email }) => {
    const apiUrl = (route, params = {}) => {
      const url = new URL('/', window.location.origin);
      url.searchParams.set('rest_route', `/wc/store/v1/${route}`);
      Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
      return url.toString();
    };
    const readResponse = async response => {
      const contentType = response.headers.get('content-type') || '';
      const body = contentType.includes('application/json')
        ? await response.json()
        : await response.text();
      return {
        status: response.status,
        body,
        headers: {
          cartToken: response.headers.get('Cart-Token'),
          nonce: response.headers.get('Nonce'),
        },
      };
    };
    const authHeaders = result => {
      if (result.headers?.cartToken) return { 'Cart-Token': result.headers.cartToken };
      if (result.headers?.nonce) return { Nonce: result.headers.nonce };
      return null;
    };

    const initial = await readResponse(await fetch(apiUrl('cart'), {
      credentials: 'same-origin',
      cache: 'no-store',
    }));
    const initialHeaders = authHeaders(initial);
    if (initial.status !== 200 || !initialHeaders) {
      return { stage: 'read-initial-cart', status: initial.status, body: initial.body };
    }

    const added = await readResponse(await fetch(apiUrl('cart/add-item', { id, quantity: 1 }), {
      method: 'POST',
      credentials: 'same-origin',
      headers: initialHeaders,
    }));
    if (added.status !== 201) {
      return { stage: 'add-product', status: added.status, body: added.body };
    }

    const cart = await readResponse(await fetch(apiUrl('cart'), {
      credentials: 'same-origin',
      cache: 'no-store',
    }));
    const cartHeaders = authHeaders(cart);
    if (cart.status !== 200 || !cartHeaders || cart.body.items?.length !== 1) {
      return { stage: 'verify-cart', status: cart.status, body: cart.body };
    }

    const draft = await readResponse(await fetch(apiUrl('checkout'), {
      credentials: 'same-origin',
      headers: cartHeaders,
      cache: 'no-store',
    }));
    if (draft.status !== 200 || Number(draft.body.customer_id) <= 1) {
      return { stage: 'verify-nested-subaccount-session', status: draft.status, customerId: draft.body.customer_id, body: draft.body };
    }

    const address = {
      first_name: 'CM Browser',
      last_name: 'Nested Subaccount',
      company: 'CodeMatrix Test',
      address_1: '123 Test Street',
      address_2: '',
      city: 'San Francisco',
      state: 'CA',
      postcode: '94103',
      country: 'US',
      email,
      phone: '4155550100',
    };
    const submitted = await readResponse(await fetch(apiUrl('checkout'), {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        ...(authHeaders(draft) || cartHeaders),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        billing_address: address,
        shipping_address: address,
        customer_note: 'CM Browser nested subaccount parent approval acceptance',
        payment_method: 'b2bking-approval-gateway',
        payment_data: [],
        expected_total: String(cart.body.totals.total_price),
      }),
    }));
    if (submitted.status < 200 || submitted.status >= 300 ||
        !submitted.body.order_id || !submitted.body.order_key) {
      return { stage: 'submit-nested-approval-checkout', status: submitted.status, body: submitted.body };
    }

    const order = await readResponse(await fetch(apiUrl(`order/${submitted.body.order_id}`, {
      key: submitted.body.order_key,
      billing_email: email,
    }), {
      credentials: 'same-origin',
      headers: authHeaders(submitted) || cartHeaders,
      cache: 'no-store',
    }));
    if (order.status !== 200 || !Array.isArray(order.body.items)) {
      return { stage: 'read-nested-approval-order', status: order.status, body: order.body };
    }

    return {
      stage: 'complete',
      customerId: Number(draft.body.customer_id),
      orderId: Number(submitted.body.order_id),
      orderKey: submitted.body.order_key,
      billingEmail: email,
      paymentMethod: submitted.body.payment_method,
      paymentStatus: submitted.body.payment_result?.payment_status,
      orderStatus: submitted.body.status,
      persistedStatus: order.body.status,
      orderTotal: order.body.totals?.total_price,
      redirectUrl: submitted.body.payment_result?.redirect_url,
      itemCount: order.body.items.length,
      itemName: order.body.items[0]?.name,
    };
  }, { id: productId, email: 'cm-browser-nested-approval-order@example.test' });

  expect(nestedCheckout.stage, JSON.stringify(nestedCheckout)).toBe('complete');
  expect(nestedCheckout.customerId).toBeGreaterThan(1);
  expect(nestedCheckout.paymentMethod).toBe('b2bking-approval-gateway');
  expect(nestedCheckout.paymentStatus).toBe('success');
  expect(nestedCheckout.orderStatus).toBe('pcompany');
  expect(nestedCheckout.persistedStatus).toBe('pcompany');
  expect(nestedCheckout.orderId).toBeGreaterThan(0);
  expect(nestedCheckout.orderTotal).toBeTruthy();
  expect(Number(nestedCheckout.orderTotal)).toBeGreaterThan(0);
  expect(Number(nestedCheckout.orderTotal)).toBeLessThan(100);
  expect(nestedCheckout.itemCount).toBe(1);
  expect(nestedCheckout.itemName).toBe('CM Browser Fractional Approval Product');

  // Trigger WooCommerce thank-you hooks before testing the approval permissions.
  await page.goto(nestedCheckout.redirectUrl);
  await expect(page.getByRole('heading', { name: 'Order received' })).toBeVisible();

  const attemptApproval = async orderId => page.evaluate(async id => {
    const nonce = window.b2bking_display_settings?.security || null;
    if (!nonce) {
      return { status: 0, body: 'Missing B2BKing nonce for the current account' };
    }
    const response = await fetch(window.b2bking_display_settings.ajaxurl, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        action: 'b2bking_approve_order',
        security: nonce,
        orderid: String(id),
      }),
    });
    return { status: response.status, body: await response.text() };
  }, orderId);

  const nestedSubaccountAttempt = await attemptApproval(nestedCheckout.orderId);
  expect(nestedSubaccountAttempt.status).toBe(200);
  expect(nestedSubaccountAttempt.body).toContain('Unauthorized');

  await loginAs('cm_browser_parent');
  const grandparentAttempt = await attemptApproval(nestedCheckout.orderId);
  expect(grandparentAttempt.status).toBe(200);
  expect(grandparentAttempt.body).toContain('Unauthorized');

  await loginAs('cm_browser_subaccount');
  const directParentApproval = await attemptApproval(nestedCheckout.orderId);
  expect(directParentApproval.status).toBe(200);
  expect(directParentApproval.body.trim()).toBe('success');
});
