<?php
/**
 * Verify the integrated plugin can remain active without WooCommerce.
 *
 * WP_ADMIN must be defined before WordPress is loaded so the real admin
 * bootstrap and dependency notice are exercised.
 */

define( 'WP_ADMIN', true );
require rtrim( (string) getenv( 'WP_PATH' ), '/\\\\' ) . '/wp-load.php';
require_once ABSPATH . 'wp-admin/includes/plugin.php';

function codematrix_no_woocommerce_assert( $condition, $message ) {
	if ( ! $condition ) {
		fwrite( STDERR, 'FAIL: ' . $message . PHP_EOL );
		exit( 1 );
	}

	echo 'PASS: ' . $message . PHP_EOL;
}

wp_set_current_user( 1 );

codematrix_no_woocommerce_assert(
	is_plugin_active( 'codematrix-b2b/b2bking.php' ),
	'CodeMatrix B2B remains active without WooCommerce'
);
codematrix_no_woocommerce_assert(
	! defined( 'WC_PLUGIN_FILE' ),
	'WooCommerce is not loaded in the test request'
);
codematrix_no_woocommerce_assert(
	function_exists( 'b2bking' ) && class_exists( 'B2bking' ),
	'integrated B2BKing core bootstrap remains available without WooCommerce'
);
codematrix_no_woocommerce_assert(
	class_exists( 'B2bking_Admin' ),
	'admin bootstrap loads without WooCommerce'
);

$module_classes = array(
	'B2BKing_Customer_Pricing_Module',
	'B2BKing_Early_Access_Module',
	'B2BKing_Dynamic_Rules_Pro',
	'B2BKing_Group_Rules_Pro',
);

foreach ( $module_classes as $module_class ) {
	codematrix_no_woocommerce_assert(
		! class_exists( $module_class, false ),
		$module_class . ' is not loaded without WooCommerce'
	);
}

require_once ABSPATH . 'wp-admin/includes/class-wp-screen.php';
require_once ABSPATH . 'wp-admin/includes/screen.php';
set_current_screen( 'dashboard' );

ob_start();
do_action( 'admin_notices' );
$admin_notices = (string) ob_get_clean();

codematrix_no_woocommerce_assert(
	false !== strpos( $admin_notices, 'requires WooCommerce to be installed and active' ),
	'admin displays the WooCommerce dependency warning'
);
