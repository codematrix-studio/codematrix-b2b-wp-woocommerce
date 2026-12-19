'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const repositoryRoot = path.resolve(__dirname, '../..');
const purchaseOrderSource = fs.readFileSync(
  path.join(repositoryRoot, 'includes/blocks/purchase-order-checkout.js'),
  'utf8'
);

test('Purchase Order upload request token is invalidated when the Checkout Block unmounts', () => {
  assert.match(
    purchaseOrderSource,
    /useEffect\(\(\) => \{\s*return \(\) => \{\s*uploadRequestRef\.current\+\+;\s*\};\s*\},\s*\[\]\);/,
    'Unmount cleanup must advance the upload request generation'
  );
});

test('Purchase Order upload success and error callbacks ignore stale request generations', () => {
  const uploadStart = purchaseOrderSource.indexOf('function uploadFile(file) {');
  const uploadEnd = purchaseOrderSource.indexOf('function handleDragOver(e) {', uploadStart);
  assert.notEqual(uploadStart, -1, 'Upload handler start must exist');
  assert.notEqual(uploadEnd, -1, 'Upload handler end must exist');

  const uploadBlock = purchaseOrderSource.slice(uploadStart, uploadEnd);
  const staleGuard = 'if (uploadRequest !== uploadRequestRef.current) return;';

  assert.equal(
    uploadBlock.split(staleGuard).length - 1,
    2,
    'Both success and error callbacks must reject responses from a previous or unmounted upload'
  );

  const successIndex = uploadBlock.indexOf('.then(function(id) {');
  const errorIndex = uploadBlock.indexOf('.catch(function() {');
  assert.ok(successIndex !== -1 && errorIndex !== -1, 'Both upload callbacks must exist');

  const successCallback = uploadBlock.slice(successIndex, errorIndex);
  const errorCallback = uploadBlock.slice(errorIndex);

  assert.ok(
    successCallback.indexOf(staleGuard) < successCallback.indexOf('setAttachmentId('),
    'The success callback must check its generation before changing component state'
  );
  assert.ok(
    errorCallback.indexOf(staleGuard) < errorCallback.indexOf('setAttachmentId('),
    'The error callback must check its generation before changing component state'
  );
});

test('Purchase Order cleanup does not abort an in-flight server-side upload', () => {
  const uploadStart = purchaseOrderSource.indexOf('function uploadFile(file) {');
  const uploadEnd = purchaseOrderSource.indexOf('function handleDragOver(e) {', uploadStart);
  const uploadBlock = purchaseOrderSource.slice(uploadStart, uploadEnd);
  const cleanupStart = purchaseOrderSource.indexOf('return () => {\n            uploadRequestRef.current++;');
  const cleanupEnd = purchaseOrderSource.indexOf('}, []);', cleanupStart);
  assert.notEqual(cleanupStart, -1, 'Unmount cleanup callback must exist');
  assert.notEqual(cleanupEnd, -1, 'Unmount cleanup effect must close');
  const cleanupBlock = purchaseOrderSource.slice(cleanupStart, cleanupEnd);

  assert.match(uploadBlock, /fetch\(b2bking_po_settings\.ajaxurl, \{ method: 'POST', body: formData \}\)/);
  assert.doesNotMatch(cleanupBlock, /AbortController|\.abort\(/);
  assert.match(cleanupBlock, /uploadRequestRef\.current\+\+/);
});

test('Purchase Order upload bindings use immutable local references', () => {
  assert.ok(purchaseOrderSource.includes('const formData = new FormData();'));
  assert.ok(purchaseOrderSource.includes('const parsedId = parseInt(id, 10);'));
  assert.equal(
    (purchaseOrderSource.match(/const file = (?:e\.dataTransfer|e\.target)\.files\[0\];/g) || []).length,
    2
  );
  assert.doesNotMatch(purchaseOrderSource, /\bvar\s+(?:formData|parsedId|file)\s*=/);
});
