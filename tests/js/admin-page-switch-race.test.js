'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const repositoryRoot = path.resolve(__dirname, '../..');
const adminSource = fs.readFileSync(
  path.join(repositoryRoot, 'admin/assets/js/adminglobal.js'),
  'utf8'
);

function extractPageSwitch() {
  const startMarker = 'window.page_switch = function(switchto, userid = 0, ruleid = 0){';
  const endMarker = '\n\t\tif (window.location.href.indexOf("b2bking") > -1) {';
  const start = adminSource.indexOf(startMarker);
  assert.notEqual(start, -1, 'Missing admin page-switch function');

  const end = adminSource.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, 'Missing end marker for admin page-switch function');
  return adminSource.slice(start, end);
}

test('admin page switch aborts the previous AJAX request before starting a new one', () => {
  const block = extractPageSwitch();
  const requestId = block.indexOf('var pageSwitchRequestId = ++b2bkingPageSwitchRequestId;');
  const abort = block.indexOf('b2bkingPageSwitchRequest.abort();');
  const post = block.indexOf('var pageSwitchRequest = jQuery.post(');

  assert.notEqual(requestId, -1);
  assert.notEqual(abort, -1);
  assert.notEqual(post, -1);
  assert.ok(requestId < abort, 'The navigation generation must advance before aborting the old request');
  assert.ok(abort < post, 'The previous request must be aborted before the next request starts');
});

test('admin page switch clears its own pending loading, CSS and render timers', () => {
  const block = extractPageSwitch();

  for (const timerName of [
    'b2bkingPageSwitchLoadingTimer',
    'b2bkingPageSwitchCssTimer',
    'b2bkingPageSwitchRenderTimer'
  ]) {
    assert.ok(block.includes(`if (${timerName}) {`), `Missing guard for ${timerName}`);
    assert.ok(block.includes(`clearTimeout(${timerName});`), `Missing cancellation for ${timerName}`);
    assert.ok(block.includes(`${timerName} = null;`), `Missing reset for ${timerName}`);
  }
});

test('superseded page-switch responses cannot render or initialize a previous page', () => {
  const block = extractPageSwitch();
  const responseGuard = block.indexOf('if (pageSwitchRequestId !== b2bkingPageSwitchRequestId)');
  const oldPageMutation = block.indexOf('old_page_slug = page_slug;');
  const pageContentRendering = block.indexOf("jQuery('#wpbody-content').html(preloaderhtml)");

  assert.notEqual(responseGuard, -1);
  assert.notEqual(oldPageMutation, -1);
  assert.ok(responseGuard < oldPageMutation, 'Stale responses must be rejected before page state changes');
  assert.ok(responseGuard < pageContentRendering, 'Stale responses must be rejected before replacing page content');
});

test('CSS polling and delayed dashboard rendering stop when their navigation is superseded', () => {
  const block = extractPageSwitch();
  const cssFunction = block.slice(block.indexOf('var checkCSS = function()'));
  const renderTimer = block.slice(block.indexOf('b2bkingPageSwitchRenderTimer = setTimeout'));

  assert.match(cssFunction, /pageSwitchRequestId !== b2bkingPageSwitchRequestId/);
  assert.match(cssFunction, /b2bkingPageSwitchCssTimer = setTimeout\(checkCSS, 100\)/);
  assert.match(renderTimer, /pageSwitchRequestId !== b2bkingPageSwitchRequestId/);
});

test('navigation after-callback does not modify a page opened by a newer request', () => {
  const marker = 'var afterRequestId = b2bkingPageSwitchRequestId;';
  const start = adminSource.indexOf(marker);
  assert.notEqual(start, -1);

  const end = adminSource.indexOf('\n\t\t\t\t\t}', start);
  assert.notEqual(end, -1);
  const block = adminSource.slice(start, end);

  assert.match(block, /if \(afterRequestId === b2bkingPageSwitchRequestId\)/);
  assert.match(block, /action\.after\(\)/);
});
