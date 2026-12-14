const { test, expect } = require('@playwright/test');

const baseUrl = process.env.WP_BASE_URL || 'http://127.0.0.1:8080';
const adminUser = process.env.WP_ADMIN_USER || 'admin';
const adminPassword = process.env.WP_ADMIN_PASSWORD || 'ci-test-password';

test('Early Access ignores a late feature-toggle response after AJAX navigation leaves the page', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  const loginResponse = await page.goto(`${baseUrl}/wp-login.php`, { waitUntil: 'domcontentloaded' });
  expect(loginResponse?.status(), 'WordPress login page HTTP status').toBe(200);
  await expect(page.locator('#loginform')).toBeVisible({ timeout: 10000 });
  await page.locator('#user_login').fill(adminUser);
  await page.locator('#user_pass').fill(adminPassword);
  await page.locator('#wp-submit').click();
  await page.waitForURL(url => new URL(url).pathname.includes('/wp-admin/'), { timeout: 15000 });

  await page.goto(`${baseUrl}/wp-admin/admin.php?page=b2bking_early_access`);
  await expect(page.locator('#b2bking_early_access_wrapper')).toBeVisible({ timeout: 10000 });
  await page.waitForFunction(() =>
    window.B2BKingEarlyAccess &&
    typeof window.B2BKingEarlyAccess.cleanupPage === 'function'
  );

  let releaseToggleResponse;
  const toggleResponseGate = new Promise(resolve => {
    releaseToggleResponse = resolve;
  });
  let markToggleRequestSeen;
  const toggleRequestSeen = new Promise(resolve => {
    markToggleRequestSeen = resolve;
  });
  let markToggleRequestFinished;
  const toggleRequestFinished = new Promise(resolve => {
    markToggleRequestFinished = resolve;
  });

  await page.route('**/admin-ajax.php*', async route => {
    const postData = route.request().postData() || '';
    if (postData.includes('b2bking_early_access_toggle_feature')) {
      markToggleRequestSeen();
      await toggleResponseGate;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, data: { message: 'Feature updated' } }),
      });
      markToggleRequestFinished();
      return;
    }
    await route.continue();
  });

  const toggle = page.locator('#b2bking_early_access_wrapper .b2bking-feature-enabled').first();
  const toggleSwitch = toggle.locator('xpath=..');
  await expect(toggleSwitch).toBeVisible();
  const toggleWasChecked = await toggle.isChecked();
  // The checkbox input is visually hidden by the custom switch; click its visible label.
  await toggleSwitch.click();
  if (toggleWasChecked) {
    await expect(toggle).not.toBeChecked();
  } else {
    await expect(toggle).toBeChecked();
  }
  await toggleRequestSeen;

  await page.evaluate(() => {
    const manager = window.B2BKingEarlyAccess;
    window.__b2bkingEarlyAccessLateUiUpdates = 0;
    manager.showNotification = () => { window.__b2bkingEarlyAccessLateUiUpdates += 1; };
    manager.updateStats = () => { window.__b2bkingEarlyAccessLateUiUpdates += 1; };
    manager.updateFeatureStatus = () => { window.__b2bkingEarlyAccessLateUiUpdates += 1; };

    document.getElementById('b2bking_early_access_wrapper')?.remove();
    window.b2bkingEarlyAccessCleanup();
  });

  releaseToggleResponse();
  await toggleRequestFinished;
  await page.waitForTimeout(800);

  expect(
    await page.evaluate(() => window.__b2bkingEarlyAccessLateUiUpdates),
    'A response from the previous page must not render notifications or update page statistics'
  ).toBe(0);
  expect(
    await page.evaluate(() => window.B2BKingEarlyAccess.pageRoot),
    'The manager must release the old page root'
  ).toBe(null);
  expect(
    await page.evaluate(() => window.B2BKingEarlyAccess.pageTimeouts.size),
    'The previous page must leave no scheduled UI callbacks'
  ).toBe(0);
  expect(pageErrors, 'Early Access stale-response browser errors').toEqual([]);
});

test('Early Access manager stays singleton when access.js is loaded again', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  const loginResponse = await page.goto(`${baseUrl}/wp-login.php`, { waitUntil: 'domcontentloaded' });
  expect(loginResponse?.status(), 'WordPress login page HTTP status').toBe(200);
  await expect(page.locator('#loginform')).toBeVisible({ timeout: 10000 });
  // Fill username first and password last to avoid Chromium autofill clearing the password.
  await page.locator('#user_login').fill(adminUser);
  await page.locator('#user_pass').fill(adminPassword);
  await page.locator('#wp-submit').click();
  await page.waitForURL(url => new URL(url).pathname.includes('/wp-admin/'), { timeout: 15000 });

  await page.goto(`${baseUrl}/wp-admin/admin.php?page=b2bking_early_access`);
  await expect(page.locator('#b2bking_early_access_wrapper')).toBeVisible({ timeout: 10000 });

  await page.waitForFunction(() =>
    window.B2BKingEarlyAccess &&
    typeof window.B2BKingEarlyAccess.reinitialize === 'function'
  );

  const scriptUrl = await page.evaluate(() =>
    performance.getEntriesByType('resource')
      .map(entry => entry.name)
      .find(url => url.includes('/modules/early-access/access.js'))
  );
  expect(scriptUrl, 'Early Access manager script URL from Resource Timing').toBeTruthy();

  await page.evaluate(() => {
    window.__b2bkingOriginalEarlyAccessManager = window.B2BKingEarlyAccess;
  });

  await page.addScriptTag({ url: scriptUrl });

  expect(
    await page.evaluate(() =>
      window.B2BKingEarlyAccess === window.__b2bkingOriginalEarlyAccessManager
    ),
    'Re-executing access.js must reuse the existing Early Access manager'
  ).toBe(true);

  expect(pageErrors, 'Uncaught browser JavaScript errors').toEqual([]);
});
