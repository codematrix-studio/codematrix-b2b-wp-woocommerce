'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../public/assets/js/public.js'),
  'utf8'
);

function section(startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Expected section start: ' + startMarker);
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, 'Expected section end: ' + endMarker);
  return source.slice(start, end);
}

const approval = section(
  "// click on approve / reject order",
  "document.addEventListener('click', function(event){\n\t\t\tif (!(event.target instanceof Element))"
);
const rejection = section(
  "action: 'b2bking_reject_order'",
  "/* Subaccounts END */"
);

test('order approval checks the plain success response before reload or payment redirect', () => {
  assert.ok(approval.includes('return response.text()'));
  assert.ok(approval.includes("response.trim() !== 'success'"));
  assert.ok(
    approval.indexOf("response.trim() !== 'success'") <
    approval.indexOf('window.location.reload()')
  );
  assert.ok(approval.includes("const orderNumberField = document.getElementById('b2bking_order_number');"));
  assert.ok(approval.includes('const orderid = orderNumberField ? orderNumberField.value : undefined;'));
  assert.ok(approval.includes("const payNowField = document.getElementById('b2bking_pay_now_url');"));
  assert.ok(approval.includes('window.location = payNowField ? payNowField.value : undefined;'));
  assert.equal(approval.includes('$('), false);
  assert.equal(approval.includes('jQuery('), false);
});

test('order approval retains button recovery for application-level errors', () => {
  assert.ok(approval.includes('.catch(function(error)'));
  assert.ok(approval.includes('approveOrderButton.disabled = approveOrderWasDisabled'));
});

test('order rejection checks the plain success response before reloading', () => {
  assert.ok(rejection.includes('return response.text()'));
  assert.ok(rejection.includes("response.trim() !== 'success'"));
  assert.ok(
    rejection.indexOf("response.trim() !== 'success'") <
    rejection.indexOf('window.location.reload()')
  );
});

test('order rejection retains button recovery for application-level errors', () => {
  assert.ok(rejection.includes('.catch(function(error)'));
  assert.ok(rejection.includes('rejectOrderButton.disabled = rejectOrderWasDisabled'));
});

test('PHP approval and rejection handlers return success only after processing', () => {
  const php = fs.readFileSync(
    path.resolve(__dirname, '../../includes/class-b2bking.php'),
    'utf8'
  );
  const approvalStart = php.indexOf('function codematrix_b2b_approve_order2789(){');
  const rejectionStart = php.indexOf('function codematrix_b2b_reject_order2875(){');
  assert.notEqual(approvalStart, -1);
  assert.notEqual(rejectionStart, -1);
  const approvalHandler = php.slice(approvalStart, rejectionStart);
  const rejectionHandler = php.slice(rejectionStart, php.indexOf('function b2bking_search_by_title_only', rejectionStart));
  for (const handler of [approvalHandler, rejectionHandler]) {
    assert.ok(handler.includes("wp_send_json_error("));
    assert.ok(handler.includes("echo 'success';"));
  }
});
