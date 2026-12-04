<?php
/*
/**
 * Plugin Name:       B2BKing Pro
 * Plugin URI:        b2bkingplugin.com
 * Description:       B2BKing is the complete solution for turning WooCommerce into an enterprise-level B2B e-commerce platform.
 * Version:           5.7.00
 * Author:            WebWizards
 * Author URI:        webwizards.dev
 * Text Domain:       b2bking
 * Domain Path:       /languages
 * WC requires at least: 5.0.0
 * WC tested up to: 11.3.1
 */

// If this file is called directly, abort.
if ( ! defined( 'WPINC' ) ) {
	die;
}

if ( ! defined( 'B2BKING_VERSION' ) ) {
	define(	'B2BKING_VERSION', 'v5.7.00');
}
if ( ! defined( 'B2BKING_FILE_RELEASE' ) ) { // dev or production
	define(	'B2BKING_FILE_RELEASE', 'PROD');
}


if ( ! defined( 'B2BKING_DIR' ) ) {
	define( 'B2BKING_DIR', plugin_dir_path( __FILE__ ) );
}

if ( ! defined( 'B2BKINGMAIN_DIR' ) ) {
	define( 'B2BKINGMAIN_DIR', plugin_dir_path( __FILE__ ) );
}

if ( ! defined( 'B2BKING_LANG' ) ){
	define( 'B2BKING_LANG', basename( dirname( __FILE__ ) ) . '/languages' );
}

// Begins execution of the plugin.

if (!function_exists('b2bking_run')){
	function b2bking_run() {

		require_once ( B2BKING_DIR . 'includes/class-b2bking-global-helper.php' );
		require_once ( B2BKING_DIR . 'modules/price-storage/class-b2bking-price-storage.php' );
		require_once ( B2BKING_DIR . 'modules/registration-files/class-b2bking-registration-files.php' );
		require_once ( B2BKING_DIR . 'includes/components/class-b2bking-dynamic-rule-conditions.php' );
		require_once ( B2BKING_DIR . 'includes/components/class-b2bking-email-controls.php' );
		require_once ( B2BKING_DIR . 'includes/components/class-b2bking-mcp.php' );
		require_once ( B2BKING_DIR . 'includes/components/class-b2bking-shopify-rest.php' );
		B2bking_Dynamic_Rule_Conditions::init();

		if (!function_exists('b2bking')){
			function b2bking() {
			    return B2bking_Globalhelper::init();
			}
		}

		if (!function_exists('b2bking_activate')){
			function b2bking_activate() {
				require_once B2BKING_DIR . 'includes/class-b2bking-activator.php';
				B2bking_Activator::activate();
			}
		}

		register_activation_hook( __FILE__, 'b2bking_activate' );

		// Always clean the Group Rules scheduler on plugin deactivation, even when the optional module is disabled.
		register_deactivation_hook(__FILE__, function() {
			if (class_exists('B2BKing_Group_Rules_Pro') && is_callable(array('B2BKing_Group_Rules_Pro', 'on_plugin_deactivation'))) {
				B2BKing_Group_Rules_Pro::on_plugin_deactivation();
			} else {
				wp_clear_scheduled_hook('b2bking_grpro_periodic_cron');
				delete_option('b2bking_grpro_cron_offset');
				delete_option('b2bking_grpro_cron_last_full_sweep');
			}
		});

		// deactivate private store plugin if active
		register_activation_hook(__FILE__, function() {
		    // Check multiple possible paths for the helper plugin
		    $possible_paths = [
		        'b2bking-private-store-for-woocommerce/b2bking.php',  
		        'private-store-for-woocommerce/b2bking.php',                
		    ];
		    
		    foreach ($possible_paths as $plugin_path) {
		        if (is_plugin_active($plugin_path)) {
		            deactivate_plugins($plugin_path);
		            set_transient('b2bking_helper_deactivated', true, 30);
		            break; // Stop after deactivating the first match
		        }
		    }
		});

		require B2BKING_DIR . 'includes/class-b2bking.php';

		// Load plugin language
		add_action( 'plugins_loaded', 'b2bking_load_language');
		function b2bking_load_language() {
			load_plugin_textdomain( 'b2bking', FALSE, basename( dirname( __FILE__ ) ) . '/languages');
		}

		global $b2bking_plugin;
		$b2bking_plugin = new B2bking();
	}

	b2bking_run();
} else {

    if ( ! function_exists( 'b2bking_activation_error' ) ) {
        function b2bking_activation_error() {
            require_once( ABSPATH . 'wp-admin/includes/plugin.php' );
            deactivate_plugins( plugin_basename( __FILE__ ) );
            if ( isset( $_GET['activate'] ) ) {
                unset( $_GET['activate'] );
            }
            wp_die( 'The plugin could not be activated because another version of B2BKing Pro, version '.B2BKING_VERSION.' is already active. <strong>Please deactivate version '.B2BKING_VERSION.' before activating this one.</strong>');
        }
    }

    register_activation_hook( __FILE__, 'b2bking_activation_error' );

}

add_action( 'before_woocommerce_init', function() {
	if ( class_exists( \Automattic\WooCommerce\Utilities\FeaturesUtil::class ) ) {
		\Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility( 'custom_order_tables', __FILE__, true );
		\Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility('cart_checkout_blocks', __FILE__, true);
	}
	
} );
