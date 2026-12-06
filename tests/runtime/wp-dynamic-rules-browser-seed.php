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
echo "Seeded 25 Dynamic Rules browser fixtures" . PHP_EOL;
