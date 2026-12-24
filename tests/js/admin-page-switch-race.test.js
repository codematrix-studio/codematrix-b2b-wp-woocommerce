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

const crmHubAdminSource = fs.readFileSync(
  path.join(repositoryRoot, 'admin/assets/js/crm-hub-admin.js'),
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
  const requestId = block.indexOf('const pageSwitchRequestId = ++b2bkingPageSwitchRequestId;');
  const abort = block.indexOf('b2bkingPageSwitchRequest.abort();');
  const post = block.indexOf('const pageSwitchRequest = jQuery.post(');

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
  const pageContentRendering = block.indexOf('adminContent.replaceChildren(dashboardPreloaderTemplate.content.cloneNode(true))');

  assert.notEqual(responseGuard, -1);
  assert.notEqual(oldPageMutation, -1);
  assert.ok(responseGuard < oldPageMutation, 'Stale responses must be rejected before page state changes');
  assert.ok(responseGuard < pageContentRendering, 'Stale responses must be rejected before replacing page content');
});

test('CSS polling and delayed dashboard rendering stop when their navigation is superseded', () => {
  const block = extractPageSwitch();
  const cssFunction = block.slice(block.indexOf('const checkCSS = function()'));
  const renderTimer = block.slice(block.indexOf('b2bkingPageSwitchRenderTimer = setTimeout'));

  assert.match(cssFunction, /pageSwitchRequestId !== b2bkingPageSwitchRequestId/);
  assert.match(cssFunction, /b2bkingPageSwitchCssTimer = setTimeout\(checkCSS, 100\)/);
  assert.match(renderTimer, /pageSwitchRequestId !== b2bkingPageSwitchRequestId/);
});

test('navigation after-callback does not modify a page opened by a newer request', () => {
  const marker = 'const afterRequestId = b2bkingPageSwitchRequestId;';
  const start = adminSource.indexOf(marker);
  assert.notEqual(start, -1);

  const end = adminSource.indexOf('\n\t\t\t\t\t}', start);
  assert.notEqual(end, -1);
  const block = adminSource.slice(start, end);

  assert.match(block, /if \(afterRequestId === b2bkingPageSwitchRequestId\)/);
  assert.match(block, /action\.after\(\)/);
});


test('admin page timeout scheduler clears and invalidates callbacks from the previous page', () => {
  const start = adminSource.indexOf('function clearAdminPageTimeouts() {');
  const end = adminSource.indexOf('function addNativeDelegatedHandler(type, selector, handler) {', start);
  assert.notEqual(start, -1, 'Missing admin page timeout scheduler');
  assert.notEqual(end, -1, 'Missing end marker for admin page timeout scheduler');

  const schedulerSource = adminSource.slice(start, end);
  const scheduled = new Map();
  const cleared = [];
  let nextTimerId = 1;
  const context = {
    b2bkingAdminPageGeneration: 1,
    b2bkingAdminPageTimeouts: new Set(),
    b2bkingAdminEventsController: { signal: { aborted: false } },
    window: {
      setTimeout(callback, delay) {
        const id = nextTimerId++;
        scheduled.set(id, { callback, delay });
        return id;
      },
      clearTimeout(id) {
        cleared.push(id);
        scheduled.delete(id);
      }
    }
  };

  require('node:vm').runInNewContext(schedulerSource, context);

  let callbackRuns = 0;
  const firstTimer = context.scheduleAdminPageTimeout(() => callbackRuns++, 35);
  assert.equal(context.b2bkingAdminPageTimeouts.has(firstTimer), true);
  assert.equal(scheduled.get(firstTimer).delay, 35);

  scheduled.get(firstTimer).callback();
  assert.equal(callbackRuns, 1);
  assert.equal(context.b2bkingAdminPageTimeouts.has(firstTimer), false);

  const staleGenerationTimer = context.scheduleAdminPageTimeout(() => callbackRuns++, 50);
  context.b2bkingAdminPageGeneration++;
  scheduled.get(staleGenerationTimer).callback();
  assert.equal(callbackRuns, 1, 'A callback from an older page generation must not run');

  const staleControllerTimer = context.scheduleAdminPageTimeout(() => callbackRuns++, 50);
  const oldController = context.b2bkingAdminEventsController;
  context.b2bkingAdminEventsController = { signal: { aborted: false } };
  oldController.signal.aborted = true;
  scheduled.get(staleControllerTimer).callback();
  assert.equal(callbackRuns, 1, 'A callback owned by an aborted controller must not run');

  const remainingTimer = context.scheduleAdminPageTimeout(() => callbackRuns++, 100);
  context.clearAdminPageTimeouts();
  assert.equal(context.b2bkingAdminPageTimeouts.size, 0);
  assert.equal(cleared.includes(remainingTimer), true);
  assert.equal(scheduled.has(remainingTimer), false);
});

test('initialize_elements invalidates timers before aborting the previous page controller', () => {
  const start = adminSource.indexOf('function initialize_elements(){');
  const end = adminSource.indexOf('function initialize_on_b2bking_page_load(){', start);
  assert.notEqual(start, -1, 'Missing initialize_elements()');
  assert.notEqual(end, -1, 'Missing initialize_on_b2bking_page_load()');

  const block = adminSource.slice(start, end);
  const generation = block.indexOf('b2bkingAdminPageGeneration++;');
  const clearTimers = block.indexOf('clearAdminPageTimeouts();');
  const abortPreviousController = block.indexOf('b2bkingAdminEventsController.abort();');
  const createController = block.indexOf('b2bkingAdminEventsController = new AbortController();');

  assert.ok(generation !== -1 && generation < clearTimers);
  assert.ok(clearTimers < abortPreviousController);
  assert.ok(abortPreviousController < createController);
  assert.match(block, /scheduleAdminPageTimeout\(/);
  assert.equal(
    (block.match(/\b(?:window\.)?setTimeout\s*\(/g) || []).length,
    0,
    'CRM status-label timeout belongs to the dedicated CRM module, not initialize_elements()'
  );
  assert.match(crmHubAdminSource, /window\.setTimeout\(function\(\) \{ status\.style\.display = ''; \}, 2000\)/);
});


test('admin reports read request is aborted when AJAX navigation initializes a new page', () => {
  const start = adminSource.indexOf('function initialize_elements(){');
  const end = adminSource.indexOf('function initialize_on_b2bking_page_load(){', start);
  assert.notEqual(start, -1);
  assert.notEqual(end, -1);
  const block = adminSource.slice(start, end);

  const generation = block.indexOf('b2bkingAdminPageGeneration++;');
  const abortReport = block.indexOf('b2bkingReportsDataRequest.abort();');
  const clearReference = block.indexOf('b2bkingReportsDataRequest = null;');
  const abortController = block.indexOf('b2bkingAdminEventsController.abort();');

  assert.ok(generation !== -1 && generation < abortReport);
  assert.ok(abortReport < clearReference);
  assert.ok(clearReference < abortController);
});

test('new report filters abort the previous read request and track the latest request', () => {
  const start = adminSource.indexOf('function reports_set_chart(preload = \'yes\'){');
  const end = adminSource.indexOf("addNativeDelegatedHandler('click', '#b2bking_export_report_button'", start);
  assert.notEqual(start, -1, 'Missing reports_set_chart');
  assert.notEqual(end, -1, 'Missing end of reports_set_chart');
  const block = adminSource.slice(start, end);

  const abortPrevious = block.indexOf('b2bkingReportsDataRequest.abort();');
  const request = block.indexOf('const reportsRequest = $.post(');
  const trackRequest = block.indexOf('b2bkingReportsDataRequest = reportsRequest;');
  assert.ok(abortPrevious !== -1 && request !== -1 && trackRequest !== -1);
  assert.ok(abortPrevious < request, 'Previous filter request must be aborted before a new request starts');
  assert.ok(request < trackRequest, 'The latest jqXHR must be tracked after creation');
  assert.match(block, /const requestGeneration = b2bkingAdminPageGeneration/);
  assert.match(block, /const requestController = b2bkingAdminEventsController/);
});

test('late reports responses cannot update page content after navigation or a newer filter request', () => {
  const start = adminSource.indexOf('function reports_set_chart(preload = \'yes\'){');
  const end = adminSource.indexOf("addNativeDelegatedHandler('click', '#b2bking_export_report_button'", start);
  const block = adminSource.slice(start, end);

  const callbackGuard = block.indexOf('if (!isCurrentAdminPage(requestGeneration, requestController) ||');
  const firstDomUpdate = block.indexOf("document.querySelectorAll('.b2bking_reports_gross_sales, .b2bking_total_b2b_sales_today')");
  assert.ok(callbackGuard !== -1 && firstDomUpdate !== -1);
  assert.ok(callbackGuard < firstDomUpdate, 'The page/request guard must run before report DOM updates');
  assert.match(block, /b2bkingReportsDataRequest !== reportsRequest/);
  assert.match(block, /b2bkingReportsDataRequest = null/);
});

test('admin page identity helper requires the active generation and controller', () => {
  const start = adminSource.indexOf('function isCurrentAdminPage(generation, controller) {');
  const end = adminSource.indexOf('const availablepages =', start);
  assert.notEqual(start, -1);
  assert.notEqual(end, -1);
  const block = adminSource.slice(start, end);

  assert.match(block, /generation === b2bkingAdminPageGeneration/);
  assert.match(block, /controller === b2bkingAdminEventsController/);
  assert.match(block, /!controller\.signal\.aborted/);
});


test('navigation return links use a native DOM helper instead of HTML string snapshots', () => {
  assert.ok(adminSource.includes('function insertAdminBackLink(selector, href, className)'));
  assert.ok(adminSource.includes("document.createElement('a')"));
  assert.ok(adminSource.includes("target.insertAdjacentElement('afterend', link)"));
  assert.ok(!adminSource.includes('const linkstext'));
  assert.ok(!adminSource.includes('const backLink ='));
});
