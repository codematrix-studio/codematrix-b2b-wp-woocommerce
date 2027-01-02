'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const js = fs.readFileSync(
  path.resolve(__dirname, '../../public/assets/js/public.js'),
  'utf8'
);
const php = fs.readFileSync(
  path.resolve(__dirname, '../../includes/class-b2bking.php'),
  'utf8'
);

function section(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Expected section start: ' + startMarker);
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, 'Expected section end: ' + endMarker);
  return source.slice(start, end);
}

const saveCartHandler = section(
  js,
  "const button = event.target.closest('.b2bking_add_cart_to_purchase_list_button')",
  "// Обновляет состояние добавления товара в список покупок"
);

const saveCartEndpoint = section(
  php,
  'function codematrix_b2b_save_cart_to_purchase_list951(){',
  '\n\tfunction codematrix_b2b_add_product_to_purchase_list1017(){'
);

test('saving the cart requires a positive numeric purchase-list ID before showing success', () => {
  assert.ok(saveCartHandler.includes('return response.text()'));
  assert.ok(saveCartHandler.includes("typeof responseText === 'string'"));
  assert.ok(saveCartHandler.includes('/^[1-9][0-9]*$/.test(savedListId)'));
  assert.ok(saveCartHandler.includes('Number.isSafeInteger(Number(savedListId))'));
  assert.ok(
    saveCartHandler.indexOf('Saving purchase list returned an unexpected response.') <
    saveCartHandler.indexOf("saveButton.textContent = b2bking_display_settings.list_saved")
  );
  assert.ok(
    saveCartHandler.indexOf('Saving purchase list returned an unexpected response.') <
    saveCartHandler.indexOf("trigger('b2bking_saved_purchase_list')")
  );
});

test('invalid save-cart responses restore the original button state', () => {
  assert.ok(saveCartHandler.includes('.catch(function(error)'));
  assert.ok(saveCartHandler.includes('button.disabled = saveButtonWasDisabled'));
});

test('save-cart endpoint rejects invalid nonce, guests, unavailable cart, empty cart and empty sanitized title', () => {
  assert.ok(saveCartEndpoint.includes("check_ajax_referer( 'b2bking_security_nonce', 'security' )"));
  assert.ok(saveCartEndpoint.includes("! is_user_logged_in()"));
  assert.ok(saveCartEndpoint.includes("! function_exists( 'WC' ) || ! WC() || ! WC()->cart"));
  assert.ok(saveCartEndpoint.includes("wp_send_json_error( 'Your cart is empty.', 400 )"));
  assert.ok(saveCartEndpoint.includes("wp_send_json_error( 'A purchase list name is required.', 400 )"));
  assert.ok(saveCartEndpoint.includes("is_scalar( $_POST['title'] )"));
});

test('save-cart endpoint confirms post insertion before storing metadata or returning an ID', () => {
  assert.ok(saveCartEndpoint.includes('wp_insert_post( $purchase_list, true )'));
  assert.ok(saveCartEndpoint.includes('is_wp_error( $purchase_list_id )'));
  assert.ok(saveCartEndpoint.includes('(int) $purchase_list_id <= 0'));
  assert.ok(
    saveCartEndpoint.indexOf('Unable to create the purchase list.') <
    saveCartEndpoint.indexOf("update_post_meta( $purchase_list_id, 'b2bking_purchase_list_details'")
  );
  assert.ok(saveCartEndpoint.includes('echo (string) $purchase_list_id;'));
  assert.ok(!saveCartEndpoint.includes("echo 'success';"));
});
