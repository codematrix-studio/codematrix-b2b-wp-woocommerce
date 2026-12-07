<?php
/**
 * Remove isolated Dynamic Rules fixtures after browser acceptance tests.
 */
if (!defined('ABSPATH')) {
    exit(1);
}
// Remove only the disposable Store API checkout order created by browser acceptance.
$checkout_orders = wc_get_orders(array(
    'billing_email' => 'cm-browser-checkout@example.test',
    'limit' => -1,
    'return' => 'objects',
));
foreach ($checkout_orders as $checkout_order) {
    $checkout_order->delete(true);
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

$product = get_page_by_path('cm-browser-storefront-product', OBJECT, 'product');
if ($product) {
    wp_delete_post($product->ID, true);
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

echo "Removed Dynamic Rules browser fixtures and restored WooCommerce cart options" . PHP_EOL;
