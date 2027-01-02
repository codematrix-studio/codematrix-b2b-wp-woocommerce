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

const reports = section(
  adminSource,
  "function reports_set_chart(preload = 'yes'){",
  "addNativeDelegatedHandler('click', '#b2bking_export_report_button'"
);
const phpHandler = section(
  phpSource,
  'function codematrix_b2b_reports_get_data992(){',
  'public function codematrix_b2b_clear_rules_caches(){'
);

test('reports response errors release the request, hide the loader, restore opacity and notify', () => {
  const helper = section(
    reports,
    'const reportResponseError = function(error) {',
    '\n\t\t\t};'
  );
  assert.ok(helper.includes('b2bkingReportsDataRequest = null;'));
  assert.ok(helper.includes("document.querySelectorAll('.b2bking_reports_icon_loader').forEach"));
  assert.ok(helper.includes("document.querySelectorAll('.ct-charts, #b2bking_reports_first_row, #b2bking_reports_second_row').forEach"));
  assert.ok(helper.includes("showB2BKingAdminRequestError('Reports data request', error || b2bking.error)"));
});

test('WordPress JSON error objects are rejected before split or chart DOM updates', () => {
  const typeCheck = reports.indexOf("if (typeof response !== 'string')");
  const split = reports.indexOf("const data = response.split('*')");
  const htmlUpdate = reports.indexOf("document.querySelectorAll('.b2bking_reports_gross_sales, .b2bking_total_b2b_sales_today')");
  assert.ok(typeCheck !== -1 && split !== -1 && htmlUpdate !== -1);
  assert.ok(typeCheck < split && split < htmlUpdate);

  const errorBranch = section(
    reports,
    "if (typeof response !== 'string')",
    '\n\t\t\t\t\tconst data = response.split',
  );
  assert.ok(errorBranch.includes('reportResponseError((response && response.data) || b2bking.error);'));
  assert.ok(errorBranch.includes('return;'));
  assert.ok(!errorBranch.includes('drawReportsSalesChart'));
});

test('short report responses are rejected before any chart or summary DOM update', () => {
  const branch = section(
    reports,
    "if (data.length < 16)",
    '\n\t\t\t\t\tconst parsedArrays = {};',
  );
  assert.ok(branch.includes('reportResponseError(b2bking.error);'));
  assert.ok(branch.includes('return;'));
  assert.ok(!branch.includes("$('.b2bking_reports_net_sales').html"));
});

test('all chart and export JSON segments are parsed and checked as arrays before rendering', () => {
  const required = [
    'parsedArrays[index] = JSON.parse(data[index])',
    'if (!Array.isArray(parsedArrays[index]))',
    'throw new Error',
    'reportResponseError(error);',
    'const labels = parsedArrays[0];',
    'const grosssalestotal = parsedArrays[1];',
    'const netsalestotal = parsedArrays[2];',
    'const ordernumbers = parsedArrays[3];'
  ];
  for (const token of required) {
    assert.ok(reports.includes(token), 'Expected report response validation token: ' + token);
  }

  const arrayParse = reports.indexOf('[0, 1, 2, 3, 12, 13, 14, 15].forEach');
  const domUpdate = reports.indexOf("document.querySelectorAll('.b2bking_reports_gross_sales, .b2bking_total_b2b_sales_today')");
  assert.ok(arrayParse !== -1 && domUpdate !== -1 && arrayParse < domUpdate);
});

test('valid report data updates summary values, chart data and the export snapshot after validation', () => {
  assert.ok(reports.includes("document.querySelectorAll('.b2bking_reports_gross_sales, .b2bking_total_b2b_sales_today').forEach((element) => { element.innerHTML = gross_sales_wc; });"));
  assert.ok(reports.includes("document.querySelectorAll('.b2bking_reports_net_sales').forEach((element) => { element.innerHTML = net_total_wc; });"));
  assert.ok(reports.includes('drawReportsSalesChart(labels, netsalestotal, ordernumbers, grosssalestotal);'));
  assert.ok(reports.includes('latest_reports_data = data;'));
  assert.ok(reports.includes('b2bkingReportsDataRequest = null;'));
});

test('report requests retain page-generation guards and separate transport-failure handling', () => {
  assert.ok(reports.includes('!isCurrentAdminPage(requestGeneration, requestController)'));
  assert.ok(reports.includes('b2bkingReportsDataRequest !== reportsRequest'));
  assert.ok(reports.includes("reportsRequest.fail(function(xhr, status, error)"));
  assert.ok(reports.includes("showB2BKingAdminRequestError('Reports data request', error || status)"));
});

test('PHP reports endpoint returns JSON errors and emits the expected delimited report payload on success', () => {
  assert.ok(phpHandler.includes("check_ajax_referer( 'b2bking_security_nonce', 'security' )"));
  assert.ok(phpHandler.includes('wp_send_json_error('));
  assert.ok(phpHandler.includes('current_user_can('));
  assert.ok(phpHandler.includes("echo $labels.'*'.$grosssalestotal.'*'.$netsalestotal.'*'.$ordernumbers"));
  assert.ok(phpHandler.includes(".'*'.$shippingtotal"));
});
