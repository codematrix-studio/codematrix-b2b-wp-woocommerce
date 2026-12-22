'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const php = fs.readFileSync(
  path.resolve(__dirname, '../../admin/class-b2bking-admin.php'),
  'utf8'
);

function priceImportBody() {
  const start = php.indexOf('function b2bking_save_price_import(');
  const end = php.indexOf('\n\t// Register new post type: Custom Registration Role', start + 1);
  assert.notEqual(start, -1, 'Missing price import handler');
  assert.notEqual(end, -1, 'Missing price import handler end marker');
  return php.slice(start, end);
}

test('price import validates scalar nonce and WooCommerce management capability before processing', () => {
  const handler = priceImportBody();
  assert.ok(handler.includes("is_scalar( $_POST['security'] )"));
  assert.ok(handler.includes("wp_verify_nonce( $security_nonce, 'b2bking_price_security' )"));
  assert.ok(handler.includes("current_user_can( apply_filters('b2bking_backend_capability_needed', 'manage_woocommerce') )"));
});

test('price import accepts only a real uploaded CSV or TSV within WordPress upload limits', () => {
  const handler = priceImportBody();
  assert.ok(handler.includes("is_array( $_FILES['b2bking_price_import_file'] )"));
  assert.ok(handler.includes("is_scalar( $upload['name'] )"));
  assert.ok(handler.includes("is_scalar( $upload['tmp_name'] )"));
  assert.ok(handler.includes("UPLOAD_ERR_OK === $upload_error"));
  assert.ok(handler.includes("array( 'csv', 'tsv' )"));
  assert.ok(handler.includes("wp_check_filetype( $upload_name"));
  assert.ok(handler.includes("is_uploaded_file( $upload_tmp_name )"));
  assert.ok(handler.includes("wp_max_upload_size()"));
  assert.ok(handler.includes("is_array( $filearray ) || empty( $filearray )"));
});

test('price import resolves customer group IDs to published B2B group posts', () => {
  const handler = priceImportBody();
  assert.ok(handler.includes("ctype_digit( $group_id_input )"));
  assert.ok(handler.includes("get_post( absint( $group_id_input ) )"));
  assert.ok(handler.includes("'b2bking_group' !== $group_post->post_type"));
  assert.ok(handler.includes("'publish' !== $group_post->post_status"));
});

test('price import rejects malformed rows and only resolves actual WooCommerce products or variations', () => {
  const handler = priceImportBody();
  assert.ok(handler.includes("count( $lineelementsarray ) !== 4 + ( count( $groups_ids_array ) * 3 )"));
  assert.ok(handler.includes("is_scalar( $lineelementsarray[0] )"));
  assert.ok(handler.includes("ctype_digit( $productvariationid )"));
  assert.ok(handler.includes("wc_get_product( $tempID )"));
  assert.ok(handler.includes("array( 'product', 'product_variation' )"));
});
