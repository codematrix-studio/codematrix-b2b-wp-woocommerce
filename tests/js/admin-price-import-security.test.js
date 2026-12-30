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
  const start = php.indexOf('function codematrix_b2b_save_price_import(');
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
  assert.ok(handler.includes("fgetcsv( $comma_handle, 0, ',', '\"', '\\\\' )"));
  assert.ok(handler.includes("fgetcsv( $csv_handle, 0, $filedelimiter, '\"', '\\\\' )"));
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


test('price import preflights every row and product before applying price changes', () => {
  const handler = priceImportBody();
  const preflight = handler.indexOf('Validate the complete import before changing any product or group prices.');
  const firstProductWrite = handler.indexOf('$product->set_regular_price(');
  assert.notEqual(preflight, -1, 'Missing complete-import preflight');
  assert.ok(firstProductWrite > preflight, 'Product price writes must happen after preflight');
  assert.ok(handler.includes('a product or variation from the CSV could not be found. No prices were changed.'));
  assert.ok(handler.includes('wc_format_decimal( $raw_price )'));
});

test('price import rejects invalid and negative regular or sale prices before saving', () => {
  const handler = priceImportBody();
  assert.ok(handler.includes("'' === $normalized_price"));
  assert.ok(handler.includes('! is_numeric( $normalized_price )'));
  assert.ok(handler.includes('(float) $normalized_price < 0'));
  assert.ok(handler.includes('regular and sale prices must be valid non-negative numbers. No prices were changed.'));
});

test('price import validates and normalizes tiered quantity-price pairs before saving', () => {
  const handler = priceImportBody();
  assert.ok(handler.includes("$tier_columns = array( 3 )"));
  assert.ok(handler.includes("explode( ';', $raw_tiers )"));
  assert.ok(handler.includes("2 !== count( $tier_values )"));
  assert.ok(handler.includes("(float) $quantity <= 0"));
  assert.ok(handler.includes("(float) $tier_price < 0"));
  assert.ok(handler.includes("$csv[ $linekey ][ $tier_column ] = empty( $normalized_tiers ) ? '' : implode( ';', $normalized_tiers ) . ';'"));
});

test('price import reads logical CSV records and supports quoted multiline fields', () => {
  const handler = priceImportBody();
  assert.ok(handler.includes("$csv_handle = fopen( $upload_tmp_name, 'rb' )"));
  assert.ok(handler.includes("while ( false !== ( $csv_row = fgetcsv("));
  assert.ok(handler.includes("preserving quoted multiline field contents"));
  assert.ok(!handler.includes("$filearray = file( $upload_tmp_name"));
  assert.ok(!handler.includes("array_map(function($v){return str_getcsv"));
});

test('price import detects comma or semicolon delimiters from parsed header records', () => {
  const handler = priceImportBody();
  assert.ok(handler.includes("$cols_comma = is_array( $comma_header ) ? count( $comma_header ) : 0"));
  assert.ok(handler.includes("$cols_semicolon = is_array( $semicolon_header ) ? count( $semicolon_header ) : 0"));
  assert.ok(handler.includes("$filedelimiter = ( $cols_semicolon > $cols_comma ) ? ';' : ','"));
  assert.ok(handler.includes("fgetcsv( $csv_handle, 0, $filedelimiter"));
});
