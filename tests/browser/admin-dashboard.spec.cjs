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
  await page.locator('#wp-submit').click();
  await page.waitForLoadState('domcontentloaded');

  if (!/wp-admin/.test(page.url())) {
    const loginError = await page.locator('#login_error').textContent().catch(() => '');
    throw new Error(`WordPress admin login did not redirect. URL: ${page.url()}. Login message: ${loginError}`);
  }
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
      if (/chartist(?:-plugin-tooltip)?(?:\\.min)?\\.js/i.test(response.url())) {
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
