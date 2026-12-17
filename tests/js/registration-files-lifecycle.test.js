'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../modules/registration-files/registration-files.js'),
  'utf8'
);

function extract(startMarker, endMarker, label) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, label + ': start marker must exist');
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, label + ': end marker must exist');
  return source.slice(start, end);
}

test('Registration Files keeps configuration bindings immutable and state bindings explicit', () => {
  assert.doesNotMatch(source, /\bvar\s+[A-Za-z_$][\w$]*/);
  for (const name of ['cfg', 'text', 'eventController', 'previousRuntime', 'pageModal']) {
    assert.match(source, new RegExp('const ' + name + ' ='));
  }
  for (const name of ['current', 'watching', 'finished', 'pollTimer', 'runner', 'runStepTimer', 'activeRunnerRequest', 'detachedModal', 'pageActive']) {
    assert.match(source, new RegExp('let ' + name + ' ='));
  }
});

test('Registration Files cleanup clears page timers and listeners without aborting an in-flight migration slice', () => {
  const stopRunner = extract('function stopRunner() {', 'function cleanup(preserveModal) {', 'Registration Files runner cleanup');
  const cleanup = extract('function cleanup(preserveModal) {', '// AJAX navigation can request this module more than once.', 'Registration Files page cleanup');
  assert.match(stopRunner, /activeRunnerRequest = null/);
  assert.doesNotMatch(stopRunner, /activeRunnerRequest\.(?:abort|cancel)\(/);
  assert.match(cleanup, /pageActive = false/);
  assert.match(cleanup, /stopRunner\(\)/);
  assert.match(cleanup, /window\.clearInterval\(pollTimer\)/);
  assert.match(cleanup, /eventController\.abort\(\)/);
});

test('Registration Files runner ignores a completed request after the page has been detached', () => {
  const runStep = extract('function runStep() {', 'function apply(status) {', 'Registration Files run step');
  assert.match(runStep, /request\('run_step'\)\.then\(function \(status\) \{[\s\S]*?if \(!pageActive\) \{\s*return;/);
  assert.match(runStep, /if \(runner && current\.status === 'running'\)/);
  assert.match(runStep, /runStepTimer = window\.setTimeout/);
  assert.match(runStep, /\.catch\(function \(\) \{\s*stopRunner\(\);/);
});
