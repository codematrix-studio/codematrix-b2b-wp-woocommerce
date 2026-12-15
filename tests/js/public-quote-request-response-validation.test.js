'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const js = fs.readFileSync(
  path.resolve(__dirname, '../../public/assets/js/public.js'),
  'utf8'
);
const php = fs.readFileSync(
  path.resolve(__dirname, '../../includes/class-b2bking.php'),
  'utf8'
);

const responseMarker = "if (typeof response !== 'string' || (!response.trim().toLowerCase().startsWith('http://') && !response.trim().toLowerCase().startsWith('https://'))) {";
const responsePositions = [];
let position = -1;
while ((position = js.indexOf(responseMarker, position + 1)) !== -1) {
  responsePositions.push(position);
}

test('both quote request flows validate the PHP redirect URL before success handling', () => {
  assert.equal(responsePositions.length, 2);
  for (const responsePosition of responsePositions) {
    const handlerStart = js.lastIndexOf('.then(function(response){', responsePosition);
    const handlerEnd = js.indexOf('\n', js.indexOf('}', responsePosition) + 1);
    assert.notEqual(handlerStart, -1);
    const snippet = js.slice(responsePosition, responsePosition + 650);
    assert.ok(snippet.includes('typeof response !== \'string\''));
    assert.ok(snippet.includes('new URL(response.trim()).href'));
    assert.ok(snippet.includes('throw new Error(\'Invalid quote request redirect URL.\')'));
    assert.ok(snippet.indexOf('new URL(response.trim()).href') < snippet.indexOf('let conversationurl;') + 250);
    assert.ok(handlerEnd !== -1);
  }
});

test('quote request errors are rejected before reload or configured redirect', () => {
  for (const responsePosition of responsePositions) {
    const snippet = js.slice(responsePosition, responsePosition + 1800);
    const redirectIndex = Math.min(
      ...['window.location.reload()', 'window.location = b2bking_display_settings.quote_request_url_redirect', 'window.location = conversationurl']
        .map(marker => {
          const index = snippet.indexOf(marker);
          return index === -1 ? Number.MAX_SAFE_INTEGER : index;
        })
    );
    assert.notEqual(redirectIndex, Number.MAX_SAFE_INTEGER);
    assert.ok(snippet.indexOf('throw new Error(\'Unexpected quote request response.\')') < redirectIndex);
  }
});

test('PHP quote-request handler returns its configured redirect URL after processing', () => {
  const start = php.indexOf('function b2bkingrequestquotecart(){');
  const end = php.indexOf('\n\tfunction ', start + 20);
  assert.notEqual(start, -1);
  assert.notEqual(end, -1);
  const handler = php.slice(start, end);
  assert.ok(handler.includes("wp_send_json_error( 'Invalid security token sent.' )"));
  assert.ok(handler.includes("echo apply_filters('b2bking_quote_request_redirect_url'"));
});
