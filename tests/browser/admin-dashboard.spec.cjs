const { test, expect } = require('@playwright/test');

const baseUrl = process.env.WP_BASE_URL || 'http://127.0.0.1:8080';
const adminUser = process.env.WP_ADMIN_USER || 'admin';
const adminPassword = process.env.WP_ADMIN_PASSWORD || 'ci-test-password';

test.beforeEach(async ({ page }) => {
  const loginResponse = await page.goto(`${baseUrl}/wp-login.php`, { waitUntil: 'domcontentloaded' });
  expect(loginResponse?.status(), 'WordPress login page HTTP status').toBe(200);
  await expect(page.locator('#loginform')).toBeVisible({ timeout: 10000 });
  await page.locator('#user_login').fill(adminUser);
  await page.locator('#user_pass').fill(adminPassword);
  await expect(page.locator('#user_login')).toHaveValue(adminUser);
  await expect(page.locator('#user_pass')).toHaveValue(adminPassword);
  await page.locator('#wp-submit').click();
  await page.waitForURL(url => url.pathname.includes('/wp-admin/'), { timeout: 15000 });

  const authCookies = await page.context().cookies(baseUrl);
  expect(authCookies.some(cookie => cookie.name.startsWith('wordpress_logged_in_')), 'WordPress login cookie is present').toBe(true);
});

for (const screen of [
  { label: 'Dashboard', slug: 'b2bking_dashboard' },
  { label: 'Reports', slug: 'b2bking_reports' },
]) {
  test(`${screen.label} loads Chartist before admin scripts without browser errors`, async ({ page }) => {
    const pageErrors = [];
    const chartistResponses = [];

    page.on('pageerror', error => pageErrors.push(error.message));
    page.on('response', response => {
      if (response.url().includes('adminglobal.js') || response.url().includes('chartist') || response.url().includes('jquery.dataTables')) {
        chartistResponses.push({ url: response.url(), status: response.status() });
      }
    });

    const response = await page.goto(`${baseUrl}/wp-admin/admin.php?page=${screen.slug}`, {
      waitUntil: 'networkidle',
    });

    expect(response?.status(), `${screen.label} page HTTP status`).toBe(200);
    await expect(page.locator('#wpbody-content')).toBeVisible();
    await page.waitForFunction(() => typeof window.Chartist !== 'undefined');

    expect(
      chartistResponses.length,
      `${screen.label} must load the Chartist library and tooltip plugin`
    ).toBeGreaterThanOrEqual(2);
    expect(
      chartistResponses.every(item => item.status === 200),
      JSON.stringify(chartistResponses)
    ).toBe(true);
    expect(pageErrors, `${screen.label} uncaught browser JavaScript errors`).toEqual([]);
  });
}


for (const screen of [
  { label: 'WordPress profile', path: '/wp-admin/profile.php' },
  { label: 'WordPress user edit', path: '/wp-admin/user-edit.php?user_id=1' },
]) {
  test(`${screen.label} loads CRM Hub assets without dashboard libraries`, async ({ page }) => {
    const pageErrors = [];
    const loadedAssets = [];

    page.on('pageerror', error => pageErrors.push(error.message));
    page.on('response', response => {
      if (response.url().includes('adminglobal.js') || response.url().includes('sweetalert2') || response.url().includes('chartist') || response.url().includes('jquery.dataTables')) {
        loadedAssets.push({ url: response.url(), status: response.status() });
      }
    });

    const response = await page.goto(`${baseUrl}${screen.path}`, { waitUntil: 'networkidle' });
    expect(response?.status(), `${screen.label} page HTTP status`).toBe(200);
    await expect(page.locator('#wpbody-content')).toBeVisible();
    await page.waitForFunction(() =>
      typeof window.b2bking !== 'undefined' &&
      typeof window.b2bking_params !== 'undefined' &&
      typeof window.wp?.media !== 'undefined'
    );

    expect(loadedAssets.some(item => item.url.includes('adminglobal.js')), 'shared B2BKing admin script is loaded').toBe(true);
    expect(loadedAssets.some(item => item.url.includes('sweetalert2')), 'SweetAlert2 is loaded').toBe(true);
    expect(loadedAssets.filter(item => item.url.includes('adminglobal.js') || item.url.includes('sweetalert2')).every(item => item.status === 200)).toBe(true);
    expect(loadedAssets.some(item => item.url.includes('chartist') || item.url.includes('jquery.dataTables')), 'dashboard and DataTables libraries stay off user profile screens').toBe(false);
    expect(pageErrors, `${screen.label} uncaught browser JavaScript errors`).toEqual([]);
  });
}

for (const screen of [
  { label: 'Legacy WooCommerce orders', path: '/wp-admin/edit.php?post_type=shop_order' },
  { label: 'HPOS WooCommerce orders', path: '/wp-admin/admin.php?page=wc-orders' },
]) {
  test(`${screen.label} does not load B2BKing global admin scripts`, async ({ page }) => {
    const pageErrors = [];
    const loadedAssets = [];

    page.on('pageerror', error => pageErrors.push(error.message));
    page.on('response', response => {
      if (response.url().includes('adminglobal.js') || response.url().includes('chartist') || response.url().includes('jquery.dataTables')) {
        loadedAssets.push({ url: response.url(), status: response.status() });
      }
    });

    const response = await page.goto(`${baseUrl}${screen.path}`, { waitUntil: 'networkidle' });
    expect(response?.status(), `${screen.label} page HTTP status`).toBe(200);
    await expect(page.locator('#wpbody-content')).toBeVisible();
    expect(loadedAssets, 'B2BKing global admin JS, Chartist and DataTables are not requested').toEqual([]);
    expect(pageErrors, `${screen.label} uncaught browser JavaScript errors`).toEqual([]);
  });
}


test('Unified B2B admin has no separate Core installer or activation prompt', async ({ page }) => {
  const requestedUrls = [];
  page.on('request', request => requestedUrls.push(request.url()));

  const dashboardResponse = await page.goto(`${baseUrl}/wp-admin/admin.php?page=b2bking_dashboard`, {
    waitUntil: 'networkidle',
  });
  expect(dashboardResponse?.status(), 'B2BKing Dashboard HTTP status').toBe(200);
  await expect(page.locator('#wpbody-content')).toBeVisible();

  const dashboardText = await page.locator('#wpbody-content').innerText();
  const adminMenuText = await page.locator('#adminmenu').innerText();
  expect(dashboardText).not.toMatch(/(?:install|activate).{0,50}B2BKing Core|B2BKing Core.{0,50}(?:install|activate)/i);
  expect(adminMenuText).not.toMatch(/B2BKing Core|Install Core|Activate Core/i);

  const pluginsResponse = await page.goto(`${baseUrl}/wp-admin/plugins.php`, {
    waitUntil: 'networkidle',
  });
  expect(pluginsResponse?.status(), 'Plugins page HTTP status').toBe(200);
  await expect(page.locator('#the-list')).toBeVisible();

  const pluginRows = await page.locator('#the-list tr').allTextContents();
  const pluginsText = pluginRows.join('\n');
  expect(pluginsText).not.toMatch(/b2bking-wholesale-for-woocommerce/i);
  expect(pluginsText).not.toMatch(/(?:install|activate).{0,50}B2BKing Core|B2BKing Core.{0,50}(?:install|activate)/i);
  expect(await page.locator('a[href*="plugin-install.php"][href*="b2bking-wholesale-for-woocommerce"]').count()).toBe(0);
  expect(
    requestedUrls.some(url => url.includes('b2bking-wholesale-for-woocommerce')),
    'no separate Core plugin information or download request is made'
  ).toBe(false);
});
