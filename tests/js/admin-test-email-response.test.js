'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const repositoryRoot = path.resolve(__dirname, '../..');
const adminSource = fs.readFileSync(
  path.join(repositoryRoot, 'admin/assets/js/admin.js'),
  'utf8'
);

const startMarker = "document.addEventListener('click', async function(event){";
const endMarker = "\n\t\t});\n\n\t\tdocument.addEventListener('mousedown'";
const start = adminSource.indexOf(startMarker);
assert.notEqual(start, -1, 'Expected test-email click handler');
const end = adminSource.indexOf(endMarker, start);
assert.notEqual(end, -1, 'Expected end of test-email click handler');
const handlerSource = adminSource.slice(start, end + '\n\t\t});'.length);

async function invokeTestEmailHandler(response, options = {}) {
  const alerts = [];
  let listener = null;
  let request;
  const button = {
    disabled: false,
    dataset: { emailId: 'welcome' }
  };

  class MockElement {
    closest(selector) {
      assert.equal(selector, '.b2bking_email_send_test');
      return button;
    }
  }

  const context = {
    Element: MockElement,
    URLSearchParams,
    b2bking: {
      send_test_email_prompt: 'Send test email to:',
      user_email: 'buyer@example.test',
      security: 'test-nonce',
      admin_url: '/wp-admin/',
      send_test_email_done: 'Done.',
      send_test_email_failed: 'Request failed.'
    },
    document: {
      addEventListener(type, callback) {
        assert.equal(type, 'click');
        listener = callback;
      }
    },
    window: {
      prompt() {
        return options.recipient === undefined ? 'buyer@example.test' : options.recipient;
      },
      alert(message) {
        alerts.push(message);
      }
    },
    fetch: async (url, requestOptions) => {
      request = { url, options: requestOptions };
      if (options.networkError) {
        throw options.networkError;
      }
      return response;
    }
  };

  vm.runInNewContext(handlerSource, context);
  assert.equal(typeof listener, 'function', 'Expected listener registration');

  const target = new MockElement();
  await listener({ target });

  return { alerts, button, request };
}

test('successful WordPress AJAX response displays the server message and restores the button', async () => {
  const result = await invokeTestEmailHandler({
    ok: true,
    json: async () => ({ success: true, data: { message: 'Test message sent.' } })
  });

  assert.deepEqual(result.alerts, ['Test message sent.']);
  assert.equal(result.button.disabled, false);
  assert.equal(result.request.url, '/wp-admin/admin-ajax.php');
  assert.equal(result.request.options.credentials, 'same-origin');
});

test('successful response without a custom message uses the localized completion text', async () => {
  const result = await invokeTestEmailHandler({
    ok: true,
    json: async () => ({ success: true, data: {} })
  });

  assert.deepEqual(result.alerts, ['Done.']);
  assert.equal(result.button.disabled, false);
});

test('HTTP 200 with WordPress success false displays the localized failure message', async () => {
  const result = await invokeTestEmailHandler({
    ok: true,
    json: async () => ({ success: false, data: { message: 'Mail transport failed.' } })
  });

  assert.deepEqual(result.alerts, ['Request failed.']);
  assert.equal(result.button.disabled, false);
});

test('malformed or unexpected JSON response is treated as a failed test email', async () => {
  const result = await invokeTestEmailHandler({
    ok: true,
    json: async () => null
  });

  assert.deepEqual(result.alerts, ['Request failed.']);
  assert.equal(result.button.disabled, false);
});

test('network and HTTP failures restore the button and display the localized failure message', async () => {
  const networkFailure = await invokeTestEmailHandler(null, {
    networkError: new Error('Network unavailable')
  });
  const httpFailure = await invokeTestEmailHandler({
    ok: false,
    json: async () => ({ success: true })
  });

  assert.deepEqual(networkFailure.alerts, ['Request failed.']);
  assert.equal(networkFailure.button.disabled, false);
  assert.deepEqual(httpFailure.alerts, ['Request failed.']);
  assert.equal(httpFailure.button.disabled, false);
});
