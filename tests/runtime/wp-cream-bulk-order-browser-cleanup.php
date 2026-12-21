<?php
/**
 * Remove isolated Cream bulk-order fixtures after Playwright acceptance tests.
 */
if (!defined('ABSPATH')) {
    exit(1);
}

foreach (array('cm-cream-public-no-datatables', 'cm-cream-public-purchase-lists') as $slug) {
    $fixture_page = get_page_by_path($slug, OBJECT, 'page');
    if ($fixture_page) {
        wp_delete_post($fixture_page->ID, true);
    }
}

$page = get_page_by_path('cm-cream-bulk-order-browser', OBJECT, 'page');
if ($page) {
    wp_delete_post($page->ID, true);
}

$product_slugs = array(
    'cm-cream-bulk-browser-alpha',
    'cm-cream-bulk-browser-beta',
    'cm-cream-bulk-browser-gamma',
);

foreach ($product_slugs as $slug) {
    $product = get_page_by_path($slug, OBJECT, 'product');
    if ($product) {
        wp_delete_post($product->ID, true);
    }
}

$fixture_options = array(
    'b2bking_enable_bulk_order_form_setting',
    'b2bking_all_products_visible_all_users_setting',
    'b2bking_search_each_variation_setting',
    'b2bking_order_form_creme_cart_button_setting',
    'b2bking_enable_purchase_lists_setting',
);

foreach ($fixture_options as $option_name) {
    $exists_key = 'cm_cream_browser_original_' . $option_name . '_exists';
    $value_key = 'cm_cream_browser_original_' . $option_name . '_value';
    $saved_exists = get_option($exists_key, '__missing__');

    if ($saved_exists === 'yes') {
        update_option($option_name, get_option($value_key, ''));
    } elseif ($saved_exists === 'no') {
        delete_option($option_name);
    }

    delete_option($exists_key);
    delete_option($value_key);
}

echo 'Removed Cream bulk-order browser fixtures and restored original options' . PHP_EOL;
