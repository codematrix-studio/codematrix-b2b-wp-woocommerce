'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const js = fs.readFileSync(
  path.resolve(__dirname, '../../public/assets/js/public.js'),
  'utf8'
);
const php = fs.readFileSync(
  path.resolve(__dirname, '../../includes/class-b2bking.php'),
  'utf8'
);

function section(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Expected section start: ' + startMarker);
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, 'Expected section end: ' + endMarker);
  return source.slice(start, end);
}

const switchJs = section(
  js,
  '// Subaccounts Login as Sub',
  '/* Purchase Lists START */'
);
const loginHandler = section(
  switchJs,
  "const loginButton = event.target.closest('.b2bking_subaccounts_account_button_login')",
  "document.addEventListener('click', function(event)"
);
const returnHandlerStart = switchJs.indexOf(
  "const returnAgentButton = event.target.closest('#b2bking_return_agent')"
);
assert.notEqual(returnHandlerStart, -1, 'Expected return-to-agent handler');
const returnHandler = switchJs.slice(returnHandlerStart);

test('subaccount login requires an explicit success response before redirecting', () => {
  assert.ok(loginHandler.includes('return response.text()'));
  assert.ok(loginHandler.includes("responseText.trim() !== 'success'"));
  assert.ok(
    loginHandler.indexOf("responseText.trim() !== 'success'") <
    loginHandler.indexOf('window.location = b2bking_display_settings.shopurl')
  );
  assert.ok(loginHandler.includes('loginButton.disabled = loginButtonWasDisabled'));
});

test('return-to-agent requires an explicit success response before redirecting', () => {
  assert.ok(returnHandler.includes('return response.text()'));
  assert.ok(returnHandler.includes("responseText.trim() !== 'success'"));
  assert.ok(
    returnHandler.indexOf("responseText.trim() !== 'success'") <
    returnHandler.indexOf('window.location = b2bking_display_settings.subaccountsurl')
  );
  assert.ok(returnHandler.includes('returnAgentButton.disabled = returnAgentWasDisabled'));
});

test('subaccount login endpoint rejects missing, unauthorized and privileged targets', () => {
  const endpoint = section(
    php,
    'public function b2bkingloginsubaccount(){',
    '\n\tfunction b2bkingswitchtoagent(){'
  );

  assert.ok(endpoint.includes("wp_send_json_error( 'Invalid security token sent.' )"));
  assert.ok(endpoint.includes("wp_send_json_error( 'Selected subaccount does not exist.' )"));
  assert.ok(endpoint.includes("wp_send_json_error( 'You are not allowed to switch to this subaccount.' )"));
  assert.ok(endpoint.includes("wp_send_json_error( 'Switching to an administrator account is not allowed.' )"));
  assert.ok(
    endpoint.indexOf("if ( $security_pass !== 'yes' )") <
    endpoint.indexOf('wp_set_current_user( $subaccount_id )')
  );
  assert.ok(
    endpoint.indexOf("if ( user_can( $subaccount_id, 'manage_options' ) )") <
    endpoint.indexOf('wp_set_current_user( $subaccount_id )')
  );
  assert.ok(
    endpoint.indexOf("echo 'success';") >
    endpoint.indexOf('wp_set_auth_cookie( $subaccount_id )')
  );
});

test('return-to-agent endpoint rejects invalid relationship or switch cookie before changing identity', () => {
  const endpoint = section(
    php,
    'function b2bkingswitchtoagent(){',
    '\n\tpublic function b2bkingsaveordercustomer()'
  );

  assert.ok(endpoint.includes("wp_send_json_error( 'Invalid security token sent.' )"));
  assert.ok(endpoint.includes("wp_send_json_error( 'You are not allowed to switch back to this account.' )"));
  assert.ok(endpoint.includes("wp_send_json_error( 'The account-switch verification failed.' )"));
  assert.ok(
    endpoint.indexOf("if ( $security_pass !== 'yes' )") <
    endpoint.indexOf('wp_set_current_user( $agent_id )')
  );
  assert.ok(
    endpoint.indexOf('! $valid_switch_cookie') <
    endpoint.indexOf('wp_set_current_user( $agent_id )')
  );
  assert.ok(
    endpoint.indexOf("echo 'success';") >
    endpoint.indexOf('wp_set_auth_cookie( $agent_id )')
  );
});
