'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../admin/assets/js/adminglobal.js'),
  'utf8'
);

test('bulk product/category selectors use native option selection and retain Select2 lifecycle', () => {
  const cases = [
    ['.b2bking_select_all_products_backend', 'optgroup:nth-child(3) option'],
    ['.b2bking_select_simple_products_backend', 'optgroup:nth-child(3) option[data-type="simple"]'],
    ['.b2bking_select_all_variations_backend', 'optgroup:nth-child(4) option'],
    ['.b2bking_select_all_categories_backend', 'optgroup:nth-child(2) option']
  ];

  for (const [handler, optionSelector] of cases) {
    const start = source.indexOf("addNativeDelegatedHandler('click', '" + handler + "'");
    assert.notEqual(start, -1, 'Missing handler: ' + handler);
    const end = source.indexOf('\\n \\t\\t});', start);', start);
    assert.notEqual(end, -1, 'Missing handler end: ' + handler);
    const block = source.slice(start, end);

    assert.match(block, /document\.querySelectorAll\(/);
    assert.ok(block.includes("select.querySelectorAll('" + optionSelector + "')"));
    assert.match(block, /option\.selected = true/);
    assert.match(block, /jQuery\(select\)\.select2\('destroy'\)/);
    assert.match(block, /jQuery\(select\)\.select2\(\)/);
    assert.doesNotMatch(block, /\.find\(|\.prop\(/);
  }
});
