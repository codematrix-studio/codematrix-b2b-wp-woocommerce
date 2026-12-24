'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../admin/assets/js/adminglobal.js'),
  'utf8'
);

test('Dynamic Rules Select2 filtering reads the rule type and hides rendered options with native DOM', () => {
  const start = source.indexOf("$('#b2bking_rule_select_applies').on('select2:open'");
  assert.notEqual(start, -1, 'Select2 open handler must exist');
  const end = source.indexOf('\n\t\t});', start);
  assert.notEqual(end, -1, 'Select2 open handler must be closed');
  const handler = source.slice(start, end);

  assert.match(handler, /document\.getElementById\('b2bking_rule_select_what'\)/);
  assert.match(handler, /whatSelect \? whatSelect\.value : ''/);
  assert.match(handler, /document\.querySelectorAll\('\.select2-results__option\[data-select2-id\*="excluding_multiple_options"\]'\)/);
  assert.match(handler, /option\.style\.display = 'none'/);
  assert.doesNotMatch(handler, /\$\(|jQuery\(|\.val\(|\.hide\(/);
  assert.match(handler, /scheduleAdminPageTimeout\(function\(\)/);
});
