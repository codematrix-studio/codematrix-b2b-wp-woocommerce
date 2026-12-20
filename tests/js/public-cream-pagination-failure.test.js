'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../public/assets/js/public.js'),
  'utf8'
);

test('Cream bulk-order pagination preserves and restores the previous page on request failure', () => {
  const loaderMarker = 'const previousPageContent = $(bulkOrderScope).find(\'.b2bking_bulkorder_form_container_content_indigo\').html();';
  const loaderIndex = source.indexOf(loaderMarker);
  assert.notEqual(loaderIndex, -1, 'The current page must be preserved before showing the loader');

  const catchIndex = source.indexOf(".catch(function(error) {\n\t\t        console.warn('CodeMatrix B2B: Cream bulk-order pagination failed.'", loaderIndex);
  assert.notEqual(catchIndex, -1, 'Cream pagination request must handle rejected requests');

  const catchEnd = source.indexOf("contentContainer.html(previousPageContent);", catchIndex);
  assert.notEqual(catchEnd, -1, 'The previous page must be restored after a failed request');

  const recovery = source.slice(catchIndex, catchEnd + 50);
  assert.match(recovery, /contentContainer\.length && contentContainer\[0\]\.isConnected/,
    'Recovery must not write into a detached pagination container');
});
