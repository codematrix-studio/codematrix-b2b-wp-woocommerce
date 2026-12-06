<?php

/**
 * Fires when the plugin is uninstalled.
 */

// If uninstall not called from WordPress, then exit.
if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

// Check if Keep Data and Settings on Uninstall option is activated. If activated, do not erase data and settings
$keep_data_setting = boolval(apply_filters('b2bking_keepdata_uninstall', get_option( 'b2bking_keepdata_setting', 1 )));

// Read legacy license identifiers before the plugin options are removed.
$legacy_license_email = get_option('b2bking_license_email_setting', '');
$legacy_license_key = get_option('b2bking_license_key_setting', '');

// If "keep data" option is NOT activated
if (!$keep_data_setting) {

	// clear options
	global $wpdb;
	$plugin_options = $wpdb->get_results( "SELECT option_name FROM $wpdb->options WHERE option_name LIKE '%b2bking%'" );
	foreach( $plugin_options as $option ) {
	    delete_option( $option->option_name );
	}

	// Remove only this plugin's legacy activation options. The generic
	// pluginactivation_ prefix is shared and must not be deleted globally.
	if (
		is_string($legacy_license_email) && '' !== $legacy_license_email &&
		is_string($legacy_license_key) && '' !== $legacy_license_key
	) {
		$legacy_activation_prefix = 'pluginactivation_' . $legacy_license_email . '_' . $legacy_license_key . '_';
		$wpdb->query(
			$wpdb->prepare(
				"DELETE FROM {$wpdb->options} WHERE option_name LIKE %s",
				$wpdb->esc_like($legacy_activation_prefix) . '%'
			)
		);
	}
	delete_transient( 'b2bking_use_fallback_updates' );
	if ( is_multisite() ) {
		delete_site_option( 'b2bking_addon_updates' );
	}

	// Delete all plugin records, including unpublished and trashed posts.
	$post_types = array('b2bking_custom_role', 'b2bking_custom_field', 'b2bking_group', 'b2bking_rule', 'b2bking_offer', 'b2bking_conversation');
	$plugin_post_statuses = array('publish', 'future', 'draft', 'pending', 'private', 'trash', 'auto-draft');
	foreach ($post_types as $type) {
		$allposts = get_posts(array(
			'post_type'      => $type,
			'post_status'    => $plugin_post_statuses,
			'numberposts'    => -1,
			'fields'         => 'ids',
		));
		foreach ($allposts as $post_id) {
			wp_delete_post(absint($post_id), true);
		}
	}

	// clear user metadata
	$wpdb->query("DELETE FROM $wpdb->usermeta WHERE meta_key LIKE '%b2bking%'");

	// clear product metadata
	$wpdb->query("DELETE FROM $wpdb->postmeta WHERE meta_key LIKE '%b2bking%'");

	// clear high-performance customer price storage for the current site
	$table = $wpdb->prefix.'b2bking_customer_prices';
	$wpdb->query("DROP TABLE IF EXISTS {$table}");
	if (is_multisite()) {
		$site_id = get_current_blog_id();
		$sites = array_map('absint', (array) get_network_option(null, 'b2bking_price_storage_active_sites', array()));
		if (in_array($site_id, $sites, true)) {
			update_network_option(null, 'b2bking_price_storage_active_sites', array_values(array_diff($sites, array($site_id))));
		}
	}
	  
}
