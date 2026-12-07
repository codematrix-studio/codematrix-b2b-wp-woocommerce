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
        update_post_meta($variable_id, 'b2bking_quantity_product_step_b2c', '0.25');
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
update_option('woocommerce_cart_redirect_after_add', 'no');
wc_delete_product_transients($product_id);

echo "Seeded 25 Dynamic Rules fixtures, storefront product and classic cart page" . PHP_EOL;
