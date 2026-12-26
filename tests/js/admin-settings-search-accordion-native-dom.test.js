'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../admin/assets/js/admin.js'),
  'utf8'
);

test('settings search uses native DOM to select panels and preserves Semantic UI click events', () => {
  const start = source.indexOf("if (tabName === 'othersettings' && accordionTitle)");
  const end = source.indexOf('updateOtherSettingsAccordionButton();', start);
  assert.notEqual(start, -1, 'Missing settings search accordion handling');
  assert.notEqual(end, -1, 'Missing end of settings search accordion handling');
  const block = source.slice(start, end);

  assert.match(block, /Array\.from\(otherSettingsAccordion\)/);
  assert.match(block, /title\.matches\('\.title\.active'\)/);
  assert.match(block, /title !== accordionTitle/);
  assert.match(block, /jQuery\(title\)\.trigger\('click'\)/);
  assert.doesNotMatch(block, /\.children\(|\.not\(/);
});
