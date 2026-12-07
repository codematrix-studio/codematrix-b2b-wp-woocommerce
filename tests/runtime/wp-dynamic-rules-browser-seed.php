<?php
/**
 * Seed isolated Dynamic Rules fixtures for browser acceptance tests.
 */
if (!defined('ABSPATH')) {
    exit(1);
}

update_option('b2bking_early_access_dynamic_rules', 'yes');

$prefix = 'CM Browser Fixture ';
for ($index = 1; $index <= 25; $index++) {
    $title = $prefix . str_pad((string) $index, 2, '0', STR_PAD_LEFT);
    $existing = get_page_by_title($title, OBJECT, 'b2bking_rule');
    if ($existing) {
        wp_delete_post($existing->ID, true);
    }

    $rule_id = wp_insert_post(array(
        'post_type' => 'b2bking_rule',
        'post_status' => $index % 2 === 0 ? 'draft' : 'publish',
        'post_title' => $title,
        'menu_order' => $index,
    ), true);

    if (is_wp_error($rule_id)) {
        fwrite(STDERR, 'Could not create browser fixture: ' . $title . PHP_EOL);
        exit(1);
    }

    update_post_meta($rule_id, 'b2bking_rule_what', 'discount_percentage');
    update_post_meta($rule_id, 'b2bking_rule_raise_price', 'no');
    update_post_meta($rule_id, 'b2bking_rule_applies', 'cart_total');
    update_post_meta($rule_id, 'b2bking_rule_who', 'all_registered');
    update_post_meta($rule_id, 'b2bking_rule_howmuch', '10');
    update_post_meta($rule_id, 'b2bking_post_status_enabled', $index % 2 === 0 ? 0 : 1);
}

// Create a deterministic classic-cart product and shortcode page for storefront acceptance.
if (get_option('cm_browser_original_cart_page_id', '__missing__') === '__missing__') {
    add_option('cm_browser_original_cart_page_id', (int) get_option('woocommerce_cart_page_id', 0));
    add_option('cm_browser_original_cart_redirect_after_add', get_option('woocommerce_cart_redirect_after_add', 'no'));
}

$existing_product = get_page_by_path('cm-browser-storefront-product', OBJECT, 'product');
if ($existing_product) {
    wp_delete_post($existing_product->ID, true);
}

$product = new WC_Product_Simple();
$product->set_name('CM Browser Storefront Product');
$product->set_slug('cm-browser-storefront-product');
$product->set_status('publish');
$product->set_catalog_visibility('visible');
$product->set_virtual(true);
$product->set_sold_individually(true);
$product->set_regular_price('100');
$product->set_price('100');
$product->set_tax_status('none');
$product->set_stock_status('instock');
$product->set_manage_stock(false);
$product_id = $product->save();

if (!$product_id) {
    fwrite(STDERR, 'Could not create CM Browser storefront product' . PHP_EOL);
    exit(1);
}

$existing_fractional_product = get_page_by_path('cm-browser-fractional-approval-product', OBJECT, 'product');
if ($existing_fractional_product) {
    wp_delete_post($existing_fractional_product->ID, true);
}
$fractional_approval_product = new WC_Product_Simple();
$fractional_approval_product->set_name('CM Browser Fractional Approval Product');
$fractional_approval_product->set_slug('cm-browser-fractional-approval-product');
$fractional_approval_product->set_status('publish');
$fractional_approval_product->set_catalog_visibility('visible');
$fractional_approval_product->set_virtual(true);
$fractional_approval_product->set_sold_individually(true);
$fractional_approval_product->set_regular_price('0.50');
$fractional_approval_product->set_price('0.50');
$fractional_approval_product->set_tax_status('none');
$fractional_approval_product->set_stock_status('instock');
$fractional_approval_product->set_manage_stock(false);
if (!$fractional_approval_product->save()) {
    fwrite(STDERR, 'Could not create CM Browser fractional approval product' . PHP_EOL);
    exit(1);
}

// Product-level min/max/step settings are isolated and restored by cleanup.
if (get_option('cm_browser_original_minmax_setting_saved', 'no') !== 'yes') {
    global $wpdb;
    $minmax_option_exists = $wpdb->get_var($wpdb->prepare(
        "SELECT option_name FROM {$wpdb->options} WHERE option_name = %s LIMIT 1",
        'b2bking_disable_product_level_minmaxstep_setting'
    ));
    add_option('cm_browser_original_minmax_setting_exists', $minmax_option_exists ? 'yes' : 'no');
    add_option('cm_browser_original_minmax_setting', get_option('b2bking_disable_product_level_minmaxstep_setting', ''));
    update_option('cm_browser_original_minmax_setting_saved', 'yes');
}
update_option('b2bking_disable_product_level_minmaxstep_setting', 0);

// Create a deterministic variable product with two selectable Size variations.
$existing_variable = get_page_by_path('cm-browser-variable-product', OBJECT, 'product');
if ($existing_variable) {
    wp_delete_post($existing_variable->ID, true);
}

$variable_product = new WC_Product_Variable();
$variable_product->set_name('CM Browser Variable Storefront Product');
$variable_product->set_slug('cm-browser-variable-product');
$variable_product->set_status('publish');
$variable_product->set_catalog_visibility('visible');
$variable_product->set_tax_status('none');
$size_attribute = new WC_Product_Attribute();
$size_attribute->set_id(0);
$size_attribute->set_name('Size');
$size_attribute->set_options(array('small', 'large'));
$size_attribute->set_position(0);
$size_attribute->set_visible(true);
$size_attribute->set_variation(true);
$variable_product->set_attributes(array($size_attribute));
$variable_product_id = $variable_product->save();

if (!$variable_product_id) {
    fwrite(STDERR, 'Could not create CM Browser variable storefront product' . PHP_EOL);
    exit(1);
}

$variable_ids = array();
foreach (array('small' => '10.00', 'large' => '12.00') as $size => $price) {
    $variation = new WC_Product_Variation();
    $variation->set_parent_id($variable_product_id);
    $variation->set_status('publish');
    $variation->set_attributes(array('size' => $size));
    $variation->set_regular_price($price);
    $variation->set_price($price);
    $variation->set_stock_status('instock');
    $variable_id = $variation->save();
    if ($size === 'small') {
        update_post_meta($variable_id, 'b2bking_quantity_product_min_b2c', '2.25');
        update_post_meta($variable_id, 'b2bking_quantity_product_max_b2c', '4.75');
        // A product-level Required Multiple rule below must win over this larger fallback step.
        update_post_meta($variable_id, 'b2bking_quantity_product_step_b2c', '0.75');
    }
    if (!$variable_id) {
        fwrite(STDERR, 'Could not create CM Browser variable variation: ' . $size . PHP_EOL);
        exit(1);
    }
    $variable_ids[] = $variable_id;
}
$variable_product->set_children($variable_ids);
$variable_product->save();
wc_delete_product_transients($variable_product_id);

// Isolated registered-customer Required Multiple rule for the "small" variation.
// The rule's 0.5 multiple must override the larger 0.75 variation metadata step.
$required_multiple_rule_title = 'CM Browser Required Multiple Variation';
$existing_required_multiple_rule = get_page_by_title($required_multiple_rule_title, OBJECT, 'b2bking_rule');
if ($existing_required_multiple_rule) {
    wp_delete_post($existing_required_multiple_rule->ID, true);
}
$required_multiple_rule_id = wp_insert_post(array(
    'post_type' => 'b2bking_rule',
    'post_status' => 'publish',
    'post_title' => $required_multiple_rule_title,
), true);
if (is_wp_error($required_multiple_rule_id)) {
    fwrite(STDERR, 'Could not create browser Required Multiple variation rule: ' . $required_multiple_rule_id->get_error_message() . PHP_EOL);
    exit(1);
}
update_post_meta($required_multiple_rule_id, 'b2bking_rule_what', 'required_multiple');
update_post_meta($required_multiple_rule_id, 'b2bking_rule_applies', 'product_' . (int) $variable_ids[0]);
update_post_meta($required_multiple_rule_id, 'b2bking_rule_who', 'all_registered');
update_post_meta($required_multiple_rule_id, 'b2bking_rule_howmuch', '0.5');
update_post_meta($required_multiple_rule_id, 'b2bking_rule_conditions', '');

global $wpdb;
$required_multiple_options = array(
    'b2bking_disable_dynamic_rule_requiredmultiple_setting' => 0,
    'b2bking_have_required_multiple_rules' => 'yes',
    'b2bking_have_required_multiple_rules_list' => 'yes',
    'b2bking_have_required_multiple_rules_list_ids' => (string) $required_multiple_rule_id,
    'woocommerce_cheque_settings' => array_merge((array) get_option('woocommerce_cheque_settings', array()), array('enabled' => 'yes')),
    'woocommerce_b2bking-approval-gateway_settings' => array_merge((array) get_option('woocommerce_b2bking-approval-gateway_settings', array()), array('enabled' => 'yes')),
    'b2bking_enable_subaccounts_setting' => 1,
    'b2bking_enable_parent_account_equivalence' => 'yes',
    'b2bking_plugin_status_setting' => 'b2b',
    'b2bking_enable_company_approval_setting' => 1,
);
// Create an isolated B2B parent/subaccount pair to test Store API checkout permissions.
require_once ABSPATH . 'wp-admin/includes/user.php';
$existing_parent = get_user_by('login', 'cm_browser_parent');
if ($existing_parent) {
    wp_delete_user($existing_parent->ID);
}
$existing_subaccount = get_user_by('login', 'cm_browser_subaccount');
if ($existing_subaccount) {
    wp_delete_user($existing_subaccount->ID);
}
$existing_group = get_page_by_title('CM Browser Subaccount Group', OBJECT, 'b2bking_group');
if ($existing_group) {
    wp_delete_post($existing_group->ID, true);
}
$subaccount_group_id = wp_insert_post(array(
    'post_type' => 'b2bking_group',
    'post_status' => 'publish',
    'post_title' => 'CM Browser Subaccount Group',
), true);
if (is_wp_error($subaccount_group_id)) {
    fwrite(STDERR, 'Could not create browser subaccount group: ' . $subaccount_group_id->get_error_message() . PHP_EOL);
    exit(1);
}
$parent_user_id = wp_insert_user(array(
    'user_login' => 'cm_browser_parent',
    'user_pass' => 'CM_Browser_Subaccount_Pass_123!',
    'user_email' => 'cm-browser-parent@example.test',
    'first_name' => 'CM Browser',
    'last_name' => 'Parent',
    'role' => 'customer',
));
if (is_wp_error($parent_user_id)) {
    fwrite(STDERR, 'Could not create browser parent account: ' . $parent_user_id->get_error_message() . PHP_EOL);
    exit(1);
}
$subaccount_user_id = wp_insert_user(array(
    'user_login' => 'cm_browser_subaccount',
    'user_pass' => 'CM_Browser_Subaccount_Pass_123!',
    'user_email' => 'cm-browser-subaccount@example.test',
    'first_name' => 'CM Browser',
    'last_name' => 'Subaccount',
    'role' => 'customer',
));
if (is_wp_error($subaccount_user_id)) {
    fwrite(STDERR, 'Could not create browser subaccount: ' . $subaccount_user_id->get_error_message() . PHP_EOL);
    exit(1);
}
$allowed_subaccount_user_id = wp_insert_user(array(
    'user_login' => 'cm_browser_subaccount_allowed',
    'user_pass' => 'CM_Browser_Subaccount_Pass_123!',
    'user_email' => 'cm-browser-subaccount-allowed@example.test',
    'first_name' => 'CM Browser',
    'last_name' => 'Allowed Subaccount',
    'role' => 'customer',
));
if (is_wp_error($allowed_subaccount_user_id)) {
    fwrite(STDERR, 'Could not create browser allowed subaccount: ' . $allowed_subaccount_user_id->get_error_message() . PHP_EOL);
    exit(1);
}
$approval_subaccount_user_id = wp_insert_user(array(
    'user_login' => 'cm_browser_subaccount_approval',
    'user_pass' => 'CM_Browser_Subaccount_Pass_123!',
    'user_email' => 'cm-browser-subaccount-approval@example.test',
    'first_name' => 'CM Browser',
    'last_name' => 'Approval Subaccount',
    'role' => 'customer',
));
if (is_wp_error($approval_subaccount_user_id)) {
    fwrite(STDERR, 'Could not create browser approval subaccount: ' . $approval_subaccount_user_id->get_error_message() . PHP_EOL);
    exit(1);
}
update_user_meta($parent_user_id, 'b2bking_b2buser', 'yes');
update_user_meta($parent_user_id, 'b2bking_customergroup', (int) $subaccount_group_id);
update_user_meta($parent_user_id, 'b2bking_account_type', 'parent');
update_user_meta($parent_user_id, 'b2bking_subaccounts_list', implode(',', array($subaccount_user_id, $allowed_subaccount_user_id, $approval_subaccount_user_id)));
update_user_meta($subaccount_user_id, 'b2bking_b2buser', 'yes');
update_user_meta($subaccount_user_id, 'b2bking_customergroup', (int) $subaccount_group_id);
update_user_meta($subaccount_user_id, 'b2bking_account_type', 'subaccount');
update_user_meta($subaccount_user_id, 'b2bking_account_parent', (int) $parent_user_id);
update_user_meta($subaccount_user_id, 'b2bking_account_permission_buy', 'no');
update_user_meta($subaccount_user_id, 'b2bking_account_permission_buy_approval', 'no');
update_user_meta($allowed_subaccount_user_id, 'b2bking_b2buser', 'yes');
update_user_meta($allowed_subaccount_user_id, 'b2bking_customergroup', (int) $subaccount_group_id);
update_user_meta($allowed_subaccount_user_id, 'b2bking_account_type', 'subaccount');
update_user_meta($allowed_subaccount_user_id, 'b2bking_account_parent', (int) $parent_user_id);
update_user_meta($allowed_subaccount_user_id, 'b2bking_account_permission_buy', 'yes');
update_user_meta($allowed_subaccount_user_id, 'b2bking_account_permission_buy_approval', 'no');
update_user_meta($approval_subaccount_user_id, 'b2bking_b2buser', 'yes');
update_user_meta($approval_subaccount_user_id, 'b2bking_customergroup', (int) $subaccount_group_id);
update_user_meta($approval_subaccount_user_id, 'b2bking_account_type', 'subaccount');
update_user_meta($approval_subaccount_user_id, 'b2bking_account_parent', (int) $parent_user_id);
update_user_meta($approval_subaccount_user_id, 'b2bking_account_permission_buy', 'yes');
update_user_meta($approval_subaccount_user_id, 'b2bking_account_permission_buy_approval', 'yes');
add_option('cm_browser_subaccount_parent_user_id', (int) $parent_user_id);
add_option('cm_browser_subaccount_user_id', (int) $subaccount_user_id);
add_option('cm_browser_allowed_subaccount_user_id', (int) $allowed_subaccount_user_id);
add_option('cm_browser_approval_subaccount_user_id', (int) $approval_subaccount_user_id);
$nested_subaccount_user_id = wp_insert_user(array(
    'user_login' => 'cm_browser_nested_subaccount',
    'user_pass' => 'CM_Browser_Subaccount_Pass_123!',
    'user_email' => 'cm-browser-nested-subaccount@example.test',
    'first_name' => 'CM Browser',
    'last_name' => 'Nested Subaccount',
    'role' => 'customer',
));
if (is_wp_error($nested_subaccount_user_id)) {
    fwrite(STDERR, 'Could not create nested browser subaccount: ' . $nested_subaccount_user_id->get_error_message() . PHP_EOL);
    exit(1);
}
update_user_meta($subaccount_user_id, 'b2bking_account_permission_buy', 'yes');
update_user_meta($subaccount_user_id, 'b2bking_subaccounts_list', (string) $nested_subaccount_user_id);
update_user_meta($nested_subaccount_user_id, 'b2bking_b2buser', 'yes');
update_user_meta($nested_subaccount_user_id, 'b2bking_customergroup', (int) $subaccount_group_id);
update_user_meta($nested_subaccount_user_id, 'b2bking_account_type', 'subaccount');
update_user_meta($nested_subaccount_user_id, 'b2bking_account_parent', (int) $subaccount_user_id);
update_user_meta($nested_subaccount_user_id, 'b2bking_account_permission_buy', 'yes');
update_user_meta($nested_subaccount_user_id, 'b2bking_account_permission_buy_approval', 'yes');
add_option('cm_browser_nested_subaccount_user_id', (int) $nested_subaccount_user_id);

$nested_order = wc_create_order(array('customer_id' => (int) $nested_subaccount_user_id));
if (is_wp_error($nested_order) || !$nested_order) {
    fwrite(STDERR, 'Could not create nested Company Approval order fixture' . PHP_EOL);
    exit(1);
}
$nested_order->add_product($fractional_approval_product, 1);
$nested_order->set_billing_email('cm-browser-nested-approval-order@example.test');
$nested_order->set_payment_method('b2bking-approval-gateway');
$nested_order->set_payment_method_title('Company Approval');
$nested_order->calculate_totals();
$nested_order->update_meta_data('b2bking_order_approval_gateway', 'yes');
$nested_order->set_status('pcompany');
$nested_order->save();
add_option('cm_browser_nested_approval_order_id', (int) $nested_order->get_id());
add_option('cm_browser_subaccount_group_id', (int) $subaccount_group_id);

// WooCommerce Coming Soon remains enabled for the CI site. Exclude only the three
// disposable customer accounts so storefront/checkout acceptance can exercise real users.
$mu_plugin_directory = defined('WPMU_PLUGIN_DIR') ? WPMU_PLUGIN_DIR : WP_CONTENT_DIR . '/mu-plugins';
if (!is_dir($mu_plugin_directory)) {
    wp_mkdir_p($mu_plugin_directory);
}
$coming_soon_exclusion_path = trailingslashit($mu_plugin_directory) . 'cm-browser-coming-soon-exclusion.php';
$coming_soon_exclusion_code = "<?php\n"
    . "add_filter('woocommerce_coming_soon_exclude', function (\$excluded) {\n"
    . "    \$test_user_ids = array((int) get_option('cm_browser_subaccount_user_id', 0), (int) get_option('cm_browser_allowed_subaccount_user_id', 0), (int) get_option('cm_browser_approval_subaccount_user_id', 0), (int) get_option('cm_browser_nested_subaccount_user_id', 0));\n"
    . "    return in_array(get_current_user_id(), \$test_user_ids, true) ? true : \$excluded;\n"
    . "}, 99);\n";
if (file_put_contents($coming_soon_exclusion_path, $coming_soon_exclusion_code) === false) {
    fwrite(STDERR, 'Could not create the scoped Coming Soon test exclusion' . PHP_EOL);
    exit(1);
}

$approval_notification_capture_path = trailingslashit($mu_plugin_directory) . 'cm-browser-approval-notification-capture.php';
$approval_notification_capture_code = <<<'PHP'
<?php
add_action('b2bking_new_message_notification', function ($email_address, $message, $userid, $conversationid) {
    $approval_user = get_user_by('id', (int) get_option('cm_browser_approval_subaccount_user_id', 0));
    if (!$approval_user || strtolower((string) $email_address) !== strtolower($approval_user->user_email)) {
        return;
    }

    update_option('cm_browser_approval_notification_event', array(
        'recipient' => (string) $email_address,
        'message' => (string) $message,
        'userid' => (string) $userid,
        'conversationid' => (int) $conversationid,
    ));
}, 20, 4);

add_filter('pre_wp_mail', function ($pre_wp_mail, $atts) {
    $approval_user = get_user_by('id', (int) get_option('cm_browser_approval_subaccount_user_id', 0));
    if (!$approval_user || !is_array($atts)) {
        return $pre_wp_mail;
    }

    $to = $atts['to'] ?? array();
    $recipients = is_array($to) ? $to : preg_split('/[,;]/', (string) $to);
    $recipients = array_map(function ($recipient) {
        return strtolower(sanitize_email(trim((string) $recipient)));
    }, $recipients);
    $plain_message = wp_strip_all_tags((string) ($atts['message'] ?? ''));

    if (!in_array(strtolower($approval_user->user_email), $recipients, true)
        || stripos($plain_message, 'approved by the main account') === false
    ) {
        return $pre_wp_mail;
    }

    update_option('cm_browser_approval_wp_mail_capture', array(
        'to' => $to,
        'subject' => (string) ($atts['subject'] ?? ''),
        'message' => (string) ($atts['message'] ?? ''),
    ));

    // Short-circuit only this disposable approval notification; do not send external mail.
    return true;
}, 10, 2);

add_action('b2bking_new_message_notification', function ($email_address, $message, $userid, $conversationid) {
    $nested_user = get_user_by('id', (int) get_option('cm_browser_nested_subaccount_user_id', 0));
    if (!$nested_user || strtolower((string) $email_address) !== strtolower($nested_user->user_email)) {
        return;
    }

    update_option('cm_browser_nested_approval_notification_event', array(
        'recipient' => (string) $email_address,
        'message' => (string) $message,
        'userid' => (string) $userid,
        'conversationid' => (int) $conversationid,
    ));
}, 20, 4);

add_filter('pre_wp_mail', function ($pre_wp_mail, $atts) {
    $nested_user = get_user_by('id', (int) get_option('cm_browser_nested_subaccount_user_id', 0));
    if (!$nested_user || !is_array($atts)) {
        return $pre_wp_mail;
    }

    $to = $atts['to'] ?? array();
    $recipients = is_array($to) ? $to : preg_split('/[,;]/', (string) $to);
    $recipients = array_map(function ($recipient) {
        return strtolower(sanitize_email(trim((string) $recipient)));
    }, $recipients);
    $plain_message = wp_strip_all_tags((string) ($atts['message'] ?? ''));

    if (!in_array(strtolower($nested_user->user_email), $recipients, true)
        || stripos($plain_message, 'approved by the main account') === false
    ) {
        return $pre_wp_mail;
    }

    update_option('cm_browser_nested_approval_wp_mail_capture', array(
        'to' => $to,
        'subject' => (string) ($atts['subject'] ?? ''),
        'message' => (string) ($atts['message'] ?? ''),
    ));

    // Short-circuit only this disposable nested approval notification.
    return true;
}, 11, 2);

add_action('wp_head', function () {
    if (is_user_logged_in() && !is_admin()) {
        echo '<script>window.cmBrowserNestedApprovalOrderId=' . (int) get_option('cm_browser_nested_approval_order_id', 0) . ';</script>';
    }
}, 1);
PHP;
if (file_put_contents($approval_notification_capture_path, $approval_notification_capture_code) === false) {
    fwrite(STDERR, 'Could not create the scoped approval notification capture' . PHP_EOL);
    exit(1);
}

foreach ($required_multiple_options as $option_name => $option_value) {
    $saved_exists_name = 'cm_browser_original_' . $option_name . '_exists';
    $saved_value_name = 'cm_browser_original_' . $option_name . '_value';
    if (get_option($saved_exists_name, '__missing__') === '__missing__') {
        $option_exists = $wpdb->get_var($wpdb->prepare(
            "SELECT option_name FROM {$wpdb->options} WHERE option_name = %s LIMIT 1",
            $option_name
        ));
        add_option($saved_exists_name, $option_exists ? 'yes' : 'no');
        add_option($saved_value_name, get_option($option_name, ''));
    }
    update_option($option_name, $option_value);
}


$existing_variable_page = get_page_by_path('cm-browser-variable-product-test', OBJECT, 'page');
if ($existing_variable_page) {
    wp_delete_post($existing_variable_page->ID, true);
}
$variable_page_id = wp_insert_post(array(
    'post_type' => 'page',
    'post_status' => 'publish',
    'post_title' => 'CM Browser Variable Product Test',
    'post_name' => 'cm-browser-variable-product-test',
    'post_content' => '[product_page id="' . (int) $variable_product_id . '"]',
), true);
if (is_wp_error($variable_page_id)) {
    fwrite(STDERR, 'Could not create CM Browser variable product page: ' . $variable_page_id->get_error_message() . PHP_EOL);
    exit(1);
}

$existing_cart_page = get_page_by_path('cm-browser-cart-test', OBJECT, 'page');
if ($existing_cart_page) {
    wp_delete_post($existing_cart_page->ID, true);
}

$cart_page_id = wp_insert_post(array(
    'post_type' => 'page',
    'post_status' => 'publish',
    'post_title' => 'CM Browser Cart Test',
    'post_name' => 'cm-browser-cart-test',
    'post_content' => '[woocommerce_cart]',
), true);

if (is_wp_error($cart_page_id)) {
    fwrite(STDERR, 'Could not create CM Browser cart page: ' . $cart_page_id->get_error_message() . PHP_EOL);
    exit(1);
}

update_option('woocommerce_cart_page_id', (int) $cart_page_id);

$existing_classic_checkout_page = get_page_by_path('cm-browser-classic-checkout-test', OBJECT, 'page');
if ($existing_classic_checkout_page) {
    wp_delete_post($existing_classic_checkout_page->ID, true);
}
$classic_checkout_page_id = wp_insert_post(array(
    'post_type' => 'page',
    'post_status' => 'publish',
    'post_title' => 'CM Browser Classic Checkout Test',
    'post_name' => 'cm-browser-classic-checkout-test',
    'post_content' => '[woocommerce_checkout]',
), true);
if (is_wp_error($classic_checkout_page_id)) {
    fwrite(STDERR, 'Could not create CM Browser classic checkout page: ' . $classic_checkout_page_id->get_error_message() . PHP_EOL);
    exit(1);
}

update_option('woocommerce_cart_redirect_after_add', 'no');
wc_delete_product_transients($product_id);

echo "Seeded 25 Dynamic Rules fixtures, storefront product and classic cart page" . PHP_EOL;
