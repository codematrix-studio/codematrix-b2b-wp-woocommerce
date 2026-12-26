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
  assert.match(block, /cartIcon\.classList\.remove\('b2bking_orderform_carticon_inactive'\)/);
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

test('cream single-add success updates use native DOM', () => {
  const start = source.indexOf('const thisbuttonElement = thisbutton && thisbutton[0] ? thisbutton[0] : thisbutton;');
  const end = source.indexOf("$( document.body ).trigger( 'b2bking_added_item_cart' );", start);
  assert.notEqual(start, -1, 'Missing single-add native button element');
  assert.notEqual(end, -1, 'Missing single-add completion boundary');

  const block = source.slice(start, end);

  assert.ok(block.includes("productRow.querySelector('.b2bking_cream_product_nr_icon')"));
  assert.ok(block.includes('productQuantityIcon.textContent = newqty'));
  assert.ok(block.includes("productQuantityIcon.classList.remove('b2bking_cream_product_nr_icon_hidden')"));
  assert.ok(block.includes("document.querySelectorAll('.b2bking_cream_cart_button_price')"));
  assert.ok(block.includes("document.querySelectorAll('.b2bking_cream_cart_button_items_qty')"));
  assert.ok(block.includes("cartElement.classList.remove('b2bking_orderform_cart_inactive')"));
  assert.ok(block.includes("cartIconElement.classList.remove('b2bking_orderform_carticon_inactive')"));
  assert.ok(block.includes("document.querySelectorAll('.b2bking_orderform_checkout')"));
  assert.ok(block.includes('thisbuttonElement.innerHTML = b2bking_display_settings.add_more_indigo'));
  assert.ok(block.includes("thisbuttonElement.classList.add('b2bking_add_more_button')"));
  assert.ok(block.includes('quantityInput.value = newqtyaddable'));
  assert.ok(block.includes("quantityInput.setAttribute('max', 0)"));
  assert.doesNotMatch(block, /\$\(thisbutton\)/);
  assert.doesNotMatch(block, /\$\(['"]\.b2bking_(?:cream_cart_button|orderform_)/);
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
