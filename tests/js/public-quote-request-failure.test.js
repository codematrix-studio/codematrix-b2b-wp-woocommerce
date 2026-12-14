'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../public/assets/js/public.js'),
  'utf8'
);

function extractQuoteRequestFailureHandler() {
  const responseMarker = 'let conversationurl = response;';
  const responseIndex = source.lastIndexOf(responseMarker);
  assert.notEqual(responseIndex, -1, 'No-file quote response handler must exist');

  const fetchStart = source.lastIndexOf('fetch(b2bking_display_settings.ajaxurl, {', responseIndex);
  assert.notEqual(fetchStart, -1, 'No-file quote request must have its own fetch call');

  const catchMarker = '.catch(function(){';
  const catchStart = source.indexOf(catchMarker, responseIndex);
  assert.notEqual(catchStart, -1, 'No-file quote request must recover from a rejected fetch');

  const catchEnd = source.indexOf('\n\t\t\t\t});', catchStart);
  assert.notEqual(catchEnd, -1, 'Quote request failure callback must close');

  const requestChain = source.slice(fetchStart, catchEnd + '\n\t\t\t\t});'.length);
  assert.ok(
    requestChain.includes('quote_button_reset(b2bking_display_settings.quote_request_failed);'),
    'The no-file request failure callback must restore the button with the localized message'
  );

  const bodyStart = source.indexOf('{', catchStart) + 1;
  return source.slice(bodyStart, catchEnd);
}

function createHarness() {
  const output = { resetMessages: [] };
  const context = {
    b2bking_display_settings: {
      quote_request_failed: 'Не удалось отправить запрос. Попробуйте ещё раз.'
    },
    quote_button_reset(message) {
      output.resetMessages.push(message);
    }
  };

  const handler = vm.runInNewContext(
    '(function() {' + extractQuoteRequestFailureHandler() + '\n})',
    context
  );

  return {
    output,
    reject() {
      handler();
    }
  };
}

test('a rejected no-file quote request restores the submit button with a localized error', () => {
  const harness = createHarness();

  harness.reject();

  assert.deepEqual(
    harness.output.resetMessages,
    ['Не удалось отправить запрос. Попробуйте ещё раз.']
  );
});


test('a failed quote submission after attachment upload restores the quote button', () => {
  const conversationMarker = 'let conversationurl = response;';
  const conversationIndex = source.indexOf(conversationMarker);
  assert.notEqual(conversationIndex, -1, 'Attachment quote submission response handler must exist');

  const fetchStart = source.lastIndexOf('fetch(b2bking_display_settings.ajaxurl, {', conversationIndex);
  assert.notEqual(fetchStart, -1, 'Attachment quote submission must have its own request');

  const currentFileEnd = source.indexOf('currentnr++;', conversationIndex);
  assert.notEqual(currentFileEnd, -1, 'Attachment upload loop must continue after quote submission');

  const requestChain = source.slice(fetchStart, currentFileEnd);
  assert.match(requestChain, /\.catch\(function\(\)\s*\{[\s\S]*?quote_button_reset\(b2bking_display_settings\.quote_request_failed\);/,
    'A rejected quote submission must restore the button with the localized failure message');
});
