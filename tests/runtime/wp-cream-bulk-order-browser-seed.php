<?php
/**
 * Seed isolated Cream bulk-order fixtures for Playwright acceptance tests.
 */
if (!defined('ABSPATH')) {
    exit(1);
}

if (!class_exists('WooCommerce') || !function_exists('wc_get_product')) {
    fwrite(STDERR, 'WooCommerce is required for Cream bulk-order browser fixtures' . PHP_EOL);
    exit(1);
}

global $wpdb;

$fixture_options = array(
    'b2bking_enable_bulk_order_form_setting' => 1,
    'b2bking_all_products_visible_all_users_setting' => 1,
    'b2bking_search_each_variation_setting' => 0,
    'b2bking_order_form_creme_cart_button_setting' => 'carticon',
    'b2bking_enable_purchase_lists_setting' => 1,
);

foreach ($fixture_options as $option_name => $fixture_value) {
    $exists_key = 'cm_cream_browser_original_' . $option_name . '_exists';
    $value_key = 'cm_cream_browser_original_' . $option_name . '_value';
    $saved_exists = get_option($exists_key, '__missing__');

    if ($saved_exists !== '__missing__') {
        if ($saved_exists === 'yes') {
            update_option($option_name, get_option($value_key, ''));
        } else {
            delete_option($option_name);
        }
        delete_option($exists_key);
        delete_option($value_key);
    }

    $option_exists = $wpdb->get_var($wpdb->prepare(
        "SELECT option_name FROM {$wpdb->options} WHERE option_name = %s LIMIT 1",
        $option_name
    ));

    add_option($exists_key, $option_exists ? 'yes' : 'no', '', false);
    if ($option_exists) {
        add_option($value_key, get_option($option_name), '', false);
    }

    update_option($option_name, $fixture_value);
}

$product_fixtures = array(
    array(
        'slug' => 'cm-cream-bulk-browser-alpha',
        'name' => 'CM Cream Bulk Browser Alpha',
        'sku' => 'CM-CREAM-BROWSER-ALPHA',
        'price' => '12.00',
    ),
    array(
        'slug' => 'cm-cream-bulk-browser-beta',
        'name' => 'CM Cream Bulk Browser Beta',
        'sku' => 'CM-CREAM-BROWSER-BETA',
        'price' => '7.00',
    ),
    array(
        'slug' => 'cm-cream-bulk-browser-gamma',
        'name' => 'CM Cream Bulk Browser Gamma',
        'sku' => 'CM-CREAM-BROWSER-GAMMA',
        'price' => '5.00',
    ),
);

$product_ids = array();

foreach ($product_fixtures as $fixture) {
    $existing_product = get_page_by_path($fixture['slug'], OBJECT, 'product');
    if ($existing_product) {
        wp_delete_post($existing_product->ID, true);
    }

    $product = new WC_Product_Simple();
    $product->set_name($fixture['name']);
    $product->set_slug($fixture['slug']);
    $product->set_status('publish');
    $product->set_catalog_visibility('visible');
    $product->set_virtual(true);
    $product->set_sold_individually(false);
    $product->set_regular_price($fixture['price']);
    $product->set_price($fixture['price']);
    $product->set_tax_status('none');
    $product->set_stock_status('instock');
    $product->set_manage_stock(false);
    $product->set_sku($fixture['sku']);

    $product_id = $product->save();
    if (!$product_id) {
        fwrite(STDERR, 'Could not create Cream browser product: ' . $fixture['name'] . PHP_EOL);
        exit(1);
    }

    wc_delete_product_transients($product_id);
    $product_ids[$fixture['slug']] = (int) $product_id;
}

$page_slug = 'cm-cream-bulk-order-browser';
$existing_page = get_page_by_path($page_slug, OBJECT, 'page');
if ($existing_page) {
    wp_delete_post($existing_page->ID, true);
}

$first_shortcode = sprintf(
    '[b2bking_bulkorder theme="cream" product_list="%d,%d" multiselect="yes" sortby="atoz"]',
    $product_ids['cm-cream-bulk-browser-alpha'],
    $product_ids['cm-cream-bulk-browser-beta']
);
$second_shortcode = sprintf(
    '[b2bking_bulkorder theme="cream" product_list="%d" multiselect="yes" sortby="atoz"]',
    $product_ids['cm-cream-bulk-browser-gamma']
);

$page_id = wp_insert_post(array(
    'post_type' => 'page',
    'post_status' => 'publish',
    'post_title' => 'CM Cream Bulk Order Browser Fixture',
    'post_name' => $page_slug,
    'post_content' => '<div id="cm-cream-bulkorder-form-alpha">' . $first_shortcode . '</div>'
        . '<div id="cm-cream-bulkorder-form-beta">' . $second_shortcode . '</div>',
), true);

if (is_wp_error($page_id) || !$page_id) {
    fwrite(STDERR, 'Could not create Cream bulk-order browser fixture page' . PHP_EOL);
    exit(1);
}

$dependency_fixture_pages = array(
    array(
        'slug' => 'cm-cream-public-no-datatables',
        'title' => 'CM Cream Public Page Without DataTables',
        'content' => '<p>Ordinary front-end fixture page.</p>',
    ),
    array(
        'slug' => 'cm-cream-public-purchase-lists',
        'title' => 'CM Cream Public Purchase Lists Fixture',
        'content' => '[b2bking_purchaselists]',
    ),
);

foreach ($dependency_fixture_pages as $fixture_page) {
    $old_page = get_page_by_path($fixture_page['slug'], OBJECT, 'page');
    if ($old_page) {
        wp_delete_post($old_page->ID, true);
    }

    $fixture_page_id = wp_insert_post(array(
        'post_type' => 'page',
        'post_status' => 'publish',
        'post_title' => $fixture_page['title'],
        'post_name' => $fixture_page['slug'],
        'post_content' => $fixture_page['content'],
    ), true);

    if (is_wp_error($fixture_page_id) || !$fixture_page_id) {
        fwrite(STDERR, 'Could not create public dependency fixture page: ' . $fixture_page['slug'] . PHP_EOL);
        exit(1);
    }
}

echo 'PASS: seeded two Cream bulk-order forms and three disposable products; page ID '
    . (int) $page_id . '; product IDs ' . implode(',', $product_ids) . PHP_EOL;
