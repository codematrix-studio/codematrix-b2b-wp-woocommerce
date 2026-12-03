<?php
/*
/**
 * Plugin Name:       CodeMatrix B2B for WooCommerce
 * Plugin URI:        https://b2bkingplugin.com
 * Description:       B2BKing is the complete solution for turning WooCommerce into an enterprise-level B2B e-commerce platform. Core Plugin.
 * Version:           5.2.80
 * Author:            WebWizards
 * Author URI:        kingsplugins.com
 * Text Domain:       codematrix-b2b
 * Domain Path:       /languages
 * WC requires at least: 5.0.0
 * WC tested up to: 11.3.0
 */

// If this file is called directly, abort.
if ( ! defined( 'WPINC' ) ) {
	die;
}

if ( ! defined( 'CODEMATRIX_B2B_DIR' ) ) {
	define( 'CODEMATRIX_B2B_DIR', plugin_dir_path( __FILE__ ) );
}
if ( ! defined( 'CODEMATRIX_B2B_VERSION' ) ) {
	define( 'CODEMATRIX_B2B_VERSION', 'v5.2.80' );
}

if ( ! defined( 'CODEMATRIX_B2B_LANG' ) ) {
	define( 'CODEMATRIX_B2B_LANG', basename( dirname( __FILE__ ) ) . '/languages' );
}

// Legacy aliases retained for external integrations using the original constants.
if ( ! defined( 'B2BKINGCORE_DIR' ) ) {
	define( 'B2BKINGCORE_DIR', CODEMATRIX_B2B_DIR );
}
if ( ! defined( 'B2BKINGCORE_VERSION' ) ) {
	define( 'B2BKINGCORE_VERSION', CODEMATRIX_B2B_VERSION );
}


function codematrix_b2b_activate() {
	require_once CODEMATRIX_B2B_DIR . 'includes/class-codematrix-b2b-activator.php';
	CodeMatrixB2B_Activator::activate();
}
register_activation_hook( __FILE__, 'codematrix_b2b_activate' );

require CODEMATRIX_B2B_DIR . 'includes/class-codematrix-b2b.php';

// Load plugin language
add_action( 'init', 'codematrix_b2b_load_language');
function codematrix_b2b_legacy_translation_catalog( $mofile, $domain ) {
	if ( 'codematrix-b2b' !== $domain || file_exists( $mofile ) ) {
		return $mofile;
	}

	$basename = basename( $mofile );
	$prefix = 'codematrix-b2b-';
	if ( 0 !== strpos( $basename, $prefix ) ) {
		return $mofile;
	}

	$legacy_mofile = dirname( $mofile ) . '/b2bking-' . substr( $basename, strlen( $prefix ) );
	return file_exists( $legacy_mofile ) ? $legacy_mofile : $mofile;
}
add_filter( 'load_textdomain_mofile', 'codematrix_b2b_legacy_translation_catalog', 10, 2 );

function codematrix_b2b_load_language() {
	load_plugin_textdomain( 'codematrix-b2b', false, CODEMATRIX_B2B_LANG );

	// Keep the old domain available for legacy B2BKing integrations.
	$legacy_language_path = defined( 'B2BKING_LANG' ) ? B2BKING_LANG : CODEMATRIX_B2B_LANG;
	load_plugin_textdomain( 'b2bking', false, $legacy_language_path );
}

// Begins execution of the plugin.
function codematrix_b2b_run() {

	require_once ( CODEMATRIX_B2B_DIR . 'includes/class-codematrix-b2b-global-helper.php' );

	if (!function_exists('codematrix_b2b_get_instance')) {
		function codematrix_b2b_get_instance() {
			return CodeMatrixB2B_GlobalHelper::init();
		}
	}

	// Legacy public accessor retained for B2BKing integrations.
	if (!function_exists('b2bking')) {
		function b2bking() {
			return codematrix_b2b_get_instance();
		}
	}

	
	$plugin = new CodeMatrixB2B_Core();
}

if (!defined('B2BKING_DIR') && get_option('b2bking_main_active', 'no') === 'no'){

	codematrix_b2b_run();

} else {
	add_action('plugins_loaded', function(){

		// important for correct plugin loading order
		if (class_exists('B2bking')){
			update_option('b2bking_main_active', 'yes');

			add_action( 'admin_notices', 'codematrix_b2b_activate_notification' );

		} else {
			update_option('b2bking_main_active', 'no');
		}
	});
}

add_action( 'before_woocommerce_init', function() {
	if ( class_exists( \Automattic\WooCommerce\Utilities\FeaturesUtil::class ) ) {
		\Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility( 'custom_order_tables', __FILE__, true );
	}
} );


function codematrix_b2b_activate_notification() {

	if ( defined( 'WC_PLUGIN_FILE' ) && defined('CODEMATRIX_B2B_DIR') ) {
		$license = get_option('b2bking_license_key_setting', '');
		if (empty($license)){

			// if B2BKING PRO EXISTS
			if ( defined( 'B2BKING_VERSION' ) || defined ('B2BKING_DIR')) {
				if (defined('B2BKING_VERSION')){
					$version_b2bking_pro = substr(B2BKING_VERSION, 1);
				} else {
					$version_b2bking_pro = '1.0'; // so old that we cannot get it, use 1.0 as placeholder
				}

				if ( version_compare($version_b2bking_pro, '4.8.0') == -1) { // lower than 4.8.00

					// if over 4.4, please activate
					if ( version_compare($version_b2bking_pro, '4.4.0') >= 0) { 
						?>
						<br>
						<div class="codematrix-b2b-dismiss-review-notice notice notice-info is-dismissible codematrix-b2b-main-notice">
							<?php
							$iconurl = plugins_url('includes/assets/images/codematrix-b2b-icon-gray.svg', __FILE__);
							?>
							<div class="codematrix-b2b-notice-left-screen">
								<img src="<?php echo esc_attr($iconurl);?>" class="codematrix-b2b-notice-icon">
							</div>
							<div class="codematrix-b2b-notice-right-screen">
								<h3><?php esc_html_e('Welcome to B2BKing Pro!','codematrix-b2b');?></h3>
								<p><?php esc_html_e('Please activate your license to get important plugin updates and premium support.','codematrix-b2b');?></p>
								<a href="<?php echo esc_attr(admin_url('admin.php?page=b2bking&tab=activate'));?>"><button type="button" class="button-primary codematrix-b2b-notice-button"><?php esc_html_e('Activate License','codematrix-b2b');?></button></a>
								<br><br>
							</div>
						</div>
						<?php
					} else {
						// if under 4.4 please update plugin, very old and no activation yet
						?>
						<br>
						<div class="codematrix-b2b-dismiss-review-notice notice notice-info is-dismissible codematrix-b2b-main-notice">
							<?php
							$iconurl = plugins_url('includes/assets/images/codematrix-b2b-icon-gray.svg', __FILE__);
							?>
							<div class="codematrix-b2b-notice-left-screen">
								<img src="<?php echo esc_attr($iconurl);?>" class="codematrix-b2b-notice-icon">
							</div>
							<div class="codematrix-b2b-notice-right-screen">
								<h4><?php esc_html_e('B2BKing Pro update notice!','codematrix-b2b');?></h4>
								<p><?php esc_html_e('You are running an old version of B2BKing Pro. Please update to get access to the latest features and improvements.','codematrix-b2b');?></p>
								<a target="_blank" href="https://b2bkingplugin.com/docs/how-to-update-b2bking-to-the-latest-version/"><button type="button" class="button-primary codematrix-b2b-notice-button"><?php esc_html_e('How to Update','codematrix-b2b');?></button></a>
								<br><br>
							</div>
						</div>
						<?php
					}

					?>
					<style type="text/css">
						img.codematrix-b2b-notice-icon {
						    width: 30px;
						    background: #f6f6f6;
						    padding: 9px 14px 14px 12px;
						    border-radius: 23px;
						    border: 1px solid #eaeaea;
						}
						.toplevel_page_b2bking img.codematrix-b2b-notice-icon, .b2bking_page_b2bking_tools img.codematrix-b2b-notice-icon, .b2bking_page_b2bking_dashboard img.codematrix-b2b-notice-icon, .b2bking_page_b2bking_reports img.codematrix-b2b-notice-icon {
						    width: 56px !important;
						}
						.codematrix-b2b-dismiss-review-notice {
						    display: flex;
						}
						.codematrix-b2b-notice-left-screen {
						    display: flex;
						    align-items: center;
						    padding: 0px 21px 0px 5px;
						}
						.codematrix-b2b-notice-button {
						    margin-top: 7px !important;
						    margin-right: 10px !important;
						}
						.codematrix-b2b-main-notice {
						    border-left-color: #e2ac4b;
						}
						button.button-secondary.codematrix-b2b-notice-button {
						    background: white !important;
						    border: 1px solid #ccc;
						    color: #333 !important;
						}
						button.button-secondary:hover.codematrix-b2b-notice-button {
						    border: 1px solid #a3a3a3;
						}
						button.button-primary.codematrix-b2b-notice-button, button.button-primary:focus.codematrix-b2b-notice-button, button.button-primary:target.codematrix-b2b-notice-button {
						    background: #e2ac4b;
						    border-color: #e2ac4b;
						}
						button.button-primary:hover.codematrix-b2b-notice-button {
						    background: #d18b0e;
						    border-color: #d18b0e;
						}
						.codematrix-b2b-notice-right-screen h3, .codematrix-b2b-notice-right-screen h4{
							margin-top: 16px;
						}
					</style>
					<?php

				}
			}
		}
	}
}
