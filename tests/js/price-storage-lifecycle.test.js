'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../modules/price-storage/price-storage.js'),
  'utf8'
);

function extract(startMarker, endMarker, label) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, label + ': start marker must exist');
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, label + ': end marker must exist');
  return source.slice(start, end);
}

test('Price Storage uses immutable configuration bindings and explicit mutable page state', () => {
  assert.doesNotMatch(source, /\bvar\s+[A-Za-z_$][\w$]*/);
  for (const name of ['cfg', 'eventController', 'previousRuntime', 'pageModal']) {
    assert.match(source, new RegExp('const ' + name + ' ='));
  }
  for (const name of ['current', 'pollTimer', 'browserRunner', 'browserStepTimer', 'noticeScrollTimer', 'detachedModal', 'pageActive', 'previousState', 'totalLabel', 'totalBounded']) {
    assert.match(source, new RegExp('let ' + name + ' ='));
  }
});

test('Price Storage cleanup clears the delayed notice scroll callback', () => {
  const setup = source.slice(0, source.indexOf('function request(action, data)'));
  const cleanup = extract('function cleanup(preserveModal) {', '// This screen can be revisited', 'Price Storage cleanup');

  assert.match(setup, /let noticeScrollTimer = null/);
  assert.match(cleanup, /if \(noticeScrollTimer\)/);
  assert.match(cleanup, /window\.clearTimeout\(noticeScrollTimer\)/);
  assert.match(cleanup, /noticeScrollTimer = null/);
});

test('Price Storage notice scroll callback checks page generation before scrolling', () => {
  const block = extract(
    "notice.querySelector('.b2bps-sn-button').addEventListener('click'",
    '\n\t}\n\n\tfunction initialize()',
    'Price Storage notice button'
  );

  assert.match(block, /if \(noticeScrollTimer\)/);
  assert.match(block, /noticeScrollTimer = window\.setTimeout/);
  assert.match(block, /noticeScrollTimer = null/);
  assert.match(block, /if \(!pageActive \|\| eventController\.signal\.aborted\)/);
  assert.match(block, /section && section\.isConnected/);
  assert.ok(
    block.indexOf('if (!pageActive || eventController.signal.aborted)') <
      block.indexOf('section.scrollIntoView'),
    'The old page must be checked before scrolling the current document'
  );
});
