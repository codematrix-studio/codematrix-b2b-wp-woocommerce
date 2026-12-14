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

  for (const expected of [
    'this.pageGeneration = 0',
    'this.pageTimeouts = new Set()',
    'this.pageRoot = null',
    "document.getElementById('b2bking_early_access_wrapper')",
    'this.pageGeneration += 1',
    'this.clearPageTimeouts()',
    'root.isConnected',
    'root.contains(element)'
  ]) {
    assert.ok(classBlock.includes(expected), 'Missing Early Access page-lifecycle contract: ' + expected);
  }
});

test('Early Access page cleanup clears owned timers and invalidates old generations', () => {
  const block = extract(
    source,
    'cleanupPage() {',
    'isCurrentPage(generation, root, element) {',
    'Early Access cleanupPage'
  );

  for (const expected of [
    'this.pageGeneration += 1',
    'this.clearPageTimeouts()',
    'this.pageRoot = null',
    'this.features = {}',
    'this.linkStates = {}'
  ]) {
    assert.ok(block.includes(expected), 'Missing cleanup behavior: ' + expected);
  }

  const clearBlock = extract(
    source,
    'clearPageTimeouts() {',
    'isCurrentPage(generation, root, element) {',
    'Early Access timeout cleanup'
  );
  for (const expected of [
    'this.pageTimeouts.forEach',
    'window.clearTimeout(timerId)',
    'this.pageTimeouts.clear()'
  ]) {
    assert.ok(clearBlock.includes(expected), 'Missing timeout cleanup: ' + expected);
  }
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

  for (const expected of [
    'window.setTimeout',
    'this.pageTimeouts.add(timerId)',
    'this.pageTimeouts.delete(timerId)',
    'this.isCurrentPage(generation, root)'
  ]) {
    assert.ok(scheduleBlock.includes(expected), 'Missing page timeout scheduler behavior: ' + expected);
  }
  assert.equal(
    (classBlock.split('setTimeout(').length - 1),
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

  for (const expected of [
    'this.isCurrentPage(generation, pageRoot, toggleElement)',
    'const isCurrentToggle = () =>',
    'if (!isCurrentToggle()) {',
    'delete this.toggleTimeouts[featureId]',
    'this.schedulePageTimeout('
  ]) {
    assert.ok(block.includes(expected), 'Missing feature-toggle lifecycle guard: ' + expected);
  }
  assert.equal(block.includes('.abort('), false, 'The state-changing server request must be allowed to finish');
});

test('feature-info and feedback responses are guarded by page identity and connected source elements', () => {
  const info = extract(
    source,
    'handleFeatureInfo(e, element) {',
    'showFeatureModal(feature) {',
    'Early Access feature information'
  );
  for (const expected of [
    'const isCurrentButton = () => this.isCurrentPage(generation, pageRoot, buttonElement)',
    'if (!isCurrentButton())',
    'complete: () => {'
  ]) {
    assert.ok(info.includes(expected), 'Missing feature-info lifecycle guard: ' + expected);
  }

  const feedback = extract(
    source,
    'handleFeedbackSubmit(e, form) {',
    'closeModal() {',
    'Early Access feedback submit'
  );
  for (const expected of [
    'const isCurrentForm = () => this.isCurrentPage(generation, pageRoot, formElement)',
    'if (!isCurrentForm())',
    'complete: () => {'
  ]) {
    assert.ok(feedback.includes(expected), 'Missing feedback lifecycle guard: ' + expected);
  }
  assert.equal(feedback.includes('.abort('), false, 'Feedback submission is not cancelled after navigation');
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
  assert.ok(source.includes('window.b2bkingEarlyAccessCleanup = cleanupEarlyAccessManager'));
});
