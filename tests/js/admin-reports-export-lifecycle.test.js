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
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, 'Expected section end: ' + endMarker);
  return source.slice(start, end);
}

const reportsRequest = section(
  "function reports_set_chart(preload = 'yes'){",
  "addNativeDelegatedHandler('click', '#b2bking_export_report_button'"
);
const exportClick = section(
  "addNativeDelegatedHandler('click', '#b2bking_export_report_button', function(){",
  'function create_download_report(format){'
);

test('report export snapshot starts unavailable until a valid response is received', () => {
  assert.match(source, /let latest_reports_data = null;/);
  assert.doesNotMatch(source, /let latest_reports_data = '';/);
});

test('starting a new report request invalidates the previous export snapshot before aborting old work', () => {
  const invalidate = reportsRequest.indexOf('latest_reports_data = null;');
  const abortPrevious = reportsRequest.indexOf('b2bkingReportsDataRequest.abort();');
  const request = reportsRequest.indexOf('const reportsRequest = $.post(');

  assert.ok(invalidate !== -1 && abortPrevious !== -1 && request !== -1);
  assert.ok(invalidate < abortPrevious && invalidate < request);
});

test('export button rejects missing or incomplete report data before opening the format dialog', () => {
  const guard = exportClick.indexOf('if (!Array.isArray(latest_reports_data) || latest_reports_data.length < 16)');
  const notification = exportClick.indexOf("showB2BKingAdminRequestError('Reports export', b2bking.error)");
  const dialog = exportClick.indexOf('Swal.fire({');

  assert.ok(guard !== -1 && notification !== -1 && dialog !== -1);
  assert.ok(guard < notification && notification < dialog);
  assert.match(exportClick, /return;/);
});

test('export format validator rechecks report data in case a new filter request starts while the dialog is open', () => {
  const validator = exportClick.indexOf('inputValidator: (value) => {');
  const dataGuard = exportClick.indexOf('if (!Array.isArray(latest_reports_data) || latest_reports_data.length < 16)', validator);
  const csvExport = exportClick.indexOf("create_download_report('csv')", validator);
  const pdfExport = exportClick.indexOf("create_download_report('pdf')", validator);

  assert.ok(validator !== -1 && dataGuard > validator);
  assert.ok(csvExport > dataGuard && pdfExport > dataGuard);
  assert.match(exportClick.slice(dataGuard, csvExport), /return b2bking\.error;/);
});

test('only the validated report response replaces the export snapshot', () => {
  const arrayValidation = reportsRequest.indexOf('[0, 1, 2, 3, 12, 13, 14, 15].forEach');
  const snapshotUpdate = reportsRequest.indexOf('latest_reports_data = data;');
  const invalidResponseGuard = reportsRequest.indexOf("if (typeof response !== 'string')");

  assert.ok(invalidResponseGuard !== -1 && arrayValidation > invalidResponseGuard);
  assert.ok(snapshotUpdate > arrayValidation);
  assert.match(reportsRequest, /if \(!Array\.isArray\(parsedArrays\[index\]\)\)/);
});


test('report export keeps its DataTable instance local to the export function', () => {
  assert.doesNotMatch(source, /^\\s*var reportstable;\\s*$/m);
  assert.match(source, /const reportstable = jQuery\\('#b2bking_admin_reports_export_table'\\)\\.DataTable\\(/);
  assert.match(source, /reportstable\\.destroy\\(\\);/);
});
