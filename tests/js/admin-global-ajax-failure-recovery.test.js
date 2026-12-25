'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../admin/assets/js/adminglobal.js'),
  'utf8'
);

const offerProductSelectorsSource = fs.readFileSync(
  path.resolve(__dirname, '../../admin/assets/js/offer-product-selectors.js'),
  'utf8'
);

function section(startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Expected section start: ' + startMarker);
  const end = source.indexOf(endMarker, start);
  assert.notEqual(end, -1, 'Expected section end: ' + endMarker);
  return source.slice(start, end);
}

function offerSelectorSection(startMarker, endMarker) {
  const start = offerProductSelectorsSource.indexOf(startMarker);
  assert.notEqual(start, -1, 'Expected Offer selector section start: ' + startMarker);
  const end = offerProductSelectorsSource.indexOf(endMarker, start);
  assert.notEqual(end, -1, 'Expected Offer selector section end: ' + endMarker);
  return offerProductSelectorsSource.slice(start, end);
}

test('Admin page navigation restores the previous page and ignores stale request failures', () => {
  const code = section('window.page_switch = function(', 'if (window.location.href.indexOf("b2bking")');
  assert.match(code, /\.fail\(function\(xhr, status, error\)/);
  assert.match(code, /pageSwitchRequestId !== b2bkingPageSwitchRequestId/);
  assert.match(code, /clearTimeout\(b2bkingPageSwitchLoadingTimer\)/);
  assert.match(code, /clearTimeout\(b2bkingPageSwitchCssTimer\)/);
  assert.match(code, /clearTimeout\(b2bkingPageSwitchRenderTimer\)/);
  assert.match(code, /#b2bking_admin_overlay, \.b2bkingpreloader/);
  assert.match(code, /showB2BKingAdminRequestError\('admin page navigation'/);
});

test('CRM panel request failure replaces the loading state only in the active CRM popup', () => {
  const code = section("const crmIcon = target.closest('#b2bking_admin_customers_table .b2bking-crm-icon')", "const searchToggle = target.closest('#b2bking_dt_search_toggle')");
  assert.match(code, /const crmPopup = Swal\.getPopup\(\)/);
  assert.match(code, /\.fail\(function\(xhr, status, error\)/);
  assert.match(code, /if \(Swal\.getPopup\(\) !== crmPopup\) return/);
  assert.match(code, /Swal\.hideLoading\(\)/);
  assert.match(code, /ea_network_error \|\| b2bking\.error/);
});

test('Group Rules Pro main script failure clears the loading flag and reports the failure', () => {
  const code = section('function initB2BKingGroupRulesPro(){', 'function initB2BKingGroupRuleProEditor(){');
  assert.match(code, /error: function\(xhr, status, error\)/);
  assert.match(code, /window\.b2bkingGroupRulesProScriptLoading = false/);
  assert.match(code, /showB2BKingAdminRequestError\('Group Rules Pro script loading'/);
});

test('Group Rule Pro editor script failure is reported while its editor remains active', () => {
  const code = section('function initB2BKingGroupRuleProEditor(){', 'function initB2BKingDynamicRulesPro(){');
  assert.match(code, /error: function\(xhr, status, error\)/);
  assert.match(code, /document\.getElementById\('b2bking_group_rule_pro_editor_main_container'\)/);
  assert.match(code, /showB2BKingAdminRequestError\('Group Rule Pro editor script loading'/);
});

test('Dynamic Rules Pro main script failure clears the loading flag and reports the failure', () => {
  const code = section('function initB2BKingDynamicRulesPro(){', 'function initB2BKingDynamicRuleProEditor(){');
  assert.match(code, /error: function\(xhr, status, error\)/);
  assert.match(code, /window\.b2bkingDynamicRulesProScriptLoading = false/);
  assert.match(code, /showB2BKingAdminRequestError\('Dynamic Rules Pro script loading'/);
});

test('Dynamic Rule Pro editor script failure is reported while its editor remains active', () => {
  const code = section('function initB2BKingDynamicRuleProEditor(){', 'function initB2BKingEarlyAccess(){');
  assert.match(code, /error: function\(xhr, status, error\)/);
  assert.match(code, /document\.getElementById\('b2bking_dynamic_rule_pro_editor_main_container'\)/);
  assert.match(code, /showB2BKingAdminRequestError\('Dynamic Rule Pro editor script loading'/);
});

test('Early Access script failure clears the loading flag and reports the failure', () => {
  const code = section('function initB2BKingEarlyAccess(){', 'function initB2BKingGroupRulesProLog(){');
  assert.match(code, /error: function\(xhr, status, error\)/);
  assert.match(code, /window\.b2bkingEarlyAccessScriptLoading = false/);
  assert.match(code, /\.b2bking-early-access-container/);
  assert.match(code, /showB2BKingAdminRequestError\('Early Access script loading'/);
});

test('Reports data request failure releases its request reference and respects page lifecycle', () => {
  const code = section('const reportsRequest = $.post(ajaxurl, datavar, function(response){', "addNativeDelegatedHandler('click', '#b2bking_export_report_button'");
  assert.match(code, /reportsRequest\.fail\(function\(xhr, status, error\)/);
  assert.match(code, /!isCurrentAdminPage\(requestGeneration, requestController\)/);
  assert.match(code, /b2bkingReportsDataRequest !== reportsRequest/);
  assert.match(code, /b2bkingReportsDataRequest = null/);
  assert.match(code, /showB2BKingAdminRequestError\('Reports data request'/);
});


test('admin request error helper exists and uses safe localized output with a WordPress notice fallback', () => {
  const code = section('function showB2BKingAdminRequestError(context, error) {', 'function isCurrentAdminPage(');
  assert.match(code, /b2bking\.ea_network_error/);
  assert.match(code, /window\.Swal\.fire\(/);
  assert.match(code, /notice\.textContent = message/);
  assert.doesNotMatch(code, /notice\.innerHTML|\.html\(/);
});

test('WordPress inline-edit and common admin script failures use the shared recovery helper', () => {
  const code = section('function initialize_on_b2bking_page_load(){', 'function dashboard_failsafe(){');
  assert.match(code, /inlineeditpostjsurl[^;]+\.fail\(function\(xhr, status, error\)/);
  assert.match(code, /commonjsurl[^;]+\.fail\(function\(xhr, status, error\)/);
  assert.match(code, /WordPress inline-edit script loading/);
  assert.match(code, /WordPress common admin script loading/);
});

test('cache clearing reports request failure instead of leaving the loading toast unresolved', () => {
  const code = section("addNativeDelegatedHandler('click', '#b2bking_clear_caches_button'", '// Quote fields');
  assert.match(code, /\.fail\(function\(xhr, status, error\)/);
  assert.match(code, /showB2BKingAdminRequestError\('Cache clearing'/);
});

test('B2C special-group settings save reports request failure', () => {
  const code = section("addNativeDelegatedHandler('click', '.b2bking_b2c_special_group_container_save_settings_button'", '// settings have changed');
  assert.match(code, /\.fail\(function\(xhr, status, error\)/);
  assert.match(code, /showB2BKingAdminRequestError\('B2C special-group settings save'/);
});

test('logged-out special-group settings save reports request failure', () => {
  const code = section("addNativeDelegatedHandler('click', '.b2bking_logged_out_special_group_container_save_settings_button'", '/* Conversations */');
  assert.match(code, /\.fail\(function\(xhr, status, error\)/);
  assert.match(code, /showB2BKingAdminRequestError\('Logged-out special-group settings save'/);
});

test('bulk user group and category assignments report request failures', () => {
  const users = section("addNativeDelegatedHandler('click', '#b2bking_set_users_in_group'", '// On clicking set category in bulk');
  const categories = section("addNativeDelegatedHandler('click', '#b2bking_set_category_in_bulk'", '// On clicking set accounts as subaccounts');
  assert.match(users, /\.fail\(function\(xhr, status, error\)/);
  assert.match(users, /showB2BKingAdminRequestError\('Bulk user group assignment'/);
  assert.match(categories, /\.fail\(function\(xhr, status, error\)/);
  assert.match(categories, /showB2BKingAdminRequestError\('Bulk category assignment'/);
});


test('registration approval, rejection and deactivation requests report failures', () => {
  const approve = section("addNativeDelegatedHandler('click', '.b2bking_user_registration_user_data_container_element_approval_button_approve'", "addNativeDelegatedHandler('click', '.b2bking_user_registration_user_data_container_element_approval_button_reject'");
  const reject = section("addNativeDelegatedHandler('click', '.b2bking_user_registration_user_data_container_element_approval_button_reject'", "addNativeDelegatedHandler('click', '.b2bking_user_registration_user_data_container_element_approval_button_deactivate'");
  const deactivate = section("addNativeDelegatedHandler('click', '.b2bking_user_registration_user_data_container_element_approval_button_deactivate'", '// Download registration files');
  assert.match(approve, /\.fail\(function\(xhr, status, error\)/);
  assert.match(approve, /Registration approval/);
  assert.match(reject, /\.fail\(function\(xhr, status, error\)/);
  assert.match(reject, /Registration rejection/);
  assert.match(deactivate, /\.fail\(function\(xhr, status, error\)/);
  assert.match(deactivate, /Registration deactivation/);
});

test('registration attachment download reports a failed protected download request', () => {
  const code = section('// Download registration files', 'updateAddToBilling();');
  assert.match(code, /\.fail\(function\(xhr, status, error\)/);
  assert.match(code, /Registration attachment download/);
});

test('bulk subaccount assignment and regular-account restoration report failures', () => {
  const assign = section("addNativeDelegatedHandler('click', '#b2bking_set_accounts_as_subaccounts'", "addNativeDelegatedHandler('click', '#b2bking_set_subaccounts_regular_button'");
  const restore = section("addNativeDelegatedHandler('click', '#b2bking_set_subaccounts_regular_button'", '// On clicking transfer subaccounts');
  assert.match(assign, /\.fail\(function\(xhr, status, error\)/);
  assert.match(assign, /Bulk subaccount assignment/);
  assert.match(restore, /\.fail\(function\(xhr, status, error\)/);
  assert.match(restore, /Bulk regular-account restoration/);
});

test('bulk variation price update reports request failure', () => {
  const code = section("addNativeDelegatedHandler('change', '.wc-metaboxes-wrapper #field_to_edit'", '// print user registration data');
  assert.match(code, /\.fail\(function\(xhr, status, error\)/);
  assert.match(code, /Bulk variation price update/);
});

test('required-field toggle restores checkbox and preview after request failure', () => {
  const code = section("addNativeDelegatedHandler('change', '.b2bking_switch_input_required'", '// on clicking Registration Form Shortcodes button');
  assert.match(code, /const previousRequired = !datavar\.enabled/);
  assert.match(code, /checkbox\.checked = previousRequired/);
  assert.match(code, /\.b2bking_preview \.required/);
  assert.match(code, /Required-field toggle/);
});


test('registration data update reports network failure and never logs submitted custom-field values', () => {
  const code = section("addNativeDelegatedHandler('click', '#b2bking_update_registration_data_button'", '// on clicking "add tier" in the product page');
  assert.match(code, /\.fail\(function\(xhr, status, error\)/);
  assert.match(code, /Registration data update/);
  assert.doesNotMatch(code, /console\.log\(datavar\)/);
});

test('registration-field status toggle restores the old checkbox and status after failure', () => {
  const code = section("addNativeDelegatedHandler('change', '.b2bking_switch_input'", "addNativeDelegatedHandler('change', '.b2bking_switch_input_required'");
  assert.match(code, /const previousEnabled = !datavar\.enabled/);
  assert.match(code, /checkbox\.checked = previousEnabled/);
  assert.match(code, /set_registration_fields_opacity\(\)/);
  assert.match(code, /Registration field status toggle/);
});

test('rule cache refresh failure is reported after registration-field status save', () => {
  const code = section("addNativeDelegatedHandler('change', '.b2bking_switch_input'", "addNativeDelegatedHandler('change', '.b2bking_switch_input_required'");
  assert.match(code, /action: 'b2bking_clear_rules_caches'[\s\S]*?\.fail\(function\(xhr, status, error\)/);
  assert.match(code, /Registration rules cache refresh/);
});

test('placeholder save failure reopens the editor and restores the preview placeholder', () => {
  const code = section('function save_placeholder_text(element){', '/* registration fields on click quick edit ROLE */');
  assert.match(code, /\.fail\(function\(xhr, status, error\)/);
  assert.match(code, /b2bking_field_preview input'\)\.placeholder = startingtext/);
  assert.match(code, /edittextinput\.value = editedtext/);
  assert.match(code, /Registration field placeholder save/);
});

test('role save failure restores the previous label and keeps the role selector available', () => {
  const code = section("addNativeDelegatedHandler('change', '.b2bking_edit_role_input'", '/* registration fields on click quick edit LABEL */');
  assert.match(code, /const previousRoleText/);
  assert.match(code, /const roleSelect = this/);
  assert.match(code, /roleText\.textContent = previousRoleText/);
  assert.match(code, /roleSelect\.style\.display = 'block'/);
  assert.match(code, /Registration field role save/);
});

test('label save failure restores the old preview and preserves the edited value for retry', () => {
  const code = section('function save_label_text(element){', 'function show_success_toast(text){');
  assert.match(code, /\.fail\(function\(xhr, status, error\)/);
  assert.match(code, /b2bking_label_text_preview'\)\.textContent = startingtext/);
  assert.match(code, /edittextinput\.value = editedtext/);
  assert.match(code, /Registration field label save/);
});

test('registration-field duplication reports request failures', () => {
  const code = section("addNativeDelegatedHandler('click', '.b2bking_duplicate_icon_hover_label'", 'function save_label_text(element){');
  assert.match(code, /\.fail\(function\(xhr, status, error\)/);
  assert.match(code, /Registration field duplication/);
});

test('posts-per-page preference save reports request failures', () => {
  const code = section("addNativeDelegatedHandler('click', '.b2bking_show_per_page_number'", '// Clear search button.');
  assert.match(code, /\.fail\(function\(xhr, status, error\)/);
  assert.match(code, /Posts-per-page preference save/);
});


test('AJAX admin page reload removes the blocking overlay and reports request failure', () => {
  const code = section('function ajax_page_reload(){', "addNativeDelegatedHandler('click', '.b2bking_logged_out_special_group_container_save_settings_button'");
  assert.match(code, /\.fail\(function\(xhr, status, error\)/);
  assert.match(code, /b2bking_admin_overlay/);
  assert.match(code, /remove\(\)/);
  assert.match(code, /Admin page content reload/);
});

test('offer email request with generated PDF reports a failed send', () => {
  const code = section("addNativeDelegatedHandler('click', '.b2bking_email_offer_button'", "addNativeDelegatedHandler('click', '.b2bking_make_offer'");
  assert.match(code, /datavar\.pdfdata = base64;[\s\S]*?\.fail\(function\(xhr, status, error\)/);
  assert.match(code, /Offer email with PDF/);
});

test('offer email request without PDF reports a failed send', () => {
  const code = section("addNativeDelegatedHandler('click', '.b2bking_email_offer_button'", "addNativeDelegatedHandler('click', '.b2bking_make_offer'");
  assert.match(code, /Send email without PDF[\s\S]*?\.fail\(function\(xhr, status, error\)/);
  assert.match(code, /Offer email without PDF/);
});

test('dashboard refresh reports request failure instead of silently keeping stale data', () => {
  const code = section("addNativeDelegatedHandler('click', '#b2bking_refresh_data_container'", "// backend pricing save customer");
  assert.match(code, /\.fail\(function\(xhr, status, error\)/);
  assert.match(code, /Dashboard data refresh/);
});

test('backend order customer changes report failure and do not log customer identifiers', () => {
  const code = section("const customerUserSelect = document.getElementById('customer_user');", '// on document load, also get and set the current customer');
  assert.match(code, /customerUserSelect\.addEventListener\('change'/);
  assert.match(code, /\.fail\(function\(xhr, status, error\)/);
  assert.match(code, /Order customer save/);
  assert.doesNotMatch(code, /console\.log\(['"]customer/);
});

test('backend order current-customer synchronization reports request failure', () => {
  const code = section('// on document load, also get and set the current customer', '// Initialize user selector with AJAX search');
  assert.match(code, /\.fail\(function\(xhr, status, error\)/);
  assert.match(code, /Initial order customer synchronization/);
});

test('switching to Brands after confirmation restores both prior checkbox states on failure', () => {
  const code = section("addNativeDelegatedHandler('change', '#search_tags, #search_brands'", '// Refresh search when checkboxes change');
  assert.match(code, /previousCurrentChecked/);
  assert.match(code, /previousOtherChecked/);
  assert.match(code, /use_brands:[\s\S]*?\.fail\(function\(xhr, status, error\)/);
  assert.match(code, /Brand setting save after confirmed switch/);
});

test('saving Brands/Tags setting without a conflicting option restores prior checkbox states on failure', () => {
  const code = section("addNativeDelegatedHandler('change', '#search_tags, #search_brands'", '// Refresh search when checkboxes change');
  assert.match(code, /previousCurrentChecked/);
  assert.match(code, /previousOtherChecked/);
  assert.match(code, /Brand setting save/);
  assert.ok((code.match(/\.fail\(function\(xhr, status, error\)/g)||[]).length >= 2);
});


test('shared Select2 transport delegates success and failure callbacks and returns the abortable jqXHR', () => {
  const code = section('function b2bkingAdminSelect2Transport(params, success, failure, context) {', 'function isCurrentAdminPage(');
  assert.match(code, /jQuery\.ajax\(params\)/);
  assert.match(code, /request\.done\(success\)/);
  assert.match(code, /request\.fail\(function\(xhr, status, error\)/);
  assert.match(code, /typeof failure === 'function'/);
  assert.match(code, /return request/);
});

test('Select2 transport ignores deliberate aborts instead of showing a false network error', () => {
  const code = section('function b2bkingAdminSelect2Transport(params, success, failure, context) {', 'function isCurrentAdminPage(');
  assert.match(code, /status !== 'abort'/);
  assert.match(code, /showB2BKingAdminRequestError\(context/);
});

test('category and transfer user dropdown search reports real transport errors', () => {
  const code = section('function initializeUserSearchDropdown(selectElement, placeholder) {', '// Initialize Select2 for all instances of b2bking_all_users_dropdown');
  assert.match(code, /b2bkingAdminSelect2Transport\(params, success, failure, 'Admin user search'\)/);
});

test('Dynamic Rules user selector reports failed remote user searches', () => {
  const code = section("$('#b2bking_user_selector').select2({", '// Update hidden input when selection changes');
  assert.match(code, /b2bkingAdminSelect2Transport\(params, success, failure, 'Dynamic Rules user selector search'\)/);
});

test('Dynamic Rules content selector reports failed product and taxonomy searches', () => {
  const code = section("$('#b2bking_content_selector').select2({", '// Update hidden input when selection changes');
  assert.match(code, /b2bkingAdminSelect2Transport\(params, success, failure, 'Dynamic Rules content selector search'\)/);
});

test('offer product selector reports failed remote product searches', () => {
  const code = offerSelectorSection('window.b2bkingInitializeOfferProductSelectors = function(helpers) {', '// Handle when options are selected from AJAX results');
  assert.match(code, /requestTransport\(params, success, failure, 'Offer product selector search'\)/);
});

test('shared Select2 transport passes the original failure callback through to Select2', () => {
  const code = section('function b2bkingAdminSelect2Transport(params, success, failure, context) {', 'function isCurrentAdminPage(');
  assert.match(code, /failure\(xhr, status, error\)/);
});

test('shared Select2 transport does not replace Select2 response processing or request parameters', () => {
  const code = section('function b2bkingAdminSelect2Transport(params, success, failure, context) {', 'function isCurrentAdminPage(');
  assert.match(code, /jQuery\.ajax\(params\)/);
  assert.match(code, /request\.done\(success\)/);
  assert.match(code, /return request/);
});


test('disable-AJAX recovery button reports a failed setting request', () => {
  const code = section("const disableAjaxButton = document.getElementById('b2bking_disable_ajax_loading');", 'const pageSwitchRequest = jQuery.post(');
  assert.match(code, /b2bking_disable_ajax_loading[\s\S]*?\.fail\(function\(xhr, status, error\)/);
  assert.match(code, /Disable AJAX loading setting/);
});

test('disable-AJAX recovery button restores its original label and enabled state after failure', () => {
  const code = section("const disableAjaxButton = document.getElementById('b2bking_disable_ajax_loading');", 'const pageSwitchRequest = jQuery.post(');
  assert.match(code, /originalButtonText/);
  assert.match(code, /disableAjaxButton\.textContent = originalButtonText/);
  assert.match(code, /disableAjaxButton\.disabled = false/);
});

test('disable-AJAX request locks the button during the pending request to prevent duplicate submissions', () => {
  const code = section("const disableAjaxButton = document.getElementById('b2bking_disable_ajax_loading');", 'const pageSwitchRequest = jQuery.post(');
  assert.match(code, /this\.textContent = 'Disabling\.\.\.'/);
  assert.match(code, /this\.disabled = true/);
});

test('offer product prepopulation reports a failed exact product lookup', () => {
  const code = offerSelectorSection('window.b2bkingInitializeOfferProductSelectors = function(helpers) {', '\n\t};');
  assert.match(code, /search: 'exact'\s*\+\s*productId[\s\S]*?\.fail\(function\(xhr, status, error\)/);
  assert.match(code, /showRequestError\('Offer product prepopulation'/);
});

test('offer product prepopulation keeps the stored value intact when its exact lookup fails', () => {
  const code = offerSelectorSection('window.b2bkingInitializeOfferProductSelectors = function(helpers) {', '\n\t};');
  assert.match(code, /const existingValue = \$textInput\.val\(\)/);
  assert.match(code, /showRequestError\('Offer product prepopulation'/);
  assert.match(code, /\$selector\[0\]\.isConnected/);
  assert.match(code, /\$textInput\.val\(\) === existingValue/);
});


test('admin sortable snapshots the original row order before a drag operation', () => {
  const code = section('function enable_sortable_type(type){', "if (typeof tippy === 'function') {");
  assert.match(code, /'start': function\(\)/);
  assert.match(code, /previousSortRowsByTbody\.set\(this, Array\.from\(this\.children\)/);
});

test('admin sortable clears the saved row snapshot after a successful order update', () => {
  const code = section('function enable_sortable_type(type){', "if (typeof tippy === 'function') {");
  assert.match(code, /success: function\(data\)\{[\s\S]*?previousSortRowsByTbody\.delete\(tbodyElement\)/);
});

test('admin sortable restores the original row order and reports a failed save', () => {
  const code = section('function enable_sortable_type(type){', "if (typeof tippy === 'function') {");
  assert.match(code, /error: function\(xhr, status, error\)/);
  assert.match(code, /previousRows\.forEach\(function\(row\)/);
  assert.match(code, /rowsFragment\.appendChild\(row\)/);
  assert.match(code, /tbodyElement\.appendChild\(rowsFragment\)/);
  assert.match(code, /Admin list ordering save/);
});


test('Dynamic Rules editor Brands/Tags switch snapshots both checkbox states before saving', () => {
  const code = section('// Handle mutual exclusivity between tags and brands', '// Refresh search when checkboxes change');
  assert.match(code, /const previousCurrentChecked = !currentCheckbox\.checked/);
  assert.match(code, /const previousOtherChecked = otherCheckbox \? otherCheckbox\.checked : false/);
});

test('Dynamic Rules editor Brands/Tags save failure restores both previous checkbox states', () => {
  const code = section('// Handle mutual exclusivity between tags and brands', '// Refresh search when checkboxes change');
  assert.match(code, /restoreBrandSettingCheckboxes\(\)/);
  assert.match(code, /currentCheckbox\.checked = previousCurrentChecked/);
  assert.match(code, /otherCheckbox\.checked = previousOtherChecked/);
  assert.equal((code.match(/\.fail\(function\(xhr, status, error\)/g)||[]).length, 2);
});

test('Dynamic Rules editor Brands/Tags save failures use the shared admin error notification', () => {
  const code = section('// Handle mutual exclusivity between tags and brands', '// Refresh search when checkboxes change');
  assert.match(code, /showB2BKingAdminRequestError\('Brand setting save after confirmed switch'/);
  assert.match(code, /showB2BKingAdminRequestError\('Brand setting save'/);
  assert.equal((code.match(/showB2BKingAdminRequestError\(/g)||[]).length, 2);
});

test('Dynamic Rules editor Brands/Tags failures ignore aborted requests and detached controls', () => {
  const code = section('// Handle mutual exclusivity between tags and brands', '// Refresh search when checkboxes change');
  assert.match(code, /status !== 'abort'/);
  assert.match(code, /currentCheckbox\.isConnected/);
});
