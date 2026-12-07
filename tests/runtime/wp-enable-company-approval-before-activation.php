<?php
/**
 * Prepare the Company Approval gateway option before the plugin is loaded.
 *
 * The plugin registers this gateway conditionally during bootstrap, so setting
 * the option in the later browser seed step is too late.
 */
if (!defined('ABSPATH')) {
    exit(1);
}

global $wpdb;

$option_name = 'b2bking_enable_company_approval_setting';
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

update_option($option_name, 1);

echo "PASS: Company Approval gateway is enabled before CodeMatrix B2B plugin activation" . PHP_EOL;
