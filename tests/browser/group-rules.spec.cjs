const { test, expect } = require('@playwright/test');

const baseUrl = process.env.WP_BASE_URL || 'http://127.0.0.1:8080';
const adminUser = process.env.WP_ADMIN_USER || 'admin';
const adminPassword = process.env.WP_ADMIN_PASSWORD || 'ci-test-password';

function matchesGroupRulesAjax(response) {
  const requestBody = response.request().postData() || '';
  const params = new URLSearchParams(requestBody);

  return response.url().includes('/wp-admin/admin-ajax.php') &&
    params.get('action') === 'b2bking_group_rules_pro_load_rules' &&
    response.status() === 200;
}

test('Group Rules controller stays singleton when its script is loaded again', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  const loginResponse = await page.goto(`${baseUrl}/wp-login.php`, { waitUntil: 'domcontentloaded' });
  expect(loginResponse?.status(), 'WordPress login page HTTP status').toBe(200);
  await expect(page.locator('#loginform')).toBeVisible({ timeout: 10000 });
  await page.locator('#user_pass').fill(adminPassword);
  await page.locator('#user_login').fill(adminUser);
  await page.locator('#wp-submit').click();
  await page.waitForURL(url => new URL(url).pathname.includes('/wp-admin/'), { timeout: 15000 });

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
    window.__b2bkingOriginalGroupRulesInstance = window.b2bkingGroupRulesProInstance;
  });

  const reinitializeResponsePromise = page.waitForResponse(matchesGroupRulesAjax);
  await page.addScriptTag({ url: scriptUrl });
  await reinitializeResponsePromise;

  expect(
    await page.evaluate(() =>
      window.b2bkingGroupRulesProInstance === window.__b2bkingOriginalGroupRulesInstance
    ),
    'Re-executing group-rules-pro.js must reuse the existing controller'
  ).toBe(true);

  expect(pageErrors, 'Uncaught browser JavaScript errors').toEqual([]);
});
