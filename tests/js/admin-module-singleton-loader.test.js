'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const repositoryRoot = path.resolve(__dirname, '../..');
function readRepoFile(relativePath) {
  return fs.readFileSync(path.join(repositoryRoot, relativePath), 'utf8');
}

const adminSource = readRepoFile('admin/assets/js/adminglobal.js');
const groupRulesSource = readRepoFile('modules/group-rules/admin/assets/js/group-rules-pro.js');
const dynamicRulesSource = readRepoFile('modules/dynamic-rules/admin/assets/js/dynamic-rules-pro.js');
const earlyAccessSource = readRepoFile('modules/early-access/access.js');

function extractFunction(source, startMarker, endMarker, label) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, label + ': start marker must exist');
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, label + ': end marker must exist');
  return source.slice(start, end);
}

test('Group Rules AJAX loader calls the module public initializer and prevents duplicate requests', () => {
  const initializer = extractFunction(
    adminSource,
    'function initB2BKingGroupRulesPro(){',
    'function initB2BKingGroupRuleProEditor(){',
    'Group Rules loader'
  );

  assert.match(initializer, /window\.b2bkingGroupRulesProInitialize\(\)/);
  assert.match(initializer, /window\.b2bkingGroupRulesProScriptLoaded/);
  assert.match(initializer, /window\.b2bkingGroupRulesProScriptLoading/);
  assert.match(initializer, /document\.querySelector\('script\[src\*="group-rules-pro\.js"\]'\)/);
  assert.match(initializer, /window\.b2bkingGroupRulesProScriptLoading = true/);
  assert.match(initializer, /window\.b2bkingGroupRulesProScriptLoading = false/);
  assert.doesNotMatch(initializer, /typeof B2BKingGroupRulesPro/);
  assert.doesNotMatch(initializer, /new B2BKingGroupRulesPro\(/);

  assert.match(groupRulesSource, /window\.b2bkingGroupRulesProScriptLoaded = true/);
  assert.match(groupRulesSource, /window\.b2bkingGroupRulesProInitialize = initializeGroupRulesProPage/);
  assert.match(groupRulesSource, /window\.b2bkingGroupRulesProInstance = new B2BKingGroupRulesPro\(\)/);
});

test('Dynamic Rules AJAX loader calls the module public initializer and prevents duplicate requests', () => {
  const initializer = extractFunction(
    adminSource,
    'function initB2BKingDynamicRulesPro(){',
    'function initB2BKingDynamicRuleProEditor(){',
    'Dynamic Rules loader'
  );

  assert.match(initializer, /window\.b2bkingDynamicRulesProInitialize\(\)/);
  assert.match(initializer, /window\.b2bkingDynamicRulesProScriptLoaded/);
  assert.match(initializer, /window\.b2bkingDynamicRulesProScriptLoading/);
  assert.match(initializer, /document\.querySelector\('script\[src\*="dynamic-rules-pro\.js"\]'\)/);
  assert.match(initializer, /window\.b2bkingDynamicRulesProScriptLoading = true/);
  assert.match(initializer, /window\.b2bkingDynamicRulesProScriptLoading = false/);
  assert.doesNotMatch(initializer, /typeof B2BKingDynamicRulesPro/);
  assert.doesNotMatch(initializer, /new B2BKingDynamicRulesPro\(/);

  assert.match(dynamicRulesSource, /window\.b2bkingDynamicRulesProScriptLoaded = true/);
  assert.match(dynamicRulesSource, /window\.b2bkingDynamicRulesProInitialize = initializeDynamicRulesProPage/);
  assert.match(dynamicRulesSource, /window\.b2bkingDynamicRulesProInstance = new B2BKingDynamicRulesPro\(\)/);
});

test('Early Access AJAX loader calls the module public initializer and prevents duplicate requests', () => {
  const initializer = extractFunction(
    adminSource,
    'function initB2BKingEarlyAccess(){',
    'function initB2BKingGroupRulesProLog(){',
    'Early Access loader'
  );

  assert.match(initializer, /window\.b2bkingEarlyAccessInitialize\(\)/);
  assert.match(initializer, /window\.b2bkingEarlyAccessScriptLoaded/);
  assert.match(initializer, /window\.b2bkingEarlyAccessScriptLoading/);
  assert.match(initializer, /document\.querySelector\('script\[src\*="access\.js"\]'\)/);
  assert.match(initializer, /window\.b2bkingEarlyAccessScriptLoading = true/);
  assert.match(initializer, /window\.b2bkingEarlyAccessScriptLoading = false/);

  assert.match(earlyAccessSource, /window\.b2bkingEarlyAccessScriptLoaded = true/);
  assert.match(earlyAccessSource, /window\.b2bkingEarlyAccessInitialize = initializeEarlyAccessManager/);
  assert.match(earlyAccessSource, /window\.B2BKingEarlyAccess = new B2BKingEarlyAccessManager\(\)/);
});

test('individual editor AJAX loaders delegate to idempotent root-aware initializers', () => {
  const groupEditor = extractFunction(
    adminSource,
    'function initB2BKingGroupRuleProEditor(){',
    'function initB2BKingDynamicRulesPro(){',
    'Group Rules individual editor loader'
  );
  const dynamicEditor = extractFunction(
    adminSource,
    'function initB2BKingDynamicRuleProEditor(){',
    'function initB2BKingEarlyAccess(){',
    'Dynamic Rules individual editor loader'
  );

  assert.match(groupEditor, /initGruleIndividualEditor\(\)/);
  assert.match(dynamicEditor, /initRuleIndividualEditor\(\)/);
  assert.doesNotMatch(groupEditor, /new\s+B2BKing[A-Za-z0-9_]*\s*\(/);
  assert.doesNotMatch(dynamicEditor, /new\s+B2BKing[A-Za-z0-9_]*\s*\(/);
});
