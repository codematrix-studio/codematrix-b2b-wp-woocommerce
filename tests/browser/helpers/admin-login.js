'use strict';

const { expect } = require('@playwright/test');

/**
 * Log in through the real WordPress login form while avoiding Chromium's
 * asynchronous autofill race between separately automated input fills.
 *
 * Values are assigned with the native input value setter and the form is
 * submitted synchronously in the same browser task. WordPress still receives
 * the regular wp-login.php POST and sets its normal authentication cookies.
 */
async function loginAsAdmin(page, { baseUrl, adminUser, adminPassword }) {
  const loginResponse = await page.goto(`${baseUrl}/wp-login.php`, {
    waitUntil: 'domcontentloaded'
  });

  expect(loginResponse?.status(), 'WordPress login page HTTP status').toBe(200);
  await expect(page.locator('#loginform')).toBeVisible({ timeout: 10000 });

  await Promise.all([
    page.waitForURL(url => new URL(url).pathname.includes('/wp-admin/'), {
      waitUntil: 'domcontentloaded',
      timeout: 25000
    }),
    page.evaluate(({ username, password }) => {
      const form = document.getElementById('loginform');
      if (!form) {
        throw new Error('WordPress login form is missing');
      }

      const usernameInput = form.querySelector('#user_login');
      const passwordInput = form.querySelector('#user_pass');
      const submitButton = form.querySelector('#wp-submit');
      const valueSetter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value'
      ).set;

      if (!usernameInput || !passwordInput || !submitButton || !valueSetter) {
        throw new Error('WordPress login form controls are incomplete');
      }

      valueSetter.call(usernameInput, username);
      valueSetter.call(passwordInput, password);

      // requestSubmit preserves browser form validation and the normal WP POST,
      // while avoiding an autofill event loop between separate Playwright fills.
      form.requestSubmit(submitButton);
    }, { username: adminUser, password: adminPassword })
  ]);

  await expect(page.locator('#wpadminbar')).toBeVisible({ timeout: 10000 });

  const authCookies = await page.context().cookies(baseUrl);
  expect(
    authCookies.some(cookie => cookie.name.startsWith('wordpress_logged_in_')),
    'WordPress login cookie is present'
  ).toBe(true);
}

module.exports = { loginAsAdmin };
