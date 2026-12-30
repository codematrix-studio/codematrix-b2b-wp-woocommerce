'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../admin/assets/js/adminglobal.js'),
  'utf8'
);

const offerPdfSource = fs.readFileSync(
  path.resolve(__dirname, '../../admin/assets/js/offer-pdf.js'),
  'utf8'
);

const offerProductSelectorsSource = fs.readFileSync(
  path.resolve(__dirname, '../../admin/assets/js/offer-product-selectors.js'),
  'utf8'
);

const crmHubAdminSource = fs.readFileSync(
  path.resolve(__dirname, '../../admin/assets/js/crm-hub-admin.js'),
  'utf8'
);


const productFormTransportSource = fs.readFileSync(
  path.resolve(__dirname, '../../admin/assets/js/product-form-transport.js'),
  'utf8'
);
const productFormAdminSource = fs.readFileSync(
  path.resolve(__dirname, '../../admin/class-b2bking-admin.php'),
  'utf8'
);


test('CRM Hub admin script loads only on Customers and profile screens', () => {
  assert.ok(productFormAdminSource.includes("$is_b2bking_crm_hub_screen = ( $is_user_profile_screen || $is_b2bking_customers_screen );"));
  assert.ok(productFormAdminSource.includes("plugins_url( 'assets/js/crm-hub-admin.js', __FILE__ )"));
  assert.ok(productFormAdminSource.includes("array( 'jquery', 'b2bking-sweetalert2' )"));
  assert.ok(productFormAdminSource.includes("$global_admin_dependencies[] = 'b2bking_crm_hub_admin_script';"));
  assert.ok(productFormAdminSource.includes("'crmhubadminscripturl' => add_query_arg('ver', B2BKING_VERSION, plugins_url('assets/js/crm-hub-admin.js', __FILE__))"));
  assert.ok(source.includes('ensureB2BKingCrmHubScript()'));
  assert.ok(source.includes('.then(ensureB2BKingCrmHubScript).then(renderCustomersAjaxPage)'));
  assert.ok(source.includes('window.b2bkingInitializeCrmHubAdmin(showB2BKingAdminRequestError)'));
  assert.equal(source.includes('// CRM Hub interactions use delegated native events'), false);
});

test('CRM profile screens omit Select2 and tooltip libraries', () => {
  assert.ok(productFormAdminSource.includes("if ( !$is_user_profile_screen && $hook !== 'woocommerce_page_woocommerce_single_variations_options_options' ) {"));
  assert.ok(productFormAdminSource.includes("if ( ! $is_user_profile_screen ) {\n\t\t\t\twp_enqueue_script('b2bking-popper'"));
  assert.ok(productFormAdminSource.includes("self::codematrix_b2b_get_global_admin_script_dependencies( $hook, $is_b2bking_dashboard_or_reports_screen, !$do_not_load, $load_b2bking_color_picker, !$is_user_profile_screen, !$is_user_profile_screen );"));
  assert.ok(productFormAdminSource.includes("$load_select2 && $hook !== 'woocommerce_page_woocommerce_single_variations_options_options'"));
  assert.ok(productFormAdminSource.includes("$load_tooltips )"));
  assert.ok(productFormAdminSource.includes("$load_select2 = true, $load_tooltips = true"));
});

test('oversized product form transport is isolated and enqueued only on product editors', () => {
  assert.ok(productFormAdminSource.includes("( $hook === 'post.php' && 'product' === $post_type )"));
  assert.ok(productFormAdminSource.includes("( $hook === 'post-new.php' && 'product' === $type )"));
  assert.ok(productFormAdminSource.includes("'assets/js/product-form-transport.js'"));
  assert.ok(productFormAdminSource.includes("'max_input_vars' => max( 0, (int) ini_get( 'max_input_vars' ) )"));
  assert.ok(productFormAdminSource.includes("'enabled'        => apply_filters( 'b2bking_compact_oversized_product_requests', true ) ? 'yes' : 'no'"));
  assert.ok(!source.includes("const productForm = document.querySelector('form#post')"));
  assert.ok(productFormTransportSource.includes("productForm.addEventListener('formdata'"));
  assert.ok(productFormTransportSource.includes("formData.set('b2bking_product_form_transport', 'compact-v1')"));
  assert.ok(productFormTransportSource.includes("formData.set('b2bking_product_form_payload', payload)"));
  assert.ok(productFormTransportSource.includes("name !== 'b2bking_product_form_transport'"));
  assert.ok(productFormTransportSource.includes("name !== 'b2bking_product_form_payload'"));
});

const scheduleAdminPageTimeout = source
  .split('function scheduleAdminPageTimeout(callback, delay) {')[1]
  .split('function addNativeDelegatedHandler(type, selector, handler) {')[0];

const addNativeDelegatedHandler = source
  .split('function addNativeDelegatedHandler(type, selector, handler) {')[1]
  .split('function getB2BKingAdminLocalStorageItem(key) {')[0];

test('admin page timeout captures immutable generation and controller state', () => {
  for (const name of ['generation', 'controller', 'timerId']) {
    assert.ok(scheduleAdminPageTimeout.includes('const ' + name + ' ='));
    assert.ok(!scheduleAdminPageTimeout.includes('var ' + name + ' ='));
    assert.ok(!scheduleAdminPageTimeout.includes('let ' + name + ' ='));
  }

  assert.ok(scheduleAdminPageTimeout.includes('b2bkingAdminPageTimeouts.delete(timerId);'));
  assert.ok(scheduleAdminPageTimeout.includes('generation !== b2bkingAdminPageGeneration'));
  assert.ok(scheduleAdminPageTimeout.includes('controller !== b2bkingAdminEventsController'));
  assert.ok(scheduleAdminPageTimeout.includes('b2bkingAdminPageTimeouts.add(timerId);'));
  assert.ok(scheduleAdminPageTimeout.includes('return timerId;'));
});

test('native delegated handler uses immutable event target references', () => {
  for (const name of ['target', 'matchedElement']) {
    assert.ok(addNativeDelegatedHandler.includes('const ' + name + ' ='));
    assert.ok(!addNativeDelegatedHandler.includes('var ' + name + ' ='));
    assert.ok(!addNativeDelegatedHandler.includes('let ' + name + ' ='));
  }

  assert.ok(addNativeDelegatedHandler.includes('handler.call(matchedElement, event);'));
  assert.ok(addNativeDelegatedHandler.includes('{ signal: b2bkingAdminEventsController.signal }'));
});


const showAdminRequestError = source
  .split('function showB2BKingAdminRequestError(context, error) {')[1]
  .split('function b2bkingAdminSelect2Transport(params, success, failure, context) {')[0];

const select2Transport = source
  .split('function b2bkingAdminSelect2Transport(params, success, failure, context) {')[1]
  .split('function isCurrentAdminPage(generation, controller) {')[0];

test('admin request error fallback uses immutable message and notice references', () => {
  for (const name of ['title', 'message', 'notice', 'target']) {
    assert.ok(showAdminRequestError.includes('const ' + name + ' ='));
    assert.ok(!showAdminRequestError.includes('var ' + name + ' ='));
    assert.ok(!showAdminRequestError.includes('let ' + name + ' ='));
  }

  assert.ok(showAdminRequestError.includes('notice.textContent = message;'));
  assert.ok(showAdminRequestError.includes('target.insertBefore(notice, target.firstChild);'));
});

test('Select2 transport keeps the request reference immutable', () => {
  assert.ok(select2Transport.includes('const request = jQuery.ajax(params);'));
  assert.ok(!select2Transport.includes('var request = jQuery.ajax(params);'));
  assert.ok(!select2Transport.includes('let request = jQuery.ajax(params);'));
  assert.ok(select2Transport.includes('request.done(success);'));
  assert.ok(select2Transport.includes('return request;'));
});


const pageSwitchHandler = source
  .split('window.page_switch = function(switchto, userid = 0, ruleid = 0){')[1]
  .split('function initialize_elements')[0];

test('admin page navigation keeps immutable request and DOM snapshots', () => {
  for (const name of ['pageSwitchRequestId', 'datavar', 'errorHtml', 'disableAjaxButton', 'originalButtonText']) {
    assert.ok(pageSwitchHandler.includes('const ' + name + ' ='));
    assert.ok(!pageSwitchHandler.includes('var ' + name + ' ='));
    assert.ok(!pageSwitchHandler.includes('let ' + name + ' ='));
  }

  assert.ok(pageSwitchHandler.includes('pageSwitchRequestId !== b2bkingPageSwitchRequestId'));
  assert.ok(pageSwitchHandler.includes('jQuery.post(ajaxurl, datavar, function(response)'));
  assert.ok(pageSwitchHandler.includes('adminOverlay.innerHTML = errorHtml;'));
  assert.ok(pageSwitchHandler.includes('disableAjaxButton.textContent = originalButtonText;'));
  assert.ok(pageSwitchHandler.includes('disableAjaxButton.disabled = false;'));
});


const customerTableClickHandler = source
  .split('// Customer-table interactions use native delegation because DataTables redraws its rows.')[1]
  .split('// Customer-table controls use native listeners that survive DataTables redraws.')[0];

test('customer table click handler captures immutable DOM and CRM references', () => {
  for (const name of ['target', 'approvalBadge', 'approvalLink', 'crmIcon', 'tab']) {
    assert.ok(customerTableClickHandler.includes('const ' + name + ' ='));
    assert.ok(!customerTableClickHandler.includes('var ' + name + ' ='));
    assert.ok(!customerTableClickHandler.includes('let ' + name + ' ='));
  }

  assert.ok(customerTableClickHandler.includes("target.closest('#b2bking_admin_customers_table .approval_badge.pending')"));
  assert.ok(customerTableClickHandler.includes("approvalBadge.querySelector('a')"));
  assert.ok(customerTableClickHandler.includes("target.closest('#b2bking_admin_customers_table .b2bking-crm-icon')"));
  assert.ok(customerTableClickHandler.includes("crmIcon.dataset.tab || 'overview'"));
});


const customerTableExportHandler = source
  .split('// Export and column-visibility dropdown interactions use one native document listener.')[1]
  .split("// Column visibility — custom dropdown using DataTables column API.")[0];

test('customer table export handler captures immutable click and menu references', () => {
  for (const name of ['target', 'exportToggle', 'exportMenu']) {
    assert.ok(customerTableExportHandler.includes('const ' + name + ' ='));
    assert.ok(!customerTableExportHandler.includes('var ' + name + ' ='));
    assert.ok(!customerTableExportHandler.includes('let ' + name + ' ='));
  }

  assert.equal((customerTableExportHandler.match(/const exportMenu = document\.getElementById\('b2bking_dt_export_menu'\);/g) || []).length, 3);
  assert.ok(customerTableExportHandler.includes("target.closest('#b2bking_dt_export_toggle')"));
  assert.ok(customerTableExportHandler.includes("customersTable.button('.buttons-' + exportItem.dataset.export).trigger();"));
});


const customerTableColvisHelper = source
  .split("// Column visibility — custom dropdown using DataTables column API.")[1]
  .split('// Dashboard / Reports may also be injected through the B2BKing AJAX page switch.')[0];

test('customer table column-visibility helper uses immutable menu and column snapshots', () => {
  for (const name of ['menu', 'col', 'title', 'item']) {
    assert.ok(customerTableColvisHelper.includes('const ' + name + ' ='));
    assert.ok(!customerTableColvisHelper.includes('var ' + name + ' ='));
    assert.ok(!customerTableColvisHelper.includes('let ' + name + ' ='));
  }

  assert.ok(customerTableColvisHelper.includes("customersTable.columns().every(function()"));
  assert.ok(customerTableColvisHelper.includes("col.visible(!col.visible())"));
  assert.ok(customerTableColvisHelper.includes('menu.append(item)'));
  assert.ok(customerTableColvisHelper.includes('menu.replaceChildren()'));
});


const crmHubInteractionBlock = crmHubAdminSource
  .split('window.b2bkingInitializeCrmHubAdmin = function(showRequestError) {')[1]
  .split('\n\t};')[0];

test('CRM Hub module exports a guarded initializer with explicit shared error handling', () => {
  assert.ok(crmHubAdminSource.includes('window.b2bkingInitializeCrmHubAdmin = function(showRequestError)'));
  assert.ok(crmHubAdminSource.includes("if (typeof showRequestError !== 'function')"));
  assert.ok(crmHubAdminSource.includes('const b2bking = window.b2bking || {};'));
  assert.ok(crmHubAdminSource.includes('const Swal = window.Swal;'));
  assert.ok(crmHubAdminSource.includes('const wp = window.wp || {};'));
  assert.ok(crmHubAdminSource.includes("if (!document.documentElement.dataset.b2bkingCrmHandlersBound)"));
});

test('CRM Hub helpers and delegated events capture immutable local references', () => {
  for (const name of ['crmPost', 'body', 'crmTriggerDownload', 'link', 'eventTarget']) {
    assert.ok(crmHubInteractionBlock.includes('const ' + name + ' ='));
    assert.ok(!crmHubInteractionBlock.includes('var ' + name + ' ='));
    assert.ok(!crmHubInteractionBlock.includes('let ' + name + ' ='));
  }

  assert.ok(crmHubInteractionBlock.includes('return fetch(ajaxurl,'));
  assert.ok(crmHubInteractionBlock.includes('body: body.toString()'));
  assert.ok(crmHubInteractionBlock.includes('link.click()'));
  assert.ok(crmHubInteractionBlock.includes('eventTarget.closest('));
});


test('CRM Hub tab and notes actions capture immutable event and panel state', () => {
  for (const name of ['target', 'panel', 'tab', 'notesWrap', 'notesField']) {
    assert.ok(crmHubInteractionBlock.includes('const ' + name + ' ='));
    assert.ok(!crmHubInteractionBlock.includes('var ' + name + ' ='));
    assert.ok(!crmHubInteractionBlock.includes('let ' + name + ' ='));
  }

  assert.ok(crmHubInteractionBlock.includes("target.matches('.b2bking-crm-tab-btn')"));
  assert.ok(crmHubInteractionBlock.includes("panel.querySelectorAll('.b2bking-crm-tab-btn')"));
  assert.ok(crmHubInteractionBlock.includes("target.matches('.b2bking-crm-save-notes')"));
  assert.ok(crmHubInteractionBlock.includes("notes: notesField ? notesField.value : ''"));
});


test('CRM Hub notes and registration-download requests keep immutable response snapshots', () => {
  for (const name of ['status', 'notesResponse', 'notesResult', 'registrationAttachment', 'registrationResponse']) {
    assert.ok(crmHubInteractionBlock.includes('const ' + name + ' ='));
    assert.ok(!crmHubInteractionBlock.includes('var ' + name + ' ='));
    assert.ok(!crmHubInteractionBlock.includes('let ' + name + ' ='));
  }

  assert.ok(crmHubInteractionBlock.includes('const notesResult = await notesResponse.json();'));
  assert.ok(crmHubInteractionBlock.includes('if (!notesResponse.ok)'));
  assert.ok(crmHubInteractionBlock.includes('action: \'b2bkinghandledownloadrequest\''));
  assert.ok(crmHubInteractionBlock.includes('if (!registrationResponse.ok)'));
});


test('CRM Hub attachment actions keep immutable URL, response and row references', () => {
  for (const name of ['registrationUrl', 'downloadUrl', 'fileResponse', 'fileResult', 'fileRow']) {
    assert.ok(crmHubInteractionBlock.includes('const ' + name + ' ='));
    assert.ok(!crmHubInteractionBlock.includes('var ' + name + ' ='));
    assert.ok(!crmHubInteractionBlock.includes('let ' + name + ' ='));
  }

  assert.ok(crmHubInteractionBlock.includes('const registrationUrl = (await registrationResponse.text()).trim();'));
  assert.ok(crmHubInteractionBlock.includes('downloadUrl.searchParams.set(\'attachment\', registrationAttachment)'));
  assert.ok(crmHubInteractionBlock.includes('const fileResult = await fileResponse.json();'));
  assert.ok(crmHubInteractionBlock.includes('if (fileRow && fileRow.isConnected)'));
});


test('CRM Hub upload flow captures immutable media and upload-response references', () => {
  for (const name of ['userId', 'frame', 'attachment', 'uploadResponse', 'uploadResult']) {
    assert.ok(crmHubInteractionBlock.includes('const ' + name + ' ='));
    assert.ok(!crmHubInteractionBlock.includes('var ' + name + ' ='));
    assert.ok(!crmHubInteractionBlock.includes('let ' + name + ' ='));
  }

  assert.ok(crmHubInteractionBlock.includes('const frame = wp.media({'));
  assert.ok(crmHubInteractionBlock.includes("frame.on('select', async function()"));
  assert.ok(crmHubInteractionBlock.includes('const attachment = frame.state().get(\'selection\').first().toJSON();'));
  assert.ok(crmHubInteractionBlock.includes("action: 'b2bking_crm_upload_file'"));
  assert.ok(crmHubInteractionBlock.includes('if (!uploadResponse.ok || !uploadResult.success)'));
});


test('CRM Hub upload refresh keeps an immutable popup and panel response snapshot', () => {
  for (const name of ['crmPopup', 'panelResponse', 'panelHtml']) {
    assert.ok(crmHubInteractionBlock.includes('const ' + name + ' ='));
    assert.ok(!crmHubInteractionBlock.includes('var ' + name + ' ='));
    assert.ok(!crmHubInteractionBlock.includes('let ' + name + ' ='));
  }

  assert.ok(crmHubInteractionBlock.includes('const crmPopup = Swal.getPopup();'));
  assert.ok(crmHubInteractionBlock.includes("tab: 'files'"));
  assert.ok(crmHubInteractionBlock.includes('if (Swal.getPopup() !== crmPopup)'));
  assert.ok(crmHubInteractionBlock.includes('Swal.update({ html: panelHtml'));
});


test('CRM Hub file deletion uses immutable request and response references', () => {
  for (const name of ['removeResponse', 'removeResult']) {
    assert.ok(crmHubInteractionBlock.includes('const ' + name + ' ='));
    assert.ok(!crmHubInteractionBlock.includes('var ' + name + ' ='));
    assert.ok(!crmHubInteractionBlock.includes('let ' + name + ' ='));
  }

  assert.ok(crmHubInteractionBlock.includes("action: 'b2bking_crm_remove_file'"));
  assert.ok(crmHubInteractionBlock.includes('if (!removeResponse.ok || !removeResult.success)'));
  assert.ok(crmHubInteractionBlock.includes("showRequestError('CRM file deletion', error)"));
});


const rulesProNavigationHandler = source
  .split('// Rules Pro navigation is global to the plugin admin area, not limited to the customers table.')[1]
  .split('function initB2BKingGroupRulesPro(){')[0];

test('Rules Pro navigation uses scoped mutable page state and immutable event references', () => {
  for (const name of ['target', 'ruleAction', 'href']) {
    assert.ok(rulesProNavigationHandler.includes('const ' + name + ' ='));
    assert.ok(!rulesProNavigationHandler.includes('var ' + name + ' ='));
    assert.ok(!rulesProNavigationHandler.includes('let ' + name + ' ='));
  }
  for (const name of ['rulePage', 'ruleId']) {
    assert.ok(rulesProNavigationHandler.includes('let ' + name + ' ='));
    assert.ok(!rulesProNavigationHandler.includes('var ' + name + ' ='));
    assert.ok(!rulesProNavigationHandler.includes('const ' + name + ' ='));
  }

  assert.ok(rulesProNavigationHandler.includes('.b2bking_grulespro_rules_log_btn'));
  assert.ok(rulesProNavigationHandler.includes("rulePage = 'dynamic_rule_pro_editor';"));
  assert.ok(rulesProNavigationHandler.includes('page_switch(rulePage, 0, ruleId);'));
});


const groupRuleProEditorInitializer = source
  .split('function initB2BKingGroupRuleProEditor(){')[1]
  .split('function initB2BKingDynamicRulesPro(){')[0];

test('Group Rule Pro editor separates mutable rule ID from immutable DOM and URL snapshots', () => {
  assert.ok(groupRuleProEditorInitializer.includes('let ruleId = 0;'));
  assert.ok(!groupRuleProEditorInitializer.includes('var ruleId = 0;'));
  assert.ok(!groupRuleProEditorInitializer.includes('const ruleId = 0;'));

  for (const name of ['urlParams', 'existingRuleIdInput', 'css', 'existingScript']) {
    assert.ok(groupRuleProEditorInitializer.includes('const ' + name + ' ='));
    assert.ok(!groupRuleProEditorInitializer.includes('var ' + name + ' ='));
    assert.ok(!groupRuleProEditorInitializer.includes('let ' + name + ' ='));
  }

  assert.ok(groupRuleProEditorInitializer.includes("ruleId = parseInt(urlParams.get('rule_id'), 10) || 0;"));
  assert.ok(groupRuleProEditorInitializer.includes("existingRuleIdInput.value = ruleId;"));
  assert.ok(groupRuleProEditorInitializer.includes("existingScript.remove();"));
  assert.ok(groupRuleProEditorInitializer.includes("showB2BKingAdminRequestError('Group Rule Pro editor script loading'"));
});


const dynamicRuleProEditorInitializer = source
  .split('function initB2BKingDynamicRuleProEditor(){')[1]
  .split('function initB2BKingEarlyAccess(){')[0];

test('Dynamic Rule Pro editor separates mutable rule ID from immutable DOM and URL snapshots', () => {
  assert.ok(dynamicRuleProEditorInitializer.includes('let ruleId = 0;'));
  assert.ok(!dynamicRuleProEditorInitializer.includes('var ruleId = 0;'));
  assert.ok(!dynamicRuleProEditorInitializer.includes('const ruleId = 0;'));

  for (const name of ['urlParams', 'existingRuleIdInput', 'css', 'existingScript']) {
    assert.ok(dynamicRuleProEditorInitializer.includes('const ' + name + ' ='));
    assert.ok(!dynamicRuleProEditorInitializer.includes('var ' + name + ' ='));
    assert.ok(!dynamicRuleProEditorInitializer.includes('let ' + name + ' ='));
  }

  assert.ok(dynamicRuleProEditorInitializer.includes("ruleId = parseInt(urlParams.get('rule_id'), 10) || 0;"));
  assert.ok(dynamicRuleProEditorInitializer.includes("existingRuleIdInput.value = ruleId;"));
  assert.ok(dynamicRuleProEditorInitializer.includes("existingScript.remove();"));
  assert.ok(dynamicRuleProEditorInitializer.includes("showB2BKingAdminRequestError('Dynamic Rule Pro editor script loading'"));
});


const groupRulesProInitializer = source
  .split('function initB2BKingGroupRulesPro(){')[1]
  .split('function initB2BKingGroupRuleProEditor(){')[0];
const dynamicRulesProInitializer = source
  .split('function initB2BKingDynamicRulesPro(){')[1]
  .split('function initB2BKingDynamicRuleProEditor(){')[0];
const earlyAccessInitializer = source
  .split('function initB2BKingEarlyAccess(){')[1]
  .split('function initB2BKingGroupRulesProLog(){')[0];

test('Group Rules Pro, Dynamic Rules Pro and Early Access use immutable CSS link references', () => {
  const modules = [
    { code: groupRulesProInitializer, href: 'group-rules-pro.css' },
    { code: dynamicRulesProInitializer, href: 'dynamic-rules-pro.css' },
    { code: earlyAccessInitializer, href: 'access.css' }
  ];

  for (const module of modules) {
    assert.ok(module.code.includes("const css = document.createElement('link');"));
    assert.ok(!module.code.includes("var css = document.createElement('link');"));
    assert.ok(!module.code.includes("let css = document.createElement('link');"));
    assert.ok(module.code.includes("css.rel = 'stylesheet';"));
    assert.ok(module.code.includes("css.href = b2bking.plugin_url"));
    assert.ok(module.code.includes("document.head.appendChild(css);"));
    assert.ok(module.code.includes(module.href));
  }
});


const groupRulesProLogInitializer = source
  .split('function initB2BKingGroupRulesProLog(){')[1]
  .split('//  Rules Pro Functions END')[0];

test('Group Rules Pro log loader keeps its stylesheet reference immutable', () => {
  assert.ok(groupRulesProLogInitializer.includes("const css = document.createElement('link');"));
  assert.ok(!groupRulesProLogInitializer.includes("var css = document.createElement('link');"));
  assert.ok(!groupRulesProLogInitializer.includes("let css = document.createElement('link');"));
  assert.ok(groupRulesProLogInitializer.includes("css.href = b2bking.plugin_url + '/modules/group-rules/admin/assets/css/group-rules-pro-log.css';"));
  assert.ok(groupRulesProLogInitializer.includes('document.head.appendChild(css);'));
});


const reportsRequestInitializer = source
  .split("function reports_set_chart(preload = 'yes'){")[1]
  .split("addNativeDelegatedHandler('click', '#b2bking_export_report_button'")[0];

test('reports loader captures immutable page, request and error-handler snapshots', () => {
  for (const name of ['requestGeneration', 'requestController', 'reportResponseError', 'datavar', 'reportsRequest']) {
    assert.ok(reportsRequestInitializer.includes('const ' + name + ' ='));
    assert.ok(!reportsRequestInitializer.includes('var ' + name + ' ='));
    assert.ok(!reportsRequestInitializer.includes('let ' + name + ' ='));
  }

  assert.ok(reportsRequestInitializer.includes('!isCurrentAdminPage(requestGeneration, requestController)'));
  assert.ok(reportsRequestInitializer.includes('const reportsRequest = $.post(ajaxurl, datavar, function(response){'));
  assert.ok(reportsRequestInitializer.includes('b2bkingReportsDataRequest = reportsRequest;'));
  assert.ok(reportsRequestInitializer.includes('reportsRequest.fail(function(xhr, status, error)'));
  assert.ok(reportsRequestInitializer.includes('latest_reports_data = data;'));
});


const reportExportInitializer = source
  .split('function create_download_report(format){')[1]
  .split("addNativeDelegatedHandler('click', '.b2bking_reports_link'")[0];

test('report export keeps the DataTables instance reference immutable through destruction', () => {
  assert.ok(reportExportInitializer.includes("const reportstable = jQuery('#b2bking_admin_reports_export_table').DataTable({"));
  assert.ok(!reportExportInitializer.includes("var reportstable ="));
  assert.ok(!reportExportInitializer.includes("let reportstable ="));
  assert.ok(reportExportInitializer.includes("reportstable.destroy();"));
  assert.ok(reportExportInitializer.includes("exportTable.style.display = 'none';"));
});


const reportsChartInitializer = source
  .split('function drawReportsSalesChart(')[1]
  .split('function drawDashboardSalesChart(')[0];

test('reports chart uses an immutable SVG definitions reference inside its created callback', () => {
  assert.ok(reportsChartInitializer.includes("const defs = ctx.svg.elem('defs');"));
  assert.ok(!reportsChartInitializer.includes("var defs = ctx.svg.elem('defs');"));
  assert.ok(!reportsChartInitializer.includes("let defs = ctx.svg.elem('defs');"));
  assert.ok(reportsChartInitializer.includes("chart.on('created', function(ctx)"));
  assert.ok(reportsChartInitializer.includes("defs.elem('linearGradient'"));
  assert.ok(reportsChartInitializer.includes("'stop-color': 'rgba(64, 196, 255, 1)'"));
});


const dashboardChartInitializer = source
  .split('function drawDashboardSalesChart(){')[1]
  .split('// Native delegated handler keeps plugin menu navigation available after admin AJAX updates.')[0];

test('dashboard chart uses immutable selector, date and SVG definitions references', () => {
  for (const declaration of [
    "const selectValue = parseInt(dashboardDaysSelect ? dashboardDaysSelect.value : '', 10);",
    "const date = new Date();",
    "const d = date.getDate();",
    "const defs = ctx.svg.elem('defs');"
  ]) {
    assert.ok(dashboardChartInitializer.includes(declaration));
  }

  for (const name of ['selectValue', 'date', 'd', 'defs', 'chart']) {
    assert.ok(!dashboardChartInitializer.includes('var ' + name + ' ='));
  }

  for (const declaration of [
    'const last = new Date();',
    'const month = last.getMonth();',
    'const year = last.getFullYear();',
    'const lastMonthDays = new Date(year, month, 0).getDate();',
    'const now = new Date();',
    'const pastDate = new Date(now.setDate(now.getDate() - i));',
    'const day = pastDate.getDate();'
  ]) {
    assert.ok(dashboardChartInitializer.includes(declaration));
  }
  assert.ok(dashboardChartInitializer.includes('let i = 0;'));
  assert.ok(dashboardChartInitializer.includes('i++;'));
    for (const name of ['last', 'month', 'year', 'lastMonthDays']) {
    assert.ok(!dashboardChartInitializer.includes('let ' + name + ' ='));
  }
  assert.ok(dashboardChartInitializer.includes('labelsdraw = [1, 2, 3, 4, 5, 6, 7, 8];'));
  assert.ok(dashboardChartInitializer.includes("chart.on('created', function(ctx)"));
  assert.ok(dashboardChartInitializer.includes("defs.elem('linearGradient'"));
});


const topMenuNavigationHandler = source
  .split('// Native delegated handler keeps plugin menu navigation available after admin AJAX updates.')[1]
  .split('// separate stock variable')[0];

test('plugin top-menu navigation distinguishes immutable links from mutable destination state', () => {
  for (const name of ['link', 'currentIsB2BKing', 'href', 'pagePart', 'postPart']) {
    assert.ok(topMenuNavigationHandler.includes('const ' + name + ' ='));
    assert.ok(!topMenuNavigationHandler.includes('var ' + name + ' ='));
    assert.ok(!topMenuNavigationHandler.includes('let ' + name + ' ='));
  }

  assert.ok(topMenuNavigationHandler.includes('let switchTo = pagePart[1];'));
  assert.ok(!topMenuNavigationHandler.includes('var switchTo ='));
  assert.ok(!topMenuNavigationHandler.includes('const switchTo ='));
  assert.ok(topMenuNavigationHandler.includes("switchTo = postPart[1];"));
  assert.ok(topMenuNavigationHandler.includes("let targetPage = '';"));
  assert.ok(!topMenuNavigationHandler.includes('var targetPage ='));
  assert.ok(topMenuNavigationHandler.includes('page_switch(targetPage);'));
  assert.ok(topMenuNavigationHandler.includes('link.classList.add(\'current\');'));
});


const adminSettingsInteractionHandlers = source
  .split("addNativeDelegatedHandler('click', '#b2bking_clear_caches_button'")[1]
  .split('function markB2bkingSettingsAsChanged()')[0];

test('admin settings handlers use immutable values and mutable checkbox payload state', () => {
  assert.ok(adminSettingsInteractionHandlers.includes("const datavar = {\n\t            action: 'b2bkingclearcaches',"));
  assert.ok(!adminSettingsInteractionHandlers.includes("var datavar = {\n\t            action: 'b2bkingclearcaches',"));
  assert.ok(adminSettingsInteractionHandlers.includes('const isB2BKingEmailSettingsScreen = ['));
  assert.ok(adminSettingsInteractionHandlers.includes("return document.getElementById(id) !== null;"));
  assert.ok(adminSettingsInteractionHandlers.includes('emailTemplateHtml.innerHTML = emailTemplateHtml.innerHTML.replace("/woocommerce/", "/");'));
  assert.ok(adminSettingsInteractionHandlers.includes("emailTemplateHtml.querySelectorAll('p a:nth-child(2), a')"));
  assert.doesNotMatch(adminSettingsInteractionHandlers, /\$\('#woocommerce_b2bking_[^']+'\)\.val\(\)|\$\('\.template_html'\)/);
  assert.ok(adminSettingsInteractionHandlers.includes("const datavar = {\n\t            action: 'b2bking_b2c_special_group_save_settings',"));
  assert.ok(!adminSettingsInteractionHandlers.includes("var datavar = {\n\t            action: 'b2bking_b2c_special_group_save_settings',"));
  assert.ok(adminSettingsInteractionHandlers.includes("const name = checkbox.getAttribute('name') || undefined;"));
  assert.ok(adminSettingsInteractionHandlers.includes('datavar[name] = checkbox.checked ? 1 : 0;'));
  assert.equal((adminSettingsInteractionHandlers.match(/datavar\[name\] = checkbox\.checked \? 1 : 0;/g) || []).length, 1);
  assert.ok(adminSettingsInteractionHandlers.includes("const b2bkingSettingsNativeControls = '.toplevel_page_b2bking"));
});


test('registration shortcode button reuses an immutable SVG template', () => {
  assert.match(source, /const regformsvg = '<svg fill="#fff"/);
  assert.doesNotMatch(source, /var regformsvg =/);
  assert.doesNotMatch(source, /let regformsvg =/);
  assert.ok(source.includes("b2bking.registration_form_shortcodes_text"));
  assert.ok(source.includes("b2bking.bulkorder_form_shortcodes_text"));
});


const productFormCompactionInitializer = productFormTransportSource;

test('product form compaction uses immutable form and FormData snapshots', () => {
  for (const declaration of [
    "const productForm = document.querySelector('form#post');",
    "const productPostType = productForm ? productForm.querySelector('[name=\"post_type\"]') : null;",
    "const maxInputVars = parseInt(window.b2bking_product_form?.max_input_vars, 10);",
    "const formData = event.formData;",
    "const originalEntries = Array.from(formData.entries());"
  ]) {
    assert.ok(productFormCompactionInitializer.includes(declaration));
  }

  for (const name of ['productForm', 'productPostType', 'maxInputVars', 'formData', 'originalEntries']) {
    assert.ok(!productFormCompactionInitializer.includes('var ' + name + ' ='));
    assert.ok(!productFormCompactionInitializer.includes('let ' + name + ' ='));
  }

  assert.ok(productFormCompactionInitializer.includes("productPostType.value !== 'product'"));
  assert.ok(productFormCompactionInitializer.includes("productForm.addEventListener('formdata'"));
  assert.ok(productFormCompactionInitializer.includes('originalEntries.length < maxInputVars'));
});


test('product form compaction uses immutable entry references while mutating collection contents', () => {
  for (const declaration of [
    'const compactEntries = [];',
    'const compactNames = {};',
    'const name = entry[0];',
    'const value = entry[1];',
    'const json = JSON.stringify({v: 1, entries: compactEntries});'
  ]) {
    assert.ok(productFormCompactionInitializer.includes(declaration));
  }

  for (const name of ['compactEntries', 'compactNames', 'name', 'value', 'json']) {
    assert.ok(!productFormCompactionInitializer.includes('var ' + name + ' ='));
    assert.ok(!productFormCompactionInitializer.includes('let ' + name + ' ='));
  }

  assert.ok(productFormCompactionInitializer.includes('compactEntries.push([name, value]);'));
  assert.ok(productFormCompactionInitializer.includes('compactNames[name] = true;'));
  assert.ok(productFormCompactionInitializer.includes('entries: compactEntries'));
});


test('product form payload encoding uses immutable byte and DOM references with mutable buffers', () => {
  assert.ok(productFormCompactionInitializer.includes('const bytes = new TextEncoder().encode(json);'));
  assert.ok(productFormCompactionInitializer.includes("let binary = '';"));
  assert.ok(productFormCompactionInitializer.includes('for (let offset = 0; offset < bytes.length; offset += 32768) {'));
  assert.ok(productFormCompactionInitializer.includes("const payload = window.btoa(binary).replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/, '');"));
  assert.ok(productFormCompactionInitializer.includes('const keyField = row.querySelector('));
  for (const name of ['bytes', 'payload', 'keyField']) {
    assert.ok(!productFormCompactionInitializer.includes('var ' + name + ' ='));
    assert.ok(!productFormCompactionInitializer.includes('let ' + name + ' ='));
  }
  assert.ok(productFormCompactionInitializer.includes('binary += String.fromCharCode.apply(null, bytes.subarray(offset, offset + 32768));'));
  assert.ok(productFormCompactionInitializer.includes('keyField.value === keyField.defaultValue'));
});


const customerTableInitializer = source
  .split('// Custom toolbar bindings for customers table')[1]
  .split('// Dashboard / Reports may also be injected through the B2BKing AJAX page switch.')[0];

test('customer table handlers use immutable DOM and CRM references', () => {
  for (const name of ['customersTableElement', 'customersTable', 'noProductsImg', 'emptyCell', 'userId', 'crmPopup', 'responseMessage', 'searchToggle', 'searchInput', 'exportItem', 'colvisButton', 'lengthSelect', 'lengthWrapper', 'colvisMenu']) {
    assert.ok(customerTableInitializer.includes('const ' + name + ' ='));
    assert.ok(!customerTableInitializer.includes('var ' + name + ' ='));
  }
});


const reportsQuickLinksHandler = source
  .split("addNativeDelegatedHandler('click', '.b2bking_reports_link'")[1]
  .split("addNativeDelegatedHandler('change', '.b2bking_reports_date_input'")[0];
test('settings change indicators use native DOM APIs', () => {
  const settingsHandler = source
    .split('// settings have changed, you should save them')[1]
    .split("addNativeDelegatedHandler('click', '.b2bking_email_offer_button'")[0];
  assert.ok(settingsHandler.includes("document.getElementById('b2bking-admin-submit')"));
  assert.ok(settingsHandler.includes("submitButton.classList.add('active')"));
  assert.ok(settingsHandler.includes('submitButton.value = b2bking.click_to_save_settings'));
  assert.ok(settingsHandler.includes("document.querySelectorAll('.b2bking_email_send_test')"));
  assert.ok(settingsHandler.includes('button.disabled = true'));
  assert.ok(settingsHandler.includes('button.textContent = b2bking.save_settings_first'));
  assert.ok(!settingsHandler.includes("jQuery('#b2bking-admin-submit')"));
  assert.ok(!settingsHandler.includes("jQuery('.b2bking_email_send_test')"));
  assert.ok(!source.includes("jQuery('.b2bking_settings_button')"));
});

test('reports quick-link selector is immutable', () => {
  assert.ok(reportsQuickLinksHandler.includes('const quicklink = this.hreflang;'));
  assert.ok(!reportsQuickLinksHandler.includes("let quicklink ="));
  assert.ok(!reportsQuickLinksHandler.includes("var quicklink ="));
});

test('reports quick links declare date boundaries in the handler scope', () => {
  assert.ok(reportsQuickLinksHandler.includes('let firstDay;'));
  assert.ok(reportsQuickLinksHandler.includes('let lastDay;'));
  assert.ok(!reportsQuickLinksHandler.includes('const firstDay ='));
  assert.ok(!reportsQuickLinksHandler.includes('const lastDay ='));
  assert.ok(!reportsQuickLinksHandler.includes('var firstDay ='));
  assert.ok(!reportsQuickLinksHandler.includes('var lastDay ='));
});

test('reports current-month shortcut assigns the correct date boundaries', () => {
  const currentMonthQuickLink = reportsQuickLinksHandler
    .split("if (quicklink === 'thismonth'){")[1]
    .split("if (quicklink === 'lastmonth'){")[0];
  assert.ok(currentMonthQuickLink.includes('const date = new Date(), y = date.getFullYear(), m = date.getMonth();'));
  assert.ok(currentMonthQuickLink.includes('firstDay = new Date(y, m, 1);'));
  assert.ok(currentMonthQuickLink.includes('lastDay = new Date(y, m + 1, 0);'));
});

test('reports current-year shortcut assigns the correct date boundaries', () => {
  const thisYearQuickLink = reportsQuickLinksHandler
    .split("if (quicklink === 'thisyear'){")[1]
    .split("if (quicklink === 'lastyear'){")[0];
  assert.ok(thisYearQuickLink.includes('const date = new Date(), y = date.getFullYear();'));
  assert.ok(thisYearQuickLink.includes('firstDay = new Date(y, 0, 1);'));
  assert.ok(thisYearQuickLink.includes('lastDay = new Date(y, 11, 31);'));
});

test('reports previous-year shortcut assigns the correct date boundaries', () => {
  const lastYearQuickLink = reportsQuickLinksHandler
    .split("if (quicklink === 'lastyear'){")[1]
    .split('let day = firstDay.getDate();')[0];
  assert.ok(lastYearQuickLink.includes('const date = new Date(), y = date.getFullYear()-1;'));
  assert.ok(lastYearQuickLink.includes('firstDay = new Date(y, 0, 1);'));
  assert.ok(lastYearQuickLink.includes('lastDay = new Date(y, 11, 31);'));
});


const reportsQuickLinkDateFormatting = reportsQuickLinksHandler
  .split('let day = firstDay.getDate();')[1]
  .split('reports_set_chart();')[0];

test('reports quick-link date formatting uses mutable block-scoped day and month values', () => {
  assert.ok(reportsQuickLinksHandler.includes('let day = firstDay.getDate();'));
  assert.ok(reportsQuickLinksHandler.includes('let month = firstDay.getMonth()+1;'));
  assert.ok(reportsQuickLinkDateFormatting.includes('day = lastDay.getDate();'));
  assert.ok(reportsQuickLinkDateFormatting.includes('month = lastDay.getMonth()+1;'));
  assert.ok(!reportsQuickLinksHandler.includes('var day ='));
  assert.ok(!reportsQuickLinksHandler.includes('var month ='));
});


const offerPdfInitializer = offerPdfSource
  .split('window.b2bkingGenerateOfferPdfDefinition = function() {')[1]
  .split('\n\t};')[0];

test('offer PDF logo setup uses immutable references and a mutable data URL', () => {
  for (const declaration of [
    'const logoimg = b2bking.offers_logo;',
    "const imgToExport = document.getElementById('b2bking_img_logo');",
    "const canvas = document.createElement('canvas');",
    'const thumbnails = [];',
    'const bodyarray = [];',
    'const contentarray =[' ,
    'const tempvalues = [];',
    'const namevalue = namesArray[namenr];',
    'const mention_offer_requester = b2bking.mention_offer_requester;',
    'const custom_content_after_logo_left_1 = b2bking.custom_content_after_logo_left_1;',
    'const custom_content_after_logo_left_2 = b2bking.custom_content_after_logo_left_2;',
    'const custom_content_after_logo_center_1 = b2bking.custom_content_after_logo_center_1;',
    'const custom_content_after_logo_center_2 = b2bking.custom_content_after_logo_center_2;',
    'const custom_content_center_1 = b2bking.custom_content_center_1;',
    'const custom_content_center_2 = b2bking.custom_content_center_2;',
    'const custom_content_left_1 = b2bking.custom_content_left_1;',
    'const custom_content_left_2 = b2bking.custom_content_left_2;',
    "const field = document.getElementById('b2bking_offers_thumbnails_str').value;",
    "const itemsArray = field.split('|');",
    "const names = document.getElementById('b2bking_offers_names_str').value;",
    "const namesArray = names.split('*|||*');",
    "const customtext = document.getElementById('b2bking_offer_customtext_textarea').value;",
    "const idimg = 'b2bking_img_logo'+thumbnr;",
    'const imgToExport = document.getElementById(idimg);',
    'const datau = canvas.toDataURL("image/png");'
  ]) {
    assert.ok(offerPdfInitializer.includes(declaration));
  }
  assert.ok(offerPdfInitializer.includes("let dataURL = '';"));
  assert.ok(!offerPdfInitializer.includes('var logoimg ='));
  assert.ok(!offerPdfInitializer.includes("var imgToExport = document.getElementById('b2bking_img_logo');"));
  assert.ok(!offerPdfInitializer.includes("var canvas = document.createElement('canvas');"));
  assert.ok(!offerPdfInitializer.includes('var thumbnails ='));
});


test('offer PDF counters and mutable title use let declarations', () => {
  for (const declaration of [
    'let thumbnr = 0;',
    'let namenr=0;',
    'let customtexttitle = b2bking.offer_custom_text;'
  ]) {
    assert.ok(offerPdfInitializer.includes(declaration));
  }
  for (const name of ['thumbnr', 'namenr', 'customtexttitle']) {
    assert.ok(!offerPdfInitializer.includes('var ' + name + ' ='));
  }
});


test('offer PDF custom content objects use immutable bindings while font state remains mutable', () => {
  assert.equal((offerPdfInitializer.match(/const custom_content = \{/g) || []).length, 9);
  assert.ok(!offerPdfInitializer.includes('let custom_content ='));
  assert.ok(offerPdfInitializer.includes('let imgobj = null;'));
  assert.ok(offerPdfInitializer.includes('let docDefinition = {'));
});

test('offer PDF document definition remains mutable for font overrides', () => {
  assert.ok(offerPdfInitializer.includes('let docDefinition = {'));
  assert.ok(!offerPdfInitializer.includes('var docDefinition = {'));
  assert.ok(offerPdfInitializer.includes("docDefinition = {"));
  assert.ok(offerPdfInitializer.includes("if(b2bking.pdf_download_lang === 'thai')"));
  assert.ok(offerPdfInitializer.includes("if(b2bking.pdf_download_font !== 'standard')"));
});


const emailOfferHandler = source
  .split("addNativeDelegatedHandler('click', '.b2bking_email_offer_button'")[1]
  .split("addNativeDelegatedHandler('click', '.b2bking_make_offer'")[0];
const downloadOfferHandler = source
  .split("addNativeDelegatedHandler('click', '.b2bking_download_offer_button'")[1]
  .split('function ajax_page_reload()')[0];

test('offer email and download handlers use immutable request and document references', () => {
  for (const declaration of [
    "const attachPdf = document.getElementById('b2bking_email_offer_attach_pdf')?.checked || false;",
    'const datavar = {',
    'const docDefinition = window.b2bkingGenerateOfferPdfDefinition();'
  ]) {
    assert.ok(emailOfferHandler.includes(declaration));
  }
  assert.ok(!emailOfferHandler.includes('var attachPdf ='));
  assert.ok(!emailOfferHandler.includes('var datavar ='));
  assert.ok(!emailOfferHandler.includes('var docDefinition ='));
  assert.ok(downloadOfferHandler.includes('const docDefinition = window.b2bkingGenerateOfferPdfDefinition();'));
  assert.ok(!downloadOfferHandler.includes('var docDefinition ='));
});


const ajaxPageReloadHandler = source
  .split('function ajax_page_reload(){')[1]
  .split("addNativeDelegatedHandler('click', '.b2bking_logged_out_special_group_container_save_settings_button'")[0];

test('admin AJAX page reload uses immutable URL and request snapshots', () => {
  for (const declaration of [
    "const slugsplit = window.location.href.split('&user=');",
    "const switchto = slugsplit[0].split('b2bking_')[1];",
    'let userid = 0;',
    'const datavar = {'
  ]) {
    assert.ok(ajaxPageReloadHandler.includes(declaration));
  }
  assert.ok(!ajaxPageReloadHandler.includes('var userid ='));
  assert.ok(!ajaxPageReloadHandler.includes('var datavar ='));
});


const loggedOutGroupSettingsHandler = source
  .split("addNativeDelegatedHandler('click', '.b2bking_logged_out_special_group_container_save_settings_button'")[1]
  .split('/* Conversations */')[0];

test('logged-out group settings save uses an immutable request reference', () => {
  assert.ok(loggedOutGroupSettingsHandler.includes('const datavar = {'));
  assert.ok(loggedOutGroupSettingsHandler.includes("const name = checkbox.getAttribute('name') || undefined;"));
  assert.ok(loggedOutGroupSettingsHandler.includes('datavar[name] = checkbox.checked ? 1 : 0;'));
  assert.doesNotMatch(loggedOutGroupSettingsHandler, /\$\(this\)\.attr\('name'\)|\.is\(':checked'\)/);
  assert.ok(!loggedOutGroupSettingsHandler.includes('var datavar ='));
  assert.ok(!loggedOutGroupSettingsHandler.includes('let name ='));
});


const userSearchDropdownInitializer = source
  .split('function initializeUserSearchDropdown(selectElement, placeholder) {')[1]
  .split('// Initialize Select2 for all instances of b2bking_all_users_dropdown')[0];
const categoryAddUserHandler = source
  .split("addNativeDelegatedHandler('click', '#b2bking_category_add_user'")[1]
  .split('/* Product Visibility */')[0];

const conversationScrollInitializer = source
  .split('/* Conversations */')[1]
  .split('/* Product Category Visibility */')[0];

test('conversation scrolling uses native DOM references', () => {
  assert.ok(conversationScrollInitializer.includes("const conversationMessagesContainer = document.getElementById('b2bking_conversation_messages_container');"));
  assert.ok(conversationScrollInitializer.includes('conversationMessagesContainer.scrollTop = conversationMessagesContainer.scrollHeight;'));
  assert.doesNotMatch(conversationScrollInitializer, /\$\(['"]#b2bking_conversation_messages_container/);
});

test('user search and category visibility handlers use immutable response and DOM references', () => {
  assert.ok(userSearchDropdownInitializer.includes('const results = data.data.map(function(item) {'));
  assert.ok(userSearchDropdownInitializer.includes('const data = e.params.data;'));
  assert.ok(!userSearchDropdownInitializer.includes('var results ='));
  assert.ok(!userSearchDropdownInitializer.includes('var data ='));
  assert.ok(categoryAddUserHandler.includes("const categoryUsersContainer = this.closest('.b2bking_category_users_textarea_buttons_container');"));
  assert.ok(categoryAddUserHandler.includes("const categoryUsersSelect = categoryUsersContainer ? categoryUsersContainer.querySelector('#b2bking_all_users_dropdown') : null;"));
  assert.ok(categoryAddUserHandler.includes('selectedUserLogins.get(categoryUsersSelect)'));
  assert.ok(categoryAddUserHandler.includes("categoryUsersSelect.classList.contains('select2-hidden-accessible')"));
  assert.ok(categoryAddUserHandler.includes("document.getElementById('b2bking_offer_access_metabox')"));
  assert.ok(!categoryAddUserHandler.includes('const $button ='));
  assert.ok(!categoryAddUserHandler.includes('const $container ='));
});


test('category add-user handler keeps only genuinely mutable values writable', () => {
  assert.ok(categoryAddUserHandler.includes("const selectedData = jQuery(categoryUsersSelect).select2('data');"));
  assert.ok(categoryAddUserHandler.includes("const usersarray = content.split(',');"));
  assert.ok(categoryAddUserHandler.includes('let username = "";'));
  assert.ok(categoryAddUserHandler.includes("const categoryUsersTextarea = document.getElementById('b2bking_category_users_textarea');"));
  assert.ok(categoryAddUserHandler.includes("let content = categoryUsersTextarea ? categoryUsersTextarea.value : '';"));
  assert.ok(categoryAddUserHandler.includes('usersarray.forEach(function(val)'));
  assert.ok(categoryAddUserHandler.includes('this.textContent = b2bking.username_already_list;'));
  assert.ok(categoryAddUserHandler.includes('categoryUsersTextarea.value = content;'));
  assert.ok(categoryAddUserHandler.includes('let exists = 0;'));
  assert.ok(!categoryAddUserHandler.includes('var selectedData ='));
  assert.ok(!categoryAddUserHandler.includes('let usersarray ='));
});


const productVisibilityInitializer = source
  .split('function updateProductVisibilityOptions(){')[1]
  .split('/* Dynamic Rules */')[0];
const dynamicRuleVisibilityHelpers = source
  .split('function showHideMultipleAgentsSelector(){')[1]
  .split('showHideMultipleUsersSelector();')[0];

test('product and dynamic-rule visibility helpers use immutable selector snapshots', () => {
  assert.ok(productVisibilityInitializer.includes("const visibilitySelect = document.getElementById('b2bking_product_visibility_override');"));
  assert.ok(!productVisibilityInitializer.includes('let selectedValue ='));
  for (const declaration of [
    "const agentsWhoSelect = document.getElementById('b2bking_rule_select_agents_who');",
    "multipleAgentsSelector.style.display = agentsWhoSelect.value === 'multiple_options' ? 'block' : 'none';",
    "const selectedValue = appliesSelect ? appliesSelect.value : '';",
    "const hiddenwhat = ['replace_prices_quote','set_currency_symbol','payment_method_minmax_order','payment_method_discount','rename_purchase_order'];",
    "const selectedWhat = whatSelect ? whatSelect.value : '';",
    "const appliesSelect = document.getElementById('b2bking_rule_select_applies');",
    "const multipleProductsCategoriesSelector = document.getElementById('b2bking_select_multiple_product_categories_selector');",
    "multipleProductsCategoriesSelector.style.display = shouldShowSelector ? 'block' : 'none';"
  ]) {
    assert.ok(dynamicRuleVisibilityHelpers.includes(declaration));
  }
  assert.ok(!dynamicRuleVisibilityHelpers.includes('let selectedValue ='));
  assert.ok(!dynamicRuleVisibilityHelpers.includes('let hiddenwhat ='));
  assert.ok(!dynamicRuleVisibilityHelpers.includes('let selectedWhat ='));
});


const multipleUserSelectorInitializer = source
  .split('function showHideMultipleUsersSelector(){')[1]
  .split('function setUpConditionsFromHidden(){')[0];
const dynamicConditionSetup = source
  .split('function setUpConditionsFromHidden(){')[1]
  .split('// On Rule selector change, update dynamic rule conditions')[0];
const addDynamicConditionHandler = dynamicConditionSetup
  .split('function addNewCondition(buttonNumber = 1, type = \'user\'){')[1]
  .split('// On clicking "delete condition" in Dynamic rule')[0];

const dynamicConditionDeleteHandler = source
  .split("addNativeDelegatedHandler('click', '.b2bking_dynamic_rule_condition_delete_button'")[1]
  .split('// On Rule selector change, update dynamic rule conditions')[0];

test('dynamic-rule condition setup uses immutable parsed snapshots and mutable counters', () => {
  assert.ok(multipleUserSelectorInitializer.includes("const usersWhoSelect = document.getElementById('b2bking_rule_select_who');"));
  assert.ok(multipleUserSelectorInitializer.includes("multipleUsersSelector.style.display = usersWhoSelect.value === 'multiple_options' ? 'block' : 'none';"));
  assert.doesNotMatch(multipleUserSelectorInitializer, /\$\('#b2bking_rule_select_who'\)\.val\(\)|\.css\('display'/);
  assert.ok(!multipleUserSelectorInitializer.includes('let selectedValue ='));
  for (const declaration of [
    "const conditionsArray = conditions.split('|');",
    "const conditionDetails = item.split(';');",
    "const identifierClass = addButton ? Array.from(addButton.classList).find(function(item) {",
    'const itemArray = identifierClass.split("_");'
  ]) {
    assert.ok(dynamicConditionSetup.includes(declaration));
  }
  assert.ok(dynamicConditionSetup.includes("const conditionsInput = document.getElementById('b2bking_rule_select_conditions');"));
  assert.ok(dynamicConditionSetup.includes("let conditions = conditionsInput ? conditionsInput.value : '';"));
  assert.ok(dynamicConditionSetup.includes("const conditionName = document.querySelector('.b2bking_dynamic_rule_condition_name' + conditionClass);"));
  assert.ok(dynamicConditionSetup.includes("conditionName.value = conditionDetails[0]"));
  assert.ok(dynamicConditionSetup.includes('let i=1;'));
  assert.ok(addDynamicConditionHandler.includes('let currentNumber;'));
  assert.ok(addDynamicConditionHandler.includes('let nextNumber;'));
  assert.ok(addDynamicConditionHandler.includes("document.createElement('select')"));
  assert.ok(addDynamicConditionHandler.includes("document.createElement('option')"));
  assert.ok(addDynamicConditionHandler.includes("currentContainer.after(nextContainer)"));
  assert.ok(addDynamicConditionHandler.includes("currentAddButton.remove()"));
  assert.ok(!addDynamicConditionHandler.includes('$('));
  assert.ok(!addDynamicConditionHandler.includes('var itemArray ='));
  assert.ok(!dynamicConditionSetup.includes('let conditionsArray ='));
});

test('dynamic-rule condition deletion uses native DOM', () => {
  assert.ok(dynamicConditionDeleteHandler.includes('Array.from(this.classList)'));
  assert.ok(dynamicConditionDeleteHandler.includes("document.getElementById('b2bking_condition_number_' + currentNumber)"));
  assert.ok(dynamicConditionDeleteHandler.includes('conditionContainer.remove()'));
  assert.ok(!dynamicConditionDeleteHandler.includes('$('));
});


const oneTimeFeeVisibilityInitializer = source
  .split('function updateOneTimeFeeVisibility() {')[1]
  .split('function updateAllProductsExceptVisibility() {')[0];

test('one-time fee visibility uses immutable rule and DOM references', () => {
  for (const declaration of [
    "const selectedWhat = document.getElementById('b2bking_rule_select_what')?.value;",
    "const oneTimeOption = document.getElementById('b2bking_one_time');",
    "const taxOptgroup = document.getElementById('b2bking_tax_options_optgroup');",
    "const cartOptgroup = document.getElementById('b2bking_cart_total_optgroup');",
    "document.createElement('optgroup')",
    "document.createElement('option')",
    "cartOptgroup.insertAdjacentElement('afterend', taxOptgroupElement)"
  ]) {
    assert.ok(oneTimeFeeVisibilityInitializer.includes(declaration));
  }
  assert.ok(!oneTimeFeeVisibilityInitializer.includes('var selectedWhat ='));
  assert.ok(!oneTimeFeeVisibilityInitializer.includes('var oneTimeOption ='));
  assert.ok(!oneTimeFeeVisibilityInitializer.includes('var taxOptgroup ='));
  assert.ok(!oneTimeFeeVisibilityInitializer.includes('var appliesSelect ='));
  assert.ok(!oneTimeFeeVisibilityInitializer.includes('var cartOptgroup ='));
  assert.ok(!oneTimeFeeVisibilityInitializer.includes('$('));
  assert.ok(oneTimeFeeVisibilityInitializer.includes('taxOptgroup.remove()'));
});


const allProductsExceptVisibilityInitializer = source
  .split('function updateAllProductsExceptVisibility() {')[1]
  .split('// Add Select2 event handler to filter out the "All products except..." option')[0];

test('All Products Except visibility uses immutable rule and DOM references', () => {
  for (const declaration of [
    "const selectedWhat = document.getElementById('b2bking_rule_select_what')?.value;",
    "const appliesSelect = document.getElementById('b2bking_rule_select_applies');",
    "const allProductsExceptOption = document.getElementById('b2bking_excluding_multiple_options');",
    'const hideForRuleTypes = ['
  ]) {
    assert.ok(allProductsExceptVisibilityInitializer.includes(declaration));
  }
  assert.ok(!allProductsExceptVisibilityInitializer.includes('var selectedWhat ='));
  assert.ok(!allProductsExceptVisibilityInitializer.includes('var appliesSelect ='));
  assert.ok(!allProductsExceptVisibilityInitializer.includes('var allProductsExceptOption ='));
  assert.ok(!allProductsExceptVisibilityInitializer.includes('var hideForRuleTypes ='));
  assert.ok(allProductsExceptVisibilityInitializer.includes("allProductsExceptOption.hidden = true;"));
  assert.ok(allProductsExceptVisibilityInitializer.includes("allProductsExceptOption.classList.add('b2bking-hide-except-option')"));
  assert.ok(allProductsExceptVisibilityInitializer.includes("jQuery(appliesSelect).trigger('change')"));
  assert.ok(!allProductsExceptVisibilityInitializer.includes("$('#b2bking"));
});


const select2AllProductsExceptFilter = source
  .split('// Add Select2 event handler to filter out the "All products except..." option')[1]
  .split('function updateDynamicRulesOptionsConditions()')[0];

test('All Products Except Select2 filter uses immutable rule snapshots', () => {
  assert.ok(select2AllProductsExceptFilter.includes("const whatSelect = document.getElementById('b2bking_rule_select_what');"));
  assert.ok(select2AllProductsExceptFilter.includes("const selectedWhat = whatSelect ? whatSelect.value : '';"));
  assert.ok(select2AllProductsExceptFilter.includes('const hideForRuleTypes = ['));
  assert.ok(!select2AllProductsExceptFilter.includes('var selectedWhat ='));
  assert.ok(!select2AllProductsExceptFilter.includes('var hideForRuleTypes ='));
});


const valueConditionValidationHandler = source
  .split("addNativeDelegatedHandler('click', '#publish'")[1]
  .split('// initialize multiple products / categories selector as Select2')[0];
const deleteDynamicConditionHandler = source
  .split("addNativeDelegatedHandler('click', '.b2bking_dynamic_rule_condition_delete_button'")[1]
  .split('// On Rule selector change, update dynamic rule conditions')[0];

test('dynamic-rule validation and deletion handlers use immutable parsed values', () => {
  assert.ok(valueConditionValidationHandler.includes("conditionContainer.querySelector('.b2bking_dynamic_rule_condition_number')"));
  assert.ok(valueConditionValidationHandler.includes("conditionContainer.querySelector('.b2bking_dynamic_rule_condition_name')"));
  assert.ok(valueConditionValidationHandler.includes("document.querySelectorAll('.b2bking_rule_condition_container')"));
  assert.doesNotMatch(valueConditionValidationHandler, /jQuery\(|\$\(/);
  assert.ok(!valueConditionValidationHandler.includes('let value ='));
  assert.ok(!valueConditionValidationHandler.includes('let cond ='));
  assert.ok(deleteDynamicConditionHandler.includes('Array.from(this.classList).find(function(item) {'));
  assert.ok(deleteDynamicConditionHandler.includes('const itemArray = identifierClass.split("_");'));
  assert.ok(!deleteDynamicConditionHandler.includes('var itemArray ='));
  assert.ok(!deleteDynamicConditionHandler.includes('let classList ='));
  assert.ok(oneTimeFeeVisibilityInitializer.includes("const taxOptgroupElement = document.createElement('optgroup');"));
  assert.ok(!oneTimeFeeVisibilityInitializer.includes('taxOptgroupHtml'));
});


const dynamicRulesOptionsInitializer = source
  .split('function updateDynamicRulesOptionsConditions(){')[1]
  .split('function updateConditionsHiddenField(')[0];

test('dynamic-rule option rendering uses native DOM for initial visibility and selector snapshots', () => {
  for (const declaration of [
    "const selectedWhat = getDynamicRuleValue('b2bking_rule_select_what');",
    "const selectedWho = getDynamicRuleValue('b2bking_rule_select_who');",
    "const selectedApplies = getDynamicRuleValue('b2bking_rule_select_applies');"
  ]) {
    assert.ok(dynamicRulesOptionsInitializer.includes(declaration));
  }
  assert.ok(dynamicRulesOptionsInitializer.includes('document.querySelectorAll(selector).forEach(function(element)'));
  assert.ok(dynamicRulesOptionsInitializer.includes('element.style.display = display;'));
  assert.ok(dynamicRulesOptionsInitializer.includes("setDynamicRuleText('b2bking_rule_conditions_information_box_text', b2bking.conditions_apply_cumulatively);"));
  assert.ok(!dynamicRulesOptionsInitializer.includes('let selectedWhat ='));
  assert.ok(!dynamicRulesOptionsInitializer.includes('let selectedWho ='));
  assert.ok(!dynamicRulesOptionsInitializer.includes('let selectedApplies ='));
});


const conditionsHiddenFieldInitializer = source
  .split('function updateConditionsHiddenField(){')[1]
  .split('/* Offers */')[0];

test('dynamic-rule condition traversal uses native select values and visible option state', () => {
  assert.ok(dynamicRulesOptionsInitializer.includes("const selected = select.value;"));
  assert.ok(dynamicRulesOptionsInitializer.includes("Array.from(select.options).find(function(option)"));
  assert.ok(dynamicRulesOptionsInitializer.includes("selectedOption.style.display === 'none'"));
  assert.ok(dynamicRulesOptionsInitializer.includes("select.value = 'cart_total_quantity';"));
  assert.ok(dynamicRulesOptionsInitializer.includes("getDynamicRuleValue('b2bking_rule_select_showtax')"));
  assert.ok(dynamicRulesOptionsInitializer.includes("getDynamicRuleValue('b2bking_rule_select_tax_shipping')"));
  assert.ok(dynamicRulesOptionsInitializer.includes("isDynamicRuleElementVisible(document.getElementById('b2bking_rule_select_conditions_container'))"));
  assert.ok(!dynamicRulesOptionsInitializer.includes('jQuery('));
  assert.ok(!dynamicRulesOptionsInitializer.includes('$('));
  assert.ok(!dynamicRulesOptionsInitializer.includes('let selected ='));
  assert.ok(!dynamicRulesOptionsInitializer.includes('let selectedOption ='));
  assert.ok(conditionsHiddenFieldInitializer.includes("const conditionsField = document.getElementById('b2bking_rule_select_conditions');"));
  assert.ok(conditionsHiddenFieldInitializer.includes("document.querySelectorAll('.b2bking_dynamic_rule_condition_name').forEach"));
  assert.ok(conditionsHiddenFieldInitializer.includes("let conditions = '';"));
  assert.ok(conditionsHiddenFieldInitializer.includes("const identifierClass = Array.from(nameField.classList).find"));
  assert.ok(conditionsHiddenFieldInitializer.includes("const numberField = Array.from(document.querySelectorAll('.b2bking_dynamic_rule_condition_number')).find"));
  assert.ok(!conditionsHiddenFieldInitializer.includes('var itemArray ='));
  assert.ok(!conditionsHiddenFieldInitializer.includes('let classList ='));
});


const offerItemsInitializer = source
  .split('/* Offers */')[1]
  .split('// on change item, set price per unit')[0];

test('offer item creation keeps the counter mutable and row snapshots immutable', () => {
  assert.ok(offerItemsInitializer.includes('let offerItemsCounter = 1;'));
  assert.ok(!offerItemsInitializer.includes('var offerItemsCounter ='));
  for (const declaration of [
    'const currentItem = offerItemsCounter;',
    'const nextItem = currentItem+1;',
    "const sourceRow = document.getElementById('b2bking_offer_number_1');",
    "const clonedRow = sourceRow ? sourceRow.cloneNode(true) : null;",
    "clonedRow.id = 'b2bking_offer_number_' + nextItem;",
    "const offerSpacer = document.getElementById('b2bking_addbefore_offer_spacer');",
    "clonedRow.querySelectorAll('.b2bking_offer_text_input').forEach(function(input){ input.value = ''; });",
    "const subtotal = clonedRow.querySelector('.b2bking_item_subtotal');",
    "deleteButton.textContent = b2bking.delete;"

  ]) {
    assert.ok(offerItemsInitializer.includes(declaration));
  }
  assert.ok(offerItemsInitializer.includes('let isTextMode = false;'));
  assert.ok(!offerItemsInitializer.includes('let currentItem ='));
  assert.ok(!offerItemsInitializer.includes('let nextItem ='));
  assert.ok(!offerItemsInitializer.includes('$clonedRow'));
  assert.ok(!offerItemsInitializer.includes('let clonedRow ='));
  assert.ok(!offerItemsInitializer.includes('let $textInput ='));
});


const offerProductPriceHandler = source
  .split(".off('change.b2bkingOfferProductSelector'")[1]
  .split('// On click "delete"')[0];

const offerDeleteHandler = source
  .split("addNativeDelegatedHandler('click', '.b2bking_offer_delete_item_button'")[1]
  .split("addNativeDelegatedHandler('input', '.b2bking_offer_item_quantity")[0];

test('offer row deletion uses native traversal and preserves Select2 cleanup', () => {
  assert.ok(offerDeleteHandler.includes('const row = this.parentElement && this.parentElement.parentElement;'));
  assert.ok(offerDeleteHandler.includes('jQuery(row).remove();'));
  assert.ok(!offerDeleteHandler.includes('$(this).parent()'));
});

test('offer modern selector row bindings and selected price are immutable snapshots', () => {
  for (const declaration of [
    "const textInput = clonedRow.querySelector('.b2bking_offer_item_name');",
    "textInput.insertAdjacentHTML('afterend', '<div class=\"b2bking_offer_product_selector_container\"><select class=\"b2bking_offer_product_selector_modern\"",
    "const container = clonedRow.querySelector('.b2bking_offer_product_selector_container');",
    "const inputContainer = container ? container.closest('.b2bking_offer_input_container') : null;",
    "const toggleButton = document.createElement('button');",
    "toggleButton.innerHTML = '<svg width=\"28\" height=\"28\"",
    "const select2Containers = container.querySelectorAll('.select2-container');"
  ]) {
    assert.ok(offerItemsInitializer.includes(declaration));
  }
  assert.ok(offerProductPriceHandler.includes('const selectedOption = this.selectedOptions && this.selectedOptions[0];'));
  assert.ok(offerProductPriceHandler.includes("const price = selectedOption ? selectedOption.dataset.price : undefined;"));
  assert.ok(offerProductPriceHandler.includes("const priceInput = row.querySelector('.b2bking_offer_item_price');"));
  assert.ok(!offerProductPriceHandler.includes('jQuery(this).find'));
  assert.ok(offerItemsInitializer.includes('let isTextMode = false;'));
  assert.ok(!offerItemsInitializer.includes('$modernSelectorHtml'));
  assert.ok(!offerItemsInitializer.includes('$container'));
  assert.ok(!offerItemsInitializer.includes('$inputContainer'));
  assert.ok(!offerItemsInitializer.includes('$toggleButton'));
  assert.ok(!offerItemsInitializer.includes('let $container ='));
  assert.ok(!offerItemsInitializer.includes('let $inputContainer ='));
  assert.ok(!offerItemsInitializer.includes('let $toggleButton ='));
  assert.ok(!offerProductPriceHandler.includes('let price ='));
});


const offerTotalsAndHiddenFieldInitializer = source
  .split('function offerCalculateTotals(){')[1]
  .split('function offerRetrieveHiddenField(){')[0];

test('offer totals and serialization use native DOM snapshots', () => {
  assert.ok(offerTotalsAndHiddenFieldInitializer.includes('let currency_symbol_used = b2bking.currency_symbol;'));
  assert.ok(offerTotalsAndHiddenFieldInitializer.includes('currency_symbol_used = b2bking.modified_currency_symbol;'));
  assert.ok(!offerTotalsAndHiddenFieldInitializer.includes('var currency_symbol_used ='));
  assert.equal((offerTotalsAndHiddenFieldInitializer.match(/const quantity = quantityInput\.value;/g) || []).length, 2);
  assert.equal((offerTotalsAndHiddenFieldInitializer.match(/const price = priceInput \? priceInput\.value : undefined;/g) || []).length, 2);
  assert.ok(offerTotalsAndHiddenFieldInitializer.includes("document.querySelectorAll('.b2bking_offer_item_quantity').forEach(function(quantityInput)"));
  assert.ok(offerTotalsAndHiddenFieldInitializer.includes("subtotal.textContent = currency_symbol_used + Number((price * quantity).toFixed(4));"));
  assert.ok(offerTotalsAndHiddenFieldInitializer.includes("field += name + ';' + quantity + ';' + price + '|';"));
  assert.ok(offerTotalsAndHiddenFieldInitializer.includes("textarea.value = field;"));
  assert.ok(!offerTotalsAndHiddenFieldInitializer.includes('let quantity ='));
  assert.ok(!offerTotalsAndHiddenFieldInitializer.includes('let price ='));
  assert.ok(offerTotalsAndHiddenFieldInitializer.includes("let field = '';"));
  assert.ok(!offerTotalsAndHiddenFieldInitializer.includes('jQuery('));
  assert.ok(!offerTotalsAndHiddenFieldInitializer.includes('$('));
});


const offerRetrieveHiddenFieldInitializer = source
  .split('function offerRetrieveHiddenField(){')[1]
  .split('/* USER SHIPPING AND PAYMENT METHODS PANEL */')[0];
const userShippingPaymentInitializer = source
  .split('function updateUserShippingPayment(){')[1]
  .split('/* REGISTRATION FIELD */')[0];
const registrationFieldChoicesInitializer = source
  .split('function showHideUserChoices(){')[1]
  .split('/* USER REGISTRATION DATA - APPROVE REJECT */')[0];

test('offer retrieval and user settings use immutable input snapshots', () => {
  for (const declaration of [
    "const field = fieldElement ? fieldElement.value : '';",
    "const itemsArray = field.split('|');",
    "const itemDetails = item.split(';');",
    "const nameInput = offerRow.querySelector('.b2bking_offer_item_name');",
    "nameInput.value = itemDetails[0];",
    "jQuery(lastOfferRow).remove();"
  ]) {
    assert.ok(offerRetrieveHiddenFieldInitializer.includes(declaration));
  }
  assert.ok(offerRetrieveHiddenFieldInitializer.includes("jQuery('#b2bking_offer_number_' + offerItemsCounter + ' .b2bking_offer_product_selector').trigger('b2bking_offer_item_initiated');"));
  assert.ok(offerRetrieveHiddenFieldInitializer.includes('addNewOfferItem();'));
  assert.ok(source.includes('offerItemsCounter++;'));
  assert.ok(userShippingPaymentInitializer.includes("const select = document.querySelector('.b2bking_user_shipping_payment_methods_container_content_override_select');"));
  assert.ok(registrationFieldChoicesInitializer.includes("const select = document.querySelector('.b2bking_custom_field_settings_metabox_bottom_field_type_select');"));
  assert.ok(!userShippingPaymentInitializer.includes('let selectedValue ='));
  assert.ok(!registrationFieldChoicesInitializer.includes('let selectedValue ='));
});


const userRegistrationActionsInitializer = source
  .split('/* USER REGISTRATION DATA - APPROVE REJECT */')[1]
  .split('updateAddToBilling();')[0];

test('user registration approval, rejection, deactivation and download use immutable request references', () => {
  assert.equal((userRegistrationActionsInitializer.match(/const datavar = \{/g) || []).length, 4);
  assert.ok(!userRegistrationActionsInitializer.includes('var datavar ='));
  assert.ok(userRegistrationActionsInitializer.includes('const attachment = this.value;'));
  assert.ok(!userRegistrationActionsInitializer.includes('let attachment ='));
});


const registrationDownloadHandler = source
  .split("addNativeDelegatedHandler('click', '.b2bking_user_registration_user_data_container_element_download'")[1]
  .split('updateAddToBilling();')[0];
const billingVisibilityInitializer = source
  .split('function updateAddToBilling(){')[1]
  .split('// show hide Registration Role Automatic Approval')[0];

test('registration downloads and billing visibility use immutable URL and DOM references', () => {
  for (const declaration of [
    "const responseUrl = typeof response === 'string' ? response.trim() : '';",
    'const url = responseUrl;',
    "const a = document.createElement('a');",
    "const fileName = url.split(/[?#]/)[0].split('/').pop() || 'attachment';"
  ]) {
    assert.ok(registrationDownloadHandler.includes(declaration));
  }
  assert.ok(!registrationDownloadHandler.includes('var responseUrl ='));
  assert.ok(!registrationDownloadHandler.includes('var url ='));
  assert.ok(!registrationDownloadHandler.includes('var a ='));
  assert.ok(!registrationDownloadHandler.includes('var fileName ='));
  assert.ok(billingVisibilityInitializer.includes("const select = document.getElementById('b2bking_custom_field_billing_connection_metabox_select');"));
  assert.ok(!billingVisibilityInitializer.includes('let billingConnectionSelected ='));
});


const automaticApprovalVisibilityInitializer = source
  .split('function showHideAutomaticApprovalGroup(){')[1]
  .split('// show hide multiple roles selector')[0];
const multipleRolesVisibilityInitializer = source
  .split('function showHideMultipleRolesSelector(){')[1]
  .split('// Tools')[0];
const priceImportBatchHandler = source
  .split("addNativeDelegatedHandler('click', '.b2bking_price_import_batch_button'")[1]
  .split('// On clicking download price list')[0];

test('role visibility and price import use immutable selector and flow references', () => {
  assert.ok(automaticApprovalVisibilityInitializer.includes("const select = document.querySelector('.b2bking_custom_role_settings_metabox_container_element_select');"));
  assert.ok(multipleRolesVisibilityInitializer.includes("const select = document.querySelector('.b2bking_custom_field_settings_metabox_top_column_registration_role_select');"));
  assert.ok(!automaticApprovalVisibilityInitializer.includes('let selectedValue ='));
  assert.ok(!multipleRolesVisibilityInitializer.includes('let selectedValue ='));
  for (const declaration of [
    "const method = this.dataset.method;",
    "const page = this.closest('.b2bking_price_import_page');",
    "const flows = Array.from(page.querySelectorAll('.b2bking_price_import_flow'));",
    "const flow = flows.find(function(item) {",
    "return item.dataset.method === method;"
  ]) {
    assert.ok(priceImportBatchHandler.includes(declaration));
  }
  assert.ok(!priceImportBatchHandler.includes("$(this)"));
  assert.ok(!priceImportBatchHandler.includes('page.find('));
  assert.ok(!priceImportBatchHandler.includes('let method ='));
  assert.ok(!priceImportBatchHandler.includes('let page ='));
  assert.ok(!priceImportBatchHandler.includes('let flow ='));
});


const bulkAccountActionsInitializer = source
  .split('// On clicking set all users to group')[1]
  .split('// On clicking update b2bking user data (registration data)')[0];

test('bulk account actions use immutable request object references', () => {
  assert.equal((bulkAccountActionsInitializer.match(/const datavar = \{/g) || []).length, 5);
  assert.ok(!bulkAccountActionsInitializer.includes('var datavar ='));
  for (const action of [
    "action: 'b2bkingbulksetusers'",
    "action: 'b2bkingbulksetcategory'",
    "action: 'b2bkingbulksetsubaccounts'",
    "action: 'b2bkingbulksetsubaccountsregular'",
    "action: 'b2bkingtransfersubaccounts'"
  ]) {
    assert.ok(bulkAccountActionsInitializer.includes(action));
  }
});


const registrationDataUpdateHandler = source
  .split("addNativeDelegatedHandler('click', '#b2bking_update_registration_data_button'")[1]
  .split('// on clicking "add tier" in the product page')[0];

test('registration data update uses immutable form and checkbox references', () => {
  for (const declaration of [
    "const fields = document.getElementById('b2bking_admin_user_fields_string')?.value || '';",
    "const fieldsArray = fields.split(',');",
    'const datavar = {',
    "const key = 'field_' + item;",
    "const checkboxInputs = document.querySelectorAll('input[name=\"b2bking_custom_field_' + item + '[]\"]');"
  ]) {
    assert.ok(registrationDataUpdateHandler.includes(declaration));
  }
  assert.ok(!registrationDataUpdateHandler.includes('var fields ='));
  assert.ok(!registrationDataUpdateHandler.includes('var fieldsArray ='));
  assert.ok(!registrationDataUpdateHandler.includes('var datavar ='));
  assert.ok(!registrationDataUpdateHandler.includes('let key ='));
  assert.ok(!registrationDataUpdateHandler.includes('var checkboxInputs ='));
  assert.ok(registrationDataUpdateHandler.includes('let value;'));
  assert.ok(!registrationDataUpdateHandler.includes('var value;'));
});


const productTierVariationHandlers = source
  .split('// on clicking "add tier" in the product page')[1]
  .split('// print user registration data')[0];

test('product tier and variation row handlers create fields with native DOM', () => {
  assert.equal((productTierVariationHandlers.match(/const groupId =/g) || []).length, 3);
  assert.ok(productTierVariationHandlers.includes("parent.querySelector('.b2bking_groupid')"));
  assert.ok(productTierVariationHandlers.includes("parent.querySelector('.b2bking_variationid')"));
  const productFieldRowHelper = source
    .split('function insertB2BKingProductFieldRow')[1]
    .split('// on clicking "add tier" in the product page')[0];
  assert.ok(productFieldRowHelper.includes("document.createElement('span')"));
  assert.ok(productFieldRowHelper.includes("document.createElement('input')"));
  assert.ok(productFieldRowHelper.includes("parent.before(wrapper)"));
  assert.ok(productTierVariationHandlers.includes("'b2bking_group_' + groupId + '_' + variationId + '_pricetiers_quantity[]'"));
  assert.ok(!productTierVariationHandlers.includes('var groupId ='));
  assert.ok(!productTierVariationHandlers.includes('var variationId ='));
  assert.ok(productTierVariationHandlers.includes("const do_variation_action = document.querySelector('select.variation_actions')?.value || '';"));
});


const bulkOrderShortcodeHandler = source
  .split("// on clicking BULK ORDER Form Shortcodes button")[1]
  .split("/* registration fields on click quick edit PLACEHOLDER */")[0];

test('bulk order shortcode copy uses native DOM traversal and click', () => {
  assert.ok(bulkOrderShortcodeHandler.includes("this.closest('li')"));
  assert.ok(bulkOrderShortcodeHandler.includes("shortcodeRow.querySelector('.roleid')"));
  assert.ok(bulkOrderShortcodeHandler.includes("document.getElementById('b2bking_copied_rform')?.click()"));
  assert.ok(!bulkOrderShortcodeHandler.includes('$('));
});

const registrationShortcodeHandler = source
  .split("// on clicking Registration Form Shortcodes button")[1]
  .split("// on clicking BULK ORDER Form Shortcodes button")[0];

test('registration shortcode controls use native DOM traversal and values', () => {
  assert.ok(registrationShortcodeHandler.includes("this.closest('li')"));
  assert.ok(registrationShortcodeHandler.includes("shortcodeRow.querySelector('.roleid')"));
  assert.ok(registrationShortcodeHandler.includes("shortcodeRow.querySelector('.b2bking_rshortcode_form')"));
  assert.ok(registrationShortcodeHandler.includes("document.getElementById('b2bking_copied_rform')?.click()"));
  assert.ok(registrationShortcodeHandler.includes('if (this.checked)'));
  assert.ok(registrationShortcodeHandler.includes('shortcodeInput.value = shortcode'));
  assert.ok(!registrationShortcodeHandler.includes('$('));
});

const bulkVariationPriceHandler = source
  .split("addNativeDelegatedHandler('change', '.wc-metaboxes-wrapper #field_to_edit'")[1]
  .split('// print user registration data')[0];

test('bulk variation price action uses immutable prompt and parsed value snapshots', () => {
  for (const declaration of [
    'const value = prompt(woocommerce_admin_meta_boxes_variations.i18n_enter_a_value);',
    "const values = do_variation_action.split('_');",
    'const regularsale = values[1];',
    'const productid = values[4];',
    'const groupid = values[6];'
  ]) {
    assert.ok(bulkVariationPriceHandler.includes(declaration));
  }
  assert.ok(!bulkVariationPriceHandler.includes('var value ='));
  assert.ok(!bulkVariationPriceHandler.includes('var values ='));
  assert.ok(!bulkVariationPriceHandler.includes('var regularsale ='));
  assert.ok(!bulkVariationPriceHandler.includes('var productid ='));
  assert.ok(!bulkVariationPriceHandler.includes('var groupid ='));
});


const printRegistrationDataHandler = source
  .split("addNativeDelegatedHandler('click', '#b2bking_print_user_data'")[1]
  .split('// on click Select all')[0];

test('bulk variation request and registration print snapshots use immutable references', () => {
  assert.ok(bulkVariationPriceHandler.includes('const datavar = {'));
  assert.ok(!bulkVariationPriceHandler.includes('var datavar ='));
  assert.ok(printRegistrationDataHandler.includes("const printContents = document.getElementById('b2bking_registration_data_container').innerHTML;"));
  assert.ok(printRegistrationDataHandler.includes('const originalContents = document.body.innerHTML;'));
  assert.ok(!printRegistrationDataHandler.includes('var printContents ='));
  assert.ok(!printRegistrationDataHandler.includes('var originalContents ='));
  assert.ok(printRegistrationDataHandler.includes('document.body.innerHTML = printContents;'));
  assert.ok(printRegistrationDataHandler.includes('document.body.innerHTML = originalContents;'));
});


const sortableTypeInitializer = source
  .split('function enable_sortable_type(type){')[1]
  .split("if (parseInt(jQuery('.post-type-b2bking_custom_field').length)")[0];

test('admin list sorting uses immutable row, table and request snapshots', () => {
  for (const declaration of [
    "const cols    =   jQuery(currentItem).children('td:visible').length + 1;",
    'const post_type           =   type;',
    'const tbodyElement = this;',
    "const order               =   jQuery('#the-list').sortable('serialize');",
    'const queryString = { "action": "b2bking_update_sort_menu_order", "security": b2bking.security, "post_type" : post_type, "order" : order};'
  ]) {
    assert.ok(sortableTypeInitializer.includes(declaration));
  }
  assert.ok(!sortableTypeInitializer.includes('var cols'));
  assert.ok(!sortableTypeInitializer.includes('var post_type'));
  assert.ok(!sortableTypeInitializer.includes('var $tbody'));
  assert.ok(!sortableTypeInitializer.includes('var order'));
  assert.ok(!sortableTypeInitializer.includes('var queryString'));
  assert.ok(sortableTypeInitializer.includes('const previousRows = previousSortRowsByTbody.get(tbodyElement) || [];'));
  assert.ok(!sortableTypeInitializer.includes('var previousRows ='));
});


const sortableRecoveryInitializer = source
  .split('function enable_sortable_type(type){')[1]
  .split('/* registration fields opacity */')[0];
const registrationFieldOpacityInitializer = source
  .split('function set_registration_fields_opacity(){')[1]
  .split("addNativeDelegatedHandler('change', '.b2bking_switch_input'")[0];

test('admin sorting recovery and registration opacity use immutable DOM snapshots', () => {
  assert.ok(sortableRecoveryInitializer.includes('const previousRows = previousSortRowsByTbody.get(tbodyElement) || [];'));
  assert.ok(!sortableRecoveryInitializer.includes('var previousRows ='));
  assert.ok(sortableRecoveryInitializer.includes('previousRows.forEach(function(row)'));
  assert.ok(sortableRecoveryInitializer.includes('rowsFragment.appendChild(row)'));
  assert.ok(sortableRecoveryInitializer.includes('tbodyElement.appendChild(rowsFragment)'));
  assert.ok(registrationFieldOpacityInitializer.includes("document.querySelectorAll('tr.type-b2bking_custom_field"));
  assert.ok(registrationFieldOpacityInitializer.includes("row.querySelector('.b2bking_status .b2bking_switch_input')"));
  assert.ok(registrationFieldOpacityInitializer.includes("row.style.opacity = checkbox && checkbox.checked ? '1' : '0.45';"));
  assert.ok(!registrationFieldOpacityInitializer.includes('$('));
  assert.ok(!registrationFieldOpacityInitializer.includes('let row ='));
  assert.ok(!registrationFieldOpacityInitializer.includes('let checkbox ='));
});


const registrationStatusToggleHandler = source
  .split("addNativeDelegatedHandler('change', '.b2bking_switch_input'")[1]
  .split("addNativeDelegatedHandler('change', '.b2bking_switch_input_required'")[0];

test('registration status toggle preserves immutable request and rollback snapshots', () => {
  assert.equal((registrationStatusToggleHandler.match(/const datavar = \{/g) || []).length, 2);
  assert.ok(registrationStatusToggleHandler.includes('enabled: this.checked,'));
  assert.ok(registrationStatusToggleHandler.includes('const checkbox = this;'));
  assert.ok(registrationStatusToggleHandler.includes('const previousEnabled = !datavar.enabled;'));
  assert.ok(registrationStatusToggleHandler.includes("this.parentElement?.parentElement?.parentElement?.querySelector('.type-b2bking_rule .post-state')"));
  assert.ok(!registrationStatusToggleHandler.includes('var datavar ='));
  assert.ok(!registrationStatusToggleHandler.includes('var checkbox ='));
  assert.ok(!registrationStatusToggleHandler.includes('var previousEnabled ='));
  assert.ok(!registrationStatusToggleHandler.includes('let poststate ='));
  assert.ok(registrationStatusToggleHandler.includes('checkbox.checked = previousEnabled;'));
  assert.ok(!registrationStatusToggleHandler.includes('$('));
});


const requiredStatusToggleHandler = source
  .split("addNativeDelegatedHandler('change', '.b2bking_switch_input_required'")[1]
  .split('// on clicking Registration Form Shortcodes button')[0];

test('registration status success timers and required-field rollback use immutable snapshots', () => {
  assert.equal((registrationStatusToggleHandler.match(/const current_time = Date.now\(\);/g) || []).length, 2);
  assert.ok(!registrationStatusToggleHandler.includes('let current_time ='));
  assert.ok(requiredStatusToggleHandler.includes('const datavar = {'));
  assert.ok(requiredStatusToggleHandler.includes('enabled: this.checked,'));
  assert.ok(requiredStatusToggleHandler.includes('const checkbox = this;'));
  assert.ok(requiredStatusToggleHandler.includes('const previousRequired = !datavar.enabled;'));
  assert.ok(!requiredStatusToggleHandler.includes('var datavar ='));
  assert.ok(!requiredStatusToggleHandler.includes('var checkbox ='));
  assert.ok(!requiredStatusToggleHandler.includes('var previousRequired ='));
  assert.ok(requiredStatusToggleHandler.includes('checkbox.checked = previousRequired;'));
  assert.ok(requiredStatusToggleHandler.includes("checkbox.parentElement?.parentElement?.querySelector('.b2bking_preview .required')"));
  assert.ok(!requiredStatusToggleHandler.includes('$('));
});


const shortcodeModalHandlers = source
  .split('// on clicking Registration Form Shortcodes button')[1]
  .split('/* registration fields on click quick edit PLACEHOLDER */')[0];

test('registration and bulk-order shortcode modals use native copy references', () => {
  assert.equal(shortcodeModalHandlers.split('const roleIdInput =').length - 1, 2);
  assert.equal(shortcodeModalHandlers.split('const buildId =').length - 1, 2);
  assert.equal(shortcodeModalHandlers.split('const copyText = document.getElementById(buildId);').length - 1, 2);
  assert.ok(shortcodeModalHandlers.split("this.closest('li')").length - 1 >= 2);
  assert.equal(shortcodeModalHandlers.split("document.getElementById('b2bking_copied_rform')?.click()").length - 1, 2);
  assert.ok(!shortcodeModalHandlers.includes('$('));
  assert.ok(!shortcodeModalHandlers.includes('var copyText ='));
  assert.ok(!shortcodeModalHandlers.includes('let roleIdInput ='));
  assert.ok(!shortcodeModalHandlers.includes('let buildId ='));
});


const placeholderQuickEditHandler = source
  .split("addNativeDelegatedHandler('click', '.b2bking_edit_icon_hover_placeholder'")[1]
  .split('// save placeholder text on focusout')[0];
const placeholderPreviewHandler = source
  .split("addNativeDelegatedHandler('input', '.b2bking_edit_placeholder_input'")[1]
  .split('function save_placeholder_text(element){')[0];
const placeholderEnterHandler = source
  .split("addNativeDelegatedHandler('keypress', '.b2bking_edit_placeholder_input'")[1]
  .split("addNativeDelegatedHandler('input', '.b2bking_edit_placeholder_input'")[0];

test('placeholder quick edit uses immutable initial DOM snapshots', () => {
  for (const declaration of [
    'const row = this.parentElement;',
    "const startingtextfield = row.querySelector('.b2bking_text');",
    "const edittextinput = row.querySelector('.b2bking_edit_placeholder_input');",
    'const startingtext = startingtextfield.textContent;'
  ]) {
    assert.ok(placeholderQuickEditHandler.includes(declaration));
  }
  assert.ok(placeholderPreviewHandler.includes('const row = this.parentElement.parentElement;'));
  assert.ok(!placeholderQuickEditHandler.includes('let row ='));
  assert.ok(!placeholderQuickEditHandler.includes('let startingtextfield ='));
  assert.ok(!placeholderQuickEditHandler.includes('let edittextinput ='));
  assert.ok(!placeholderQuickEditHandler.includes('let startingtext ='));
  assert.ok(!placeholderPreviewHandler.includes('let row ='));
});


const placeholderSaveFunction = source
  .split('function save_placeholder_text(element){')[1]
  .split('/* registration fields on click quick edit ROLE */')[0];

test('placeholder preview and save use immutable DOM references', () => {
  assert.ok(placeholderPreviewHandler.includes("const previewinput = row.querySelector('.b2bking_field_preview input');"));
  assert.ok(placeholderPreviewHandler.includes('previewinput.placeholder = this.value;'));
  assert.ok(!placeholderPreviewHandler.includes('let newtext ='));
  assert.ok(!placeholderPreviewHandler.includes('let previewinput ='));
  for (const declaration of [
    'const row = element.parentElement;',
    "const startingtextfield = row.querySelector('.b2bking_text');",
    "const edittextinput = row.querySelector('.b2bking_edit_placeholder_input');"
  ]) {
    assert.ok(placeholderSaveFunction.includes(declaration));
  }
  assert.ok(placeholderSaveFunction.includes('const startingtext = startingtextfield.textContent;'));
  assert.ok(placeholderSaveFunction.includes('const editedtext = edittextinput.value;'));
});


test('placeholder save keeps immutable text and request snapshots for failure recovery', () => {
  assert.ok(placeholderSaveFunction.includes('const startingtext = startingtextfield.textContent;'));
  assert.ok(placeholderSaveFunction.includes('const editedtext = edittextinput.value;'));
  assert.ok(placeholderSaveFunction.includes('const datavar = {'));
  assert.ok(!placeholderSaveFunction.includes('let startingtext ='));
  assert.ok(!placeholderSaveFunction.includes('let editedtext ='));
  assert.ok(!placeholderSaveFunction.includes('var datavar ='));
  assert.ok(placeholderSaveFunction.includes('startingtextfield.textContent = startingtext;'));
  assert.ok(placeholderSaveFunction.includes('edittextinput.value = editedtext;'));
});


const roleQuickEditOpenHandler = source
  .split("addNativeDelegatedHandler('click', '.b2bking_edit_icon_hover_role'")[1]
  .split('// save label text on focusout, eand on enter')[0];
const roleQuickEditCloseHandler = source
  .split("addNativeDelegatedHandler('focusout', '.b2bking_edit_role_input'")[1]
  .split("addNativeDelegatedHandler('keypress', '.b2bking_edit_role_input'")[0];

test('role quick edit open and close use immutable DOM references', () => {
  for (const declaration of [
    'const row = this.parentElement;',
    "const startingtextfield = row.querySelector('.b2bking_text');",
    "const edittextinput = row.querySelector('.b2bking_edit_role_input');"
  ]) {
    assert.ok(roleQuickEditOpenHandler.includes(declaration));
  }
  assert.ok(roleQuickEditCloseHandler.includes('const row = this.parentElement;'));
  assert.ok(roleQuickEditCloseHandler.includes("const startingtextfield = row.querySelector('.b2bking_text');"));
  assert.ok(!roleQuickEditOpenHandler.includes('let row ='));
  assert.ok(!roleQuickEditOpenHandler.includes('let startingtextfield ='));
  assert.ok(!roleQuickEditOpenHandler.includes('let edittextinput ='));
  assert.ok(!roleQuickEditCloseHandler.includes('let row ='));
  assert.ok(!roleQuickEditCloseHandler.includes('let startingtextfield ='));
});


const roleSaveHandler = source
  .split("addNativeDelegatedHandler('change', '.b2bking_edit_role_input'")[1]
  .split('/* registration fields on click quick edit LABEL */')[0];

test('role save uses immutable selected role and rollback request snapshots', () => {
  for (const declaration of [
    'const newrole = roleSelect.value;',
    'const selectedOption = roleSelect.options[roleSelect.selectedIndex];',
    "const previousRoleText = roleText ? roleText.textContent : '';",
    'const roleSelect = this;',
    'const datavar = {'
  ]) {
    assert.ok(roleSaveHandler.includes(declaration));
  }
  for (const oldDeclaration of [
    'let newrole =',
    'let newtext =',
    'var previousRoleText =',
    'var roleSelect =',
    'var datavar ='
  ]) {
    assert.ok(!roleSaveHandler.includes(oldDeclaration));
  }
  assert.ok(roleSaveHandler.includes("roleSelect.style.display = 'block';"));
});


const roleFocusoutHandler = source
  .split("addNativeDelegatedHandler('focusout', '.b2bking_edit_role_input'")[1]
  .split("addNativeDelegatedHandler('keypress', '.b2bking_edit_role_input'")[0];
const roleEnterHandler = source
  .split("addNativeDelegatedHandler('keypress', '.b2bking_edit_role_input'")[1]
  .split("addNativeDelegatedHandler('change', '.b2bking_edit_role_input'")[0];
const labelQuickEditOpenHandler = source
  .split("addNativeDelegatedHandler('click', '.b2bking_edit_icon_hover_label'")[1]
  .split('// save label text on focusout, eand on enter')[0];

test('role close and label edit handlers use immutable DOM snapshots', () => {
  assert.ok(roleFocusoutHandler.includes("const edittextinput = row.querySelector('.b2bking_edit_role_input');"));
  assert.ok(!roleFocusoutHandler.includes('let edittextinput ='));
  assert.ok(roleEnterHandler.includes('const code = e.keyCode || e.which;'));
  assert.ok(!roleEnterHandler.includes('var code ='));
  for (const declaration of [
    'const row = this.parentElement;',
    "const startingtextfield = row.querySelector('.b2bking_text');",
    "const edittextinput = row.querySelector('.b2bking_edit_label_input');"
  ]) {
    assert.ok(labelQuickEditOpenHandler.includes(declaration));
  }
  assert.ok(!labelQuickEditOpenHandler.includes('let row ='));
  assert.ok(!labelQuickEditOpenHandler.includes('let startingtextfield ='));
  assert.ok(!labelQuickEditOpenHandler.includes('let edittextinput ='));
});


const labelQuickEditPreviewHandler = source
  .split("addNativeDelegatedHandler('input', '.b2bking_edit_label_input'")[1]
  .split('// on click duplicate')[0];

test('label quick edit uses immutable source text and live-preview snapshots', () => {
  assert.ok(labelQuickEditOpenHandler.includes('const startingtext = startingtextfield.textContent;'));
  assert.ok(!labelQuickEditOpenHandler.includes('let startingtext ='));
  for (const declaration of [
    'const row = this.parentElement.parentElement;',
    "const previewinput = row.querySelector('.b2bking_field_preview .b2bking_label_text_preview');"
  ]) {
    assert.ok(labelQuickEditPreviewHandler.includes(declaration));
  }
  assert.ok(!labelQuickEditPreviewHandler.includes('let row ='));
  assert.ok(!labelQuickEditPreviewHandler.includes('let newtext ='));
  assert.ok(!labelQuickEditPreviewHandler.includes('let previewinput ='));
});


const saveLabelTextFunction = source
  .split('function save_label_text(element){')[1]
  .split('function show_success_toast(text){')[0];

test('label save uses immutable DOM and text snapshots for failure recovery', () => {
  for (const declaration of [
    'const row = element.parentElement;',
    "const startingtextfield = row.querySelector('.b2bking_text');",
    "const edittextinput = row.querySelector('.b2bking_edit_label_input');",
    'const startingtext = startingtextfield.textContent;',
    'const editedtext = edittextinput.value;'
  ]) {
    assert.ok(saveLabelTextFunction.includes(declaration));
  }
  for (const name of ['row', 'startingtextfield', 'edittextinput', 'startingtext', 'editedtext']) {
    assert.ok(!saveLabelTextFunction.includes('let ' + name + ' ='));
  }
  assert.ok(saveLabelTextFunction.includes('startingtextfield.textContent = startingtext;'));
  assert.ok(saveLabelTextFunction.includes("startingtextfield.style.display = 'none';"));
  assert.ok(saveLabelTextFunction.includes('edittextinput.value = editedtext;'));
  assert.ok(saveLabelTextFunction.includes("edittextinput.style.display = 'block';"));
});


const labelEnterKeyHandler = source
  .split("addNativeDelegatedHandler('keypress', '.b2bking_edit_label_input'")[1]
  .split('// on click duplicate')[0];
const duplicateLabelHandler = source
  .split("addNativeDelegatedHandler('click', '.b2bking_duplicate_icon_hover_label'")[1]
  .split('function save_label_text(element){')[0];

test('role rollback, label Enter and label requests use immutable references', () => {
  assert.equal((roleSaveHandler.match(/const roleRow = roleSelect.parentElement;/g) || []).length, 1);
  assert.ok(!roleSaveHandler.includes('var roleRow ='));
  assert.ok(labelEnterKeyHandler.includes('const code = e.keyCode || e.which;'));
  assert.ok(!labelEnterKeyHandler.includes('var code ='));
  assert.ok(duplicateLabelHandler.includes('const datavar = {'));
  assert.ok(saveLabelTextFunction.includes('const datavar = {'));
  assert.ok(!duplicateLabelHandler.includes('var datavar ='));
  assert.ok(!saveLabelTextFunction.includes('var datavar ='));
});


const toolbarStatusToggleHandlers = source
  .split("addNativeDelegatedHandler('click', '.b2bking_toolbar_enable'")[1]
  .split('function clear_all_checkboxes(){')[0];
const toolbarSearchHandler = source
  .split("addNativeDelegatedHandler('input', '.b2bking_searchbar_input'")[1]
  .split('// toolbar settings open tab')[0];
const toolbarOutsideClickHandler = source
  .split('// Hide toolbar settings on outside click.')[1]
  .split('// on click on number of posts per page')[0];
const postsPerPageHandler = source
  .split("addNativeDelegatedHandler('click', '.b2bking_show_per_page_number'")[1]
  .split('// Clear search button.')[0];

test('bulk toolbar and pagination settings use immutable DOM and input snapshots', () => {
  assert.equal((toolbarStatusToggleHandlers.match(/const status =/g) || []).length, 2);
  assert.ok(!toolbarStatusToggleHandlers.includes('let status ='));
  assert.ok(toolbarSearchHandler.includes("const searchInput = document.getElementById('post-search-input');"));
  assert.ok(!toolbarSearchHandler.includes('let text ='));
  assert.ok(toolbarOutsideClickHandler.includes('const target = event.target instanceof Element ? event.target : null;'));
  assert.ok(!toolbarOutsideClickHandler.includes('var target ='));
  assert.ok(postsPerPageHandler.includes('const value = parseInt(this.textContent, 10);'));
  assert.ok(!postsPerPageHandler.includes('let value ='));
});


const customerChangeHandler = source
  .split("const customerUserSelect = document.getElementById('customer_user');")[1]
  .split('// on document load, also get and set the current customer')[0];
const postsPerPagePreferenceHandler = source
  .split("addNativeDelegatedHandler('click', '.b2bking_show_per_page_number'")[1]
  .split('// Clear search button.')[0];
const dashboardRefreshHandler = source
  .split("addNativeDelegatedHandler('click', '#b2bking_refresh_data_container'")[1]
  .split('// backend pricing save customer when searching in backend orders')[0];

test('toolbar counts and order preference requests use immutable snapshots', () => {
  assert.ok(source.includes('const selectedcount = get_selected_count();'));
  assert.ok(!source.includes('let selectedcount = get_selected_count();'));
  assert.ok(postsPerPagePreferenceHandler.includes('const datavar = {'));
  assert.ok(dashboardRefreshHandler.includes('const datavar = {'));
  assert.ok(!postsPerPagePreferenceHandler.includes('var datavar ='));
  assert.ok(!dashboardRefreshHandler.includes('var datavar ='));
  assert.ok(customerChangeHandler.includes("customerUserSelect.addEventListener('change', function(){"));
  assert.ok(customerChangeHandler.includes('const customer = this.value;'));
  assert.ok(!customerChangeHandler.includes('$(this).val()'));
  assert.ok(customerChangeHandler.includes('const datavar = {'));
  assert.ok(!customerChangeHandler.includes('let customer ='));
  assert.ok(!customerChangeHandler.includes('var datavar ='));
  assert.ok(customerChangeHandler.includes('customer: customer'));
});


const initialOrderCustomerSync = source
  .split('// on document load, also get and set the current customer')[1]
  .split('// Initialize user selector with AJAX search')[0];

test('initial order customer synchronization uses immutable customer and request snapshots', () => {
  assert.ok(initialOrderCustomerSync.includes('const customeruser = customerUserSelect && customerUserSelect.classList.contains(\'wc-customer-search\')'));
  assert.ok(initialOrderCustomerSync.includes('? customerUserSelect.value'));
  assert.ok(initialOrderCustomerSync.includes('const datavar = {'));
  assert.ok(!initialOrderCustomerSync.includes('var customeruser ='));
  assert.ok(!initialOrderCustomerSync.includes('var datavar ='));
  assert.ok(initialOrderCustomerSync.includes('if (customeruser !== undefined)'));
});


const userSelectorChangeHandler = source
  .split("userSelector.addEventListener('change', function() {")[1]
  .split('// Initialize content selector with AJAX search')[0];
const contentSelectorInitializer = source
  .split('if (contentSelector) {')[1]
  .split('// Function to initialize offer product selectors')[0];

test('dynamic rule user/content selectors use immutable selected IDs and DOM references', () => {
  assert.ok(source.includes("userSelector.addEventListener('change', function() {"));
  assert.ok(userSelectorChangeHandler.includes('Array.from(this.selectedOptions, function(option) {'));
  assert.ok(userSelectorChangeHandler.includes("document.getElementById('b2bking_rule_select_who_replaced')"));
  assert.ok(!userSelectorChangeHandler.includes('$(this).val()'));
  for (const declaration of [
    "const rulesContainer = document.getElementById('b2bking_rule_select_applies_replaced_container');",
    "const toggleButton = document.createElement('button');",
    "rulesContainer.prepend(toggleButton);",
    'const searchTypes = [];',
    "document.getElementById('search_products')?.checked",
    "document.getElementById('search_categories')?.checked",
    "document.getElementById('search_tags')?.checked",
    "document.getElementById('search_brands')?.checked",
    'contentSelector.addEventListener(\'change\', function() {',
    'Array.from(this.selectedOptions, function(option) {',
    "document.getElementById('b2bking_rule_select_applies_replaced')"
  ]) {
    assert.ok(contentSelectorInitializer.includes(declaration));
  }
  assert.ok(!contentSelectorInitializer.includes('var rulesContainer ='));
  assert.ok(!contentSelectorInitializer.includes('var toggleButton ='));
  assert.ok(!contentSelectorInitializer.includes('$rulesContainer'));
  assert.ok(!contentSelectorInitializer.includes('$toggleButton'));
  assert.ok(!contentSelectorInitializer.includes('var searchTypes ='));
  assert.ok(!contentSelectorInitializer.includes('var selectedIds ='));
  assert.ok(source.includes('function setDynamicRuleElementsVisibility(selector, isVisible) {'));
  assert.ok(source.includes("const contentSelector = document.getElementById('b2bking_content_selector');"));
  assert.ok(source.includes("element.style.display = isVisible ? '' : 'none';"));
  assert.ok(contentSelectorInitializer.includes("this.setAttribute('title', b2bking.switch_to_text || 'Switch to text input');"));
  assert.ok(!contentSelectorInitializer.includes('.hide('));
  assert.ok(!contentSelectorInitializer.includes('.show('));
  assert.ok(contentSelectorInitializer.includes('let isTextMode = false;'));
  assert.ok(!contentSelectorInitializer.includes('var isTextMode ='));
});


const tagBrandExclusivityHandler = source
  .split("addNativeDelegatedHandler('change', '#search_tags, #search_brands'")[1]
  .split('// Refresh search when checkboxes change')[0];

test('tag/brand mutual exclusion uses native checkbox access and rollback snapshots', () => {
  for (const declaration of [
    'const currentCheckbox = this;',
    "currentCheckbox.id === 'search_tags' ? 'search_brands' : 'search_tags'",
    'const previousCurrentChecked = !currentCheckbox.checked;',
    'const previousOtherChecked = otherCheckbox ? otherCheckbox.checked : false;',
    'currentCheckbox.checked = previousCurrentChecked;',
    'otherCheckbox.checked = previousOtherChecked;',
    "const message = currentCheckbox.id === 'search_brands'"
  ]) {
    assert.ok(tagBrandExclusivityHandler.includes(declaration));
  }
  assert.ok(!tagBrandExclusivityHandler.includes('$(this)'));
  assert.ok(!tagBrandExclusivityHandler.includes('$other'));
  assert.ok(!tagBrandExclusivityHandler.includes('.prop('));
  assert.ok(!tagBrandExclusivityHandler.includes(".is(':checked')"));
  assert.ok(tagBrandExclusivityHandler.includes('restoreBrandSettingCheckboxes();'));
  assert.ok(tagBrandExclusivityHandler.includes('function restoreBrandSettingCheckboxes()'));
  assert.ok(tagBrandExclusivityHandler.includes("$.post(ajaxurl, {"));
});


const contentSearchRefreshHandler = source
  .split("addNativeDelegatedHandler('change', '.b2bking_content_search_types input[type=\"checkbox\"]'")[1]
  .split('}\n\t\t\n\t\t// Function to initialize offer product selectors')[0];
const offerProductSelectorInitializer = offerProductSelectorsSource
  .split('window.b2bkingInitializeOfferProductSelectors = function(helpers) {')[1]
  .split('\n\t};')[0];

test('shared admin script delegates Offer selector setup with explicit helper dependencies', () => {
  assert.ok(source.includes('function initializeOfferProductSelectors() {'));
  assert.ok(source.includes('window.b2bkingInitializeOfferProductSelectors({'));
  assert.ok(source.includes('requestTransport: b2bkingAdminSelect2Transport,'));
  assert.ok(source.includes('showRequestError: showB2BKingAdminRequestError,'));
  assert.ok(source.includes('calculateTotals: offerCalculateTotals'));
  assert.equal(source.includes("$('.b2bking_offer_product_selector_modern').each(function()"), false);
});

test('content search and modern offer selectors use immutable input references', () => {
  assert.ok(contentSearchRefreshHandler.includes("const searchInput = $('.select2-search__field');"));
  assert.ok(!contentSearchRefreshHandler.includes('var searchInput ='));
  for (const declaration of [
    'const $selector = $(this);',
    "const $container = $selector.closest('.b2bking_offer_product_selector_container');",
    "const $textInput = $container.siblings('.b2bking_offer_item_name');",
    'const existingValue = $textInput.val();'
  ]) {
    assert.ok(offerProductSelectorInitializer.includes(declaration));
  }
  for (const name of ['$selector', '$container', '$textInput', 'existingValue']) {
    assert.ok(!offerProductSelectorInitializer.includes('var ' + name + ' ='));
  }
  assert.ok(offerProductSelectorInitializer.includes('let isTextMode = false;'));
});


test('offer Select2 initialization uses immutable toggle, results and selection snapshots', () => {
  for (const declaration of [
    "const $inputContainer = $container.closest('.b2bking_offer_input_container');",
    "const $toggleButton = $('<button type=\"button\" class=\"b2bking-toggle-input\"",
    'const results = data.data.map(function(item) {',
    'const data = e.params.data;',
    "const $option = $selector.find('option[value=\"' + data.id + '\"]');"
  ]) {
    assert.ok(offerProductSelectorInitializer.includes(declaration));
  }
  assert.ok(!offerProductSelectorInitializer.includes('var $inputContainer ='));
  assert.ok(!offerProductSelectorInitializer.includes('var results ='));
  assert.ok(!offerProductSelectorInitializer.includes('var data ='));
  assert.ok(!offerProductSelectorInitializer.includes('var $option ='));
  assert.ok(offerProductSelectorInitializer.includes('let isTextMode = false;'));
});


const offerProductSelectionHandlers = offerProductSelectorInitializer
  .split('// Handle when options are selected from AJAX results')[1]
  .split('// Pre-populate if text input has a value')[0];

test('offer product selection handlers use immutable product and price snapshots', () => {
  for (const declaration of [
    "const $priceInput = $selector.closest('.b2bking_offer_line_number').find('.b2bking_offer_item_price');",
    "const $qtyInput = $selector.closest('.b2bking_offer_line_number').find('.b2bking_offer_item_quantity');",
    'const selectedIds = $(this).val();',
    "const $selectedOption = $(this).find('option:selected');",
    "const price = $selectedOption.data('price');"
  ]) {
    assert.ok(offerProductSelectionHandlers.includes(declaration));
  }
  assert.ok(!offerProductSelectionHandlers.includes('var $priceInput ='));
  assert.ok(!offerProductSelectionHandlers.includes('var $qtyInput ='));
  assert.ok(!offerProductSelectionHandlers.includes('var selectedIds ='));
  assert.ok(!offerProductSelectionHandlers.includes('var $selectedOption ='));
  assert.ok(!offerProductSelectionHandlers.includes('var price ='));
});


const offerProductChangeHandler = offerProductSelectorInitializer
  .split("$selector.on('change', function() {")[1]
  .split('// Pre-populate if text input has a value')[0];
const offerProductPrepopulationHandler = offerProductSelectorInitializer
  .split('// Pre-populate if text input has a value')[1];

test('offer selector prepopulation keeps mutable search state block-scoped', () => {
  assert.ok(offerProductSelectorInitializer.includes('let isTextMode = false;'));
  assert.ok(!offerProductSelectorInitializer.includes('var isTextMode ='));
  assert.ok(offerProductChangeHandler.includes("const $priceInput = $selector.closest('.b2bking_offer_line_number').find('.b2bking_offer_item_price');"));
  assert.ok(!offerProductChangeHandler.includes('var $priceInput ='));
  assert.ok(offerProductPrepopulationHandler.includes("const productId = existingValue.replace('product_', '');"));
  assert.ok(offerProductPrepopulationHandler.includes('let matchingProduct = null;'));
  assert.ok(offerProductPrepopulationHandler.includes('for (let i = 0; i < response.data.length; i++) {'));
  assert.ok(!offerProductPrepopulationHandler.includes('var productId ='));
  assert.ok(!offerProductPrepopulationHandler.includes('var matchingProduct ='));
  assert.ok(!offerProductPrepopulationHandler.includes('for (var i ='));
});


const offerSelectorObserverInitializer = source
  .split('// Re-initialize selectors when offer rows are inserted')[1]
  .split('// Group price collapse show/hide toggles')[0];
const groupHeaderToggleHandler = source
  .split("// Group price collapse show/hide toggles")[1]
  .split('// Expand / Collapse all groups within the nearest scope')[0];
const expandAllGroupsHandler = source
  .split("addNativeDelegatedHandler('click', '.b2bking-expand-all'")[1]
  .split("addNativeDelegatedHandler('click', '.b2bking-collapse-all'")[0];

test('offer prepopulation and group controls use immutable DOM references with a mutable observer flag', () => {
  assert.ok(offerProductPrepopulationHandler.includes('const newOption = new Option('));
  assert.ok(offerProductSelectorInitializer.includes("const $toggleButton = $inputContainer.find('.b2bking-toggle-input');"));
  assert.ok(!offerProductPrepopulationHandler.includes('var newOption ='));
  assert.ok(!offerProductSelectorInitializer.includes('var $toggleButton = $inputContainer'));
  assert.ok(offerSelectorObserverInitializer.includes('let hasNewOfferRow = false;'));
  assert.ok(!offerSelectorObserverInitializer.includes('var hasNewOfferRow ='));
  assert.ok(groupHeaderToggleHandler.includes("const container = this.closest('.b2bking-group-pricing-container');"));
  assert.ok(groupHeaderToggleHandler.includes("container.classList.toggle('collapsed');"));
  assert.ok(groupHeaderToggleHandler.includes("container.querySelector('.b2bking-group-content')"));
  assert.ok(groupHeaderToggleHandler.includes('jQuery(content).slideToggle(300)'));
  assert.ok(groupHeaderToggleHandler.includes('container.dataset.groupId'));
  assert.ok(!groupHeaderToggleHandler.includes('$(this)'));
  assert.ok(expandAllGroupsHandler.includes('const scope = b2bkingGetScope(this);'));
  assert.ok(expandAllGroupsHandler.includes("scope.querySelectorAll('.b2bking-group-pricing-container')"));
  assert.ok(expandAllGroupsHandler.includes("container.classList.remove('collapsed')"));
  assert.ok(expandAllGroupsHandler.includes("content.style.display = '';"));
  assert.ok(!expandAllGroupsHandler.includes('$(this)'));
  assert.ok(!expandAllGroupsHandler.includes('.show('));
});


const collapseAllGroupsHandler = source
  .split("addNativeDelegatedHandler('click', '.b2bking-collapse-all'")[1]
  .split('// Restore saved states on load AND after WooCommerce loads variation panels')[0];

test('collapse-all group pricing handler uses native DOM visibility controls', () => {
  assert.ok(collapseAllGroupsHandler.includes('const scope = b2bkingGetScope(this);'));
  assert.ok(collapseAllGroupsHandler.includes("scope.querySelectorAll('.b2bking-group-pricing-container')"));
  assert.ok(collapseAllGroupsHandler.includes("container.classList.add('collapsed')"));
  assert.ok(collapseAllGroupsHandler.includes("content.style.display = 'none';"));
  assert.ok(!collapseAllGroupsHandler.includes('$(this)'));
  assert.ok(!collapseAllGroupsHandler.includes('.hide('));
});


test('group pricing state restoration uses native DOM and preserves the WooCommerce lifecycle hook', () => {
  const restoreHandler = source
    .split('function b2bkingRestoreGroupStates() {')[1]
    .split('b2bkingRestoreGroupStates();')[0];
  assert.ok(restoreHandler.includes("document.querySelectorAll('.b2bking-group-pricing-container')"));
  assert.ok(restoreHandler.includes('container.dataset.groupId'));
  assert.ok(restoreHandler.includes("container.classList.add('collapsed')"));
  assert.ok(restoreHandler.includes("content.style.display = 'none';"));
  assert.ok(!restoreHandler.includes('$('));
  assert.ok(source.includes(".on('woocommerce_variations_loaded.b2bkingRestoreGroupStates', b2bkingRestoreGroupStates)"));
});

test('registration profile fields distinguish mutable values from immutable input references', () => {
  assert.ok(registrationDataUpdateHandler.includes('const values = {};'));
  assert.ok(registrationDataUpdateHandler.includes('values[input.dataset.optionIndex] = input.value;'));
  assert.ok(registrationDataUpdateHandler.includes('let value;'));
  assert.ok(registrationDataUpdateHandler.includes("const input = document.querySelector('input[name=\"b2bking_custom_field_' + item + '\"]');"));
  assert.ok(registrationDataUpdateHandler.includes("const textarea = document.querySelector('textarea[name=\"b2bking_custom_field_' + item + '\"]');"));
  assert.ok(registrationDataUpdateHandler.includes("let errordetails = response.length > 9 ? response.slice(9).slice(0, -7) : '';"));
  assert.ok(!registrationDataUpdateHandler.includes('var values ='));
  assert.ok(!registrationDataUpdateHandler.includes('var value;'));
  assert.ok(!registrationDataUpdateHandler.includes('var input ='));
  assert.ok(!registrationDataUpdateHandler.includes('var textarea ='));
  assert.ok(!registrationDataUpdateHandler.includes('var errordetails ='));
});


test('placeholder Enter handler uses an immutable key code and offer selector mode remains mutable', () => {
  assert.ok(placeholderEnterHandler.includes('const code = e.keyCode || e.which;'));
  assert.ok(!placeholderEnterHandler.includes('var code ='));
  assert.ok(offerProductSelectorInitializer.includes('let isTextMode = false;'));
  assert.ok(!offerProductSelectorInitializer.includes('var isTextMode ='));
  assert.ok(offerProductSelectorInitializer.includes('isTextMode = false;'));
  assert.ok(offerProductSelectorInitializer.includes('isTextMode = true;'));
});


test('reports chart keeps a single mutable chart reference across its two plots', () => {
  assert.ok(reportsChartInitializer.includes("let chart = new Chartist.Line('.campaign', {"));
  assert.ok(reportsChartInitializer.includes("chart = new Chartist.Line('.campaign2', {"));
  assert.ok(reportsChartInitializer.includes('chart = [chart];'));
  assert.ok(!reportsChartInitializer.includes('var chart ='));
  assert.equal((reportsChartInitializer.match(/let chart =/g) || []).length, 1);
});


test('dashboard chart series use one mutable binding per period-dependent value', () => {
  for (const declaration of ['let labelsdraw;', 'let seriesdrawb2b;', 'let seriesdrawb2c;']) {
    assert.ok(dashboardChartInitializer.includes(declaration));
    assert.equal(dashboardChartInitializer.split(declaration).length - 1, 1);
  }
  for (const name of ['labelsdraw', 'seriesdrawb2b', 'seriesdrawb2c']) {
    assert.ok(!dashboardChartInitializer.includes('var ' + name + ' ='));
  }
  assert.ok(dashboardChartInitializer.includes("let chart = new Chartist.Line('.campaign', {"));
  assert.ok(dashboardChartInitializer.includes('chart = [chart];'));
  assert.ok(!dashboardChartInitializer.includes('var chart ='));
});


test('admin navigation page lists and CSS asset map are immutable configuration references', () => {
  assert.ok(source.includes("const availableposts = ['b2bking_conversation'"));
  assert.ok(source.includes("const pages_have_assets = ['group_rules_pro'"));
  assert.ok(source.includes('const page_css_assets = {'));
  assert.ok(!source.includes('var availableposts ='));
  assert.ok(!source.includes('var pages_have_assets ='));
  assert.ok(!source.includes('var page_css_assets ='));
  assert.ok(source.includes('availableposts.includes('));
  assert.ok(source.includes('pages_have_assets.includes('));
  assert.ok(source.includes('const cssFile = page_css_assets[switchto];'));
});


test('admin module event and offer observer state uses block-scoped bindings', () => {
  for (const declaration of [
    'let b2bkingOfferProductSelectorObserver = null;',
    'let b2bkingAdminEventsController = null;',
    'let b2bkingAdminPageGeneration = 0;',
    'const b2bkingAdminPageTimeouts = new Set();'
  ]) {
    assert.ok(source.includes(declaration));
  }
  for (const name of ['b2bkingOfferProductSelectorObserver', 'b2bkingAdminEventsController', 'b2bkingAdminPageGeneration', 'b2bkingAdminPageTimeouts']) {
    assert.ok(!source.includes('var ' + name + ' ='));
  }
});


test('report and rule queue module state uses mutable block-scoped bindings', () => {
  for (const declaration of [
    'let last_reports_loading_time = 0;',
    'let latest_reports_data = null;',
    'let rules_in_queue = 0;',
    'let last_toast_success_fired_time = Date.now();'
  ]) {
    assert.ok(source.includes(declaration));
  }
  for (const name of ['last_reports_loading_time', 'latest_reports_data', 'rules_in_queue', 'last_toast_success_fired_time']) {
    assert.ok(!source.includes('var ' + name + ' ='));
  }
  assert.ok(source.includes('rules_in_queue++;'));
  assert.ok(source.includes('rules_in_queue--;'));
  assert.ok(source.includes('latest_reports_data = data;'));
});


test('admin navigation module state uses mutable block-scoped bindings', () => {
  for (const declaration of [
    'let page_slug = b2bking.pageslug;',
    "let old_page_slug = 'none';",
    'let b2bkingPageSwitchRequestId = 0;',
    'let b2bkingPageSwitchRequest = null;'
  ]) {
    assert.ok(source.includes(declaration));
  }
  for (const name of ['page_slug', 'old_page_slug', 'b2bkingPageSwitchRequestId', 'b2bkingPageSwitchRequest']) {
    assert.ok(!source.includes('var ' + name + ' ='));
  }
  assert.ok(source.includes('page_slug = new_page_slug;'));
  assert.ok(source.includes('old_page_slug = page_slug;'));
  assert.ok(source.includes('++b2bkingPageSwitchRequestId'));
  assert.ok(source.includes('b2bkingPageSwitchRequest = pageSwitchRequest;'));
});


test('admin navigation timer and reports request state uses mutable bindings', () => {
  for (const declaration of [
    'let b2bkingPageSwitchLoadingTimer = null;',
    'let b2bkingPageSwitchCssTimer = null;',
    'let b2bkingPageSwitchRenderTimer = null;',
    'let b2bkingReportsDataRequest = null;'
  ]) {
    assert.ok(source.includes(declaration));
  }
  for (const name of ['b2bkingPageSwitchLoadingTimer', 'b2bkingPageSwitchCssTimer', 'b2bkingPageSwitchRenderTimer', 'b2bkingReportsDataRequest']) {
    assert.ok(!source.includes('var ' + name + ' ='));
  }
  assert.ok(source.includes('b2bkingPageSwitchLoadingTimer = null;'));
  assert.ok(source.includes('b2bkingPageSwitchCssTimer = null;'));
  assert.ok(source.includes('b2bkingPageSwitchRenderTimer = null;'));
  assert.ok(source.includes('b2bkingReportsDataRequest = reportsRequest;'));
});


const adminToolbarHtmlInitializer = source
  .split('// toolbar')[1]
  .split('const regformsvg =')[0];

test('admin toolbar and searchbar HTML snapshots use immutable bindings', () => {
  assert.ok(adminToolbarHtmlInitializer.includes('const toolbarhtml = b2bking.toolbarhtml;'));
  assert.ok(adminToolbarHtmlInitializer.includes('const searchbarhtml = b2bking.searchbarhtml;'));
  assert.ok(!adminToolbarHtmlInitializer.includes('let toolbarhtml ='));
  assert.ok(!adminToolbarHtmlInitializer.includes('let searchbarhtml ='));
  assert.equal((adminToolbarHtmlInitializer.match(/jQuery\(toolbarhtml\)/g) || []).length, 0);
  assert.equal((adminToolbarHtmlInitializer.match(/jQuery\(searchbarhtml\)/g) || []).length, 0);
});


test('reports request uses immutable filter and parsed-response references', () => {
  for (const declaration of [
    "const customers = document.getElementById('b2bking_reports_days_select')?.value;",
    "const firstday = document.querySelector('.b2bking_reports_date_input_from')?.value || '';",
    "const lastday = document.querySelector('.b2bking_reports_date_input_to')?.value || '';",
    "const data = response.split('*');",
    'const parsedArrays = {};'
  ]) {
    assert.ok(reportsRequestInitializer.includes(declaration));
  }
  for (const name of ['customers', 'firstday', 'lastday', 'data', 'parsedArrays']) {
    assert.ok(!reportsRequestInitializer.includes('let ' + name + ' ='));
    assert.ok(!reportsRequestInitializer.includes('var ' + name + ' ='));
  }
  assert.ok(reportsRequestInitializer.includes('parsedArrays[index] = JSON.parse(data[index]);'));
  for (const declaration of [
    'const labels = parsedArrays[0];',
    'const grosssalestotal = parsedArrays[1];',
    'const netsalestotal = parsedArrays[2];',
    'const ordernumbers = parsedArrays[3];',
    'const gross_sales_wc = data[4];',
    'const net_total_wc = data[5];',
    'const order_number = data[6];',
    'const items_purchased = data[7];',
    'const average_order_value = data[8];',
    'const refund_amount = data[9];',
    'const coupons_amount = data[10];',
    'const shipping_charges = data[11];'
  ]) {
    assert.ok(reportsRequestInitializer.includes(declaration));
  }

});


const reportExportFunction = source
  .split('function create_download_report(format){')[1]
  .split("addNativeDelegatedHandler('click', '.b2bking_reports_link'")[0];

test('report export uses immutable source and parsed report arrays while retaining mutable row HTML', () => {
  for (const declaration of [
    'const data = latest_reports_data;',
    'const labels = JSON.parse(data[0]);',
    'const grosssalestotal = JSON.parse(data[1]);',
    'const netsalestotal = JSON.parse(data[2]);',
    'const ordernumbers = JSON.parse(data[3]);',
    'const itemnumbers = JSON.parse(data[12]);',
    'const refunds = JSON.parse(data[13]);',
    'const coupons = JSON.parse(data[14]);',
    'const shipping = JSON.parse(data[15]);',
    "const filen = 'report-'+reportFromDate+'-to-'+reportToDate;"
  ]) {
    assert.ok(reportExportFunction.includes(declaration));
  }
  assert.ok(reportExportFunction.includes("let row = '<tr>';"));
  assert.ok(reportExportFunction.includes("row += '<td>' + item + '</td>';"));
  for (const name of ['data', 'labels', 'grosssalestotal', 'netsalestotal', 'ordernumbers']) {
    assert.ok(!reportExportFunction.includes('let ' + name + ' ='));
  }
});


const variableStockVisibilityInitializer = source
  .split('function quantityseparatestockvariable(){')[1]
  .split('// separate stock simple')[0];
const simpleStockVisibilityInitializer = source
  .split('function quantityseparatestocksimple(){')[1]
  .split("addNativeDelegatedHandler('click', '#b2bking_clear_caches_button'")[0];
const subaccountTransferHandler = source
  .split('// On clicking transfer subaccounts')[1]
  .split('// On clicking update b2bking user data (registration data)')[0];

test('stock visibility and subaccount feedback use immutable value snapshots', () => {
  for (const declaration of [
    'const val = this.value;',
    'const id = this.id || \'\';',
    "const fieldnr = id.split('_')[3];"
  ]) {
    assert.ok(variableStockVisibilityInitializer.includes(declaration));
  }
  assert.ok(simpleStockVisibilityInitializer.includes("const stockSelect = document.getElementById('_separate_stock_quantities_b2b');"));
  assert.ok(subaccountTransferHandler.includes('const message = response && response.data && response.data.message ? response.data.message'));
  assert.ok(!variableStockVisibilityInitializer.includes('let val ='));
  assert.ok(!variableStockVisibilityInitializer.includes('let id ='));
  assert.ok(!variableStockVisibilityInitializer.includes('let fieldnr ='));
  assert.ok(!simpleStockVisibilityInitializer.includes('let val ='));
  assert.ok(!subaccountTransferHandler.includes('let message ='));
});



const dynamicRuleValidationHandler = source
  .split("// Value Condition Error - show discount everywhere")[1]
  .split("// initialize multiple products / categories selector as Select2")[0];

test('dynamic rule validation uses native DOM reads and condition traversal', () => {
  assert.ok(dynamicRuleValidationHandler.includes("document.getElementById('b2bking_rule_select_what')"));
  assert.ok(dynamicRuleValidationHandler.includes("showEverywhereCheckbox.checked"));
  assert.ok(dynamicRuleValidationHandler.includes("document.querySelectorAll('.b2bking_rule_condition_container')"));
  assert.ok(dynamicRuleValidationHandler.includes("conditionContainer.querySelector('.b2bking_dynamic_rule_condition_number')"));
  assert.ok(dynamicRuleValidationHandler.includes("conditionContainer.querySelector('.b2bking_dynamic_rule_condition_name')"));
  assert.ok(dynamicRuleValidationHandler.includes("e.preventDefault()"));
  assert.ok(!/jQuery\(|\$\(/.test(dynamicRuleValidationHandler));
});

const b2cSpecialGroupSettingsHandler = source
  .split("addNativeDelegatedHandler('click', '.b2bking_b2c_special_group_container_save_settings_button'")[1]
  .split('// settings have changed, you should save them')[0];

test('B2C special group settings uses an immutable request object reference', () => {
  assert.ok(b2cSpecialGroupSettingsHandler.includes('const datavar = {'));
  assert.ok(!b2cSpecialGroupSettingsHandler.includes('let datavar ='));
  assert.ok(!b2cSpecialGroupSettingsHandler.includes('var datavar ='));
  assert.ok(b2cSpecialGroupSettingsHandler.includes("const name = checkbox.getAttribute('name') || undefined;"));
  assert.ok(b2cSpecialGroupSettingsHandler.includes("datavar[name] = checkbox.checked ? 1 : 0;"));
  assert.doesNotMatch(b2cSpecialGroupSettingsHandler, /\$\(this\)\.attr\('name'\)|\.is\(':checked'\)/);
});

test('reports export loader omits print and column-visibility extensions', () => {
  const exportLoader = productFormAdminSource
    .split("$load_b2bking_admin_export_assets = apply_filters(")[1]
    .split("if ( $is_b2bking_admin_screen ) {")[0];

  assert.ok(exportLoader.includes("if ( ! $is_b2bking_export_table_screen )"));
  assert.ok(exportLoader.includes("wp_enqueue_script('dataTablesButtonsPrint'"));
  assert.ok(exportLoader.includes("wp_enqueue_script('dataTablesButtonsColvis'"));
  assert.ok(exportLoader.includes("wp_enqueue_script('dataTablesButtonsHTML'"));
  assert.ok(exportLoader.includes("wp_enqueue_script('pdfmake'"));
});



test('admin navigation loader and timeout overlay use native DOM APIs', () => {
  const pageSwitch = source.split('window.page_switch = function(switchto, userid = 0, ruleid = 0){')[1].split('function initialize_elements')[0];
  assert.ok(source.includes("document.querySelector('.toplevel_page_b2bking')"));
  assert.ok(source.includes("updateCount.style.display = 'none'"));
  assert.ok(pageSwitch.includes("document.querySelectorAll('#b2bking_admin_overlay, .b2bkingpreloader')"));
  assert.ok(pageSwitch.includes('adminContent.prepend(overlay)'));
  assert.ok(pageSwitch.includes('adminOverlay.innerHTML = errorHtml'));
  assert.ok(pageSwitch.includes("this.textContent = 'Disabling...'"));
  assert.ok(pageSwitch.includes("document.body.classList.remove('post-php')"));
  assert.ok(pageSwitch.includes("document.body.classList.add('b2bking_page_not_initial')"));
  assert.ok(pageSwitch.includes("document.querySelectorAll('.toplevel_page_b2bking')"));
  assert.ok(pageSwitch.includes("window.scrollTo({ top: 0, behavior: 'auto' })"));
  assert.ok(!pageSwitch.includes('jQuery(this).css('));
  assert.ok(!pageSwitch.includes("jQuery('body')."));
});


test('admin back links are created and inserted with native DOM APIs', () => {
  const backLinkHelper = source
    .split('function insertAdminBackLink(selector, href, className) {')[1]
    .split('// Делегированная нативная обработка переходов')[0];

  assert.ok(backLinkHelper.includes("document.querySelectorAll(selector)"));
  assert.ok(backLinkHelper.includes("document.createElement('a')"));
  assert.ok(backLinkHelper.includes("link.textContent = b2bking.goback_text"));
  assert.ok(backLinkHelper.includes("target.insertAdjacentElement('afterend', link)"));
  assert.ok(backLinkHelper.includes('nextElement.classList.contains(className)'));
  assert.ok(!backLinkHelper.includes('.after('));

  const navigation = source
    .split('const navigationActions = [')[1]
    .split('for (const action of navigationActions)')[0];

  assert.ok(navigation.includes('insertAdminBackLink('));
  assert.ok(!navigation.includes('.after('));

  const initialBackLinksStart = source.indexOf("insertAdminBackLink('.edit-php.post-type-b2bking_group");
  const initialBackLinksEnd = source.indexOf('function initialize_elements()', initialBackLinksStart);
  assert.notEqual(initialBackLinksStart, -1);
  assert.notEqual(initialBackLinksEnd, -1);
  const initialBackLinks = source.slice(initialBackLinksStart, initialBackLinksEnd);

  assert.ok(initialBackLinks.includes('b2bking_go_edit_fields'));
  assert.ok(!initialBackLinks.includes('.after('));
});


test('sortable page detection and dashboard failsafe use native DOM APIs', () => {
  const initializer = source
    .split('function initialize_on_b2bking_page_load(){')[1]
    .split('function dashboard_failsafe(){')[0];
  const failsafe = source
    .split('function dashboard_failsafe(){')[1]
    .split('function ')[0];

  assert.ok(initializer.includes("document.querySelector('.post-type-b2bking_custom_field, .b2bking_page_b2bking_custom_field')"));
  assert.ok(initializer.includes("document.querySelector('.post-type-b2bking_custom_role, .b2bking_page_b2bking_custom_role')"));
  assert.ok(initializer.includes("document.querySelector('.post-type-b2bking_quote_field, .b2bking_page_b2bking_quote_field')"));
  assert.ok(!initializer.includes("parseInt(jQuery('.post-type-b2bking_"));
  assert.ok(failsafe.includes("window.getComputedStyle(dashboardWrapper).display"));
  assert.ok(failsafe.includes("document.body.classList.contains('b2bking_page_b2bking_reports')"));
  assert.ok(failsafe.includes("dashboardWrapper.style.display = 'block'"));
  assert.ok(!failsafe.includes("jQuery('.b2bking_dashboard_page_wrapper')"));
});


test('dashboard and reports initialization use native DOM APIs', () => {
  const dashboard = source
    .split('// Dashboard / Reports may also be injected through the B2BKing AJAX page switch.')[1]
    .split('// toolbar')[0];
  const moduleInitialization = source
    .split('// init group rules pro module')[1]
    .split('function initialize_on_b2bking_page_load()')[0];

  assert.ok(dashboard.includes("document.querySelector('.b2bkingpreloader')"));
  assert.ok(dashboard.includes("document.getElementById('b2bking_admin_dashboard-css')"));
  assert.ok(dashboard.includes("document.createElement('link')"));
  assert.ok(dashboard.includes("chartistStylesheet.insertAdjacentElement('afterend', dashboardStylesheet)"));
  assert.ok(dashboard.includes("document.body.classList.contains('b2bking_page_b2bking_reports')"));
  assert.ok(dashboard.includes("document.querySelector('.b2bking_reports_page_wrapper')"));
  assert.ok(dashboard.includes("document.getElementById('b2bking_reports_link_thismonth')?.click()"));
  assert.ok(!dashboard.includes("jQuery('.b2bking_reports_page_wrapper')"));
  assert.ok(!dashboard.includes("jQuery('#b2bking_admin_dashboard-css')"));
  assert.ok(moduleInitialization.includes("document.querySelectorAll('#b2bking_group_rules_pro_main_container')"));
  assert.ok(moduleInitialization.includes("document.querySelectorAll('.b2bking-early-access-container')"));
  assert.ok(!moduleInitialization.includes("jQuery('#b2bking_group_rules_pro_main_container')"));
});


test('admin toolbar and shortcode fragments use native DOM insertion', () => {
  const insertion = source
    .split('// Insert server-rendered admin fragments without depending on jQuery DOM manipulation.')[1]
    .split('// init group rules pro module')[0];

  assert.ok(insertion.includes("document.createElement('template')"));
  assert.ok(insertion.includes('template.innerHTML = markup'));
  assert.ok(insertion.includes('template.content.cloneNode(true)'));
  assert.ok(insertion.includes('target.parentNode.insertBefore(fragment, target.nextSibling)'));
  assert.ok(insertion.includes('target.parentNode.insertBefore(fragment, target)'));
  assert.ok(insertion.includes("bodyClasses.contains('post-type-b2bking_rule')"));
  assert.ok(insertion.includes("insertAdminMarkup('.tablenav.top .tablenav-pages', toolbarhtml, 'before')"));
  assert.ok(insertion.includes("insertAdminMarkup('.tablenav.top .tablenav-pages', searchbarhtml, 'before')"));
  assert.ok(insertion.includes("insertAdminMarkup('.b2bking_registrationsettings_tab h2.block.header .content', registrationButton, 'after')"));
  assert.ok(insertion.includes("element.style.display = 'none'"));
  assert.ok(!insertion.includes('jQuery(toolbarhtml)'));
  assert.ok(!insertion.includes('jQuery(searchbarhtml)'));
  assert.ok(!insertion.includes('jQuery(toolbarhtml).insertBefore('));
  assert.ok(!insertion.includes('jQuery(searchbarhtml).insertBefore('));
  assert.ok(!insertion.includes('jQuery(registrationButton).insertAfter('));
});


test('report quick links keep date values in scope for all presets', () => {
  const quickLinks = source
    .split("addNativeDelegatedHandler('click', '.b2bking_reports_link'")[1]
    .split("addNativeDelegatedHandler('change', '.b2bking_reports_date_input'")[0];

  assert.ok(quickLinks.includes('let firstDay;'));
  assert.ok(quickLinks.includes('let lastDay;'));
  assert.equal((quickLinks.match(/firstDay = new Date/g) || []).length, 4);
  assert.equal((quickLinks.match(/lastDay = new Date/g) || []).length, 4);
  assert.ok(!quickLinks.includes('const firstDay ='));
  assert.ok(!quickLinks.includes('const lastDay ='));
});


test('quote field quick link is inserted with native DOM and duplicate protection', () => {
  const quoteLink = source
    .split('// Quote fields')[1]
    .split('// In admin emails')[0];

  assert.ok(quoteLink.includes("document.querySelectorAll('body.post-type-b2bking_quote_field .wrap a.page-title-action')"));
  assert.ok(quoteLink.includes("document.createElement('a')"));
  assert.ok(quoteLink.includes('link.href = b2bking.quote_fields_link'));
  assert.ok(quoteLink.includes('link.textContent = b2bking.view_quote_fields'));
  assert.ok(quoteLink.includes("target.insertAdjacentElement('afterend', link)"));
  assert.ok(quoteLink.includes('b2bking_view_quote_fields_link'));
  assert.ok(!quoteLink.includes('.after('));
});


test('registration and bulk-action request values use native DOM reads', () => {
  for (const declaration of [
    "user: document.getElementById('b2bking_user_registration_data_id')?.value || '',",
    "chosen_group: document.getElementById('b2bking_customergroup')?.value || '',",
    "chosen_option: document.getElementById('b2bking_categorybulk')?.value || '',",
    "option_first: document.getElementById('b2bking_set_user_subaccounts_first')?.value || '',"
  ]) {
    assert.ok(source.includes(declaration));
  }
  assert.ok(!source.includes("user: $('#b2bking_user_registration_data_id').val()"));
  assert.ok(!source.includes("chosen_group: $('#b2bking_customergroup').val()"));
  assert.ok(!source.includes("chosen_option: $('#b2bking_categorybulk').val()"));
  assert.ok(!source.includes("option_first: $('#b2bking_set_user_subaccounts_first').val()"));
});


test('subaccount bulk-action request values use native DOM reads', () => {
  for (const declaration of [
    "option_second: document.getElementById('b2bking_set_user_subaccounts_second')?.value || '',",
    "option_first: document.getElementById('b2bking_set_subaccounts_regular_input')?.value || '',",
    "option_first: document.getElementById('b2bking_transfer_subaccounts_from')?.value || '',",
    "option_second: document.getElementById('b2bking_transfer_subaccounts_to')?.value || '',"
  ]) {
    assert.ok(source.includes(declaration));
  }
  assert.ok(!source.includes("option_second: $('#b2bking_set_user_subaccounts_second').val()"));
  assert.ok(!source.includes("option_first: $('#b2bking_set_subaccounts_regular_input').val()"));
  assert.ok(!source.includes("option_first: $('#b2bking_transfer_subaccounts_from').val()"));
  assert.ok(!source.includes("option_second: $('#b2bking_transfer_subaccounts_to').val()"));
});


test('registration custom-field payload uses native DOM controls', () => {
  const handler = source
    .split("addNativeDelegatedHandler('click', '#b2bking_update_registration_data_button'")[1]
    .split('// on clicking "add tier" in the product page')[0];
  for (const declaration of [
    "const fields = document.getElementById('b2bking_admin_user_fields_string')?.value || '';",
    "userid: document.getElementById('b2bking_admin_user_id')?.value || '',",
    "group: document.getElementById('b2bking_customergroup')?.value || ''",
    "const checkboxInputs = document.querySelectorAll('input[name=\"b2bking_custom_field_' + item + '[]\"]');",
    "values[input.dataset.optionIndex] = input.value;",
    "const input = document.querySelector('input[name=\"b2bking_custom_field_' + item + '\"]');",
    "const textarea = document.querySelector('textarea[name=\"b2bking_custom_field_' + item + '\"]');",
    "value = input.value;",
    "value = textarea.value;"
  ]) {
    assert.ok(handler.includes(declaration), declaration);
  }
  assert.ok(handler.includes('checkboxInputs.forEach(function(input)'));
  assert.ok(!/\$\(|jQuery\(/.test(handler));
});


test('variation bulk-edit reads and pricing-row placement use native DOM', () => {
  const variationHandlers = source
    .split("// bulk edit variations")[1]
    .split("// print user registration data")[0];
  assert.ok(variationHandlers.includes("document.querySelector('select.variation_actions')?.value || ''"));
  assert.ok(!variationHandlers.includes("$( 'select.variation_actions' ).val()"));
  assert.ok(source.includes("const b2bPricingVariations = document.getElementById('b2bking_b2b_pricing_variations');"));
  assert.ok(source.includes("deleteAllOption.after(b2bPricingVariations)"));
});
test('product and variation rule shortcuts copy values with native DOM', () => {
  for (const id of [
    'b2bking_all_products_variations',
    'b2bking_all_simple_products_variations',
    'b2bking_all_variations_variations'
  ]) {
    assert.ok(source.includes("document.getElementById('b2bking_rule_select_applies_replaced').value = document.getElementById('" + id + "').value;"));
  }
  assert.ok(!source.includes("$('#b2bking_rule_select_applies_replaced').val("));
});


test('registration-field status refresh detects rule rows with native DOM', () => {
  assert.ok(source.includes("if (document.querySelector('.type-b2bking_rule')){"));
  assert.ok(!source.includes("jQuery('.type-b2bking_rule').length"));
});


test('admin header relocation uses native DOM', () => {
  assert.ok(source.includes("const adminHeaderBar = document.getElementById('b2bking_admin_header_bar');"));
  assert.ok(source.includes('wpBodyContent.prepend(adminHeaderBar)'));
  assert.ok(!source.includes("jQuery('#wpbody-content').prepend(jQuery('#b2bking_admin_header_bar').detach())"));
});
test('report export buttons are activated with native DOM clicks', () => {
  assert.ok(source.includes("document.querySelector('.buttons-csv')?.click()"));
  assert.ok(source.includes("document.querySelector('.buttons-pdf')?.click()"));
  assert.ok(!source.includes("$('.buttons-csv').click()"));
  assert.ok(!source.includes("$('.buttons-pdf').click()"));
});
test('offer access metabox detection uses native DOM', () => {
  assert.ok(source.includes("document.getElementById('b2bking_offer_access_metabox')"));
  assert.ok(!source.includes("$('#b2bking_offer_access_metabox').length"));
});


test('customer DataTables empty state and toolbar use native DOM', () => {
  assert.ok(source.includes("const customersTableElement = document.getElementById('b2bking_admin_customers_table');"));
  assert.ok(source.includes("customersTableElement.getAttribute('data-noproducts-img')"));
  assert.ok(source.includes("const emptyCell = customersTableElement.querySelector('tbody td.dataTables_empty');"));
  assert.ok(source.includes('emptyCell.replaceChildren()'));
  assert.ok(source.includes('emptyCell.append(emptyImage, emptyText)'));
  assert.ok(source.includes("lengthSelect.id = 'b2bking_dt_length_select'"));
  assert.ok(source.includes('customersTableInfo.prepend(lengthWrapper)'));
  assert.ok(source.includes("jQuery(customersTableElement).one('init.dt'"));
  assert.doesNotMatch(source, /jQuery\\(customersTableElement\\)\\.one\\('init\\.dt',[\\s\\S]*?\\},\\s*\\{\\s*once:\\s*true\\s*\\}\\s*\\);/, 'jQuery.one() already registers a one-time handler');
  assert.ok(!source.includes("const $lengthSelect = $('<select id=\"b2bking_dt_length_select\""));
});
test('customer DataTables column visibility menu uses native DOM', () => {
  assert.ok(source.includes("const menu = document.getElementById('b2bking_dt_colvis_menu');"));
  assert.ok(source.includes('const title = col.header().textContent.trim();'));
  assert.ok(source.includes("const item = document.createElement('button');"));
  assert.ok(source.includes('menu.append(item)'));
  assert.ok(!source.includes("const $menu = $('#b2bking_dt_colvis_menu').empty()"));
});

test('AJAX admin page rendering uses native DOM insertion and visibility updates', () => {
  const pageSwitch = source
    .split('window.page_switch = function(switchto, userid = 0, ruleid = 0){')[1]
    .split('function initialize_elements')[0];

  assert.ok(pageSwitch.includes("document.getElementById('wpbody-content')"));
  assert.ok(pageSwitch.includes("document.createElement('template')"));
  assert.ok(pageSwitch.includes('adminContent.replaceChildren('));
  assert.ok(pageSwitch.includes('customersPageTemplate.content.cloneNode(true)'));
  assert.ok(pageSwitch.includes('dashboardPreloader.after(dashboardPageTemplate.content.cloneNode(true))'));
  assert.ok(pageSwitch.includes("document.getElementById('b2bking_admin_overlay')?.remove()"));
  assert.ok(pageSwitch.includes("element.removeAttribute('style')"));
  assert.ok(pageSwitch.includes("jQuery(document).trigger('b2bking_ajax_page_loaded')"));
  assert.doesNotMatch(pageSwitch, /jQuery\('#wpbody-content'\)\.(?:html|prepend)/);
  assert.doesNotMatch(pageSwitch, /jQuery\('#b2bking_admin_overlay'\)\.remove\(\)/);
  assert.doesNotMatch(pageSwitch, /jQuery\('\.b2bkingpreloader'\)\.after/);
});

test('admin AJAX content reload uses native DOM for overlay and page replacement', () => {
  const reload = source
    .split('function ajax_page_reload(){')[1]
    .split("addNativeDelegatedHandler('click', '.b2bking_logged_out_special_group_container_save_settings_button'")[0];

  assert.ok(reload.includes("document.getElementById('wpbody-content')"));
  assert.ok(reload.includes("document.createElement('template')"));
  assert.ok(reload.includes('adminContent.prepend(overlayTemplate.content.cloneNode(true))'));
  assert.ok(reload.includes('adminContent.replaceChildren(pageTemplate.content.cloneNode(true))'));
  assert.ok(reload.includes("document.getElementById('b2bking_admin_overlay')?.remove()"));
  assert.ok(reload.includes("jQuery(document).trigger('b2bking_ajax_page_loaded')"));
  assert.doesNotMatch(reload, /jQuery\('#wpbody-content'\)\.(?:prepend|html)/);
  assert.doesNotMatch(reload, /jQuery\('#b2bking_admin_overlay'\)\.remove\(\)/);
});
