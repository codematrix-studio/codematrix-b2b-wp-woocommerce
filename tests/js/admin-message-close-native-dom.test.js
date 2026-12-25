'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../admin/assets/js/admin.js'),
  'utf8'
);

test('admin message close uses native DOM traversal and retains Semantic UI transition', () => {
  const start = source.indexOf("document.addEventListener('click', function(event) {\n\t\t\tconst eventTarget = event.target instanceof Element ? event.target : null;");
  assert.notEqual(start, -1, 'Missing native message-close handler');
  const end = source.indexOf('\n\t\t});', start);
  assert.notEqual(end, -1, 'Missing message-close handler end');
  const block = source.slice(start, end);

  assert.match(block, /eventTarget\.closest\('\.message \.close'\)/);
  assert.match(block, /closeButton\.closest\('\.message'\)/);
  assert.match(block, /\$\(message\)\.transition\('fade'\)/);
  assert.doesNotMatch(block, /\$\(closeButton\)\.closest/);
});
