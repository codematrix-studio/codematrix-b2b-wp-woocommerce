<?php
/**
 * Remove isolated CRM Hub browser-acceptance fixtures.
 */
if (!defined('ABSPATH')) {
    exit(1);
}

require_once ABSPATH . 'wp-admin/includes/user.php';

$user_id = (int) get_option('cm_crm_hub_browser_fixture_user_id', 0);
$group_id = (int) get_option('cm_crm_hub_browser_fixture_group_id', 0);
$attachment_id = (int) get_option('cm_crm_hub_browser_fixture_attachment_id', 0);
$product_ids = (array) get_option('cm_crm_hub_browser_fixture_product_ids', array());

if ($user_id) {
    wp_delete_user($user_id);
}
if ($group_id) {
    wp_delete_post($group_id, true);
}
if ($attachment_id) {
    wp_delete_attachment($attachment_id, true);
}
foreach ($product_ids as $product_id) {
    wp_delete_post((int) $product_id, true);
}

delete_option('cm_crm_hub_browser_fixture_user_id');
delete_option('cm_crm_hub_browser_fixture_group_id');
delete_option('cm_crm_hub_browser_fixture_attachment_id');
delete_option('cm_crm_hub_browser_fixture_product_ids');
