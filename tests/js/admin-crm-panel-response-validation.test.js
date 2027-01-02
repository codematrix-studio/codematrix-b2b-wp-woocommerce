'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../..');
const adminSource = fs.readFileSync(
  path.join(root, 'admin/assets/js/adminglobal.js'),
  'utf8'
);
const ajaxSource = fs.readFileSync(
  path.join(root, 'includes/class-b2bking.php'),
  'utf8'
);
const panelRendererSource = fs.readFileSync(
  path.join(root, 'admin/class-b2bking-admin.php'),
  'utf8'
);

function section(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Expected section start: ' + startMarker);
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, 'Expected section end: ' + endMarker);
  return source.slice(start, end);
}

const panelClickHandler = section(
  adminSource,
  "const crmIcon = target.closest('#b2bking_admin_customers_table .b2bking-crm-icon')",
  "const searchToggle = target.closest('#b2bking_dt_search_toggle')"
);
const panelAjaxHandler = section(
  ajaxSource,
  'function codematrix_b2b_crm_panel_ajax1125(){',
  '// CRM file download'
);
const saveNotesAjaxHandler = section(
  ajaxSource,
  'function codematrix_b2b_crm_save_notes_ajax1256(){',
  'function codematrix_b2b_admin_customers_ajax1312(){'
);
const panelRenderer = section(
  panelRendererSource,
  'static function codematrix_b2b_render_crm_panel(',
  '\n\tpublic static function codematrix_b2b_get_dashboard_data('
);

test('CRM panel callback ignores a response after its original popup has been replaced', () => {
  const popupGuard = panelClickHandler.indexOf('if (Swal.getPopup() !== crmPopup) return;');
  const responseCheck = panelClickHandler.indexOf("if (typeof response !== 'string' || response.trim() === '')");
  const htmlUpdate = panelClickHandler.indexOf('Swal.update({ html: response');
  assert.ok(popupGuard !== -1 && responseCheck !== -1 && htmlUpdate !== -1);
  assert.ok(popupGuard < responseCheck && popupGuard < htmlUpdate);
});

test('CRM panel rejects WordPress JSON errors before passing data to SweetAlert HTML', () => {
  const responseCheck = panelClickHandler.indexOf("if (typeof response !== 'string' || response.trim() === '')");
  const errorUpdate = panelClickHandler.indexOf('Swal.update({ text: responseMessage');
  const htmlUpdate = panelClickHandler.indexOf('Swal.update({ html: response');
  const loadedEvent = panelClickHandler.indexOf("$(document).trigger('b2bking_crm_panel_loaded')");
  assert.ok(responseCheck !== -1 && errorUpdate !== -1 && htmlUpdate !== -1 && loadedEvent !== -1);
  assert.ok(responseCheck < errorUpdate && errorUpdate < htmlUpdate && htmlUpdate < loadedEvent);
  assert.match(panelClickHandler, /typeof response\.data === 'string'/);
  assert.match(panelClickHandler, /b2bking\.ea_network_error \|\| b2bking\.error/);
  assert.match(panelClickHandler, /Swal\.hideLoading\(\)/);
  assert.match(panelClickHandler, /return;/);
});

test('empty and non-string CRM panel responses show text instead of being inserted as HTML', () => {
  assert.match(panelClickHandler, /typeof response !== 'string' \|\| response\.trim\(\) === ''/);
  assert.match(panelClickHandler, /Swal\.update\(\{ text: responseMessage/);
  assert.match(panelClickHandler, /The CRM panel returned an invalid response\./);
  assert.doesNotMatch(panelClickHandler, /Swal\.update\(\{ html: responseMessage/);
});

test('valid CRM panel HTML keeps the original update and loaded-event lifecycle', () => {
  const responseCheck = panelClickHandler.indexOf("if (typeof response !== 'string' || response.trim() === '')");
  const htmlUpdate = panelClickHandler.indexOf('Swal.update({ html: response');
  const hideLoading = panelClickHandler.indexOf('Swal.hideLoading()', htmlUpdate);
  const loadedEvent = panelClickHandler.indexOf("$(document).trigger('b2bking_crm_panel_loaded')", htmlUpdate);
  assert.ok(responseCheck !== -1 && htmlUpdate > responseCheck);
  assert.ok(hideLoading > htmlUpdate);
  assert.ok(loadedEvent > hideLoading);
});

test('CRM notes endpoint unslashes scalar input before sanitizing and saving it', () => {
  assert.match(saveNotesAjaxHandler, /\$notes_raw\s*=\s*isset\(\$_POST\['notes'\]\)\s*&&\s*is_scalar\(\$_POST\['notes'\]\)\s*\?\s*wp_unslash\(\(string\)\s*\$_POST\['notes'\]\)\s*:\s*''/);
  assert.match(saveNotesAjaxHandler, /sanitize_textarea_field\(\$notes_raw\)/);
});

test('CRM panel PHP endpoint defines JSON errors for nonce/capability failures and HTML for valid requests', () => {
  assert.match(panelAjaxHandler, /check_ajax_referer\('b2bking_security_nonce', 'security'\)/);
  assert.match(panelAjaxHandler, /wp_send_json_error\('Invalid security token\.'\)/);
  assert.match(panelAjaxHandler, /current_user_can\(apply_filters\('b2bking_backend_capability_needed', 'manage_woocommerce'\)\)/);
  assert.match(panelAjaxHandler, /wp_send_json_error\('Insufficient permissions\.'\)/);
  assert.match(panelAjaxHandler, /echo B2BKing_Admin::codematrix_b2b_render_crm_panel\(\$user_id, \$active_tab\)/);
});

test('CRM panel renderer returns an empty string when the requested user does not exist', () => {
  assert.match(panelRenderer, /\$user = get_userdata\(\$user_id\)/);
  assert.match(panelRenderer, /if \(!\$user\)\s*\{\s*return '';\s*\}/);
});
