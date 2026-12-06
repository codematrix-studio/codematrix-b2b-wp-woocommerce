<?php
/**
 * Remove isolated Dynamic Rules fixtures after browser acceptance tests.
 */
if (!defined('ABSPATH')) {
    exit(1);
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
echo "Removed Dynamic Rules browser fixtures" . PHP_EOL;
