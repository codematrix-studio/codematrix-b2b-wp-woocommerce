'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const coreSource = fs.readFileSync(
  path.resolve(__dirname, '../../includes/class-b2bking.php'),
  'utf8'
);

test('Core coupon, account-session and tiered-pricing helpers use CodeMatrix names', () => {
  const methods = [
    'coupon_value_features_apply',
    'coupon_is_loading_for_subscription_cart',
    'destroy_account_sessions',
    'send_feedback',
    'tiered_pricing_calculate_value'
  ];

  for (const method of methods) {
    const currentMethod = 'codematrix_b2b_' + method;
    const legacyMethod = 'b2bking_' + method;
    assert.match(coreSource, new RegExp('function\\s+' + currentMethod + '\\s*\\('));
    assert.doesNotMatch(coreSource, new RegExp('function\\s+' + legacyMethod + '\\s*\\('));
    assert.equal(new RegExp('(?<![A-Za-z0-9_])' + legacyMethod + '(?![A-Za-z0-9_])').test(coreSource), false);
  }

  for (const action of [
    'woocommerce_setup_cart_for_subscription_renewal',
    'woocommerce_setup_cart_for_subscription_initial_payment',
    'woocommerce_setup_cart_for_subscription_resubscribe',
    'woocommerce_setup_cart_for_subscription_switch'
  ]) {
    assert.ok(coreSource.includes("'" + action + "'"), 'Missing WooCommerce Subscriptions action: ' + action);
  }

  assert.ok(coreSource.includes('wp_mail('));
  assert.ok(coreSource.includes("check_ajax_referer( 'b2bking_security_nonce', 'security' )"));
});
