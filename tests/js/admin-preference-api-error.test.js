'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const repositoryRoot = path.resolve(__dirname, '../..');
const adminSource = fs.readFileSync(
  path.join(repositoryRoot, 'admin/assets/js/adminglobal.js'),
  'utf8'
);
const phpSource = fs.readFileSync(
  path.join(repositoryRoot, 'includes/class-b2bking.php'),
  'utf8'
);

function section(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Expected section start: ' + startMarker);
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, 'Expected section end: ' + endMarker);
  return source.slice(start, end);
}

const pageSize = section(
  adminSource,
  "addNativeDelegatedHandler('click', '.b2bking_show_per_page_number'",
  '// Clear search button.'
);
const dashboard = section(
  adminSource,
  "addNativeDelegatedHandler('click', '#b2bking_refresh_data_container'",
  '// backend pricing save customer'
);

test('posts-per-page preference reports WordPress JSON errors and reloads only on success', () => {
  assert.match(pageSize, /if \(response === 'success'\)\s*\{\s*window\.location\.reload\(\);\s*\} else \{/);
  assert.match(pageSize, /showB2BKingAdminRequestError\([\s\S]*?'Posts-per-page preference save',[\s\S]*?\(response && response\.data\) \|\| b2bking\.error[\s\S]*?\)/);
  assert.match(pageSize, /\.fail\(function\(xhr, status, error\)/);
  assert.match(pageSize, /error \|\| status/);
});

test('dashboard refresh reports WordPress JSON errors and reloads only on success', () => {
  assert.match(dashboard, /if \(response === 'success'\)\s*\{\s*window\.location\.reload\(\);\s*\} else \{/);
  assert.match(dashboard, /showB2BKingAdminRequestError\([\s\S]*?'Dashboard data refresh',[\s\S]*?\(response && response\.data\) \|\| b2bking\.error[\s\S]*?\)/);
  assert.match(dashboard, /\.fail\(function\(xhr, status, error\)/);
  assert.match(dashboard, /error \|\| status/);
});

test('posts-per-page PHP handler returns JSON errors and preserves plain success responses', () => {
  const handler = section(
    phpSource,
    'public function codematrix_b2b_save_posts_per_page2224(){',
    'public function b2bkingsavefieldlabel(){'
  );

  assert.match(handler, /wp_send_json_error\(/);
  assert.match(handler, /echo 'success'/);
});

test('dashboard refresh PHP handler returns JSON errors and preserves plain success responses', () => {
  const handler = section(
    phpSource,
    'public function codematrix_b2b_refresh_dashboard_data2574(){',
    'public function b2bkingloginsubaccount(){'
  );

  assert.match(handler, /wp_send_json_error\(/);
  assert.match(handler, /echo 'success'/);
});

test('both preference actions remain separate and keep their own error contexts', () => {
  assert.match(pageSize, /action: 'b2bking_save_posts_per_page'/);
  assert.match(dashboard, /action: 'b2bking_refresh_dashboard_data'/);
  assert.match(pageSize, /Posts-per-page preference save/);
  assert.match(dashboard, /Dashboard data refresh/);
});
