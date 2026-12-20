'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const repositoryRoot = path.resolve(__dirname, '../..');
const publicSource = fs.readFileSync(
  path.join(repositoryRoot, 'public/assets/js/public.js'),
  'utf8'
);

function extractBlock(startMarker, endMarker, description) {
  const start = publicSource.indexOf(startMarker);
  assert.notEqual(start, -1, `Missing ${description} start marker`);

  const end = publicSource.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, `Missing ${description} end marker`);

  return publicSource.slice(start, end);
}

function assertUsesCapturedTarget(block, targetName, description) {
  assert.match(
    block,
    new RegExp(`(?:const|let|var) ${targetName} = event\\.target;`),
    `${description} must capture event.target before using the element`
  );
  assert.doesNotMatch(
    block,
    /\$\(\s*this\s*\)|jQuery\(\s*this\s*\)/,
    `${description} must not rely on jQuery's delegated-handler this binding`
  );
}

test('bulk-order stock and quantity handler uses the actual changed input', () => {
  const block = extractBlock(
    "document.body.addEventListener('input', function(event){\n\t\t\tif (!event.target.matches('.b2bking_bulkorder_form_container_content_line_qty')) return;",
    "\n\t\t});\n\n\t\tfunction getIdsInForm(formElement)",
    'bulk-order quantity stock handler'
  );

  assertUsesCapturedTarget(block, 'quantityField', 'Bulk-order quantity stock handler');
  assert.match(
    block,
    /parseQuantity\(b2bking_display_settings\.cart_quantities_cartqty, 0\)/,
    'Cart-wide quantity must retain numeric normalization'
  );
  assert.match(block, /calculateBulkOrderTotals\(\)/);
});

test('Cream quantity multiselect handler uses the changed quantity input', () => {
  const block = extractBlock(
    "document.addEventListener('input', function(event){\n\t\t\t\tif (!event.target.matches('.b2bking_bulkorder_form_container_content_line_qty_cream')) return;",
    "\n\t\t\tdocument.addEventListener('input', function(event){\n\t\t\t\tif (!event.target.matches('.b2bking_cream_select_checkbox')) return;",
    'Cream quantity multiselect handler'
  );

  assertUsesCapturedTarget(block, 'quantityField', 'Cream quantity multiselect handler');
  assert.match(block, /\.b2bking_cream_select_checkbox/);
  assert.match(block, /activate_multiselect\(bulkOrderScope\)/);
});

test('Cream checkbox multiselect handler uses the changed checkbox', () => {
  const block = extractBlock(
    "document.addEventListener('input', function(event){\n\t\t\t\tif (!event.target.matches('.b2bking_cream_select_checkbox')) return;",
    "\n\t\t\tfunction get_cream_active_items_nr(bulkOrderScope)",
    'Cream checkbox multiselect handler'
  );

  assertUsesCapturedTarget(block, 'checkbox', 'Cream checkbox multiselect handler');
  assert.match(block, /currentline = \$\(checkbox\)/);
  assert.match(block, /activate_multiselect\(bulkOrderScope\)/);
});

test('WooCommerce Blocks payment handler reads the changed input and serializes session updates', () => {
  const block = extractBlock(
    'let b2bkingBlocksPaymentMethodUpdateGeneration = 0;',
    'function refreshmethods(){',
    'Checkout Blocks payment method queue'
  );

  assert.match(block, /document\.body\.addEventListener\('change'/);
  assert.match(block, /const paymentMethodInput = event\.target;/);
  assert.match(block, /paymentMethodInput\.matches\('input\[name="radio-control-wc-payment-method-options"\]'\)/);
  assert.match(block, /payment_method: update\.paymentMethod/);
  assert.match(block, /b2bkingBlocksPaymentMethodUpdateInFlight/);
  assert.match(block, /b2bkingBlocksPaymentMethodUpdatePending/);
  assert.match(block, /b2bking_send_pending_blocks_payment_method_update\(\)/);
  assert.match(block, /update\.generation === b2bkingBlocksPaymentMethodUpdateGeneration/);
  assert.match(block, /selectedInput\.isConnected/);
  assert.doesNotMatch(
    block,
    /\$\(\s*this\s*\)|jQuery\(\s*this\s*\)/,
    'Checkout Blocks payment handler must not use document.body as the selected input'
  );
});

test('checkout create-account toggle survives WooCommerce checkout fragment replacement', () => {
  const block = extractBlock(
    "if (parseInt(b2bking_display_settings.ischeckout) === 1 && parseInt(b2bking_display_settings.validate_vat_checkout) !== 1){",
    "\n\n\t\tfunction showHideCheckout(){",
    'checkout create-account toggle'
  );

  assert.match(
    block,
    /document\.body\.addEventListener\('change'/,
    'The create-account change listener must be delegated from the persistent checkout body'
  );
  assert.match(block, /event\.target\.matches\('#createaccount'\)/);
  assert.match(block, /showHideCheckout\(\)/);
  assert.doesNotMatch(
    block,
    /createAccountCheckbox\.addEventListener/,
    'The listener must not be bound directly to a replaceable checkout field'
  );
});

test('country-selector Select2 popup scroll handler survives fragment replacement', () => {
  const block = extractBlock(
    "/* Fix country-selector scroll issues in popups, including selectors created by checkout fragments. */",
    "/* Conversations START */",
    'country-selector Select2 popup scroll handler'
  );

  assert.match(block, /\$\('body'\)/);
  assert.match(block, /\.off\('select2:open\.b2bkingCountrySelectorScroll', '\.b2bking_country_field_selector select'\)/);
  assert.match(block, /\.on\('select2:open\.b2bkingCountrySelectorScroll', '\.b2bking_country_field_selector select'/);
  assert.match(block, /\$\(e\.target\)\.parents\(\)\.off\(evt\)/);
  assert.match(block, /\$\(window\)\.off\(evt\)/);
  assert.doesNotMatch(
    block,
    /\$\('\.b2bking_country_field_selector select'\)\.on\(/,
    'The Select2 handler must not be bound directly to replaceable country selects'
  );
});

test('shipping country VAT check survives WooCommerce checkout fragment replacement', () => {
  const block = extractBlock(
    "// Check if delivery country is different than shop country.",
    "function exempt_vat_delivery_country(){",
    'shipping country VAT check'
  );

  assert.match(block, /document\.body\.addEventListener\('change'/);
  assert.match(block, /event\.target\.matches\('#shipping_country'\)/);
  assert.match(block, /exempt_vat_delivery_country\(\)/);
  assert.doesNotMatch(
    block,
    /shippingCountryField\.addEventListener/,
    'The VAT listener must not be bound directly to a replaceable shipping-country field'
  );
});

test('purchase-list delete action survives DataTables row redraws', () => {
  const block = extractBlock(
    "// on click 'trash' in purchase list",
    "// on click 'update' in purchase list",
    'purchase-list delete handler'
  );

  assert.match(block, /document\.body\.addEventListener\('click'/);
  assert.match(block, /event\.target\.closest\('\.b2bking_bulkorder_form_container_bottom_delete_button'\)/);
  assert.match(block, /action: 'b2bking_purchase_list_delete'/);
  assert.doesNotMatch(block, /button\.addEventListener/);
});

test('purchase-list update action survives DataTables row redraws', () => {
  const block = extractBlock(
    "// on click 'update' in purchase list",
    "// if this is a purchase list",
    'purchase-list update handler'
  );

  assert.match(block, /document\.body\.addEventListener\('click'/);
  assert.match(block, /event\.target\.closest\('\.b2bking_bulkorder_form_container_bottom_update_button'\)/);
  assert.match(block, /action: 'b2bking_purchase_list_update'/);
  assert.doesNotMatch(block, /button\.addEventListener/);
});

test('classic bulk-order quantity constraints cover rows inserted after page load', () => {
  const block = extractBlock(
    "// Normalize classic bulk-order quantities, including rows inserted after initial render.",
    "// Увеличение изображения товара в bulk-order форме.",
    'classic bulk-order quantity enforcement'
  );

  assert.match(block, /document\.body\.addEventListener\('input'/);
  assert.match(block, /event\.target instanceof Element/);
  assert.match(block, /input\.matches\('\.b2bking_bulkorder_form_container_content_line_qty_classic'\)/);
  assert.match(block, /Math\.round\(\(value - min\) \/ step\) \* step \+ min/);
  assert.match(block, /Math\.max\(min, Math\.min\(value, max\)\)/);
  assert.doesNotMatch(block, /input\.addEventListener/);
});

test('WooCommerce Blocks cart buttons move below the cart using native DOM APIs', () => {
  const block = extractBlock(
    '// Blocks Cart - Move purchase-list buttons below the cart without jQuery.',
    '// Интеграции с темами:',
    'WooCommerce Blocks cart button placement'
  );

  assert.ok(block.includes("document.querySelectorAll('.wp-block-woocommerce-cart')"));
  assert.ok(block.includes('cartBlocks.length === 1'));
  assert.ok(block.includes("document.querySelectorAll('.b2bking_add_cart_to_purchase_list_button')"));
  assert.ok(block.includes("button.style.float = 'right'"));
  assert.ok(block.includes("button.style.marginBottom = '5px'"));
  assert.ok(block.includes('cartBlocks[0].after(...cartButtons)'));
  assert.equal(block.includes('$('), false);
  assert.equal(block.includes('jQuery('), false);
});
