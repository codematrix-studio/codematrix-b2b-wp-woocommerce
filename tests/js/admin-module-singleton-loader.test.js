'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const repositoryRoot = path.resolve(__dirname, '../..');
const source = fs.readFileSync(
  path.join(repositoryRoot, 'admin/assets/js/adminglobal.js'),
  'utf8'
);

function extractFunction(startMarker, endMarker, label) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, label + ': start marker must exist');
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, label + ': end marker must exist');
  return source.slice(start, end);
}

test('Group Rules AJAX loader reuses the global page singleton', () => {
  const initializer = extractFunction(
    'function initB2BKingGroupRulesPro(){',
    'function initB2BKingGroupRuleProEditor(){',
    'Group Rules loader'
  );

  assert.match(initializer, /window\.b2bkingGroupRulesProInstance/);
  assert.match(initializer, /existingInstance\.reinitialize\(\)/);
  assert.match(initializer, /window\.b2bkingGroupRulesProInstance = new B2BKingGroupRulesPro\(\)/);

  const success = initializer.slice(initializer.indexOf('success: function()'));
  assert.match(success, /initB2BKingGroupRulesPro\(\)/);
  assert.doesNotMatch(success, /new B2BKingGroupRulesPro\(\)/);
});

test('Dynamic Rules AJAX loader reuses the global page singleton', () => {
  const initializer = extractFunction(
    'function initB2BKingDynamicRulesPro(){',
    'function initB2BKingDynamicRuleProEditor(){',
    'Dynamic Rules loader'
  );

  assert.match(initializer, /window\.b2bkingDynamicRulesProInstance/);
  assert.match(initializer, /existingInstance\.reinitialize\(\)/);
  assert.match(initializer, /window\.b2bkingDynamicRulesProInstance = new B2BKingDynamicRulesPro\(\)/);

  const success = initializer.slice(initializer.indexOf('success: function()'));
  assert.match(success, /initB2BKingDynamicRulesPro\(\)/);
  assert.doesNotMatch(success, /new B2BKingDynamicRulesPro\(\)/);
});

test('Early Access AJAX loader calls reinitialize instead of registering document listeners again', () => {
  const initializer = extractFunction(
    'function initB2BKingEarlyAccess(){',
    'function initB2BKingGroupRulesProLog(){',
    'Early Access loader'
  );

  assert.match(initializer, /B2BKingEarlyAccess\.reinitialize\(\)/);
  assert.doesNotMatch(initializer, /B2BKingEarlyAccess\.init\(\)/);

  const success = initializer.slice(initializer.indexOf('success: function()'));
  const executableSuccess = success.replace(/\/\/.*$/gm, '');
  assert.match(executableSuccess, /window\.B2BKingEarlyAccess/);
  assert.match(executableSuccess, /earlyAccessManager\.reinitialize\(\)/);
  assert.doesNotMatch(executableSuccess, /initB2BKingEarlyAccess\(\)/);
  assert.doesNotMatch(executableSuccess, /B2BKingEarlyAccess\.init\(\)/);
});

test('individual editor AJAX loaders delegate to idempotent root-aware initializers', () => {
  const groupEditor = extractFunction(
    'function initB2BKingGroupRuleProEditor(){',
    'function initB2BKingDynamicRulesPro(){',
    'Group Rules individual editor loader'
  );
  const dynamicEditor = extractFunction(
    'function initB2BKingDynamicRuleProEditor(){',
    'function initB2BKingEarlyAccess(){',
    'Dynamic Rules individual editor loader'
  );

  assert.match(groupEditor, /initGruleIndividualEditor\(\)/);
  assert.match(dynamicEditor, /initRuleIndividualEditor\(\)/);
  assert.doesNotMatch(groupEditor, /new\s+B2BKing[A-Za-z0-9_]*\s*\(/);
  assert.doesNotMatch(dynamicEditor, /new\s+B2BKing[A-Za-z0-9_]*\s*\(/);
});
