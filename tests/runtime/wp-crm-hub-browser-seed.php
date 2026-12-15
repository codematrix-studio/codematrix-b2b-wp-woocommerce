<?php
/**
 * Seed isolated CRM Hub browser-acceptance fixtures.
 */
if (!defined('ABSPATH')) {
    exit(1);
}

require_once ABSPATH . 'wp-admin/includes/user.php';
require_once ABSPATH . 'wp-admin/includes/file.php';
require_once ABSPATH . 'wp-admin/includes/image.php';

foreach ((array) get_option('cm_crm_hub_browser_fixture_product_ids', array()) as $old_product_id) {
    wp_delete_post((int) $old_product_id, true);
}
$fixture_user = get_user_by('login', 'cm_crm_hub_browser_fixture');
if ($fixture_user) {
    wp_delete_user($fixture_user->ID);
}
$fixture_group = get_page_by_title('CM CRM Hub Browser Fixture Group', OBJECT, 'b2bking_group');
if ($fixture_group) {
    wp_delete_post($fixture_group->ID, true);
}
$fixture_attachment = get_page_by_title('CM CRM Hub Browser Fixture File', OBJECT, 'attachment');
if ($fixture_attachment) {
    wp_delete_attachment($fixture_attachment->ID, true);
}

$group_id = wp_insert_post(array(
    'post_type' => 'b2bking_group',
    'post_status' => 'publish',
    'post_title' => 'CM CRM Hub Browser Fixture Group',
), true);
if (is_wp_error($group_id)) {
    fwrite(STDERR, 'Could not create CRM Hub fixture group: ' . $group_id->get_error_message() . PHP_EOL);
    exit(1);
}

$user_id = wp_insert_user(array(
    'user_login' => 'cm_crm_hub_browser_fixture',
    'user_pass' => 'CM_CRM_Hub_Browser_Pass_123!',
    'user_email' => 'cm-crm-hub-browser@example.test',
    'first_name' => 'CM CRM Hub',
    'last_name' => 'Fixture',
    'role' => 'customer',
));
if (is_wp_error($user_id)) {
    fwrite(STDERR, 'Could not create CRM Hub fixture customer: ' . $user_id->get_error_message() . PHP_EOL);
    exit(1);
}
update_user_meta($user_id, 'b2bking_b2buser', 'yes');
update_user_meta($user_id, 'b2bking_account_approved', 'no');
update_user_meta($user_id, 'b2bking_account_type', 'customer');
update_user_meta($user_id, 'billing_company', 'CM CRM Hub Fixture Ltd');
update_user_meta($user_id, 'b2bking_crm_notes', 'Initial CRM Hub fixture note');

$product_ids = array();
foreach (array(
    array('name' => 'CM CRM Hub Pricing Fixture A', 'sku' => 'cm-crm-hub-price-a', 'regular' => '100', 'customer_price' => '80'),
    array('name' => 'CM CRM Hub Pricing Fixture B', 'sku' => 'cm-crm-hub-price-b', 'regular' => '200', 'customer_price' => '160'),
) as $product_data) {
    $product = new WC_Product_Simple();
    $product->set_name($product_data['name']);
    $product->set_status('publish');
    $product->set_sku($product_data['sku']);
    $product->set_regular_price($product_data['regular']);
    $product->set_price($product_data['regular']);
    $product_id = $product->save();
    if (!$product_id) {
        fwrite(STDERR, 'Could not create CRM Hub Customer Pricing fixture product.' . PHP_EOL);
        exit(1);
    }
    if (!b2bking()->set_user_product_prices($product_id, $user_id, $product_data['customer_price'], '')) {
        fwrite(STDERR, 'Could not set CRM Hub Customer Pricing fixture price.' . PHP_EOL);
        exit(1);
    }
    $product_ids[] = (int) $product_id;
}


$upload = wp_upload_bits('cm-crm-hub-browser-fixture.txt', null, 'CodeMatrix CRM Hub browser fixture file.');
if (!empty($upload['error'])) {
    fwrite(STDERR, 'Could not create CRM Hub fixture upload: ' . $upload['error'] . PHP_EOL);
    exit(1);
}
$attachment_id = wp_insert_attachment(array(
    'post_mime_type' => 'text/plain',
    'post_title' => 'CM CRM Hub Browser Fixture File',
    'post_status' => 'inherit',
), $upload['file']);
if (is_wp_error($attachment_id)) {
    @unlink($upload['file']);
    fwrite(STDERR, 'Could not register CRM Hub fixture attachment: ' . $attachment_id->get_error_message() . PHP_EOL);
    exit(1);
}
update_attached_file($attachment_id, $upload['file']);

update_option('cm_crm_hub_browser_fixture_user_id', (int) $user_id, false);
update_option('cm_crm_hub_browser_fixture_group_id', (int) $group_id, false);
update_option('cm_crm_hub_browser_fixture_attachment_id', (int) $attachment_id, false);
update_option('cm_crm_hub_browser_fixture_product_ids', $product_ids, false);

echo wp_json_encode(array(
    'user_id' => (int) $user_id,
    'group_id' => (int) $group_id,
    'attachment_id' => (int) $attachment_id,
    'product_ids' => $product_ids,
));
