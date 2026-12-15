'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const repositoryRoot = path.resolve(__dirname, '../..');
const adminSource = fs.readFileSync(
  path.join(repositoryRoot, 'admin/assets/js/admin.js'),
  'utf8'
);

function extractFunction(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Expected function start marker');
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, 'Expected function end marker');
  return source.slice(start, end);
}

const storageHelpers = extractFunction(
  adminSource,
  'function getB2BKingSessionStorageItem(key){',
  'function rememberB2BKingSettingsAccordionState(){'
);

const restoreAccordionState = extractFunction(
  adminSource,
  'function restoreB2BKingSettingsAccordionState(){',
  'function updateOtherSettingsAccordionButton(){'
);

test('session storage helpers tolerate a browser that blocks access to the storage object', () => {
  const context = { window: {} };
  Object.defineProperty(context.window, 'sessionStorage', {
    get() {
      throw new Error('SecurityError');
    }
  });

  vm.runInNewContext(storageHelpers, context);

  assert.equal(context.getB2BKingSessionStorageItem('key'), null);
  assert.doesNotThrow(() => context.setB2BKingSessionStorageItem('key', 'value'));
  assert.doesNotThrow(() => context.removeB2BKingSessionStorageItem('key'));
});

test('session storage helpers tolerate getItem, setItem and removeItem failures', () => {
  const context = {
    window: {
      sessionStorage: {
        getItem() {
          throw new Error('Storage read denied');
        },
        setItem() {
          throw new Error('Storage write denied');
        },
        removeItem() {
          throw new Error('Storage removal denied');
        }
      }
    }
  };

  vm.runInNewContext(storageHelpers, context);

  assert.equal(context.getB2BKingSessionStorageItem('key'), null);
  assert.doesNotThrow(() => context.setB2BKingSessionStorageItem('key', 'value'));
  assert.doesNotThrow(() => context.removeB2BKingSessionStorageItem('key'));
});

test('session storage helpers preserve normal reads, writes and removals', () => {
  const values = new Map();
  const context = {
    window: {
      sessionStorage: {
        getItem(key) {
          return values.has(key) ? values.get(key) : null;
        },
        setItem(key, value) {
          values.set(key, String(value));
        },
        removeItem(key) {
          values.delete(key);
        }
      }
    }
  };

  vm.runInNewContext(storageHelpers, context);

  context.setB2BKingSessionStorageItem('notice', '1');
  assert.equal(context.getB2BKingSessionStorageItem('notice'), '1');
  context.removeB2BKingSessionStorageItem('notice');
  assert.equal(context.getB2BKingSessionStorageItem('notice'), null);
});

test('malformed saved accordion JSON does not interrupt admin initialization', () => {
  const context = {
    settingsAccordionStorageKey: 'accordion-state',
    getB2BKingSessionStorageItem() {
      return '{invalid-json';
    },
    otherSettingsAccordion: {
      each() {
        throw new Error('Accordion restoration must stop before touching the DOM');
      }
    },
    $() {
      throw new Error('Accordion restoration must not reach jQuery');
    }
  };

  vm.runInNewContext(restoreAccordionState, context);

  assert.doesNotThrow(() => context.restoreB2BKingSettingsAccordionState());
});
