'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const repositoryRoot = path.resolve(__dirname, '../..');
const source = fs.readFileSync(
  path.join(repositoryRoot, 'modules/early-access/access.js'),
  'utf8'
);
const adminSource = fs.readFileSync(
  path.join(repositoryRoot, 'admin/assets/js/adminglobal.js'),
  'utf8'
);

function extract(sourceText, startMarker, endMarker, label) {
  const start = sourceText.indexOf(startMarker);
  assert.notEqual(start, -1, label + ': start marker must exist');
  const end = sourceText.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, label + ': end marker must exist');
  return sourceText.slice(start, end);
}

test('Early Access owns a page root, generation and registry of delayed callbacks', () => {
  const classBlock = extract(
    source,
    'class B2BKingEarlyAccessManager {',
    'function initializeEarlyAccessManager()',
    'Early Access manager'
  );

  assert.match(classBlock, /this.pageGeneration = 0/);
  assert.match(classBlock, /this.pageTimeouts = new Set()/);
  assert.match(classBlock, /this.pageRoot = null/);
  assert.ok(classBlock.includes("document.getElementById('b2bking_early_access_wrapper')"));
  assert.match(classBlock, /this.pageGeneration += 1/);
  assert.match(classBlock, /this.clearPageTimeouts()/);
  assert.match(classBlock, /this.pageRoot = null/);
  assert.match(classBlock, /root.isConnected/);
  assert.match(classBlock, /root.contains(element)/);
});

test('Early Access page cleanup clears owned timers and invalidates old generations', () => {
  const block = extract(
    source,
    'cleanupPage() {',
    'isCurrentPage(generation, root, element) {',
    'Early Access cleanupPage'
  );

  assert.match(block, /this.pageGeneration += 1/);
  assert.match(block, /this.clearPageTimeouts()/);
  assert.match(block, /this.pageRoot = null/);
  assert.match(block, /this.features = \{\}/);
  assert.match(block, /this.linkStates = \{\}/);

  const clearBlock = extract(
    source,
    'clearPageTimeouts() {',
    'isCurrentPage(generation, root, element) {',
    'Early Access timeout cleanup'
  );
  assert.match(clearBlock, /this.pageTimeouts.forEach/);
  assert.match(clearBlock, /window.clearTimeout(timerId)/);
  assert.match(clearBlock, /this.pageTimeouts.clear()/);
});

test('all Early Access delays use the page-owned timeout scheduler', () => {
  const classBlock = extract(
    source,
    'class B2BKingEarlyAccessManager {',
    'function initializeEarlyAccessManager()',
    'Early Access manager'
  );
  const scheduleBlock = extract(
    classBlock,
    'schedulePageTimeout(callback, delay, generation = this.pageGeneration, root = this.pageRoot) {',
    'bindEvents() {',
    'Early Access timeout scheduler'
  );

  assert.match(scheduleBlock, /window.setTimeout/);
  assert.match(scheduleBlock, /this.pageTimeouts.add(timerId)/);
  assert.match(scheduleBlock, /this.pageTimeouts.delete(timerId)/);
  assert.match(scheduleBlock, /this.isCurrentPage(generation, root)/);
  assert.equal(
    (classBlock.match(/\b(?:window\.)?setTimeout\s*\(/g) || []).length,
    1,
    'Only the page-owned scheduler may create a timeout in the manager'
  );
  assert.ok(classBlock.includes('this.schedulePageTimeout('));
});

test('feature-toggle mutations finish, but stale success/error callbacks cannot touch old UI', () => {
  const block = extract(
    source,
    'handleFeatureToggle(e, element) {',
    'updateFeatureStatus(featureId, enabled) {',
    'Early Access feature toggle'
  );

  assert.match(block, /this.isCurrentPage(generation, pageRoot, toggleElement)/);
  assert.match(block, /const isCurrentToggle = () =>/);
  assert.match(block, /if (!isCurrentToggle()) \{/);
  assert.match(block, /delete this.toggleTimeouts\[featureId\]/);
  assert.ok(block.includes('this.schedulePageTimeout('));
  assert.doesNotMatch(block, /(?:xhr|request|jqXHR)\\.abort\\s*\\(/);
});

test('feature-info and feedback responses are guarded by page identity and connected source elements', () => {
  const info = extract(
    source,
    'handleFeatureInfo(e, element) {',
    'showFeatureModal(feature) {',
    'Early Access feature information'
  );
  assert.match(info, /const isCurrentButton = () => this.isCurrentPage(generation, pageRoot, buttonElement)/);
  assert.match(info, /if (!isCurrentButton())/);
  assert.match(info, /complete: () => \{/);

  const feedback = extract(
    source,
    'handleFeedbackSubmit(e, form) {',
    'closeModal() {',
    'Early Access feedback submit'
  );
  assert.match(feedback, /const isCurrentForm = () => this.isCurrentPage(generation, pageRoot, formElement)/);
  assert.match(feedback, /if (!isCurrentForm())/);
  assert.match(feedback, /complete: () => \{/);
  assert.doesNotMatch(feedback, /(?:xhr|request)\\.abort\\s*\\(/);
});

test('admin AJAX loader calls Early Access cleanup when navigation leaves its root', () => {
  const block = extract(
    adminSource,
    'function initB2BKingEarlyAccess(){',
    'function initB2BKingGroupRulesProLog(){',
    'Early Access AJAX page loader'
  );

  const noRoot = block.indexOf("if ($('.b2bking-early-access-container').length === 0)");
  const cleanup = block.indexOf('window.b2bkingEarlyAccessCleanup()');
  const earlyReturn = block.indexOf('return;', noRoot);
  assert.ok(noRoot !== -1 && cleanup !== -1 && earlyReturn !== -1);
  assert.ok(noRoot < cleanup && cleanup < earlyReturn);
  assert.match(source, /window.b2bkingEarlyAccessCleanup = cleanupEarlyAccessManager/);
});
