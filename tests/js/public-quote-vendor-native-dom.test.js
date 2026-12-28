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

function extractQuoteVendorHelper() {
  const startMarker = 'function b2bking_get_quote_vendor_values(selector){';
  const endMarker = "\n\t\tdocument.body.addEventListener('click', function(event){";
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Native quote vendor helper must exist');
  const end = source.indexOf(endMarker, start);
  assert.notEqual(end, -1, 'Quote vendor helper boundary must exist');
  return source.slice(start, end);
}

function extractNoFileVendorSelection() {
  const noFilesMarker = '// no files';
  const markerIndex = source.indexOf(noFilesMarker);
  assert.notEqual(markerIndex, -1, 'No-file quote branch must exist');
  const start = source.indexOf('\n', markerIndex) + 1;
  const end = source.indexOf('quote_button_loader();', start);
  assert.notEqual(end, -1, 'No-file quote vendor block must end before button loading');
  return source.slice(start, end);
}

function runNoFileVendorSelection({ fields = {}, matches = {}, addons = {} } = {}) {
  const code = [
    '(function(){',
    'const datavar = {};',
    extractQuoteVendorHelper(),
    extractNoFileVendorSelection(),
    'return datavar;',
    '})()'
  ].join('\n');

  const context = {
    document: {
      querySelectorAll(selector) {
        return Object.prototype.hasOwnProperty.call(matches, selector)
          ? matches[selector]
          : [];
      },
      getElementById(id) {
        return Object.prototype.hasOwnProperty.call(fields, id)
          ? fields[id]
          : null;
      }
    }
  };

  if (addons.wcfm) context.b2bkingwcfm_display_settings = {};
  if (addons.marketking) context.marketking_display_settings = {};
  if (addons.dokan) context.b2bkingdokan_display_settings = {};

  return vm.runInNewContext(code, context);
}

test('quote vendor helper uses native DOM and retains unique text values in DOM order', () => {
  const helper = extractQuoteVendorHelper();
  assert.ok(helper.includes('document.querySelectorAll(selector)'));
  assert.ok(helper.includes('field.textContent'));
  assert.ok(helper.includes('values.includes(value)'));
  assert.equal(helper.includes('$('), false);
  assert.equal(helper.includes('jQuery('), false);
});

test('WCFM dashboard vendor remains the fallback and overrides the store-detail value when present', () => {
  const result = runNoFileVendorSelection({
    addons: { wcfm: true },
    matches: {
      '.variation dd.variation-Store, .wc-block-components-product-details__vendor .wc-block-components-product-details__value': [
        { textContent: 'Store detail' }
      ],
      '.wcfm_dashboard_item_title': [
        { textContent: 'Dashboard vendor' }
      ]
    }
  });

  assert.equal(result.vendor, 'Dashboard vendor');
});

test('MarketKing cart vendor is preferred over WCFM data, then Dokan keeps its original final precedence', () => {
  const result = runNoFileVendorSelection({
    addons: { wcfm: true, marketking: true, dokan: true },
    fields: {
      marketking_cart_vendor: { value: 'MarketKing cart vendor' }
    },
    matches: {
      '.variation dd.variation-Store, .wc-block-components-product-details__vendor .wc-block-components-product-details__value': [
        { textContent: 'WCFM store vendor' }
      ],
      '.wcfm_dashboard_item_title': [
        { textContent: 'WCFM dashboard vendor' }
      ],
      '.variation dd.variation-Vendor, .variation-Vendor .item-variation-value p': [
        { textContent: 'Dokan vendor' }
      ]
    }
  });

  assert.equal(result.vendor, 'Dokan vendor');
});

test('MarketKing falls back to variation vendor text when its cart vendor field is absent', () => {
  const result = runNoFileVendorSelection({
    addons: { marketking: true },
    matches: {
      '.variation dd.variation-Vendor, .variation-Vendor .item-variation-value p': [
        { textContent: 'Variation vendor' }
      ]
    }
  });

  assert.equal(result.vendor, 'Variation vendor');
});

test('WCFM dashboard fallback preserves the first unique raw text, including empty values as before', () => {
  const result = runNoFileVendorSelection({
    addons: { wcfm: true },
    matches: {
      '.wcfm_dashboard_item_title': [
        { textContent: '' },
        { textContent: '' },
        { textContent: 'Second value' }
      ]
    }
  });

  assert.equal(result.vendor, '');
});

test('no-file vendor selection uses no jQuery in the vendor branch', () => {
  const block = extractNoFileVendorSelection();
  assert.equal(block.includes('$('), false);
  assert.equal(block.includes('jQuery('), false);
  assert.ok(block.indexOf('b2bkingwcfm_display_settings') < block.indexOf('marketking_display_settings'));
  assert.ok(block.indexOf('marketking_display_settings') < block.indexOf('b2bkingdokan_display_settings'));
});


function extractAttachmentVendorSelection() {
  const startMarker = '// If MARKETKING addon exists, pass vendor.';
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Attachment quote vendor block must exist');
  const end = source.indexOf('fetch(b2bking_display_settings.ajaxurl, {', start);
  assert.notEqual(end, -1, 'Attachment quote vendor block boundary must exist');
  return source.slice(start, end);
}

function runAttachmentVendorSelection({ fields = {}, matches = {}, addons = {} } = {}) {
  const code = [
    '(function(){',
    'const datavar = {};',
    extractQuoteVendorHelper(),
    extractAttachmentVendorSelection(),
    'return datavar;',
    '})()'
  ].join('\n');

  const context = {
    document: {
      querySelectorAll(selector) {
        return Object.prototype.hasOwnProperty.call(matches, selector)
          ? matches[selector]
          : [];
      },
      getElementById(id) {
        return Object.prototype.hasOwnProperty.call(fields, id)
          ? fields[id]
          : null;
      }
    }
  };

  if (addons.wcfm) context.b2bkingwcfm_display_settings = {};
  if (addons.marketking) context.marketking_display_settings = {};
  if (addons.dokan) context.b2bkingdokan_display_settings = {};

  return vm.runInNewContext(code, context);
}

test('attachment vendor selection uses the shared native helper and contains no jQuery', () => {
  const block = extractAttachmentVendorSelection();
  assert.ok(block.includes("document.getElementById('marketking_cart_vendor')"));
  assert.ok(block.includes("b2bking_get_quote_vendor_values('.variation dd.variation-Vendor"));
  assert.ok(block.includes("b2bking_get_quote_vendor_values('.variation dd.variation-Store"));
  assert.ok(block.includes("b2bking_get_quote_vendor_values('.wcfm_dashboard_item_title'"));
  assert.equal(block.includes('$('), false);
  assert.equal(block.includes('jQuery('), false);
  assert.equal((block.match(/b2bking_get_quote_vendor_values\('\.variation dd\.variation-Vendor/g) || []).length, 2);
});

test('attachment vendor selection preserves MarketKing, Dokan, then WCFM precedence', () => {
  const result = runAttachmentVendorSelection({
    addons: { marketking: true, dokan: true, wcfm: true },
    fields: {
      marketking_cart_vendor: { value: 'MarketKing cart vendor' }
    },
    matches: {
      '.variation dd.variation-Vendor, .variation-Vendor .item-variation-value p': [
        { textContent: 'Dokan variation vendor' }
      ],
      '.variation dd.variation-Store, .wc-block-components-product-details__vendor .wc-block-components-product-details__value': [
        { textContent: 'WCFM store vendor' }
      ],
      '.wcfm_dashboard_item_title': [
        { textContent: 'WCFM dashboard vendor' }
      ]
    }
  });

  assert.equal(result.vendor, 'WCFM store vendor');
});

test('attachment vendor selection falls back to WCFM dashboard when the store details are absent', () => {
  const result = runAttachmentVendorSelection({
    addons: { wcfm: true },
    matches: {
      '.wcfm_dashboard_item_title': [
        { textContent: 'Dashboard vendor' }
      ]
    }
  });

  assert.equal(result.vendor, 'Dashboard vendor');
});

test('attachment MarketKing fallback reads variation vendor only when cart vendor is undefined', () => {
  const fallbackResult = runAttachmentVendorSelection({
    addons: { marketking: true },
    matches: {
      '.variation dd.variation-Vendor, .variation-Vendor .item-variation-value p': [
        { textContent: 'Variation vendor' }
      ]
    }
  });
  const emptyCartValueResult = runAttachmentVendorSelection({
    addons: { marketking: true },
    fields: {
      marketking_cart_vendor: { value: '' }
    },
    matches: {
      '.variation dd.variation-Vendor, .variation-Vendor .item-variation-value p': [
        { textContent: 'Variation vendor' }
      ]
    }
  });

  assert.equal(fallbackResult.vendor, 'Variation vendor');
  assert.equal(emptyCartValueResult.vendor, '');
});

test('quote attachment input reads the selected file through native DOM', () => {
  const quoteFilesStart = source.indexOf("if (selectedQuoteFileIds.length > 0){");
  const fileLookupStart = source.indexOf("const file = document.getElementById(id);", quoteFilesStart);
  const appendEnd = source.indexOf('fd.append("file", individual_file);', fileLookupStart);
  assert.notEqual(quoteFilesStart, -1);
  assert.notEqual(fileLookupStart, -1);
  assert.notEqual(appendEnd, -1);
  const fileBlock = source.slice(fileLookupStart, appendEnd);

  assert.ok(fileBlock.includes('const individual_file = file.files[0];'));
  assert.equal(fileBlock.includes('$('), false);
  assert.equal(fileBlock.includes('jQuery('), false);
});
