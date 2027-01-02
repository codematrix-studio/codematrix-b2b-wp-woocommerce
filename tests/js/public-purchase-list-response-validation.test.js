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

const deleteHandler = section(
  js,
  "const button = event.target instanceof Element ? event.target.closest('.b2bking_bulkorder_form_container_bottom_delete_button')",
  "// on click 'update' in purchase list"
);

const updateHandler = section(
  js,
  "const button = event.target instanceof Element ? event.target.closest('.b2bking_bulkorder_form_container_bottom_update_button')",
  "// if this is a purchase list"
);

test('purchase-list deletion requires the exact success response before redirecting', () => {
  assert.ok(deleteHandler.includes('return response.text()'));
  assert.ok(deleteHandler.includes("responseText.trim() !== 'success'"));
  assert.ok(
    deleteHandler.indexOf("responseText.trim() !== 'success'") <
    deleteHandler.indexOf('window.location = b2bking_display_settings.purchaselistsurl')
  );
});

test('purchase-list deletion routes application errors through button recovery', () => {
  assert.ok(deleteHandler.includes('.catch(function(error)'));
  assert.ok(deleteHandler.includes('buttonLoader.replaceWith(buttonIcon)'));
  assert.ok(deleteHandler.includes("delete button.dataset.requestPending"));
});

test('purchase-list update requires the expected list ID before reloading', () => {
  assert.ok(updateHandler.includes('return response.text()'));
  assert.ok(updateHandler.includes('String(parseInt(listId, 10))'));
  assert.ok(updateHandler.includes('responseText.trim() !== expectedListId'));
  assert.ok(
    updateHandler.indexOf('responseText.trim() !== expectedListId') <
    updateHandler.indexOf('window.location.reload()')
  );
});

test('purchase-list update routes application errors through button recovery', () => {
  assert.ok(updateHandler.includes('.catch(function(error)'));
  assert.ok(updateHandler.includes('buttonLoader.replaceWith(buttonIcon)'));
  assert.ok(updateHandler.includes("delete button.dataset.requestPending"));
});

test('purchase-list PHP endpoints return errors for invalid access and explicit success values', () => {
  const updateEndpoint = section(
    php,
    'function codematrix_b2b_purchase_list_update2763(){',
    '\n\tfunction codematrix_b2b_purchase_list_delete2826(){'
  );
  const deleteEndpoint = section(
    php,
    'function codematrix_b2b_purchase_list_delete2921(){',
    '\n\tfunction codematrix_b2b_save_cart_to_purchase_list2995(){'
  );

  for (const endpoint of [updateEndpoint, deleteEndpoint]) {
    assert.ok(endpoint.includes("wp_send_json_error( 'Invalid security token sent.' )"));
    assert.ok(endpoint.includes("wp_send_json_error( 'Not logged in.' )"));
    assert.ok(endpoint.includes("wp_send_json_error( 'Unauthorized.' )"));
  }

  assert.ok(updateEndpoint.includes('echo $list_id;'));
  assert.ok(deleteEndpoint.includes("echo 'success';"));
});
