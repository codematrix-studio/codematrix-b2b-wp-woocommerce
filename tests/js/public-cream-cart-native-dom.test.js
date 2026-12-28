'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../public/assets/js/public.js'),
  'utf8'
);

test('cream multi-add cart counters and states use native DOM', () => {
  const start = source.indexOf('const productQuantityIcon = productRow.querySelector');
  const end = source.indexOf('// deselect checkboxes', start);
  assert.notEqual(start, -1, 'Missing cream multi-add product update block');
  assert.notEqual(end, -1, 'Missing end of cream multi-add product update block');

  const block = source.slice(start, end);

  assert.match(block, /document\.querySelector\('\.b2bking_cream_cart_button_items_qty'\)/);
  assert.match(block, /creamCartQuantityElement\.textContent/);
  assert.match(block, /document\.querySelectorAll\('\.b2bking_cream_cart_button_price'\)/);
  assert.match(block, /priceElement\.innerHTML = subtotal/);
  assert.match(block, /document\.querySelectorAll\('\.b2bking_cream_cart_button_items_qty'\)/);
  assert.match(block, /quantityElement\.textContent = newcurrentqtycorner/);
  assert.match(block, /cartElement\.classList\.remove\('b2bking_orderform_cart_inactive'\)/);
  assert.match(block, /cartIconElement\.classList\.remove\('b2bking_orderform_carticon_inactive'\)/);
  assert.match(block, /checkoutElement\.classList\.remove\('b2bking_orderform_checkout_inactive'\)/);

  assert.doesNotMatch(block, /\$\(['"]\.b2bking_cream_cart_button/);
  assert.doesNotMatch(block, /\$\(['"]\.b2bking_orderform_(?:cart|carticon|checkout)/);

  const completionStart = source.indexOf('// deselect checkboxes');
  const completionEnd = source.indexOf('.catch(function(error)', completionStart);
  assert.notEqual(completionStart, -1, 'Missing multi-add completion UI');
  assert.notEqual(completionEnd, -1, 'Missing multi-add completion boundary');
  const completionBlock = source.slice(completionStart, completionEnd);
  assert.ok(completionBlock.includes("addSelectedScope.querySelectorAll('.b2bking_cream_select_checkbox')"));
  assert.ok(completionBlock.includes("addSelectedScope.querySelectorAll('.b2bking_cream_view_cart_price')"));
  assert.ok(completionBlock.includes('priceElement.innerHTML = subtotal'));
  assert.ok(!completionBlock.includes('$(addSelectedScope)'));

  assert.ok(block.includes('const buttonRow = buttonElement.parentElement'));
  assert.ok(block.includes("buttonRow.querySelector('.b2bking_bulkorder_form_container_content_line_qty')"));
  assert.ok(block.includes('buttonElement.innerHTML = b2bking_display_settings.add_more_indigo'));
  assert.ok(block.includes("buttonElement.classList.add('b2bking_add_more_button')"));
  assert.ok(block.includes('quantityInput.value = newqtyaddable'));
  assert.ok(block.includes("quantityInput.setAttribute('max', 0)"));
  assert.ok(!block.includes('$(thisbutton)'));
});

test('cream quantity input synchronizes its checkbox with native DOM', () => {
  const start = source.indexOf("if (!event.target.matches('.b2bking_bulkorder_form_container_content_line_qty_cream')) return;");
  const end = source.indexOf('activate_multiselect(bulkOrderScope);', start);
  assert.notEqual(start, -1, 'Missing cream quantity input handler');
  assert.notEqual(end, -1, 'Missing cream quantity handler boundary');

  const block = source.slice(start, end);
  assert.ok(block.includes('const quantityRow = quantityField.parentElement'));
  assert.ok(block.includes("quantityRow.querySelector('.b2bking_cream_select_checkbox')"));
  assert.ok(block.includes('selectCheckbox.checked = Number.isFinite(value) && value > 0'));
  assert.ok(block.includes("selectCheckbox.dispatchEvent(new Event('input', {bubbles:true}))"));
  assert.doesNotMatch(block, /jQuery\(|\$\(/);
});

test('bulk-order quantity parsing uses native DOM APIs', () => {
  const quantitySectionStart = source.indexOf('// on product or quantity change, calculate totals');
  const start = source.indexOf("document.body.addEventListener('input', function(event){", quantitySectionStart);
  const end = source.indexOf('if (parseInt(b2bking_display_settings.quotes_enabled) !== 1)', start);
  assert.notEqual(start, -1, 'Missing bulk-order quantity input handler');
  assert.notEqual(end, -1, 'Missing bulk-order quantity handler boundary');

  const block = source.slice(start, end);
  assert.ok(block.includes("quantityField.getAttribute('max')"));
  assert.ok(block.includes("quantityField.parentElement.querySelector('.b2bking_bulkorder_form_container_content_line_product')"));
  assert.ok(block.includes('Array.from(textinput.classList)'));
  assert.ok(block.includes('classList.forEach(function(item)'));
  assert.ok(block.includes('parseQuantity(quantityField.value, 0)'));
  assert.doesNotMatch(block, /\$\(quantityField\)|\$\(textinput\)|\$\.each/);
});

test('single Cream add refreshes cart icon counts from WooCommerce Store API', () => {
  const helperStart = source.indexOf('function refresh_cream_cart_icon_count(){');
  const helperEnd = source.indexOf("\n\t\t\tdocument.body.addEventListener('click'", helperStart);
  assert.notEqual(helperStart, -1, 'Missing WooCommerce cart refresh helper');
  assert.notEqual(helperEnd, -1, 'Missing WooCommerce cart refresh helper boundary');

  const helper = source.slice(helperStart, helperEnd);
  assert.ok(helper.includes('b2bking_display_settings.cart_api_url'));
  assert.ok(helper.includes('b2bking_display_settings.cart_api_nonce'));
  assert.ok(helper.includes("headers.Nonce = b2bking_display_settings.cart_api_nonce"));
  assert.ok(helper.includes('cart.items_count'));
  assert.ok(helper.includes('set_cream_cart_icon_count(cartCount)'));
  assert.ok(helper.includes('cartCount === 0'));

  const singleAddStart = source.indexOf('function orderformadd(datavar, thisbutton, qty, qtyaddable)');
  const singleAddEnd = source.indexOf('// cream order form go cart', singleAddStart);
  assert.notEqual(singleAddStart, -1, 'Missing single Cream add handler');
  assert.notEqual(singleAddEnd, -1, 'Missing single Cream add handler boundary');
  const singleAdd = source.slice(singleAddStart, singleAddEnd);
  assert.ok(singleAdd.includes('refresh_cream_cart_icon_count()'));
});
