'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../public/assets/js/public.js'),
  'utf8'
);

function extractPdfTableData() {
  const start = source.indexOf('// get values');
  assert.notEqual(start, -1, 'PDF table data block must exist');
  const end = source.indexOf("const imgobj = dataURL === ''", start);
  assert.notEqual(end, -1, 'PDF table data block boundary must exist');
  return source.slice(start, end);
}

function createOfferRow(name, quantity, unitPrice, subtotal) {
  const fields = {
    '.b2bking_myaccount_individual_offer_element_line_item_name': {textContent: name},
    '.b2bking_myaccount_individual_offer_element_line_item:nth-child(2)': {textContent: quantity},
    '.b2bking_myaccount_individual_offer_element_line_item:nth-child(3)': {textContent: unitPrice},
    '.b2bking_myaccount_individual_offer_element_line_item:nth-child(4)': {textContent: subtotal}
  };

  return {
    querySelector(selector) {
      return fields[selector] || null;
    }
  };
}

function runPdfTableData({rows, total, thumbnails, imagesSetting}) {
  const offerDownloadContainer = {
    querySelectorAll(selector) {
      assert.equal(selector, '.b2bking_myaccount_individual_offer_element_line');
      return rows;
    },
    querySelector(selector) {
      assert.equal(selector, '.b2bking_myaccount_individual_offer_bottom_line_total strong');
      return {textContent: total};
    }
  };

  const script = [
    '(function(){',
    'const bodyarray = [];',
    'let thumbnr = 0;',
    extractPdfTableData(),
    'return bodyarray;',
    '})()'
  ].join('\n');

  const result = vm.runInNewContext(script, {
    offerDownloadContainer,
    thumbnails,
    b2bking_display_settings: {
      offers_images_setting: imagesSetting,
      offer_total: 'Total'
    }
  });

  return JSON.parse(JSON.stringify(result));
}

test('PDF table data is collected from the clicked offer container without jQuery', () => {
  const block = extractPdfTableData();
  assert.ok(block.includes("offerDownloadContainer.querySelectorAll('.b2bking_myaccount_individual_offer_element_line')"));
  assert.ok(block.includes("offerDownloadContainer.querySelector('.b2bking_myaccount_individual_offer_bottom_line_total strong')"));
  assert.equal(/\bjQuery\s*\(|\$\s*\(/.test(block), false);
});

test('PDF table safely handles a missing thumbnail field', () => {
  const start = source.indexOf('// get all thumbnails');
  const end = source.indexOf('thumbnr = 0;', start);
  const thumbnailBlock = source.slice(start, end);

  assert.ok(thumbnailBlock.includes("thumbnailField ? thumbnailField.value : ''"));
  assert.ok(thumbnailBlock.includes("typeof field === 'string' && field !== '' ? field.split('|') : []"));
  assert.ok(extractPdfTableData().includes("thumbnails[thumbnr] && thumbnails[thumbnr] !== 'no'"));
});

test('PDF table preserves product names, quantities, prices, thumbnails and total', () => {
  const body = runPdfTableData({
    rows: [
      createOfferRow('First product', '2', '$10.00', '$20.00'),
      createOfferRow('Second product', '1', '$5.00', '$5.00')
    ],
    total: '$25.00',
    thumbnails: ['data:image/png;base64,first', 'no'],
    imagesSetting: 1
  });

  assert.equal(body.length, 3);

  assert.deepEqual(body[0][0], [
    {text: 'First product', margin: [7, 7, 7, 7]},
    {image: 'data:image/png;base64,first', width: 40, margin: [15, 5, 5, 5]}
  ]);
  assert.deepEqual(body[0].slice(1), [
    {text: '2', margin: [7, 7, 7, 7]},
    {text: '$10.00', margin: [7, 7, 7, 7]},
    {text: '$20.00', margin: [7, 7, 7, 7]}
  ]);

  assert.deepEqual(body[1], [
    {text: 'Second product', margin: [7, 7, 7, 7]},
    {text: '1', margin: [7, 7, 7, 7]},
    {text: '$5.00', margin: [7, 7, 7, 7]},
    {text: '$5.00', margin: [7, 7, 7, 7]}
  ]);

  assert.deepEqual(body[2], [
    '',
    '',
    {text: 'Total: ', margin: [7, 7, 7, 7], bold: true},
    {text: '$25.00', margin: [7, 7, 7, 7], bold: true}
  ]);
});

test('PDF table keeps product names when thumbnails are disabled', () => {
  const body = runPdfTableData({
    rows: [createOfferRow('Product without image', '3', '$4.00', '$12.00')],
    total: '$12.00',
    thumbnails: [],
    imagesSetting: 0
  });

  assert.deepEqual(body[0], [
    {text: 'Product without image', margin: [7, 7, 7, 7]},
    {text: '3', margin: [7, 7, 7, 7]},
    {text: '$4.00', margin: [7, 7, 7, 7]},
    {text: '$12.00', margin: [7, 7, 7, 7]}
  ]);
});

test('PDF customer label reads the customer data from the clicked button', () => {
  const start = source.indexOf('// offer download');
  const end = source.indexOf('/* Offers END */', start);
  const handler = source.slice(start, end);

  assert.ok(handler.includes('buttondownload.dataset ? buttondownload.dataset.customer : undefined'));
  assert.equal(/\bjQuery\s*\(|\$\s*\(/.test(handler), false);
});
