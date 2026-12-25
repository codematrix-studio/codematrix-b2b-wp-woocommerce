'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../admin/assets/js/admin.js'),
  'utf8'
);

test('settings accordion toggle controls use native DOM operations', () => {
  const start = source.indexOf('function getVisibleOtherSettingsAccordionTitles()');
  const end = source.indexOf('\n\t\tfunction updateB2BKingEmailCustomEditors()', start);
  assert.notEqual(start, -1, 'Missing visible accordion title helper');
  assert.notEqual(end, -1, 'Missing end of accordion controls block');
  const block = source.slice(start, end);

  assert.match(block, /Array\.from\(otherSettingsAccordion\)/);
  assert.match(block, /title\.getClientRects\(\)\.length > 0/);
  assert.match(block, /toggle\.textContent = expanded \? toggle\.dataset\.collapseLabel : toggle\.dataset\.expandLabel/);
  assert.match(block, /title\.click\(\)/);
  assert.doesNotMatch(block, /\.children\(|\.filter\(|\.not\(|\.text\(|\.data\(/);
});

test('settings accordion persistence uses native DOM and keeps Semantic UI open API', () => {
  const start = source.indexOf('function rememberB2BKingSettingsAccordionState()');
  const end = source.indexOf('\n\t\tfunction getVisibleOtherSettingsAccordionTitles()', start);
  assert.notEqual(start, -1, 'Missing accordion persistence functions');
  assert.notEqual(end, -1, 'Missing end of accordion persistence functions');
  const block = source.slice(start, end);

  assert.match(block, /Array\.from\(otherSettingsAccordion\)/);
  assert.match(block, /title\.previousElementSibling/);
  assert.match(block, /child\.matches\('\.title'\)/);
  assert.match(block, /jQuery\(accordion\)\.accordion\('open', index\)/);
  assert.doesNotMatch(block, /\.each\(|\.children\(|\.prevAll\(|\.eq\(/);
});
