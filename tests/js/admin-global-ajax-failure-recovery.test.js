'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../admin/assets/js/adminglobal.js'),
  'utf8'
);

function section(startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Expected section start: ' + startMarker);
  const end = source.indexOf(endMarker, start);
  assert.notEqual(end, -1, 'Expected section end: ' + endMarker);
  return source.slice(start, end);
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
  const code = section("var crmIcon = target.closest('#b2bking_admin_customers_table .b2bking-crm-icon')", "var searchToggle = target.closest('#b2bking_dt_search_toggle')");
  assert.match(code, /var crmPopup = Swal\.getPopup\(\)/);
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
  assert.match(code, /#b2bking_group_rule_pro_editor_main_container/);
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
  assert.match(code, /#b2bking_dynamic_rule_pro_editor_main_container/);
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
  const code = section('var reportsRequest = $.post(ajaxurl, datavar, function(response){', "addNativeDelegatedHandler('click', '#b2bking_export_report_button'");
  assert.match(code, /reportsRequest\.fail\(function\(xhr, status, error\)/);
  assert.match(code, /!isCurrentAdminPage\(requestGeneration, requestController\)/);
  assert.match(code, /b2bkingReportsDataRequest !== reportsRequest/);
  assert.match(code, /b2bkingReportsDataRequest = null/);
  assert.match(code, /showB2BKingAdminRequestError\('Reports data request'/);
});
