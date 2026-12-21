'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const pdfSource = fs.readFileSync(path.resolve(__dirname, '../../admin/assets/js/offer-pdf.js'), 'utf8');
const adminSource = fs.readFileSync(path.resolve(__dirname, '../../admin/class-b2bking-admin.php'), 'utf8');

test('Offer PDF builder uses native DOM APIs instead of jQuery', () => {
  assert.match(pdfSource, /document\.getElementById\('b2bking_offers_thumbnails_str'\)/);
  assert.match(pdfSource, /document\.getElementById\('b2bking_offers_names_str'\)/);
  assert.match(pdfSource, /document\.querySelectorAll\('\.b2bking_offer_line_number'\)/);
  assert.match(pdfSource, /line\.querySelector\('\.b2bking_offer_item_quantity'\)/);
  assert.doesNotMatch(pdfSource, /\bjQuery\b|\$\(/);
});

test('Offer PDF script no longer declares jQuery as a dependency', () => {
  const start = adminSource.indexOf("'b2bking_offer_pdf',");
  const end = adminSource.indexOf('\n\t\t\t\t);', start);
  assert.notEqual(start, -1);
  assert.notEqual(end, -1);
  const enqueue = adminSource.slice(start, end);
  assert.match(enqueue, /array\( 'pdfmake', 'vfsfonts' \)/);
  assert.doesNotMatch(enqueue, /'jquery'/);
});
