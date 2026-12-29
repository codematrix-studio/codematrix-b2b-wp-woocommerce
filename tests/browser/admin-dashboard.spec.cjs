const { test, expect } = require('@playwright/test');
const { loginAsAdmin } = require('./helpers/admin-login');

const baseUrl = process.env.WP_BASE_URL || 'http://127.0.0.1:8080';
const adminUser = process.env.WP_ADMIN_USER || 'admin';
const adminPassword = process.env.WP_ADMIN_PASSWORD || 'ci-test-password';

test.beforeEach(async ({ page }) => {
  await loginAsAdmin(page, { baseUrl, adminUser, adminPassword });
});

test('vendored Chartist extend blocks prototype-pollution keys without losing its legacy API', async ({ page }) => {
  const response = await page.goto(`${baseUrl}/wp-admin/admin.php?page=b2bking_dashboard`, {
    waitUntil: 'networkidle'
  });
  expect(response?.status(), 'Dashboard HTTP status for Chartist security regression').toBe(200);
  await page.waitForFunction(() =>
    typeof window.Chartist?.extend === 'function' &&
    typeof window.Chartist?.Line === 'function'
  );

  const pollutionResults = await page.evaluate(() => {
    const probes = [
      ['__proto__', '{"__proto__":{"__cmChartistCve45435ProtoProbe":"polluted"}}'],
      ['constructor.prototype', '{"constructor":{"prototype":{"__cmChartistCve45435ConstructorProbe":"polluted"}}}']
    ];

    return probes.map(([label, payload]) => {
      const marker = label === '__proto__'
        ? '__cmChartistCve45435ProtoProbe'
        : '__cmChartistCve45435ConstructorProbe';

      try {
        window.Chartist.extend({}, JSON.parse(payload));
        return {
          label,
          polluted: Object.prototype.hasOwnProperty.call(Object.prototype, marker)
        };
      } finally {
        if (Object.prototype.hasOwnProperty.call(Object.prototype, marker)) {
          delete Object.prototype[marker];
        }
      }
    });
  });

  expect(pollutionResults).toEqual([
    { label: '__proto__', polluted: false },
    { label: 'constructor.prototype', polluted: false }
  ]);
  expect(await page.evaluate(() => window.Chartist.version)).toBe('0.11.0');
  expect(await page.evaluate(() => typeof window.Chartist.Line)).toBe('function');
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


test('B2BKing settings do not load admin export libraries', async ({ page }) => {
  const response = await page.goto(`${baseUrl}/wp-admin/admin.php?page=b2bking`, { waitUntil: 'networkidle' });
  expect(response?.status(), 'B2BKing settings page HTTP status').toBe(200);

  const crmHubStyles = await page.locator('link[rel="stylesheet"][href]').evaluateAll(nodes =>
    nodes.map(node => node.href).filter(url => url.includes('/admin/assets/css/crm-hub.css'))
  );
  expect(crmHubStyles, 'CRM Hub stylesheet must stay off general settings screens').toEqual([]);
  const customersTableStyles = await page.locator('link[rel="stylesheet"][href]').evaluateAll(nodes =>
    nodes.map(node => node.href).filter(url => url.includes('/admin/assets/css/customers-table.css'))
  );
  expect(customersTableStyles, 'Customers table stylesheet must stay off general settings screens').toEqual([]);
  const groupsDashboardStyles = await page.locator('link[rel="stylesheet"][href]').evaluateAll(nodes =>
    nodes.map(node => node.href).filter(url => url.includes('/admin/assets/css/groups-dashboard.css'))
  );
  expect(groupsDashboardStyles, 'Groups dashboard stylesheet must stay off general settings screens').toEqual([]);



  const colorPickerScripts = await page.locator('script[src]').evaluateAll(nodes =>
    nodes
      .map(node => node.src)
      .filter(url => /wp-color-picker(?:\.min)?\.js/i.test(url))
  );
  expect(colorPickerScripts, 'Native color inputs must not load WordPress Color Picker JavaScript').toEqual([]);

  const offerPdfAssets = await page.locator('script[src]').evaluateAll(nodes =>
    nodes.map(node => node.src).filter(url => /offer-pdf\.js|pdfmake\.min\.js|vfs_fonts\.js/i.test(url))
  );
  expect(offerPdfAssets, 'General B2BKing settings must not load Offer-only PDF assets').toEqual([]);

  const offerProductSelectorAssets = await page.locator('script[src]').evaluateAll(nodes =>
    nodes.map(node => node.src).filter(url => /offer-product-selectors\.js/i.test(url))
  );
  expect(offerProductSelectorAssets, 'General settings must not load the Offer-only product selector initializer').toEqual([]);

  const exportAssets = await page.locator('script[src], link[rel="stylesheet"][href]').evaluateAll(nodes =>
    nodes
      .map(node => node.src || node.href)
      .filter(url => /jquery\.dataTables|dataTables\.buttons|pdfmake|vfs_fonts|buttons\.(print|colVis|html5)/i.test(url))
  );
  expect(exportAssets, 'Settings screen must not request DataTables or PDF export assets').toEqual([]);

  const customerPricingAssets = await page.locator('script[src], link[rel="stylesheet"][href]').evaluateAll(nodes =>
    nodes
      .map(node => node.src || node.href)
      .filter(url => url.includes('/modules/customer-pricing/customer-pricing.js') ||
        url.includes('/modules/customer-pricing/customer-pricing.css'))
  );
  expect(customerPricingAssets, 'Customer Pricing assets must stay off unrelated B2BKing settings screens').toEqual([]);

  const mediaLibraryAvailable = await page.evaluate(() => typeof window.wp?.media !== 'undefined');
  expect(mediaLibraryAvailable, 'Settings screen must not enqueue the WordPress Media Library by default').toBe(false);
});

test('Unrelated WordPress admin screens omit B2BKing global CSS after its onboarding notice is dismissed', async ({ page }) => {
  const dashboardResponse = await page.goto(`${baseUrl}/wp-admin/index.php`, { waitUntil: 'networkidle' });
  expect(dashboardResponse?.status(), 'WordPress Dashboard HTTP status').toBe(200);

  const onboardingDismissButton = page.locator('.b2bking_dismiss_onboarding_notice button.notice-dismiss').first();
  if (await onboardingDismissButton.isVisible().catch(() => false)) {
    const dismissalResponse = page.waitForResponse(response =>
      response.url().includes('admin-ajax.php') &&
      (response.request().postData() || '').includes('action=b2bking_dismiss_onboarding_admin_notice')
    );
    await onboardingDismissButton.click();
    const response = await dismissalResponse;
    expect(response.ok(), 'Onboarding notice dismissal must be saved before checking unrelated screens').toBe(true);
  }

  const response = await page.goto(`${baseUrl}/wp-admin/options-general.php`, { waitUntil: 'networkidle' });
  expect(response?.status(), 'WordPress General Settings HTTP status').toBe(200);
  const globalStyles = await page.locator('link[rel="stylesheet"][href]').evaluateAll(nodes =>
    nodes.map(node => node.href).filter(url => url.includes('/admin/assets/css/adminglobal.css'))
  );
  expect(globalStyles, 'Unrelated WordPress settings screens must not load the 160 KB B2BKing stylesheet').toEqual([]);
});

for (const screen of [
  { label: 'WordPress Users list', path: '/wp-admin/users.php' },
  { label: 'Product categories', path: '/wp-admin/edit-tags.php?taxonomy=product_cat&post_type=product' },
]) {
  test(`${screen.label} retains B2BKing shared admin styles`, async ({ page }) => {
    const response = await page.goto(`${baseUrl}${screen.path}`, { waitUntil: 'networkidle' });
    expect(response?.status(), `${screen.label} HTTP status`).toBe(200);
    await expect(page.locator('link[rel="stylesheet"][href*="/admin/assets/css/adminglobal.css"]')).toHaveCount(1);
  });
}

for (const screen of [
  { label: 'Groups dashboard', path: '/wp-admin/admin.php?page=b2bking_groups' },
  { label: 'B2C users settings', path: '/wp-admin/admin.php?page=b2bking_b2c_users' },
  { label: 'Logged-out users settings', path: '/wp-admin/admin.php?page=b2bking_logged_out_users' },
]) {
  test(`${screen.label} loads its dedicated stylesheet`, async ({ page }) => {
    const response = await page.goto(`${baseUrl}${screen.path}`, { waitUntil: 'networkidle' });
    expect(response?.status(), `${screen.label} HTTP status`).toBe(200);
    await expect(page.locator('link[rel="stylesheet"][href*="/admin/assets/css/groups-dashboard.css"]')).toHaveCount(1);
  });
}

test('Reports load CSV/PDF export assets without print or column-visibility extensions', async ({ page }) => {
  const response = await page.goto(`${baseUrl}/wp-admin/admin.php?page=b2bking_reports`, { waitUntil: 'networkidle' });
  expect(response?.status(), 'Reports page HTTP status').toBe(200);

  const exportAssets = await page.locator('script[src], link[rel="stylesheet"][href]').evaluateAll(nodes =>
    nodes
      .map(node => node.src || node.href)
      .filter(url => /dataTables\.buttons|pdfmake|vfs_fonts|buttons\.(print|colVis|html5)/i.test(url))
  );

  expect(exportAssets.some(url => /dataTables\.buttons\.min\.js/i.test(url))).toBe(true);
  const customersTableStyles = await page.locator('link[rel="stylesheet"][href]').evaluateAll(nodes =>
    nodes.map(node => node.href).filter(url => url.includes('/admin/assets/css/customers-table.css'))
  );
  expect(customersTableStyles, 'Reports must not load the Customers-only stylesheet').toEqual([]);
  expect(exportAssets.some(url => /buttons\.html5\.min\.js/i.test(url))).toBe(true);
  expect(exportAssets.some(url => /pdfmake\.min\.js/i.test(url))).toBe(true);
  expect(exportAssets.some(url => /vfs_fonts\.js/i.test(url))).toBe(true);
  expect(exportAssets.some(url => /buttons\.(print|colVis)\.min\.js/i.test(url))).toBe(false);
});

test('B2BKing settings do not load jQuery UI Sortable', async ({ page }) => {
  const requestedAssets = [];
  page.on('request', request => {
    if (/jquery-ui-sortable/i.test(request.url())) {
      requestedAssets.push(request.url());
    }
  });

  const response = await page.goto(`${baseUrl}/wp-admin/admin.php?page=b2bking`, {
    waitUntil: 'networkidle',
  });

  expect(response?.status(), 'B2BKing settings page HTTP status').toBe(200);
  expect(requestedAssets, 'Settings screen must not request jQuery UI Sortable').toEqual([]);
});

test('B2BKing settings do not load jQuery UI Core without Sortable', async ({ page }) => {
  const requestedAssets = [];
  page.on('request', request => {
    if (/jquery-ui-core/i.test(request.url())) {
      requestedAssets.push(request.url());
    }
  });

  const response = await page.goto(`${baseUrl}/wp-admin/admin.php?page=b2bking`, {
    waitUntil: 'networkidle',
  });

  expect(response?.status(), 'B2BKing settings page HTTP status').toBe(200);
  expect(requestedAssets, 'Settings screen must not request jQuery UI Core').toEqual([]);
});

test('B2BKing settings scripts load jQuery and Semantic UI before admin.js', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  const response = await page.goto(`${baseUrl}/wp-admin/admin.php?page=b2bking`, { waitUntil: 'networkidle' });
  expect(response?.status(), 'B2BKing settings page HTTP status').toBe(200);
  await expect(page.locator('#wpbody-content')).toBeVisible();
  await page.waitForFunction(() =>
    typeof window.jQuery !== 'undefined' &&
    typeof window.jQuery.fn.accordion === 'function' &&
    typeof window.jQuery.fn.dropdown === 'function' &&
    typeof window.jQuery.fn.tab === 'function'
  );

  const scripts = await page.locator('script[src]').evaluateAll(nodes => nodes.map(node => ({ id: node.id, src: node.src })));
  const jqueryIndex = scripts.findIndex(item => item.id === 'jquery-core-js' || item.src.includes('/wp-includes/js/jquery/jquery.min.js'));
  const semanticIndex = scripts.findIndex(item => item.src.includes('/semantic.min.js'));
  const adminIndex = scripts.findIndex(item => item.src.includes('/admin/assets/js/admin.js'));

  expect(jqueryIndex, 'WordPress jQuery core script must be present').toBeGreaterThanOrEqual(0);
  expect(semanticIndex, 'Semantic UI must be loaded').toBeGreaterThan(jqueryIndex);
  expect(adminIndex, 'B2BKing admin.js must be loaded after Semantic UI').toBeGreaterThan(semanticIndex);
  expect(scripts.some(item => item.src.includes('/chartist/chartist.min.js')), 'Chartist must not load on the Settings screen').toBe(false);
  expect(scripts.some(item => item.src.includes('/chartist/chartist-plugin-tooltip.min.js')), 'The Chartist tooltip must not load on the Settings screen').toBe(false);
  const chartistStyles = await page.locator('link[rel="stylesheet"][href]').evaluateAll(nodes => nodes.map(node => node.href).filter(url => url.includes('/chartist/chartist.min.css')));
  expect(chartistStyles, 'Chartist CSS must not load on the Settings screen').toEqual([]);
  expect(pageErrors, 'B2BKing settings uncaught browser JavaScript errors').toEqual([]);
});

test('B2BKing AJAX navigation lazily loads Chartist before rendering Dashboard charts', async ({ page }) => {
  const pageErrors = [];
  const chartistResponses = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('response', response => {
    if (response.url().includes('chartist.min.js') || response.url().includes('chartist-plugin-tooltip.min.js') || response.url().includes('chartist.min.css')) {
      chartistResponses.push({ url: response.url(), status: response.status() });
    }
  });

  const settingsResponse = await page.goto(`${baseUrl}/wp-admin/admin.php?page=b2bking`, {
    waitUntil: 'networkidle'
  });
  expect(settingsResponse?.status(), 'B2BKing Settings HTTP status').toBe(200);
  await page.waitForFunction(() => typeof window.page_switch === 'function');
  expect(await page.evaluate(() => typeof window.Chartist)).toBe('undefined');

  await page.evaluate(() => window.page_switch('dashboard'));

  await expect(page.locator('.b2bking_dashboard_page_wrapper')).toBeVisible({ timeout: 15000 });
  await expect.poll(() => page.evaluate(() =>
    typeof window.Chartist?.Line === 'function' &&
    typeof window.Chartist?.plugins?.tooltip === 'function'
  )).toBe(true);
  await expect(page.locator('.campaign svg')).toBeVisible({ timeout: 15000 });

  expect(chartistResponses.map(item => item.url).filter(url => url.includes('chartist.min.js'))).toHaveLength(1);
  expect(chartistResponses.map(item => item.url).filter(url => url.includes('chartist-plugin-tooltip.min.js'))).toHaveLength(1);
  expect(chartistResponses.map(item => item.url).filter(url => url.includes('chartist.min.css'))).toHaveLength(1);
  expect(chartistResponses.every(item => item.status === 200), JSON.stringify(chartistResponses)).toBe(true);
  expect(pageErrors, 'AJAX Dashboard uncaught browser JavaScript errors').toEqual([]);
});

test('B2BKing AJAX navigation loads report CSV/PDF export assets on demand', async ({ page }) => {
  const assetResponses = [];
  page.on('response', response => {
    if (['jquery.dataTables', 'dataTables.buttons', 'pdfmake', 'vfs_fonts', 'buttons.print', 'buttons.colVis', 'buttons.html5'].some(asset => response.url().includes(asset))) {
      assetResponses.push({ url: response.url(), status: response.status() });
    }
  });

  const response = await page.goto(`${baseUrl}/wp-admin/admin.php?page=b2bking`, { waitUntil: 'networkidle' });
  expect(response?.status(), 'B2BKing Settings HTTP status').toBe(200);
  await page.waitForFunction(() => typeof window.page_switch === 'function');
  expect(await page.evaluate(() => typeof window.jQuery.fn.DataTable)).toBe('undefined');

  await page.evaluate(() => window.page_switch('reports'));
  await expect(page.locator('.b2bking_reports_page_wrapper')).toBeVisible({ timeout: 15000 });
  await expect.poll(() => page.evaluate(() => {
    const buttons = window.jQuery.fn.dataTable?.ext?.buttons;
    return typeof window.jQuery.fn.DataTable === 'function' &&
      !!buttons?.csvHtml5 &&
      !!buttons?.pdfHtml5 &&
      typeof window.pdfMake?.createPdf === 'function';
  })).toBe(true);

  const requestedUrls = assetResponses.map(item => item.url);
  expect(requestedUrls.some(url => url.includes('jquery.dataTables.min.js'))).toBe(true);
  expect(requestedUrls.some(url => url.includes('dataTables.buttons.min.js'))).toBe(true);
  expect(requestedUrls.some(url => url.includes('pdfmake.min.js'))).toBe(true);
  expect(requestedUrls.some(url => url.includes('vfs_fonts.js'))).toBe(true);
  expect(requestedUrls.some(url => url.includes('buttons.html5.min.js'))).toBe(true);
  expect(requestedUrls.some(url => url.includes('buttons.print.min.js') || url.includes('buttons.colVis.min.js'))).toBe(false);
  expect(assetResponses.every(item => item.status === 200), JSON.stringify(assetResponses)).toBe(true);
});

test('Admin Tippy waits for its Popper dependency before initialization', async ({ page }) => {
  const pageErrors = [];
  const assetResponses = [];

  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('response', response => {
    if (response.url().includes('/popper/popper.min.js') || response.url().includes('/popper/tippy.min.js')) {
      assetResponses.push({ url: response.url(), status: response.status() });
    }
  });

  const response = await page.goto(`${baseUrl}/wp-admin/admin.php?page=b2bking_dashboard`, { waitUntil: 'networkidle' });
  expect(response?.status(), 'Dashboard page HTTP status').toBe(200);
  await expect(page.locator('#wpbody-content')).toBeVisible();
  await page.waitForFunction(() => typeof window.Popper !== 'undefined' && typeof window.tippy === 'function');

  const scriptOrder = await page.locator('script[src]').evaluateAll(scripts => scripts.map(script => script.src));
  const popperIndex = scriptOrder.findIndex(url => url.includes('/popper/popper.min.js'));
  const tippyIndex = scriptOrder.findIndex(url => url.includes('/popper/tippy.min.js'));

  expect(popperIndex, 'Popper must be enqueued on the B2BKing dashboard').toBeGreaterThanOrEqual(0);
  expect(tippyIndex, 'Tippy must be enqueued on the B2BKing dashboard').toBeGreaterThan(popperIndex);
  expect(assetResponses.length, 'Both tooltip dependencies must respond').toBe(2);
  expect(assetResponses.every(item => item.status === 200), JSON.stringify(assetResponses)).toBe(true);
  expect(pageErrors, 'Dashboard uncaught browser JavaScript errors').toEqual([]);
});

test('B2B Customers page loads the dedicated CRM Hub and table stylesheets', async ({ page }) => {
  const assetResponses = [];
  page.on('response', response => {
    if (
      response.url().includes('/admin/assets/css/crm-hub.css') ||
      response.url().includes('/admin/assets/css/customers-table.css') ||
      response.url().includes('/admin/assets/js/crm-hub-admin.js')
    ) {
      assetResponses.push({ url: response.url(), status: response.status() });
    }
  });

  const response = await page.goto(`${baseUrl}/wp-admin/admin.php?page=b2bking_customers`, {
    waitUntil: 'networkidle',
  });
  expect(response?.status(), 'B2B Customers page HTTP status').toBe(200);
  await expect(page.locator('#b2bking_admin_customers_table')).toBeVisible();
  await page.waitForFunction(() => typeof window.b2bkingInitializeCrmHubAdmin === 'function');
  await expect(page.locator('link[rel="stylesheet"][href*="/admin/assets/css/crm-hub.css"]')).toHaveCount(1);
  await expect(page.locator('link[rel="stylesheet"][href*="/admin/assets/css/customers-table.css"]')).toHaveCount(1);

  expect(assetResponses).toHaveLength(3);
  const crmStyleResponse = assetResponses.find(item => item.url.includes('/admin/assets/css/crm-hub.css'));
  const customersStyleResponse = assetResponses.find(item => item.url.includes('/admin/assets/css/customers-table.css'));
  const crmScriptResponse = assetResponses.find(item => item.url.includes('/admin/assets/js/crm-hub-admin.js'));
  expect(crmStyleResponse?.status, 'CRM Hub stylesheet must load successfully').toBe(200);
  expect(customersStyleResponse?.status, 'Customers table stylesheet must load successfully').toBe(200);
  expect(crmScriptResponse?.status, 'CRM Hub admin module must load successfully').toBe(200);

});


test('Customers AJAX navigation loads its table stylesheet on demand', async ({ page }) => {
  const assetResponses = [];
  page.on('response', response => {
    if (
      response.url().includes('/admin/assets/css/crm-hub.css') ||
      response.url().includes('/admin/assets/css/customers-table.css') ||
      response.url().includes('/admin/assets/js/crm-hub-admin.js')
    ) {
      assetResponses.push({ url: response.url(), status: response.status() });
    }
  });

  const response = await page.goto(`${baseUrl}/wp-admin/admin.php?page=b2bking`, {
    waitUntil: 'networkidle',
  });
  expect(response?.status(), 'B2BKing settings page HTTP status').toBe(200);
  await expect.poll(() => page.evaluate(() => typeof window.page_switch)).toBe('function');

  await page.evaluate(() => window.page_switch('customers'));
  await expect(page.locator('#b2bking_admin_customers_table')).toBeVisible({ timeout: 30000 });
  await page.waitForFunction(() => typeof window.b2bkingInitializeCrmHubAdmin === 'function');
  await expect(page.locator('link[rel="stylesheet"][href*="/admin/assets/css/crm-hub.css"]')).toHaveCount(1);
  await expect(page.locator('link[rel="stylesheet"][href*="/admin/assets/css/customers-table.css"]')).toHaveCount(1);
  expect(assetResponses).toHaveLength(3);
  const crmStyleResponse = assetResponses.find(item => item.url.includes('/admin/assets/css/crm-hub.css'));
  const customersStyleResponse = assetResponses.find(item => item.url.includes('/admin/assets/css/customers-table.css'));
  const crmScriptResponse = assetResponses.find(item => item.url.includes('/admin/assets/js/crm-hub-admin.js'));
  expect(crmStyleResponse?.status).toBe(200);
  expect(customersStyleResponse?.status).toBe(200);
  expect(crmScriptResponse?.status, 'CRM Hub module must load before AJAX Customers content is initialized').toBe(200);
});

test('CRM profile loads Customer Pricing dependencies before their consumer scripts', async ({ page }) => {
  const pageErrors = [];
  const assetResponses = [];
  const requiredAssetPattern = /crm-hub-admin\\.js|sweetalert2\.all\.min\.js|adminglobal\.js|select2(?:\.full)?\.min\.(?:js|css)|popper\.min\.js|tippy\.min\.js|customer-pricing\.js/i;
  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('response', response => {
    if (requiredAssetPattern.test(response.url())) {
      assetResponses.push({ url: response.url(), status: response.status() });
    }
  });

  const response = await page.goto(`${baseUrl}/wp-admin/profile.php`, { waitUntil: 'networkidle' });
  expect(response?.status(), 'WordPress profile page HTTP status').toBe(200);
  await expect(page.locator('link[rel="stylesheet"][href*="/admin/assets/css/crm-hub.css"]'), 'CRM profile must load its dedicated stylesheet').toHaveCount(1);
  await expect(page.locator('#wpbody-content')).toBeVisible();
  await page.waitForFunction(() =>
    typeof window.Swal?.fire === 'function' &&
    typeof window.b2bking !== 'undefined' &&
    typeof window.tippy === 'function' &&
    typeof window.jQuery?.fn?.select2 === 'function'
  );

  const resources = await page.locator('script[src], link[rel="stylesheet"][href]').evaluateAll(nodes =>
    nodes.map(node => ({ id: node.id || '', url: node.src || node.href }))
  );
  const indexOfScript = needle => resources.findIndex(item =>
    item.id.endsWith('-js') && item.url.includes(needle)
  );
  const positions = {
    crmHubAdmin: indexOfScript('/admin/assets/js/crm-hub-admin.js'),
    sweetalert: indexOfScript('/sweetalert/sweetalert2.all.min.js'),
    popper: indexOfScript('/popper/popper.min.js'),
    tippy: indexOfScript('/popper/tippy.min.js'),
    select2: resources.findIndex(item => /\/(?:select2\/select2|selectWoo\/selectWoo)(?:\.full)?\.min\.js(?:\?|$)/i.test(item.url)),
    customerPricing: indexOfScript('/modules/customer-pricing/customer-pricing.js'),
    admin: indexOfScript('/admin/assets/js/adminglobal.js')
  };

  expect(positions.crmHubAdmin, JSON.stringify(positions)).toBeGreaterThanOrEqual(0);
  expect(positions.admin, JSON.stringify(positions)).toBeGreaterThan(positions.crmHubAdmin);
  expect(positions.sweetalert, JSON.stringify(positions)).toBeGreaterThanOrEqual(0);
  expect(positions.popper, JSON.stringify(positions)).toBeGreaterThanOrEqual(0);
  expect(positions.tippy, JSON.stringify(positions)).toBeGreaterThan(positions.popper);
  expect(positions.select2, JSON.stringify(positions)).toBeGreaterThanOrEqual(0);
  expect(positions.customerPricing, JSON.stringify(positions)).toBeGreaterThan(positions.tippy);
  expect(positions.customerPricing, JSON.stringify(positions)).toBeGreaterThan(positions.select2);
  expect(positions.customerPricing, JSON.stringify(positions)).toBeGreaterThan(positions.sweetalert);
  expect(positions.admin, JSON.stringify(positions)).toBeGreaterThan(positions.sweetalert);

  const select2StylesheetLoaded = resources.some(item =>
    item.url.includes('/includes/assets/lib/select2/select2.min.css')
  );
  expect(select2StylesheetLoaded, 'Customer Pricing Select2 styles must be present for CRM controls').toBe(true);
  expect(assetResponses.some(item => item.url.includes('/sweetalert/sweetalert2.all.min.js')), 'SweetAlert2 must load for CRM actions').toBe(true);
  expect(assetResponses.some(item => /\/select2\/select2(?:\.full)?\.min\.js(?:\?|$)/i.test(item.url)), 'Select2 must load for Customer Pricing, using the already registered WooCommerce copy when available').toBe(true);
  expect(assetResponses.some(item => item.url.includes('/popper/popper.min.js')), 'Popper must load before Tippy').toBe(true);
  expect(assetResponses.some(item => item.url.includes('/popper/tippy.min.js')), 'Tippy must load for Customer Pricing tooltips').toBe(true);
  expect(assetResponses.some(item => item.url.includes('/modules/customer-pricing/customer-pricing.js')), 'Customer Pricing CRM script must load').toBe(true);
  expect(assetResponses.some(item => item.url.includes('/admin/assets/js/adminglobal.js')), 'Shared CRM admin script must load').toBe(true);
  expect(assetResponses.every(item => item.status === 200), JSON.stringify(assetResponses)).toBe(true);
  expect(pageErrors, 'WordPress profile uncaught browser JavaScript errors').toEqual([]);
});

for (const screen of [
  { label: 'WordPress profile', path: '/wp-admin/profile.php' },
  { label: 'WordPress user edit', path: '/wp-admin/user-edit.php?user_id=1' },
]) {
  test(`${screen.label} loads CRM Hub assets without dashboard libraries`, async ({ page }) => {
    const pageErrors = [];
    const loadedAssets = [];

    page.on('pageerror', error => pageErrors.push(error.message));
    page.on('response', response => {
      if (response.url().includes('crm-hub-admin.js') || response.url().includes('adminglobal.js') || response.url().includes('sweetalert2') || response.url().includes('chartist') || response.url().includes('jquery.dataTables') || response.url().includes('color-picker.min.js')) {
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
    expect(loadedAssets.some(item => item.url.includes('crm-hub-admin.js')), 'dedicated CRM Hub interaction module is loaded').toBe(true);
    expect(loadedAssets.some(item => item.url.includes('sweetalert2')), 'SweetAlert2 is loaded').toBe(true);
    expect(loadedAssets.filter(item => item.url.includes('adminglobal.js') || item.url.includes('sweetalert2')).every(item => item.status === 200)).toBe(true);
    expect(loadedAssets.some(item => item.url.includes('chartist') || item.url.includes('jquery.dataTables')), 'dashboard and DataTables libraries stay off user profile screens').toBe(false);
    expect(loadedAssets.some(item => item.url.includes('color-picker.min.js')), 'WordPress color-picker JavaScript stays off CRM profile screens').toBe(false);
    expect(pageErrors, `${screen.label} uncaught browser JavaScript errors`).toEqual([]);
  });
}


test('WooCommerce product editor loads only the compact B2BKing form transport', async ({ page }) => {
  const loadedAssets = [];
  page.on('response', response => {
    if (/product-form-transport\.js|adminglobal\.js|sweetalert2|select2(?:\.min)?\.js|tippy\.min\.js|customer-pricing\.js/i.test(response.url())) {
      loadedAssets.push({ url: response.url(), status: response.status() });
    }
  });

  const response = await page.goto(`${baseUrl}/wp-admin/post-new.php?post_type=product`, { waitUntil: 'networkidle' });
  expect(response?.status(), 'new WooCommerce product page HTTP status').toBe(200);
  await expect(page.locator('link[rel="stylesheet"][href*="/admin/assets/css/adminglobal.css"]')).toHaveCount(1);
  await page.waitForFunction(() => window.b2bking_product_form?.enabled === 'yes');

  const transportAsset = await page.locator('script[src*="product-form-transport.js"]').getAttribute('src');
  expect(transportAsset, 'dedicated product form transport script is enqueued').toBeTruthy();
  expect(loadedAssets.some(item => item.url.includes('product-form-transport.js')), 'dedicated product form transport script is loaded').toBe(true);
  expect(loadedAssets.some(item => item.url.includes('adminglobal.js')), 'large shared admin script stays off standard product editor').toBe(false);
  expect(loadedAssets.some(item => item.url.includes('/modules/customer-pricing/customer-pricing.js')), 'Customer Pricing actions must remain available on product editors').toBe(true);
  expect(loadedAssets.every(item => item.status === 200), JSON.stringify(loadedAssets)).toBe(true);

  // Run the real transport script in an isolated same-origin document.
  // The WooCommerce block editor cannot replace the iframe's classic form.
  const transportConfig = await page.evaluate(() => window.b2bking_product_form);
  const compacted = await page.evaluate(async ({ transportAsset, transportConfig }) => {
    const frame = document.createElement('iframe');
    frame.src = 'about:blank';
    document.body.appendChild(frame);

    try {
      const frameWindow = frame.contentWindow;
      const frameDocument = frameWindow.document;
      frameDocument.open();
      frameDocument.write('<!doctype html><html><head></head><body>' +
        '<form id="post">' +
        '<input type="hidden" name="post_type" value="product">' +
        '<input type="hidden" name="b2bking_product_form_transport" value="legacy">' +
        '<input type="hidden" name="b2bking_product_form_payload" value="">' +
        '</form></body></html>');
      frameDocument.close();
      frameWindow.b2bking_product_form = transportConfig;

      await new Promise((resolve, reject) => {
        const script = frameDocument.createElement('script');
        script.src = transportAsset;
        script.onload = resolve;
        script.onerror = () => reject(new Error('Product form transport script failed to load in the isolated test frame.'));
        frameDocument.head.appendChild(script);
      });

      const form = frameDocument.querySelector('form#post');
      if (!form) {
        throw new Error('The isolated classic product form was not created.');
      }

      const fieldCount = Math.max(Number.parseInt(transportConfig.max_input_vars, 10) + 10, 1100);
      for (let index = 0; index < fieldCount; index++) {
        const field = frameDocument.createElement('input');
        field.type = 'hidden';
        field.name = 'b2bking_browser_test_' + index;
        field.value = 'value-' + index;
        form.appendChild(field);
      }

      const data = new frameWindow.FormData(form);
      const payload = data.get('b2bking_product_form_payload');
      const binary = frameWindow.atob(String(payload).replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - String(payload).length % 4) % 4));
      const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
      const decoded = JSON.parse(new frameWindow.TextDecoder().decode(bytes));
      return {
        transport: data.get('b2bking_product_form_transport'),
        payloadEntries: decoded.entries.length,
        originalFieldRetained: data.has('b2bking_browser_test_0'),
        payloadVersion: decoded.v
      };
    } finally {
      frame.remove();
    }
  }, { transportAsset, transportConfig });

  expect(compacted.transport).toBe('compact-v1');
  expect(compacted.payloadVersion).toBe(1);
  expect(compacted.payloadEntries).toBeGreaterThan(1000);
  expect(compacted.originalFieldRetained).toBe(false);
});




test('New Offer editor loads product selectors without PDF libraries', async ({ page }) => {
  await loginAsAdmin(page, { baseUrl, adminUser, adminPassword });

  const requestedAssets = [];
  page.on('response', response => {
    if (/offer-product-selectors\.js|offer-pdf\.js|pdfmake\.min\.js|vfs_fonts\.js/i.test(response.url())) {
      requestedAssets.push({ url: response.url(), status: response.status() });
    }
  });

  const response = await page.goto(`${baseUrl}/wp-admin/post-new.php?post_type=b2bking_offer`, { waitUntil: 'networkidle' });
  expect(response?.status(), 'new Offer editor HTTP status').toBe(200);
  await page.waitForFunction(() => typeof window.b2bkingInitializeOfferProductSelectors === 'function');

  const selectorAssets = requestedAssets.filter(asset => /offer-product-selectors\.js/i.test(asset.url));
  const pdfAssets = requestedAssets.filter(asset => /offer-pdf\.js|pdfmake\.min\.js|vfs_fonts\.js/i.test(asset.url));
  expect(selectorAssets.length, 'new Offer editor must load its dedicated product selector asset').toBe(1);
  expect(selectorAssets.every(asset => asset.status === 200), JSON.stringify(selectorAssets)).toBe(true);
  expect(pdfAssets, 'PDF libraries are not needed before an Offer is saved').toEqual([]);
});


test('Saved Offer editor loads and runs its dedicated PDF builder', async ({ page }) => {
  await loginAsAdmin(page, { baseUrl, adminUser, adminPassword });

  const offerId = Number(process.env.OFFER_PDF_FIXTURE_ID || 0);
  expect(Number.isInteger(offerId) && offerId > 0, 'PHP seed must provide a saved Offer fixture ID').toBe(true);

  // Register before navigation: these scripts are requested while the document loads.
  const requestedAssets = [];
  page.on('response', response => {
    if (/offer-product-selectors\.js|offer-pdf\.js|pdfmake\.min\.js|vfs_fonts\.js/i.test(response.url())) {
      requestedAssets.push({ url: response.url(), status: response.status() });
    }
  });

  const editResponse = await page.goto(`${baseUrl}/wp-admin/post.php?post=${offerId}&action=edit`, { waitUntil: 'networkidle' });
  expect(editResponse?.status(), 'saved Offer editor HTTP status').toBe(200);
  await expect(page.locator('.b2bking_download_offer_button')).toBeAttached();
  await page.waitForFunction(() =>
    typeof window.b2bkingGenerateOfferPdfDefinition === 'function' &&
    window.pdfMake &&
    typeof window.pdfMake.createPdf === 'function'
  );

  const generated = await page.evaluate(() => {
    const ensureInput = (id, value) => {
      let element = document.getElementById(id);
      if (!element) {
        element = document.createElement('input');
        element.id = id;
        document.body.appendChild(element);
      }
      element.value = value;
      return element;
    };
    ensureInput('b2bking_offers_names_str', 'Browser test item');
    ensureInput('b2bking_offer_customtext_textarea', '');
    let total = document.getElementById('b2bking_offer_total_text_number');
    if (!total) {
      total = document.createElement('span');
      total.id = 'b2bking_offer_total_text_number';
      document.body.appendChild(total);
    }
    total.textContent = '10.00';

    document.querySelectorAll('.b2bking_offer_line_number').forEach(row => row.remove());
    const row = document.createElement('div');
    row.className = 'b2bking_offer_line_number';
    const quantity = document.createElement('input');
    quantity.className = 'b2bking_offer_item_quantity';
    quantity.value = '2';
    const price = document.createElement('input');
    price.className = 'b2bking_offer_item_price';
    price.value = '5.00';
    const subtotal = document.createElement('span');
    subtotal.className = 'b2bking_item_subtotal';
    subtotal.textContent = '10.00';
    row.append(quantity, price, subtotal);
    document.body.appendChild(row);

    window.b2bking.offers_images_setting = '0';
    window.b2bking.pdf_download_lang = 'english';
    window.b2bking.pdf_download_font = 'standard';
    const definition = window.b2bkingGenerateOfferPdfDefinition();
    const table = definition.content.find(item => item && item.table);
    return {
      hasContent: Array.isArray(definition.content) && definition.content.length > 0,
      tableRows: table ? table.table.body.length : 0
    };
  });

  expect(generated.hasContent, 'PDF builder returns a document content array').toBe(true);
  expect(generated.tableRows, 'PDF builder includes the header, offer item and total rows').toBe(3);
  expect(requestedAssets.length).toBeGreaterThanOrEqual(4);
  expect(requestedAssets.some(asset => /offer-product-selectors\.js/i.test(asset.url)), 'saved Offer editor must load the dedicated product selector asset').toBe(true);
  expect(requestedAssets.every(asset => asset.status === 200), JSON.stringify(requestedAssets)).toBe(true);
});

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


test('Admin AJAX page switch ignores a late response from an earlier navigation', async ({ page }) => {


  await page.goto(`${baseUrl}/wp-admin/admin.php?page=b2bking`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => typeof window.page_switch === 'function');

  const navigation = await page.evaluate(() => {
    const originalPost = jQuery.post;
    const requests = [];

    jQuery.post = function(url, data, success) {
      const deferred = jQuery.Deferred();
      const jqXHR = deferred.promise();
      let aborted = false;

      jqXHR.abort = function() {
        aborted = true;
        deferred.reject(jqXHR, 'abort');
        return jqXHR;
      };
      requests.push({
        url,
        data,
        wasAborted: () => aborted,
        resolveResponse: response => {
          // Deliberately allow a late success callback after abort to verify
          // that the page-switch generation guard rejects stale responses.
          if (typeof success === 'function') {
            success(response, 'success', jqXHR);
          }
          deferred.resolve(response, 'success', jqXHR);
        }
      });
      return jqXHR;
    };

    window.__b2bkingPageSwitchTest = {
      requests,
      restore: () => {
        jQuery.post = originalPost;
      }
    };

    window.page_switch('dashboard');
    window.page_switch('reports');

    return {
      requests: requests.filter(request =>
        request.data && request.data.action === 'b2bking_get_page_content'
      ).length,
      firstAborted: requests[0] ? requests[0].wasAborted() : false,
      destinations: requests
        .filter(request => request.data && request.data.action === 'b2bking_get_page_content')
        .map(request => request.data.page)
    };
  });

  expect(navigation.requests, 'Two page-switch requests are issued').toBe(2);
  expect(navigation.firstAborted, 'The first request is aborted when the second navigation starts').toBe(true);
  expect(navigation.destinations).toEqual(['dashboard', 'reports']);

  await page.evaluate(() => {
    const request = window.__b2bkingPageSwitchTest.requests.find(item =>
      item.data && item.data.action === 'b2bking_get_page_content' && item.data.page === 'reports'
    );
    request.resolveResponse('<div id="b2bking_latest_navigation_response">latest page</div>');
  });
  await expect(page.locator('#b2bking_latest_navigation_response')).toBeVisible({ timeout: 5000 });

  await page.evaluate(() => {
    const request = window.__b2bkingPageSwitchTest.requests.find(item =>
      item.data && item.data.action === 'b2bking_get_page_content' && item.data.page === 'dashboard'
    );
    request.resolveResponse('<div id="b2bking_stale_navigation_response">stale page</div>');
    window.__b2bkingPageSwitchTest.restore();
  });

  await expect(page.locator('#b2bking_latest_navigation_response')).toBeVisible();
  await expect(page.locator('#b2bking_stale_navigation_response')).toHaveCount(0);
});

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


const crmFixtureUserId = process.env.CRM_FIXTURE_USER_ID;
const crmFixtureGroupId = process.env.CRM_FIXTURE_GROUP_ID;
const crmFixtureAttachmentId = process.env.CRM_FIXTURE_ATTACHMENT_ID;
const crmFixtureProductIds = (process.env.CRM_FIXTURE_PRODUCT_IDS || '').split(',').map(value => Number(value)).filter(value => Number.isInteger(value) && value > 0);

test('Global admin notice handlers are not duplicated when adminnotice.js reloads', async ({ page }) => {


  await page.goto(`${baseUrl}/wp-admin/index.php`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.b2bkingAdminNoticeHandlersBound === true);

  const scriptUrl = await page.evaluate(() =>
    performance.getEntriesByType('resource')
      .map(entry => entry.name)
      .find(url => url.includes('/admin/assets/js/adminnotice.js'))
  );
  expect(scriptUrl, 'Global admin notice script URL from Resource Timing').toBeTruthy();
  const scriptOrder = await page.locator('script[src]').evaluateAll(scripts => scripts.map(script => ({ id: script.id, src: script.src })));
  const jqueryIndex = scriptOrder.findIndex(item => item.id === 'jquery-core-js' || item.src.includes('/wp-includes/js/jquery/jquery.min.js'));
  const noticeIndex = scriptOrder.findIndex(item => item.src.includes('/admin/assets/js/adminnotice.js'));
  expect(jqueryIndex, 'WordPress jQuery core must be present before adminnotice.js').toBeGreaterThanOrEqual(0);
  expect(noticeIndex, 'Global admin notice script must be present').toBeGreaterThan(jqueryIndex);


  await page.evaluate(() => {
    // adminnotice.js uses native delegated document.body click listeners.
    // Count actual registrations on the persistent body before reinjecting it.
    window.__b2bkingNoticeNativeClickAdds = 0;
    const originalAddEventListener = document.body.addEventListener;
    document.body.addEventListener = function(type, listener, options) {
      if (type === 'click') {
        window.__b2bkingNoticeNativeClickAdds += 1;
      }
      return originalAddEventListener.call(this, type, listener, options);
    };
  });

  await page.addScriptTag({ url: scriptUrl });
  await page.evaluate(() => new Promise(resolve => jQuery(() => resolve())));

  expect(
    await page.evaluate(() => window.__b2bkingNoticeNativeClickAdds),
    'Re-evaluating adminnotice.js must not add duplicate native delegated click listeners'
  ).toBe(0);
  expect(
    await page.evaluate(() => window.b2bkingAdminNoticeHandlersBound),
    'Global admin notice handlers remain initialized'
  ).toBe(true);
});

test('Registration Files handlers and detached modal are cleaned up on AJAX script reload', async ({ page }) => {
  test.setTimeout(60000);
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));



  await page.goto(`${baseUrl}/wp-admin/index.php`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    window.b2bkingRegistrationFiles = {
      ajaxUrl: '/wp-admin/admin-ajax.php',
      nonce: 'browser-lifecycle-fixture',
      retry: false,
      status: { status: 'idle', total: 0, done: 0, protected: 0, missing: 0, remote: 0, other: 0 },
      strings: {
        progress: '%1$s of %2$s',
        protecting: 'Protecting %1$s of %2$s',
        automatic: 'Automatic',
        checked: 'Checked',
        allProtected: '%s protected',
        someProtected: '%s protected',
        missing: ['%s missing', '%s missing'],
        remote: ['%s remote', '%s remote'],
        other: ['%s other', '%s other'],
        requestFailed: 'Request failed'
      }
    };

    document.body.insertAdjacentHTML('beforeend', `
      <section id="b2brf">
        <div id="b2brf-bar"></div>
        <span id="b2brf-count"></span>
        <span id="b2brf-text"></span>
        <button id="b2brf-protect" type="button"></button>
        <button id="b2brf-view" type="button"></button>
        <div id="b2brf-error" hidden></div>
      </section>
      <div id="b2brf-modal" hidden>
        <section class="b2brf-step" data-step="confirm"></section>
        <section class="b2brf-step" data-step="progress"></section>
        <section class="b2brf-step" data-step="done"></section>
        <button type="button" data-start></button>
        <button type="button" data-close></button>
        <div id="b2brf-done-notes"></div>
        <div id="b2brf-done-title"></div>
      </div>
    `);
  });

  const scriptUrl = `${baseUrl}/wp-content/plugins/codematrix-b2b/modules/registration-files/registration-files.js`;
  await page.addScriptTag({ url: scriptUrl });
  await page.waitForFunction(() =>
    window.b2bkingRegistrationFilesRuntime &&
    window.b2bkingRegistrationFilesRuntime.signal instanceof AbortSignal
  );
  await expect(page.locator('body > #b2brf-modal')).toHaveCount(1);

  await page.evaluate(() => {
    window.__b2bkingPreviousRegistrationFilesRuntime = window.b2bkingRegistrationFilesRuntime;
  });
  await page.addScriptTag({ url: scriptUrl });

  expect(
    await page.evaluate(() => window.__b2bkingPreviousRegistrationFilesRuntime.signal.aborted),
    'Previous Registration Files listeners are aborted on script reload'
  ).toBe(true);
  expect(
    await page.evaluate(() =>
      window.b2bkingRegistrationFilesRuntime !== window.__b2bkingPreviousRegistrationFilesRuntime &&
      !window.b2bkingRegistrationFilesRuntime.signal.aborted
    ),
    'The reloaded page has a fresh active Registration Files listener controller'
  ).toBe(true);
  await expect(page.locator('body > #b2brf-modal')).toHaveCount(1);

  await page.evaluate(() => {
    document.querySelector('#b2brf')?.remove();
    window.__b2bkingPreviousRegistrationFilesRuntime = window.b2bkingRegistrationFilesRuntime;
  });
  await page.addScriptTag({ url: scriptUrl });

  expect(
    await page.evaluate(() => window.__b2bkingPreviousRegistrationFilesRuntime.signal.aborted),
    'Registration Files listeners are aborted when AJAX navigation leaves the wizard'
  ).toBe(true);
  await expect(page.locator('body > #b2brf-modal')).toHaveCount(0);
  expect(pageErrors, 'Registration Files lifecycle uncaught browser errors').toEqual([]);
});

test('Price Storage handlers are replaced when its script reloads', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));



  const response = await page.goto(`${baseUrl}/wp-admin/admin.php?page=b2bking_tools&tab=caches`, {
    waitUntil: 'domcontentloaded',
  });
  expect(response?.status(), 'Price Storage tools page HTTP status').toBe(200);
  // The tools tab can keep the Price Storage section collapsed; presence and its runtime controller are the relevant checks.
  await expect(page.locator('#b2bps')).toHaveCount(1, { timeout: 10000 });

  await page.waitForFunction(() =>
    window.b2bkingPriceStorageRuntime &&
    window.b2bkingPriceStorageRuntime.signal instanceof AbortSignal
  );

  const scriptUrl = await page.evaluate(() =>
    performance.getEntriesByType('resource')
      .map(entry => entry.name)
      .find(url => url.includes('/modules/price-storage/price-storage.js'))
  );
  expect(scriptUrl, 'Price Storage script URL from Resource Timing').toBeTruthy();

  await page.evaluate(() => {
    window.__b2bkingPreviousPriceStorageRuntime = window.b2bkingPriceStorageRuntime;
  });
  await page.addScriptTag({ url: scriptUrl });

  expect(
    await page.evaluate(() => window.__b2bkingPreviousPriceStorageRuntime.signal.aborted),
    'Previous Price Storage listeners and timers are cleaned up on script reload'
  ).toBe(true);
  expect(
    await page.evaluate(() =>
      window.b2bkingPriceStorageRuntime !== window.__b2bkingPreviousPriceStorageRuntime &&
      !window.b2bkingPriceStorageRuntime.signal.aborted
    ),
    'The current page receives an active Price Storage event controller'
  ).toBe(true);

  expect(pageErrors, 'Price Storage script reload uncaught browser errors').toEqual([]);
});

test('Customer Pricing document handlers are replaced when its script reloads', async ({ page }) => {
  test.skip(!crmFixtureUserId, 'CRM Hub browser fixtures are not seeded');

  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  const response = await page.goto(`${baseUrl}/wp-admin/user-edit.php?user_id=${crmFixtureUserId}`, {
    waitUntil: 'networkidle',
  });
  expect(response?.status(), 'Customer Pricing profile HTTP status').toBe(200);
  await expect(page.locator('#b2bking_crm_hub_container')).toBeVisible();

  await page.waitForFunction(() =>
    window.b2bkingCustomerPricingEventController &&
    window.b2bkingCustomerPricingEventController.signal instanceof AbortSignal
  );

  const scriptUrl = await page.locator('script[src*="/modules/customer-pricing/customer-pricing.js"]').first().getAttribute('src');
  expect(scriptUrl, 'Customer Pricing script URL').toBeTruthy();

  await page.evaluate(() => {
    window.__b2bkingPreviousCustomerPricingController = window.b2bkingCustomerPricingEventController;
  });
  await page.addScriptTag({ url: scriptUrl });

  expect(
    await page.evaluate(() => window.__b2bkingPreviousCustomerPricingController.signal.aborted),
    'Previous Customer Pricing delegated handlers are aborted on script reload'
  ).toBe(true);
  expect(
    await page.evaluate(() =>
      window.b2bkingCustomerPricingEventController !== window.__b2bkingPreviousCustomerPricingController &&
      !window.b2bkingCustomerPricingEventController.signal.aborted
    ),
    'The current page receives a fresh Customer Pricing listener controller'
  ).toBe(true);

  expect(pageErrors, 'Customer Pricing script reload uncaught browser errors').toEqual([]);
});

test('CRM Hub tabs switch and customer notes persist through AJAX', async ({ page }) => {
  test.skip(!crmFixtureUserId, 'CRM Hub browser fixtures are not seeded');

  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  const response = await page.goto(`${baseUrl}/wp-admin/user-edit.php?user_id=${crmFixtureUserId}`, {
    waitUntil: 'networkidle',
  });
  expect(response?.status(), 'CRM fixture profile HTTP status').toBe(200);
  await expect(page.locator('#b2bking_crm_hub_container .b2bking-crm-panel')).toBeVisible();

  const tabs = page.locator('#b2bking_crm_hub_container .b2bking-crm-tab-btn');
  const tabCount = await tabs.count();
  expect(tabCount).toBeGreaterThanOrEqual(6);

  for (let index = 0; index < tabCount; index++) {
    const tab = tabs.nth(index);
    const tabName = await tab.getAttribute('data-tab');
    await tab.click();
    await expect(tab).toHaveClass(/active/);
    await expect(page.locator(`#b2bking_crm_hub_container .b2bking-crm-tab-pane[data-tab="${tabName}"]`)).toHaveClass(/active/);
  }

  await page.locator('#b2bking_crm_hub_container .b2bking-crm-tab-btn[data-tab="notes"]').click();
  const notes = 'CRM Hub browser acceptance: customer\'s "priority" note';
  await page.locator('.b2bking-crm-notes-textarea').fill(notes);
  const saveResponsePromise = page.waitForResponse(response =>
    response.url().includes('admin-ajax.php') &&
    (response.request().postData() || '').includes('b2bking_crm_save_notes')
  );
  await page.locator('.b2bking-crm-save-notes').click();
  const saveResponse = await saveResponsePromise;
  expect(saveResponse.status(), 'CRM notes AJAX HTTP status').toBe(200);
  expect((await saveResponse.json()).success, 'CRM notes AJAX success').toBe(true);
  await expect(page.locator('.b2bking-crm-notes-status')).toBeVisible();
  await expect(page.locator('.b2bking-crm-notes-status')).not.toHaveText('');

  await page.reload({ waitUntil: 'networkidle' });
  await page.locator('#b2bking_crm_hub_container .b2bking-crm-tab-btn[data-tab="notes"]').click();
  await expect(page.locator('.b2bking-crm-notes-textarea')).toHaveValue(notes);
  expect(pageErrors, 'CRM Hub tab and notes uncaught browser errors').toEqual([]);
});

test('CRM Hub file controls upload, download and remove a customer file', async ({ page }) => {
  test.skip(!crmFixtureUserId || !crmFixtureAttachmentId, 'CRM Hub browser fixtures are not seeded');

  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  const response = await page.goto(`${baseUrl}/wp-admin/user-edit.php?user_id=${crmFixtureUserId}`, {
    waitUntil: 'networkidle',
  });
  expect(response?.status(), 'CRM file fixture profile HTTP status').toBe(200);
  await page.locator('#b2bking_crm_hub_container .b2bking-crm-tab-btn[data-tab="files"]').click();

  await page.locator('.b2bking-crm-upload-btn').click();
  await expect(page.locator('.media-modal')).toBeVisible();
  await page.getByRole('tab', { name: 'Media Library' }).click();
  const fixtureMedia = page.locator(`.media-modal .attachment[data-id="${crmFixtureAttachmentId}"]`);
  await expect(fixtureMedia).toBeVisible({ timeout: 10000 });
  await fixtureMedia.click();
  const selectButton = page.locator('.media-modal .media-button-select');
  await expect(selectButton).toBeEnabled();
  const uploadNavigationPromise = page.waitForNavigation({ waitUntil: 'domcontentloaded' });
  const uploadResponsePromise = page.waitForResponse(response =>
    response.url().includes('admin-ajax.php') &&
    (response.request().postData() || '').includes('b2bking_crm_upload_file')
  );
  await selectButton.click();
  const uploadResponse = await uploadResponsePromise;
  expect(uploadResponse.status(), 'CRM file upload AJAX HTTP status').toBe(200);
  // The success callback immediately reloads the profile, which can invalidate the
  // response body in Chromium. Verify persistence in the Files tab after navigation.
  await uploadNavigationPromise;
  // Reload resets the active CRM tab to Overview; reopen Files before checking its rows.
  await page.locator('#b2bking_crm_hub_container .b2bking-crm-tab-btn[data-tab="files"]').click();
  await expect(page.locator('.b2bking-crm-file-row').filter({ hasText: 'cm-crm-hub-browser-fixture.txt' })).toBeVisible();

  const downloadResponsePromise = page.waitForResponse(response =>
    response.url().includes('admin-ajax.php') &&
    (response.request().postData() || '').includes('b2bking_crm_download_file')
  );
  await page.locator('.b2bking-crm-file-dl').click();
  const downloadResponse = await downloadResponsePromise;
  expect(downloadResponse.status(), 'CRM file download AJAX HTTP status').toBe(200);
  const downloadPayload = await downloadResponse.json();
  expect(downloadPayload.success, 'CRM file download AJAX success').toBe(true);
  expect(downloadPayload.data.url, 'CRM file download URL').toContain('cm-crm-hub-browser-fixture.txt');

  const fileRow = page.locator('.b2bking-crm-file-row').filter({ hasText: 'cm-crm-hub-browser-fixture.txt' });
  const removeResponsePromise = page.waitForResponse(response =>
    response.url().includes('admin-ajax.php') &&
    (response.request().postData() || '').includes('b2bking_crm_remove_file')
  );
  await fileRow.locator('.b2bking-crm-file-del').click();
  const removeResponse = await removeResponsePromise;
  expect(removeResponse.status(), 'CRM file remove AJAX HTTP status').toBe(200);
  expect((await removeResponse.json()).success, 'CRM file remove AJAX success').toBe(true);
  await expect(fileRow).toHaveCount(0);
  expect(pageErrors, 'CRM file controls uncaught browser errors').toEqual([]);
});

test('Registration approval UI approves the pending CRM fixture customer', async ({ page }) => {
  test.skip(!crmFixtureUserId || !crmFixtureGroupId, 'CRM Hub browser fixtures are not seeded');

  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  const response = await page.goto(`${baseUrl}/wp-admin/user-edit.php?user_id=${crmFixtureUserId}`, {
    waitUntil: 'networkidle',
  });
  expect(response?.status(), 'Pending customer profile HTTP status').toBe(200);
  const approvalPanel = page.locator('#b2bking_registration_data_container');
  await expect(approvalPanel).toBeVisible();
  const groupSelect = approvalPanel.locator('.b2bking_user_registration_user_data_container_element_select_group');
  await groupSelect.selectOption(String(crmFixtureGroupId));

  const approvalNavigationPromise = page.waitForNavigation({ waitUntil: 'domcontentloaded' });
  const approvalResponsePromise = page.waitForResponse(response =>
    response.url().includes('admin-ajax.php') &&
    (response.request().postData() || '').includes('b2bkingapproveuser')
  );
  await approvalPanel.locator('.b2bking_user_registration_user_data_container_element_approval_button_approve').click();
  await expect(page.locator('.swal2-popup')).toBeVisible();
  await page.locator('.swal2-confirm').click();
  const approvalResponse = await approvalResponsePromise;
  await approvalNavigationPromise;
  expect(approvalResponse.status(), 'Approve user AJAX HTTP status').toBe(200);

  await page.waitForLoadState('networkidle');
  await expect(page.locator('#b2bking_registration_data_container .b2bking_user_registration_user_data_container_element_approval_button_approve')).toHaveCount(0);
  await expect(page.locator('#b2bking_crm_hub_container .b2bking-crm-status--active')).toBeVisible();
  expect(pageErrors, 'Registration approval uncaught browser errors').toEqual([]);
});


test('Customer Pricing CRM editor saves all fixture prices and removes a cleared price', async ({ page }) => {
  test.skip(!crmFixtureUserId || crmFixtureProductIds.length < 2, 'Customer Pricing browser fixtures are not seeded');

  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  const response = await page.goto(`${baseUrl}/wp-admin/user-edit.php?user_id=${crmFixtureUserId}`, {
    waitUntil: 'networkidle',
  });
  expect(response?.status(), 'Customer Pricing fixture profile HTTP status').toBe(200);
  await page.locator('#b2bking_crm_hub_container .b2bking-crm-tab-btn[data-tab="pricing"]').click();

  const editor = page.locator('.b2bking-customer-pricing').first();
  await expect(editor).toBeVisible();
  for (const productId of crmFixtureProductIds.slice(0, 2)) {
    await expect(
      editor.locator(`.b2bking-customer-pricing-row[data-product-id="${productId}"]`)
    ).toHaveCount(1);
  }

  // Exercise the individual Save action and tier editor before the bulk-save path.
  const individualRow = editor.locator(`.b2bking-customer-pricing-row[data-product-id="${crmFixtureProductIds[0]}"]`);
  await individualRow.locator('.b2bking-customer-sale').fill('77.77');
  await individualRow.locator('.b2bking-customer-pricing-tiers-toggle').click();
  const individualTierPanel = individualRow.locator('xpath=following-sibling::div[1]');
  await expect(individualTierPanel).toBeVisible();
  await individualTierPanel.locator('.b2bking-customer-tier-add').click();
  const individualTier = individualTierPanel.locator('.b2bking-customer-pricing-tier').first();
  await individualTier.locator('.b2bking-customer-tier-quantity').fill('5');
  await individualTier.locator('.b2bking-customer-tier-price').fill('70');

  const individualSaveResponsePromise = page.waitForResponse(response => {
    const params = new URLSearchParams(response.request().postData() || '');
    return response.url().includes('admin-ajax.php') &&
      params.get('action') === 'b2bking_crm_pricing_save' &&
      params.get('product_id') === String(crmFixtureProductIds[0]) &&
      response.status() === 200;
  });
  await individualRow.locator('.b2bking-customer-price-save').click();
  const individualSaveResponse = await individualSaveResponsePromise;
  expect(individualSaveResponse.status(), 'Customer Pricing individual Save AJAX HTTP status').toBe(200);
  expect((await individualSaveResponse.json()).success, 'Customer Pricing individual Save AJAX success').toBe(true);

  await page.reload({ waitUntil: 'networkidle' });
  await page.locator('#b2bking_crm_hub_container .b2bking-crm-tab-btn[data-tab="pricing"]').click();
  const individuallySavedRow = page.locator(`.b2bking-customer-pricing-row[data-product-id="${crmFixtureProductIds[0]}"]`);
  await expect(individuallySavedRow.locator('.b2bking-customer-sale')).toHaveValue('77.77');
  await individuallySavedRow.locator('.b2bking-customer-pricing-tiers-toggle').click();
  const reloadedTierPanel = individuallySavedRow.locator('xpath=following-sibling::div[1]');
  await expect(reloadedTierPanel.locator('.b2bking-customer-pricing-tier')).toHaveCount(1);
  await expect(reloadedTierPanel.locator('.b2bking-customer-tier-quantity')).toHaveValue('5');
  await expect(reloadedTierPanel.locator('.b2bking-customer-tier-price')).toHaveValue('70');

  const expectedPrices = ['123.45', '234.56'];
  const saveResponses = crmFixtureProductIds.slice(0, 2).map(productId =>
    page.waitForResponse(response =>
      response.url().includes('admin-ajax.php') &&
      (response.request().postData() || '').includes('b2bking_crm_pricing_save') &&
      (response.request().postData() || '').includes(`product_id=${productId}`)
    )
  );

  for (let index = 0; index < 2; index++) {
    const row = editor.locator(`.b2bking-customer-pricing-row[data-product-id="${crmFixtureProductIds[index]}"]`);
    await row.locator('.b2bking-customer-regular').fill(expectedPrices[index]);
  }

  const saveAll = editor.locator('.b2bking-customer-pricing-save-all');
  await saveAll.click();
  const responses = await Promise.all(saveResponses);
  for (const saveResponse of responses) {
    expect(saveResponse.status(), 'Customer Pricing Save All AJAX HTTP status').toBe(200);
    expect((await saveResponse.json()).success, 'Customer Pricing Save All AJAX success').toBe(true);
  }
  await expect(editor.locator('.b2bking-customer-pricing-save-all-status')).toHaveText('Saved');
  await expect(saveAll).toBeEnabled();

  await page.reload({ waitUntil: 'networkidle' });
  await page.locator('#b2bking_crm_hub_container .b2bking-crm-tab-btn[data-tab="pricing"]').click();
  const reloadedEditor = page.locator('.b2bking-customer-pricing').first();
  for (let index = 0; index < 2; index++) {
    const row = reloadedEditor.locator(`.b2bking-customer-pricing-row[data-product-id="${crmFixtureProductIds[index]}"]`);
    await expect(row.locator('.b2bking-customer-regular')).toHaveValue(expectedPrices[index]);
  }

  const firstRow = reloadedEditor.locator(`.b2bking-customer-pricing-row[data-product-id="${crmFixtureProductIds[0]}"]`);
  const clearResponsePromise = page.waitForResponse(response =>
    response.url().includes('admin-ajax.php') &&
    (response.request().postData() || '').includes('b2bking_crm_pricing_save') &&
    (response.request().postData() || '').includes(`product_id=${crmFixtureProductIds[0]}`)
  );
  await firstRow.locator('.b2bking-customer-price-clear').click();
  const clearResponse = await clearResponsePromise;
  expect(clearResponse.status(), 'Customer Pricing clear AJAX HTTP status').toBe(200);
  expect((await clearResponse.json()).success, 'Customer Pricing clear AJAX success').toBe(true);
  await expect(firstRow).toHaveCount(0);

  await page.reload({ waitUntil: 'networkidle' });
  await expect(
    page.locator(`.b2bking-customer-pricing-row[data-product-id="${crmFixtureProductIds[0]}"]`)
  ).toHaveCount(0);
  await expect(
    page.locator(`.b2bking-customer-pricing-row[data-product-id="${crmFixtureProductIds[1]}"] .b2bking-customer-regular`)
  ).toHaveValue(expectedPrices[1]);

  expect(pageErrors, 'Customer Pricing Save All/clear uncaught browser errors').toEqual([]);
});


test('Customer CSV and PDF exports remain available without loading JSZip', async ({ page }) => {
  test.skip(!crmFixtureUserId, 'CRM Hub browser customer fixture is not seeded');

  const pageErrors = [];
  const loadedZipAssets = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('response', response => {
    if (response.url().includes('/dataTables/jszip.min.js')) {
      loadedZipAssets.push({ url: response.url(), status: response.status() });
    }
  });

  const response = await page.goto(`${baseUrl}/wp-admin/admin.php?page=b2bking_customers`, {
    waitUntil: 'networkidle',
  });
  expect(response?.status(), 'B2B Customers page HTTP status').toBe(200);

  const table = page.locator('#b2bking_admin_customers_table');
  await expect(table).toBeVisible();
  await expect.poll(() => page.evaluate(() =>
    typeof window.jQuery?.fn?.DataTable === 'function' &&
    window.jQuery.fn.DataTable.isDataTable('#b2bking_admin_customers_table')
  )).toBe(true);

  const jszipDiagnostics = await page.evaluate(() => {
    const scripts = Array.from(document.scripts).map(script => ({
      id: script.id,
      src: script.src,
      deps: script.dataset?.deps || null
    }));
    const registry = window.wp?.scripts?.registered || {};
    const registered = Object.keys(registry)
      .filter(handle => handle.toLowerCase().includes('zip') || handle.toLowerCase().includes('button'))
      .map(handle => ({
        handle,
        src: registry[handle]?.src || null,
        deps: registry[handle]?.deps || []
      }));
    return {
      requested: scripts.filter(item => item.src.includes('jszip')),
      related: scripts.filter(item => /dataTablesButtonsHTML|dataTablesButtons|jszip/i.test(item.id + ' ' + item.src)),
      registered
    };
  });
  expect(
    loadedZipAssets,
    'JSZip must remain unloaded for the built-in CSV/PDF table; diagnostics=' + JSON.stringify(jszipDiagnostics)
  ).toEqual([]);
  expect(
    await page.evaluate(() => typeof window.JSZip),
    'JSZip global must not be present on the built-in Customers page'
  ).toBe('undefined');

  const exportMenu = page.locator('#b2bking_dt_export_menu');
  await page.locator('#b2bking_dt_export_toggle').click();
  await expect(exportMenu.locator('[data-export="csv"]')).toBeVisible();
  await expect(exportMenu.locator('[data-export="pdf"]')).toBeVisible();
  await expect(exportMenu.locator('[data-export="print"]')).toBeVisible();

  const csvDownloadPromise = page.waitForEvent('download');
  await exportMenu.locator('[data-export="csv"]').click();
  const csvDownload = await csvDownloadPromise;
  expect(csvDownload.suggestedFilename()).toMatch(/\.csv$/i);

  // The export handler closes its dropdown after each download; reopen it for PDF.
  await page.locator('#b2bking_dt_export_toggle').click();
  const pdfDownloadPromise = page.waitForEvent('download');
  await expect(exportMenu.locator('[data-export="pdf"]')).toBeVisible();
  await exportMenu.locator('[data-export="pdf"]').click();
  const pdfDownload = await pdfDownloadPromise;
  expect(pdfDownload.suggestedFilename()).toMatch(/\.pdf$/i);

  expect(loadedZipAssets, 'CSV and PDF export must not request JSZip').toEqual([]);
  expect(pageErrors, 'Customer CSV/PDF export uncaught browser errors').toEqual([]);
});
