'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../public/assets/js/public.js'),
  'utf8'
);

const handlerStart = source.indexOf('// On clicking "Request a Custom Quote" button');
assert.notEqual(handlerStart, -1, 'Custom quote opening handler must exist');
const handlerEnd = source.indexOf(
  "\n\t\tdocument.body.addEventListener('click', function(event){\n\t\t\tconst quoteButton",
  handlerStart
);
assert.notEqual(handlerEnd, -1, 'Custom quote submission handler boundary must exist');

const handler = source.slice(handlerStart, handlerEnd);

test('custom quote opening handler uses native DOM for vendor checks and presentation', () => {
  assert.match(handler, /document\.querySelectorAll\('\.variation dd\.variation-Vendor, \.variation-Vendor \.item-variation-value p'\)/);
  assert.match(handler, /document\.querySelectorAll\('\.variation dd\.variation-Store, \.wc-block-components-product-details__vendor \.wc-block-components-product-details__value'\)/);
  assert.match(handler, /document\.querySelectorAll\('\.wcfm_dashboard_item_title'\)/);
  assert.match(handler, /field\.textContent\.trim\(\)/);
  assert.match(handler, /if \(vendors\.length === 0\)/);
  assert.match(handler, /!vendors\.includes\(value\)/);
  assert.match(handler, /document\.getElementById\('marketking_number_vendors_cart'\)/);
  assert.match(handler, /marketKingVendorCountField \? marketKingVendorCountField\.value : undefined/);
  assert.match(handler, /element\.style\.display = 'block'/);
  assert.match(handler, /quoteRequestButton\.textContent = b2bking_display_settings\.send_quote_request/);
  assert.match(handler, /quoteRequestButton\.classList\.add\('b2bking_send_custom_quote_button'\)/);
  assert.match(handler, /quoteRequestButton\.classList\.remove\('b2bking_button_quote_shortcode'\)/);
  assert.match(handler, /parseInt\(vendorsNr\) > 1/);
  assert.match(handler, /return;/);
  assert.doesNotMatch(handler, /\$\s*\(|\bjQuery\s*\(/);
});
