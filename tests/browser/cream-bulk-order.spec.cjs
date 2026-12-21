const { test, expect } = require('@playwright/test');
const { loginAsAdmin } = require('./helpers/admin-login');

const baseUrl = process.env.WP_BASE_URL || 'http://127.0.0.1:8080';
const adminUser = process.env.WP_ADMIN_USER || 'admin';
const adminPassword = process.env.WP_ADMIN_PASSWORD || 'ci-test-password';

function matchesCreamSearch(response, productList) {
  const params = new URLSearchParams(response.request().postData() || '');
  return response.url().includes('/wp-admin/admin-ajax.php') &&
    params.get('action') === 'b2bking_ajax_search' &&
    params.get('theme') === 'cream' &&
    params.get('searchValue') === 'CM Cream Bulk Browser' &&
    params.get('productlist') === productList &&
    response.status() === 200;
}

function matchesCreamAjaxAction(response, action) {
  const params = new URLSearchParams(response.request().postData() || '');
  return response.url().includes('/wp-admin/admin-ajax.php') &&
    params.get('action') === action &&
    response.status() === 200;
}

async function loadCreamFormProducts(page, form, expectedProductList, expectedCount) {
  const searchInput = form.locator('input.b2bking_bulkorder_search_text_cream');
  const searchResponse = page.waitForResponse(response =>
    matchesCreamSearch(response, expectedProductList)
  );

  await searchInput.fill('CM Cream Bulk Browser');
  const response = await searchResponse;
  expect(response.status(), 'Cream product search HTTP status').toBe(200);

  await expect(form.locator('.b2bking_cream_select_checkbox')).toHaveCount(expectedCount, {
    timeout: 15000
  });
}

test('Cream bulk-order isolates forms and synchronizes cart icons after bulk and single additions', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await loginAsAdmin(page, { baseUrl, adminUser, adminPassword });

  const pageResponse = await page.goto(baseUrl + '/?pagename=cm-cream-bulk-order-browser', {
    waitUntil: 'domcontentloaded'
  });
  expect(pageResponse?.status(), 'Cream bulk-order fixture page HTTP status').toBe(200);

  const firstWrapper = page.locator('#cm-cream-bulkorder-form-alpha');
  const secondWrapper = page.locator('#cm-cream-bulkorder-form-beta');
  const firstForm = firstWrapper.locator('.b2bking_bulkorder_container_final');
  const secondForm = secondWrapper.locator('.b2bking_bulkorder_container_final');

  await expect(firstForm).toBeVisible({ timeout: 15000 });
  await expect(secondForm).toBeVisible({ timeout: 15000 });

  const firstProductList = await firstForm.locator('.b2bking_bulkorder_product_list').inputValue();
  const secondProductList = await secondForm.locator('.b2bking_bulkorder_product_list').inputValue();
  expect(firstProductList.split(',')).toHaveLength(2);
  expect(secondProductList).not.toBe('');

  await loadCreamFormProducts(page, firstForm, firstProductList, 2);
  await loadCreamFormProducts(page, secondForm, secondProductList, 1);

  // The Cream row template exposes the product ID in its selected-product marker.
  // Assert those stable identifiers instead of relying on the localized product-name text.
  const firstProductIds = firstProductList.split(',').map(value => value.trim());
  const secondProductIds = secondProductList.split(',').map(value => value.trim());

  expect(firstProductIds).toHaveLength(2);
  expect(secondProductIds).toHaveLength(1);

  for (const productId of firstProductIds) {
    await expect(firstForm.locator('.b2bking_selected_product_id_' + productId)).toHaveCount(1);
  }
  for (const productId of secondProductIds) {
    await expect(secondForm.locator('.b2bking_selected_product_id_' + productId)).toHaveCount(1);
  }

  const firstCheckboxes = firstForm.locator('.b2bking_cream_select_checkbox');
  const secondCheckboxes = secondForm.locator('.b2bking_cream_select_checkbox');
  const firstQuantities = firstForm.locator('.b2bking_bulkorder_form_container_content_line_qty_cream');
  const secondQuantity = secondForm.locator('.b2bking_bulkorder_form_container_content_line_qty_cream');
  const firstCartIconCount = firstForm.locator('[id="b2bking_bulkorder_cream_filter_cart_text"]');
  const secondCartIconCount = secondForm.locator('[id="b2bking_bulkorder_cream_filter_cart_text"]');
  const firstAddButton = firstForm.locator('[id="b2bking_cream_add_selected"]');
  const secondAddButton = secondForm.locator('[id="b2bking_cream_add_selected"]');
  const firstViewCartButton = firstForm.locator('[id="b2bking_cream_view_cart"]');
  const secondViewCartButton = secondForm.locator('[id="b2bking_cream_view_cart"]');

  expect(await firstQuantities.count(), 'Two quantity fields belong to the first Cream form').toBe(2);
  expect(await secondQuantity.count(), 'One quantity field belongs to the second Cream form').toBe(1);
  await expect(firstCartIconCount).toHaveText('0');
  await expect(secondCartIconCount).toHaveText('0');

  // A positive quantity selects only the matching rows in the first form.
  await firstQuantities.nth(0).fill('2');
  await expect(firstCheckboxes.nth(0)).toBeChecked();
  await firstQuantities.nth(1).fill('3');
  await expect(firstCheckboxes.nth(1)).toBeChecked();
  await expect(firstAddButton).toHaveClass(/active/);
  await expect(secondAddButton).not.toHaveClass(/active/);
  await expect(secondCheckboxes.first()).not.toBeChecked();

  // Selecting a row in the second form must not alter the first form's selection.
  await secondQuantity.first().fill('4');
  await expect(secondCheckboxes.first()).toBeChecked();
  await expect(secondAddButton).toHaveClass(/active/);
  await expect(firstCheckboxes.nth(0)).toBeChecked();
  await expect(firstCheckboxes.nth(1)).toBeChecked();

  // Clear All is scoped to the form whose control was clicked.
  await firstForm.locator('[id="b2bking_cream_clear_all_selected"]').click();
  await expect(firstCheckboxes.nth(0)).not.toBeChecked();
  await expect(firstCheckboxes.nth(1)).not.toBeChecked();
  await expect(firstAddButton).not.toHaveClass(/active/);
  await expect(secondCheckboxes.first()).toBeChecked();
  await expect(secondAddButton).toHaveClass(/active/);

  // A zero quantity must deselect the row and deactivate only its own form.
  await secondQuantity.first().fill('0');
  await expect(secondCheckboxes.first()).not.toBeChecked();
  await expect(secondAddButton).not.toHaveClass(/active/);

  // Add two selected products through the real stock-lookup and bulk-add AJAX requests.
  await firstQuantities.nth(0).fill('2');
  await firstQuantities.nth(1).fill('3');
  await expect(firstAddButton).toHaveClass(/active/);
  await expect(firstCheckboxes.nth(0)).toBeChecked();
  await expect(firstCheckboxes.nth(1)).toBeChecked();

  const stockResponsePromise = page.waitForResponse(response =>
    matchesCreamAjaxAction(response, 'b2bking_get_stock_quantity_addable_multiple')
  );
  const addMultipleResponsePromise = page.waitForResponse(response =>
    matchesCreamAjaxAction(response, 'b2bking_bulkorder_add_multiple')
  );

  await firstAddButton.click();

  const stockResponse = await stockResponsePromise;
  expect(stockResponse.status(), 'Bulk stock-availability lookup HTTP status').toBe(200);
  const addMultipleResponse = await addMultipleResponsePromise;
  expect(addMultipleResponse.status(), 'Bulk add-to-cart HTTP status').toBe(200);
  expect((await addMultipleResponse.text()).trim(), 'Bulk add-to-cart returns the cart subtotal')
    .not.toBe('');

  await expect(firstCheckboxes.nth(0)).not.toBeChecked();
  await expect(firstCheckboxes.nth(1)).not.toBeChecked();
  await expect(firstAddButton).not.toHaveClass(/active/);
  await expect(firstAddButton).not.toHaveAttribute('data-request-pending', '1');

  // Cart-icon counters are duplicated across shortcode instances and must all reflect the same cart.
  await expect(firstCartIconCount).toHaveText('5');
  await expect(secondCartIconCount).toHaveText('5');
  await expect(firstViewCartButton).toBeVisible();
  await expect(secondViewCartButton).toBeHidden();

  const cart = await page.evaluate(async () => {
    const response = await fetch(window.location.origin + '/?rest_route=/wc/store/v1/cart', {
      credentials: 'same-origin'
    });
    return { status: response.status, data: await response.json() };
  });

  expect(cart.status, 'WooCommerce Store API cart HTTP status').toBe(200);
  const cartItems = Array.isArray(cart.data.items) ? cart.data.items : [];
  const cartQuantities = Object.fromEntries(
    cartItems.map(item => [item.name, Number(item.quantity)])
  );
  expect(cartQuantities['CM Cream Bulk Browser Alpha']).toBe(2);
  expect(cartQuantities['CM Cream Bulk Browser Beta']).toBe(3);

  // Add one item through the single-product button in the second form.
  const singleAddButton = secondForm.locator('.b2bking_bulkorder_cream_add').first();
  await secondQuantity.first().fill('1');
  await expect(secondCheckboxes.first()).toBeChecked();
  await expect(singleAddButton).toBeEnabled();

  const singleStockResponsePromise = page.waitForResponse(response =>
    matchesCreamAjaxAction(response, 'b2bking_get_stock_quantity_addable')
  );
  const singleAddResponsePromise = page.waitForResponse(response =>
    matchesCreamAjaxAction(response, 'b2bking_bulkorder_add_cart_item')
  );

  await singleAddButton.click();

  const singleStockResponse = await singleStockResponsePromise;
  expect(singleStockResponse.status(), 'Single-item stock lookup HTTP status').toBe(200);
  const singleAddResponse = await singleAddResponsePromise;
  expect(singleAddResponse.status(), 'Single-item add-to-cart HTTP status').toBe(200);
  expect((await singleAddResponse.text()).trim(), 'Single-item add-to-cart returns the cart subtotal')
    .not.toBe('');

  await expect(secondCheckboxes.first()).not.toBeChecked();
  await expect(firstCartIconCount).toHaveText('6');
  await expect(secondCartIconCount).toHaveText('6');

  const updatedCart = await page.evaluate(async () => {
    const response = await fetch(window.location.origin + '/?rest_route=/wc/store/v1/cart', {
      credentials: 'same-origin'
    });
    return { status: response.status, data: await response.json() };
  });

  expect(updatedCart.status, 'WooCommerce Store API cart after single add HTTP status').toBe(200);
  const updatedCartItems = Array.isArray(updatedCart.data.items) ? updatedCart.data.items : [];
  const updatedCartQuantities = Object.fromEntries(
    updatedCartItems.map(item => [item.name, Number(item.quantity)])
  );
  expect(updatedCartQuantities['CM Cream Bulk Browser Alpha']).toBe(2);
  expect(updatedCartQuantities['CM Cream Bulk Browser Beta']).toBe(3);
  // Add Gamma once more through the second form so both View Cart buttons are visible.
  await secondCheckboxes.first().check();
  await expect(secondAddButton).toHaveClass(/active/);
  const secondStockResponsePromise = page.waitForResponse(response =>
    matchesCreamAjaxAction(response, 'b2bking_get_stock_quantity_addable_multiple')
  );
  const secondBulkAddResponsePromise = page.waitForResponse(response =>
    matchesCreamAjaxAction(response, 'b2bking_bulkorder_add_multiple')
  );
  await secondAddButton.click();
  const secondStockResponse = await secondStockResponsePromise;
  expect(secondStockResponse.status(), 'Second-form stock lookup HTTP status').toBe(200);
  const secondBulkAddResponse = await secondBulkAddResponsePromise;
  expect(secondBulkAddResponse.status(), 'Second-form bulk add HTTP status').toBe(200);
  await expect(secondViewCartButton).toBeVisible();
  await expect(firstCartIconCount).toHaveText('7');
  await expect(secondCartIconCount).toHaveText('7');

  // Closing one form's View Cart must not hide the other form's button.
  await firstViewCartButton.locator('.b2bking_cream_view_cart_close').dispatchEvent('click');
  await expect(firstViewCartButton).toBeHidden();
  await expect(secondViewCartButton).toBeVisible();
  await secondViewCartButton.locator('.b2bking_cream_view_cart_close').dispatchEvent('click');
  await expect(secondViewCartButton).toBeHidden();

  const finalCart = await page.evaluate(async () => {
    const response = await fetch(window.location.origin + '/?rest_route=/wc/store/v1/cart', { credentials: 'same-origin' });
    return { status: response.status, data: await response.json() };
  });
  expect(finalCart.status, 'WooCommerce Store API cart after second-form bulk add HTTP status').toBe(200);
  const finalCartItems = Array.isArray(finalCart.data.items) ? finalCart.data.items : [];
  const finalCartQuantities = Object.fromEntries(finalCartItems.map(item => [item.name, Number(item.quantity)]));
  expect(finalCartQuantities['CM Cream Bulk Browser Alpha']).toBe(2);
  expect(finalCartQuantities['CM Cream Bulk Browser Beta']).toBe(3);
  expect(finalCartQuantities['CM Cream Bulk Browser Gamma']).toBe(2);

  expect(pageErrors, 'Uncaught Cream bulk-order browser JavaScript errors').toEqual([]);
});


test('front-end DataTables loads only when the purchase-lists table is present', async ({ page }) => {
  await loginAsAdmin(page, { baseUrl, adminUser, adminPassword });

  const plainResponse = await page.goto(baseUrl + '/?pagename=cm-cream-public-no-datatables', {
    waitUntil: 'domcontentloaded'
  });
  expect(plainResponse?.status(), 'Ordinary front-end fixture page HTTP status').toBe(200);

  const plainPageHasDataTables = await page.evaluate(() =>
    Array.from(document.scripts).some(script => script.src.includes('jquery.dataTables.min.js'))
  );
  expect(plainPageHasDataTables, 'DataTables must not load on an ordinary front-end page').toBe(false);

  const purchaseListsResponse = await page.goto(baseUrl + '/?pagename=cm-cream-public-purchase-lists', {
    waitUntil: 'domcontentloaded'
  });
  expect(purchaseListsResponse?.status(), 'Purchase-lists shortcode page HTTP status').toBe(200);
  await expect(page.locator('#b2bking_purchase_lists_table')).toBeVisible();

  await expect.poll(() => page.evaluate(() =>
    typeof window.jQuery !== 'undefined' && typeof window.jQuery.fn.DataTable
  )).toBe('function');

  const tableInitialized = await page.evaluate(() =>
    window.jQuery.fn.DataTable.isDataTable('#b2bking_purchase_lists_table')
  );
  expect(tableInitialized, 'Purchase-lists table must initialize DataTables').toBe(true);

  const purchaseListsPageHasDataTables = await page.evaluate(() =>
    Array.from(document.scripts).some(script => script.src.includes('jquery.dataTables.min.js'))
  );
  expect(purchaseListsPageHasDataTables, 'DataTables must load for the purchase-lists shortcode').toBe(true);
});
