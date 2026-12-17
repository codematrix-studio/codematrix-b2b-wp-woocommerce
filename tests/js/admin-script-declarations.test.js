'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../admin/assets/js/admin.js'),
  'utf8'
);

test('B2BKing admin.js uses block-scoped declarations for local state', () => {
  assert.doesNotMatch(source, /\bvar\s+[A-Za-z_$][\w$]*/);
  for (const name of ['otherSettingsAccordion', 'settingsAccordionStorageKey', 'requestBody', 'previous', 'response']) {
    assert.match(source, new RegExp('const ' + name + ' ='));
  }
  for (const name of ['state', 'wasChecked', 'lastFocusedElement', 'targets', '$accordionTitle']) {
    assert.ok(
      source.includes('let ' + name + ' =') || source.includes('let ' + name + ';'),
      name + ' must remain a mutable block-scoped binding'
    );
  }
});
