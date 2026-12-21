<?php
/**
 * Remove isolated Dynamic Rules fixtures after browser acceptance tests.
 */
if (!defined('ABSPATH')) {
    exit(1);
}
// Remove only the disposable checkout orders created by browser acceptance.
$checkout_orders = array();
foreach (array('cm-browser-checkout@example.test', 'cm-browser-classic-checkout@example.test', 'cm-browser-subaccount-order@example.test', 'cm-browser-subaccount-allowed-order@example.test', 'cm-browser-approval-subaccount-order@example.test', 'cm-browser-approval-fractional-order@example.test', 'cm-browser-nested-approval-order@example.test') as $checkout_email) {
    $checkout_orders = array_merge($checkout_orders, wc_get_orders(array(
        'billing_email' => $checkout_email,
        'limit' => -1,
        'return' => 'objects',
    )));
}
$nested_order = false;
foreach ($checkout_orders as $checkout_order) {
    if ($checkout_order->get_status() === 'checkout-draft') {
        $checkout_order->delete(true);
        continue;
    }
    $customer_id = (int) $checkout_order->get_customer_id();
    if ($checkout_order->get_billing_email() === 'cm-browser-approval-subaccount-order@example.test') {
        $expected_subaccount_id = (int) get_option('cm_browser_approval_subaccount_user_id', 0);
        if ($customer_id !== $expected_subaccount_id) {
            fwrite(STDERR, 'Approval subaccount order customer mismatch: expected user '
                . $expected_subaccount_id . ', received ' . $customer_id . PHP_EOL);
            $checkout_order->delete(true);
            exit(1);
        }
        echo 'PASS: approval subaccount order is persisted for the authenticated subaccount user ' . $customer_id . PHP_EOL;
    }
    $subaccount_order_users = array(
        'cm-browser-subaccount-allowed-order@example.test' => (int) get_option('cm_browser_allowed_subaccount_user_id', 0),
        'cm-browser-approval-subaccount-order@example.test' => (int) get_option('cm_browser_approval_subaccount_user_id', 0),
        'cm-browser-approval-fractional-order@example.test' => (int) get_option('cm_browser_approval_subaccount_user_id', 0),
        'cm-browser-nested-approval-order@example.test' => (int) get_option('cm_browser_nested_subaccount_user_id', 0),
    );
    $checkout_email = $checkout_order->get_billing_email();
    if ($checkout_email === 'cm-browser-nested-approval-order@example.test') {
        $nested_order = $checkout_order;
    }
    if (isset($subaccount_order_users[$checkout_email])) {
        $expected_subaccount_id = $subaccount_order_users[$checkout_email];
        if ($customer_id !== $expected_subaccount_id) {
            fwrite(STDERR, 'Subaccount order customer mismatch: expected user '
                . $expected_subaccount_id . ', received ' . $customer_id . PHP_EOL);
            $checkout_order->delete(true);
            exit(1);
        }
        echo 'PASS: subaccount order is persisted for the authenticated subaccount user ' . $customer_id . PHP_EOL;
    }
    if ($checkout_email === 'cm-browser-approval-fractional-order@example.test') {
        $approval_gateway_meta = (string) $checkout_order->get_meta('b2bking_order_approval_gateway', true);
        $approval_decision_meta = (string) $checkout_order->get_meta('b2bking_order_approval', true);
        if ($checkout_order->get_status() !== 'pending'
            || $approval_gateway_meta !== 'yes'
            || $approval_decision_meta !== 'yes'
        ) {
            fwrite(STDERR, 'Company approval order state mismatch: expected pending / gateway meta yes / approval meta yes, received '
                . $checkout_order->get_status() . ' / '
                . var_export($approval_gateway_meta, true) . ' / '
                . var_export($approval_decision_meta, true) . PHP_EOL);
            $checkout_order->delete(true);
            exit(1);
        }
        echo 'PASS: parent approval transitions the subaccount order to pending payment and persists approval metadata' . PHP_EOL;
    }
    if ($checkout_email === 'cm-browser-approval-fractional-order@example.test') {
        $approval_notification = get_option('cm_browser_approval_notification_event', array());
        $approval_user = get_user_by('id', $customer_id);
        $notification_message = (string) ($approval_notification['message'] ?? '');
        if (!$approval_user
            || strtolower((string) ($approval_notification['recipient'] ?? '')) !== strtolower($approval_user->user_email)
            || strpos($notification_message, '#' . $checkout_order->get_order_number()) === false
            || stripos($notification_message, 'approved by the main account') === false
        ) {
            fwrite(STDERR, 'Company approval notification event was not triggered with the expected recipient and order message' . PHP_EOL);
            $checkout_order->delete(true);
            exit(1);
        }
        echo 'PASS: parent approval notification event targets the subaccount and includes the approved order number' . PHP_EOL;

        $approval_wp_mail = get_option('cm_browser_approval_wp_mail_capture', array());
        $mail_to = $approval_wp_mail['to'] ?? array();
        $mail_recipients = is_array($mail_to) ? $mail_to : preg_split('/[,;]/', (string) $mail_to);
        $mail_recipients = array_map(function ($recipient) {
            return strtolower(sanitize_email(trim((string) $recipient)));
        }, $mail_recipients);
        $mail_message = html_entity_decode(
            wp_strip_all_tags((string) ($approval_wp_mail['message'] ?? '')),
            ENT_QUOTES,
            get_bloginfo('charset')
        );
        if (!in_array(strtolower($approval_user->user_email), $mail_recipients, true)
            || strpos($mail_message, '#' . $checkout_order->get_order_number()) === false
            || stripos($mail_message, 'approved by the main account') === false
            || empty($approval_wp_mail['subject'])
        ) {
            fwrite(STDERR, 'Company approval notification did not reach wp_mail with the expected recipient, subject and order message' . PHP_EOL);
            $checkout_order->delete(true);
            exit(1);
        }
        echo 'PASS: parent approval notification reaches wp_mail with the subaccount recipient and approved order message' . PHP_EOL;
    }
    $expected_tax_display = (string) get_option('woocommerce_tax_display_cart');
    $expected_is_b2b_order = get_user_meta($customer_id, 'b2bking_b2buser', true) === 'yes' ? 'yes' : 'no';
    $expected_main_account_id = (int) B2bking_Globalhelper::find_first_parent_account($customer_id);
    $expected_customer_user_main = (int) B2bking_Globalhelper::get_top_parent_account($customer_id);

    $order_meta_checks = array(
        'b2bking_tax_display_cart' => array($expected_tax_display, (string) $checkout_order->get_meta('b2bking_tax_display_cart', true)),
        'b2bking_is_b2b_order' => array($expected_is_b2b_order, (string) $checkout_order->get_meta('b2bking_is_b2b_order', true)),
        'b2bking_b2b_group' => array($expected_is_b2b_order === 'yes' ? (string) get_user_meta($customer_id, 'b2bking_customergroup', true) : '', (string) $checkout_order->get_meta('b2bking_b2b_group', true)),
        'b2bking_main_account_user_id' => array($expected_main_account_id, (int) $checkout_order->get_meta('b2bking_main_account_user_id', true)),
        '_customer_user_main' => array($expected_customer_user_main, (int) $checkout_order->get_meta('_customer_user_main', true)),
    );
    if ($checkout_order->get_payment_method() === 'b2bking-approval-gateway') {
        $order_meta_checks['b2bking_order_approval_gateway'] = array('yes', (string) $checkout_order->get_meta('b2bking_order_approval_gateway', true));
        if (in_array($checkout_email, array('cm-browser-approval-fractional-order@example.test', 'cm-browser-nested-approval-order@example.test'), true)) {
            $order_meta_checks['b2bking_order_approval'] = array('yes', (string) $checkout_order->get_meta('b2bking_order_approval', true));
        }
        $expected_approval_status = in_array($checkout_email, array('cm-browser-approval-fractional-order@example.test', 'cm-browser-nested-approval-order@example.test'), true) ? 'pending' : 'pcompany';
        if ($checkout_order->get_status() !== $expected_approval_status) {
            fwrite(STDERR, 'Company approval gateway order has unexpected status: expected '
                . $expected_approval_status . ', received ' . $checkout_order->get_status() . PHP_EOL);
            $checkout_order->delete(true);
            exit(1);
        }
    }
    foreach ($order_meta_checks as $meta_key => $values) {
        if ($values[0] !== $values[1]) {
            fwrite(STDERR, 'Checkout order metadata mismatch for ' . $meta_key
                . ': expected ' . var_export($values[0], true)
                . ', received ' . var_export($values[1], true) . PHP_EOL);
            $checkout_order->delete(true);
            exit(1);
        }
    }

    echo 'PASS: checkout persisted B2BKing order metadata for order ' . $checkout_order->get_id() . PHP_EOL;
    // Keep the nested approval order until its dedicated hierarchy and notification assertions below.
    if ($checkout_email !== 'cm-browser-nested-approval-order@example.test') {
        $checkout_order->delete(true);
    }
}

$fixtures = get_posts(array(
    'post_type' => 'b2bking_rule',
    'post_status' => array('publish', 'draft', 'private', 'pending', 'trash'),
    'numberposts' => -1,
    's' => 'CM Browser',
));
foreach ($fixtures as $fixture) {
    if (strpos($fixture->post_title, 'CM Browser Fixture ') === 0
        || strpos($fixture->post_title, 'CM Browser UI ') === 0
    ) {
        wp_delete_post($fixture->ID, true);
    }
}

$required_multiple_rule = get_page_by_title('CM Browser Required Multiple Variation', OBJECT, 'b2bking_rule');
if ($required_multiple_rule) {
    wp_delete_post($required_multiple_rule->ID, true);
}

$required_multiple_options = array(
    'b2bking_disable_dynamic_rule_requiredmultiple_setting',
    'b2bking_have_required_multiple_rules',
    'b2bking_have_required_multiple_rules_list',
    'b2bking_have_required_multiple_rules_list_ids',
    'woocommerce_cheque_settings',
    'woocommerce_b2bking-approval-gateway_settings',
    'b2bking_enable_subaccounts_setting',
    'b2bking_enable_parent_account_equivalence',
    'b2bking_plugin_status_setting',
    'b2bking_enable_company_approval_setting',
);
foreach ($required_multiple_options as $option_name) {
    $saved_exists_name = 'cm_browser_original_' . $option_name . '_exists';
    $saved_value_name = 'cm_browser_original_' . $option_name . '_value';
    $saved_exists = get_option($saved_exists_name, '__missing__');
    if ($saved_exists === 'yes') {
        update_option($option_name, get_option($saved_value_name, ''));
    } elseif ($saved_exists === 'no') {
        delete_option($option_name);
    }
    delete_option($saved_exists_name);
    delete_option($saved_value_name);
}

// Remove the scoped Coming Soon exclusion; the site's visibility setting is unchanged.
$mu_plugin_directory = defined('WPMU_PLUGIN_DIR') ? WPMU_PLUGIN_DIR : WP_CONTENT_DIR . '/mu-plugins';
$coming_soon_exclusion_path = trailingslashit($mu_plugin_directory) . 'cm-browser-coming-soon-exclusion.php';
if (file_exists($coming_soon_exclusion_path)) {
    unlink($coming_soon_exclusion_path);
}
$approval_notification_capture_path = trailingslashit($mu_plugin_directory) . 'cm-browser-approval-notification-capture.php';
if (file_exists($approval_notification_capture_path)) {
    unlink($approval_notification_capture_path);
}
delete_option('cm_browser_approval_notification_event');
delete_option('cm_browser_approval_wp_mail_capture');

$nested_user_id = (int) get_option('cm_browser_nested_subaccount_user_id', 0);
$nested_user = $nested_user_id ? get_user_by('id', $nested_user_id) : false;
$direct_parent_id = $nested_user ? (int) get_user_meta($nested_user_id, 'b2bking_account_parent', true) : 0;
$grandparent_id = $direct_parent_id ? (int) get_user_meta($direct_parent_id, 'b2bking_account_parent', true) : 0;
$direct_parent_children = $direct_parent_id
    ? array_filter(array_map('absint', explode(',', (string) get_user_meta($direct_parent_id, 'b2bking_subaccounts_list', true))))
    : array();
if (!$nested_order || !$nested_user
    || (int) $nested_order->get_customer_id() !== $nested_user_id
    || $nested_order->get_status() !== 'pending'
    || (string) $nested_order->get_meta('b2bking_order_approval_gateway', true) !== 'yes'
    || (string) $nested_order->get_meta('b2bking_order_approval', true) !== 'yes'
    || $direct_parent_id !== (int) get_option('cm_browser_subaccount_user_id', 0)
    || $grandparent_id !== (int) get_option('cm_browser_subaccount_parent_user_id', 0)
    || !in_array($nested_user_id, $direct_parent_children, true)
) {
    fwrite(STDERR, 'Nested Company Approval cleanup mismatch: order=' . ($nested_order ? $nested_order->get_id() : 'missing')
        . ', status=' . ($nested_order ? $nested_order->get_status() : 'n/a')
        . ', customer=' . ($nested_order ? $nested_order->get_customer_id() : 'n/a')
        . ', nested_user=' . $nested_user_id
        . ', direct_parent=' . $direct_parent_id
        . ', expected_direct_parent=' . (int) get_option('cm_browser_subaccount_user_id', 0)
        . ', grandparent=' . $grandparent_id
        . ', expected_grandparent=' . (int) get_option('cm_browser_subaccount_parent_user_id', 0)
        . ', direct_parent_children_raw=' . ($direct_parent_id ? (string) get_user_meta($direct_parent_id, 'b2bking_subaccounts_list', true) : 'n/a')
        . ', direct_parent_children=' . wp_json_encode($direct_parent_children)
        . PHP_EOL);
    if ($nested_order) {
        $nested_order->delete(true);
    }
    exit(1);
}
$nested_notification = get_option('cm_browser_nested_approval_notification_event', array());
$nested_message = (string) ($nested_notification['message'] ?? '');
$nested_mail = get_option('cm_browser_nested_approval_wp_mail_capture', array());
$nested_mail_to = $nested_mail['to'] ?? array();
$nested_mail_recipients = is_array($nested_mail_to) ? $nested_mail_to : preg_split('/[,;]/', (string) $nested_mail_to);
$nested_mail_recipients = array_map(function ($recipient) {
    return strtolower(sanitize_email(trim((string) $recipient)));
}, $nested_mail_recipients);
$nested_mail_message = html_entity_decode(wp_strip_all_tags((string) ($nested_mail['message'] ?? '')), ENT_QUOTES, get_bloginfo('charset'));
if (strtolower((string) ($nested_notification['recipient'] ?? '')) !== strtolower($nested_user->user_email)
    || strpos($nested_message, '#' . $nested_order->get_order_number()) === false
    || !in_array(strtolower($nested_user->user_email), $nested_mail_recipients, true)
    || strpos($nested_mail_message, '#' . $nested_order->get_order_number()) === false
    || stripos($nested_mail_message, 'approved by the main account') === false
    || empty($nested_mail['subject'])
) {
    fwrite(STDERR, 'Nested Company Approval notification event or wp_mail payload does not match the nested order owner and order number' . PHP_EOL);
    $nested_order->delete(true);
    exit(1);
}
echo 'PASS: nested Company Approval order is approved by its direct parent, rejected for the grandparent, and notifies the nested subaccount' . PHP_EOL;
$nested_order->delete(true);
delete_option('cm_browser_nested_approval_notification_event');
delete_option('cm_browser_nested_approval_wp_mail_capture');

// Remove the disposable B2B parent/subaccount pair and group.
require_once ABSPATH . 'wp-admin/includes/user.php';
$approval_subaccount_user_id = (int) get_option('cm_browser_approval_subaccount_user_id', 0);
$nested_subaccount_user_id = (int) get_option('cm_browser_nested_subaccount_user_id', 0);
$subaccount_user_id = (int) get_option('cm_browser_subaccount_user_id', 0);
$allowed_subaccount_user_id = (int) get_option('cm_browser_allowed_subaccount_user_id', 0);
$parent_user_id = (int) get_option('cm_browser_subaccount_parent_user_id', 0);
$subaccount_group_id = (int) get_option('cm_browser_subaccount_group_id', 0);
if ($nested_subaccount_user_id && get_user_by('id', $nested_subaccount_user_id)) {
    wp_delete_user($nested_subaccount_user_id);
}
if ($approval_subaccount_user_id && get_user_by('id', $approval_subaccount_user_id)) {
    wp_delete_user($approval_subaccount_user_id);
}
if ($subaccount_user_id && get_user_by('id', $subaccount_user_id)) {
    wp_delete_user($subaccount_user_id);
}
if ($allowed_subaccount_user_id && get_user_by('id', $allowed_subaccount_user_id)) {
    wp_delete_user($allowed_subaccount_user_id);
}
if ($parent_user_id && get_user_by('id', $parent_user_id)) {
    wp_delete_user($parent_user_id);
}
if ($subaccount_group_id) {
    wp_delete_post($subaccount_group_id, true);
}
delete_option('cm_browser_approval_subaccount_user_id');
delete_option('cm_browser_nested_subaccount_user_id');
delete_option('cm_browser_subaccount_user_id');
delete_option('cm_browser_allowed_subaccount_user_id');
delete_option('cm_browser_subaccount_parent_user_id');
delete_option('cm_browser_subaccount_group_id');

$product = get_page_by_path('cm-browser-storefront-product', OBJECT, 'product');
if ($product) {
    wp_delete_post($product->ID, true);
}

$fractional_approval_product = get_page_by_path('cm-browser-fractional-approval-product', OBJECT, 'product');
if ($fractional_approval_product) {
    wp_delete_post($fractional_approval_product->ID, true);
}

$variable_product = get_page_by_path('cm-browser-variable-product', OBJECT, 'product');
if ($variable_product) {
    $variation_ids = get_posts(array(
        'post_parent' => $variable_product->ID,
        'post_type' => 'product_variation',
        'post_status' => array('publish', 'private', 'trash'),
        'numberposts' => -1,
        'fields' => 'ids',
    ));
    foreach ($variation_ids as $variation_id) {
        wp_delete_post($variation_id, true);
    }
    wp_delete_post($variable_product->ID, true);
}

$variable_page = get_page_by_path('cm-browser-variable-product-test', OBJECT, 'page');
if ($variable_page) {
    wp_delete_post($variable_page->ID, true);
}

$classic_checkout_page = get_page_by_path('cm-browser-classic-checkout-test', OBJECT, 'page');
if ($classic_checkout_page) {
    wp_delete_post($classic_checkout_page->ID, true);
}

$cart_page = get_page_by_path('cm-browser-cart-test', OBJECT, 'page');
if ($cart_page) {
    wp_delete_post($cart_page->ID, true);
}

$original_minmax_setting_saved = get_option('cm_browser_original_minmax_setting_saved', 'no');
if ($original_minmax_setting_saved === 'yes') {
    $original_minmax_setting_exists = get_option('cm_browser_original_minmax_setting_exists', 'no');
    if ($original_minmax_setting_exists === 'yes') {
        update_option('b2bking_disable_product_level_minmaxstep_setting', get_option('cm_browser_original_minmax_setting', ''));
    } else {
        delete_option('b2bking_disable_product_level_minmaxstep_setting');
    }
    delete_option('cm_browser_original_minmax_setting');
    delete_option('cm_browser_original_minmax_setting_exists');
    delete_option('cm_browser_original_minmax_setting_saved');
}

$original_cart_page_id = get_option('cm_browser_original_cart_page_id', '__missing__');
if ($original_cart_page_id !== '__missing__') {
    update_option('woocommerce_cart_page_id', (int) $original_cart_page_id);
    delete_option('cm_browser_original_cart_page_id');
}

$original_cart_redirect = get_option('cm_browser_original_cart_redirect_after_add', '__missing__');
if ($original_cart_redirect !== '__missing__') {
    update_option('woocommerce_cart_redirect_after_add', $original_cart_redirect);
    delete_option('cm_browser_original_cart_redirect_after_add');
}


$offer_pdf_fixture_id = (int) get_option('cm_browser_offer_pdf_fixture_id', 0);
if ($offer_pdf_fixture_id && get_post_type($offer_pdf_fixture_id) === 'b2bking_offer') {
    wp_delete_post($offer_pdf_fixture_id, true);
}
delete_option('cm_browser_offer_pdf_fixture_id');

echo "Removed Dynamic Rules browser fixtures, Offer PDF fixture and restored WooCommerce cart options" . PHP_EOL;
