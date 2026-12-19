'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../admin/assets/js/adminglobal.js'),
  'utf8'
);

const scheduleAdminPageTimeout = source
  .split('function scheduleAdminPageTimeout(callback, delay) {')[1]
  .split('function addNativeDelegatedHandler(type, selector, handler) {')[0];

const addNativeDelegatedHandler = source
  .split('function addNativeDelegatedHandler(type, selector, handler) {')[1]
  .split('function getB2BKingAdminLocalStorageItem(key) {')[0];

test('admin page timeout captures immutable generation and controller state', () => {
  for (const name of ['generation', 'controller', 'timerId']) {
    assert.ok(scheduleAdminPageTimeout.includes('const ' + name + ' ='));
    assert.ok(!scheduleAdminPageTimeout.includes('var ' + name + ' ='));
    assert.ok(!scheduleAdminPageTimeout.includes('let ' + name + ' ='));
  }

  assert.ok(scheduleAdminPageTimeout.includes('b2bkingAdminPageTimeouts.delete(timerId);'));
  assert.ok(scheduleAdminPageTimeout.includes('generation !== b2bkingAdminPageGeneration'));
  assert.ok(scheduleAdminPageTimeout.includes('controller !== b2bkingAdminEventsController'));
  assert.ok(scheduleAdminPageTimeout.includes('b2bkingAdminPageTimeouts.add(timerId);'));
  assert.ok(scheduleAdminPageTimeout.includes('return timerId;'));
});

test('native delegated handler uses immutable event target references', () => {
  for (const name of ['target', 'matchedElement']) {
    assert.ok(addNativeDelegatedHandler.includes('const ' + name + ' ='));
    assert.ok(!addNativeDelegatedHandler.includes('var ' + name + ' ='));
    assert.ok(!addNativeDelegatedHandler.includes('let ' + name + ' ='));
  }

  assert.ok(addNativeDelegatedHandler.includes('handler.call(matchedElement, event);'));
  assert.ok(addNativeDelegatedHandler.includes('{ signal: b2bkingAdminEventsController.signal }'));
});
