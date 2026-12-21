'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const crmHubSource = fs.readFileSync(
  path.resolve(__dirname, '../../admin/assets/js/crm-hub-admin.js'),
  'utf8'
);

function section(startMarker, endMarker) {
  const start = crmHubSource.indexOf(startMarker);
  assert.notEqual(start, -1, 'Expected section start: ' + startMarker);
  const end = crmHubSource.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, 'Expected section end: ' + endMarker);
  return crmHubSource.slice(start, end);
}

test('CRM registration attachment download checks the HTTP response before reading its URL', () => {
  const code = section(
    "if (target.matches('.b2bking-crm-file-dl-reg'))",
    "if (target.matches('.b2bking-crm-file-dl, .b2bking-crm-file-view'))"
  );

  const responseCheck = code.indexOf('if (!registrationResponse.ok)');
  const readBody = code.indexOf('await registrationResponse.text()');
  assert.ok(responseCheck !== -1 && readBody !== -1 && responseCheck < readBody);
  assert.match(code, /if \(!registrationUrl\)/);
  assert.match(code, /showB2BKingAdminRequestError\('CRM registration attachment download', error\)/);
});

test('CRM file download and preview report HTTP, JSON and API failures', () => {
  const code = section(
    "if (target.matches('.b2bking-crm-file-dl, .b2bking-crm-file-view'))",
    "if (target.matches('.b2bking-crm-file-del'))"
  );

  assert.match(code, /if \(!fileResponse\.ok \|\| !fileResult\.success \|\| !fileResult\.data \|\| !fileResult\.data\.url\)/);
  assert.match(code, /showB2BKingAdminRequestError\('CRM file download or preview', error\)/);
  assert.match(code, /window\.open\(fileResult\.data\.url, '_blank'\)/);
  assert.match(code, /crmTriggerDownload\(fileResult\.data\.url/);
});

test('CRM file row is removed only after a successful API response and while still connected', () => {
  const code = section(
    "if (target.matches('.b2bking-crm-file-del'))",
    "if (target.matches('.b2bking-crm-upload-btn'))"
  );

  assert.match(code, /if \(!removeResponse\.ok \|\| !removeResult\.success\)/);
  assert.match(code, /if \(fileRow && fileRow\.isConnected\)\s*\{\s*fileRow\.remove\(\);/);
  assert.match(code, /showB2BKingAdminRequestError\('CRM file deletion', error\)/);
});

test('CRM upload and panel refresh report failures and ignore a replaced popup', () => {
  const code = section(
    "if (target.matches('.b2bking-crm-upload-btn'))",
    '\n\t\t\t\t});'
  );

  assert.match(code, /if \(!uploadResponse\.ok \|\| !uploadResult\.success\)\s*\{\s*throw new Error/);
  assert.match(code, /if \(!panelResponse\.ok\)/);
  assert.match(code, /if \(Swal\.getPopup\(\) !== crmPopup\)\s*\{\s*return;/);
  assert.match(code, /showB2BKingAdminRequestError\('CRM file upload or panel refresh', error\)/);
  assert.match(code, /Swal\.hideLoading\(\)/);
});

test('CRM attachment operations no longer swallow request failures silently', () => {
  const code = section(
    "if (target.matches('.b2bking-crm-file-dl-reg'))",
    '\n\t\t\t\t});'
  );

  assert.doesNotMatch(code, /catch \(error\) \{\s*\}/);
  assert.equal((code.match(/showB2BKingAdminRequestError\(/g) || []).length, 4);
});
