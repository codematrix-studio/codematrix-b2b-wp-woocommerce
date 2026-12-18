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

function extractPdfTextHelper() {
  const start = source.indexOf('function getPdfText(value)');
  assert.notEqual(start, -1, 'PDF text normalizer must exist');
  const end = source.indexOf('\n\t\t\t}', start);
  assert.notEqual(end, -1, 'PDF text normalizer boundary must exist');
  return source.slice(start, end + 5);
}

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
    extractPdfTextHelper(),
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
  const end = source.indexOf('const customTextField', start);
  const thumbnailBlock = source.slice(start, end);

  assert.ok(thumbnailBlock.includes("thumbnailField ? thumbnailField.value : ''"));
  assert.ok(thumbnailBlock.includes("typeof field === 'string' && field !== '' ? field.split('|') : []"));
  assert.ok(extractPdfTableData().includes("thumbnails[thumbnr] && thumbnails[thumbnr] !== 'no'"));
});

test('PDF text normalization preserves multilingual strings and handles empty values', () => {
  const helper = extractPdfTextHelper();
  const normalize = (value) => vm.runInNewContext(
    helper + '\ngetPdfText(' + (typeof value === 'undefined' ? 'undefined' : JSON.stringify(value)) + ')'
  );

  assert.equal(normalize(null), '');
  assert.equal(normalize(undefined), '');
  assert.equal(normalize(0), '0');
  assert.equal(normalize('Коммерческое предложение'), 'Коммерческое предложение');
  assert.equal(normalize('عرض السعر'), 'عرض السعر');
  assert.equal(normalize('見積書'), '見積書');
  assert.equal(normalize({en: 'Offer', ru: 'Предложение'}), '');
});

test('PDF table converts missing row text values to empty strings', () => {
  const body = runPdfTableData({
    rows: [createOfferRow(null, null, undefined, '')],
    total: null,
    thumbnails: [],
    imagesSetting: 1
  });

  assert.deepEqual(body[0], [
    {text: '', margin: [7, 7, 7, 7]},
    {text: '', margin: [7, 7, 7, 7]},
    {text: '', margin: [7, 7, 7, 7]},
    {text: '', margin: [7, 7, 7, 7]}
  ]);
  assert.equal(body[1][3].text, '');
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

  assert.ok(handler.includes("buttondownload.dataset ? buttondownload.dataset.customer : ''"));
  assert.equal(/\bjQuery\s*\(|\$\s*\(/.test(handler), false);
});


test('PDF download restores the button when PDF generation throws synchronously', () => {
  const downloadCall = source.indexOf('pdfMake.createPdf(docDefinition).download(');
  assert.notEqual(downloadCall, -1, 'PDF download call must exist');
  assert.ok(source.lastIndexOf('try {', downloadCall) !== -1, 'PDF download call must be protected');
  const start = source.indexOf('CodeMatrix B2B: PDF generation failed.', downloadCall);
  assert.notEqual(start, -1, 'PDF generation failure must be reported');
  const block = source.slice(start - 1600, start);
  assert.ok(block.includes('buttondownload.innerHTML ='));
});


test('PDF image conversion waits for lazy-loaded images and handles unavailable canvas contexts', () => {
  assert.ok(source.includes("document.body.addEventListener('click', function(event)"));
  assert.ok(source.includes('function getImageDataUrl(image)'));
  assert.ok(source.includes("image.addEventListener('load', finish)"));
  assert.ok(source.includes("image.addEventListener('error', finish)"));
  assert.ok(source.includes("const context = canvas.getContext('2d')"));
  assert.ok(source.includes('Promise.all(imagesToWaitFor.map(waitForImage))'));
  assert.ok(source.includes('const dataURL = getImageDataUrl(imgToExport)'));
  assert.ok(source.includes('const datau = getImageDataUrl(imgToExport)'));
});

function extractArabicHelper() {
  const start = source.indexOf('function reverseArabicText(content, isText = false)');
  assert.notEqual(start, -1, 'RTL text helper must exist');
  const end = source.indexOf('\n\n\t\t\tif (parseInt(b2bking_display_settings.offers_rtl)', start);
  assert.notEqual(end, -1, 'RTL helper boundary must exist');
  return source.slice(start, end);
}

test('RTL PDF processing reverses Arabic text nodes without changing image data or link URLs', () => {
  const helper = extractArabicHelper();
  const input = {
    text: 'عرض',
    link: 'https://example.test/عرض',
    image: 'data:image/png;base64,abc123',
    table: {body: [[{text: 'طلب'}]]}
  };
  const output = vm.runInNewContext(helper + '\nreverseArabicText(input)', {input});
  assert.equal(output.text, 'ضرع');
  assert.equal(output.link, input.link);
  assert.equal(output.image, input.image);
  assert.equal(output.table.body[0][0].text, 'بلط');
});


function extractPdfFontHelper() {
  const start = source.indexOf('function hasPdfFontFiles(fontFiles, virtualFiles)');
  assert.notEqual(start, -1, 'PDF font availability helper must exist');
  const end = source.indexOf('if(b2bking_display_settings.pdf_download_lang', start);
  assert.notEqual(end, -1, 'PDF font helper boundary must exist');
  return source.slice(start, end);
}

test('PDF language and custom fonts fall back safely when font files are absent from VFS', () => {
  const helper = extractPdfFontHelper();
  const result = vm.runInNewContext(
    helper + '\n[hasPdfFontFiles(["Noto.ttf"], {Roboto: "font"}), hasPdfFontFiles(["Roboto-Regular.ttf"], {"Roboto-Regular.ttf": "font"})]'
  );
  assert.deepEqual(Array.from(result), [false, true]);
  assert.ok(source.includes("hasPdfFontFiles(['Sarabun-Regular.ttf'"));
  assert.ok(source.includes("hasPdfFontFiles(['NotoSansJP-Regular.otf']"));
  assert.ok(source.includes("hasPdfFontFiles([customPdfFont], pdfMake.vfs)"));
});


test('Thai PDF fonts are loaded from a separate licensed VFS bundle', () => {
  const php = fs.readFileSync(path.resolve(__dirname, '../../public/class-b2bking-public.php'), 'utf8');
  assert.ok(php.includes("$pdf_download_language === 'thai'"));
  assert.ok(php.includes("'vfsfonts_thai'"));
  assert.ok(source.includes("hasPdfFontFiles(['Sarabun-Regular.ttf'"));
  assert.ok(source.includes("font: 'Sarabun'"));
});


test('Japanese PDF font is conditionally loaded from its separate VFS bundle', () => {
  const php = fs.readFileSync(path.resolve(__dirname, '../../public/class-b2bking-public.php'), 'utf8');
  assert.ok(php.includes("$pdf_download_language === 'japanese'"));
  assert.ok(php.includes("'vfsfonts_japanese'"));
  assert.ok(source.includes("hasPdfFontFiles(['NotoSansJP-Regular.otf']"));
  assert.ok(source.includes("font: 'NotoSansJP'"));
});
