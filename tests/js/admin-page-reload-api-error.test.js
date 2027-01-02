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

const reload = section(
  adminSource,
  'function ajax_page_reload(){',
  "addNativeDelegatedHandler('click', '.b2bking_logged_out_special_group_container_save_settings_button'"
);
const phpHandler = section(
  phpSource,
  'function codematrix_b2b_get_page_content1010(){',
  'function codematrix_b2b_disable_ajax_loading1063(){'
);

test('AJAX page reload rejects WordPress JSON errors before replacing page content', () => {
  const validationStart = reload.indexOf("if (typeof response !== 'string' || response.trim() === '')");
  const htmlUpdate = reload.indexOf('adminContent.replaceChildren(pageTemplate.content.cloneNode(true))');
  assert.ok(validationStart !== -1 && htmlUpdate !== -1 && validationStart < htmlUpdate);

  const errorBranch = section(
    reload,
    "if (typeof response !== 'string' || response.trim() === '')",
    '// response is the HTML content of the page'
  );
  assert.match(errorBranch, /document\.getElementById\('b2bking_admin_overlay'\)\?\.remove\(\)/);
  assert.match(errorBranch, /showB2BKingAdminRequestError\(/);
  assert.match(errorBranch, /'Admin page content reload'/);
  assert.match(errorBranch, /\(response && response\.data\) \|\| b2bking\.error/);
  assert.match(errorBranch, /return/);
  assert.doesNotMatch(errorBranch, /\.html\(response\)|initialize_elements\(/);
});

test('valid non-empty HTML is inserted only after response validation and then page scripts are reinitialized', () => {
  const guard = reload.indexOf("if (typeof response !== 'string' || response.trim() === '')");
  const update = reload.indexOf('adminContent.replaceChildren(pageTemplate.content.cloneNode(true))');
  const event = reload.indexOf("jQuery(document).trigger('b2bking_ajax_page_loaded')");
  const initialize = reload.indexOf('initialize_elements();');
  const initializePage = reload.indexOf('initialize_on_b2bking_page_load();');

  assert.ok(guard !== -1 && guard < update);
  assert.ok(update < event);
  assert.ok(event < initialize);
  assert.ok(initialize < initializePage);
});

test('unexpected object and empty responses are rejected by the response-type guard', () => {
  assert.match(
    reload,
    /typeof response !== 'string' \|\| response\.trim\(\) === ''/
  );
  assert.match(reload, /\(response && response\.data\) \|\| b2bking\.error/);
});

test('transport failures still remove the blocking overlay and report the page reload error', () => {
  assert.match(reload, /\.fail\(function\(xhr, status, error\)/);
  assert.match(
    reload,
    /\.fail\(function\(xhr, status, error\)\s*\{\s*document\.getElementById\('b2bking_admin_overlay'\)\?\.remove\(\)/
  );
  assert.match(
    reload,
    /showB2BKingAdminRequestError\('Admin page content reload', error \|\| status\)/
  );
});

test('PHP page-content handler returns JSON errors for nonce/capability failures and buffered HTML on success', () => {
  assert.match(phpHandler, /check_ajax_referer\( 'b2bking_security_nonce', 'security' \)/);
  assert.match(phpHandler, /wp_send_json_error\(/);
  assert.match(phpHandler, /current_user_can\(/);
  assert.match(phpHandler, /ob_start\(\)/);
  assert.match(phpHandler, /\$content = ob_get_clean\(\)/);
  assert.match(phpHandler, /echo \$content/);
  assert.doesNotMatch(phpHandler, /wp_send_json_success\(/);
});
