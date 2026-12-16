'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const repositoryRoot = path.resolve(__dirname, '../..');
const source = fs.readFileSync(
  path.join(repositoryRoot, 'admin/assets/js/adminglobal.js'),
  'utf8'
);

function extractBetween(startMarker, endMarker, label) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, label + ': start marker must exist');
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, label + ': end marker must exist');
  return source.slice(start, end);
}

test('Admin group-pricing collapse preferences tolerate blocked localStorage', () => {
  const storageHelpers = extractBetween(
    '        function getB2BKingAdminLocalStorageItem(key) {',
    '        // Compact only classic product forms',
    'Admin group-pricing storage helpers'
  );

  assert.match(storageHelpers, /try \{\s*return window\.localStorage\.getItem\(key\);\s*\} catch \(error\) \{\s*return null;\s*\}/);
  assert.match(storageHelpers, /try \{\s*window\.localStorage\.setItem\(key, String\(value\)\);\s*\} catch \(error\) \{/);
  assert.equal(
    (source.match(/window\.localStorage\.(?:getItem|setItem)\(/g) || []).length,
    2,
    'Group-pricing localStorage access must only occur inside the guarded helpers'
  );

  const blockedWindow = {};
  Object.defineProperty(blockedWindow, 'localStorage', {
    get() {
      throw new Error('Storage access blocked');
    }
  });
  const blockedContext = { window: blockedWindow };
  vm.runInNewContext(
    `${storageHelpers}\nthis.getItem = getB2BKingAdminLocalStorageItem;\nthis.setItem = setB2BKingAdminLocalStorageItem;`,
    blockedContext
  );

  assert.equal(blockedContext.getItem('group-1'), null);
  assert.doesNotThrow(() => blockedContext.setItem('group-1', 'collapsed'));

  const values = new Map();
  const writableContext = {
    window: {
      localStorage: {
        getItem(key) {
          return values.has(key) ? values.get(key) : null;
        },
        setItem(key, value) {
          values.set(key, value);
        }
      }
    }
  };
  vm.runInNewContext(
    `${storageHelpers}\nthis.getItem = getB2BKingAdminLocalStorageItem;\nthis.setItem = setB2BKingAdminLocalStorageItem;`,
    writableContext
  );

  writableContext.setItem('group-1', 'collapsed');
  assert.equal(writableContext.getItem('group-1'), 'collapsed');
  assert.equal(values.get('group-1'), 'collapsed');
});
