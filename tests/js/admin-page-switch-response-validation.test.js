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
const phpSource = fs.readFileSync(
  path.join(root, 'includes/class-b2bking.php'),
  'utf8'
);

function section(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Expected section start: ' + startMarker);
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, 'Expected section end: ' + endMarker);
  return source.slice(start, end);
}

const pageSwitch = section(
  adminSource,
  'window.page_switch = function(',
  'if (window.location.href.indexOf("b2bking")'
);
const pageContentHandler = section(
  phpSource,
  'function b2bking_get_page_content(){',
  '\n\tfunction '
);

test('page switch ignores superseded responses before checking their payload', () => {
  const requestGuard = pageSwitch.indexOf('if (pageSwitchRequestId !== b2bkingPageSwitchRequestId)');
  const responseGuard = pageSwitch.indexOf("if (typeof response !== 'string' || response.trim() === '')");
  const pageStateUpdate = pageSwitch.indexOf('old_page_slug = page_slug;');

  assert.ok(requestGuard !== -1 && responseGuard !== -1 && pageStateUpdate !== -1);
  assert.ok(requestGuard < responseGuard);
  assert.ok(responseGuard < pageStateUpdate);
});

test('page switch rejects JSON errors and empty responses before replacing page content', () => {
  const responseGuard = pageSwitch.indexOf("if (typeof response !== 'string' || response.trim() === '')");
  const pageStateUpdate = pageSwitch.indexOf('old_page_slug = page_slug;');
  const directHtmlInsert = pageSwitch.indexOf("jQuery('#wpbody-content').html(response);");
  const dashboardInsert = pageSwitch.indexOf("jQuery('.b2bkingpreloader').after(response)");
  const hiddenContentInsert = pageSwitch.indexOf("'<div id=\"b2bking_admin_overlay\"><img class=\"b2bking_loader_icon_button\" src=\"'+b2bking.loaderurl+'\"></div><div style=\"display:none\">'+response+'</div>'");

  assert.ok(responseGuard !== -1 && pageStateUpdate > responseGuard);
  assert.ok(directHtmlInsert > responseGuard);
  assert.ok(dashboardInsert > responseGuard);
  assert.ok(hiddenContentInsert > responseGuard);
});

test('invalid page responses remove the overlay, show an error and return without reinitializing content', () => {
  const errorBranch = section(
    pageSwitch,
    "if (typeof response !== 'string' || response.trim() === '')",
    '\n\t\t\t\t// the current one becomes the old one'
  );

  assert.match(errorBranch, /document\.getElementById\('b2bking_admin_overlay'\)/);
  assert.match(errorBranch, /currentOverlay\.remove\(\)/);
  assert.match(errorBranch, /showB2BKingAdminRequestError\(/);
  assert.match(errorBranch, /'Admin page navigation'/);
  assert.match(errorBranch, /\(response && response\.data\) \|\| b2bking\.error/);
  assert.match(errorBranch, /return;/);
  assert.doesNotMatch(errorBranch, /wpbody-content.*\.html|b2bking_ajax_page_loaded|initialize_elements/);
});

test('page switch clears its loading timeout before handling an invalid success response', () => {
  const timeoutClear = pageSwitch.indexOf('b2bkingPageSwitchLoadingTimer = null;');
  const responseGuard = pageSwitch.indexOf("if (typeof response !== 'string' || response.trim() === '')");
  assert.ok(timeoutClear !== -1 && responseGuard !== -1);
  assert.ok(timeoutClear < responseGuard);
});

test('PHP page-content endpoint returns JSON errors for nonce/capability failures and HTML on success', () => {
  assert.match(pageContentHandler, /check_ajax_referer\( 'b2bking_security_nonce', 'security' \)/);
  assert.match(pageContentHandler, /wp_send_json_error\( 'Invalid security token sent\.' \)/);
  assert.match(pageContentHandler, /current_user_can\( apply_filters\('b2bking_backend_capability_needed', 'manage_woocommerce'\) \)/);
  assert.match(pageContentHandler, /wp_send_json_error\( 'Failed capability check\.' \)/);
  assert.match(pageContentHandler, /\$content = ob_get_clean\(\)/);
  assert.match(pageContentHandler, /echo \$content/);
});
