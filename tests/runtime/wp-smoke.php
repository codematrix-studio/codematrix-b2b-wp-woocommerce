<?php
/**
 * WordPress/WooCommerce runtime smoke tests.
 *
 * Run inside an installed WordPress site with WooCommerce and this plugin active:
 * wp eval-file tests/runtime/wp-smoke.php
 */

function codematrix_runtime_assert( $condition, $message ) {
	if ( ! $condition ) {
		fwrite( STDERR, 'FAIL: ' . $message . PHP_EOL );
		exit( 1 );
	}
	echo 'PASS: ' . $message . PHP_EOL;
}

require_once ABSPATH . 'wp-admin/includes/plugin.php';
codematrix_runtime_assert( is_plugin_active( 'codematrix-b2b/b2bking.php' ), 'CodeMatrix B2B plugin is active' );
codematrix_runtime_assert( ! is_plugin_active( 'b2bking-wholesale-for-woocommerce/b2bking.php' ), 'Standalone B2BKing Core plugin is not active beside the integrated CodeMatrix B2B plugin' );
codematrix_runtime_assert( ! file_exists( WP_PLUGIN_DIR . '/b2bking-wholesale-for-woocommerce/b2bking.php' ), 'Runtime installation does not contain a separate B2BKing Core plugin directory' );
codematrix_runtime_assert( function_exists( 'b2bking' ), 'B2BKing bootstrap function is available' );
codematrix_runtime_assert( class_exists( 'B2bking' ), 'main B2BKing class is loaded' );
codematrix_runtime_assert( class_exists( 'B2bking_Shopify_Rest' ), 'Shopify REST integration class is loaded' );
codematrix_runtime_assert( function_exists( 'WC' ) && WC(), 'WooCommerce is loaded' );
codematrix_runtime_assert( defined( 'WC_PLUGIN_FILE' ), 'WooCommerce plugin file constant is defined' );

codematrix_runtime_assert( class_exists( 'B2BKing_Admin' ), 'B2BKing admin class is loaded for asset dependency checks' );
$admin_dependency_method = new ReflectionMethod( 'B2BKing_Admin', 'codematrix_b2b_get_global_admin_script_dependencies' );
$admin_dependency_method->setAccessible( true );
$admin_profile_dependencies = $admin_dependency_method->invoke( null, 'profile.php', false, true, false );
codematrix_runtime_assert(
    in_array( 'jquery', $admin_profile_dependencies, true )
    && ! in_array( 'wp-color-picker', $admin_profile_dependencies, true )
    && in_array( 'b2bking-sweetalert2', $admin_profile_dependencies, true )
    && in_array( 'b2bking-popper', $admin_profile_dependencies, true )
    && in_array( 'b2bking-tippy', $admin_profile_dependencies, true )
    && in_array( 'select2', $admin_profile_dependencies, true )
    && ! in_array( 'chartist-plugin-tooltip', $admin_profile_dependencies, true ),
    'Shared profile admin dependencies omit the unused color picker on profile screens'
);
$admin_shell_no_sweetalert_dependencies = $admin_dependency_method->invoke( null, 'toplevel_page_b2bking', true, false );
codematrix_runtime_assert(
    ! in_array( 'b2bking-sweetalert2', $admin_shell_no_sweetalert_dependencies, true )
    && in_array( 'b2bking-popper', $admin_shell_no_sweetalert_dependencies, true )
    && in_array( 'b2bking-tippy', $admin_shell_no_sweetalert_dependencies, true )
    && in_array( 'select2', $admin_shell_no_sweetalert_dependencies, true )
    && in_array( 'chartist-plugin-tooltip', $admin_shell_no_sweetalert_dependencies, true ),
    'B2BKing admin shell does not require SweetAlert2 when that handle is intentionally omitted'
);
$admin_select2_compatibility_dependencies = $admin_dependency_method->invoke( null, 'woocommerce_page_woocommerce_single_variations_options_options', false, true );
codematrix_runtime_assert(
    ! in_array( 'select2', $admin_select2_compatibility_dependencies, true )
    && in_array( 'b2bking-sweetalert2', $admin_select2_compatibility_dependencies, true )
    && in_array( 'b2bking-tippy', $admin_select2_compatibility_dependencies, true ),
    'Welaunch single-variations compatibility screen does not depend on the intentionally skipped Select2 handle'
);

$runtime_registered_script_dependencies = static function ( $handle ) {
    $scripts = wp_scripts();
    if ( ! isset( $scripts->registered[ $handle ] ) ) {
        return array();
    }
    return (array) $scripts->registered[ $handle ]->deps;
};

if ( ! class_exists( 'B2BKing_Dynamic_Rules_Pro', false ) ) {
    require_once dirname( __DIR__, 2 ) . '/modules/dynamic-rules/class-dynamic-rules-pro.php';
}
if ( ! class_exists( 'B2BKing_Group_Rules_Pro', false ) ) {
    require_once dirname( __DIR__, 2 ) . '/modules/group-rules/class-group-rules-pro.php';
}
if ( ! class_exists( 'B2bking_Dynamic_Rule_Conditions', false ) ) {
    require_once dirname( __DIR__, 2 ) . '/includes/components/class-b2bking-dynamic-rule-conditions.php';
}
codematrix_runtime_assert( class_exists( 'B2BKing_Dynamic_Rules_Pro' ), 'Dynamic Rules admin module is loaded for dependency checks' );
codematrix_runtime_assert(
	is_string( B2bking_Dynamic_Rule_Conditions::get_applicable_products_total_quantity_label() )
	&& '' !== B2bking_Dynamic_Rule_Conditions::get_applicable_products_total_quantity_label(),
	'Dynamic Rules exposes the applicable-products total-quantity label through its declared public method'
);
$runtime_dynamic_rules_module = B2BKing_Dynamic_Rules_Pro::get_instance();
$runtime_dynamic_rules_module->enqueue_scripts( 'b2bking_page_b2bking_dynamic_rules_pro' );
$runtime_dynamic_rules_module->enqueue_scripts( 'b2bking_page_b2bking_dynamic_rule_pro_editor' );
$runtime_dynamic_rules_dependencies = $runtime_registered_script_dependencies( 'b2bking-dynamic-rules-pro-js' );
$runtime_dynamic_rule_editor_dependencies = $runtime_registered_script_dependencies( 'b2bking-dynamic-rule-pro-editor-js' );
codematrix_runtime_assert(
    in_array( 'jquery', $runtime_dynamic_rules_dependencies, true )
    && in_array( 'jquery-ui-sortable', $runtime_dynamic_rules_dependencies, true )
    && in_array( 'b2bking-sweetalert2', $runtime_dynamic_rules_dependencies, true ),
    'Dynamic Rules list script declares jQuery UI Sortable and SweetAlert2 dependencies'
);
codematrix_runtime_assert(
    in_array( 'jquery', $runtime_dynamic_rule_editor_dependencies, true )
    && in_array( 'b2bking-sweetalert2', $runtime_dynamic_rule_editor_dependencies, true )
    && in_array( 'select2', $runtime_dynamic_rule_editor_dependencies, true ),
    'Dynamic Rule editor declares its Select2 dependency alongside jQuery and SweetAlert2'
);

codematrix_runtime_assert( class_exists( 'B2BKing_Group_Rules_Pro' ), 'Group Rules admin module is loaded for dependency checks' );
$runtime_group_rules_module = B2BKing_Group_Rules_Pro::get_instance();
$runtime_group_rules_module->enqueue_scripts( 'b2bking_page_b2bking_group_rules_pro' );
$runtime_group_rules_dependencies = $runtime_registered_script_dependencies( 'b2bking-group-rules-pro-js' );
codematrix_runtime_assert(
    in_array( 'jquery', $runtime_group_rules_dependencies, true )
    && in_array( 'jquery-ui-sortable', $runtime_group_rules_dependencies, true )
    && in_array( 'b2bking-sweetalert2', $runtime_group_rules_dependencies, true ),
    'Group Rules list script declares jQuery UI Sortable and SweetAlert2 dependencies'
);

$runtime_admin_asset_class = new ReflectionClass( 'B2bking_Admin' );
$runtime_admin_asset_instance = $runtime_admin_asset_class->newInstanceWithoutConstructor();
$runtime_admin_asset_enqueue_method = new ReflectionMethod( 'B2bking_Admin', 'codematrix_b2b_load_admin_resources' );
$runtime_admin_asset_enqueue_method->invoke( $runtime_admin_asset_instance, 'toplevel_page_b2bking' );
$runtime_semantic_dependencies = $runtime_registered_script_dependencies( 'semantic' );
$runtime_admin_script_dependencies = $runtime_registered_script_dependencies( 'b2bking_admin_script' );
codematrix_runtime_assert(
    in_array( 'jquery', $runtime_semantic_dependencies, true ),
    'Dashboard Semantic UI script declares its jQuery dependency'
);
codematrix_runtime_assert(
    in_array( 'jquery', $runtime_admin_script_dependencies, true )
    && in_array( 'semantic', $runtime_admin_script_dependencies, true ),
    'Dashboard admin.js declares jQuery and Semantic UI dependencies'
);

if ( '1' !== getenv( 'B2BKING_PRICE_STORAGE_ONLY' ) ) {
/*
 * Verify Dynamic Rules quantity callbacks were registered during the normal
 * plugin bootstrap. Calling the handlers directly does not prove that
 * WooCommerce requests can reach them.
 */
$runtime_dynamic_rules_status = get_option( 'b2bking_plugin_status_setting', 'b2b' );
$runtime_dynamic_rules_enabled = 'b2b' === $runtime_dynamic_rules_status
	|| ( 'hybrid' === $runtime_dynamic_rules_status && 'yes' === get_user_meta( get_current_user_id(), 'b2bking_b2buser', true ) );
$runtime_dynamic_minmax_enabled = $runtime_dynamic_rules_enabled
	&& 0 === intval( get_option( 'b2bking_disable_dynamic_rule_minmax_setting', 0 ) )
	&& ( 'yes' === get_option( 'b2bking_have_minmax_rules', 'yes' ) || apply_filters( 'b2bking_auto_activate_minmaxstep_rules_meta', true ) )
	&& ( 'yes' === b2bking()->codematrix_b2b_user_is_in_list( get_option( 'b2bking_have_minmax_rules_list', 'yes' ) ) || apply_filters( 'b2bking_auto_activate_minmaxstep_rules_meta', true ) );
$runtime_dynamic_required_multiple_enabled = $runtime_dynamic_rules_enabled
	&& 0 === intval( get_option( 'b2bking_disable_dynamic_rule_requiredmultiple_setting', 0 ) )
	&& ( 'yes' === get_option( 'b2bking_have_required_multiple_rules', 'yes' ) || apply_filters( 'b2bking_auto_activate_minmaxstep_rules_meta', true ) )
	&& ( 'yes' === b2bking()->codematrix_b2b_user_is_in_list( get_option( 'b2bking_have_required_multiple_rules_list', 'yes' ) ) || apply_filters( 'b2bking_auto_activate_minmaxstep_rules_meta', true ) );

if ( $runtime_dynamic_minmax_enabled ) {
	codematrix_runtime_assert(
		false !== has_filter( 'woocommerce_add_to_cart_validation', array( 'B2bking_Dynamic_Rules', 'codematrix_b2b_validate_dynamic_minmax_quantity' ) ),
		'Dynamic Rules min/max add-to-cart validation callback is registered during plugin bootstrap'
	);
	codematrix_runtime_assert(
		false !== has_filter( 'woocommerce_update_cart_validation', array( 'B2bking_Dynamic_Rules', 'codematrix_b2b_validate_dynamic_minmax_cart_quantity' ) ),
		'Dynamic Rules min/max cart-update validation callback is registered during plugin bootstrap'
	);
	codematrix_runtime_assert(
		false !== has_filter( 'woocommerce_store_api_cart_item_quantity_validation', array( 'B2bking_Dynamic_Rules', 'codematrix_b2b_validate_dynamic_minmax_store_api_quantity' ) ),
		'Dynamic Rules min/max Store API validation callback is registered during plugin bootstrap'
	);
	codematrix_runtime_assert(
		false !== has_filter( 'woocommerce_quantity_input_args', array( 'B2bking_Dynamic_Rules', 'codematrix_b2b_dynamic_minmax_order_amount_quantity' ) ),
		'Dynamic Rules min/max quantity-input callback is registered during plugin bootstrap'
	);
	codematrix_runtime_assert(
		false !== has_filter( 'woocommerce_available_variation', array( 'B2bking_Dynamic_Rules', 'codematrix_b2b_dynamic_minmax_order_amount_quantity_variation' ) ),
		'Dynamic Rules min/max variation callback is registered during plugin bootstrap'
	);
}

if ( $runtime_dynamic_required_multiple_enabled ) {
	codematrix_runtime_assert(
		false !== has_filter( 'woocommerce_quantity_input_args', array( 'B2bking_Dynamic_Rules', 'codematrix_b2b_dynamic_rule_required_multiple_quantity' ) ),
		'Dynamic Rules Required Multiple quantity-input callback is registered during plugin bootstrap'
	);
	codematrix_runtime_assert(
		false !== has_filter( 'woocommerce_available_variation', array( 'B2bking_Dynamic_Rules', 'codematrix_b2b_dynamic_rule_required_multiple_quantity_variation' ) ),
		'Dynamic Rules Required Multiple variation callback is registered during plugin bootstrap'
	);
}

if ( $runtime_dynamic_minmax_enabled || $runtime_dynamic_required_multiple_enabled ) {
	codematrix_runtime_assert(
		false !== has_filter( 'woocommerce_add_to_cart_quantity', array( 'B2bking_Dynamic_Rules', 'codematrix_b2b_dynamic_rule_required_multiple_quantity_number' ) ),
		'Dynamic Rules quantity normalization callback is registered during plugin bootstrap'
	);
}

}


$runtime_default_shipping_zone = new WC_Shipping_Zone( 0 );
$runtime_default_shipping_instance = $runtime_default_shipping_zone->add_shipping_method( 'flat_rate' );
$runtime_shipping_methods_method = new ReflectionMethod( 'B2bking_Mcp', 'codematrix_b2b_mcp_shipping_methods' );
$runtime_shipping_methods_method->setAccessible( true );
$runtime_shipping_methods = $runtime_shipping_methods_method->invoke( null );
$runtime_default_shipping_key = 'flat_rate:' . $runtime_default_shipping_instance;
$runtime_default_shipping_found = $runtime_default_shipping_instance > 0
	&& isset( $runtime_shipping_methods[ $runtime_default_shipping_key ] )
	&& 'Rest of the world' === $runtime_shipping_methods[ $runtime_default_shipping_key ]['zone'];
if ( $runtime_default_shipping_instance > 0 ) {
	$runtime_default_shipping_zone->delete_shipping_method( $runtime_default_shipping_instance );
}
codematrix_runtime_assert( $runtime_default_shipping_found, 'MCP payment/shipping methods include the WooCommerce Rest of the world zone' );

codematrix_runtime_assert(
	B2bking_Shopify_Rest::validate_shop( 'example-shop' ),
	'Shopify REST shop validation uses the renamed component method'
);

codematrix_runtime_assert( class_exists( 'B2bking_Registration_Files' ), 'Registration Files protected storage class is loaded' );

$runtime_reference_fault_check = static function ( $needle, $replacement, $callback, $message ) {
	$filter = static function ( $query ) use ( $needle, $replacement ) {
		return false !== strpos( $query, $needle ) ? $replacement : $query;
	};
	$thrown = false;
	add_filter( 'query', $filter );
	try {
		try {
			$callback();
		} catch ( Throwable $error ) {
			$thrown = true;
		}
	} finally {
		remove_filter( 'query', $filter );
	}
	codematrix_runtime_assert( $thrown, $message );
};

$runtime_query_int_method = new ReflectionMethod( 'B2bking_Registration_Files', 'codematrix_b2b_registration_file_query_int' );
$runtime_query_int_method->setAccessible( true );
$runtime_reference_fault_check(
	'SELECT ID FROM codematrix_missing_registration_batch',
	'SELECT ID FROM codematrix_missing_registration_batch',
	static function () use ( $runtime_query_int_method ) {
		$runtime_query_int_method->invoke( null, 'SELECT ID FROM codematrix_missing_registration_batch' );
	},
	'Registration Files migration does not interpret a failed batch query as completion'
);

$runtime_shared_source_path = trailingslashit( wp_upload_dir()['basedir'] ) . 'codematrix-runtime-shared-source.txt';
file_put_contents( $runtime_shared_source_path, 'runtime fixture' );
$runtime_shared_source_id = wp_insert_post(
	array(
		'post_type'      => 'attachment',
		'post_status'    => 'inherit',
		'post_title'     => 'CodeMatrix runtime shared source',
		'post_mime_type' => 'text/plain',
	),
	true
);
update_post_meta( $runtime_shared_source_id, '_wp_attached_file', 'codematrix-runtime-shared-source.txt' );
$runtime_process_method = new ReflectionMethod( 'B2bking_Registration_Files', 'codematrix_b2b_registration_file_process' );
$runtime_process_method->setAccessible( true );
$runtime_reference_fault_check(
	'SELECT post_id FROM',
	'SELECT post_id FROM codematrix_missing_shared_attachment_lookup',
	static function () use ( $runtime_process_method, $runtime_shared_source_id ) {
		$runtime_process_method->invoke( null, $runtime_shared_source_id, 'runtime-lock-token' );
	},
	'Registration Files migration stops when shared original-attachment references cannot be checked'
);
wp_delete_post( $runtime_shared_source_id, true );
if ( file_exists( $runtime_shared_source_path ) ) {
	unlink( $runtime_shared_source_path );
}


$runtime_field_keys_method = new ReflectionMethod( 'B2bking_Registration_Files', 'codematrix_b2b_registration_file_field_keys' );
$runtime_field_keys_method->setAccessible( true );
$runtime_reference_fault_check(
	'SELECT p.ID AS id',
	'SELECT ID FROM codematrix_missing_registration_fields',
	static function () use ( $runtime_field_keys_method ) {
		$runtime_field_keys_method->invoke( null );
	},
	'Registration Files refuses to treat a failed registration-field lookup as no references'
);

$runtime_reference_field_id = wp_insert_post( array( 'post_type' => 'b2bking_custom_field', 'post_status' => 'publish', 'post_title' => 'Runtime file reference field' ) );
update_post_meta( $runtime_reference_field_id, 'b2bking_custom_field_field_type', 'file' );
$runtime_in_use_method = new ReflectionMethod( 'B2bking_Registration_Files', 'codematrix_b2b_registration_file_in_use' );
$runtime_in_use_method->setAccessible( true );
$runtime_reference_fault_check(
	'SELECT umeta_id FROM',
	'SELECT umeta_id FROM codematrix_missing_registration_usermeta',
	static function () use ( $runtime_in_use_method ) {
		$runtime_in_use_method->invoke( null, 987654321 );
	},
	'Registration Files refuses deletion when customer-reference lookup fails'
);
wp_delete_post( $runtime_reference_field_id, true );

$runtime_po_reference_method = new ReflectionMethod( 'B2bking_Registration_Files', 'codematrix_b2b_registration_file_is_po_reference' );
$runtime_po_reference_method->setAccessible( true );
$runtime_reference_fault_check(
	'SELECT meta_id FROM',
	'SELECT meta_id FROM codematrix_missing_registration_postmeta',
	static function () use ( $runtime_po_reference_method ) {
		$runtime_po_reference_method->invoke( null, 987654321 );
	},
	'Registration Files refuses deletion when classic Purchase Order reference lookup fails'
);

$runtime_orders_table_method = new ReflectionMethod( 'B2bking_Registration_Files', 'codematrix_b2b_registration_file_orders_meta_table' );
$runtime_orders_table_method->setAccessible( true );
$runtime_reference_fault_check(
	'SHOW TABLES LIKE',
	'SELECT * FROM codematrix_missing_orders_meta_table',
	static function () use ( $runtime_orders_table_method ) {
		$runtime_orders_table_method->invoke( null );
	},
	'Registration Files refuses deletion when HPOS storage-table detection fails'
);

$runtime_registration_field_id = wp_insert_post(
	array(
		'post_type'   => 'b2bking_custom_field',
		'post_status' => 'publish',
		'post_title'  => 'Original runtime field label',
	),
	true
);
update_post_meta( $runtime_registration_field_id, 'b2bking_custom_field_field_label', 'Original runtime field label' );
update_post_meta( $runtime_registration_field_id, 'b2bking_custom_field_field_type', 'text' );
update_post_meta( $runtime_registration_field_id, 'b2bking_custom_field_field_placeholder', 'Original placeholder' );
$runtime_update_registration_field = new ReflectionMethod( 'B2bking_Mcp', 'update_registration_field' );
$runtime_update_registration_field->setAccessible( true );
$runtime_registration_meta_fault = static function ( $query ) {
	if ( false !== strpos( $query, 'UPDATE ' . $GLOBALS['wpdb']->postmeta ) && false !== strpos( $query, "meta_key = 'b2bking_custom_field_field_placeholder'" ) && false !== strpos( $query, 'Changed placeholder' ) ) {
		return 'UPDATE codematrix_missing_registration_field_meta SET meta_value = 1';
	}
	return $query;
};
add_filter( 'query', $runtime_registration_meta_fault );
$runtime_registration_field_result = $runtime_update_registration_field->invoke(
	null,
	array(
		'field_id'    => $runtime_registration_field_id,
		'label'       => 'Changed field label',
		'placeholder' => 'Changed placeholder',
	)
);
remove_filter( 'query', $runtime_registration_meta_fault );
$runtime_registration_field_error_data = is_wp_error( $runtime_registration_field_result ) ? $runtime_registration_field_result->get_error_data() : array();
codematrix_runtime_assert(
	is_wp_error( $runtime_registration_field_result )
	&& 'Original runtime field label' === get_post_meta( $runtime_registration_field_id, 'b2bking_custom_field_field_label', true )
	&& 'Original placeholder' === get_post_meta( $runtime_registration_field_id, 'b2bking_custom_field_field_placeholder', true )
	&& empty( $runtime_registration_field_error_data['unrestored_meta'] ),
	'MCP registration-field update restores earlier metadata after a later metadata write fails'
);
wp_delete_post( $runtime_registration_field_id, true );


$runtime_registration_uploads = wp_upload_dir();
$runtime_interrupted_source = trailingslashit( $runtime_registration_uploads['basedir'] ) . 'codematrix-runtime-interrupted-original.txt';
$runtime_interrupted_token = str_repeat( 'a', 32 );
$runtime_interrupted_relative = 'b2bking-protected/' . $runtime_interrupted_token . '.bin';
$runtime_interrupted_stage = trailingslashit( $runtime_registration_uploads['basedir'] ) . $runtime_interrupted_relative;
wp_mkdir_p( dirname( $runtime_interrupted_stage ) );
file_put_contents( $runtime_interrupted_source, 'original source remains intact' );
file_put_contents( $runtime_interrupted_stage, 'partial encrypted staging copy' );
$runtime_interrupted_attachment = wp_insert_post(
	array(
		'post_type'      => 'attachment',
		'post_status'    => 'inherit',
		'post_title'     => 'CodeMatrix interrupted migration fixture',
		'post_mime_type' => 'text/plain',
	),
	true
);
update_post_meta( $runtime_interrupted_attachment, '_wp_attached_file', 'codematrix-runtime-interrupted-original.txt' );
update_post_meta( $runtime_interrupted_attachment, '_b2bking_rf_path', $runtime_interrupted_relative );
$runtime_registration_dir_property = new ReflectionProperty( 'B2bking_Registration_Files', 'dir' );
$runtime_registration_dir_property->setAccessible( true );
$runtime_previous_registration_dir = $runtime_registration_dir_property->getValue();
$runtime_registration_dir_property->setValue( null, '/dev/null' );
$runtime_process_method = new ReflectionMethod( 'B2bking_Registration_Files', 'codematrix_b2b_registration_file_process' );
$runtime_process_method->setAccessible( true );
$runtime_interrupted_result = $runtime_process_method->invoke( null, $runtime_interrupted_attachment, 'runtime-lock-token' );
$runtime_registration_dir_property->setValue( null, $runtime_previous_registration_dir );
codematrix_runtime_assert(
	'other' === $runtime_interrupted_result
	&& ! file_exists( $runtime_interrupted_stage )
	&& file_exists( $runtime_interrupted_source )
	&& 'original source remains intact' === file_get_contents( $runtime_interrupted_source )
	&& 'attachment' === get_post_type( $runtime_interrupted_attachment )
	&& '' === get_post_meta( $runtime_interrupted_attachment, '_b2bking_rf_path', true ),
	'Registration Files recovers an interrupted staging copy and preserves the original when encrypted storage cannot be written'
);
wp_delete_post( $runtime_interrupted_attachment, true );
if ( file_exists( $runtime_interrupted_source ) ) {
	unlink( $runtime_interrupted_source );
}
if ( file_exists( $runtime_interrupted_stage ) ) {
	unlink( $runtime_interrupted_stage );
}

$runtime_plain_copies_method = new ReflectionMethod( 'B2bking_Registration_Files', 'codematrix_b2b_registration_file_plain_copies' );
$runtime_plain_copies_method->setAccessible( true );
$runtime_companion_file = trailingslashit( wp_upload_dir()['basedir'] ) . '2026/12/source.jpg';
$runtime_companion_paths = $runtime_plain_copies_method->invoke(
	null,
	999999999,
	$runtime_companion_file,
	array(
		'animated_video'        => 'source.mp4',
		'animated_video_poster' => 'source-poster.jpg',
	),
	false
);
codematrix_runtime_assert( in_array( path_join( dirname( $runtime_companion_file ), 'source.mp4' ), $runtime_companion_paths, true ), 'Registration Files migration cleanup includes animated video companions' );
codematrix_runtime_assert( in_array( path_join( dirname( $runtime_companion_file ), 'source-poster.jpg' ), $runtime_companion_paths, true ), 'Registration Files migration cleanup includes animated video poster companions' );

$runtime_thumb_subject_id = wp_insert_post( array( 'post_title' => 'CodeMatrix runtime thumbnail subject', 'post_status' => 'draft' ), true );
$runtime_thumb_reference_id = wp_insert_post( array( 'post_title' => 'CodeMatrix runtime thumbnail reference', 'post_status' => 'draft' ), true );
$runtime_shared_thumb_name = 'codematrix-runtime-shared-thumb.jpg';
add_post_meta( $runtime_thumb_reference_id, '_wp_attachment_metadata', array( 'thumb' => $runtime_shared_thumb_name ) );
$runtime_shared_thumb_paths = $runtime_plain_copies_method->invoke(
	null,
	$runtime_thumb_subject_id,
	$runtime_companion_file,
	array( 'thumb' => $runtime_shared_thumb_name ),
	false
);
codematrix_runtime_assert(
	! in_array( path_join( dirname( $runtime_companion_file ), $runtime_shared_thumb_name ), $runtime_shared_thumb_paths, true ),
	'Registration Files migration cleanup preserves a thumbnail referenced by another attachment'
);
delete_post_meta( $runtime_thumb_reference_id, '_wp_attachment_metadata' );
wp_delete_post( $runtime_thumb_subject_id, true );
wp_delete_post( $runtime_thumb_reference_id, true );

add_filter( 'b2bking_protect_registration_files', '__return_true', PHP_INT_MAX );
$runtime_upload_key = 'codematrix_runtime_untrusted_upload';
$_FILES[ $runtime_upload_key ] = array(
	'name'     => 'codematrix-runtime-untrusted.txt',
	'type'     => 'text/plain',
	'tmp_name' => sys_get_temp_dir() . '/codematrix-runtime-not-an-upload.txt',
	'error'    => UPLOAD_ERR_OK,
	'size'     => 16,
);
$runtime_prefilter_calls = 0;
$runtime_upload_prefilter = static function ( $file ) use ( &$runtime_prefilter_calls ) {
	++$runtime_prefilter_calls;
	return $file;
};
add_filter( 'wp_handle_upload_prefilter', $runtime_upload_prefilter, PHP_INT_MAX );
$runtime_protected_upload = B2bking_Registration_Files::handle_upload( $runtime_upload_key, 0, array( 'test_form' => false ), 'registration' );
remove_filter( 'wp_handle_upload_prefilter', $runtime_upload_prefilter, PHP_INT_MAX );
remove_filter( 'b2bking_protect_registration_files', '__return_true', PHP_INT_MAX );
unset( $_FILES[ $runtime_upload_key ] );
codematrix_runtime_assert( is_wp_error( $runtime_protected_upload ), 'Protected Registration Files rejects a non-HTTP upload payload' );
codematrix_runtime_assert( 0 === $runtime_prefilter_calls, 'Rejected protected upload never falls through to the WordPress Media Library handler' );

add_filter( 'b2bking_protect_registration_files', '__return_false', PHP_INT_MAX );
$runtime_public_opt_out = B2bking_Registration_Files::can_accept_upload( 16 );
remove_filter( 'b2bking_protect_registration_files', '__return_false', PHP_INT_MAX );
codematrix_runtime_assert( true === $runtime_public_opt_out, 'Registration Files preflight preserves the explicit public-storage opt-out' );

require_once dirname( __DIR__, 2 ) . '/modules/price-storage/class-b2bking-price-storage-myisam.php';
global $wpdb;
$postmeta_engine = $wpdb->get_var(
	$wpdb->prepare(
		'SELECT ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = %s',
		$wpdb->postmeta
	)
);
codematrix_runtime_assert( ! $wpdb->last_error && is_string( $postmeta_engine ) && '' !== $postmeta_engine, 'WordPress postmeta storage engine can be identified' );
codematrix_runtime_assert( in_array( strtolower( $postmeta_engine ), array( 'innodb', 'myisam' ), true ), 'WordPress postmeta uses a supported restore engine' );
codematrix_runtime_assert( ( 'myisam' === strtolower( $postmeta_engine ) ) === B2bking_Price_Storage_MyISAM::applies(), 'Price Storage selects the correct restore path for the postmeta engine' );

codematrix_runtime_assert( class_exists( 'B2bking_Price_Storage_Job' ), 'Price Storage job runner is loaded' );
$price_job_query_fault = static function ( $query ) {
	if ( false !== strpos( $query, B2bking_Price_Storage::JOB_OPTION ) && 0 === strpos( ltrim( $query ), 'SELECT option_value' ) ) {
		return 'SELECT option_value FROM b2bking_missing_price_storage_job_table';
	}
	return $query;
};
add_filter( 'query', $price_job_query_fault );
$failed_price_job = B2bking_Price_Storage_Job::get_job( true );
remove_filter( 'query', $price_job_query_fault );
codematrix_runtime_assert( 'error' === $failed_price_job['status'] && '' !== $failed_price_job['last_error'], 'Price Storage job read SQL errors fail closed instead of returning an idle job' );

$price_table_query_fault = static function ( $query ) {
	if ( 0 === strpos( ltrim( $query ), 'SHOW TABLES LIKE' ) ) {
		return 'SELECT * FROM b2bking_missing_price_storage_table';
	}
	return $query;
};
add_filter( 'query', $price_table_query_fault );
$table_check_failed_closed = false;
try {
	B2bking_Price_Storage::table_exists( true );
} catch ( RuntimeException $error ) {
	$table_check_failed_closed = '' !== $error->getMessage();
}
remove_filter( 'query', $price_table_query_fault );
codematrix_runtime_assert( $table_check_failed_closed, 'Price Storage table existence SQL errors throw instead of being cached as a missing table' );

B2bking_Price_Storage::clear_read_cache( 1, 'ci-sql-error' );
$price_read_query_fault = static function ( $query ) {
	if ( false !== strpos( $query, 'SELECT regular_price, sale_price, tiers FROM' ) ) {
		return 'SELECT * FROM b2bking_missing_customer_prices_table';
	}
	return $query;
};
add_filter( 'query', $price_read_query_fault );
$price_read_failed_closed = false;
try {
	$found_price = false;
	B2bking_Price_Storage::get_table_value( 1, 'ci-sql-error', 'regular_price', $found_price );
} catch ( RuntimeException $error ) {
	$price_read_failed_closed = '' !== $error->getMessage();
}
remove_filter( 'query', $price_read_query_fault );
codematrix_runtime_assert( $price_read_failed_closed, 'Price Storage optimized price read SQL errors throw instead of being cached as a missing price' );

$price_config_query_fault = static function ( $query ) {
	if ( false !== strpos( $query, B2bking_Price_Storage::OPTION ) && 0 === strpos( ltrim( $query ), 'SELECT option_value' ) ) {
		return 'SELECT option_value FROM b2bking_missing_price_storage_config_table';
	}
	return $query;
};
add_filter( 'query', $price_config_query_fault );
$price_config_failed_closed = false;
try {
	B2bking_Price_Storage::get_state( true );
} catch ( RuntimeException $error ) {
	$price_config_failed_closed = '' !== $error->getMessage();
}
remove_filter( 'query', $price_config_query_fault );
codematrix_runtime_assert( $price_config_failed_closed, 'Price Storage config read SQL errors throw instead of defaulting to standard storage' );

codematrix_runtime_assert( ! B2bking_Price_Storage::table_exists( true ), 'Price Storage restore fault-injection test starts without an existing optimized table' );
$restore_table = B2bking_Price_Storage::table_name();
$restore_created = $wpdb->query(
	"CREATE TABLE {$restore_table} (
		product_id BIGINT UNSIGNED NOT NULL,
		customer_key VARCHAR(60) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
		regular_price VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NULL,
		sale_price VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NULL,
		tiers VARCHAR(2000) CHARACTER SET ascii COLLATE ascii_bin NULL,
		PRIMARY KEY (product_id, customer_key),
		KEY customer_key (customer_key)
	) ENGINE=InnoDB"
);
codematrix_runtime_assert( false !== $restore_created, 'Price Storage restore fault-injection table is created' );
B2bking_Price_Storage::reset_runtime_cache();
$restore_product_ids = array();
foreach ( array( 'ci-restore-fault-a', 'ci-restore-fault-b' ) as $index => $customer_key ) {
	$product_id = wp_insert_post(
		array(
			'post_type'   => 'product',
			'post_status' => 'publish',
			'post_title'  => 'CI Price Storage restore fault ' . $index,
		)
	);
	codematrix_runtime_assert( $product_id > 0, 'Price Storage restore fault-injection product is created' );
	$restore_product_ids[] = $product_id;
	$inserted = $wpdb->insert(
		$restore_table,
		array(
			'product_id'    => $product_id,
			'customer_key'  => $customer_key,
			'regular_price' => 100 + $index,
			'sale_price'    => null,
			'tiers'         => null,
		),
		array( '%d', '%s', '%s', null, null )
	);
	codematrix_runtime_assert( 1 === $inserted, 'Price Storage restore fault-injection optimized row is inserted' );
}
B2bking_Price_Storage::set_state( B2bking_Price_Storage::STATE_RESTORING );
$restore_update = update_post_meta( $restore_product_ids[1], 'b2bking_regular_price_user_ci-restore-fault-b', '999' );
codematrix_runtime_assert( false !== $restore_update && '999' === get_post_meta( $restore_product_ids[1], 'b2bking_regular_price_user_ci-restore-fault-b', true ), 'Price Storage restore keeps a newer WordPress metadata API write visible before its optimized row is processed' );
$restore_job = B2bking_Price_Storage_Job::default_job();
$restore_job['direction'] = 'reverse';
$restore_job['status'] = 'running';
$restore_job['target'] = 2;
$restore_job['heartbeat'] = time();
$saved_restore_job = B2bking_Price_Storage_Job::save_job( $restore_job );
codematrix_runtime_assert( is_array( $saved_restore_job ), 'Price Storage reverse fault-injection job is saved' );
$restore_job_query_fault = static function ( $query ) use ( $wpdb ) {
	if ( 0 === strpos( ltrim( $query ), 'UPDATE ' . $wpdb->options ) && false !== strpos( $query, B2bking_Price_Storage::JOB_OPTION ) ) {
		return 'UPDATE b2bking_missing_price_storage_job_table SET option_value = option_value';
	}
	return $query;
};
add_filter( 'query', $restore_job_query_fault );
$first_restore_batch = B2bking_Price_Storage_Job::reverse_batch();
remove_filter( 'query', $restore_job_query_fault );
codematrix_runtime_assert( false === $first_restore_batch, 'Price Storage reverse batch reports a failed job save after processing the committed batch' );
$stale_restore_job = B2bking_Price_Storage_Job::get_job( true );
$remaining_restore_rows = (int) $wpdb->get_var( "SELECT COUNT(*) FROM {$restore_table}" );
$restored_meta_count = (int) $wpdb->get_var(
	$wpdb->prepare(
		"SELECT COUNT(*) FROM {$wpdb->postmeta} WHERE post_id IN (%d, %d) AND meta_key LIKE %s",
		$restore_product_ids[0],
		$restore_product_ids[1],
		$wpdb->esc_like( 'b2bking_regular_price_user_' ) . '%'
	)
);
codematrix_runtime_assert( 0 === $remaining_restore_rows && 0 === (int) $stale_restore_job['moved'] && 2 === $restored_meta_count, 'Price Storage committed restore survives a job-option save failure without duplicate source rows' );
$restored_values = array(
	get_post_meta( $restore_product_ids[0], 'b2bking_regular_price_user_ci-restore-fault-a', true ),
	get_post_meta( $restore_product_ids[1], 'b2bking_regular_price_user_ci-restore-fault-b', true ),
);
codematrix_runtime_assert( array( '100', '999' ) === $restored_values, 'Price Storage restore preserves the newer legacy value instead of overwriting it with the optimized snapshot' );
$second_restore_batch = B2bking_Price_Storage_Job::reverse_batch();
$reconciled_restore_job = B2bking_Price_Storage_Job::get_job( true );
codematrix_runtime_assert( false === $second_restore_batch && 2 === (int) $reconciled_restore_job['moved'], 'Price Storage next reverse pass reconciles moved from the actual remaining value count' );
codematrix_runtime_assert( 'complete' === $reconciled_restore_job['status'] && B2bking_Price_Storage::STATE_STANDARD === B2bking_Price_Storage::get_state( true ), 'Price Storage reverse restore finalizes after reconciling a previously committed batch' );
foreach ( $restore_product_ids as $product_id ) {
	wp_delete_post( $product_id, true );
}
delete_option( B2bking_Price_Storage::JOB_OPTION );
B2bking_Price_Storage::reset_runtime_cache();

$concurrent_product_id = wp_insert_post(
	array(
		'post_type'   => 'product',
		'post_status' => 'publish',
		'post_title'  => 'CI Price Storage concurrent optimize update',
	)
);
codematrix_runtime_assert( $concurrent_product_id > 0, 'Price Storage concurrent-update product is created' );
$concurrent_meta_key = 'b2bking_regular_price_user_ci-concurrent-optimize';
add_post_meta( $concurrent_product_id, $concurrent_meta_key, '75.00', true );
$concurrent_start = B2bking_Price_Storage_Job::start_optimize();
codematrix_runtime_assert( ! is_wp_error( $concurrent_start ) && B2bking_Price_Storage::STATE_OPTIMIZING === B2bking_Price_Storage::get_state( true ), 'Price Storage concurrent-update scenario enters optimizing state' );
$concurrent_update = update_post_meta( $concurrent_product_id, $concurrent_meta_key, '68.50' );
codematrix_runtime_assert( false !== $concurrent_update, 'Price Storage accepts a WordPress API price update during optimization' );
B2bking_Price_Storage::flush_write_queue();
$concurrent_found = false;
$concurrent_value = B2bking_Price_Storage::get_table_value( $concurrent_product_id, 'ci-concurrent-optimize', 'regular_price', $concurrent_found );
codematrix_runtime_assert( $concurrent_found && '68.50' === $concurrent_value, 'Price Storage bridge writes the newer value to optimized storage during optimization' );
$concurrent_iterations = 0;
while ( 'complete' !== B2bking_Price_Storage_Job::get_job( true )['status'] && $concurrent_iterations < 10 ) {
	B2bking_Price_Storage_Job::forward_batch();
	$concurrent_iterations++;
}
codematrix_runtime_assert( 'complete' === B2bking_Price_Storage_Job::get_job( true )['status'] && B2bking_Price_Storage::STATE_ACTIVE === B2bking_Price_Storage::get_state( true ), 'Price Storage optimization completes after the concurrent API update' );
$concurrent_found = false;
$concurrent_value = B2bking_Price_Storage::get_table_value( $concurrent_product_id, 'ci-concurrent-optimize', 'regular_price', $concurrent_found );
codematrix_runtime_assert( $concurrent_found && '68.50' === $concurrent_value, 'Price Storage forward batch does not overwrite the newer concurrent price' );
$concurrent_restore = B2bking_Price_Storage_Job::start_restore();
codematrix_runtime_assert( ! is_wp_error( $concurrent_restore ), 'Price Storage concurrent-update restore starts successfully' );
$concurrent_reverse_iterations = 0;
while ( B2bking_Price_Storage::STATE_RESTORING === B2bking_Price_Storage::get_state( true ) && $concurrent_reverse_iterations < 10 ) {
	B2bking_Price_Storage_Job::reverse_batch();
	$concurrent_reverse_iterations++;
}
codematrix_runtime_assert( B2bking_Price_Storage::STATE_STANDARD === B2bking_Price_Storage::get_state( true ) && '68.50' === get_post_meta( $concurrent_product_id, $concurrent_meta_key, true ), 'Price Storage restore preserves the concurrent optimization-time price update' );
wp_delete_post( $concurrent_product_id, true );
delete_option( B2bking_Price_Storage::JOB_OPTION );
B2bking_Price_Storage::reset_runtime_cache();

$delete_product_id = wp_insert_post(
	array(
		'post_type'   => 'product',
		'post_status' => 'publish',
		'post_title'  => 'CI Price Storage concurrent optimize delete',
	)
);
codematrix_runtime_assert( $delete_product_id > 0, 'Price Storage concurrent-delete product is created' );
$delete_meta_key = 'b2bking_regular_price_user_ci-concurrent-delete';
add_post_meta( $delete_product_id, $delete_meta_key, '84.00', true );
$delete_start = B2bking_Price_Storage_Job::start_optimize();
codematrix_runtime_assert( ! is_wp_error( $delete_start ) && B2bking_Price_Storage::STATE_OPTIMIZING === B2bking_Price_Storage::get_state( true ), 'Price Storage concurrent-delete scenario enters optimizing state' );
$delete_result = delete_post_meta( $delete_product_id, $delete_meta_key );
codematrix_runtime_assert( $delete_result && ! metadata_exists( 'post', $delete_product_id, $delete_meta_key ), 'Price Storage deletes legacy price through the WordPress metadata API during optimization' );
$delete_found = false;
B2bking_Price_Storage::get_table_value( $delete_product_id, 'ci-concurrent-delete', 'regular_price', $delete_found );
codematrix_runtime_assert( ! $delete_found, 'Price Storage concurrent delete leaves no optimized price value' );
$delete_iterations = 0;
while ( 'complete' !== B2bking_Price_Storage_Job::get_job( true )['status'] && $delete_iterations < 10 ) {
	B2bking_Price_Storage_Job::forward_batch();
	$delete_iterations++;
}
codematrix_runtime_assert( 'complete' === B2bking_Price_Storage_Job::get_job( true )['status'] && B2bking_Price_Storage::STATE_ACTIVE === B2bking_Price_Storage::get_state( true ), 'Price Storage optimization completes after the concurrent price deletion' );
$delete_found = false;
B2bking_Price_Storage::get_table_value( $delete_product_id, 'ci-concurrent-delete', 'regular_price', $delete_found );
codematrix_runtime_assert( ! $delete_found && ! metadata_exists( 'post', $delete_product_id, $delete_meta_key ), 'Price Storage forward batch does not resurrect the concurrently deleted price' );
$delete_restore = B2bking_Price_Storage_Job::start_restore();
codematrix_runtime_assert( ! is_wp_error( $delete_restore ), 'Price Storage concurrent-delete restore starts successfully' );
$delete_reverse_iterations = 0;
while ( B2bking_Price_Storage::STATE_RESTORING === B2bking_Price_Storage::get_state( true ) && $delete_reverse_iterations < 10 ) {
	B2bking_Price_Storage_Job::reverse_batch();
	$delete_reverse_iterations++;
}
codematrix_runtime_assert( B2bking_Price_Storage::STATE_STANDARD === B2bking_Price_Storage::get_state( true ) && ! metadata_exists( 'post', $delete_product_id, $delete_meta_key ), 'Price Storage restore preserves the concurrent price deletion' );
wp_delete_post( $delete_product_id, true );
delete_option( B2bking_Price_Storage::JOB_OPTION );
B2bking_Price_Storage::reset_runtime_cache();

$cycle_product_id = wp_insert_post(
	array(
		'post_type'   => 'product',
		'post_status' => 'publish',
		'post_title'  => 'CI Price Storage full cycle',
	)
);
codematrix_runtime_assert( $cycle_product_id > 0, 'Price Storage full-cycle product is created' );
$cycle_meta = array(
	'b2bking_regular_price_user_ci-cycle-a'      => '125.50',
	'b2bking_sale_price_user_ci-cycle-a'         => '110.25',
	'b2bking_product_pricetiers_user_ci-cycle-a' => array( array( 'min' => 2, 'price' => '100.00' ) ),
	'b2bking_regular_price_user_ci-cycle-b'      => '250.00',
);
foreach ( $cycle_meta as $meta_key => $meta_value ) {
	$added = add_post_meta( $cycle_product_id, $meta_key, $meta_value, true );
	codematrix_runtime_assert( $added, 'Price Storage full-cycle legacy metadata is inserted: ' . $meta_key );
}
$cycle_start = B2bking_Price_Storage_Job::start_optimize();
codematrix_runtime_assert( ! is_wp_error( $cycle_start ), 'Price Storage full migration starts successfully' );
$forward_iterations = 0;
while ( 'complete' !== B2bking_Price_Storage_Job::get_job( true )['status'] && $forward_iterations < 10 ) {
	B2bking_Price_Storage_Job::forward_batch();
	$forward_iterations++;
}
$forward_job = B2bking_Price_Storage_Job::get_job( true );
codematrix_runtime_assert( 'complete' === $forward_job['status'] && B2bking_Price_Storage::STATE_ACTIVE === B2bking_Price_Storage::get_state( true ), 'Price Storage forward migration completes and activates optimized storage' );
$cycle_found = false;
$cycle_regular = B2bking_Price_Storage::get_table_value( $cycle_product_id, 'ci-cycle-a', 'regular_price', $cycle_found );
codematrix_runtime_assert( $cycle_found && '125.50' === $cycle_regular, 'Price Storage full migration moves regular price into optimized storage' );
$cycle_found = false;
$cycle_sale = B2bking_Price_Storage::get_table_value( $cycle_product_id, 'ci-cycle-a', 'sale_price', $cycle_found );
codematrix_runtime_assert( $cycle_found && '110.25' === $cycle_sale, 'Price Storage full migration moves sale price into optimized storage' );
$cycle_found = false;
$cycle_tiers = B2bking_Price_Storage::get_table_value( $cycle_product_id, 'ci-cycle-a', 'tiers', $cycle_found );
codematrix_runtime_assert( $cycle_found && maybe_serialize( $cycle_meta['b2bking_product_pricetiers_user_ci-cycle-a'] ) === $cycle_tiers, 'Price Storage full migration moves tier prices into optimized storage' );
$cycle_found = false;
$cycle_regular_b = B2bking_Price_Storage::get_table_value( $cycle_product_id, 'ci-cycle-b', 'regular_price', $cycle_found );
codematrix_runtime_assert( $cycle_found && '250.00' === $cycle_regular_b, 'Price Storage full migration preserves a second customer price identity' );
$cycle_restore = B2bking_Price_Storage_Job::start_restore();
codematrix_runtime_assert( ! is_wp_error( $cycle_restore ), 'Price Storage full restore starts successfully' );
$reverse_iterations = 0;
while ( B2bking_Price_Storage::STATE_RESTORING === B2bking_Price_Storage::get_state( true ) && $reverse_iterations < 10 ) {
	B2bking_Price_Storage_Job::reverse_batch();
	$reverse_iterations++;
}
$cycle_restore_job = B2bking_Price_Storage_Job::get_job( true );
codematrix_runtime_assert( B2bking_Price_Storage::STATE_STANDARD === B2bking_Price_Storage::get_state( true ) && 'complete' === $cycle_restore_job['status'], 'Price Storage full restore completes and returns to standard storage' );
codematrix_runtime_assert( ! B2bking_Price_Storage::table_exists( true ), 'Price Storage full restore removes the optimized table after all rows are restored' );
foreach ( $cycle_meta as $meta_key => $meta_value ) {
	codematrix_runtime_assert( $meta_value === get_post_meta( $cycle_product_id, $meta_key, true ), 'Price Storage full restore returns the exact legacy value: ' . $meta_key );
}
wp_delete_post( $cycle_product_id, true );
delete_option( B2bking_Price_Storage::JOB_OPTION );
B2bking_Price_Storage::reset_runtime_cache();

if ( defined( 'WP_CLI' ) && WP_CLI && '1' === getenv( 'B2BKING_PRICE_STORAGE_ONLY' ) ) {
	echo 'PASS: Price Storage focused runtime suite completed.' . PHP_EOL;
	exit( 0 );
}

codematrix_runtime_assert( class_exists( 'B2bking_Dynamic_Rules' ), 'Dynamic Rules runtime class is loaded' );

$dynamic_product = new WC_Product_Simple();
$dynamic_product->set_name( 'CI Dynamic Rules fixed-price product' );
$dynamic_product->set_status( 'publish' );
$dynamic_product->set_regular_price( '100.00' );
$dynamic_product->set_price( '100.00' );
$dynamic_product_id = $dynamic_product->save();
codematrix_runtime_assert( $dynamic_product_id > 0, 'Dynamic Rules fixed-price product is created' );

$dynamic_group_id = wp_insert_post(
	array(
		'post_type'   => 'b2bking_group',
		'post_status' => 'publish',
		'post_title'  => 'CI Dynamic Rules B2B Group',
	)
);
codematrix_runtime_assert( $dynamic_group_id > 0, 'Dynamic Rules B2B test group is created' );
$dynamic_user_id = wp_insert_user(
	array(
		'user_login' => 'ci_dynamic_rules_b2b',
		'user_pass'  => wp_generate_password(),
		'user_email' => 'ci-dynamic-rules-b2b@example.test',
		'role'       => 'customer',
	)
);
codematrix_runtime_assert( ! is_wp_error( $dynamic_user_id ), 'Dynamic Rules B2B test customer is created' );
update_user_meta( $dynamic_user_id, 'b2bking_b2buser', 'yes' );
update_user_meta( $dynamic_user_id, 'b2bking_customergroup', $dynamic_group_id );

$dynamic_max_rule_id = wp_insert_post(
	array(
		'post_type'   => 'b2bking_rule',
		'post_status' => 'publish',
		'post_title'  => 'CI Dynamic Rules maximum quantity',
	)
);
codematrix_runtime_assert( $dynamic_max_rule_id > 0, 'Dynamic Rules maximum-quantity rule is created' );
update_post_meta( $dynamic_max_rule_id, 'b2bking_rule_what', 'maximum_order' );
update_post_meta( $dynamic_max_rule_id, 'b2bking_rule_quantity_value', 'quantity' );
update_post_meta( $dynamic_max_rule_id, 'b2bking_rule_applies', 'product_' . $dynamic_product_id );
update_post_meta( $dynamic_max_rule_id, 'b2bking_rule_who', 'group_' . $dynamic_group_id );
update_post_meta( $dynamic_max_rule_id, 'b2bking_rule_howmuch', '5' );
update_post_meta( $dynamic_max_rule_id, 'b2bking_rule_conditions', '' );
update_option(
	'b2bking_have_minmax_rules_list_ids_elements',
	array( 'group_' . $dynamic_group_id => array( $dynamic_max_rule_id ) )
);
update_option( 'b2bking_have_minmax_rules_list_ids', (string) $dynamic_max_rule_id );

$original_wc_cart = WC()->cart;
$dynamic_max_cart_items = array(
	'ci-max-line-a' => array(
		'product_id'   => $dynamic_product_id,
		'variation_id' => 0,
		'quantity'     => 2,
	),
	'ci-max-line-b' => array(
		'product_id'   => $dynamic_product_id,
		'variation_id' => 0,
		'quantity'     => 2,
	),
	'ci-max-other' => array(
		'product_id'   => $dynamic_product_id + 1,
		'variation_id' => 0,
		'quantity'     => 20,
	),
);
$dynamic_max_cart = new class( $dynamic_max_cart_items ) {
	private $items;
	public function __construct( $items ) {
		$this->items = $items;
	}
	public function get_cart() {
		return $this->items;
	}
};
WC()->cart = $dynamic_max_cart;
$GLOBALS['b2bking_data'] = array();
$disable_minmax_request_cache = static function ( $enabled ) {
	return false;
};
add_filter( 'b2bking_dynamic_rule_request_cache_enabled', $disable_minmax_request_cache );
wp_set_current_user( $dynamic_user_id );
$classic_max_at_limit = B2bking_Dynamic_Rules::codematrix_b2b_validate_dynamic_minmax_cart_quantity(
	true,
	'ci-max-line-a',
	array( 'product_id' => $dynamic_product_id, 'variation_id' => 0 ),
	3
);
codematrix_runtime_assert( true === $classic_max_at_limit, 'Classic cart update accepts a replacement quantity when duplicate cart lines total exactly the dynamic maximum' );
$classic_max_over_limit = B2bking_Dynamic_Rules::codematrix_b2b_validate_dynamic_minmax_cart_quantity(
	true,
	'ci-max-line-a',
	array( 'product_id' => $dynamic_product_id, 'variation_id' => 0 ),
	4
);
codematrix_runtime_assert( false === $classic_max_over_limit, 'Classic cart update rejects a replacement quantity when duplicate cart lines exceed the dynamic maximum' );

$store_api_max_at_limit = B2bking_Dynamic_Rules::codematrix_b2b_validate_dynamic_minmax_store_api_quantity(
	true,
	3,
	wc_get_product( $dynamic_product_id ),
	array( 'key' => 'ci-max-line-a', 'product_id' => $dynamic_product_id, 'variation_id' => 0 )
);
codematrix_runtime_assert( true === $store_api_max_at_limit, 'Store API cart update accepts a replacement quantity when duplicate cart lines total exactly the dynamic maximum' );
$store_api_max_over_limit = B2bking_Dynamic_Rules::codematrix_b2b_validate_dynamic_minmax_store_api_quantity(
	true,
	4,
	wc_get_product( $dynamic_product_id ),
	array( 'key' => 'ci-max-line-a', 'product_id' => $dynamic_product_id, 'variation_id' => 0 )
);
codematrix_runtime_assert( is_wp_error( $store_api_max_over_limit ), 'Store API cart update rejects a replacement quantity when duplicate cart lines exceed the dynamic maximum' );

$pre_add_cart = WC()->cart;
$empty_add_cart = new class {
	public function get_cart() {
		return array();
	}
	public function get_cart_hash() {
		return 'ci-dynamic-empty-cart';
	}
};
WC()->cart = $empty_add_cart;
$GLOBALS['b2bking_data'] = array();
$full_dynamic_max_args = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_minmax_order_amount_quantity(
	array(),
	wc_get_product( $dynamic_product_id ),
	true
);
codematrix_runtime_assert( isset( $full_dynamic_max_args['max_qty'] ) && 5.0 === (float) $full_dynamic_max_args['max_qty'], 'Dynamic Rules exposes the configured full maximum before add-to-cart validation' );
$product_page_dynamic_max_args = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_minmax_order_amount_quantity(
	array(),
	wc_get_product( $dynamic_product_id )
);
codematrix_runtime_assert(
	isset( $product_page_dynamic_max_args['max_qty'] ) && 5.0 === (float) $product_page_dynamic_max_args['max_qty'],
	'Dynamic Rules product-page maximum is 5 before add-to-cart validation; actual args: ' . wp_json_encode( $product_page_dynamic_max_args )
);
$classic_add_at_limit = B2bking_Dynamic_Rules::codematrix_b2b_validate_dynamic_minmax_quantity(
	true,
	$dynamic_product_id,
	5
);
codematrix_runtime_assert( true === $classic_add_at_limit, 'Dynamic maximum allows add-to-cart quantity exactly at the configured limit' );
$classic_add_over_limit = B2bking_Dynamic_Rules::codematrix_b2b_validate_dynamic_minmax_quantity(
	true,
	$dynamic_product_id,
	6
);
codematrix_runtime_assert( false === $classic_add_over_limit, 'Dynamic maximum rejects add-to-cart quantity above the configured limit' );

update_post_meta( $dynamic_max_rule_id, 'b2bking_rule_howmuch', '0' );
$GLOBALS['b2bking_data'] = array();
$zero_max_add = B2bking_Dynamic_Rules::codematrix_b2b_validate_dynamic_minmax_quantity(
	true,
	$dynamic_product_id,
	1
);
codematrix_runtime_assert( false === $zero_max_add, 'An explicit zero remaining dynamic maximum blocks add-to-cart instead of being treated as unlimited' );
update_post_meta( $dynamic_max_rule_id, 'b2bking_rule_howmuch', '5' );
$GLOBALS['b2bking_data'] = array();
WC()->cart = $pre_add_cart;

codematrix_runtime_assert( 0 === B2bking_Globalhelper::custom_modulo( 1.5, 0.5 ), 'Required Multiple modulo accepts an exact fractional multiple' );
codematrix_runtime_assert( 0 === B2bking_Globalhelper::custom_modulo( 0.5000049, 0.5 ), 'Required Multiple modulo accepts a fractional ratio just inside the floating-point tolerance' );
codematrix_runtime_assert( 1 === B2bking_Globalhelper::custom_modulo( 0.5000051, 0.5 ), 'Required Multiple modulo rejects a fractional ratio just outside the floating-point tolerance' );
codematrix_runtime_assert( 0 === B2bking_Globalhelper::custom_modulo( 0.3, 0.1 ), 'Required Multiple modulo accepts decimal quantities affected by binary floating-point representation' );
codematrix_runtime_assert( 1 === B2bking_Globalhelper::custom_modulo( 1.6, 0.5 ), 'Required Multiple modulo rejects a non-multiple fractional quantity' );
codematrix_runtime_assert( 1 === B2bking_Globalhelper::custom_modulo( 2, 0 ), 'Required Multiple modulo safely rejects a zero step without division' );
codematrix_runtime_assert( 1 === B2bking_Globalhelper::custom_modulo( 2, INF ), 'Required Multiple modulo safely rejects an infinite step' );
codematrix_runtime_assert( 1 === B2bking_Globalhelper::custom_modulo( array( 2 ), 1 ), 'Required Multiple modulo safely rejects a non-scalar quantity' );

$ajax_variable_quantity_product = new WC_Product_Variable();
$ajax_variable_quantity_product->set_name( 'CI variable product for AJAX quantity filter' );
$ajax_variable_quantity_product->set_status( 'publish' );
$ajax_variable_quantity_product_id = $ajax_variable_quantity_product->save();
codematrix_runtime_assert( $ajax_variable_quantity_product_id > 0, 'Variable product fixture for AJAX quantity filter is created' );
$ajax_variable_quantity_args = static function ( $args, $product ) use ( $ajax_variable_quantity_product_id ) {
	if ( is_a( $product, 'WC_Product' ) && $product->get_id() === $ajax_variable_quantity_product_id ) {
		$args['min_value'] = 2.5;
		$args['step'] = 0.5;
	}
	return $args;
};
add_filter( 'woocommerce_quantity_input_args', $ajax_variable_quantity_args, 9999, 2 );
$ajax_variable_filter_enabled = static function () {
	return true;
};
add_filter( 'b2bking_ajax_qty_variable_variation_separately', $ajax_variable_filter_enabled, PHP_INT_MAX );
$ajax_variable_filter_value = apply_filters( 'b2bking_ajax_qty_variable_variation_separately', true );
$ajax_variable_product_type = wc_get_product( $ajax_variable_quantity_product_id )->get_type();
codematrix_runtime_assert( true === $ajax_variable_filter_value, 'AJAX variation-specific quantity filter is explicitly enabled for the isolated test' );
codematrix_runtime_assert( 'variable' === $ajax_variable_product_type, 'AJAX quantity fixture resolves to a variable WooCommerce product type' );
$ajax_variable_filter_default = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_required_multiple_quantity_number( 1, $ajax_variable_quantity_product_id );
remove_filter( 'b2bking_ajax_qty_variable_variation_separately', $ajax_variable_filter_enabled, PHP_INT_MAX );
codematrix_runtime_assert( 1.0 === (float) $ajax_variable_filter_default, 'AJAX Required Multiple quantity leaves variable-product quantity unchanged when variation-specific handling is enabled; actual: ' . wp_json_encode( $ajax_variable_filter_default ) );
$ajax_variable_filter_disabled = static function () {
	return false;
};
add_filter( 'b2bking_ajax_qty_variable_variation_separately', $ajax_variable_filter_disabled, PHP_INT_MAX );
$ajax_variable_filter_legacy = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_required_multiple_quantity_number( 1, $ajax_variable_quantity_product_id );
remove_filter( 'b2bking_ajax_qty_variable_variation_separately', $ajax_variable_filter_disabled, PHP_INT_MAX );
remove_filter( 'woocommerce_quantity_input_args', $ajax_variable_quantity_args, 9999 );
codematrix_runtime_assert( 2.5 === (float) $ajax_variable_filter_legacy, 'AJAX Required Multiple quantity applies the variable-parent minimum when variation-specific handling is disabled' );
// Exercise the real WooCommerce AJAX add-to-cart handler with an intercepted JSON termination.
add_filter( 'woocommerce_quantity_input_args', $ajax_variable_quantity_args, 9999, 2 );
$ajax_variable_quantity_variation = new WC_Product_Variation();
$ajax_variable_quantity_variation->set_parent_id( $ajax_variable_quantity_product_id );
$ajax_variable_quantity_variation->set_status( 'publish' );
$ajax_variable_quantity_variation->set_regular_price( '10.00' );
$ajax_variable_quantity_variation->set_price( '10.00' );
$ajax_variable_quantity_variation->set_stock_status( 'instock' );
$ajax_variable_quantity_variation_id = $ajax_variable_quantity_variation->save();
codematrix_runtime_assert( $ajax_variable_quantity_variation_id > 0, 'Variable product variation fixture for WooCommerce cart integration is created' );

$ajax_variable_quantity_callback = array( 'B2bking_Dynamic_Rules', 'codematrix_b2b_dynamic_rule_required_multiple_quantity_number' );
add_filter( 'woocommerce_add_to_cart_quantity', $ajax_variable_quantity_callback, 10, 2 );
$ajax_variable_disable_cache = static function () {
	return false;
};
add_filter( 'b2bking_dynamic_rule_request_cache_enabled', $ajax_variable_disable_cache );
$ajax_variable_previous_cart = WC()->cart;

$ajax_variable_run_handler = static function ( $cart, $quantity ) use ( $ajax_variable_quantity_variation_id ) {
	WC()->cart = $cart;
	$previous_post = $_POST;
	$_POST['product_id'] = $ajax_variable_quantity_variation_id;
	$_POST['quantity'] = (string) $quantity;
	$die_intercepted = false;
	$response = '';
	$ajax_die_handler = static function ( $message = '', $title = '', $args = array() ) use ( &$die_intercepted ) {
		$die_intercepted = true;
		throw new RuntimeException( 'CI intercepted the WooCommerce AJAX JSON termination.' );
	};
	$ajax_die_handler_filter = static function ( $handler ) use ( $ajax_die_handler ) {
		return $ajax_die_handler;
	};
	$doing_ajax_filter = static function () {
		return true;
	};
	$buffer_level = ob_get_level();
	add_filter( 'wp_doing_ajax', $doing_ajax_filter, PHP_INT_MAX );
	add_filter( 'wp_die_ajax_handler', $ajax_die_handler_filter, PHP_INT_MAX );
	try {
		WC_AJAX::add_to_cart();
	} catch ( RuntimeException $exception ) {
		if ( ! $die_intercepted ) {
			throw $exception;
		}
	} finally {
		if ( $die_intercepted && ob_get_level() > $buffer_level ) {
			$response = ob_get_clean();
		}
		while ( ob_get_level() > $buffer_level ) {
			ob_end_clean();
		}
		remove_filter( 'wp_doing_ajax', $doing_ajax_filter, PHP_INT_MAX );
		remove_filter( 'wp_die_ajax_handler', $ajax_die_handler_filter, PHP_INT_MAX );
		$_POST = $previous_post;
	}
	return json_decode( $response, true );
};

$ajax_variable_filter_enabled = static function () {
	return true;
};
add_filter( 'b2bking_ajax_qty_variable_variation_separately', $ajax_variable_filter_enabled, PHP_INT_MAX );
$ajax_variable_enabled_cart = new WC_Cart();
$ajax_variable_enabled_response = $ajax_variable_run_handler( $ajax_variable_enabled_cart, 1 );
$ajax_variable_enabled_items = $ajax_variable_enabled_cart->get_cart();
$ajax_variable_enabled_quantity = empty( $ajax_variable_enabled_items ) ? null : reset( $ajax_variable_enabled_items )['quantity'];
remove_filter( 'b2bking_ajax_qty_variable_variation_separately', $ajax_variable_filter_enabled, PHP_INT_MAX );
codematrix_runtime_assert(
	is_array( $ajax_variable_enabled_response )
	&& isset( $ajax_variable_enabled_response['fragments'], $ajax_variable_enabled_response['cart_hash'] )
	&& 1.0 === (float) $ajax_variable_enabled_quantity,
	'WooCommerce AJAX add-to-cart handler preserves quantity 1 when variation-specific handling is enabled; actual: ' . wp_json_encode( $ajax_variable_enabled_quantity )
);

$ajax_variable_filter_disabled = static function () {
	return false;
};
add_filter( 'b2bking_ajax_qty_variable_variation_separately', $ajax_variable_filter_disabled, PHP_INT_MAX );
$ajax_variable_legacy_cart = new WC_Cart();
$ajax_variable_legacy_response = $ajax_variable_run_handler( $ajax_variable_legacy_cart, 1 );
$ajax_variable_legacy_items = $ajax_variable_legacy_cart->get_cart();
$ajax_variable_legacy_quantity = empty( $ajax_variable_legacy_items ) ? null : reset( $ajax_variable_legacy_items )['quantity'];
remove_filter( 'b2bking_ajax_qty_variable_variation_separately', $ajax_variable_filter_disabled, PHP_INT_MAX );
codematrix_runtime_assert(
	is_array( $ajax_variable_legacy_response )
	&& isset( $ajax_variable_legacy_response['fragments'], $ajax_variable_legacy_response['cart_hash'] )
	&& 2.5 === (float) $ajax_variable_legacy_quantity,
	'WooCommerce AJAX add-to-cart handler applies the variable-parent minimum when variation-specific handling is disabled; actual: ' . wp_json_encode( $ajax_variable_legacy_quantity )
);
remove_filter( 'woocommerce_add_to_cart_quantity', $ajax_variable_quantity_callback, 10 );
remove_filter( 'b2bking_dynamic_rule_request_cache_enabled', $ajax_variable_disable_cache );
WC()->cart = $ajax_variable_previous_cart;
codematrix_runtime_assert(
	false !== $ajax_variable_legacy_added && 2.5 === (float) $ajax_variable_legacy_quantity,
	'WooCommerce AJAX add-to-cart applies the variable-parent minimum when variation-specific handling is disabled; actual: ' . wp_json_encode( $ajax_variable_legacy_quantity )
);
wp_delete_post( $ajax_variable_quantity_variation_id, true );
remove_filter( 'woocommerce_quantity_input_args', $ajax_variable_quantity_args, 9999 );
wp_delete_post( $ajax_variable_quantity_product_id, true );

$quantity_meta_product = new WC_Product_Simple();
$quantity_meta_product->set_name( 'CI product-level quantity metadata' );
$quantity_meta_product->set_status( 'publish' );
$quantity_meta_product->set_regular_price( '25.00' );
$quantity_meta_product_id = $quantity_meta_product->save();
codematrix_runtime_assert( $quantity_meta_product_id > 0, 'Product-level quantity metadata test product is created' );
$previous_product_minmax_setting = get_option( 'b2bking_disable_product_level_minmaxstep_setting', 1 );
update_option( 'b2bking_disable_product_level_minmaxstep_setting', 0 );
update_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_min_' . $dynamic_group_id, '0.5' );
update_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_max_' . $dynamic_group_id, '3.5' );
update_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_step_' . $dynamic_group_id, '0.25' );
codematrix_runtime_assert( 0.5 === (float) B2bking_Globalhelper::get_product_meta_min( $quantity_meta_product_id ), 'Product-level minimum helper preserves a positive fractional minimum' );
codematrix_runtime_assert( 3.5 === (float) B2bking_Globalhelper::get_product_meta_max( $quantity_meta_product_id ), 'Product-level maximum helper preserves a positive fractional maximum' );
codematrix_runtime_assert( 0.25 === (float) B2bking_Globalhelper::get_product_meta_step( $quantity_meta_product_id ), 'Product-level step helper preserves a positive fractional step' );
$quantity_meta_args = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_minmax_order_amount_quantity(
	array(),
	wc_get_product( $quantity_meta_product_id ),
	true
);
codematrix_runtime_assert( isset( $quantity_meta_args['min_qty'] ) && 0.5 === (float) $quantity_meta_args['min_qty'], 'Dynamic quantity input exposes a fractional product-level minimum' );
codematrix_runtime_assert( isset( $quantity_meta_args['max_qty'] ) && 3.5 === (float) $quantity_meta_args['max_qty'], 'Dynamic quantity input exposes a product-level maximum without integer truncation' );

update_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_min_' . $dynamic_group_id, 'not-a-number' );
update_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_max_' . $dynamic_group_id, '-2' );
update_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_step_' . $dynamic_group_id, 'INF' );
codematrix_runtime_assert( false === B2bking_Globalhelper::get_product_meta_min( $quantity_meta_product_id ), 'Product-level minimum helper rejects non-numeric stored metadata' );
codematrix_runtime_assert( false === B2bking_Globalhelper::get_product_meta_max( $quantity_meta_product_id ), 'Product-level maximum helper rejects negative stored metadata' );
codematrix_runtime_assert( false === B2bking_Globalhelper::get_product_meta_step( $quantity_meta_product_id ), 'Product-level step helper rejects non-finite stored metadata' );

// Exercise the real product-editor save callback, not only the metadata readers.
codematrix_runtime_assert( class_exists( 'B2bking_Admin' ), 'Product editor save callback class is loaded' );
$admin_reflection = new ReflectionClass( 'B2bking_Admin' );
$admin_save_instance = $admin_reflection->newInstanceWithoutConstructor();
$previous_product_save_user = get_current_user_id();
$product_save_admin_ids = get_users( array( 'role' => 'administrator', 'number' => 1, 'fields' => 'ID' ) );
if ( ! empty( $product_save_admin_ids ) ) {
	wp_set_current_user( (int) reset( $product_save_admin_ids ) );
}
$product_save_nonce = wp_create_nonce( 'b2bking_save_metabox_product_' . $quantity_meta_product_id );
$previous_product_save_post = $_POST;
$previous_product_save_request = $_REQUEST;
$_REQUEST = array();
update_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_min_b2c', '1.0' );
update_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_max_b2c', '4.0' );
update_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_step_b2c', '0.5' );
update_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_min_' . $dynamic_group_id, '1.5' );
update_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_max_' . $dynamic_group_id, '6.0' );
update_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_step_' . $dynamic_group_id, '0.25' );
$_POST = array(
	'b2bking_metabox_nonce' => $product_save_nonce,
	'b2bking_quantity_product_min_b2c' => '0',
	'b2bking_quantity_product_max_b2c' => '5.5',
	'b2bking_quantity_product_step_b2c' => '0.125',
	'b2bking_quantity_product_min_' . $dynamic_group_id => '1.25',
	'b2bking_quantity_product_max_' . $dynamic_group_id => '7.5',
	'b2bking_quantity_product_step_' . $dynamic_group_id => '0.375',
);
$admin_save_instance->codematrix_b2b_individual_product_pricing_data_save( $quantity_meta_product_id );
codematrix_runtime_assert(
	'0' === get_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_min_b2c', true )
	&& '5.5' === get_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_max_b2c', true )
	&& '0.125' === get_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_step_b2c', true )
	&& '1.25' === get_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_min_' . $dynamic_group_id, true )
	&& '7.5' === get_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_max_' . $dynamic_group_id, true )
	&& '0.375' === get_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_step_' . $dynamic_group_id, true ),
	'Product editor save callback persists zero and valid fractional B2C/group quantity settings; actual: ' . wp_json_encode( array(
		'b2c_min' => get_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_min_b2c', true ),
		'b2c_max' => get_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_max_b2c', true ),
		'b2c_step' => get_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_step_b2c', true ),
		'group_min' => get_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_min_' . $dynamic_group_id, true ),
		'group_max' => get_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_max_' . $dynamic_group_id, true ),
		'group_step' => get_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_step_' . $dynamic_group_id, true ),
		'groups' => wp_list_pluck( get_posts( array( 'post_type' => 'b2bking_group', 'post_status' => 'publish', 'numberposts' => -1 ) ), 'ID' ),
		'post_id' => $quantity_meta_product_id,
		'request' => $_POST,
	) )
);
$_POST = array(
	'b2bking_metabox_nonce' => $product_save_nonce,
	'b2bking_quantity_product_min_b2c' => '-2',
	'b2bking_quantity_product_max_b2c' => 'INF',
	'b2bking_quantity_product_step_b2c' => array( '0.25' ),
	'b2bking_quantity_product_min_' . $dynamic_group_id => 'not-a-number',
	'b2bking_quantity_product_max_' . $dynamic_group_id => 'NAN',
	'b2bking_quantity_product_step_' . $dynamic_group_id => '-0.5',
);
$admin_save_instance->codematrix_b2b_individual_product_pricing_data_save( $quantity_meta_product_id );
codematrix_runtime_assert(
	'0' === get_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_min_b2c', true )
	&& '5.5' === get_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_max_b2c', true )
	&& '0.125' === get_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_step_b2c', true )
	&& '1.25' === get_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_min_' . $dynamic_group_id, true )
	&& '7.5' === get_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_max_' . $dynamic_group_id, true )
	&& '0.375' === get_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_step_' . $dynamic_group_id, true ),
	'Product editor save callback rejects malformed, negative, non-finite and non-scalar quantity values without overwriting saved metadata'
);
$_POST = array(
	'b2bking_metabox_nonce' => $product_save_nonce,
	'b2bking_quantity_product_min_b2c' => '',
	'b2bking_quantity_product_max_b2c' => '',
	'b2bking_quantity_product_step_b2c' => '',
	'b2bking_quantity_product_min_' . $dynamic_group_id => '',
	'b2bking_quantity_product_max_' . $dynamic_group_id => '',
	'b2bking_quantity_product_step_' . $dynamic_group_id => '',
);
$admin_save_instance->codematrix_b2b_individual_product_pricing_data_save( $quantity_meta_product_id );
codematrix_runtime_assert(
	'' === get_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_min_b2c', true )
	&& '' === get_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_max_b2c', true )
	&& '' === get_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_step_b2c', true )
	&& '' === get_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_min_' . $dynamic_group_id, true )
	&& '' === get_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_max_' . $dynamic_group_id, true )
	&& '' === get_post_meta( $quantity_meta_product_id, 'b2bking_quantity_product_step_' . $dynamic_group_id, true ),
	'Product editor save callback clears B2C and group quantity settings when submitted values are empty'
);
$_POST = $previous_product_save_post;
$_REQUEST = $previous_product_save_request;
wp_set_current_user( $previous_product_save_user );


/*
 * Variation-specific min/max product settings must subtract only the matching variation
 * from duplicate cart lines, not sibling variations or the parent product's other lines.
 */
$minmax_variation_parent = new WC_Product_Variable();
$minmax_variation_parent->set_name( 'CI variation-specific min/max parent' );
$minmax_variation_parent->set_status( 'publish' );
$minmax_variation_parent_id = $minmax_variation_parent->save();
$minmax_variation_a = new WC_Product_Variation();
$minmax_variation_a->set_parent_id( $minmax_variation_parent_id );
$minmax_variation_a->set_status( 'publish' );
$minmax_variation_a->set_regular_price( '10.00' );
$minmax_variation_a->set_price( '10.00' );
$minmax_variation_a_id = $minmax_variation_a->save();
$minmax_variation_b = new WC_Product_Variation();
$minmax_variation_b->set_parent_id( $minmax_variation_parent_id );
$minmax_variation_b->set_status( 'publish' );
$minmax_variation_b->set_regular_price( '10.00' );
$minmax_variation_b->set_price( '10.00' );
$minmax_variation_b_id = $minmax_variation_b->save();
codematrix_runtime_assert(
	$minmax_variation_parent_id > 0 && $minmax_variation_a_id > 0 && $minmax_variation_b_id > 0,
	'Variation-specific min/max fixture parent and variations are created'
);
$previous_variation_minmax_setting = get_option( 'b2bking_disable_product_level_minmaxstep_setting', '__codematrix_missing__' );
update_option( 'b2bking_disable_product_level_minmaxstep_setting', 0 );
update_post_meta( $minmax_variation_parent_id, 'b2bking_quantity_product_min_b2c', '2.0' );
update_post_meta( $minmax_variation_parent_id, 'b2bking_quantity_product_max_b2c', '20.0' );
update_post_meta( $minmax_variation_a_id, 'b2bking_quantity_product_min_b2c', '4.25' );
update_post_meta( $minmax_variation_a_id, 'b2bking_quantity_product_max_b2c', '12.75' );
$minmax_variation_cart_items = array(
	'ci-minmax-variation-a1' => array( 'product_id' => $minmax_variation_parent_id, 'variation_id' => $minmax_variation_a_id, 'quantity' => 1.25 ),
	'ci-minmax-variation-a2' => array( 'product_id' => $minmax_variation_parent_id, 'variation_id' => $minmax_variation_a_id, 'quantity' => 0.75 ),
	'ci-minmax-variation-b'  => array( 'product_id' => $minmax_variation_parent_id, 'variation_id' => $minmax_variation_b_id, 'quantity' => 5.0 ),
	'ci-minmax-parent-line'  => array( 'product_id' => $minmax_variation_parent_id, 'variation_id' => 0, 'quantity' => 7.0 ),
	'ci-minmax-unrelated'    => array( 'product_id' => $dynamic_product_id, 'variation_id' => 0, 'quantity' => 9.0 ),
);
$previous_variation_minmax_cart = WC()->cart;
$previous_variation_minmax_user = get_current_user_id();
$variation_minmax_cart = new class( $minmax_variation_cart_items ) {
	private $items;
	public function __construct( $items ) {
		$this->items = $items;
	}
	public function get_cart() {
		return $this->items;
	}
};
WC()->cart = $variation_minmax_cart;
wp_set_current_user( 0 );
$GLOBALS['b2bking_data'] = array();
$disable_variation_minmax_cache = static function () {
	return false;
};
add_filter( 'b2bking_dynamic_rule_request_cache_enabled', $disable_variation_minmax_cache );
add_filter( 'b2bking_dynamic_rule_minmax_request_cache_enabled', $disable_variation_minmax_cache );
$variation_minmax_args = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_minmax_order_amount_quantity_variation(
	array( 'step' => '0.25' ),
	wc_get_product( $minmax_variation_parent_id ),
	wc_get_product( $minmax_variation_a_id )
);
codematrix_runtime_assert(
	isset( $variation_minmax_args['min_value'], $variation_minmax_args['max_value'] )
	&& 2.25 === (float) $variation_minmax_args['min_value']
	&& 10.75 === (float) $variation_minmax_args['max_value']
	&& 2.25 === (float) $variation_minmax_args['input_value'],
	'Variation-specific min/max quantity subtracts duplicate matching variation lines only and preserves fractional boundaries; actual: ' . wp_json_encode( $variation_minmax_args )
);

$empty_variation_minmax_cart = new class {
	public function get_cart() {
		return array();
	}
};
WC()->cart = $empty_variation_minmax_cart;
update_post_meta( $minmax_variation_a_id, 'b2bking_quantity_product_min_b2c', '0.30000000000000004' );
update_post_meta( $minmax_variation_a_id, 'b2bking_quantity_product_max_b2c', '0.8999999999999999' );
$variation_minmax_decimal_boundary_args = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_minmax_order_amount_quantity_variation(
	array( 'step' => '0.1' ),
	wc_get_product( $minmax_variation_parent_id ),
	wc_get_product( $minmax_variation_a_id )
);
codematrix_runtime_assert(
	isset( $variation_minmax_decimal_boundary_args['min_value'], $variation_minmax_decimal_boundary_args['max_value'] )
	&& abs( (float) $variation_minmax_decimal_boundary_args['min_value'] - 0.3 ) < 0.000000001
	&& abs( (float) $variation_minmax_decimal_boundary_args['max_value'] - 0.9 ) < 0.000000001
	&& abs( (float) $variation_minmax_decimal_boundary_args['input_value'] - 0.3 ) < 0.000000001,
	'Variation-specific min/max alignment tolerates binary floating-point noise at exact decimal step boundaries; actual: ' . wp_json_encode( $variation_minmax_decimal_boundary_args )
);
update_post_meta( $minmax_variation_a_id, 'b2bking_quantity_product_min_b2c', '0.31' );
update_post_meta( $minmax_variation_a_id, 'b2bking_quantity_product_max_b2c', '0.89' );
$variation_minmax_off_boundary_args = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_minmax_order_amount_quantity_variation(
	array( 'step' => '0.1' ),
	wc_get_product( $minmax_variation_parent_id ),
	wc_get_product( $minmax_variation_a_id )
);
codematrix_runtime_assert(
	isset( $variation_minmax_off_boundary_args['min_value'], $variation_minmax_off_boundary_args['max_value'] )
	&& 0.4 === (float) $variation_minmax_off_boundary_args['min_value']
	&& 0.8 === (float) $variation_minmax_off_boundary_args['max_value']
	&& 0.4 === (float) $variation_minmax_off_boundary_args['input_value'],
	'Variation-specific min/max alignment rounds non-aligned minimum upward and maximum downward to valid decimal steps; actual: ' . wp_json_encode( $variation_minmax_off_boundary_args )
);

delete_post_meta( $minmax_variation_parent_id, 'b2bking_quantity_product_min_b2c' );
delete_post_meta( $minmax_variation_a_id, 'b2bking_quantity_product_min_b2c' );
$variation_max_only_args = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_minmax_order_amount_quantity_variation(
	array( 'input_value' => 1, 'step' => '0.1' ),
	wc_get_product( $minmax_variation_parent_id ),
	wc_get_product( $minmax_variation_a_id )
);
codematrix_runtime_assert(
	isset( $variation_max_only_args['max_value'] )
	&& 0.8 === (float) $variation_max_only_args['max_value']
	&& 1.0 === (float) $variation_max_only_args['input_value'],
	'A variation maximum limits quantity without replacing the initial quantity with the maximum; actual: ' . wp_json_encode( $variation_max_only_args )
);

$minmax_simple_product = new WC_Product_Simple();
$minmax_simple_product->set_name( 'CI simple product min/max step boundaries' );
$minmax_simple_product->set_status( 'publish' );
$minmax_simple_product_id = $minmax_simple_product->save();
codematrix_runtime_assert( $minmax_simple_product_id > 0, 'Simple product min/max step fixture is created' );
update_post_meta( $minmax_simple_product_id, 'b2bking_quantity_product_min_b2c', '0.30000000000000004' );
update_post_meta( $minmax_simple_product_id, 'b2bking_quantity_product_max_b2c', '0.8999999999999999' );
$minmax_simple_decimal_args = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_minmax_order_amount_quantity(
	array( 'input_value' => 1, 'step' => '0.1' ),
	wc_get_product( $minmax_simple_product_id )
);
codematrix_runtime_assert(
	isset( $minmax_simple_decimal_args['min_value'], $minmax_simple_decimal_args['max_value'] )
	&& abs( (float) $minmax_simple_decimal_args['min_value'] - 0.3 ) < 0.000000001
	&& abs( (float) $minmax_simple_decimal_args['max_value'] - 0.9 ) < 0.000000001
	&& abs( (float) $minmax_simple_decimal_args['input_value'] - 0.3 ) < 0.000000001,
	'Simple-product min/max alignment tolerates decimal floating-point noise and keeps the initial value at the minimum; actual: ' . wp_json_encode( $minmax_simple_decimal_args )
);
update_post_meta( $minmax_simple_product_id, 'b2bking_quantity_product_min_b2c', '0.31' );
update_post_meta( $minmax_simple_product_id, 'b2bking_quantity_product_max_b2c', '0.89' );
$minmax_simple_off_boundary_args = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_minmax_order_amount_quantity(
	array( 'input_value' => 1, 'step' => '0.1' ),
	wc_get_product( $minmax_simple_product_id )
);
codematrix_runtime_assert(
	isset( $minmax_simple_off_boundary_args['min_value'], $minmax_simple_off_boundary_args['max_value'] )
	&& 0.4 === (float) $minmax_simple_off_boundary_args['min_value']
	&& 0.8 === (float) $minmax_simple_off_boundary_args['max_value']
	&& 0.4 === (float) $minmax_simple_off_boundary_args['input_value'],
	'Simple-product min/max alignment rounds non-aligned limits inward and keeps the initial value at the minimum; actual: ' . wp_json_encode( $minmax_simple_off_boundary_args )
);
delete_post_meta( $minmax_simple_product_id, 'b2bking_quantity_product_min_b2c' );
$minmax_simple_max_only_args = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_minmax_order_amount_quantity(
	array( 'input_value' => 1, 'step' => '0.1' ),
	wc_get_product( $minmax_simple_product_id )
);
codematrix_runtime_assert(
	isset( $minmax_simple_max_only_args['max_value'] )
	&& 0.8 === (float) $minmax_simple_max_only_args['max_value']
	&& 1.0 === (float) $minmax_simple_max_only_args['input_value'],
	'Simple-product maximum does not replace the initial quantity with the maximum; actual: ' . wp_json_encode( $minmax_simple_max_only_args )
);
wp_delete_post( $minmax_simple_product_id, true );
remove_filter( 'b2bking_dynamic_rule_request_cache_enabled', $disable_variation_minmax_cache );
remove_filter( 'b2bking_dynamic_rule_minmax_request_cache_enabled', $disable_variation_minmax_cache );
WC()->cart = $previous_variation_minmax_cart;
wp_set_current_user( $previous_variation_minmax_user );
if ( '__codematrix_missing__' === $previous_variation_minmax_setting ) {
	delete_option( 'b2bking_disable_product_level_minmaxstep_setting' );
} else {
	update_option( 'b2bking_disable_product_level_minmaxstep_setting', $previous_variation_minmax_setting );
}
$GLOBALS['b2bking_data'] = array();
wp_delete_post( $minmax_variation_a_id, true );
wp_delete_post( $minmax_variation_b_id, true );
wp_delete_post( $minmax_variation_parent_id, true );

$quantity_condition_rule_id = wp_insert_post(
	array(
		'post_type'   => 'b2bking_rule',
		'post_status' => 'publish',
		'post_title'  => 'CI applicable-products quantity condition',
	)
);
codematrix_runtime_assert( $quantity_condition_rule_id > 0, 'Applicable-products quantity condition test rule is created' );
update_post_meta( $quantity_condition_rule_id, 'b2bking_rule_applies', 'multiple_options' );
update_post_meta(
	$quantity_condition_rule_id,
	'b2bking_rule_applies_multiple_options',
	'product_' . $dynamic_product_id . ',product_' . $quantity_meta_product_id
);
update_post_meta( $quantity_condition_rule_id, 'b2bking_rule_conditions', 'selected_products_total_quantity;equal;6' );
$quantity_condition_items = array(
	'ci-condition-line-a' => array( 'product_id' => $dynamic_product_id, 'variation_id' => 0, 'quantity' => 2 ),
	'ci-condition-line-b' => array( 'product_id' => $dynamic_product_id, 'variation_id' => 0, 'quantity' => 3 ),
	'ci-condition-line-c' => array( 'product_id' => $quantity_meta_product_id, 'variation_id' => 0, 'quantity' => 1 ),
	'ci-condition-unrelated' => array( 'product_id' => $dynamic_product_id + 1, 'variation_id' => 0, 'quantity' => 50 ),
	'ci-condition-free' => array( 'product_id' => $dynamic_product_id, 'variation_id' => 0, 'quantity' => 40, 'free_product' => true ),
);
$quantity_condition_cart = new class( $quantity_condition_items ) {
	private $items;
	public function __construct( $items ) {
		$this->items = $items;
	}
	public function get_cart() {
		return $this->items;
	}
	public function set_items( $items ) {
		$this->items = $items;
	}
};
$pre_condition_cart = WC()->cart;
WC()->cart = $quantity_condition_cart;
codematrix_runtime_assert(
	6.0 === B2bking_Dynamic_Rule_Conditions::get_applicable_products_total_quantity( $quantity_condition_rule_id ),
	'Applicable-products quantity condition sums duplicate lines and selected products while excluding unrelated and free-product lines'
);
codematrix_runtime_assert(
	array( $quantity_condition_rule_id ) === B2bking_Dynamic_Rule_Conditions::filter_rules( array( $quantity_condition_rule_id ) ),
	'Applicable-products total quantity condition keeps a rule when the selected-scope total equals its threshold'
);
$quantity_condition_items['ci-condition-line-b']['quantity'] = 4;
$quantity_condition_cart->set_items( $quantity_condition_items );
codematrix_runtime_assert(
	7.0 === B2bking_Dynamic_Rule_Conditions::get_applicable_products_total_quantity( $quantity_condition_rule_id ),
	'Applicable-products quantity cache invalidates when a duplicate cart-line quantity changes'
);
codematrix_runtime_assert(
	array() === B2bking_Dynamic_Rule_Conditions::filter_rules( array( $quantity_condition_rule_id ) ),
	'Applicable-products total quantity condition rejects a rule when the selected-scope total no longer equals its threshold'
);
update_post_meta( $quantity_condition_rule_id, 'b2bking_rule_conditions', 'selected_products_total_quantity;greater;not-a-number' );
codematrix_runtime_assert(
	array() === B2bking_Dynamic_Rule_Conditions::filter_rules( array( $quantity_condition_rule_id ) ),
	'Applicable-products quantity condition fails closed for a non-numeric threshold'
);
update_post_meta( $quantity_condition_rule_id, 'b2bking_rule_conditions', array( 'malformed' ) );
codematrix_runtime_assert(
	array() === B2bking_Dynamic_Rule_Conditions::filter_rules( array( $quantity_condition_rule_id ) ),
	'Applicable-products quantity condition fails closed for non-string condition metadata'
);
update_post_meta( $quantity_condition_rule_id, 'b2bking_rule_conditions', 'selected_products_total_quantity;equal;6' );
update_post_meta( $quantity_condition_rule_id, 'b2bking_rule_applies_multiple_options', 'product_' . $dynamic_product_id . ',invalid_selector' );
codematrix_runtime_assert(
	array() === B2bking_Dynamic_Rule_Conditions::filter_rules( array( $quantity_condition_rule_id ) ),
	'Applicable-products quantity condition fails closed for an invalid multi-select scope'
);
update_post_meta(
	$quantity_condition_rule_id,
	'b2bking_rule_applies_multiple_options',
	'product_' . $dynamic_product_id . ',product_' . $quantity_meta_product_id
);
$disable_quantity_condition = static function() {
	return false;
};
add_filter( 'b2bking_enable_applicable_products_total_quantity_condition', $disable_quantity_condition );
codematrix_runtime_assert(
	array() === B2bking_Dynamic_Rule_Conditions::filter_rules( array( $quantity_condition_rule_id ) ),
	'Applicable-products quantity condition fails closed when its evaluator is disabled'
);
remove_filter( 'b2bking_enable_applicable_products_total_quantity_condition', $disable_quantity_condition );
WC()->cart = null;
codematrix_runtime_assert(
	array() === B2bking_Dynamic_Rule_Conditions::filter_rules( array( $quantity_condition_rule_id ) ),
	'Applicable-products quantity condition fails closed when no cart is available'
);
WC()->cart = $pre_condition_cart;

// Variation-aware Applies To matching must distinguish the parent product from
// one specific variation while still aggregating duplicate lines of that variation.
$variation_scope_parent_id = wp_insert_post(
	array(
		'post_type'   => 'product',
		'post_status' => 'publish',
		'post_title'  => 'CI Dynamic Rules variation scope parent',
	)
);
$variation_scope_a_id = wp_insert_post(
	array(
		'post_type'   => 'product_variation',
		'post_status' => 'publish',
		'post_parent' => $variation_scope_parent_id,
		'post_title'  => 'CI Dynamic Rules variation scope A',
	)
);
$variation_scope_b_id = wp_insert_post(
	array(
		'post_type'   => 'product_variation',
		'post_status' => 'publish',
		'post_parent' => $variation_scope_parent_id,
		'post_title'  => 'CI Dynamic Rules variation scope B',
	)
);
codematrix_runtime_assert(
	$variation_scope_parent_id > 0 && $variation_scope_a_id > 0 && $variation_scope_b_id > 0,
	'Dynamic Rules variation-scope parent and variation fixtures are created'
);
$variation_scope_items = array(
	'ci-variation-parent-line' => array( 'product_id' => $variation_scope_parent_id, 'variation_id' => 0, 'quantity' => 1 ),
	'ci-variation-a-line-one' => array( 'product_id' => $variation_scope_parent_id, 'variation_id' => $variation_scope_a_id, 'quantity' => 2 ),
	'ci-variation-a-line-two' => array( 'product_id' => $variation_scope_parent_id, 'variation_id' => $variation_scope_a_id, 'quantity' => 3 ),
	'ci-variation-b-line' => array( 'product_id' => $variation_scope_parent_id, 'variation_id' => $variation_scope_b_id, 'quantity' => 4 ),
	'ci-variation-unrelated-line' => array( 'product_id' => $dynamic_product_id, 'variation_id' => 0, 'quantity' => 100 ),
);
$variation_scope_cart = new class( $variation_scope_items ) {
	private $items;
	public function __construct( $items ) {
		$this->items = $items;
	}
	public function get_cart() {
		return $this->items;
	}
};
WC()->cart = $variation_scope_cart;
update_post_meta( $quantity_condition_rule_id, 'b2bking_rule_applies', 'product_' . $variation_scope_parent_id );
update_post_meta( $quantity_condition_rule_id, 'b2bking_rule_conditions', 'selected_products_total_quantity;equal;10' );
codematrix_runtime_assert(
	10.0 === B2bking_Dynamic_Rule_Conditions::get_applicable_products_total_quantity( $quantity_condition_rule_id ),
	'Parent-product Applies To scope includes its simple cart line and all child variation lines'
);
update_post_meta( $quantity_condition_rule_id, 'b2bking_rule_applies', 'product_' . $variation_scope_a_id );
update_post_meta( $quantity_condition_rule_id, 'b2bking_rule_conditions', 'selected_products_total_quantity;equal;5' );
codematrix_runtime_assert(
	5.0 === B2bking_Dynamic_Rule_Conditions::get_applicable_products_total_quantity( $quantity_condition_rule_id ),
	'Variation-specific Applies To scope aggregates duplicate lines for that variation only'
);
codematrix_runtime_assert(
	array( $quantity_condition_rule_id ) === B2bking_Dynamic_Rule_Conditions::filter_rules( array( $quantity_condition_rule_id ) ),
	'Variation-specific quantity condition passes at the exact aggregate threshold'
);
update_post_meta( $quantity_condition_rule_id, 'b2bking_rule_conditions', 'selected_products_total_quantity;equal;6' );
codematrix_runtime_assert(
	array() === B2bking_Dynamic_Rule_Conditions::filter_rules( array( $quantity_condition_rule_id ) ),
	'Variation-specific quantity condition excludes sibling variations and unrelated products'
);
WC()->cart = $pre_condition_cart;
wp_delete_post( $variation_scope_a_id, true );
wp_delete_post( $variation_scope_b_id, true );
wp_delete_post( $variation_scope_parent_id, true );
wp_delete_post( $quantity_condition_rule_id, true );

update_option( 'b2bking_disable_product_level_minmaxstep_setting', $previous_product_minmax_setting );


$minmax_category_term = wp_insert_term( 'CI Minimum Order category ' . wp_generate_password( 8, false ), 'product_cat' );
$minmax_tag_term = wp_insert_term( 'CI Minimum Order tag ' . wp_generate_password( 8, false ), 'product_tag' );
codematrix_runtime_assert(
	! is_wp_error( $minmax_category_term ) && ! is_wp_error( $minmax_tag_term ),
	'Minimum Order product/category/tag scope terms are created'
);
$minmax_category_id = ! is_wp_error( $minmax_category_term ) ? (int) $minmax_category_term['term_id'] : 0;
$minmax_tag_id = ! is_wp_error( $minmax_tag_term ) ? (int) $minmax_tag_term['term_id'] : 0;
if ( $minmax_category_id && $minmax_tag_id ) {
	wp_set_object_terms( $dynamic_product_id, array( $minmax_category_id ), 'product_cat', false );
	wp_set_object_terms( $dynamic_product_id, array( $minmax_tag_id ), 'product_tag', false );

	// Keep this scope test independent of the cart-total fixture declared later in this file.
	$scoped_minmax_rule_option = 'b2bking_have_minmax_rules_list_ids_elements';
	$previous_scoped_minmax_rule_index = get_option( $scoped_minmax_rule_option, '__codematrix_missing__' );
	$previous_scoped_minmax_cart = WC()->cart;
	$previous_scoped_minmax_user = get_current_user_id();
	$scoped_minmax_group_key = 'group_' . $dynamic_group_id;
	$scoped_minmax_cart_items = array(
		'ci-minmax-scope-line-a' => array(
			'product_id'   => $dynamic_product_id,
			'variation_id' => 0,
			'quantity'     => 2.1,
			'line_total'   => 210,
			'line_tax'     => 0,
		),
		'ci-minmax-scope-line-b' => array(
			'product_id'   => $dynamic_product_id,
			'variation_id' => 0,
			'quantity'     => 3.1,
			'line_total'   => 310,
			'line_tax'     => 0,
		),
	);
	WC()->cart = new class( $scoped_minmax_cart_items ) {
		private $items;
		public function __construct( $items ) {
			$this->items = $items;
		}
		public function get_cart() {
			return $this->items;
		}
	};
	$minmax_scoped_rule_id = wp_insert_post(
		array(
			'post_type'   => 'b2bking_rule',
			'post_status' => 'publish',
			'post_title'  => 'CI Minimum Order product category tag quantity',
		)
	);
	update_post_meta( $minmax_scoped_rule_id, 'b2bking_rule_what', 'minimum_order' );
	update_post_meta( $minmax_scoped_rule_id, 'b2bking_rule_quantity_value', 'quantity' );
	update_post_meta( $minmax_scoped_rule_id, 'b2bking_rule_howmuch', '5.5' );
	update_post_meta( $minmax_scoped_rule_id, 'b2bking_rule_applies', 'multiple_options' );
	update_post_meta(
		$minmax_scoped_rule_id,
		'b2bking_rule_applies_multiple_options',
		'product_' . $dynamic_product_id . ',category_' . $minmax_category_id . ',tag_' . $minmax_tag_id
	);
	update_option( $scoped_minmax_rule_option, array( $scoped_minmax_group_key => array( $minmax_scoped_rule_id ) ) );
	wp_set_current_user( $dynamic_user_id );
	$GLOBALS['b2bking_data'] = array();
	wc_clear_notices();
	B2bking_Dynamic_Rules::codematrix_b2b_dynamic_minmax_order_amount();
	$scoped_minimum_notices = wc_get_notices( 'error' );
	codematrix_runtime_assert(
		count( $scoped_minimum_notices ) >= 3,
		'Minimum Order product, category and tag scopes reject fractional quantity 5.2 below minimum 5.5'
	);
	wc_clear_notices();
	update_post_meta( $minmax_scoped_rule_id, 'b2bking_rule_howmuch', '5.2' );
	$GLOBALS['b2bking_data'] = array();
	B2bking_Dynamic_Rules::codematrix_b2b_dynamic_minmax_order_amount();
	codematrix_runtime_assert(
		empty( wc_get_notices( 'error' ) ),
		'Minimum Order product, category and tag scopes accept the fractional minimum boundary of 5.2'
	);
	update_post_meta( $minmax_scoped_rule_id, 'b2bking_rule_what', 'maximum_order' );
	update_post_meta( $minmax_scoped_rule_id, 'b2bking_rule_howmuch', '5.5' );
	$GLOBALS['b2bking_data'] = array();
	B2bking_Dynamic_Rules::codematrix_b2b_dynamic_minmax_order_amount();
	codematrix_runtime_assert(
		empty( wc_get_notices( 'error' ) ),
		'Maximum Order product, category and tag scopes accept fractional quantity 5.2 below maximum 5.5'
	);
	update_post_meta( $minmax_scoped_rule_id, 'b2bking_rule_howmuch', '5.1' );
	$GLOBALS['b2bking_data'] = array();
	B2bking_Dynamic_Rules::codematrix_b2b_dynamic_minmax_order_amount();
	codematrix_runtime_assert(
		! empty( wc_get_notices( 'error' ) ),
		'Maximum Order product, category and tag scopes reject fractional quantity 5.2 above maximum 5.1'
	);

	wp_delete_post( $minmax_scoped_rule_id, true );
	if ( '__codematrix_missing__' === $previous_scoped_minmax_rule_index ) {
		delete_option( $scoped_minmax_rule_option );
	} else {
		update_option( $scoped_minmax_rule_option, $previous_scoped_minmax_rule_index );
	}
	WC()->cart = $previous_scoped_minmax_cart;
	wp_set_current_user( $previous_scoped_minmax_user );
	$GLOBALS['b2bking_data'] = array();
	wp_delete_term( $minmax_category_id, 'product_cat' );
	wp_delete_term( $minmax_tag_id, 'product_tag' );
}

remove_filter( 'b2bking_dynamic_rule_request_cache_enabled', $disable_minmax_request_cache );
$GLOBALS['b2bking_data'] = array();
WC()->cart = $original_wc_cart;


$dynamic_rule_id = wp_insert_post(
	array(
		'post_type'   => 'b2bking_rule',
		'post_status' => 'publish',
		'post_title'  => 'CI Dynamic Rules fixed price',
	)
);
codematrix_runtime_assert( $dynamic_rule_id > 0, 'Dynamic Rules fixed-price rule is created' );
update_post_meta( $dynamic_rule_id, 'b2bking_rule_what', 'fixed_price' );
update_post_meta( $dynamic_rule_id, 'b2bking_rule_applies', 'product_' . $dynamic_product_id );
update_post_meta( $dynamic_rule_id, 'b2bking_rule_who', 'group_' . $dynamic_group_id );
update_post_meta( $dynamic_rule_id, 'b2bking_rule_howmuch', '42.50' );
update_post_meta( $dynamic_rule_id, 'b2bking_rule_conditions', '' );
update_option(
	'b2bking_have_fixed_price_rules_list_ids_elements',
	array( 'group_' . $dynamic_group_id => array( $dynamic_rule_id ) )
);
update_option( 'b2bking_have_fixed_price_rules_list_ids', (string) $dynamic_rule_id );

$dynamic_price_filter = static function ( $price, $product ) {
	return B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_fixed_price( $price, $product );
};
add_filter( 'woocommerce_product_get_price', $dynamic_price_filter, 9999, 2 );
$GLOBALS['b2bking_data'] = array();
wp_set_current_user( $dynamic_user_id );
$dynamic_b2b_price = wc_get_product( $dynamic_product_id )->get_price();
codematrix_runtime_assert( 42.5 === (float) $dynamic_b2b_price, 'Dynamic Rules fixed-price rule changes the eligible B2B customer product price from 100.00 to 42.50' );

/*
 * Customer Pricing: individual customer prices must take precedence over the
 * customer's B2B group prices. Exercise the actual public price callbacks,
 * not only the metadata accessors.
 */
if ( ! class_exists( 'B2bking_Public' ) ) {
	require_once B2BKING_DIR . 'public/class-b2bking-public.php';
}
$customer_pricing_public = ( new ReflectionClass( 'B2bking_Public' ) )->newInstanceWithoutConstructor();
$customer_pricing_cart = new WC_Cart();
$previous_customer_pricing_cart = WC()->cart;
$previous_customer_pricing_user = get_current_user_id();
WC()->cart = $customer_pricing_cart;
wp_set_current_user( $dynamic_user_id );
$GLOBALS['b2bking_data'] = array();

update_post_meta( $dynamic_product_id, 'b2bking_regular_product_price_group_' . $dynamic_group_id, '40.00' );
update_post_meta( $dynamic_product_id, 'b2bking_sale_product_price_group_' . $dynamic_group_id, '30.00' );
update_post_meta( $dynamic_product_id, 'b2bking_regular_price_user_' . $dynamic_user_id, '50.00' );
update_post_meta( $dynamic_product_id, 'b2bking_sale_price_user_' . $dynamic_user_id, '45.00' );

$customer_pricing_product = wc_get_product( $dynamic_product_id );
$individual_regular_price = $customer_pricing_public->codematrix_b2b_individual_pricing_fixed_price( '100.00', $customer_pricing_product );
$individual_sale_price = $customer_pricing_public->codematrix_b2b_individual_pricing_discount_sale_price( '30.00', $customer_pricing_product );
codematrix_runtime_assert(
	50.0 === (float) $individual_regular_price,
	'Customer Pricing individual regular price takes precedence over the B2B group regular price'
);
codematrix_runtime_assert(
	45.0 === (float) $individual_sale_price,
	'Customer Pricing individual sale price takes precedence over the B2B group sale price'
);

delete_post_meta( $dynamic_product_id, 'b2bking_sale_price_user_' . $dynamic_user_id );
$GLOBALS['b2bking_data'] = array();
$individual_regular_without_sale = $customer_pricing_public->codematrix_b2b_individual_pricing_discount_sale_price( '30.00', $customer_pricing_product );
codematrix_runtime_assert(
	30.0 === (float) $individual_regular_without_sale,
	'Customer Pricing does not combine an individual regular price with a B2B group sale price'
);

delete_post_meta( $dynamic_product_id, 'b2bking_regular_price_user_' . $dynamic_user_id );
$GLOBALS['b2bking_data'] = array();
$group_regular_fallback = $customer_pricing_public->codematrix_b2b_individual_pricing_fixed_price( '100.00', $customer_pricing_product );
$group_sale_fallback = $customer_pricing_public->codematrix_b2b_individual_pricing_discount_sale_price( '30.00', $customer_pricing_product );
codematrix_runtime_assert(
	40.0 === (float) $group_regular_fallback && 30.0 === (float) $group_sale_fallback,
	'Customer Pricing falls back to B2B group regular and sale prices when individual prices are absent'
);

$individual_tiers_saved = B2bking_Globalhelper::set_user_product_tiers(
	$dynamic_product_id,
	$dynamic_user_id,
	array(
		array( 'quantity' => '5', 'price' => '42.50' ),
		array( 'quantity' => '10', 'price' => '39.90' ),
	)
);
$individual_tiers = B2bking_Globalhelper::get_user_product_tiers( $dynamic_product_id, $dynamic_user_id );
codematrix_runtime_assert(
	true === $individual_tiers_saved && '5:42.50;10:39.90;' === $individual_tiers,
	'Customer Pricing stores and retrieves normalized individual quantity tiers'
);
/*
 * Customer Pricing cart application: individual sale prices override group
 * sale prices, while an individual regular-only price blocks group sale fallback.
 */
delete_post_meta( $dynamic_product_id, 'b2bking_product_pricetiers_user_' . $dynamic_user_id );
update_post_meta( $dynamic_product_id, 'b2bking_sale_price_user_' . $dynamic_user_id, '45.00' );
update_post_meta( $dynamic_product_id, 'b2bking_regular_price_user_' . $dynamic_user_id, '50.00' );
$customer_pricing_sale_cart = new WC_Cart();
$customer_pricing_sale_product = clone wc_get_product( $dynamic_product_id );
$customer_pricing_sale_product->set_price( '100.00' );
$customer_pricing_sale_cart->cart_contents = array(
	'ci-customer-individual-sale' => array(
		'key'          => 'ci-customer-individual-sale',
		'product_id'   => $dynamic_product_id,
		'variation_id' => 0,
		'quantity'     => 1,
		'data'         => $customer_pricing_sale_product,
	),
);
WC()->cart = $customer_pricing_sale_cart;
$GLOBALS['b2bking_data'] = array();
$customer_pricing_public->codematrix_b2b_individual_pricing_discount_display_dynamic_price_in_cart( $customer_pricing_sale_cart );
codematrix_runtime_assert(
	45.0 === (float) $customer_pricing_sale_cart->cart_contents['ci-customer-individual-sale']['data']->get_price(),
	'Customer Pricing applies an individual customer sale price in the cart instead of the B2B group sale price'
);

delete_post_meta( $dynamic_product_id, 'b2bking_sale_price_user_' . $dynamic_user_id );
$customer_pricing_regular_only_saved = B2bking_Globalhelper::set_user_product_prices(
	$dynamic_product_id,
	$dynamic_user_id,
	'50.00',
	''
);
$customer_pricing_regular_only_prices = B2bking_Globalhelper::get_user_product_prices( $dynamic_product_id, $dynamic_user_id );
codematrix_runtime_assert(
	true === $customer_pricing_regular_only_saved
	&& '50.00' === (string) $customer_pricing_regular_only_prices['regular']
	&& '' === (string) $customer_pricing_regular_only_prices['sale'],
	'Customer Pricing regular-only fixture stores the expected individual price data'
);
remove_filter( 'woocommerce_product_get_price', $dynamic_price_filter, 9999 );
$customer_pricing_regular_only_cart = new WC_Cart();
$customer_pricing_regular_only_product = clone wc_get_product( $dynamic_product_id );
$customer_pricing_regular_only_product->set_price( '100.00' );
$customer_pricing_regular_only_cart->cart_contents = array(
	'ci-customer-individual-regular-only' => array(
		'key'          => 'ci-customer-individual-regular-only',
		'product_id'   => $dynamic_product_id,
		'variation_id' => 0,
		'quantity'     => 1,
		'data'         => $customer_pricing_regular_only_product,
	),
);
WC()->cart = $customer_pricing_regular_only_cart;
$GLOBALS['b2bking_data'] = array();
$customer_pricing_public->codematrix_b2b_individual_pricing_discount_display_dynamic_price_in_cart( $customer_pricing_regular_only_cart );
$customer_pricing_regular_only_cart_price = (float) $customer_pricing_regular_only_cart->cart_contents['ci-customer-individual-regular-only']['data']->get_price();
add_filter( 'woocommerce_product_get_price', $dynamic_price_filter, 9999, 2 );
codematrix_runtime_assert(
	50.0 === $customer_pricing_regular_only_cart_price,
	'Customer Pricing applies the individual regular price and does not fall back to the B2B group sale price (actual: ' . $customer_pricing_regular_only_cart_price . ')'
);
delete_post_meta( $dynamic_product_id, 'b2bking_regular_price_user_' . $dynamic_user_id );

/*
 * Individual quantity tiers in cart: variation quantities are isolated by
 * default and are aggregated only when the variable parent enables the option.
 */
$customer_pricing_variable = new WC_Product_Variable();
$customer_pricing_variable->set_name( 'CI Customer Pricing variable product' );
$customer_pricing_variable->set_status( 'publish' );
$customer_pricing_parent_id = $customer_pricing_variable->save();
codematrix_runtime_assert( $customer_pricing_parent_id > 0, 'Customer Pricing variable parent fixture is created' );

$customer_pricing_variations = array();
foreach ( array( 'a', 'b' ) as $variation_suffix ) {
	$customer_pricing_variation = new WC_Product_Variation();
	$customer_pricing_variation->set_parent_id( $customer_pricing_parent_id );
	$customer_pricing_variation->set_regular_price( '100.00' );
	$customer_pricing_variation->set_price( '100.00' );
	$customer_pricing_variation_id = $customer_pricing_variation->save();
	codematrix_runtime_assert( $customer_pricing_variation_id > 0, 'Customer Pricing variation ' . $variation_suffix . ' fixture is created' );
	$customer_pricing_variations[ $variation_suffix ] = $customer_pricing_variation_id;
	update_post_meta( $customer_pricing_variation_id, 'b2bking_sale_product_price_group_' . $dynamic_group_id, '30.00' );
	$tiers_saved = B2bking_Globalhelper::set_user_product_tiers(
		$customer_pricing_variation_id,
		$dynamic_user_id,
		array( array( 'quantity' => '5', 'price' => '42.50' ) )
	);
	codematrix_runtime_assert( $tiers_saved, 'Customer Pricing individual tier is saved for variation ' . $variation_suffix );
}

remove_filter( 'woocommerce_product_get_price', $dynamic_price_filter, 9999 );

/*
 * Complete the remaining regular/sale tier combinations:
 * - simple product with individual regular + sale prices;
 * - variation with an individual sale price and no individual regular price.
 * In both cases the sale price applies below the tier threshold and the
 * individual tier replaces it once the threshold is reached.
 */
$customer_pricing_simple_sale_tier_prices_saved = B2bking_Globalhelper::set_user_product_prices(
	$dynamic_product_id,
	$dynamic_user_id,
	'50.00',
	'45.00'
);
$customer_pricing_simple_sale_tiers_saved = B2bking_Globalhelper::set_user_product_tiers(
	$dynamic_product_id,
	$dynamic_user_id,
	array( array( 'quantity' => '5', 'price' => '42.50' ) )
);
$customer_pricing_simple_sale_below_cart = new WC_Cart();
$customer_pricing_simple_sale_below_product = clone wc_get_product( $dynamic_product_id );
$customer_pricing_simple_sale_below_product->set_price( '100.00' );
$customer_pricing_simple_sale_below_cart->cart_contents = array(
	'ci-customer-simple-sale-tier-below' => array(
		'key'          => 'ci-customer-simple-sale-tier-below',
		'product_id'   => $dynamic_product_id,
		'variation_id' => 0,
		'quantity'     => 1,
		'data'         => $customer_pricing_simple_sale_below_product,
	),
);
WC()->cart = $customer_pricing_simple_sale_below_cart;
$GLOBALS['b2bking_data'] = array();
$customer_pricing_public->codematrix_b2b_individual_pricing_discount_display_dynamic_price_in_cart( $customer_pricing_simple_sale_below_cart );
$customer_pricing_simple_sale_below_price = (float) $customer_pricing_simple_sale_below_cart->cart_contents['ci-customer-simple-sale-tier-below']['data']->get_price();

$customer_pricing_simple_sale_tier_cart = new WC_Cart();
$customer_pricing_simple_sale_tier_product = clone wc_get_product( $dynamic_product_id );
$customer_pricing_simple_sale_tier_product->set_price( '100.00' );
$customer_pricing_simple_sale_tier_cart->cart_contents = array(
	'ci-customer-simple-sale-tier-reached' => array(
		'key'          => 'ci-customer-simple-sale-tier-reached',
		'product_id'   => $dynamic_product_id,
		'variation_id' => 0,
		'quantity'     => 5,
		'data'         => $customer_pricing_simple_sale_tier_product,
	),
);
WC()->cart = $customer_pricing_simple_sale_tier_cart;
$GLOBALS['b2bking_data'] = array();
$customer_pricing_public->codematrix_b2b_individual_pricing_discount_display_dynamic_price_in_cart( $customer_pricing_simple_sale_tier_cart );
$customer_pricing_simple_sale_tier_price = (float) $customer_pricing_simple_sale_tier_cart->cart_contents['ci-customer-simple-sale-tier-reached']['data']->get_price();
codematrix_runtime_assert(
	true === $customer_pricing_simple_sale_tier_prices_saved
	&& true === $customer_pricing_simple_sale_tiers_saved
	&& 45.0 === $customer_pricing_simple_sale_below_price
	&& 42.5 === $customer_pricing_simple_sale_tier_price,
	'Customer Pricing simple product applies individual sale below threshold and individual tier price at threshold'
);
B2bking_Globalhelper::set_user_product_prices( $dynamic_product_id, $dynamic_user_id, '', '' );
B2bking_Globalhelper::set_user_product_tiers( $dynamic_product_id, $dynamic_user_id, array() );

$customer_pricing_sale_only_variation_id = $customer_pricing_variations['a'];

/*
 * Variation cart-item limits require the actual parent product object.
 * Capture the PHP warning that previously came from an undefined variable.
 */
$GLOBALS['b2bking_data'] = array();
$customer_pricing_variation_parent_warning = '';
$customer_pricing_variation_previous_cart = WC()->cart;
WC()->cart = new WC_Cart();
add_filter( 'b2bking_disable_dynamic_rules', '__return_true' );
set_error_handler(
	static function ( $severity, $message ) use ( &$customer_pricing_variation_parent_warning ) {
		if ( E_WARNING === $severity && false !== strpos( $message, '$parent_product' ) ) {
			$customer_pricing_variation_parent_warning = $message;
			return true;
		}
		return false;
	}
);
try {
	$customer_pricing_variation_cart_item_data = $GLOBALS['b2bking_plugin']->add_custom_cart_item_data(
		array(),
		$customer_pricing_parent_id,
		$customer_pricing_sale_only_variation_id
	);
} finally {
	restore_error_handler();
	remove_filter( 'b2bking_disable_dynamic_rules', '__return_true' );
	WC()->cart = $customer_pricing_variation_previous_cart;
}
codematrix_runtime_assert(
	'' === $customer_pricing_variation_parent_warning && is_array( $customer_pricing_variation_cart_item_data ),
	'Customer Pricing variation cart-item data resolves the parent product before calculating quantity limits; warning: ' . $customer_pricing_variation_parent_warning
);

$customer_pricing_sale_only_variation_saved = B2bking_Globalhelper::set_user_product_prices(
	$customer_pricing_sale_only_variation_id,
	$dynamic_user_id,
	'',
	'45.00'
);
$customer_pricing_sale_only_variation_below_cart = new WC_Cart();
$customer_pricing_sale_only_variation_below_product = clone wc_get_product( $customer_pricing_sale_only_variation_id );
$customer_pricing_sale_only_variation_below_product->set_price( '100.00' );
$customer_pricing_sale_only_variation_below_cart->cart_contents = array(
	'ci-customer-sale-only-variation-below' => array(
		'key'          => 'ci-customer-sale-only-variation-below',
		'product_id'   => $customer_pricing_parent_id,
		'variation_id' => $customer_pricing_sale_only_variation_id,
		'quantity'     => 1,
		'data'         => $customer_pricing_sale_only_variation_below_product,
		'variation'    => array(),
	),
);
WC()->cart = $customer_pricing_sale_only_variation_below_cart;
$GLOBALS['b2bking_data'] = array();
$customer_pricing_public->codematrix_b2b_individual_pricing_discount_display_dynamic_price_in_cart( $customer_pricing_sale_only_variation_below_cart );
$customer_pricing_sale_only_variation_below_price = (float) $customer_pricing_sale_only_variation_below_cart->cart_contents['ci-customer-sale-only-variation-below']['data']->get_price();

$customer_pricing_sale_only_variation_tier_cart = new WC_Cart();
$customer_pricing_sale_only_variation_tier_product = clone wc_get_product( $customer_pricing_sale_only_variation_id );
$customer_pricing_sale_only_variation_tier_product->set_price( '100.00' );
$customer_pricing_sale_only_variation_tier_cart->cart_contents = array(
	'ci-customer-sale-only-variation-tier' => array(
		'key'          => 'ci-customer-sale-only-variation-tier',
		'product_id'   => $customer_pricing_parent_id,
		'variation_id' => $customer_pricing_sale_only_variation_id,
		'quantity'     => 5,
		'data'         => $customer_pricing_sale_only_variation_tier_product,
		'variation'    => array(),
	),
);
WC()->cart = $customer_pricing_sale_only_variation_tier_cart;
$GLOBALS['b2bking_data'] = array();
$customer_pricing_public->codematrix_b2b_individual_pricing_discount_display_dynamic_price_in_cart( $customer_pricing_sale_only_variation_tier_cart );
$customer_pricing_sale_only_variation_tier_price = (float) $customer_pricing_sale_only_variation_tier_cart->cart_contents['ci-customer-sale-only-variation-tier']['data']->get_price();
codematrix_runtime_assert(
	true === $customer_pricing_sale_only_variation_saved
	&& 45.0 === $customer_pricing_sale_only_variation_below_price
	&& 42.5 === $customer_pricing_sale_only_variation_tier_price,
	'Customer Pricing sale-only variation applies individual sale below threshold and individual tier price at threshold'
);
B2bking_Globalhelper::set_user_product_prices( $customer_pricing_sale_only_variation_id, $dynamic_user_id, '', '' );
add_filter( 'woocommerce_product_get_price', $dynamic_price_filter, 9999, 2 );

/*
 * Exercise the Customer Pricing CSV import handler with a real product and group.
 * Capture its redirect instead of sending headers from the runtime smoke process,
 * then restore every product meta value changed by the importer.
 */
if ( ! class_exists( 'B2bking_Admin' ) && defined( 'B2BKING_DIR' ) ) {
	require_once B2BKING_DIR . 'admin/class-b2bking-admin.php';
}
$customer_pricing_import_product_id = $dynamic_product_id;
$customer_pricing_import_group_id = $dynamic_group_id;
$customer_pricing_import_meta_keys = array(
	'_regular_price',
	'_sale_price',
	'_price',
	'b2bking_product_pricetiers_group_b2c',
	'b2bking_regular_product_price_group_' . $customer_pricing_import_group_id,
	'b2bking_sale_product_price_group_' . $customer_pricing_import_group_id,
	'b2bking_product_pricetiers_group_' . $customer_pricing_import_group_id,
);
$customer_pricing_import_original_meta = array();
foreach ( $customer_pricing_import_meta_keys as $meta_key ) {
	$customer_pricing_import_original_meta[ $meta_key ] = get_post_meta( $customer_pricing_import_product_id, $meta_key, true );
}
$customer_pricing_import_header = array(
	'Product or Variation ID / SKU',
	'Regular Price',
	'Sale Price',
	'Tiered Price (Qty:Price;)',
	$customer_pricing_import_group_id . ': Import Group Regular Price',
	$customer_pricing_import_group_id . ': Import Group Sale Price',
	$customer_pricing_import_group_id . ': Import Group Tiered Price',
);
$customer_pricing_import_row = array(
	$customer_pricing_import_product_id . ': Customer Pricing import fixture',
	'77.00',
	'66.00',
	'1:55.00;5:50.00;',
	'60.00',
	'55.00',
	'1:50.00;5:45.00;',
);
$customer_pricing_import_stream = fopen( 'php://temp', 'r+' );
fputcsv( $customer_pricing_import_stream, $customer_pricing_import_header );
fputcsv( $customer_pricing_import_stream, $customer_pricing_import_row );
rewind( $customer_pricing_import_stream );
$customer_pricing_import_csv = stream_get_contents( $customer_pricing_import_stream );
fclose( $customer_pricing_import_stream );
$customer_pricing_import_previous_user = get_current_user_id();
$customer_pricing_import_admin_ids = get_users( array( 'role' => 'administrator', 'number' => 1, 'fields' => 'ID' ) );
$customer_pricing_import_admin_id = ! empty( $customer_pricing_import_admin_ids ) ? (int) $customer_pricing_import_admin_ids[0] : 1;
wp_set_current_user( $customer_pricing_import_admin_id );
$customer_pricing_import_nonce = wp_create_nonce( 'b2bking_price_security' );
$customer_pricing_import_output = '';
$customer_pricing_import_redirect = '';
$customer_pricing_import_exception = '';
$customer_pricing_imported_values = array();
$customer_pricing_import_file = '';
$customer_pricing_import_server_process = null;
$customer_pricing_import_endpoint_path = '';
try {
$customer_pricing_import_endpoint_name = 'codematrix-price-import-' . wp_generate_password( 16, false, false ) . '.php';
$customer_pricing_import_endpoint_path = ABSPATH . $customer_pricing_import_endpoint_name;
$customer_pricing_import_endpoint_code = "<?php\n";
$customer_pricing_import_endpoint_code .= 'require_once ' . var_export( ABSPATH . 'wp-load.php', true ) . ";\n";
$customer_pricing_import_endpoint_code .= "\$admin_id = isset( \$_POST['admin_id'] ) ? absint( \$_POST['admin_id'] ) : 0;\n";
$customer_pricing_import_endpoint_code .= "wp_set_current_user( \$admin_id );\n";
$customer_pricing_import_endpoint_code .= "\$redirect = '';\n";
$customer_pricing_import_endpoint_code .= "add_filter( 'wp_redirect', static function ( \$location, \$status ) use ( &\$redirect ) { \$redirect = \$location; return \$location; }, -999999, 2 );\n";
$customer_pricing_import_endpoint_code .= "\$output = '';\n";
$customer_pricing_import_endpoint_code .= "try {\n";
$customer_pricing_import_endpoint_code .= "    if ( ! class_exists( 'B2bking_Admin' ) || function_exists( 'error_handler' ) ) { throw new RuntimeException( 'Importer class unavailable or error handler already declared.' ); }\n";
$customer_pricing_import_endpoint_code .= "    \$admin = ( new ReflectionClass( 'B2bking_Admin' ) )->newInstanceWithoutConstructor();\n";
$customer_pricing_import_endpoint_code .= "    ob_start(); \$admin->codematrix_b2b_save_price_import(); \$output = ob_get_clean();\n";
$customer_pricing_import_endpoint_code .= "} catch ( Throwable \$exception ) { if ( ob_get_level() > 0 ) { \$output = ob_get_clean(); } http_response_code( 500 ); \$output .= \$exception->getMessage(); }\n";
$customer_pricing_import_endpoint_code .= "header( 'Content-Type: application/json; charset=utf-8' );\n";
$customer_pricing_import_endpoint_code .= "echo wp_json_encode( array( 'output' => \$output, 'redirect' => \$redirect ) );\n";
if ( false === file_put_contents( $customer_pricing_import_endpoint_path, $customer_pricing_import_endpoint_code ) ) {
	throw new RuntimeException( 'Could not create the temporary HTTP upload endpoint.' );
}
$customer_pricing_import_server_port = 18080;
$customer_pricing_import_server_process = proc_open(
	escapeshellarg( PHP_BINARY ) . ' -S 127.0.0.1:' . (int) $customer_pricing_import_server_port . ' -t ' . escapeshellarg( ABSPATH ),
	array(
		0 => array( 'pipe', 'r' ),
		1 => array( 'pipe', 'w' ),
		2 => array( 'pipe', 'w' ),
	),
	$customer_pricing_import_server_pipes,
	ABSPATH
);
if ( ! is_resource( $customer_pricing_import_server_process ) ) {
	throw new RuntimeException( 'Could not start the temporary PHP HTTP server for CSV upload.' );
}
fclose( $customer_pricing_import_server_pipes[0] );
$customer_pricing_import_server_ready = false;
for ( $attempt = 0; $attempt < 30; $attempt++ ) {
	$probe = @fsockopen( '127.0.0.1', $customer_pricing_import_server_port, $probe_error, $probe_message, 1 );
	if ( is_resource( $probe ) ) {
		fclose( $probe );
		$customer_pricing_import_server_ready = true;
		break;
	}
	usleep( 100000 );
}
if ( ! $customer_pricing_import_server_ready ) {
	throw new RuntimeException( 'Temporary PHP HTTP server did not become ready.' );
}
$customer_pricing_import_file = tempnam( sys_get_temp_dir(), 'b2bking-price-import-' );
if ( false === $customer_pricing_import_file || false === file_put_contents( $customer_pricing_import_file, $customer_pricing_import_csv ) ) {
	throw new RuntimeException( 'Could not prepare the CSV upload fixture.' );
}
$customer_pricing_export_stdout = '';
$customer_pricing_export_stderr = '';
$customer_pricing_export_exit_code = -1;
$customer_pricing_export_error = '';
if ( ! function_exists( 'curl_init' ) || ! class_exists( 'CURLFile' ) ) {
		throw new RuntimeException( 'The PHP cURL extension is required for the real multipart upload test.' );
	}
	$customer_pricing_import_curl = curl_init( 'http://127.0.0.1:' . $customer_pricing_import_server_port . '/' . rawurlencode( $customer_pricing_import_endpoint_name ) );
	curl_setopt_array( $customer_pricing_import_curl, array(
		CURLOPT_POST => true,
		CURLOPT_RETURNTRANSFER => true,
		CURLOPT_CONNECTTIMEOUT => 5,
		CURLOPT_TIMEOUT => 30,
		CURLOPT_POSTFIELDS => array(
			'admin_id' => (string) $customer_pricing_import_admin_id,
			'security' => $customer_pricing_import_nonce,
			'b2bking_price_import_file' => new CURLFile( $customer_pricing_import_file, 'text/csv', 'customer-pricing-import.csv' ),
		),
	) );
	$customer_pricing_import_http_body = curl_exec( $customer_pricing_import_curl );
	$customer_pricing_import_http_error = curl_error( $customer_pricing_import_curl );
	$customer_pricing_import_http_status = (int) curl_getinfo( $customer_pricing_import_curl, CURLINFO_HTTP_CODE );
	curl_close( $customer_pricing_import_curl );
	if ( false === $customer_pricing_import_http_body || 302 !== $customer_pricing_import_http_status ) {
		throw new RuntimeException( 'Real multipart CSV upload failed (HTTP ' . $customer_pricing_import_http_status . '): ' . $customer_pricing_import_http_error . ' ' . (string) $customer_pricing_import_http_body );
	}
	$customer_pricing_import_http_result = json_decode( $customer_pricing_import_http_body, true );
	if ( ! is_array( $customer_pricing_import_http_result ) || empty( $customer_pricing_import_http_result['output'] ) || 'Import successful' !== $customer_pricing_import_http_result['output'] || empty( $customer_pricing_import_http_result['redirect'] ) || false === strpos( $customer_pricing_import_http_result['redirect'], 'page=b2bking_tools&message=importsuccess' ) ) {
		throw new RuntimeException( 'The HTTP CSV importer returned an unexpected response: ' . (string) $customer_pricing_import_http_body );
	}
	$customer_pricing_import_output = (string) ( $customer_pricing_import_http_result['output'] ?? '' );
	$customer_pricing_import_redirect = (string) ( $customer_pricing_import_http_result['redirect'] ?? '' );
	// The importer runs in a separate HTTP process; invalidate this CLI process cache before asserting persisted prices.
	clean_post_cache( $customer_pricing_import_product_id );
	wp_cache_delete( $customer_pricing_import_product_id, 'posts' );
	if ( function_exists( 'wc_delete_product_transients' ) ) {
		wc_delete_product_transients( $customer_pricing_import_product_id );
	}
	$customer_pricing_imported_product = wc_get_product( $customer_pricing_import_product_id );
	$customer_pricing_imported_values = array(
		'regular' => $customer_pricing_imported_product ? $customer_pricing_imported_product->get_regular_price( 'edit' ) : '',
		'sale' => $customer_pricing_imported_product ? $customer_pricing_imported_product->get_sale_price( 'edit' ) : '',
		'b2c_tiers' => get_post_meta( $customer_pricing_import_product_id, 'b2bking_product_pricetiers_group_b2c', true ),
		'group_regular' => get_post_meta( $customer_pricing_import_product_id, 'b2bking_regular_product_price_group_' . $customer_pricing_import_group_id, true ),
		'group_sale' => get_post_meta( $customer_pricing_import_product_id, 'b2bking_sale_product_price_group_' . $customer_pricing_import_group_id, true ),
		'group_tiers' => get_post_meta( $customer_pricing_import_product_id, 'b2bking_product_pricetiers_group_' . $customer_pricing_import_group_id, true ),
	);

	// The export handler exits after streaming CSV, so exercise it in a child PHP process.
	try {
		if ( ! function_exists( 'proc_open' ) ) {
			throw new RuntimeException( 'proc_open is unavailable in the runtime environment.' );
		}
		$customer_pricing_export_child_file = tempnam( sys_get_temp_dir(), 'b2bking-price-export-' );
		$customer_pricing_export_child_code = "<?php\n";
		$customer_pricing_export_child_code .= "define( 'WP_ADMIN', true );\n";
		$customer_pricing_export_child_code .= "define( 'DOING_AJAX', true );\n";
		$customer_pricing_export_child_code .= "\$_SERVER['PHP_SELF'] = '/wp-admin/admin-ajax.php';\n";
		$customer_pricing_export_child_code .= "\$_SERVER['SCRIPT_NAME'] = '/wp-admin/admin-ajax.php';\n";
		$customer_pricing_export_child_code .= 'require_once ' . var_export( ABSPATH . 'wp-load.php', true ) . ";\n";
		$customer_pricing_export_child_code .= 'wp_set_current_user( ' . (int) $customer_pricing_import_admin_id . " );\n";
		$customer_pricing_export_child_code .= "\$_REQUEST['security'] = wp_create_nonce( 'b2bking_security_nonce' );\n";
		$customer_pricing_export_child_code .= "do_action( 'wp_ajax_b2bkingdownloadpricelist' );\n";
		file_put_contents( $customer_pricing_export_child_file, $customer_pricing_export_child_code );
		$customer_pricing_export_process = proc_open(
			escapeshellarg( PHP_BINARY ) . ' ' . escapeshellarg( $customer_pricing_export_child_file ),
			array(
				0 => array( 'pipe', 'r' ),
				1 => array( 'pipe', 'w' ),
				2 => array( 'pipe', 'w' ),
			),
			$customer_pricing_export_pipes,
			ABSPATH
		);
		if ( ! is_resource( $customer_pricing_export_process ) ) {
			throw new RuntimeException( 'Could not start the CSV export child process.' );
		}
		fclose( $customer_pricing_export_pipes[0] );
		$customer_pricing_export_stdout = stream_get_contents( $customer_pricing_export_pipes[1] );
		$customer_pricing_export_stderr = stream_get_contents( $customer_pricing_export_pipes[2] );
		fclose( $customer_pricing_export_pipes[1] );
		fclose( $customer_pricing_export_pipes[2] );
		$customer_pricing_export_exit_code = proc_close( $customer_pricing_export_process );
		if ( file_exists( $customer_pricing_export_child_file ) ) {
			unlink( $customer_pricing_export_child_file );
		}
	} catch ( Throwable $export_exception ) {
		$customer_pricing_export_error = $export_exception->getMessage();
	}
} catch ( Throwable $exception ) {
	if ( ob_get_level() > 0 ) {
		$customer_pricing_import_output = ob_get_clean();
	}
	$customer_pricing_import_exception = $exception->getMessage();
} finally {
	if ( isset( $customer_pricing_import_file ) && is_string( $customer_pricing_import_file ) && '' !== $customer_pricing_import_file && file_exists( $customer_pricing_import_file ) ) { unlink( $customer_pricing_import_file ); }
	if ( isset( $customer_pricing_import_endpoint_path ) && is_string( $customer_pricing_import_endpoint_path ) && '' !== $customer_pricing_import_endpoint_path && file_exists( $customer_pricing_import_endpoint_path ) ) { unlink( $customer_pricing_import_endpoint_path ); }
	if ( isset( $customer_pricing_import_server_process ) && is_resource( $customer_pricing_import_server_process ) ) { proc_terminate( $customer_pricing_import_server_process ); proc_close( $customer_pricing_import_server_process ); }
	if ( isset( $customer_pricing_import_server_pipes[1] ) && is_resource( $customer_pricing_import_server_pipes[1] ) ) { fclose( $customer_pricing_import_server_pipes[1] ); }
	if ( isset( $customer_pricing_import_server_pipes[2] ) && is_resource( $customer_pricing_import_server_pipes[2] ) ) { fclose( $customer_pricing_import_server_pipes[2] ); }
	wp_set_current_user( $customer_pricing_import_previous_user );
	foreach ( $customer_pricing_import_original_meta as $meta_key => $meta_value ) {
		if ( '' === $meta_value || null === $meta_value ) {
			delete_post_meta( $customer_pricing_import_product_id, $meta_key );
		} else {
			update_post_meta( $customer_pricing_import_product_id, $meta_key, $meta_value );
		}
	}
	clean_post_cache( $customer_pricing_import_product_id );
	if ( function_exists( 'wc_delete_product_transients' ) ) {
		wc_delete_product_transients( $customer_pricing_import_product_id );
	}
	b2bking()->clear_caches_transients();
}
$customer_pricing_import_success = '' === $customer_pricing_import_exception
	&& false !== strpos( $customer_pricing_import_output, 'Import successful' )
	&& false !== strpos( $customer_pricing_import_redirect, 'message=importsuccess' );
$customer_pricing_import_product_prices_match = '77.00' === $customer_pricing_imported_values['regular']
	&& '66.00' === $customer_pricing_imported_values['sale'];
$customer_pricing_import_b2c_tiers_match = '1:55.00;5:50.00;' === $customer_pricing_imported_values['b2c_tiers'];
$customer_pricing_import_group_prices_match = '60.00' === $customer_pricing_imported_values['group_regular']
	&& '55.00' === $customer_pricing_imported_values['group_sale']
	&& '1:50.00;5:45.00;' === $customer_pricing_imported_values['group_tiers'];

$customer_pricing_export_rows = array();
foreach ( preg_split( '/\\r\\n|\\r|\\n/', trim( $customer_pricing_export_stdout ) ) as $export_line ) {
	if ( '' !== trim( $export_line ) ) {
		$export_row = str_getcsv( $export_line );
		if ( isset( $export_row[0] ) ) {
			$export_row[0] = preg_replace( '/^\\xEF\\xBB\\xBF/', '', $export_row[0] );
		}
		$customer_pricing_export_rows[] = $export_row;
	}
}
$customer_pricing_export_header = array();
$customer_pricing_export_product_row = array();
foreach ( $customer_pricing_export_rows as $export_row ) {
	if ( isset( $export_row[0] ) && 0 === strpos( $export_row[0], 'Product or Variation ID' ) ) {
		$customer_pricing_export_header = $export_row;
	}
	if ( isset( $export_row[0] ) && 0 === strpos( $export_row[0], (string) $customer_pricing_import_product_id . ':' ) ) {
		$customer_pricing_export_product_row = $export_row;
	}
}
$customer_pricing_export_group_columns = array( 'regular' => -1, 'sale' => -1, 'tiers' => -1 );
foreach ( $customer_pricing_export_header as $column_index => $column_name ) {
	if ( 0 === strpos( $column_name, (string) $customer_pricing_import_group_id . ': ' ) ) {
		if ( preg_match( '/Regular Price$/', $column_name ) ) {
			$customer_pricing_export_group_columns['regular'] = $column_index;
		} elseif ( preg_match( '/Sale Price$/', $column_name ) ) {
			$customer_pricing_export_group_columns['sale'] = $column_index;
		} elseif ( preg_match( '/Tiered Price$/', $column_name ) ) {
			$customer_pricing_export_group_columns['tiers'] = $column_index;
		}
	}
}
$customer_pricing_export_matches_import = 0 === $customer_pricing_export_exit_code
	&& '' === $customer_pricing_export_error
	&& ! empty( $customer_pricing_export_header )
	&& ! empty( $customer_pricing_export_product_row )
	&& '77.00' === ( $customer_pricing_export_product_row[1] ?? '' )
	&& '66.00' === ( $customer_pricing_export_product_row[2] ?? '' )
	&& '1:55.00;5:50.00;' === ( $customer_pricing_export_product_row[3] ?? '' )
	&& '60.00' === ( $customer_pricing_export_product_row[ $customer_pricing_export_group_columns['regular'] ] ?? '' )
	&& '55.00' === ( $customer_pricing_export_product_row[ $customer_pricing_export_group_columns['sale'] ] ?? '' )
	&& '1:50.00;5:45.00;' === ( $customer_pricing_export_product_row[ $customer_pricing_export_group_columns['tiers'] ] ?? '' );
if ( ! $customer_pricing_import_success || ! $customer_pricing_import_product_prices_match || ! $customer_pricing_import_b2c_tiers_match || ! $customer_pricing_import_group_prices_match || ! $customer_pricing_export_matches_import ) {
	echo 'Customer Pricing CSV import diagnostic: ' . wp_json_encode(
		array(
			'exception' => $customer_pricing_import_exception,
			'output' => $customer_pricing_import_output,
			'redirect' => $customer_pricing_import_redirect,
			'imported_values' => $customer_pricing_imported_values,
		)
	) . "\n";
}
codematrix_runtime_assert( $customer_pricing_import_success, 'Customer Pricing admin CSV import validates nonce/capability, reports success and redirects' );
codematrix_runtime_assert( $customer_pricing_import_product_prices_match, 'Customer Pricing admin CSV import updates product Regular and Sale Price' );
codematrix_runtime_assert( $customer_pricing_import_b2c_tiers_match, 'Customer Pricing admin CSV import updates B2C tier prices' );
codematrix_runtime_assert( $customer_pricing_import_group_prices_match, 'Customer Pricing admin CSV import updates group Regular, Sale and tier prices' );
codematrix_runtime_assert( $customer_pricing_export_matches_import, 'B2B price-list CSV export reproduces imported product and group price data' );




/*
 * Exercise the CRM and product-modal AJAX save handler with a disposable
 * product/customer pair. The same handler serves both admin entry points.
 */
if ( ! class_exists( 'B2BKing_Customer_Pricing_Module' ) ) {
	require_once B2BKING_DIR . 'modules/customer-pricing/class-customer-pricing.php';
}
$customer_pricing_save_module = ( new ReflectionClass( 'B2BKing_Customer_Pricing_Module' ) )->newInstanceWithoutConstructor();
$customer_pricing_save_user = get_userdata( $dynamic_user_id );
$customer_pricing_save_meta_keys = array(
	'b2bking_regular_price_user_' . $dynamic_user_id,
	'b2bking_sale_price_user_' . $dynamic_user_id,
	'b2bking_product_pricetiers_user_' . $dynamic_user_id,
);
if ( $customer_pricing_save_user ) {
	$customer_pricing_save_meta_keys[] = 'b2bking_regular_price_user_' . $customer_pricing_save_user->user_login;
	$customer_pricing_save_meta_keys[] = 'b2bking_sale_price_user_' . $customer_pricing_save_user->user_login;
	$customer_pricing_save_meta_keys[] = 'b2bking_product_pricetiers_user_' . $customer_pricing_save_user->user_login;
}
$customer_pricing_save_meta_keys = array_values( array_unique( $customer_pricing_save_meta_keys ) );
$customer_pricing_save_original_meta = array();
foreach ( $customer_pricing_save_meta_keys as $meta_key ) {
	$customer_pricing_save_original_meta[ $meta_key ] = array(
		'exists' => metadata_exists( 'post', $dynamic_product_id, $meta_key ),
		'value' => get_post_meta( $dynamic_product_id, $meta_key, true ),
	);
}
$customer_pricing_save_previous_user = get_current_user_id();
wp_set_current_user( $customer_pricing_import_admin_id );
$customer_pricing_run_save_action = static function ( $action, $payload ) use ( $customer_pricing_save_module ) {
	$previous_post = $_POST;
	$_POST = $payload;
	$body = '';
	$termination = '';
	$die_handler = static function () {
		throw new RuntimeException( 'codematrix_customer_pricing_json_response' );
	};
	$die_handler_filter = static function () use ( $die_handler ) {
		return $die_handler;
	};
	add_filter( 'wp_doing_ajax', '__return_true' );
	add_filter( 'wp_die_ajax_handler', $die_handler_filter );
	add_action( $action, array( $customer_pricing_save_module, 'save_price' ) );
	ob_start();
	try {
		do_action( $action );
	} catch ( Throwable $exception ) {
		$termination = $exception->getMessage();
	} finally {
		$body = ob_get_clean();
		remove_action( $action, array( $customer_pricing_save_module, 'save_price' ) );
		remove_filter( 'wp_die_ajax_handler', $die_handler_filter );
		remove_filter( 'wp_doing_ajax', '__return_true' );
		$_POST = $previous_post;
	}
	return array(
		'response' => json_decode( $body, true ),
		'termination' => $termination,
		'body' => $body,
	);
};
$customer_pricing_save_nonce = wp_create_nonce( 'b2bking_security_nonce' );
$customer_pricing_save_valid_payload = array(
	'security' => $customer_pricing_save_nonce,
	'product_id' => $dynamic_product_id,
	'user_id' => $dynamic_user_id,
	'regular' => '77.50',
	'sale' => '66.25',
	'tiers_present' => '1',
	'tiers' => array(
		array( 'quantity' => '2', 'price' => '70.00' ),
		array( 'quantity' => '5', 'price' => '65.00' ),
	),
);
$customer_pricing_save_valid_result = $customer_pricing_run_save_action( 'wp_ajax_b2bking_crm_pricing_save', $customer_pricing_save_valid_payload );
$customer_pricing_save_valid_prices = b2bking()->get_user_product_prices( $dynamic_product_id, $dynamic_user_id );
$customer_pricing_save_valid_tiers = b2bking()->get_user_product_tiers( $dynamic_product_id, $dynamic_user_id );
$customer_pricing_save_valid = isset( $customer_pricing_save_valid_result['response']['success'] )
	&& true === $customer_pricing_save_valid_result['response']['success']
	&& 'codematrix_customer_pricing_json_response' === $customer_pricing_save_valid_result['termination']
	&& '77.50' === (string) $customer_pricing_save_valid_prices['regular']
	&& '66.25' === (string) $customer_pricing_save_valid_prices['sale']
	&& '2:70.00;5:65.00;' === (string) $customer_pricing_save_valid_tiers;

$customer_pricing_save_invalid_payload = $customer_pricing_save_valid_payload;
$customer_pricing_save_invalid_payload['regular'] = '999.00';
$customer_pricing_save_invalid_payload['sale'] = '888.00';
$customer_pricing_save_invalid_payload['tiers'] = array(
	array( 'quantity' => '2', 'price' => '60.00' ),
	array( 'quantity' => '2', 'price' => '55.00' ),
);
$customer_pricing_save_invalid_result = $customer_pricing_run_save_action( 'wp_ajax_b2bking_crm_pricing_save', $customer_pricing_save_invalid_payload );
$customer_pricing_save_after_invalid_prices = b2bking()->get_user_product_prices( $dynamic_product_id, $dynamic_user_id );
$customer_pricing_save_after_invalid_tiers = b2bking()->get_user_product_tiers( $dynamic_product_id, $dynamic_user_id );
$customer_pricing_save_invalid_rejected = isset( $customer_pricing_save_invalid_result['response']['success'] )
	&& false === $customer_pricing_save_invalid_result['response']['success']
	&& '77.50' === (string) $customer_pricing_save_after_invalid_prices['regular']
	&& '66.25' === (string) $customer_pricing_save_after_invalid_prices['sale']
	&& '2:70.00;5:65.00;' === (string) $customer_pricing_save_after_invalid_tiers;

$customer_pricing_save_delete_payload = array(
	'security' => $customer_pricing_save_nonce,
	'product_id' => $dynamic_product_id,
	'user_id' => $dynamic_user_id,
	'regular' => '',
	'sale' => '',
	'tiers_present' => '1',
	'tiers' => array(),
);
$customer_pricing_save_delete_result = $customer_pricing_run_save_action( 'wp_ajax_b2bking_product_customer_price_save', $customer_pricing_save_delete_payload );
$customer_pricing_save_deleted_prices = b2bking()->get_user_product_prices( $dynamic_product_id, $dynamic_user_id );
$customer_pricing_save_deleted_tiers = b2bking()->get_user_product_tiers( $dynamic_product_id, $dynamic_user_id );
$customer_pricing_save_deleted = isset( $customer_pricing_save_delete_result['response']['success'] )
	&& true === $customer_pricing_save_delete_result['response']['success']
	&& '' === (string) $customer_pricing_save_deleted_prices['regular']
	&& '' === (string) $customer_pricing_save_deleted_prices['sale']
	&& '' === (string) $customer_pricing_save_deleted_tiers
	&& ! metadata_exists( 'post', $dynamic_product_id, 'b2bking_regular_price_user_' . $dynamic_user_id )
	&& ! metadata_exists( 'post', $dynamic_product_id, 'b2bking_sale_price_user_' . $dynamic_user_id )
	&& ! metadata_exists( 'post', $dynamic_product_id, 'b2bking_product_pricetiers_user_' . $dynamic_user_id );

$customer_pricing_save_invalid_nonce_payload = $customer_pricing_save_valid_payload;
$customer_pricing_save_invalid_nonce_payload['security'] = 'invalid-nonce';
$customer_pricing_save_invalid_nonce_result = $customer_pricing_run_save_action( 'wp_ajax_b2bking_crm_pricing_save', $customer_pricing_save_invalid_nonce_payload );
$customer_pricing_save_invalid_nonce_rejected = isset( $customer_pricing_save_invalid_nonce_result['response']['success'] )
	&& false === $customer_pricing_save_invalid_nonce_result['response']['success']
	&& '' === (string) b2bking()->get_user_product_prices( $dynamic_product_id, $dynamic_user_id )['regular']
	&& '' === (string) b2bking()->get_user_product_tiers( $dynamic_product_id, $dynamic_user_id );


$customer_pricing_save_admin_user = get_current_user_id();
wp_set_current_user( $dynamic_user_id );
$customer_pricing_save_customer_nonce = wp_create_nonce( 'b2bking_security_nonce' );
$customer_pricing_save_capability_payload = $customer_pricing_save_valid_payload;
$customer_pricing_save_capability_payload['security'] = $customer_pricing_save_customer_nonce;
$customer_pricing_save_capability_result = $customer_pricing_run_save_action( 'wp_ajax_b2bking_crm_pricing_save', $customer_pricing_save_capability_payload );
$customer_pricing_save_capability_rejected = ! current_user_can( 'manage_woocommerce' )
	&& isset( $customer_pricing_save_capability_result['response']['success'] )
	&& false === $customer_pricing_save_capability_result['response']['success']
	&& '' === (string) b2bking()->get_user_product_prices( $dynamic_product_id, $dynamic_user_id )['regular']
	&& '' === (string) b2bking()->get_user_product_tiers( $dynamic_product_id, $dynamic_user_id );
wp_set_current_user( $customer_pricing_save_admin_user );

foreach ( $customer_pricing_save_original_meta as $meta_key => $original ) {
	if ( $original['exists'] ) {
		update_post_meta( $dynamic_product_id, $meta_key, $original['value'] );
	} else {
		delete_post_meta( $dynamic_product_id, $meta_key );
	}
}
clean_post_cache( $dynamic_product_id );
if ( function_exists( 'wc_delete_product_transients' ) ) {
	wc_delete_product_transients( $dynamic_product_id );
}
b2bking()->clear_caches_transients();
wp_set_current_user( $customer_pricing_save_previous_user );

codematrix_runtime_assert(
	$customer_pricing_save_valid,
	'Customer Pricing CRM AJAX save persists regular, sale and normalized individual tiers'
);
codematrix_runtime_assert(
	$customer_pricing_save_invalid_rejected,
	'Customer Pricing rejects duplicate tier quantities without partially changing existing prices or tiers'
);
codematrix_runtime_assert(
	$customer_pricing_save_deleted,
	'Customer Pricing product-modal AJAX save clears individual regular, sale and tier prices'
);
codematrix_runtime_assert(
	$customer_pricing_save_invalid_nonce_rejected,
	'Customer Pricing rejects an invalid AJAX nonce without writing customer prices or tiers'
);
codematrix_runtime_assert(
	$customer_pricing_save_capability_rejected,
	'Customer Pricing rejects a valid-nonce AJAX save from a customer without manage_woocommerce capability'
);

$make_customer_pricing_variation_cart = static function ( $line_suffix ) use ( $customer_pricing_variations ) {
	$cart = new WC_Cart();
	$cart->cart_contents = array(
		'ci-customer-tier-' . $line_suffix . '-a-one' => array(
			'key'          => 'ci-customer-tier-' . $line_suffix . '-a-one',
			'product_id'   => $GLOBALS['customer_pricing_parent_id'],
			'variation_id' => $customer_pricing_variations['a'],
			'quantity'     => 2,
			'data'         => wc_get_product( $customer_pricing_variations['a'] ),
			'variation'    => array(),
		),
		'ci-customer-tier-' . $line_suffix . '-a-two' => array(
			'key'          => 'ci-customer-tier-' . $line_suffix . '-a-two',
			'product_id'   => $GLOBALS['customer_pricing_parent_id'],
			'variation_id' => $customer_pricing_variations['a'],
			'quantity'     => 3,
			'data'         => wc_get_product( $customer_pricing_variations['a'] ),
			'variation'    => array(),
		),
		'ci-customer-tier-' . $line_suffix . '-b' => array(
			'key'          => 'ci-customer-tier-' . $line_suffix . '-b',
			'product_id'   => $GLOBALS['customer_pricing_parent_id'],
			'variation_id' => $customer_pricing_variations['b'],
			'quantity'     => 2,
			'data'         => wc_get_product( $customer_pricing_variations['b'] ),
			'variation'    => array(),
		),
	);
	return $cart;
};

$GLOBALS['customer_pricing_parent_id'] = $customer_pricing_parent_id;
$customer_pricing_no_sum_cart = $make_customer_pricing_variation_cart( 'no-sum' );
WC()->cart = $customer_pricing_no_sum_cart;
update_post_meta( $customer_pricing_parent_id, 'b2bking_tiered_sum_up_variations', 'no' );
$GLOBALS['b2bking_data'] = array();
$customer_pricing_public->codematrix_b2b_individual_pricing_discount_display_dynamic_price_in_cart( $customer_pricing_no_sum_cart );
codematrix_runtime_assert(
	42.5 === (float) $customer_pricing_no_sum_cart->cart_contents[ 'ci-customer-tier-no-sum-a-one' ]['data']->get_price()
	&& 42.5 === (float) $customer_pricing_no_sum_cart->cart_contents[ 'ci-customer-tier-no-sum-a-two' ]['data']->get_price()
	&& 30.0 === (float) $customer_pricing_no_sum_cart->cart_contents[ 'ci-customer-tier-no-sum-b' ]['data']->get_price(),
	'Customer Pricing aggregates duplicate lines of the same variation to its individual tier without counting a sibling variation when sum-up is disabled'
);

$customer_pricing_sum_cart = $make_customer_pricing_variation_cart( 'sum' );
WC()->cart = $customer_pricing_sum_cart;
update_post_meta( $customer_pricing_parent_id, 'b2bking_tiered_sum_up_variations', 'yes' );
$GLOBALS['b2bking_data'] = array();
$customer_pricing_public->codematrix_b2b_individual_pricing_discount_display_dynamic_price_in_cart( $customer_pricing_sum_cart );
$customer_pricing_aggregated_tier_price = $customer_pricing_public->codematrix_b2b_tiered_pricing_fixed_price(
	'100.00',
	wc_get_product( $customer_pricing_variations['a'] )
);
$customer_pricing_sum_a_one = (float) $customer_pricing_sum_cart->cart_contents[ 'ci-customer-tier-sum-a-one' ]['data']->get_price();
$customer_pricing_sum_a_two = (float) $customer_pricing_sum_cart->cart_contents[ 'ci-customer-tier-sum-a-two' ]['data']->get_price();
$customer_pricing_sum_b = (float) $customer_pricing_sum_cart->cart_contents[ 'ci-customer-tier-sum-b' ]['data']->get_price();
codematrix_runtime_assert(
	42.5 === $customer_pricing_sum_a_one && 42.5 === $customer_pricing_sum_a_two && 42.5 === $customer_pricing_sum_b,
	'Customer Pricing applies the combined variable-product tier to every duplicate and sibling variation line when sum-up is enabled (actual: ' . $customer_pricing_sum_a_one . ', ' . $customer_pricing_sum_a_two . ', ' . $customer_pricing_sum_b . ')'
);
codematrix_runtime_assert(
	42.5 === (float) $customer_pricing_aggregated_tier_price,
	'Customer Pricing applies the individual variation tier at combined quantity 5 (actual: ' . $customer_pricing_aggregated_tier_price . ')'
);

/*
 * The frontend tier table receives cart quantities through the localized
 * public script settings. Verify that its variation map follows the same
 * Sum Up Variations rules as the cart pricing calculation.
 */
update_post_meta( $customer_pricing_parent_id, 'b2bking_tiered_sum_up_variations', 'no' );
$customer_pricing_frontend_data = array();
$customer_pricing_capture_frontend_data = static function ( $data ) use ( &$customer_pricing_frontend_data ) {
	$customer_pricing_frontend_data = $data;
	return $data;
};
add_filter( 'b2bking_frontend_data', $customer_pricing_capture_frontend_data, PHP_INT_MAX );
$customer_pricing_public->enqueue_public_resources();
remove_filter( 'b2bking_frontend_data', $customer_pricing_capture_frontend_data, PHP_INT_MAX );
$customer_pricing_hover_quantities = isset( $customer_pricing_frontend_data['cart_quantities'] ) ? $customer_pricing_frontend_data['cart_quantities'] : array();
codematrix_runtime_assert(
	5 === (int) $customer_pricing_hover_quantities[ $customer_pricing_variations['a'] ]
	&& 2 === (int) $customer_pricing_hover_quantities[ $customer_pricing_variations['b'] ],
	'Customer Pricing frontend tier data aggregates duplicate lines by variation and excludes sibling variations when sum-up is disabled'
);

$customer_pricing_display_cart_item = $customer_pricing_no_sum_cart->cart_contents['ci-customer-tier-no-sum-a-one'];
$customer_pricing_display_price = $customer_pricing_public->codematrix_b2b_individual_pricing_discount_display_dynamic_price_in_cart_item(
	'<span class="amount">$100.00</span>',
	$customer_pricing_display_cart_item,
	'ci-customer-tier-no-sum-a-one'
);
codematrix_runtime_assert(
	'<span class="amount">$100.00</span>' === $customer_pricing_display_price,
	'Customer Pricing leaves the cart item display price unchanged when an individual quantity tier owns the calculated price'
);

update_post_meta( $customer_pricing_parent_id, 'b2bking_tiered_sum_up_variations', 'yes' );
$customer_pricing_frontend_data = array();
add_filter( 'b2bking_frontend_data', $customer_pricing_capture_frontend_data, PHP_INT_MAX );
$customer_pricing_public->enqueue_public_resources();
remove_filter( 'b2bking_frontend_data', $customer_pricing_capture_frontend_data, PHP_INT_MAX );
$customer_pricing_hover_quantities = isset( $customer_pricing_frontend_data['cart_quantities'] ) ? $customer_pricing_frontend_data['cart_quantities'] : array();
codematrix_runtime_assert(
	7 === (int) $customer_pricing_hover_quantities[ $customer_pricing_variations['a'] ]
	&& 7 === (int) $customer_pricing_hover_quantities[ $customer_pricing_variations['b'] ],
	'Customer Pricing frontend tier data exposes the combined parent quantity for every sibling variation when sum-up is enabled'
);

/*
 * Repricing must detect a changed variation identity even when the cart line
 * key and quantity remain unchanged.
 */
$customer_pricing_identity_tiers_saved = B2bking_Globalhelper::set_user_product_tiers(
	$customer_pricing_variations['b'],
	$dynamic_user_id,
	array( array( 'quantity' => '5', 'price' => '41.25' ) )
);
codematrix_runtime_assert( $customer_pricing_identity_tiers_saved, 'Customer Pricing alternate variation tier is saved for cart identity regression' );
update_post_meta( $customer_pricing_parent_id, 'b2bking_tiered_sum_up_variations', 'no' );
$customer_pricing_identity_key = 'ci-customer-tier-identity';
$customer_pricing_identity_cart = new WC_Cart();
$customer_pricing_identity_cart->cart_contents = array(
	$customer_pricing_identity_key => array(
		'key'          => $customer_pricing_identity_key,
		'product_id'   => $customer_pricing_parent_id,
		'variation_id' => $customer_pricing_variations['a'],
		'quantity'     => 5,
		'data'         => wc_get_product( $customer_pricing_variations['a'] ),
		'variation'    => array(),
	),
);
WC()->cart = $customer_pricing_identity_cart;
$GLOBALS['b2bking_data'] = array();
$customer_pricing_public->codematrix_b2b_individual_pricing_discount_display_dynamic_price_in_cart( $customer_pricing_identity_cart );
$customer_pricing_identity_first_price = (float) $customer_pricing_identity_cart->cart_contents[ $customer_pricing_identity_key ]['data']->get_price();
codematrix_runtime_assert( 42.5 === $customer_pricing_identity_first_price, 'Customer Pricing applies variation A tier before cart-line identity changes' );

$customer_pricing_identity_cart->cart_contents[ $customer_pricing_identity_key ]['variation_id'] = $customer_pricing_variations['b'];
$customer_pricing_identity_cart->cart_contents[ $customer_pricing_identity_key ]['data'] = wc_get_product( $customer_pricing_variations['b'] );
$customer_pricing_identity_cart->cart_contents[ $customer_pricing_identity_key ]['data']->set_price( '100.00' );
$GLOBALS['b2bking_data'] = array();
$customer_pricing_public->codematrix_b2b_individual_pricing_discount_display_dynamic_price_in_cart( $customer_pricing_identity_cart );
$customer_pricing_identity_second_price = (float) $customer_pricing_identity_cart->cart_contents[ $customer_pricing_identity_key ]['data']->get_price();
codematrix_runtime_assert(
	$customer_pricing_identity_key === array_key_first( $customer_pricing_identity_cart->cart_contents )
	&& 5 === (int) $customer_pricing_identity_cart->cart_contents[ $customer_pricing_identity_key ]['quantity']
	&& 41.25 === $customer_pricing_identity_second_price,
	'Customer Pricing recalculates a cart line when its variation changes without changing the line key or quantity (actual: ' . $customer_pricing_identity_second_price . ')'
);
/*
 * Removing one variation and adding another at the same total quantity must
 * invalidate the previous cart pricing state.
 */
$customer_pricing_replacement_key_a = 'ci-customer-tier-replace-a';
$customer_pricing_replacement_key_b = 'ci-customer-tier-replace-b';
$customer_pricing_replacement_cart = new WC_Cart();
$customer_pricing_replacement_cart->cart_contents = array(
	$customer_pricing_replacement_key_a => array(
		'key'          => $customer_pricing_replacement_key_a,
		'product_id'   => $customer_pricing_parent_id,
		'variation_id' => $customer_pricing_variations['a'],
		'quantity'     => 5,
		'data'         => wc_get_product( $customer_pricing_variations['a'] ),
		'variation'    => array(),
	),
);
WC()->cart = $customer_pricing_replacement_cart;
$GLOBALS['b2bking_data'] = array();
$customer_pricing_public->codematrix_b2b_individual_pricing_discount_display_dynamic_price_in_cart( $customer_pricing_replacement_cart );
$customer_pricing_replacement_first_price = (float) $customer_pricing_replacement_cart->cart_contents[ $customer_pricing_replacement_key_a ]['data']->get_price();
codematrix_runtime_assert( 42.5 === $customer_pricing_replacement_first_price, 'Customer Pricing applies variation A tier before cart-line replacement' );

unset( $customer_pricing_replacement_cart->cart_contents[ $customer_pricing_replacement_key_a ] );
$customer_pricing_replacement_cart->cart_contents[ $customer_pricing_replacement_key_b ] = array(
	'key'          => $customer_pricing_replacement_key_b,
	'product_id'   => $customer_pricing_parent_id,
	'variation_id' => $customer_pricing_variations['b'],
	'quantity'     => 5,
	'data'         => wc_get_product( $customer_pricing_variations['b'] ),
	'variation'    => array(),
);
$customer_pricing_replacement_cart->cart_contents[ $customer_pricing_replacement_key_b ]['data']->set_price( '100.00' );
$GLOBALS['b2bking_data'] = array();
$customer_pricing_public->codematrix_b2b_individual_pricing_discount_display_dynamic_price_in_cart( $customer_pricing_replacement_cart );
$customer_pricing_replacement_second_price = (float) $customer_pricing_replacement_cart->cart_contents[ $customer_pricing_replacement_key_b ]['data']->get_price();
codematrix_runtime_assert(
	! isset( $customer_pricing_replacement_cart->cart_contents[ $customer_pricing_replacement_key_a ] )
	&& isset( $customer_pricing_replacement_cart->cart_contents[ $customer_pricing_replacement_key_b ] )
	&& 5 === (int) $customer_pricing_replacement_cart->cart_contents[ $customer_pricing_replacement_key_b ]['quantity']
	&& 41.25 === $customer_pricing_replacement_second_price,
	'Customer Pricing recalculates after removing variation A and adding variation B at the same total quantity (actual: ' . $customer_pricing_replacement_second_price . ')'
);
/*
 * Repeating the pricing callback for an unchanged cart must preserve the
 * current-request custom-price marker rather than recalculating the line.
 */
$customer_pricing_unchanged_key = 'ci-customer-tier-unchanged';
$customer_pricing_unchanged_cart = new WC_Cart();
$customer_pricing_unchanged_cart->cart_contents = array(
	$customer_pricing_unchanged_key => array(
		'key'          => $customer_pricing_unchanged_key,
		'product_id'   => $customer_pricing_parent_id,
		'variation_id' => $customer_pricing_variations['a'],
		'quantity'     => 5,
		'data'         => wc_get_product( $customer_pricing_variations['a'] ),
		'variation'    => array(),
	),
);
WC()->cart = $customer_pricing_unchanged_cart;
$GLOBALS['b2bking_data'] = array();
$customer_pricing_public->codematrix_b2b_individual_pricing_discount_display_dynamic_price_in_cart( $customer_pricing_unchanged_cart );
b2bking()->set_global_data( 'custom_set_price', 'ci-unchanged-cart-sentinel', $customer_pricing_variations['a'], $dynamic_user_id );
$customer_pricing_public->codematrix_b2b_individual_pricing_discount_display_dynamic_price_in_cart( $customer_pricing_unchanged_cart );
$customer_pricing_unchanged_marker = b2bking()->get_global_data( 'custom_set_price', $customer_pricing_variations['a'], $dynamic_user_id );
codematrix_runtime_assert(
	'ci-unchanged-cart-sentinel' === $customer_pricing_unchanged_marker,
	'Customer Pricing skips duplicate recalculation when cart line identities and quantities are unchanged'
);




/*
 * Active price under range must use the individual customer's tier table and
 * must not show group tiers when an individual fixed price has no tiers.
 */
$customer_pricing_previous_post = isset( $GLOBALS['post'] ) ? $GLOBALS['post'] : null;
$customer_pricing_previous_wp_query = isset( $GLOBALS['wp_query'] ) ? $GLOBALS['wp_query'] : null;
$customer_pricing_tier_price_filter = array( $customer_pricing_public, 'codematrix_b2b_tiered_pricing_fixed_price' );
add_filter( 'woocommerce_product_get_price', $customer_pricing_tier_price_filter, 1001, 2 );
add_filter( 'woocommerce_product_variation_get_price', $customer_pricing_tier_price_filter, 1001, 2 );
add_filter( 'disable_multirun_check_tables', '__return_true' );
remove_filter( 'woocommerce_product_get_price', $dynamic_price_filter, 9999 );

update_post_meta( $dynamic_product_id, 'b2bking_show_pricing_table', 'yes' );
update_post_meta( $dynamic_product_id, 'b2bking_product_pricetiers_group_' . $dynamic_group_id, '5:35;' );
B2bking_Globalhelper::set_user_product_prices( $dynamic_product_id, $dynamic_user_id, '50.00', '' );
B2bking_Globalhelper::set_user_product_tiers(
	$dynamic_product_id,
	$dynamic_user_id,
	array( array( 'quantity' => '5', 'price' => '42.50' ) )
);
$customer_pricing_active_simple_cart = new WC_Cart();
$customer_pricing_active_simple_product = clone wc_get_product( $dynamic_product_id );
$customer_pricing_active_simple_product->set_price( '100.00' );
$customer_pricing_active_simple_cart->cart_contents = array(
	'ci-customer-active-range-simple' => array(
		'key'          => 'ci-customer-active-range-simple',
		'product_id'   => $dynamic_product_id,
		'variation_id' => 0,
		'quantity'     => 5,
		'data'         => $customer_pricing_active_simple_product,
	),
);
WC()->cart = $customer_pricing_active_simple_cart;
$GLOBALS['post'] = get_post( $dynamic_product_id );
$GLOBALS['wp_query'] = new WP_Query( array( 'post_type' => 'product', 'p' => $dynamic_product_id ) );
$GLOBALS['b2bking_data'] = array();
ob_start();
$customer_pricing_public->codematrix_b2b_active_price_under_range();
$customer_pricing_simple_active_html = ob_get_clean();
codematrix_runtime_assert(
	false !== strpos( $customer_pricing_simple_active_html, 'b2bking_tiered_active_price' )
	&& false !== strpos( $customer_pricing_simple_active_html, wc_price( 42.5 ) )
	&& false === strpos( $customer_pricing_simple_active_html, wc_price( 35 ) ),
	'Customer Pricing simple-product active price under range uses the individual tier price instead of the group tier price'
);

B2bking_Globalhelper::set_user_product_tiers( $dynamic_product_id, $dynamic_user_id, array() );
B2bking_Globalhelper::set_user_product_prices( $dynamic_product_id, $dynamic_user_id, '55.00', '' );
$GLOBALS['b2bking_data'] = array();
ob_start();
$customer_pricing_public->codematrix_b2b_active_price_under_range();
$customer_pricing_simple_fixed_html = ob_get_clean();
codematrix_runtime_assert(
	false === strpos( $customer_pricing_simple_fixed_html, 'b2bking_tiered_active_price' ),
	'Customer Pricing simple-product active price under range hides group tiers when only an individual fixed price exists'
);

B2bking_Globalhelper::set_user_product_prices( $dynamic_product_id, $dynamic_user_id, '', '' );
delete_post_meta( $dynamic_product_id, 'b2bking_sale_product_price_group_' . $dynamic_group_id );
$GLOBALS['b2bking_data'] = array();
ob_start();
$customer_pricing_public->codematrix_b2b_active_price_under_range();
$customer_pricing_simple_fallback_html = ob_get_clean();
codematrix_runtime_assert(
	false !== strpos( $customer_pricing_simple_fallback_html, 'b2bking_tiered_active_price' )
	&& false !== strpos( $customer_pricing_simple_fallback_html, wc_price( 35 ) ),
	'Customer Pricing simple-product active price under range retains the group-tier fallback when individual pricing is absent'
);

$customer_pricing_active_variation_id = $customer_pricing_variations['a'];
update_post_meta( $customer_pricing_parent_id, 'b2bking_show_pricing_table', 'yes' );
update_post_meta( $customer_pricing_parent_id, 'b2bking_tiered_sum_up_variations', 'no' );
update_post_meta( $customer_pricing_active_variation_id, 'b2bking_regular_product_price_group_' . $dynamic_group_id, '40.00' );
update_post_meta( $customer_pricing_active_variation_id, 'b2bking_product_pricetiers_group_' . $dynamic_group_id, '5:35;' );
B2bking_Globalhelper::set_user_product_prices( $customer_pricing_active_variation_id, $dynamic_user_id, '50.00', '' );
B2bking_Globalhelper::set_user_product_tiers(
	$customer_pricing_active_variation_id,
	$dynamic_user_id,
	array( array( 'quantity' => '5', 'price' => '42.50' ) )
);
$customer_pricing_active_variation_cart = new WC_Cart();
$customer_pricing_active_variation_product = clone wc_get_product( $customer_pricing_active_variation_id );
$customer_pricing_active_variation_product->set_price( '100.00' );
$customer_pricing_active_variation_cart->cart_contents = array(
	'ci-customer-active-range-variation' => array(
		'key'          => 'ci-customer-active-range-variation',
		'product_id'   => $customer_pricing_parent_id,
		'variation_id' => $customer_pricing_active_variation_id,
		'quantity'     => 5,
		'data'         => $customer_pricing_active_variation_product,
		'variation'    => array(),
	),
);
WC()->cart = $customer_pricing_active_variation_cart;
$GLOBALS['post'] = get_post( $customer_pricing_parent_id );
$GLOBALS['wp_query'] = new WP_Query( array( 'post_type' => 'product', 'p' => $customer_pricing_parent_id ) );
$GLOBALS['b2bking_data'] = array();
$customer_pricing_variation_data = array( 'availability_html' => '<p class="stock in-stock">In stock</p>' );
$customer_pricing_variation_result = $customer_pricing_public->codematrix_b2b_active_price_under_range_variation(
	$customer_pricing_variation_data,
	wc_get_product( $customer_pricing_parent_id ),
	wc_get_product( $customer_pricing_active_variation_id )
);
codematrix_runtime_assert(
	isset( $customer_pricing_variation_result['availability_html'] )
	&& false !== strpos( $customer_pricing_variation_result['availability_html'], 'b2bking_tiered_active_price' )
	&& false !== strpos( $customer_pricing_variation_result['availability_html'], wc_price( 42.5 ) )
	&& false !== strpos( $customer_pricing_variation_result['availability_html'], 'In stock' ),
	'Customer Pricing variation active price under range uses the individual tier and preserves availability HTML'
);

B2bking_Globalhelper::set_user_product_tiers( $customer_pricing_active_variation_id, $dynamic_user_id, array() );
B2bking_Globalhelper::set_user_product_prices( $customer_pricing_active_variation_id, $dynamic_user_id, '55.00', '' );
$GLOBALS['b2bking_data'] = array();
$customer_pricing_variation_fixed_result = $customer_pricing_public->codematrix_b2b_active_price_under_range_variation(
	array( 'availability_html' => '<p class="stock in-stock">In stock</p>' ),
	wc_get_product( $customer_pricing_parent_id ),
	wc_get_product( $customer_pricing_active_variation_id )
);
codematrix_runtime_assert(
	isset( $customer_pricing_variation_fixed_result['availability_html'] )
	&& false === strpos( $customer_pricing_variation_fixed_result['availability_html'], 'b2bking_tiered_active_price' )
	&& false !== strpos( $customer_pricing_variation_fixed_result['availability_html'], 'In stock' ),
	'Customer Pricing variation active price under range hides group tiers for an individual fixed price and preserves availability HTML'
);

/*
 * Variation tier prices must use the variation's tax class, not the parent
 * variable product's tax class, both in the visible table and active-price
 * fallback path.
 */
$customer_pricing_tax_parent = wc_get_product( $customer_pricing_parent_id );
$customer_pricing_tax_variation = wc_get_product( $customer_pricing_active_variation_id );
$customer_pricing_previous_parent_tax_class = $customer_pricing_tax_parent->get_tax_class();
$customer_pricing_previous_variation_tax_class = $customer_pricing_tax_variation->get_tax_class();
$customer_pricing_tax_parent->set_tax_class( '' );
$customer_pricing_tax_parent->save();
$customer_pricing_tax_variation->set_tax_class( 'reduced-rate' );
$customer_pricing_tax_variation->save();
B2bking_Globalhelper::set_user_product_prices( $customer_pricing_active_variation_id, $dynamic_user_id, '', '' );
B2bking_Globalhelper::set_user_product_tiers( $customer_pricing_active_variation_id, $dynamic_user_id, array() );
update_post_meta( $customer_pricing_parent_id, 'b2bking_show_pricing_table', 'yes' );
update_post_meta( $customer_pricing_active_variation_id, 'b2bking_product_pricetiers_group_' . $dynamic_group_id, '1:35.00;5:30.00;' );
$customer_pricing_tax_context_ids = array();
$customer_pricing_capture_tax_context = static function ( $price, $quantity, $tax_product ) use ( &$customer_pricing_tax_context_ids ) {
	if ( is_object( $tax_product ) && method_exists( $tax_product, 'get_id' ) ) {
		$customer_pricing_tax_context_ids[] = absint( $tax_product->get_id() );
	}
	return $price;
};
$customer_pricing_quantity_args_filter = static function ( $args, $quantity_product ) use ( $customer_pricing_active_variation_id ) {
	if ( is_object( $quantity_product ) && $customer_pricing_active_variation_id === $quantity_product->get_id() ) {
		$args['min_value'] = 1;
		$args['step'] = '0.5';
	}
	return $args;
};
add_filter( 'woocommerce_quantity_input_args', $customer_pricing_quantity_args_filter, PHP_INT_MAX, 2 );
add_filter( 'woocommerce_get_price_excluding_tax', $customer_pricing_capture_tax_context, PHP_INT_MAX, 3 );
add_filter( 'woocommerce_get_price_including_tax', $customer_pricing_capture_tax_context, PHP_INT_MAX, 3 );
$customer_pricing_variation_table_result = $customer_pricing_public->codematrix_b2b_show_tiered_pricing_table_variation(
	array(
		'display_price'     => 100,
		'availability_html' => '<p class="stock in-stock">In stock</p>',
	),
	wc_get_product( $customer_pricing_parent_id ),
	wc_get_product( $customer_pricing_active_variation_id )
);
codematrix_runtime_assert(
	isset( $customer_pricing_variation_table_result['availability_html'] )
	&& false !== strpos( $customer_pricing_variation_table_result['availability_html'], 'b2bking_tiered_price_table' )
	&& false !== strpos( $customer_pricing_variation_table_result['availability_html'], 'data-range="1 - 4.5"' )
	&& in_array( $customer_pricing_active_variation_id, $customer_pricing_tax_context_ids, true )
	&& ! in_array( $customer_pricing_parent_id, $customer_pricing_tax_context_ids, true ),
	'Customer Pricing variation tier table converts tier prices with the variation tax class rather than the parent product tax class'
);
remove_filter( 'woocommerce_quantity_input_args', $customer_pricing_quantity_args_filter, PHP_INT_MAX );
remove_filter( 'woocommerce_get_price_excluding_tax', $customer_pricing_capture_tax_context, PHP_INT_MAX );
remove_filter( 'woocommerce_get_price_including_tax', $customer_pricing_capture_tax_context, PHP_INT_MAX );
delete_post_meta( $customer_pricing_active_variation_id, 'b2bking_product_pricetiers_group_' . $dynamic_group_id );

update_post_meta( $customer_pricing_active_variation_id, 'b2bking_product_pricetiers_group_b2c', '1:35.00;5:30.00;' );
$customer_pricing_tax_context_ids = array();
add_filter( 'woocommerce_get_price_excluding_tax', $customer_pricing_capture_tax_context, PHP_INT_MAX, 3 );
add_filter( 'woocommerce_get_price_including_tax', $customer_pricing_capture_tax_context, PHP_INT_MAX, 3 );
$GLOBALS['b2bking_data'] = array();
$customer_pricing_variation_fallback_result = $customer_pricing_public->codematrix_b2b_active_price_under_range_variation(
	array( 'availability_html' => '<p class="stock in-stock">In stock</p>' ),
	wc_get_product( $customer_pricing_parent_id ),
	wc_get_product( $customer_pricing_active_variation_id )
);
codematrix_runtime_assert(
	isset( $customer_pricing_variation_fallback_result['availability_html'] )
	&& false !== strpos( $customer_pricing_variation_fallback_result['availability_html'], 'b2bking_tiered_active_price' )
	&& in_array( $customer_pricing_active_variation_id, $customer_pricing_tax_context_ids, true )
	&& ! in_array( $customer_pricing_parent_id, $customer_pricing_tax_context_ids, true ),
	'Customer Pricing variation active-price fallback compares group and B2C tiers using the variation tax class'
);
remove_filter( 'woocommerce_get_price_excluding_tax', $customer_pricing_capture_tax_context, PHP_INT_MAX );
remove_filter( 'woocommerce_get_price_including_tax', $customer_pricing_capture_tax_context, PHP_INT_MAX );
delete_post_meta( $customer_pricing_active_variation_id, 'b2bking_product_pricetiers_group_b2c' );
delete_post_meta( $customer_pricing_active_variation_id, 'b2bking_regular_product_price_group_' . $dynamic_group_id );
$customer_pricing_tax_parent = wc_get_product( $customer_pricing_parent_id );
$customer_pricing_tax_parent->set_tax_class( $customer_pricing_previous_parent_tax_class );
$customer_pricing_tax_parent->save();
$customer_pricing_tax_variation = wc_get_product( $customer_pricing_active_variation_id );
$customer_pricing_tax_variation->set_tax_class( $customer_pricing_previous_variation_tax_class );
$customer_pricing_tax_variation->save();

remove_filter( 'woocommerce_product_get_price', $customer_pricing_tier_price_filter, 1001 );
remove_filter( 'woocommerce_product_variation_get_price', $customer_pricing_tier_price_filter, 1001 );
remove_filter( 'disable_multirun_check_tables', '__return_true' );
add_filter( 'woocommerce_product_get_price', $dynamic_price_filter, 9999, 2 );
delete_post_meta( $dynamic_product_id, 'b2bking_show_pricing_table' );
delete_post_meta( $dynamic_product_id, 'b2bking_product_pricetiers_group_' . $dynamic_group_id );

/*
 * The cart-item quantity filter receives the same variation/product identity
 * arguments when duplicate cart lines are aggregated as it does per line.
 */
$customer_pricing_quantity_filter_product = new WC_Product_Simple();
$customer_pricing_quantity_filter_product->set_name( 'CI Customer Pricing quantity filter arguments' );
$customer_pricing_quantity_filter_product->set_status( 'publish' );
$customer_pricing_quantity_filter_product->set_regular_price( '100.00' );
$customer_pricing_quantity_filter_product->set_price( '100.00' );
$customer_pricing_quantity_filter_product_id = $customer_pricing_quantity_filter_product->save();
B2bking_Globalhelper::set_user_product_tiers(
	$customer_pricing_quantity_filter_product_id,
	$dynamic_user_id,
	array( array( 'quantity' => '5', 'price' => '42.50' ) )
);
$customer_pricing_quantity_filter_cart = new WC_Cart();
$customer_pricing_quantity_filter_cart->cart_contents = array(
	'ci-customer-quantity-filter-one' => array(
		'key' => 'ci-customer-quantity-filter-one',
		'product_id' => $customer_pricing_quantity_filter_product_id,
		'variation_id' => 0,
		'quantity' => 2,
		'data' => clone wc_get_product( $customer_pricing_quantity_filter_product_id ),
	),
	'ci-customer-quantity-filter-two' => array(
		'key' => 'ci-customer-quantity-filter-two',
		'product_id' => $customer_pricing_quantity_filter_product_id,
		'variation_id' => 0,
		'quantity' => 3,
		'data' => clone wc_get_product( $customer_pricing_quantity_filter_product_id ),
	),
);
$customer_pricing_quantity_filter_previous_cart = WC()->cart;
$customer_pricing_quantity_filter_calls = array();
$customer_pricing_quantity_filter_capture = static function ( $quantity, $variation_id = 0, $product_id = 0 ) use ( &$customer_pricing_quantity_filter_calls ) {
	$customer_pricing_quantity_filter_calls[] = array( absint( $variation_id ), absint( $product_id ) );
	return $quantity;
};
WC()->cart = $customer_pricing_quantity_filter_cart;
$GLOBALS['b2bking_data'] = array();
add_filter( 'b2bking_cart_item_quantity_tiers', $customer_pricing_quantity_filter_capture, PHP_INT_MAX, 3 );
$customer_pricing_quantity_filter_price = $customer_pricing_public->codematrix_b2b_tiered_pricing_fixed_price(
	'100.00',
	wc_get_product( $customer_pricing_quantity_filter_product_id )
);
remove_filter( 'b2bking_cart_item_quantity_tiers', $customer_pricing_quantity_filter_capture, PHP_INT_MAX );
$customer_pricing_quantity_filter_args_valid = 4 === count( $customer_pricing_quantity_filter_calls );
foreach ( $customer_pricing_quantity_filter_calls as $customer_pricing_quantity_filter_call ) {
	if ( 0 !== $customer_pricing_quantity_filter_call[0] || $customer_pricing_quantity_filter_product_id !== $customer_pricing_quantity_filter_call[1] ) {
		$customer_pricing_quantity_filter_args_valid = false;
		break;
	}
}
codematrix_runtime_assert(
	42.5 === (float) $customer_pricing_quantity_filter_price
	&& $customer_pricing_quantity_filter_args_valid,
	'Customer Pricing preserves variation ID and product ID filter arguments when aggregating duplicate simple-product cart lines'
);
WC()->cart = $customer_pricing_quantity_filter_previous_cart;
B2bking_Globalhelper::set_user_product_tiers( $customer_pricing_quantity_filter_product_id, $dynamic_user_id, array() );
wp_delete_post( $customer_pricing_quantity_filter_product_id, true );
$GLOBALS['b2bking_data'] = array();

/*
 * Sum Up Variations must preserve both variation and parent product IDs for
 * every cart line passed to the quantity-tier filter, including parent lines.
 */
$customer_pricing_quantity_filter_sum_tiers_saved = B2bking_Globalhelper::set_user_product_tiers(
	$customer_pricing_variations['a'],
	$dynamic_user_id,
	array( array( 'quantity' => '5', 'price' => '42.50' ) )
);
codematrix_runtime_assert( $customer_pricing_quantity_filter_sum_tiers_saved, 'Customer Pricing Sum Up Variations individual tier fixture is saved' );
$customer_pricing_quantity_filter_sum_previous_setting = get_post_meta( $customer_pricing_parent_id, 'b2bking_tiered_sum_up_variations', true );
update_post_meta( $customer_pricing_parent_id, 'b2bking_tiered_sum_up_variations', 'yes' );
$customer_pricing_quantity_filter_sum_cart = new WC_Cart();
$customer_pricing_quantity_filter_sum_cart->cart_contents = array(
	'ci-customer-quantity-filter-sum-a' => array(
		'key' => 'ci-customer-quantity-filter-sum-a',
		'product_id' => $customer_pricing_parent_id,
		'variation_id' => $customer_pricing_variations['a'],
		'quantity' => 2,
		'data' => clone wc_get_product( $customer_pricing_variations['a'] ),
		'variation' => array(),
	),
	'ci-customer-quantity-filter-sum-b' => array(
		'key' => 'ci-customer-quantity-filter-sum-b',
		'product_id' => $customer_pricing_parent_id,
		'variation_id' => $customer_pricing_variations['b'],
		'quantity' => 3,
		'data' => clone wc_get_product( $customer_pricing_variations['b'] ),
		'variation' => array(),
	),
	'ci-customer-quantity-filter-sum-parent' => array(
		'key' => 'ci-customer-quantity-filter-sum-parent',
		'product_id' => $customer_pricing_parent_id,
		'variation_id' => 0,
		'quantity' => 1,
		'data' => clone wc_get_product( $customer_pricing_parent_id ),
	),
);
$customer_pricing_quantity_filter_sum_previous_cart = WC()->cart;
$customer_pricing_quantity_filter_sum_calls = array();
$customer_pricing_quantity_filter_sum_capture = static function ( $quantity, $variation_id = 0, $product_id = 0 ) use ( &$customer_pricing_quantity_filter_sum_calls ) {
	$customer_pricing_quantity_filter_sum_calls[] = array( absint( $variation_id ), absint( $product_id ) );
	return $quantity;
};
WC()->cart = $customer_pricing_quantity_filter_sum_cart;
$GLOBALS['b2bking_data'] = array();
add_filter( 'b2bking_cart_item_quantity_tiers', $customer_pricing_quantity_filter_sum_capture, PHP_INT_MAX, 3 );
$customer_pricing_quantity_filter_sum_price = $customer_pricing_public->codematrix_b2b_tiered_pricing_fixed_price(
	'100.00',
	wc_get_product( $customer_pricing_variations['a'] )
);
remove_filter( 'b2bking_cart_item_quantity_tiers', $customer_pricing_quantity_filter_sum_capture, PHP_INT_MAX );
$customer_pricing_quantity_filter_sum_args_valid = 7 === count( $customer_pricing_quantity_filter_sum_calls );
foreach ( $customer_pricing_quantity_filter_sum_calls as $customer_pricing_quantity_filter_sum_call ) {
	if ( $customer_pricing_parent_id !== $customer_pricing_quantity_filter_sum_call[1] ) {
		$customer_pricing_quantity_filter_sum_args_valid = false;
		break;
	}
}
codematrix_runtime_assert(
	42.5 === (float) $customer_pricing_quantity_filter_sum_price
	&& $customer_pricing_quantity_filter_sum_args_valid,
	'Customer Pricing Sum Up Variations preserves variation and parent product IDs for all quantity filter calls (price=' . var_export( $customer_pricing_quantity_filter_sum_price, true ) . ', calls=' . wp_json_encode( $customer_pricing_quantity_filter_sum_calls ) . ')'
);

/*
 * Sum Up Variations must aggregate duplicate lines of the target variation
 * and sibling variations only when the parent option is enabled.
 */
$customer_pricing_quantity_filter_sum_duplicate_cart = new WC_Cart();
$customer_pricing_quantity_filter_sum_duplicate_cart->cart_contents = array(
	'ci-customer-quantity-filter-sum-duplicate-a1' => array(
		'key' => 'ci-customer-quantity-filter-sum-duplicate-a1',
		'product_id' => $customer_pricing_parent_id,
		'variation_id' => $customer_pricing_variations['a'],
		'quantity' => 2,
		'data' => clone wc_get_product( $customer_pricing_variations['a'] ),
		'variation' => array(),
	),
	'ci-customer-quantity-filter-sum-duplicate-a2' => array(
		'key' => 'ci-customer-quantity-filter-sum-duplicate-a2',
		'product_id' => $customer_pricing_parent_id,
		'variation_id' => $customer_pricing_variations['a'],
		'quantity' => 2,
		'data' => clone wc_get_product( $customer_pricing_variations['a'] ),
		'variation' => array(),
	),
	'ci-customer-quantity-filter-sum-sibling-b' => array(
		'key' => 'ci-customer-quantity-filter-sum-sibling-b',
		'product_id' => $customer_pricing_parent_id,
		'variation_id' => $customer_pricing_variations['b'],
		'quantity' => 1,
		'data' => clone wc_get_product( $customer_pricing_variations['b'] ),
		'variation' => array(),
	),
);
$customer_pricing_quantity_filter_sum_duplicate_previous_setting = get_post_meta( $customer_pricing_parent_id, 'b2bking_tiered_sum_up_variations', true );
WC()->cart = $customer_pricing_quantity_filter_sum_duplicate_cart;
update_post_meta( $customer_pricing_parent_id, 'b2bking_tiered_sum_up_variations', 'no' );
$GLOBALS['b2bking_data'] = array();
$customer_pricing_quantity_filter_sum_duplicate_disabled_price = $customer_pricing_public->codematrix_b2b_tiered_pricing_fixed_price(
	'100.00',
	wc_get_product( $customer_pricing_variations['a'] )
);
update_post_meta( $customer_pricing_parent_id, 'b2bking_tiered_sum_up_variations', 'yes' );
$GLOBALS['b2bking_data'] = array();
$customer_pricing_quantity_filter_sum_duplicate_enabled_price = $customer_pricing_public->codematrix_b2b_tiered_pricing_fixed_price(
	'100.00',
	wc_get_product( $customer_pricing_variations['a'] )
);
codematrix_runtime_assert(
	100.0 === (float) $customer_pricing_quantity_filter_sum_duplicate_disabled_price
	&& 42.5 === (float) $customer_pricing_quantity_filter_sum_duplicate_enabled_price,
	'Customer Pricing aggregates duplicate target-variation lines and sibling variation quantity only when Sum Up Variations is enabled (disabled=' . var_export( $customer_pricing_quantity_filter_sum_duplicate_disabled_price, true ) . ', enabled=' . var_export( $customer_pricing_quantity_filter_sum_duplicate_enabled_price, true ) . ')'
);
if ( '' === $customer_pricing_quantity_filter_sum_duplicate_previous_setting ) {
	delete_post_meta( $customer_pricing_parent_id, 'b2bking_tiered_sum_up_variations' );
} else {
	update_post_meta( $customer_pricing_parent_id, 'b2bking_tiered_sum_up_variations', $customer_pricing_quantity_filter_sum_duplicate_previous_setting );
}
WC()->cart = $customer_pricing_quantity_filter_sum_previous_cart;
B2bking_Globalhelper::set_user_product_tiers( $customer_pricing_variations['a'], $dynamic_user_id, array() );
if ( '' === $customer_pricing_quantity_filter_sum_previous_setting ) {
	delete_post_meta( $customer_pricing_parent_id, 'b2bking_tiered_sum_up_variations' );
} else {
	update_post_meta( $customer_pricing_parent_id, 'b2bking_tiered_sum_up_variations', $customer_pricing_quantity_filter_sum_previous_setting );
}
$GLOBALS['b2bking_data'] = array();

/*
 * The tier-table discount percentage must use the configured individual
 * sale-price or regular-price reference when customer-specific tiers apply.
 */
$customer_pricing_discount_table_product = new WC_Product_Simple();
$customer_pricing_discount_table_product->set_name( 'CI Customer Pricing tier discount reference' );
$customer_pricing_discount_table_product->set_status( 'publish' );
$customer_pricing_discount_table_product->set_regular_price( '100.00' );
$customer_pricing_discount_table_product->set_sale_price( '80.00' );
$customer_pricing_discount_table_product->set_price( '80.00' );
$customer_pricing_discount_table_product_id = $customer_pricing_discount_table_product->save();
$customer_pricing_discount_table_previous_post = isset( $GLOBALS['post'] ) ? $GLOBALS['post'] : null;
$customer_pricing_discount_table_previous_option = get_option( 'b2bking_show_discount_in_table_setting', '__codematrix_missing__' );
update_post_meta( $customer_pricing_discount_table_product_id, 'b2bking_show_pricing_table', 'yes' );
B2bking_Globalhelper::set_user_product_prices( $customer_pricing_discount_table_product_id, $dynamic_user_id, '100.00', '80.00' );
B2bking_Globalhelper::set_user_product_tiers(
	$customer_pricing_discount_table_product_id,
	$dynamic_user_id,
	array( array( 'quantity' => '5', 'price' => '40.00' ) )
);
update_option( 'b2bking_show_discount_in_table_setting', 1 );
$GLOBALS['post'] = get_post( $customer_pricing_discount_table_product_id );
$GLOBALS['b2bking_data'] = array();
add_filter( 'b2bking_tiered_table_discount_uses_sale_price', '__return_true' );
ob_start();
$customer_pricing_discount_table_sale_reference_html = $customer_pricing_public->codematrix_b2b_show_tiered_pricing_table( $customer_pricing_discount_table_product_id );
$customer_pricing_discount_table_sale_reference_html = ob_get_clean();
remove_filter( 'b2bking_tiered_table_discount_uses_sale_price', '__return_true' );
add_filter( 'b2bking_tiered_table_discount_uses_sale_price', '__return_false' );
$GLOBALS['b2bking_data'] = array();
ob_start();
$customer_pricing_discount_table_regular_reference_html = $customer_pricing_public->codematrix_b2b_show_tiered_pricing_table( $customer_pricing_discount_table_product_id );
$customer_pricing_discount_table_regular_reference_html = ob_get_clean();
remove_filter( 'b2bking_tiered_table_discount_uses_sale_price', '__return_false' );
codematrix_runtime_assert(
	false !== strpos( $customer_pricing_discount_table_sale_reference_html, '50%' )
	&& false === strpos( $customer_pricing_discount_table_sale_reference_html, '60%' ),
	'Customer Pricing tier-table discount percentage uses the individual sale price when sale-price reference is enabled'
);
codematrix_runtime_assert(
	false !== strpos( $customer_pricing_discount_table_regular_reference_html, '60%' )
	&& false === strpos( $customer_pricing_discount_table_regular_reference_html, '50%' ),
	'Customer Pricing tier-table discount percentage uses the individual regular price when sale-price reference is disabled'
);
B2bking_Globalhelper::set_user_product_prices( $customer_pricing_discount_table_product_id, $dynamic_user_id, '', '' );
B2bking_Globalhelper::set_user_product_tiers( $customer_pricing_discount_table_product_id, $dynamic_user_id, array() );
wp_delete_post( $customer_pricing_discount_table_product_id, true );
if ( '__codematrix_missing__' === $customer_pricing_discount_table_previous_option ) {
	delete_option( 'b2bking_show_discount_in_table_setting' );
} else {
	update_option( 'b2bking_show_discount_in_table_setting', $customer_pricing_discount_table_previous_option );
}
$GLOBALS['post'] = $customer_pricing_discount_table_previous_post;
$GLOBALS['b2bking_data'] = array();

/*
 * Sale-only and regular+sale individual price lists must also evaluate their
 * individual quantity tiers before applying the fixed individual sale price.
 */
B2bking_Globalhelper::set_user_product_prices( $dynamic_product_id, $dynamic_user_id, '', '45.00' );
B2bking_Globalhelper::set_user_product_tiers(
	$dynamic_product_id,
	$dynamic_user_id,
	array( array( 'quantity' => '5', 'price' => '42.50' ) )
);
$customer_pricing_sale_only_tier_cart = new WC_Cart();
$customer_pricing_sale_only_tier_product = clone wc_get_product( $dynamic_product_id );
$customer_pricing_sale_only_tier_product->set_price( '45.00' );
$customer_pricing_sale_only_tier_cart->cart_contents = array(
	'ci-customer-sale-only-tier-reached' => array(
		'key'          => 'ci-customer-sale-only-tier-reached',
		'product_id'   => $dynamic_product_id,
		'variation_id' => 0,
		'quantity'     => 5,
		'data'         => $customer_pricing_sale_only_tier_product,
	),
);
WC()->cart = $customer_pricing_sale_only_tier_cart;
$GLOBALS['b2bking_data'] = array();
b2bking()->set_global_data( 'custom_set_price', 'ci-sale-only-tier-sentinel', $dynamic_product_id, $dynamic_user_id );
$customer_pricing_public->codematrix_b2b_individual_pricing_discount_display_dynamic_price_in_cart( $customer_pricing_sale_only_tier_cart );
$customer_pricing_sale_only_tier_marker = b2bking()->get_global_data( 'custom_set_price', $dynamic_product_id, $dynamic_user_id );
$customer_pricing_sale_only_tier_price = $customer_pricing_public->codematrix_b2b_tiered_pricing_fixed_price(
	'45.00',
	wc_get_product( $dynamic_product_id )
);
codematrix_runtime_assert(
	false === $customer_pricing_sale_only_tier_marker
	&& 42.5 === (float) $customer_pricing_sale_only_tier_price,
	'Customer Pricing applies individual quantity tiers for a sale-only customer price list when cart quantity reaches the threshold'
);

$customer_pricing_sale_only_below_cart = new WC_Cart();
$customer_pricing_sale_only_below_product = clone wc_get_product( $dynamic_product_id );
$customer_pricing_sale_only_below_product->set_price( '45.00' );
$customer_pricing_sale_only_below_cart->cart_contents = array(
	'ci-customer-sale-only-tier-below' => array(
		'key'          => 'ci-customer-sale-only-tier-below',
		'product_id'   => $dynamic_product_id,
		'variation_id' => 0,
		'quantity'     => 4,
		'data'         => $customer_pricing_sale_only_below_product,
	),
);
WC()->cart = $customer_pricing_sale_only_below_cart;
$GLOBALS['b2bking_data'] = array();
b2bking()->set_global_data( 'custom_set_price', 'ci-sale-only-below-sentinel', $dynamic_product_id, $dynamic_user_id );
$customer_pricing_public->codematrix_b2b_individual_pricing_discount_display_dynamic_price_in_cart( $customer_pricing_sale_only_below_cart );
$customer_pricing_sale_only_below_marker = b2bking()->get_global_data( 'custom_set_price', $dynamic_product_id, $dynamic_user_id );
codematrix_runtime_assert(
	45.0 === (float) $customer_pricing_sale_only_below_marker
	&& 45.0 === (float) $customer_pricing_sale_only_below_cart->cart_contents['ci-customer-sale-only-tier-below']['data']->get_price(),
	'Customer Pricing applies the individual sale price below its tier threshold when no individual tier is reached'
);

$customer_pricing_regular_sale_variation_id = $customer_pricing_variations['a'];
B2bking_Globalhelper::set_user_product_prices( $customer_pricing_regular_sale_variation_id, $dynamic_user_id, '50.00', '45.00' );
B2bking_Globalhelper::set_user_product_tiers(
	$customer_pricing_regular_sale_variation_id,
	$dynamic_user_id,
	array( array( 'quantity' => '5', 'price' => '42.50' ) )
);
$customer_pricing_regular_sale_variation_cart = new WC_Cart();
$customer_pricing_regular_sale_variation_product = clone wc_get_product( $customer_pricing_regular_sale_variation_id );
$customer_pricing_regular_sale_variation_product->set_price( '45.00' );
$customer_pricing_regular_sale_variation_cart->cart_contents = array(
	'ci-customer-regular-sale-tier-variation' => array(
		'key'          => 'ci-customer-regular-sale-tier-variation',
		'product_id'   => $customer_pricing_parent_id,
		'variation_id' => $customer_pricing_regular_sale_variation_id,
		'quantity'     => 5,
		'data'         => $customer_pricing_regular_sale_variation_product,
		'variation'    => array(),
	),
);
WC()->cart = $customer_pricing_regular_sale_variation_cart;
$GLOBALS['b2bking_data'] = array();
b2bking()->set_global_data( 'custom_set_price', 'ci-regular-sale-tier-sentinel', $customer_pricing_regular_sale_variation_id, $dynamic_user_id );
$customer_pricing_public->codematrix_b2b_individual_pricing_discount_display_dynamic_price_in_cart( $customer_pricing_regular_sale_variation_cart );
$customer_pricing_regular_sale_variation_marker = b2bking()->get_global_data( 'custom_set_price', $customer_pricing_regular_sale_variation_id, $dynamic_user_id );
$customer_pricing_regular_sale_variation_price = $customer_pricing_public->codematrix_b2b_tiered_pricing_fixed_price(
	'45.00',
	wc_get_product( $customer_pricing_regular_sale_variation_id )
);
codematrix_runtime_assert(
	false === $customer_pricing_regular_sale_variation_marker
	&& 42.5 === (float) $customer_pricing_regular_sale_variation_price,
	'Customer Pricing applies individual quantity tiers for a regular-and-sale customer price list on a variation'
);

delete_post_meta( $dynamic_product_id, 'b2bking_sale_price_user_' . $dynamic_user_id );
delete_post_meta( $dynamic_product_id, 'b2bking_product_pricetiers_user_' . $dynamic_user_id );
delete_post_meta( $customer_pricing_regular_sale_variation_id, 'b2bking_regular_price_user_' . $dynamic_user_id );
delete_post_meta( $customer_pricing_regular_sale_variation_id, 'b2bking_sale_price_user_' . $dynamic_user_id );
delete_post_meta( $customer_pricing_regular_sale_variation_id, 'b2bking_product_pricetiers_user_' . $dynamic_user_id );
$GLOBALS['b2bking_data'] = array();

delete_post_meta( $dynamic_product_id, 'b2bking_regular_price_user_' . $dynamic_user_id );
delete_post_meta( $dynamic_product_id, 'b2bking_sale_price_user_' . $dynamic_user_id );
delete_post_meta( $dynamic_product_id, 'b2bking_product_pricetiers_user_' . $dynamic_user_id );
delete_post_meta( $customer_pricing_parent_id, 'b2bking_show_pricing_table' );
delete_post_meta( $customer_pricing_active_variation_id, 'b2bking_regular_product_price_group_' . $dynamic_group_id );
delete_post_meta( $customer_pricing_active_variation_id, 'b2bking_product_pricetiers_group_' . $dynamic_group_id );
delete_post_meta( $customer_pricing_active_variation_id, 'b2bking_regular_price_user_' . $dynamic_user_id );
delete_post_meta( $customer_pricing_active_variation_id, 'b2bking_product_pricetiers_user_' . $dynamic_user_id );
if ( null !== $customer_pricing_previous_post ) {
	$GLOBALS['post'] = $customer_pricing_previous_post;
} else {
	unset( $GLOBALS['post'] );
}
if ( null !== $customer_pricing_previous_wp_query ) {
	$GLOBALS['wp_query'] = $customer_pricing_previous_wp_query;
} else {
	unset( $GLOBALS['wp_query'] );
}
$GLOBALS['b2bking_data'] = array();


/*
 * Individual regular-only price lists must still use their quantity tiers in
 * cart recalculation. Below the first threshold, the individual regular price
 * remains in control and group sale pricing must not replace it.
 */
update_post_meta( $dynamic_product_id, 'b2bking_sale_product_price_group_' . $dynamic_group_id, '30.00' );
update_post_meta( $dynamic_product_id, 'b2bking_product_pricetiers_group_' . $dynamic_group_id, '5:35;' );
B2bking_Globalhelper::set_user_product_prices( $dynamic_product_id, $dynamic_user_id, '50.00', '' );
B2bking_Globalhelper::set_user_product_tiers(
	$dynamic_product_id,
	$dynamic_user_id,
	array( array( 'quantity' => '5', 'price' => '42.50' ) )
);
$customer_pricing_regular_tier_cart = new WC_Cart();
$customer_pricing_regular_tier_product = clone wc_get_product( $dynamic_product_id );
$customer_pricing_regular_tier_product->set_price( '50.00' );
$customer_pricing_regular_tier_cart->cart_contents = array(
	'ci-customer-regular-tier-reached' => array(
		'key'          => 'ci-customer-regular-tier-reached',
		'product_id'   => $dynamic_product_id,
		'variation_id' => 0,
		'quantity'     => 5,
		'data'         => $customer_pricing_regular_tier_product,
	),
);
WC()->cart = $customer_pricing_regular_tier_cart;
$GLOBALS['b2bking_data'] = array();
b2bking()->set_global_data( 'custom_set_price', 'ci-regular-only-tier-sentinel', $dynamic_product_id, $dynamic_user_id );
$customer_pricing_public->codematrix_b2b_individual_pricing_discount_display_dynamic_price_in_cart( $customer_pricing_regular_tier_cart );
$customer_pricing_regular_tier_marker = b2bking()->get_global_data( 'custom_set_price', $dynamic_product_id, $dynamic_user_id );
$customer_pricing_regular_tier_price = $customer_pricing_public->codematrix_b2b_tiered_pricing_fixed_price(
	'50.00',
	wc_get_product( $dynamic_product_id )
);
codematrix_runtime_assert(
	false === $customer_pricing_regular_tier_marker
	&& 42.5 === (float) $customer_pricing_regular_tier_price,
	'Customer Pricing applies an individual quantity tier for a regular-only price list when cart quantity reaches the threshold'
);

$customer_pricing_regular_below_cart = new WC_Cart();
$customer_pricing_regular_below_product = clone wc_get_product( $dynamic_product_id );
$customer_pricing_regular_below_product->set_price( '50.00' );
$customer_pricing_regular_below_cart->cart_contents = array(
	'ci-customer-regular-tier-below' => array(
		'key'          => 'ci-customer-regular-tier-below',
		'product_id'   => $dynamic_product_id,
		'variation_id' => 0,
		'quantity'     => 4,
		'data'         => $customer_pricing_regular_below_product,
	),
);
WC()->cart = $customer_pricing_regular_below_cart;
$GLOBALS['b2bking_data'] = array();
b2bking()->set_global_data( 'custom_set_price', 'ci-regular-only-below-sentinel', $dynamic_product_id, $dynamic_user_id );
$customer_pricing_public->codematrix_b2b_individual_pricing_discount_display_dynamic_price_in_cart( $customer_pricing_regular_below_cart );
$customer_pricing_regular_below_marker = b2bking()->get_global_data( 'custom_set_price', $dynamic_product_id, $dynamic_user_id );
$customer_pricing_regular_below_price = $customer_pricing_public->codematrix_b2b_tiered_pricing_fixed_price(
	'50.00',
	wc_get_product( $dynamic_product_id )
);
codematrix_runtime_assert(
	'ci-regular-only-below-sentinel' === $customer_pricing_regular_below_marker
	&& 50.0 === (float) $customer_pricing_regular_below_price,
	'Customer Pricing keeps the individual regular price below its tier threshold without falling back to the group sale price'
);

$customer_pricing_regular_variation_id = $customer_pricing_variations['a'];
update_post_meta( $customer_pricing_parent_id, 'b2bking_tiered_sum_up_variations', 'no' );
update_post_meta( $customer_pricing_regular_variation_id, 'b2bking_regular_product_price_group_' . $dynamic_group_id, '40.00' );
update_post_meta( $customer_pricing_regular_variation_id, 'b2bking_sale_product_price_group_' . $dynamic_group_id, '30.00' );
update_post_meta( $customer_pricing_regular_variation_id, 'b2bking_product_pricetiers_group_' . $dynamic_group_id, '5:35;' );
B2bking_Globalhelper::set_user_product_prices( $customer_pricing_regular_variation_id, $dynamic_user_id, '50.00', '' );
B2bking_Globalhelper::set_user_product_tiers(
	$customer_pricing_regular_variation_id,
	$dynamic_user_id,
	array( array( 'quantity' => '5', 'price' => '42.50' ) )
);
$customer_pricing_regular_variation_cart = new WC_Cart();
$customer_pricing_regular_variation_product = clone wc_get_product( $customer_pricing_regular_variation_id );
$customer_pricing_regular_variation_product->set_price( '50.00' );
$customer_pricing_regular_variation_cart->cart_contents = array(
	'ci-customer-regular-tier-variation' => array(
		'key'          => 'ci-customer-regular-tier-variation',
		'product_id'   => $customer_pricing_parent_id,
		'variation_id' => $customer_pricing_regular_variation_id,
		'quantity'     => 5,
		'data'         => $customer_pricing_regular_variation_product,
		'variation'    => array(),
	),
);
WC()->cart = $customer_pricing_regular_variation_cart;
$GLOBALS['b2bking_data'] = array();
b2bking()->set_global_data( 'custom_set_price', 'ci-regular-only-variation-sentinel', $customer_pricing_regular_variation_id, $dynamic_user_id );
$customer_pricing_public->codematrix_b2b_individual_pricing_discount_display_dynamic_price_in_cart( $customer_pricing_regular_variation_cart );
$customer_pricing_regular_variation_marker = b2bking()->get_global_data( 'custom_set_price', $customer_pricing_regular_variation_id, $dynamic_user_id );
$customer_pricing_regular_variation_price = $customer_pricing_public->codematrix_b2b_tiered_pricing_fixed_price(
	'50.00',
	wc_get_product( $customer_pricing_regular_variation_id )
);
codematrix_runtime_assert(
	false === $customer_pricing_regular_variation_marker
	&& 42.5 === (float) $customer_pricing_regular_variation_price,
	'Customer Pricing applies an individual quantity tier for a regular-only variation price list when its quantity reaches the threshold'
);
delete_post_meta( $dynamic_product_id, 'b2bking_regular_price_user_' . $dynamic_user_id );
delete_post_meta( $dynamic_product_id, 'b2bking_product_pricetiers_user_' . $dynamic_user_id );
delete_post_meta( $dynamic_product_id, 'b2bking_product_pricetiers_group_' . $dynamic_group_id );
delete_post_meta( $dynamic_product_id, 'b2bking_sale_product_price_group_' . $dynamic_group_id );
delete_post_meta( $customer_pricing_regular_variation_id, 'b2bking_regular_price_user_' . $dynamic_user_id );
delete_post_meta( $customer_pricing_regular_variation_id, 'b2bking_regular_product_price_group_' . $dynamic_group_id );
delete_post_meta( $customer_pricing_regular_variation_id, 'b2bking_product_pricetiers_group_' . $dynamic_group_id );
$GLOBALS['b2bking_data'] = array();

/*
 * Dynamic Rules Fixed Price is an explicit later override: the individual
 * tier price is calculated first, then an applicable fixed-price rule replaces it.
 */
$customer_pricing_dynamic_override_previous_cart = WC()->cart;
$customer_pricing_dynamic_override_cart = new WC_Cart();
$customer_pricing_dynamic_override_product = clone wc_get_product( $dynamic_product_id );
$customer_pricing_dynamic_override_product->set_price( '50.00' );
$customer_pricing_dynamic_override_cart->cart_contents = array(
	'ci-customer-dynamic-fixed-override' => array(
		'key'          => 'ci-customer-dynamic-fixed-override',
		'product_id'   => $dynamic_product_id,
		'variation_id' => 0,
		'quantity'     => 5,
		'data'         => $customer_pricing_dynamic_override_product,
	),
);
WC()->cart = $customer_pricing_dynamic_override_cart;
B2bking_Globalhelper::set_user_product_prices( $dynamic_product_id, $dynamic_user_id, '50.00', '' );
B2bking_Globalhelper::set_user_product_tiers(
	$dynamic_product_id,
	$dynamic_user_id,
	array( array( 'quantity' => '5', 'price' => '42.50' ) )
);
$GLOBALS['b2bking_data'] = array();
$customer_pricing_public->codematrix_b2b_individual_pricing_discount_display_dynamic_price_in_cart( $customer_pricing_dynamic_override_cart );
$customer_pricing_dynamic_override_marker = b2bking()->get_global_data( 'custom_set_price', $dynamic_product_id, $dynamic_user_id );
$customer_pricing_individual_fixed_filter = array( $customer_pricing_public, 'codematrix_b2b_individual_pricing_fixed_price' );
$customer_pricing_dynamic_tier_filter = array( $customer_pricing_public, 'codematrix_b2b_tiered_pricing_fixed_price' );
add_filter( 'woocommerce_product_get_price', $customer_pricing_individual_fixed_filter, 999, 2 );
add_filter( 'woocommerce_product_get_price', $customer_pricing_dynamic_tier_filter, 1001, 2 );
update_post_meta( $dynamic_rule_id, 'b2bking_rule_howmuch', '30.00' );
remove_filter( 'woocommerce_product_get_price', $dynamic_price_filter, 9999 );
$customer_pricing_individual_tier_result = wc_get_product( $dynamic_product_id )->get_price();
add_filter( 'woocommerce_product_get_price', $dynamic_price_filter, 9999, 2 );
$customer_pricing_dynamic_override_result = wc_get_product( $dynamic_product_id )->get_price();
codematrix_runtime_assert(
	false === $customer_pricing_dynamic_override_marker
	&& 42.5 === (float) $customer_pricing_individual_tier_result
	&& 30.0 === (float) $customer_pricing_dynamic_override_result,
	'Dynamic Rules fixed-price rule explicitly overrides the individual customer tier price after Customer Pricing calculates it'
);
remove_filter( 'woocommerce_product_get_price', $customer_pricing_individual_fixed_filter, 999 );
remove_filter( 'woocommerce_product_get_price', $customer_pricing_dynamic_tier_filter, 1001 );
update_post_meta( $dynamic_rule_id, 'b2bking_rule_howmuch', '42.50' );
delete_post_meta( $dynamic_product_id, 'b2bking_regular_price_user_' . $dynamic_user_id );
delete_post_meta( $dynamic_product_id, 'b2bking_product_pricetiers_user_' . $dynamic_user_id );
$GLOBALS['b2bking_data'] = array();
WC()->cart = $customer_pricing_dynamic_override_previous_cart;

/*
 * Discount Everywhere calculates from the regular-price filter chain. With an
 * active Fixed Price rule, that fixed price is the base for the percentage.
 */
$customer_pricing_discount_everywhere_previous_cart = WC()->cart;
$customer_pricing_discount_everywhere_previous_ids = get_option( 'b2bking_have_discount_everywhere_rules_list_ids', '' );
$customer_pricing_discount_everywhere_previous_elements = get_option( 'b2bking_have_discount_everywhere_rules_list_ids_elements', array() );
$customer_pricing_discount_everywhere_previous_enabled = get_option( 'b2bking_have_discount_everywhere_rules', 'yes' );
$customer_pricing_discount_rule_id = wp_insert_post(
	array(
		'post_type'   => 'b2bking_rule',
		'post_status' => 'publish',
		'post_title'  => 'CI Dynamic Rules fixed price and Discount Everywhere',
	)
);
codematrix_runtime_assert( $customer_pricing_discount_rule_id > 0, 'Dynamic Rules Discount Everywhere overlap fixture is created' );
update_post_meta( $customer_pricing_discount_rule_id, 'b2bking_rule_what', 'discount_percentage' );
update_post_meta( $customer_pricing_discount_rule_id, 'b2bking_rule_applies', 'product_' . $dynamic_product_id );
update_post_meta( $customer_pricing_discount_rule_id, 'b2bking_rule_who', 'group_' . $dynamic_group_id );
update_post_meta( $customer_pricing_discount_rule_id, 'b2bking_rule_howmuch', '20' );
update_post_meta( $customer_pricing_discount_rule_id, 'b2bking_rule_conditions', '' );
update_option(
	'b2bking_have_discount_everywhere_rules_list_ids_elements',
	array( 'group_' . $dynamic_group_id => array( $customer_pricing_discount_rule_id ) )
);
update_option( 'b2bking_have_discount_everywhere_rules_list_ids', (string) $customer_pricing_discount_rule_id );
update_option( 'b2bking_have_discount_everywhere_rules', 'yes' );
update_post_meta( $dynamic_rule_id, 'b2bking_rule_howmuch', '30.00' );
B2bking_Globalhelper::set_user_product_prices( $dynamic_product_id, $dynamic_user_id, '50.00', '45.00' );
B2bking_Globalhelper::set_user_product_tiers(
	$dynamic_product_id,
	$dynamic_user_id,
	array( array( 'quantity' => '5', 'price' => '42.50' ) )
);
$customer_pricing_discount_everywhere_cart = new WC_Cart();
$customer_pricing_discount_everywhere_product = clone wc_get_product( $dynamic_product_id );
$customer_pricing_discount_everywhere_product->set_price( '45.00' );
$customer_pricing_discount_everywhere_cart->cart_contents = array(
	'ci-customer-fixed-discount-everywhere' => array(
		'key'          => 'ci-customer-fixed-discount-everywhere',
		'product_id'   => $dynamic_product_id,
		'variation_id' => 0,
		'quantity'     => 5,
		'data'         => $customer_pricing_discount_everywhere_product,
	),
);
WC()->cart = $customer_pricing_discount_everywhere_cart;
$GLOBALS['b2bking_data'] = array();
$customer_pricing_public->codematrix_b2b_individual_pricing_discount_display_dynamic_price_in_cart( $customer_pricing_discount_everywhere_cart );
$customer_pricing_discount_regular_filter = array( $customer_pricing_public, 'codematrix_b2b_individual_pricing_fixed_price' );
$customer_pricing_discount_tier_filter = array( $customer_pricing_public, 'codematrix_b2b_tiered_pricing_fixed_price' );
add_filter( 'woocommerce_product_get_regular_price', $customer_pricing_discount_regular_filter, 999, 2 );
add_filter( 'woocommerce_product_get_regular_price', $customer_pricing_discount_tier_filter, 1001, 2 );
add_filter( 'woocommerce_product_get_regular_price', $dynamic_price_filter, 9999, 2 );
$GLOBALS['b2bking_data'] = array();
$customer_pricing_discount_regular_base = wc_get_product( $dynamic_product_id )->get_regular_price();
$customer_pricing_discount_sale_price = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_discount_sale_price(
	'',
	wc_get_product( $dynamic_product_id )
);
codematrix_runtime_assert(
	30.0 === (float) $customer_pricing_discount_regular_base
	&& 24.0 === (float) $customer_pricing_discount_sale_price,
	'Dynamic Rules Discount Everywhere calculates 20 percent from the later Fixed Price regular-price override (30.00 to 24.00)'
);
remove_filter( 'woocommerce_product_get_regular_price', $customer_pricing_discount_regular_filter, 999 );
remove_filter( 'woocommerce_product_get_regular_price', $customer_pricing_discount_tier_filter, 1001 );
remove_filter( 'woocommerce_product_get_regular_price', $dynamic_price_filter, 9999 );
update_post_meta( $dynamic_rule_id, 'b2bking_rule_howmuch', '42.50' );
update_option( 'b2bking_have_discount_everywhere_rules_list_ids', $customer_pricing_discount_everywhere_previous_ids );
update_option( 'b2bking_have_discount_everywhere_rules_list_ids_elements', $customer_pricing_discount_everywhere_previous_elements );
update_option( 'b2bking_have_discount_everywhere_rules', $customer_pricing_discount_everywhere_previous_enabled );
wp_delete_post( $customer_pricing_discount_rule_id, true );
delete_post_meta( $dynamic_product_id, 'b2bking_regular_price_user_' . $dynamic_user_id );
delete_post_meta( $dynamic_product_id, 'b2bking_sale_price_user_' . $dynamic_user_id );
delete_post_meta( $dynamic_product_id, 'b2bking_product_pricetiers_user_' . $dynamic_user_id );
$GLOBALS['b2bking_data'] = array();
WC()->cart = $customer_pricing_discount_everywhere_previous_cart;

/*
 * Discount Everywhere product_value and cart_total_value conditions must see
 * the cart prices after Customer Pricing has updated the line items.
 */
$customer_pricing_conditions_previous_cart = WC()->cart;
$customer_pricing_conditions_previous_ids = get_option( 'b2bking_have_discount_everywhere_rules_list_ids', '' );
$customer_pricing_conditions_previous_elements = get_option( 'b2bking_have_discount_everywhere_rules_list_ids_elements', array() );
$customer_pricing_conditions_rule_id = wp_insert_post(
	array(
		'post_type'   => 'b2bking_rule',
		'post_status' => 'publish',
		'post_title'  => 'CI Dynamic Rules post-Customer-Pricing conditions',
	)
);
codematrix_runtime_assert( $customer_pricing_conditions_rule_id > 0, 'Dynamic Rules post-Customer-Pricing condition fixture is created' );
update_post_meta( $customer_pricing_conditions_rule_id, 'b2bking_rule_what', 'discount_percentage' );
update_post_meta( $customer_pricing_conditions_rule_id, 'b2bking_rule_applies', 'product_' . $dynamic_product_id );
update_post_meta( $customer_pricing_conditions_rule_id, 'b2bking_rule_who', 'group_' . $dynamic_group_id );
update_post_meta( $customer_pricing_conditions_rule_id, 'b2bking_rule_howmuch', '20' );
update_option(
	'b2bking_have_discount_everywhere_rules_list_ids_elements',
	array( 'group_' . $dynamic_group_id => array( $customer_pricing_conditions_rule_id ) )
);
update_option( 'b2bking_have_discount_everywhere_rules_list_ids', (string) $customer_pricing_conditions_rule_id );
B2bking_Globalhelper::set_user_product_prices( $dynamic_product_id, $dynamic_user_id, '50.00', '' );
B2bking_Globalhelper::set_user_product_tiers( $dynamic_product_id, $dynamic_user_id, array() );
$customer_pricing_condition_price_filter = array( $customer_pricing_public, 'codematrix_b2b_individual_pricing_fixed_price' );
$customer_pricing_condition_tier_filter = array( $customer_pricing_public, 'codematrix_b2b_tiered_pricing_fixed_price' );
add_filter( 'woocommerce_product_get_price', $customer_pricing_condition_price_filter, 999, 2 );
add_filter( 'woocommerce_product_get_price', $customer_pricing_condition_tier_filter, 1001, 2 );
add_filter( 'woocommerce_product_get_regular_price', $customer_pricing_condition_price_filter, 999, 2 );
add_filter( 'woocommerce_product_get_regular_price', $customer_pricing_condition_tier_filter, 1001, 2 );
remove_filter( 'woocommerce_product_get_price', $dynamic_price_filter, 9999 );

$customer_pricing_product_value_cart = new WC_Cart();
$customer_pricing_product_value_product = clone wc_get_product( $dynamic_product_id );
$customer_pricing_product_value_product->set_price( '100.00' );
$customer_pricing_product_value_cart->cart_contents = array(
	'ci-customer-product-value-after-pricing' => array(
		'key'          => 'ci-customer-product-value-after-pricing',
		'product_id'   => $dynamic_product_id,
		'variation_id' => 0,
		'quantity'     => 1,
		'data'         => $customer_pricing_product_value_product,
	),
);
WC()->cart = $customer_pricing_product_value_cart;
$GLOBALS['b2bking_data'] = array();
$customer_pricing_public->codematrix_b2b_individual_pricing_discount_display_dynamic_price_in_cart( $customer_pricing_product_value_cart );
$customer_pricing_product_value_after_pricing = (float) $customer_pricing_product_value_cart->cart_contents['ci-customer-product-value-after-pricing']['data']->get_price();
update_post_meta( $customer_pricing_conditions_rule_id, 'b2bking_rule_conditions', 'product_value;smaller;60' );
$GLOBALS['b2bking_data'] = array();
$customer_pricing_product_value_discount = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_discount_sale_price(
	'',
	wc_get_product( $dynamic_product_id )
);
codematrix_runtime_assert(
	50.0 === $customer_pricing_product_value_after_pricing
	&& 40.0 === (float) $customer_pricing_product_value_discount,
	'Discount Everywhere product_value condition sees the individual 50.00 cart price after Customer Pricing and applies the 20 percent discount'
);

$customer_pricing_cart_total_cart = new WC_Cart();
$customer_pricing_cart_total_product = clone wc_get_product( $dynamic_product_id );
$customer_pricing_cart_total_product->set_price( '100.00' );
$customer_pricing_cart_total_cart->cart_contents = array(
	'ci-customer-cart-total-after-pricing' => array(
		'key'          => 'ci-customer-cart-total-after-pricing',
		'product_id'   => $dynamic_product_id,
		'variation_id' => 0,
		'quantity'     => 2,
		'data'         => $customer_pricing_cart_total_product,
	),
);
WC()->cart = $customer_pricing_cart_total_cart;
$GLOBALS['b2bking_data'] = array();
$customer_pricing_public->codematrix_b2b_individual_pricing_discount_display_dynamic_price_in_cart( $customer_pricing_cart_total_cart );
$customer_pricing_cart_total_after_pricing = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_get_cart_total_value( $customer_pricing_cart_total_cart );
update_post_meta( $customer_pricing_conditions_rule_id, 'b2bking_rule_conditions', 'cart_total_value;smaller;100.5' );
$GLOBALS['b2bking_data'] = array();
$customer_pricing_cart_total_discount = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_discount_sale_price(
	'',
	wc_get_product( $dynamic_product_id )
);
codematrix_runtime_assert(
	100.0 === (float) $customer_pricing_cart_total_after_pricing
	&& 40.0 === (float) $customer_pricing_cart_total_discount,
	'Discount Everywhere cart_total_value condition preserves the decimal threshold 100.5, sees the 100.00 cart total after Customer Pricing and applies the 20 percent discount'
);

remove_filter( 'woocommerce_product_get_price', $customer_pricing_condition_price_filter, 999 );
remove_filter( 'woocommerce_product_get_price', $customer_pricing_condition_tier_filter, 1001 );
remove_filter( 'woocommerce_product_get_regular_price', $customer_pricing_condition_price_filter, 999 );
remove_filter( 'woocommerce_product_get_regular_price', $customer_pricing_condition_tier_filter, 1001 );
add_filter( 'woocommerce_product_get_price', $dynamic_price_filter, 9999, 2 );
update_option( 'b2bking_have_discount_everywhere_rules_list_ids', $customer_pricing_conditions_previous_ids );
update_option( 'b2bking_have_discount_everywhere_rules_list_ids_elements', $customer_pricing_conditions_previous_elements );
wp_delete_post( $customer_pricing_conditions_rule_id, true );
delete_post_meta( $dynamic_product_id, 'b2bking_regular_price_user_' . $dynamic_user_id );
delete_post_meta( $dynamic_product_id, 'b2bking_sale_price_user_' . $dynamic_user_id );
$GLOBALS['b2bking_data'] = array();
WC()->cart = $customer_pricing_conditions_previous_cart;

/*
 * Customer Pricing must read regular prices and tiers from the optimized
 * Price Storage table after the legacy postmeta rows have been migrated.
 */
$customer_pricing_storage_previous_cart = WC()->cart;
$customer_pricing_storage_previous_config = B2bking_Price_Storage::get_config( true );
$customer_pricing_storage_missing_job = '__codematrix_customer_pricing_storage_job_missing__';
$customer_pricing_storage_previous_job = get_option( B2bking_Price_Storage::JOB_OPTION, $customer_pricing_storage_missing_job );
codematrix_runtime_assert(
	B2bking_Price_Storage::STATE_STANDARD === B2bking_Price_Storage::get_state( true ),
	'Customer Pricing Price Storage integration starts from standard metadata storage'
);
B2bking_Globalhelper::set_user_product_prices( $dynamic_product_id, $dynamic_user_id, '50.00', '' );
B2bking_Globalhelper::set_user_product_tiers(
	$dynamic_product_id,
	$dynamic_user_id,
	array( array( 'quantity' => '5', 'price' => '42.50' ) )
);
$customer_pricing_storage_start = B2bking_Price_Storage_Job::start_optimize();
codematrix_runtime_assert( ! is_wp_error( $customer_pricing_storage_start ), 'Customer Pricing Price Storage optimization starts successfully' );
$customer_pricing_storage_forward_iterations = 0;
while (
	'complete' !== B2bking_Price_Storage_Job::get_job( true )['status']
	&& $customer_pricing_storage_forward_iterations < 50
) {
	B2bking_Price_Storage_Job::forward_batch();
	$customer_pricing_storage_forward_iterations++;
}
$customer_pricing_storage_forward_job = B2bking_Price_Storage_Job::get_job( true );
codematrix_runtime_assert(
	'complete' === $customer_pricing_storage_forward_job['status']
	&& B2bking_Price_Storage::STATE_ACTIVE === B2bking_Price_Storage::get_state( true )
	&& B2bking_Price_Storage::table_exists( true ),
	'Customer Pricing Price Storage optimization completes and activates the optimized table'
);

$customer_pricing_empty_customer_key = 'ci-empty-clears';
$customer_pricing_empty_meta_key = 'b2bking_regular_price_user_' . $customer_pricing_empty_customer_key;
$customer_pricing_empty_seed = $wpdb->query(
	$wpdb->prepare(
		'INSERT INTO ' . B2bking_Price_Storage::table_name() . ' (product_id, customer_key, regular_price) VALUES (%d, %s, %s)',
		$dynamic_product_id,
		$customer_pricing_empty_customer_key,
		'33.00'
	)
);
add_post_meta( $dynamic_product_id, $customer_pricing_empty_meta_key, '' );
$customer_pricing_empty_moved = B2bking_Price_Storage_Job::move_identity( $dynamic_product_id, $customer_pricing_empty_meta_key );
B2bking_Price_Storage::flush_write_queue();
$customer_pricing_empty_found = false;
B2bking_Price_Storage::get_table_value( $dynamic_product_id, $customer_pricing_empty_customer_key, 'regular_price', $customer_pricing_empty_found );
codematrix_runtime_assert(
	false !== $customer_pricing_empty_seed
	&& $customer_pricing_empty_moved
	&& ! $customer_pricing_empty_found
	&& ! metadata_exists( 'post', $dynamic_product_id, $customer_pricing_empty_meta_key ),
	'Price Storage migration clears an existing optimized value when the authoritative legacy meta value is empty'
);
clean_post_cache( $dynamic_product_id );
B2bking_Price_Storage::clear_read_cache( $dynamic_product_id );
$customer_pricing_storage_prices = B2bking_Globalhelper::get_user_product_prices( $dynamic_product_id, $dynamic_user_id );
$customer_pricing_storage_tiers = B2bking_Globalhelper::get_user_product_tiers( $dynamic_product_id, $dynamic_user_id );
codematrix_runtime_assert(
	isset( $customer_pricing_storage_prices['regular'] )
	&& '50.00' === (string) $customer_pricing_storage_prices['regular']
	&& '5:42.50;' === (string) $customer_pricing_storage_tiers,
	'Customer Pricing reads individual regular price and quantity tiers from optimized Price Storage after migration'
);
$customer_pricing_storage_cart = new WC_Cart();
$customer_pricing_storage_product = clone wc_get_product( $dynamic_product_id );
$customer_pricing_storage_product->set_price( '50.00' );
$customer_pricing_storage_cart->cart_contents = array(
	'ci-customer-price-storage-tier' => array(
		'key'          => 'ci-customer-price-storage-tier',
		'product_id'   => $dynamic_product_id,
		'variation_id' => 0,
		'quantity'     => 5,
		'data'         => $customer_pricing_storage_product,
	),
);
WC()->cart = $customer_pricing_storage_cart;
$GLOBALS['b2bking_data'] = array();
$customer_pricing_public->codematrix_b2b_individual_pricing_discount_display_dynamic_price_in_cart( $customer_pricing_storage_cart );
$customer_pricing_storage_marker = b2bking()->get_global_data( 'custom_set_price', $dynamic_product_id, $dynamic_user_id );
$customer_pricing_storage_price = $customer_pricing_public->codematrix_b2b_tiered_pricing_fixed_price(
	'50.00',
	wc_get_product( $dynamic_product_id )
);
codematrix_runtime_assert(
	false === $customer_pricing_storage_marker
	&& 42.5 === (float) $customer_pricing_storage_price,
	'Customer Pricing cart recalculation applies the individual tier read from optimized Price Storage'
);

/*
 * Individual customer price-list writes made while optimized storage is
 * already active must be bridged into the table and remain readable there.
 */
$customer_pricing_storage_ajax_previous_user = get_current_user_id();
wp_set_current_user( $customer_pricing_import_admin_id );
$customer_pricing_storage_ajax_nonce = wp_create_nonce( 'b2bking_security_nonce' );
$customer_pricing_storage_write_result = $customer_pricing_run_save_action(
	'wp_ajax_b2bking_crm_pricing_save',
	array(
		'security' => $customer_pricing_storage_ajax_nonce,
		'product_id' => $dynamic_product_id,
		'user_id' => $dynamic_user_id,
		'regular' => '55.00',
		'sale' => '45.00',
		'tiers_present' => '1',
		'tiers' => array( array( 'quantity' => '3', 'price' => '40.00' ) ),
	)
);
$customer_pricing_storage_write_success = isset( $customer_pricing_storage_write_result['response']['success'] )
	&& true === $customer_pricing_storage_write_result['response']['success'];
B2bking_Price_Storage::flush_write_queue();
// The cart calculation below must run as the target customer, not the admin who saved the prices.
wp_set_current_user( $customer_pricing_storage_ajax_previous_user );
clean_post_cache( $dynamic_product_id );
B2bking_Price_Storage::clear_read_cache( $dynamic_product_id );
$customer_pricing_storage_written_prices = B2bking_Globalhelper::get_user_product_prices( $dynamic_product_id, $dynamic_user_id );
$customer_pricing_storage_written_tiers = B2bking_Globalhelper::get_user_product_tiers( $dynamic_product_id, $dynamic_user_id );
$customer_pricing_storage_raw_meta_count = $wpdb->get_var(
	$wpdb->prepare(
		"SELECT COUNT(*) FROM {$wpdb->postmeta} WHERE post_id = %d AND meta_key IN (%s, %s, %s)",
		$dynamic_product_id,
		'b2bking_regular_price_user_' . $dynamic_user_id,
		'b2bking_sale_price_user_' . $dynamic_user_id,
		'b2bking_product_pricetiers_user_' . $dynamic_user_id
	)
);
codematrix_runtime_assert(
	$customer_pricing_storage_write_success
	&& '55.00' === (string) $customer_pricing_storage_written_prices['regular']
	&& '45.00' === (string) $customer_pricing_storage_written_prices['sale']
	&& '3:40.00;' === (string) $customer_pricing_storage_written_tiers
	&& 0 === (int) $customer_pricing_storage_raw_meta_count,
	'Customer Pricing writes individual prices and tiers into optimized Price Storage and removes bridged postmeta rows'
);
$customer_pricing_storage_write_cart = new WC_Cart();
$customer_pricing_storage_write_product = clone wc_get_product( $dynamic_product_id );
$customer_pricing_storage_write_product->set_price( '55.00' );
$customer_pricing_storage_write_cart->cart_contents = array(
	'ci-customer-price-storage-write-tier' => array(
		'key'          => 'ci-customer-price-storage-write-tier',
		'product_id'   => $dynamic_product_id,
		'variation_id' => 0,
		'quantity'     => 5,
		'data'         => $customer_pricing_storage_write_product,
	),
);
WC()->cart = $customer_pricing_storage_write_cart;
$GLOBALS['b2bking_data'] = array();
$customer_pricing_public->codematrix_b2b_individual_pricing_discount_display_dynamic_price_in_cart( $customer_pricing_storage_write_cart );
$customer_pricing_storage_write_marker = b2bking()->get_global_data( 'custom_set_price', $dynamic_product_id, $dynamic_user_id );
$customer_pricing_storage_write_price = $customer_pricing_public->codematrix_b2b_tiered_pricing_fixed_price(
	'55.00',
	wc_get_product( $dynamic_product_id )
);
codematrix_runtime_assert(
	false === $customer_pricing_storage_write_marker
	&& 40.0 === (float) $customer_pricing_storage_write_price,
	'Customer Pricing cart recalculation uses a tier written after optimized Price Storage was activated'
);
wp_set_current_user( $customer_pricing_import_admin_id );
$customer_pricing_storage_sale_delete_result = $customer_pricing_run_save_action(
	'wp_ajax_b2bking_product_customer_price_save',
	array(
		'security' => $customer_pricing_storage_ajax_nonce,
		'product_id' => $dynamic_product_id,
		'user_id' => $dynamic_user_id,
		'regular' => '55.00',
		'sale' => '',
		'tiers_present' => '1',
		'tiers' => array( array( 'quantity' => '3', 'price' => '40.00' ) ),
	)
);
$customer_pricing_storage_sale_delete_success = isset( $customer_pricing_storage_sale_delete_result['response']['success'] )
	&& true === $customer_pricing_storage_sale_delete_result['response']['success'];
B2bking_Price_Storage::flush_write_queue();
clean_post_cache( $dynamic_product_id );
B2bking_Price_Storage::clear_read_cache( $dynamic_product_id );
$customer_pricing_storage_deleted_prices = B2bking_Globalhelper::get_user_product_prices( $dynamic_product_id, $dynamic_user_id );
codematrix_runtime_assert(
	$customer_pricing_storage_sale_delete_success
	&& '55.00' === (string) $customer_pricing_storage_deleted_prices['regular']
	&& '' === (string) $customer_pricing_storage_deleted_prices['sale'],
	'Customer Pricing removes an individual sale price from optimized Price Storage while preserving the regular price'
	. ' [save_success=' . var_export( $customer_pricing_storage_sale_delete_success, true )
	. '; regular=' . var_export( $customer_pricing_storage_deleted_prices['regular'], true )
	. '; sale=' . var_export( $customer_pricing_storage_deleted_prices['sale'], true )
	. '; raw_sale_meta=' . var_export( get_post_meta( $dynamic_product_id, 'b2bking_sale_price_user_' . $dynamic_user_id, true ), true )
	. '; storage_row=' . var_export( $wpdb->get_row( $wpdb->prepare( 'SELECT regular_price, sale_price, tiers FROM ' . B2bking_Price_Storage::table_name() . ' WHERE product_id = %d AND customer_key = %s', $dynamic_product_id, (string) $dynamic_user_id ), ARRAY_A ), true )
	. '; action_result=' . var_export( $customer_pricing_storage_sale_delete_result, true )
	. ']'
);
$customer_pricing_storage_tier_delete_result = $customer_pricing_run_save_action(
	'wp_ajax_b2bking_product_customer_price_save',
	array(
		'security' => $customer_pricing_storage_ajax_nonce,
		'product_id' => $dynamic_product_id,
		'user_id' => $dynamic_user_id,
		'regular' => '55.00',
		'sale' => '',
		'tiers_present' => '1',
		'tiers' => array(),
	)
);
$customer_pricing_storage_delete_tiers = isset( $customer_pricing_storage_tier_delete_result['response']['success'] )
	&& true === $customer_pricing_storage_tier_delete_result['response']['success'];
clean_post_cache( $dynamic_product_id );
B2bking_Price_Storage::clear_read_cache( $dynamic_product_id );
$customer_pricing_storage_deleted_tiers = B2bking_Globalhelper::get_user_product_tiers( $dynamic_product_id, $dynamic_user_id );
$customer_pricing_storage_tier_meta_count = $wpdb->get_var(
	$wpdb->prepare(
		"SELECT COUNT(*) FROM {$wpdb->postmeta} WHERE post_id = %d AND meta_key = %s",
		$dynamic_product_id,
		'b2bking_product_pricetiers_user_' . $dynamic_user_id
	)
);
codematrix_runtime_assert(
	$customer_pricing_storage_delete_tiers
	&& '' === (string) $customer_pricing_storage_deleted_tiers
	&& '55.00' === (string) $customer_pricing_storage_deleted_prices['regular']
	&& 0 === (int) $customer_pricing_storage_tier_meta_count,
	'Customer Pricing removes individual quantity tiers from optimized Price Storage without disturbing the regular price'
);
$customer_pricing_storage_restore_tiers = B2bking_Globalhelper::set_user_product_tiers(
	$dynamic_product_id,
	$dynamic_user_id,
	array( array( 'quantity' => '3', 'price' => '40.00' ) )
);
B2bking_Price_Storage::flush_write_queue();
wp_set_current_user( $customer_pricing_storage_ajax_previous_user );
clean_post_cache( $dynamic_product_id );
B2bking_Price_Storage::clear_read_cache( $dynamic_product_id );
$customer_pricing_storage_restore = B2bking_Price_Storage_Job::start_restore();
codematrix_runtime_assert( ! is_wp_error( $customer_pricing_storage_restore ), 'Customer Pricing Price Storage restore starts successfully' );
$customer_pricing_storage_reverse_iterations = 0;
while (
	B2bking_Price_Storage::STATE_RESTORING === B2bking_Price_Storage::get_state( true )
	&& $customer_pricing_storage_reverse_iterations < 50
) {
	B2bking_Price_Storage_Job::reverse_batch();
	$customer_pricing_storage_reverse_iterations++;
}
clean_post_cache( $dynamic_product_id );
B2bking_Price_Storage::clear_read_cache( $dynamic_product_id );
$customer_pricing_storage_restored_prices = B2bking_Globalhelper::get_user_product_prices( $dynamic_product_id, $dynamic_user_id );
$customer_pricing_storage_restored_tiers = B2bking_Globalhelper::get_user_product_tiers( $dynamic_product_id, $dynamic_user_id );
codematrix_runtime_assert(
	B2bking_Price_Storage::STATE_STANDARD === B2bking_Price_Storage::get_state( true )
	&& ! B2bking_Price_Storage::table_exists( true )
	&& isset( $customer_pricing_storage_restored_prices['regular'] )
	&& '55.00' === (string) $customer_pricing_storage_restored_prices['regular']
	&& '' === (string) $customer_pricing_storage_restored_prices['sale']
	&& '3:40.00;' === (string) $customer_pricing_storage_restored_tiers,
	'Customer Pricing Price Storage restore returns individual regular price and tiers to standard postmeta'
);
delete_post_meta( $dynamic_product_id, 'b2bking_regular_price_user_' . $dynamic_user_id );
delete_post_meta( $dynamic_product_id, 'b2bking_sale_price_user_' . $dynamic_user_id );
delete_post_meta( $dynamic_product_id, 'b2bking_product_pricetiers_user_' . $dynamic_user_id );
B2bking_Price_Storage::reset_runtime_cache();
if ( $customer_pricing_storage_missing_job === $customer_pricing_storage_previous_job ) {
	delete_option( B2bking_Price_Storage::JOB_OPTION );
} else {
	update_option( B2bking_Price_Storage::JOB_OPTION, $customer_pricing_storage_previous_job );
}
update_option( B2bking_Price_Storage::OPTION, $customer_pricing_storage_previous_config );
B2bking_Price_Storage::reset_runtime_cache();
$GLOBALS['b2bking_data'] = array();
WC()->cart = $customer_pricing_storage_previous_cart;

foreach ( $customer_pricing_variations as $customer_pricing_variation_id ) {
	delete_post_meta( $customer_pricing_variation_id, 'b2bking_sale_product_price_group_' . $dynamic_group_id );
	delete_post_meta( $customer_pricing_variation_id, 'b2bking_product_pricetiers_user_' . $dynamic_user_id );
	wp_delete_post( $customer_pricing_variation_id, true );
}
delete_post_meta( $customer_pricing_parent_id, 'b2bking_tiered_sum_up_variations' );
wp_delete_post( $customer_pricing_parent_id, true );
unset( $GLOBALS['customer_pricing_parent_id'] );

delete_post_meta( $dynamic_product_id, 'b2bking_product_pricetiers_user_' . $dynamic_user_id );
delete_post_meta( $dynamic_product_id, 'b2bking_regular_product_price_group_' . $dynamic_group_id );
delete_post_meta( $dynamic_product_id, 'b2bking_sale_product_price_group_' . $dynamic_group_id );
$GLOBALS['b2bking_data'] = array();
WC()->cart = $previous_customer_pricing_cart;
wp_set_current_user( $previous_customer_pricing_user );


$dynamic_b2c_user_id = wp_insert_user(
	array(
		'user_login' => 'ci_dynamic_rules_b2c',
		'user_pass'  => wp_generate_password(),
		'user_email' => 'ci-dynamic-rules-b2c@example.test',
		'role'       => 'customer',
	)
);
codematrix_runtime_assert( ! is_wp_error( $dynamic_b2c_user_id ), 'Dynamic Rules B2C control customer is created' );
update_user_meta( $dynamic_b2c_user_id, 'b2bking_b2buser', 'no' );

/*
 * Group and B2C percentage tiers must calculate from their own effective base
 * prices and apply the reached quantity tier to the cart price.
 */
$customer_pricing_percentage_product = new WC_Product_Simple();
$customer_pricing_percentage_product->set_name( 'CI Customer Pricing group and B2C percentage tiers' );
$customer_pricing_percentage_product->set_status( 'publish' );
$customer_pricing_percentage_product->set_regular_price( '100.00' );
$customer_pricing_percentage_product->set_price( '100.00' );
$customer_pricing_percentage_product_id = $customer_pricing_percentage_product->save();
codematrix_runtime_assert( $customer_pricing_percentage_product_id > 0, 'Customer Pricing group/B2C percentage-tier product is created' );

$customer_pricing_percentage_previous_mode = get_option( 'b2bking_enter_percentage_tiered_setting', '__codematrix_missing__' );
$customer_pricing_percentage_previous_user = get_current_user_id();
$customer_pricing_percentage_previous_cart = WC()->cart;
update_option( 'b2bking_enter_percentage_tiered_setting', 1 );
update_post_meta( $customer_pricing_percentage_product_id, 'b2bking_regular_product_price_group_' . $dynamic_group_id, '80.00' );
update_post_meta( $customer_pricing_percentage_product_id, 'b2bking_product_pricetiers_group_' . $dynamic_group_id, '5:25;' );
update_post_meta( $customer_pricing_percentage_product_id, 'b2bking_product_pricetiers_group_b2c', '5:10;' );

$customer_pricing_percentage_cart = new WC_Cart();
$customer_pricing_percentage_cart_product = clone wc_get_product( $customer_pricing_percentage_product_id );
$customer_pricing_percentage_cart->cart_contents = array(
	'ci-customer-percentage-tier' => array(
		'key'          => 'ci-customer-percentage-tier',
		'product_id'   => $customer_pricing_percentage_product_id,
		'variation_id' => 0,
		'quantity'     => 5,
		'data'         => $customer_pricing_percentage_cart_product,
	),
);
WC()->cart = $customer_pricing_percentage_cart;

wp_set_current_user( $dynamic_user_id );
$GLOBALS['b2bking_data'] = array();
$customer_pricing_public = new B2bking_Public();
$customer_pricing_group_percentage_price = $customer_pricing_public->codematrix_b2b_tiered_pricing_fixed_price(
	'80.00',
	wc_get_product( $customer_pricing_percentage_product_id )
);
codematrix_runtime_assert(
	60.0 === (float) $customer_pricing_group_percentage_price,
	'Customer Pricing B2B group percentage tier uses the group regular price 80.00 as its base and applies 25 percent at quantity 5; actual: ' . wp_json_encode( $customer_pricing_group_percentage_price )
);

$customer_pricing_percentage_previous_discount_option = get_option( 'b2bking_show_discount_in_table_setting', '__codematrix_missing__' );
$customer_pricing_percentage_previous_post = isset( $GLOBALS['post'] ) ? $GLOBALS['post'] : null;
update_option( 'b2bking_show_discount_in_table_setting', 1 );
update_post_meta( $customer_pricing_percentage_product_id, 'b2bking_sale_product_price_group_' . $dynamic_group_id, '70.00' );
$GLOBALS['post'] = get_post( $customer_pricing_percentage_product_id );
ob_start();
B2bking_Public::codematrix_b2b_show_tiered_pricing_table( $customer_pricing_percentage_product_id );
$customer_pricing_group_sale_table_html = ob_get_clean();
codematrix_runtime_assert(
	false !== strpos( $customer_pricing_group_sale_table_html, '25%' )
	&& false === strpos( $customer_pricing_group_sale_table_html, '34%' ),
	'Customer Pricing group percentage tier table calculates the discount from the group sale price 70.00, not the group regular price 80.00'
);
$GLOBALS['b2bking_data'] = array();
$customer_pricing_group_sale_cart_price = $customer_pricing_public->codematrix_b2b_tiered_pricing_fixed_price(
	'80.00',
	wc_get_product( $customer_pricing_percentage_product_id )
);
codematrix_runtime_assert(
	52.5 === (float) $customer_pricing_group_sale_cart_price,
	'Customer Pricing applies the 25 percent group tier to the group sale price 70.00 in the cart; actual: ' . wp_json_encode( $customer_pricing_group_sale_cart_price )
);
delete_post_meta( $customer_pricing_percentage_product_id, 'b2bking_sale_product_price_group_' . $dynamic_group_id );

/*
 * An individual customer's own sale price is the base for percentage tiers,
 * even when the underlying WooCommerce product is not on sale.
 */
update_post_meta( $customer_pricing_percentage_product_id, 'b2bking_regular_price_user_' . $dynamic_user_id, '80.00' );
update_post_meta( $customer_pricing_percentage_product_id, 'b2bking_sale_price_user_' . $dynamic_user_id, '70.00' );
update_post_meta( $customer_pricing_percentage_product_id, 'b2bking_product_pricetiers_user_' . $dynamic_user_id, '5:25;' );
$GLOBALS['b2bking_data'] = array();
add_filter( 'disable_multirun_check_tables', '__return_true' );
ob_start();
B2bking_Public::codematrix_b2b_show_tiered_pricing_table( $customer_pricing_percentage_product_id );
$customer_pricing_individual_sale_table_html = ob_get_clean();
remove_filter( 'disable_multirun_check_tables', '__return_true' );
codematrix_runtime_assert(
	false !== strpos( $customer_pricing_individual_sale_table_html, '25%' )
	&& false === strpos( $customer_pricing_individual_sale_table_html, '34%' ),
	'Customer Pricing individual percentage tier table calculates the discount from the individual sale price 70.00, not the individual regular price 80.00'
);
$GLOBALS['b2bking_data'] = array();
$customer_pricing_individual_sale_cart_price = $customer_pricing_public->codematrix_b2b_tiered_pricing_fixed_price(
	'80.00',
	wc_get_product( $customer_pricing_percentage_product_id )
);
codematrix_runtime_assert(
	52.5 === (float) $customer_pricing_individual_sale_cart_price,
	'Customer Pricing applies the 25 percent individual tier to the individual sale price 70.00 in the cart; actual: ' . wp_json_encode( $customer_pricing_individual_sale_cart_price )
);
delete_post_meta( $customer_pricing_percentage_product_id, 'b2bking_regular_price_user_' . $dynamic_user_id );
$GLOBALS['b2bking_data'] = array();
ob_start();
B2bking_Public::codematrix_b2b_show_tiered_pricing_table( $customer_pricing_percentage_product_id );
$customer_pricing_sale_only_table_html = ob_get_clean();
codematrix_runtime_assert(
	false !== strpos( $customer_pricing_sale_only_table_html, '25%' )
	&& false === strpos( $customer_pricing_sale_only_table_html, '34%' ),
	'Customer Pricing individual sale-only price remains the percentage-tier base when no individual regular price is configured'
);
delete_post_meta( $customer_pricing_percentage_product_id, 'b2bking_sale_price_user_' . $dynamic_user_id );
delete_post_meta( $customer_pricing_percentage_product_id, 'b2bking_product_pricetiers_user_' . $dynamic_user_id );
if ( null === $customer_pricing_percentage_previous_post ) {
	unset( $GLOBALS['post'] );
} else {
	$GLOBALS['post'] = $customer_pricing_percentage_previous_post;
}
if ( '__codematrix_missing__' === $customer_pricing_percentage_previous_discount_option ) {
	delete_option( 'b2bking_show_discount_in_table_setting' );
} else {
	update_option( 'b2bking_show_discount_in_table_setting', $customer_pricing_percentage_previous_discount_option );
}

/*
 * Group sale-price percentage discounts must use the variation's own group
 * sale price as the visible discount base, just as they do for simple products.
 */
$customer_pricing_percentage_variation = new WC_Product_Variation();
$customer_pricing_percentage_variation->set_parent_id( $customer_pricing_parent_id );
$customer_pricing_percentage_variation->set_regular_price( '100.00' );
$customer_pricing_percentage_variation->set_price( '100.00' );
$customer_pricing_percentage_variation->set_stock_status( 'instock' );
$customer_pricing_percentage_variation_id = $customer_pricing_percentage_variation->save();
codematrix_runtime_assert( $customer_pricing_percentage_variation_id > 0, 'Customer Pricing group sale percentage-tier variation is created' );
update_post_meta( $customer_pricing_percentage_variation_id, 'b2bking_regular_product_price_group_' . $dynamic_group_id, '80.00' );
update_post_meta( $customer_pricing_percentage_variation_id, 'b2bking_sale_product_price_group_' . $dynamic_group_id, '70.00' );
update_post_meta( $customer_pricing_percentage_variation_id, 'b2bking_product_pricetiers_group_' . $dynamic_group_id, '5:25;' );
$customer_pricing_variation_previous_discount_option = get_option( 'b2bking_show_discount_in_table_setting', '__codematrix_missing__' );
$customer_pricing_variation_previous_post = isset( $GLOBALS['post'] ) ? $GLOBALS['post'] : null;
$customer_pricing_variation_previous_query = isset( $GLOBALS['wp_query'] ) ? $GLOBALS['wp_query'] : null;
update_option( 'b2bking_show_discount_in_table_setting', 1 );
$GLOBALS['post'] = get_post( $customer_pricing_parent_id );
$GLOBALS['wp_query'] = new WP_Query( array( 'post_type' => 'product', 'p' => $customer_pricing_parent_id ) );
$GLOBALS['b2bking_data'] = array();
$customer_pricing_variation_table_result = B2bking_Public::codematrix_b2b_show_tiered_pricing_table_variation(
	array( 'availability_html' => '<p class="stock in-stock">In stock</p>' ),
	wc_get_product( $customer_pricing_parent_id ),
	wc_get_product( $customer_pricing_percentage_variation_id )
);
$customer_pricing_variation_table_html = $customer_pricing_variation_table_result['availability_html'];
codematrix_runtime_assert(
	false !== strpos( $customer_pricing_variation_table_html, '25%' )
	&& false === strpos( $customer_pricing_variation_table_html, '34%' ),
	'Customer Pricing variation percentage tier table calculates the discount from group sale price 70.00, not group regular price 80.00'
);

/*
 * Verify the resulting cart unit price, not only the rendered percentage,
 * for group and individual sale-price tiers on a variation.
 */
$customer_pricing_variation_cart_previous = WC()->cart;
$customer_pricing_variation_cart = new WC_Cart();
$customer_pricing_variation_cart_product = wc_get_product( $customer_pricing_percentage_variation_id );
$customer_pricing_variation_cart->cart_contents = array(
	'ci-customer-group-sale-variation' => array(
		'key'          => 'ci-customer-group-sale-variation',
		'product_id'   => $customer_pricing_parent_id,
		'variation_id' => $customer_pricing_percentage_variation_id,
		'quantity'     => 5,
		'data'         => $customer_pricing_variation_cart_product,
		'variation'    => array(),
	),
);
WC()->cart = $customer_pricing_variation_cart;
$GLOBALS['b2bking_data'] = array();
$customer_pricing_group_sale_variation_cart_price = $customer_pricing_public->codematrix_b2b_tiered_pricing_fixed_price(
	'80.00',
	$customer_pricing_variation_cart_product
);
codematrix_runtime_assert(
	52.5 === (float) $customer_pricing_group_sale_variation_cart_price,
	'Customer Pricing applies the 25 percent group tier to variation group sale price 70.00 in the cart; actual: ' . wp_json_encode( $customer_pricing_group_sale_variation_cart_price )
);

/*
 * An individual variation sale price must also be used as the base for
 * percentage tiers when the underlying WooCommerce variation is not on sale.
 */
update_post_meta( $customer_pricing_percentage_variation_id, 'b2bking_regular_price_user_' . $dynamic_user_id, '80.00' );
update_post_meta( $customer_pricing_percentage_variation_id, 'b2bking_sale_price_user_' . $dynamic_user_id, '70.00' );
update_post_meta( $customer_pricing_percentage_variation_id, 'b2bking_product_pricetiers_user_' . $dynamic_user_id, '5:25;' );
$GLOBALS['b2bking_data'] = array();
$customer_pricing_individual_variation_table_result = B2bking_Public::codematrix_b2b_show_tiered_pricing_table_variation(
	array( 'availability_html' => '<p class="stock in-stock">In stock</p>' ),
	wc_get_product( $customer_pricing_parent_id ),
	wc_get_product( $customer_pricing_percentage_variation_id )
);
$customer_pricing_individual_variation_table_html = $customer_pricing_individual_variation_table_result['availability_html'];
codematrix_runtime_assert(
	false !== strpos( $customer_pricing_individual_variation_table_html, '25%' )
	&& false === strpos( $customer_pricing_individual_variation_table_html, '34%' ),
	'Customer Pricing individual variation percentage tier table calculates the discount from individual sale price 70.00, not individual regular price 80.00'
);
$GLOBALS['b2bking_data'] = array();
$customer_pricing_individual_sale_variation_cart_price = $customer_pricing_public->codematrix_b2b_tiered_pricing_fixed_price(
	'80.00',
	$customer_pricing_variation_cart_product
);
codematrix_runtime_assert(
	52.5 === (float) $customer_pricing_individual_sale_variation_cart_price,
	'Customer Pricing applies the 25 percent individual tier to variation individual sale price 70.00 in the cart; actual: ' . wp_json_encode( $customer_pricing_individual_sale_variation_cart_price )
);
delete_post_meta( $customer_pricing_percentage_variation_id, 'b2bking_regular_price_user_' . $dynamic_user_id );
$GLOBALS['b2bking_data'] = array();
$customer_pricing_individual_sale_only_variation_result = B2bking_Public::codematrix_b2b_show_tiered_pricing_table_variation(
	array( 'availability_html' => '<p class="stock in-stock">In stock</p>' ),
	wc_get_product( $customer_pricing_parent_id ),
	wc_get_product( $customer_pricing_percentage_variation_id )
);
$customer_pricing_individual_sale_only_variation_html = $customer_pricing_individual_sale_only_variation_result['availability_html'];
codematrix_runtime_assert(
	false !== strpos( $customer_pricing_individual_sale_only_variation_html, '25%' )
	&& false === strpos( $customer_pricing_individual_sale_only_variation_html, '34%' ),
	'Customer Pricing individual variation sale-only price remains the percentage-tier base when no individual regular price is configured'
);
$GLOBALS['b2bking_data'] = array();
$customer_pricing_individual_sale_only_variation_cart_price = $customer_pricing_public->codematrix_b2b_tiered_pricing_fixed_price(
	'80.00',
	$customer_pricing_variation_cart_product
);
codematrix_runtime_assert(
	52.5 === (float) $customer_pricing_individual_sale_only_variation_cart_price,
	'Customer Pricing applies the 25 percent individual tier to variation individual sale-only price 70.00 in the cart; actual: ' . wp_json_encode( $customer_pricing_individual_sale_only_variation_cart_price )
);
WC()->cart = $customer_pricing_variation_cart_previous;
delete_post_meta( $customer_pricing_percentage_variation_id, 'b2bking_sale_price_user_' . $dynamic_user_id );
delete_post_meta( $customer_pricing_percentage_variation_id, 'b2bking_product_pricetiers_user_' . $dynamic_user_id );

wp_delete_post( $customer_pricing_percentage_variation_id, true );
if ( null === $customer_pricing_variation_previous_post ) {
	unset( $GLOBALS['post'] );
} else {
	$GLOBALS['post'] = $customer_pricing_variation_previous_post;
}
if ( null === $customer_pricing_variation_previous_query ) {
	unset( $GLOBALS['wp_query'] );
} else {
	$GLOBALS['wp_query'] = $customer_pricing_variation_previous_query;
}
if ( '__codematrix_missing__' === $customer_pricing_variation_previous_discount_option ) {
	delete_option( 'b2bking_show_discount_in_table_setting' );
} else {
	update_option( 'b2bking_show_discount_in_table_setting', $customer_pricing_variation_previous_discount_option );
}

wp_set_current_user( $dynamic_b2c_user_id );
$GLOBALS['b2bking_data'] = array();
$customer_pricing_b2c_percentage_price = $customer_pricing_public->codematrix_b2b_tiered_pricing_fixed_price(
	'100.00',
	wc_get_product( $customer_pricing_percentage_product_id )
);
codematrix_runtime_assert(
	90.0 === (float) $customer_pricing_b2c_percentage_price,
	'Customer Pricing B2C percentage tier uses the regular product price 100.00 as its base and applies 10 percent at quantity 5; actual: ' . wp_json_encode( $customer_pricing_b2c_percentage_price )
);

WC()->cart = $customer_pricing_percentage_previous_cart;
wp_set_current_user( $customer_pricing_percentage_previous_user );
$GLOBALS['b2bking_data'] = array();
if ( '__codematrix_missing__' === $customer_pricing_percentage_previous_mode ) {
	delete_option( 'b2bking_enter_percentage_tiered_setting' );
} else {
	update_option( 'b2bking_enter_percentage_tiered_setting', $customer_pricing_percentage_previous_mode );
}
wp_delete_post( $customer_pricing_percentage_product_id, true );

$GLOBALS['b2bking_data'] = array();
wp_set_current_user( $dynamic_b2c_user_id );
$dynamic_b2c_price = wc_get_product( $dynamic_product_id )->get_price();
codematrix_runtime_assert( 100.0 === (float) $dynamic_b2c_price, 'Dynamic Rules fixed-price rule does not change the price for a customer outside the selected B2B group' );
$unpurchase_rule_id = wp_insert_post(
	array(
		'post_type'   => 'b2bking_rule',
		'post_status' => 'publish',
		'post_title'  => 'CI Dynamic Rules unpurchasable',
	)
);
codematrix_runtime_assert( $unpurchase_rule_id > 0, 'Dynamic Rules unpurchasable rule is created' );
update_post_meta( $unpurchase_rule_id, 'b2bking_rule_what', 'unpurchasable' );
update_post_meta( $unpurchase_rule_id, 'b2bking_rule_applies', 'product_' . $dynamic_product_id );
update_post_meta( $unpurchase_rule_id, 'b2bking_rule_who', 'group_' . $dynamic_group_id );
update_post_meta( $unpurchase_rule_id, 'b2bking_rule_conditions', '' );
update_option(
	'b2bking_have_unpurchasable_rules_list_ids_elements',
	array( 'group_' . $dynamic_group_id => array( $unpurchase_rule_id ) )
);
update_option( 'b2bking_have_unpurchasable_rules_list_ids', (string) $unpurchase_rule_id );

$dynamic_purchasable_filter = static function ( $purchasable, $product ) {
	return B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_unpurchasable_disable_purchasable( $purchasable, $product );
};
add_filter( 'woocommerce_is_purchasable', $dynamic_purchasable_filter, 9999, 2 );
$GLOBALS['b2bking_data'] = array();
wp_set_current_user( $dynamic_user_id );
$dynamic_b2b_purchasable = wc_get_product( $dynamic_product_id )->is_purchasable();
codematrix_runtime_assert( false === $dynamic_b2b_purchasable, 'Dynamic Rules unpurchasable rule blocks purchase for the eligible B2B group' );

$GLOBALS['b2bking_data'] = array();
wp_set_current_user( $dynamic_b2c_user_id );
$dynamic_b2c_purchasable = wc_get_product( $dynamic_product_id )->is_purchasable();
codematrix_runtime_assert( true === $dynamic_b2c_purchasable, 'Dynamic Rules unpurchasable rule leaves the product purchasable for a customer outside the selected B2B group' );
remove_filter( 'woocommerce_is_purchasable', $dynamic_purchasable_filter, 9999 );

$cart_discount_rule_id = wp_insert_post(
	array(
		'post_type'   => 'b2bking_rule',
		'post_status' => 'publish',
		'post_title'  => 'CI Dynamic Rules cart discount',
	)
);
codematrix_runtime_assert( $cart_discount_rule_id > 0, 'Dynamic Rules cart-discount rule is created' );
update_post_meta( $cart_discount_rule_id, 'b2bking_rule_what', 'discount_percentage' );
update_post_meta( $cart_discount_rule_id, 'b2bking_rule_applies', 'cart_total' );
update_post_meta( $cart_discount_rule_id, 'b2bking_rule_who', 'group_' . $dynamic_group_id );
update_post_meta( $cart_discount_rule_id, 'b2bking_rule_howmuch', '10' );
update_post_meta( $cart_discount_rule_id, 'b2bking_rule_discountname', 'CI B2B cart discount' );
update_post_meta( $cart_discount_rule_id, 'b2bking_rule_conditions', '' );
update_option( 'b2bking_have_discount_rules_list_ids', (string) $cart_discount_rule_id );

$dynamic_cart = new WC_Cart();
codematrix_runtime_assert( $dynamic_cart->add_to_cart( $dynamic_product_id, 2 ), 'Dynamic Rules cart-discount product is added to the test cart' );
WC()->cart = $dynamic_cart;
$GLOBALS['b2bking_data'] = array();
wp_set_current_user( $dynamic_user_id );
B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_cart_discount( $dynamic_cart );
$dynamic_b2b_fees = $dynamic_cart->get_fees();
$dynamic_b2b_discount_fee = null;
foreach ( $dynamic_b2b_fees as $dynamic_fee ) {
	if ( 'CI B2B cart discount' === $dynamic_fee->name ) {
		$dynamic_b2b_discount_fee = (float) $dynamic_fee->amount;
		break;
	}
}
codematrix_runtime_assert( -20.0 === $dynamic_b2b_discount_fee, 'Dynamic Rules cart-total percentage discount applies a -20.00 fee to the eligible B2B cart subtotal of 200.00' );

/*
 * Complete-scope quantity conditions are cart-dependent. The cached rule
 * list must retain user-eligible rules and evaluate the condition against
 * each current cart rather than persisting a previous cart's pass/fail result.
 */
update_post_meta( $cart_discount_rule_id, 'b2bking_rule_conditions', 'selected_products_total_quantity;greater;1' );
$dynamic_cart_condition_pass = new WC_Cart();
codematrix_runtime_assert( $dynamic_cart_condition_pass->add_to_cart( $dynamic_product_id, 2 ), 'Dynamic Rules condition-pass cart is created with quantity 2' );
WC()->cart = $dynamic_cart_condition_pass;
$GLOBALS['b2bking_data'] = array();
codematrix_runtime_assert(
	2.0 === B2bking_Dynamic_Rule_Conditions::get_applicable_products_total_quantity( $cart_discount_rule_id ),
	'Dynamic Rules complete-scope quantity evaluator reads quantity 2 from the current cart'
);
codematrix_runtime_assert(
	array( $cart_discount_rule_id ) === B2bking_Dynamic_Rule_Conditions::filter_rules( array( $cart_discount_rule_id ) ),
	'Dynamic Rules complete-scope condition filter retains the cart-total rule when quantity 2 is greater than 1'
);
$condition_pass_expected_fee = -round( 0.1 * (float) $dynamic_cart_condition_pass->get_subtotal(), wc_get_price_decimals() );
B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_cart_discount( $dynamic_cart_condition_pass );
$condition_pass_fee = null;
foreach ( $dynamic_cart_condition_pass->get_fees() as $dynamic_fee ) {
	if ( 'CI B2B cart discount' === $dynamic_fee->name ) {
		$condition_pass_fee = (float) $dynamic_fee->amount;
		break;
	}
}
codematrix_runtime_assert( null !== $condition_pass_fee && abs( $condition_pass_expected_fee - $condition_pass_fee ) < 0.00001, 'Dynamic Rules complete-scope quantity condition applies the configured 10 percent discount to the current cart subtotal' );

$dynamic_cart_condition_fail = new WC_Cart();
codematrix_runtime_assert( $dynamic_cart_condition_fail->add_to_cart( $dynamic_product_id, 1 ), 'Dynamic Rules condition-fail cart is created with quantity 1' );
WC()->cart = $dynamic_cart_condition_fail;
$GLOBALS['b2bking_data'] = array();
B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_cart_discount( $dynamic_cart_condition_fail );
$condition_fail_fee_found = false;
foreach ( $dynamic_cart_condition_fail->get_fees() as $dynamic_fee ) {
	if ( 'CI B2B cart discount' === $dynamic_fee->name ) {
		$condition_fail_fee_found = true;
		break;
	}
}
codematrix_runtime_assert( false === $condition_fail_fee_found, 'Dynamic Rules re-evaluates cached cart-total rule conditions and rejects quantity 1 after a prior passing cart' );

$dynamic_cart_condition_restore = new WC_Cart();
codematrix_runtime_assert( $dynamic_cart_condition_restore->add_to_cart( $dynamic_product_id, 2 ), 'Dynamic Rules condition-restore cart is created with quantity 2' );
WC()->cart = $dynamic_cart_condition_restore;
$GLOBALS['b2bking_data'] = array();
B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_cart_discount( $dynamic_cart_condition_restore );
$condition_restore_fee_found = false;
foreach ( $dynamic_cart_condition_restore->get_fees() as $dynamic_fee ) {
	if ( 'CI B2B cart discount' === $dynamic_fee->name ) {
		$condition_restore_fee_found = true;
		break;
	}
}
codematrix_runtime_assert( true === $condition_restore_fee_found, 'Dynamic Rules restores a previously rejected cached cart-total rule when the current cart condition passes again' );
update_post_meta( $cart_discount_rule_id, 'b2bking_rule_conditions', '' );

$dynamic_b2c_cart = new WC_Cart();
codematrix_runtime_assert( $dynamic_b2c_cart->add_to_cart( $dynamic_product_id, 2 ), 'Dynamic Rules B2C control product is added to the test cart' );
WC()->cart = $dynamic_b2c_cart;
$GLOBALS['b2bking_data'] = array();
wp_set_current_user( $dynamic_b2c_user_id );
B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_cart_discount( $dynamic_b2c_cart );
$dynamic_b2c_fees = $dynamic_b2c_cart->get_fees();
$dynamic_b2c_discount_found = false;
foreach ( $dynamic_b2c_fees as $dynamic_fee ) {
	if ( 'CI B2B cart discount' === $dynamic_fee->name ) {
		$dynamic_b2c_discount_found = true;
		break;
	}
}
codematrix_runtime_assert( false === $dynamic_b2c_discount_found, 'Dynamic Rules cart-total discount is not applied outside the selected B2B group' );
// Product discount conditions must aggregate quantities across duplicate cart lines
// for the targeted product, without counting unrelated cart items.
$duplicate_discount_product = new WC_Product_Simple();
$duplicate_discount_product->set_name( 'CI Dynamic Rules duplicate-line discount product' );
$duplicate_discount_product->set_status( 'publish' );
$duplicate_discount_product->set_regular_price( '20.00' );
$duplicate_discount_product->set_price( '20.00' );
$duplicate_discount_product_id = $duplicate_discount_product->save();
$duplicate_discount_unrelated = new WC_Product_Simple();
$duplicate_discount_unrelated->set_name( 'CI Dynamic Rules unrelated discount product' );
$duplicate_discount_unrelated->set_status( 'publish' );
$duplicate_discount_unrelated->set_regular_price( '7.00' );
$duplicate_discount_unrelated->set_price( '7.00' );
$duplicate_discount_unrelated_id = $duplicate_discount_unrelated->save();
codematrix_runtime_assert(
	$duplicate_discount_product_id > 0 && $duplicate_discount_unrelated_id > 0,
	'Dynamic Rules duplicate-line product-discount fixtures are created'
);
$duplicate_product_discount_rule_id = wp_insert_post(
	array(
		'post_type'   => 'b2bking_rule',
		'post_status' => 'publish',
		'post_title'  => 'CI Dynamic Rules duplicate-line product discount',
	)
);
codematrix_runtime_assert(
	$duplicate_product_discount_rule_id > 0,
	'Dynamic Rules duplicate-line product-discount rule is created'
);
update_post_meta( $duplicate_product_discount_rule_id, 'b2bking_rule_what', 'discount_percentage' );
update_post_meta( $duplicate_product_discount_rule_id, 'b2bking_rule_applies', 'product_' . $duplicate_discount_product_id );
update_post_meta( $duplicate_product_discount_rule_id, 'b2bking_rule_who', 'group_' . $dynamic_group_id );
update_post_meta( $duplicate_product_discount_rule_id, 'b2bking_rule_howmuch', '10' );
update_post_meta( $duplicate_product_discount_rule_id, 'b2bking_rule_discountname', 'CI Duplicate-line product discount' );
update_post_meta( $duplicate_product_discount_rule_id, 'b2bking_rule_conditions', 'product_quantity;equal;5' );
$previous_discount_rule_ids = get_option( 'b2bking_have_discount_rules_list_ids', '' );
$discount_rule_ids_with_product = array_filter(
	array_map( 'absint', explode( ',', (string) $previous_discount_rule_ids ) )
);
$discount_rule_ids_with_product[] = $duplicate_product_discount_rule_id;
update_option( 'b2bking_have_discount_rules_list_ids', implode( ',', array_unique( $discount_rule_ids_with_product ) ) );
$pre_duplicate_product_discount_cart = WC()->cart;
$pre_duplicate_product_discount_user_id = get_current_user_id();
$duplicate_product_discount_cart = new WC_Cart();
codematrix_runtime_assert(
	$duplicate_product_discount_cart->add_to_cart( $duplicate_discount_product_id, 2, 0, array(), array( 'ci_duplicate_line' => 'first' ) )
	&& $duplicate_product_discount_cart->add_to_cart( $duplicate_discount_product_id, 3, 0, array(), array( 'ci_duplicate_line' => 'second' ) )
	&& $duplicate_product_discount_cart->add_to_cart( $duplicate_discount_unrelated_id, 10 ),
	'Dynamic Rules product-discount cart contains duplicate target lines and an unrelated product line'
);
WC()->cart = $duplicate_product_discount_cart;
$duplicate_product_discount_cart->calculate_totals();
$GLOBALS['b2bking_data'] = array();
wp_set_current_user( $dynamic_user_id );
B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_cart_discount( $duplicate_product_discount_cart );
$duplicate_product_discount_fee = null;
foreach ( $duplicate_product_discount_cart->get_fees() as $dynamic_fee ) {
	if ( 'CI Duplicate-line product discount' === $dynamic_fee->name ) {
		$duplicate_product_discount_fee = (float) $dynamic_fee->amount;
		break;
	}
}
codematrix_runtime_assert(
	-10.0 === $duplicate_product_discount_fee,
	'Product discount condition aggregates target quantities 2 + 3 across duplicate cart lines and excludes the unrelated product subtotal'
);
update_post_meta( $duplicate_product_discount_rule_id, 'b2bking_rule_conditions', 'product_quantity;equal;6' );
$duplicate_product_discount_negative_cart = new WC_Cart();
$duplicate_product_discount_negative_cart->add_to_cart( $duplicate_discount_product_id, 2, 0, array(), array( 'ci_duplicate_line' => 'first' ) );
$duplicate_product_discount_negative_cart->add_to_cart( $duplicate_discount_product_id, 3, 0, array(), array( 'ci_duplicate_line' => 'second' ) );
WC()->cart = $duplicate_product_discount_negative_cart;
$duplicate_product_discount_negative_cart->calculate_totals();
$GLOBALS['b2bking_data'] = array();
B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_cart_discount( $duplicate_product_discount_negative_cart );
$duplicate_product_discount_unexpected = false;
foreach ( $duplicate_product_discount_negative_cart->get_fees() as $dynamic_fee ) {
	if ( 'CI Duplicate-line product discount' === $dynamic_fee->name ) {
		$duplicate_product_discount_unexpected = true;
		break;
	}
}
codematrix_runtime_assert(
	false === $duplicate_product_discount_unexpected,
	'Product discount condition rejects a duplicate-line aggregate below the configured exact threshold'
);
update_option( 'b2bking_have_discount_rules_list_ids', $previous_discount_rule_ids );
WC()->cart = $pre_duplicate_product_discount_cart;
$GLOBALS['b2bking_data'] = array();
wp_set_current_user( $pre_duplicate_product_discount_user_id );
wp_delete_post( $duplicate_product_discount_rule_id, true );
wp_delete_post( $duplicate_discount_product_id, true );
wp_delete_post( $duplicate_discount_unrelated_id, true );

// Fixed-price product rules must aggregate quantities across duplicate cart lines
// for the product being priced, without counting unrelated products.
$duplicate_fixed_price_product = new WC_Product_Simple();
$duplicate_fixed_price_product->set_name( 'CI Dynamic Rules duplicate-line fixed-price product' );
$duplicate_fixed_price_product->set_status( 'publish' );
$duplicate_fixed_price_product->set_regular_price( '100.00' );
$duplicate_fixed_price_product->set_price( '100.00' );
$duplicate_fixed_price_product_id = $duplicate_fixed_price_product->save();
$duplicate_fixed_price_unrelated = new WC_Product_Simple();
$duplicate_fixed_price_unrelated->set_name( 'CI Dynamic Rules unrelated fixed-price product' );
$duplicate_fixed_price_unrelated->set_status( 'publish' );
$duplicate_fixed_price_unrelated->set_regular_price( '9.00' );
$duplicate_fixed_price_unrelated->set_price( '9.00' );
$duplicate_fixed_price_unrelated_id = $duplicate_fixed_price_unrelated->save();
codematrix_runtime_assert(
	$duplicate_fixed_price_product_id > 0 && $duplicate_fixed_price_unrelated_id > 0,
	'Dynamic Rules duplicate-line fixed-price fixtures are created'
);
$duplicate_fixed_price_rule_id = wp_insert_post(
	array(
		'post_type'   => 'b2bking_rule',
		'post_status' => 'publish',
		'post_title'  => 'CI Dynamic Rules duplicate-line fixed price',
	)
);
codematrix_runtime_assert(
	$duplicate_fixed_price_rule_id > 0,
	'Dynamic Rules duplicate-line fixed-price rule is created'
);
update_post_meta( $duplicate_fixed_price_rule_id, 'b2bking_rule_what', 'fixed_price' );
update_post_meta( $duplicate_fixed_price_rule_id, 'b2bking_rule_applies', 'product_' . $duplicate_fixed_price_product_id );
update_post_meta( $duplicate_fixed_price_rule_id, 'b2bking_rule_who', 'group_' . $dynamic_group_id );
update_post_meta( $duplicate_fixed_price_rule_id, 'b2bking_rule_howmuch', '55.00' );
update_post_meta( $duplicate_fixed_price_rule_id, 'b2bking_rule_conditions', 'product_quantity;equal;5' );
$previous_fixed_rule_ids = get_option( 'b2bking_have_fixed_price_rules_list_ids', '' );
$previous_fixed_rule_elements = get_option( 'b2bking_have_fixed_price_rules_list_ids_elements', array() );
$fixed_rule_ids_for_test = array_filter( array_map( 'absint', explode( ',', (string) $previous_fixed_rule_ids ) ) );
$fixed_rule_ids_for_test[] = $duplicate_fixed_price_rule_id;
update_option( 'b2bking_have_fixed_price_rules_list_ids', implode( ',', array_unique( $fixed_rule_ids_for_test ) ) );
update_option(
	'b2bking_have_fixed_price_rules_list_ids_elements',
	array( 'group_' . $dynamic_group_id => array( $dynamic_rule_id, $duplicate_fixed_price_rule_id ) )
);
$pre_duplicate_fixed_price_cart = WC()->cart;
$pre_duplicate_fixed_price_user_id = get_current_user_id();
$duplicate_fixed_price_cart = new WC_Cart();
WC()->cart = $duplicate_fixed_price_cart;
wp_set_current_user( $dynamic_user_id );
codematrix_runtime_assert(
	$duplicate_fixed_price_cart->add_to_cart( $duplicate_fixed_price_product_id, 2, 0, array(), array( 'ci_fixed_line' => 'first' ) )
	&& $duplicate_fixed_price_cart->add_to_cart( $duplicate_fixed_price_product_id, 3, 0, array(), array( 'ci_fixed_line' => 'second' ) )
	&& $duplicate_fixed_price_cart->add_to_cart( $duplicate_fixed_price_unrelated_id, 10 ),
	'Dynamic Rules fixed-price cart contains duplicate target lines and an unrelated product line'
);
$duplicate_fixed_price_cart->calculate_totals();
$GLOBALS['b2bking_data'] = array();
$duplicate_fixed_price_result = wc_get_product( $duplicate_fixed_price_product_id )->get_price();
codematrix_runtime_assert(
	55.0 === (float) $duplicate_fixed_price_result,
	'Fixed-price condition aggregates target quantities 2 + 3 across duplicate cart lines and excludes the unrelated product'
);
update_option( 'b2bking_have_fixed_price_rules_list_ids', $previous_fixed_rule_ids );
update_option( 'b2bking_have_fixed_price_rules_list_ids_elements', $previous_fixed_rule_elements );
WC()->cart = $pre_duplicate_fixed_price_cart;
$GLOBALS['b2bking_data'] = array();
wp_set_current_user( $pre_duplicate_fixed_price_user_id );
wp_delete_post( $duplicate_fixed_price_rule_id, true );
wp_delete_post( $duplicate_fixed_price_product_id, true );
wp_delete_post( $duplicate_fixed_price_unrelated_id, true );

// Required Multiple multiple-product conditions must sum duplicate lines for
// the selected product, rather than using only the first matching cart line.
$duplicate_required_multiple_product = new WC_Product_Simple();
$duplicate_required_multiple_product->set_name( 'CI Required Multiple duplicate-line product' );
$duplicate_required_multiple_product->set_status( 'publish' );
$duplicate_required_multiple_product->set_regular_price( '30.00' );
$duplicate_required_multiple_product->set_price( '30.00' );
$duplicate_required_multiple_product_id = $duplicate_required_multiple_product->save();
$duplicate_required_multiple_unrelated = new WC_Product_Simple();
$duplicate_required_multiple_unrelated->set_name( 'CI Required Multiple unrelated product' );
$duplicate_required_multiple_unrelated->set_status( 'publish' );
$duplicate_required_multiple_unrelated->set_regular_price( '8.00' );
$duplicate_required_multiple_unrelated->set_price( '8.00' );
$duplicate_required_multiple_unrelated_id = $duplicate_required_multiple_unrelated->save();
codematrix_runtime_assert(
	$duplicate_required_multiple_product_id > 0 && $duplicate_required_multiple_unrelated_id > 0,
	'Required Multiple duplicate-line fixtures are created'
);
$duplicate_required_multiple_rule_id = wp_insert_post(
	array(
		'post_type'   => 'b2bking_rule',
		'post_status' => 'publish',
		'post_title'  => 'CI Required Multiple duplicate-line quantity condition',
	)
);
codematrix_runtime_assert(
	$duplicate_required_multiple_rule_id > 0,
	'Required Multiple duplicate-line rule is created'
);
update_post_meta( $duplicate_required_multiple_rule_id, 'b2bking_rule_what', 'required_multiple' );
update_post_meta( $duplicate_required_multiple_rule_id, 'b2bking_rule_applies', 'multiple_options' );
update_post_meta( $duplicate_required_multiple_rule_id, 'b2bking_rule_applies_multiple_options', 'product_' . $duplicate_required_multiple_product_id );
update_post_meta( $duplicate_required_multiple_rule_id, 'b2bking_rule_who', 'group_' . $dynamic_group_id );
update_post_meta( $duplicate_required_multiple_rule_id, 'b2bking_rule_howmuch', '4' );
update_post_meta( $duplicate_required_multiple_rule_id, 'b2bking_rule_conditions', 'product_quantity;equal;5.2' );
$previous_required_multiple_rule_ids = get_option( 'b2bking_have_required_multiple_rules_list_ids', '' );
$previous_required_multiple_rule_elements = get_option( 'b2bking_have_required_multiple_rules_list_ids_elements', array() );
update_option( 'b2bking_have_required_multiple_rules_list_ids', (string) $duplicate_required_multiple_rule_id );
update_option(
	'b2bking_have_required_multiple_rules_list_ids_elements',
	array( 'group_' . $dynamic_group_id => array( $duplicate_required_multiple_rule_id ) )
);
$pre_duplicate_required_multiple_cart = WC()->cart;
$pre_duplicate_required_multiple_user_id = get_current_user_id();
$duplicate_required_multiple_cart = new WC_Cart();
WC()->cart = $duplicate_required_multiple_cart;
wp_set_current_user( $dynamic_user_id );
codematrix_runtime_assert(
	$duplicate_required_multiple_cart->add_to_cart( $duplicate_required_multiple_product_id, 2.1, 0, array(), array( 'ci_required_line' => 'first' ) )
	&& $duplicate_required_multiple_cart->add_to_cart( $duplicate_required_multiple_product_id, 3.1, 0, array(), array( 'ci_required_line' => 'second' ) )
	&& $duplicate_required_multiple_cart->add_to_cart( $duplicate_required_multiple_unrelated_id, 10 ),
	'Required Multiple cart contains duplicate selected-product lines and an unrelated product line'
);
$duplicate_required_multiple_cart->calculate_totals();
$GLOBALS['b2bking_data'] = array();
$duplicate_required_multiple_result = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_required_multiple_quantity(
	array(),
	wc_get_product( $duplicate_required_multiple_product_id )
);
codematrix_runtime_assert(
	isset( $duplicate_required_multiple_result['step'] ) && 4.0 === (float) $duplicate_required_multiple_result['step'],
	'Required Multiple condition aggregates selected-product fractional quantities 2.1 + 3.1 across duplicate cart lines and excludes the unrelated product; actual result: ' . var_export( $duplicate_required_multiple_result, true ) . '; applies: ' . get_post_meta( $duplicate_required_multiple_rule_id, 'b2bking_rule_applies', true ) . '; options: ' . get_post_meta( $duplicate_required_multiple_rule_id, 'b2bking_rule_applies_multiple_options', true ) . '; conditions: ' . get_post_meta( $duplicate_required_multiple_rule_id, 'b2bking_rule_conditions', true ) . '; product ID: ' . $duplicate_required_multiple_product_id . '; group: ' . b2bking()->get_user_group( get_current_user_id() )
);
$disable_required_multiple_operator_cache = static function ( $enabled, $product ) {
	return false;
};
add_filter( 'b2bking_dynamic_rule_required_multiple_request_cache_enabled', $disable_required_multiple_operator_cache, 10, 2 );
update_post_meta( $duplicate_required_multiple_rule_id, 'b2bking_rule_conditions', 'product_quantity;greater;5.1' );
$GLOBALS['b2bking_data'] = array();
$required_multiple_greater_pass = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_required_multiple_quantity( array(), wc_get_product( $duplicate_required_multiple_product_id ) );
codematrix_runtime_assert(
	isset( $required_multiple_greater_pass['step'] ) && 4.0 === (float) $required_multiple_greater_pass['step'],
	'Required Multiple greater condition passes when aggregate quantity 5.2 is above threshold 5.1'
);
update_post_meta( $duplicate_required_multiple_rule_id, 'b2bking_rule_conditions', 'product_quantity;greater;5.2' );
$GLOBALS['b2bking_data'] = array();
$required_multiple_greater_boundary = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_required_multiple_quantity( array(), wc_get_product( $duplicate_required_multiple_product_id ) );
codematrix_runtime_assert(
	! isset( $required_multiple_greater_boundary['step'] ),
	'Required Multiple greater condition rejects an aggregate quantity equal to threshold 5.2'
);
update_post_meta( $duplicate_required_multiple_rule_id, 'b2bking_rule_conditions', 'product_quantity;smaller;5.3' );
$GLOBALS['b2bking_data'] = array();
$required_multiple_smaller_pass = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_required_multiple_quantity( array(), wc_get_product( $duplicate_required_multiple_product_id ) );
codematrix_runtime_assert(
	isset( $required_multiple_smaller_pass['step'] ) && 4.0 === (float) $required_multiple_smaller_pass['step'],
	'Required Multiple smaller condition passes when aggregate quantity 5.2 is below threshold 5.3'
);
update_post_meta( $duplicate_required_multiple_rule_id, 'b2bking_rule_conditions', 'product_quantity;smaller;5.2' );
$GLOBALS['b2bking_data'] = array();
$required_multiple_smaller_boundary = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_required_multiple_quantity( array(), wc_get_product( $duplicate_required_multiple_product_id ) );
remove_filter( 'b2bking_dynamic_rule_required_multiple_request_cache_enabled', $disable_required_multiple_operator_cache, 10 );
codematrix_runtime_assert(
	! isset( $required_multiple_smaller_boundary['step'] ),
	'Required Multiple smaller condition rejects an aggregate quantity equal to threshold 5.2'
);
update_option( 'b2bking_have_required_multiple_rules_list_ids', $previous_required_multiple_rule_ids );
update_option( 'b2bking_have_required_multiple_rules_list_ids_elements', $previous_required_multiple_rule_elements );
WC()->cart = $pre_duplicate_required_multiple_cart;
$GLOBALS['b2bking_data'] = array();
wp_set_current_user( $pre_duplicate_required_multiple_user_id );
wp_delete_post( $duplicate_required_multiple_rule_id, true );
wp_delete_post( $duplicate_required_multiple_product_id, true );
wp_delete_post( $duplicate_required_multiple_unrelated_id, true );

// Required Multiple category/tag scopes must aggregate every matching cart line
// and must not count unrelated products.
$required_multiple_category_term = wp_insert_term( 'CI Required Multiple category', 'product_cat' );
$required_multiple_tag_term = wp_insert_term( 'CI Required Multiple tag', 'product_tag' );
$required_multiple_taxonomy_product_a = new WC_Product_Simple();
$required_multiple_taxonomy_product_a->set_name( 'CI Required Multiple taxonomy product A' );
$required_multiple_taxonomy_product_a->set_status( 'publish' );
$required_multiple_taxonomy_product_a->set_regular_price( '12.00' );
$required_multiple_taxonomy_product_a->set_price( '12.00' );
$required_multiple_taxonomy_product_a_id = $required_multiple_taxonomy_product_a->save();
$required_multiple_taxonomy_product_b = new WC_Product_Simple();
$required_multiple_taxonomy_product_b->set_name( 'CI Required Multiple taxonomy product B' );
$required_multiple_taxonomy_product_b->set_status( 'publish' );
$required_multiple_taxonomy_product_b->set_regular_price( '14.00' );
$required_multiple_taxonomy_product_b->set_price( '14.00' );
$required_multiple_taxonomy_product_b_id = $required_multiple_taxonomy_product_b->save();
$required_multiple_taxonomy_unrelated = new WC_Product_Simple();
$required_multiple_taxonomy_unrelated->set_name( 'CI Required Multiple taxonomy unrelated product' );
$required_multiple_taxonomy_unrelated->set_status( 'publish' );
$required_multiple_taxonomy_unrelated->set_regular_price( '8.00' );
$required_multiple_taxonomy_unrelated->set_price( '8.00' );
$required_multiple_taxonomy_unrelated_id = $required_multiple_taxonomy_unrelated->save();
$required_multiple_taxonomy_parent = new WC_Product_Variable();
$required_multiple_taxonomy_parent->set_name( 'CI Required Multiple taxonomy parent product' );
$required_multiple_taxonomy_parent->set_status( 'publish' );
$required_multiple_taxonomy_parent_id = $required_multiple_taxonomy_parent->save();
$required_multiple_taxonomy_fixture_ok = is_array( $required_multiple_category_term )
	&& ! is_wp_error( $required_multiple_category_term )
	&& is_array( $required_multiple_tag_term )
	&& ! is_wp_error( $required_multiple_tag_term )
	&& $required_multiple_taxonomy_product_a_id > 0
	&& $required_multiple_taxonomy_product_b_id > 0
	&& $required_multiple_taxonomy_unrelated_id > 0
	&& $required_multiple_taxonomy_parent_id > 0;
codematrix_runtime_assert(
	$required_multiple_taxonomy_fixture_ok,
	'Required Multiple category/tag fixtures are created'
);
if ( $required_multiple_taxonomy_fixture_ok ) {
	wp_set_object_terms( $required_multiple_taxonomy_product_a_id, array( (int) $required_multiple_category_term['term_id'] ), 'product_cat' );
	wp_set_object_terms( $required_multiple_taxonomy_product_b_id, array( (int) $required_multiple_category_term['term_id'] ), 'product_cat' );
	wp_set_object_terms( $required_multiple_taxonomy_parent_id, array( (int) $required_multiple_category_term['term_id'] ), 'product_cat' );
	wp_set_object_terms( $required_multiple_taxonomy_product_a_id, array( (int) $required_multiple_tag_term['term_id'] ), 'product_tag' );
	wp_set_object_terms( $required_multiple_taxonomy_product_b_id, array( (int) $required_multiple_tag_term['term_id'] ), 'product_tag' );
	wp_set_object_terms( $required_multiple_taxonomy_parent_id, array( (int) $required_multiple_tag_term['term_id'] ), 'product_tag' );
	$required_multiple_taxonomy_cart_previous = WC()->cart;
	$required_multiple_taxonomy_user_previous = get_current_user_id();
	$required_multiple_taxonomy_cart = new WC_Cart();
	WC()->cart = $required_multiple_taxonomy_cart;
	wp_set_current_user( $dynamic_user_id );
	$required_multiple_taxonomy_cart_ok = $required_multiple_taxonomy_cart->add_to_cart( $required_multiple_taxonomy_product_a_id, 2 )
		&& $required_multiple_taxonomy_cart->add_to_cart( $required_multiple_taxonomy_product_b_id, 3 )
		&& $required_multiple_taxonomy_cart->add_to_cart( $required_multiple_taxonomy_unrelated_id, 10 );
	codematrix_runtime_assert(
		$required_multiple_taxonomy_cart_ok,
		'Required Multiple category/tag cart contains two matching products and an unrelated product'
	);
	$required_multiple_taxonomy_cart->calculate_totals();
	$required_multiple_taxonomy_rule_ids_previous = get_option( 'b2bking_have_required_multiple_rules_list_ids', '' );
	$required_multiple_taxonomy_rule_elements_previous = get_option( 'b2bking_have_required_multiple_rules_list_ids_elements', array() );
	$required_multiple_taxonomy_rule_id = wp_insert_post(
		array(
			'post_type'   => 'b2bking_rule',
			'post_status' => 'publish',
			'post_title'  => 'CI Required Multiple category/tag quantity scope',
		)
	);
	codematrix_runtime_assert(
		$required_multiple_taxonomy_rule_id > 0,
		'Required Multiple category/tag rule is created'
	);
	if ( $required_multiple_taxonomy_rule_id > 0 && $required_multiple_taxonomy_cart_ok ) {
		update_post_meta( $required_multiple_taxonomy_rule_id, 'b2bking_rule_what', 'required_multiple' );
		update_post_meta( $required_multiple_taxonomy_rule_id, 'b2bking_rule_applies', 'multiple_options' );
		update_post_meta( $required_multiple_taxonomy_rule_id, 'b2bking_rule_who', 'group_' . $dynamic_group_id );
		update_post_meta( $required_multiple_taxonomy_rule_id, 'b2bking_rule_howmuch', '4' );
		update_post_meta( $required_multiple_taxonomy_rule_id, 'b2bking_rule_conditions', 'category_product_quantity;equal;5' );
		update_option( 'b2bking_have_required_multiple_rules_list_ids', (string) $required_multiple_taxonomy_rule_id );
		update_option(
			'b2bking_have_required_multiple_rules_list_ids_elements',
			array( 'group_' . $dynamic_group_id => array( $required_multiple_taxonomy_rule_id ) )
		);
		update_post_meta( $required_multiple_taxonomy_rule_id, 'b2bking_rule_applies_multiple_options', 'category_' . (int) $required_multiple_category_term['term_id'] );
		$enable_required_multiple_parent_scope = static function () { return true; };
		add_filter( 'b2bking_required_multiple_variation_use_parent', $enable_required_multiple_parent_scope );
		$disable_required_multiple_taxonomy_request_cache = static function ( $enabled, $product ) { return false; };
		add_filter( 'b2bking_dynamic_rule_required_multiple_request_cache_enabled', $disable_required_multiple_taxonomy_request_cache, 10, 2 );
		$prime_required_multiple_taxonomy_rule = static function ( $rule_id, $product_id ) {
			$GLOBALS['b2bking_data'] = array();
			b2bking()->set_global_data( 'b2bking_required_multiple_rules_apply', array( $rule_id ), $product_id );
			b2bking()->set_global_data( 'b2bking_required_multiple', array( $rule_id ), $product_id, get_current_user_id() );
		};
		$prime_required_multiple_taxonomy_rule( $required_multiple_taxonomy_rule_id, $required_multiple_taxonomy_parent_id );
		$required_multiple_category_result = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_required_multiple_quantity(
			array(),
			$required_multiple_taxonomy_parent
		);
		codematrix_runtime_assert(
			isset( $required_multiple_category_result['step'] ) && 4.0 === (float) $required_multiple_category_result['step'],
			'Required Multiple category scope aggregates matching products 2 + 3 and excludes unrelated quantity 10'
		);
		update_post_meta( $required_multiple_taxonomy_rule_id, 'b2bking_rule_conditions', 'category_product_quantity;equal;6' );
		$prime_required_multiple_taxonomy_rule( $required_multiple_taxonomy_rule_id, $required_multiple_taxonomy_parent_id );
		$required_multiple_category_boundary = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_required_multiple_quantity(
			array(),
			$required_multiple_taxonomy_parent
		);
		codematrix_runtime_assert(
			! isset( $required_multiple_category_boundary['step'] ),
			'Required Multiple category scope rejects aggregate quantity below threshold 6'
		);
		update_post_meta( $required_multiple_taxonomy_rule_id, 'b2bking_rule_applies_multiple_options', 'tag_' . (int) $required_multiple_tag_term['term_id'] );
		update_post_meta( $required_multiple_taxonomy_rule_id, 'b2bking_rule_conditions', 'category_product_quantity;equal;5' );
		$prime_required_multiple_taxonomy_rule( $required_multiple_taxonomy_rule_id, $required_multiple_taxonomy_parent_id );
		$required_multiple_tag_result = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_required_multiple_quantity(
			array(),
			$required_multiple_taxonomy_parent
		);
		codematrix_runtime_assert(
			isset( $required_multiple_tag_result['step'] ) && 4.0 === (float) $required_multiple_tag_result['step'],
			'Required Multiple tag scope aggregates matching products 2 + 3 and excludes unrelated quantity 10'
		);
		update_post_meta( $required_multiple_taxonomy_rule_id, 'b2bking_rule_conditions', 'category_product_quantity;equal;6' );
		$prime_required_multiple_taxonomy_rule( $required_multiple_taxonomy_rule_id, $required_multiple_taxonomy_parent_id );
		$required_multiple_tag_boundary = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_required_multiple_quantity(
			array(),
			$required_multiple_taxonomy_parent
		);
		codematrix_runtime_assert(
			! isset( $required_multiple_tag_boundary['step'] ),
			'Required Multiple tag scope rejects aggregate quantity below threshold 6'
		);
	}
	if ( isset( $disable_required_multiple_taxonomy_request_cache ) ) {
		remove_filter( 'b2bking_dynamic_rule_required_multiple_request_cache_enabled', $disable_required_multiple_taxonomy_request_cache, 10 );
	}
	if ( isset( $enable_required_multiple_parent_scope ) ) {
		remove_filter( 'b2bking_required_multiple_variation_use_parent', $enable_required_multiple_parent_scope );
	}
	update_option( 'b2bking_have_required_multiple_rules_list_ids', $required_multiple_taxonomy_rule_ids_previous );
	update_option( 'b2bking_have_required_multiple_rules_list_ids_elements', $required_multiple_taxonomy_rule_elements_previous );
	WC()->cart = $required_multiple_taxonomy_cart_previous;
	$GLOBALS['b2bking_data'] = array();
	wp_set_current_user( $required_multiple_taxonomy_user_previous );
	if ( ! empty( $required_multiple_taxonomy_rule_id ) ) {
		wp_delete_post( $required_multiple_taxonomy_rule_id, true );
	}
	wp_delete_post( $required_multiple_taxonomy_product_a_id, true );
	wp_delete_post( $required_multiple_taxonomy_product_b_id, true );
	wp_delete_post( $required_multiple_taxonomy_unrelated_id, true );
	wp_delete_post( $required_multiple_taxonomy_parent_id, true );
	if ( is_array( $required_multiple_category_term ) && ! is_wp_error( $required_multiple_category_term ) ) {
		wp_delete_term( (int) $required_multiple_category_term['term_id'], 'product_cat' );
	}
	if ( is_array( $required_multiple_tag_term ) && ! is_wp_error( $required_multiple_tag_term ) ) {
		wp_delete_term( (int) $required_multiple_tag_term['term_id'], 'product_tag' );
	}
}

// Required Multiple variation-specific matching must use variation_id and aggregate
// duplicate lines for that variation without counting its sibling variation.
$required_multiple_variation_parent_id = wp_insert_post(
	array(
		'post_type'   => 'product',
		'post_status' => 'publish',
		'post_title'  => 'CI Required Multiple variable parent',
	)
);
$required_multiple_variation_a_id = wp_insert_post(
	array(
		'post_type'   => 'product_variation',
		'post_status' => 'publish',
		'post_parent' => $required_multiple_variation_parent_id,
		'post_title'  => 'CI Required Multiple variation A',
	)
);
$required_multiple_variation_b_id = wp_insert_post(
	array(
		'post_type'   => 'product_variation',
		'post_status' => 'publish',
		'post_parent' => $required_multiple_variation_parent_id,
		'post_title'  => 'CI Required Multiple variation B',
	)
);
$required_multiple_variation_product = wc_get_product( $required_multiple_variation_a_id );
codematrix_runtime_assert(
	$required_multiple_variation_parent_id > 0
	&& $required_multiple_variation_a_id > 0
	&& $required_multiple_variation_b_id > 0
	&& is_a( $required_multiple_variation_product, 'WC_Product_Variation' ),
	'Required Multiple variation-specific parent and variation fixtures are created'
);
$required_multiple_variation_rule_id = wp_insert_post(
	array(
		'post_type'   => 'b2bking_rule',
		'post_status' => 'publish',
		'post_title'  => 'CI Required Multiple variation-specific quantity condition',
	)
);
codematrix_runtime_assert(
	$required_multiple_variation_rule_id > 0,
	'Required Multiple variation-specific rule is created'
);
update_post_meta( $required_multiple_variation_rule_id, 'b2bking_rule_what', 'required_multiple' );
update_post_meta( $required_multiple_variation_rule_id, 'b2bking_rule_applies', 'multiple_options' );
update_post_meta( $required_multiple_variation_rule_id, 'b2bking_rule_applies_multiple_options', 'product_' . $required_multiple_variation_a_id );
update_post_meta( $required_multiple_variation_rule_id, 'b2bking_rule_who', 'group_' . $dynamic_group_id );
update_post_meta( $required_multiple_variation_rule_id, 'b2bking_rule_howmuch', '4' );
update_post_meta( $required_multiple_variation_rule_id, 'b2bking_rule_conditions', 'product_quantity;equal;5' );
$previous_required_multiple_variation_rule_ids = get_option( 'b2bking_have_required_multiple_rules_list_ids', '' );
$previous_required_multiple_variation_rule_elements = get_option( 'b2bking_have_required_multiple_rules_list_ids_elements', array() );
update_option( 'b2bking_have_required_multiple_rules_list_ids', (string) $required_multiple_variation_rule_id );
update_option(
	'b2bking_have_required_multiple_rules_list_ids_elements',
	array( 'group_' . $dynamic_group_id => array( $required_multiple_variation_rule_id ) )
);
$pre_required_multiple_variation_cart = WC()->cart;
$pre_required_multiple_variation_user_id = get_current_user_id();
$required_multiple_variation_cart_items = array(
	'ci-required-variation-a-one' => array( 'product_id' => $required_multiple_variation_parent_id, 'variation_id' => $required_multiple_variation_a_id, 'quantity' => 2, 'line_total' => 60 ),
	'ci-required-variation-a-two' => array( 'product_id' => $required_multiple_variation_parent_id, 'variation_id' => $required_multiple_variation_a_id, 'quantity' => 3, 'line_total' => 90 ),
	'ci-required-variation-b' => array( 'product_id' => $required_multiple_variation_parent_id, 'variation_id' => $required_multiple_variation_b_id, 'quantity' => 4, 'line_total' => 120 ),
	'ci-required-variation-unrelated' => array( 'product_id' => $duplicate_required_multiple_unrelated_id, 'variation_id' => 0, 'quantity' => 100, 'line_total' => 800 ),
);
$required_multiple_variation_cart = new class( $required_multiple_variation_cart_items ) {
	private $items;
	public $cart_contents_count = 0;
	public function __construct( $items ) {
		$this->items = $items;
		foreach ( $items as $item ) {
			$this->cart_contents_count += (float) $item['quantity'];
		}
	}
	public function get_cart() {
		return $this->items;
	}
	public function set_cart_items( $items ) {
		$this->items = $items;
		$this->cart_contents_count = 0;
		foreach ( $items as $item ) {
			$this->cart_contents_count += (float) $item['quantity'];
		}
	}
};
WC()->cart = $required_multiple_variation_cart;
wp_set_current_user( $dynamic_user_id );
$GLOBALS['b2bking_data'] = array();
$disable_required_multiple_variation_request_cache = static function ( $enabled, $product ) {
	return false;
};
add_filter( 'b2bking_dynamic_rule_required_multiple_request_cache_enabled', $disable_required_multiple_variation_request_cache, 10, 2 );
$required_multiple_variation_result = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_required_multiple_quantity(
	array(),
	$required_multiple_variation_product
);
codematrix_runtime_assert(
	isset( $required_multiple_variation_result['step'] ) && 4.0 === (float) $required_multiple_variation_result['step'],
	'Required Multiple variation-specific condition aggregates duplicate lines for variation A and excludes its sibling variation'
);

$previous_required_multiple_variation_minmax_setting = get_option( 'b2bking_disable_product_level_minmaxstep_setting', '__cm_missing__' );
update_option( 'b2bking_disable_product_level_minmaxstep_setting', 0 );
update_post_meta( $required_multiple_variation_a_id, 'b2bking_quantity_product_step_b2c', '0.25' );
$GLOBALS['b2bking_data'] = array();
$required_multiple_variation_input_args = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_required_multiple_quantity_variation(
	array(),
	0,
	$required_multiple_variation_product
);
codematrix_runtime_assert(
	isset( $required_multiple_variation_input_args['step'] )
	&& 0.25 === (float) $required_multiple_variation_input_args['step']
	&& isset( $required_multiple_variation_input_args['min_value'] )
	&& 0.25 === (float) $required_multiple_variation_input_args['min_value'],
	'Required Multiple variation callback exposes the variation-specific fractional step and minimum'
);

// Parent-product Required Multiple conditions must aggregate all cart lines across its variations.
// Remove the variation-level fallback step so the parent-scope rule branch is exercised.
delete_post_meta( $required_multiple_variation_a_id, 'b2bking_quantity_product_step_b2c' );
update_post_meta( $required_multiple_variation_rule_id, 'b2bking_rule_applies_multiple_options', 'product_' . $required_multiple_variation_parent_id );
update_post_meta( $required_multiple_variation_rule_id, 'b2bking_rule_conditions', 'product_quantity;equal;9' );
$GLOBALS['b2bking_data'] = array();
$enable_required_multiple_parent_variation_scope = static function ( $enabled ) {
	return true;
};
add_filter( 'b2bking_required_multiple_variation_use_parent', $enable_required_multiple_parent_variation_scope );
$required_multiple_parent_variation_args = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_required_multiple_quantity_variation(
	array(),
	0,
	$required_multiple_variation_product
);
codematrix_runtime_assert(
	isset( $required_multiple_parent_variation_args['step'] )
	&& 4.0 === (float) $required_multiple_parent_variation_args['step'],
	'Parent-product Required Multiple condition aggregates duplicate lines and sibling variations'
);
$GLOBALS['b2bking_data'] = array();
$required_multiple_parent_simple_callback_args = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_required_multiple_quantity(
	array(),
	$required_multiple_variation_product
);
codematrix_runtime_assert(
	isset( $required_multiple_parent_simple_callback_args['step'] )
	&& 4.0 === (float) $required_multiple_parent_simple_callback_args['step'],
	'Required Multiple product quantity callback aggregates all matching cart lines for a parent-product rule on a variation'
);
remove_filter( 'b2bking_required_multiple_variation_use_parent', $enable_required_multiple_parent_variation_scope );
if ( '__cm_missing__' === $previous_required_multiple_variation_minmax_setting ) {
	delete_option( 'b2bking_disable_product_level_minmaxstep_setting' );
} else {
	update_option( 'b2bking_disable_product_level_minmaxstep_setting', $previous_required_multiple_variation_minmax_setting );
}
$GLOBALS['b2bking_data'] = array();
update_post_meta( $required_multiple_variation_rule_id, 'b2bking_rule_conditions', 'product_quantity;equal;9' );
$required_multiple_variation_cart_items = $required_multiple_variation_cart->get_cart();
$required_multiple_variation_cart_items['ci-required-variation-unrelated-extra'] = array(
	'product_id'   => $duplicate_required_multiple_unrelated_id,
	'variation_id' => 0,
	'quantity'     => 1,
	'line_total'   => 8,
);
$required_multiple_variation_cart->set_cart_items( $required_multiple_variation_cart_items );
$GLOBALS['b2bking_data'] = array();
$required_multiple_variation_negative_result = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_required_multiple_quantity(
	array(),
	$required_multiple_variation_product
);
remove_filter( 'b2bking_dynamic_rule_required_multiple_request_cache_enabled', $disable_required_multiple_variation_request_cache, 10 );
codematrix_runtime_assert(
	! isset( $required_multiple_variation_negative_result['step'] ),
	'Required Multiple variation-specific condition does not count sibling variation B toward variation A quantity'
);
update_option( 'b2bking_have_required_multiple_rules_list_ids', $previous_required_multiple_variation_rule_ids );
update_option( 'b2bking_have_required_multiple_rules_list_ids_elements', $previous_required_multiple_variation_rule_elements );
WC()->cart = $pre_required_multiple_variation_cart;
$GLOBALS['b2bking_data'] = array();
wp_set_current_user( $pre_required_multiple_variation_user_id );
wp_delete_post( $required_multiple_variation_rule_id, true );
wp_delete_post( $required_multiple_variation_a_id, true );
wp_delete_post( $required_multiple_variation_b_id, true );
wp_delete_post( $required_multiple_variation_parent_id, true );

// Fixed-price rules must distinguish a variable parent from one selected
// variation while aggregating duplicate lines for the matching scope only.
$fixed_price_variation_parent_id = wp_insert_post(
	array(
		'post_type'   => 'product',
		'post_status' => 'publish',
		'post_title'  => 'CI Fixed Price variable parent',
	)
);
wp_set_object_terms( $fixed_price_variation_parent_id, 'variable', 'product_type' );
$fixed_price_variation_a_id = wp_insert_post(
	array(
		'post_type'   => 'product_variation',
		'post_status' => 'publish',
		'post_parent' => $fixed_price_variation_parent_id,
		'post_title'  => 'CI Fixed Price variation A',
	)
);
$fixed_price_variation_b_id = wp_insert_post(
	array(
		'post_type'   => 'product_variation',
		'post_status' => 'publish',
		'post_parent' => $fixed_price_variation_parent_id,
		'post_title'  => 'CI Fixed Price variation B',
	)
);
$fixed_price_variation_unrelated = new WC_Product_Simple();
$fixed_price_variation_unrelated->set_name( 'CI Fixed Price unrelated variation-scope product' );
$fixed_price_variation_unrelated->set_status( 'publish' );
$fixed_price_variation_unrelated->set_regular_price( '7.00' );
$fixed_price_variation_unrelated->set_price( '7.00' );
$fixed_price_variation_unrelated_id = $fixed_price_variation_unrelated->save();
$fixed_price_variation_parent = wc_get_product( $fixed_price_variation_parent_id );
$fixed_price_variation_a = wc_get_product( $fixed_price_variation_a_id );
codematrix_runtime_assert(
	$fixed_price_variation_parent_id > 0
	&& $fixed_price_variation_a_id > 0
	&& $fixed_price_variation_b_id > 0
	&& $fixed_price_variation_unrelated_id > 0
	&& is_a( $fixed_price_variation_parent, 'WC_Product_Variable' )
	&& is_a( $fixed_price_variation_a, 'WC_Product_Variation' ),
	'Fixed-price parent, variations and unrelated product fixtures are created'
);
$fixed_price_parent_rule_id = wp_insert_post(
	array(
		'post_type'   => 'b2bking_rule',
		'post_status' => 'publish',
		'post_title'  => 'CI Fixed Price variable parent quantity rule',
	)
);
$fixed_price_variation_rule_id = wp_insert_post(
	array(
		'post_type'   => 'b2bking_rule',
		'post_status' => 'publish',
		'post_title'  => 'CI Fixed Price variation-specific quantity rule',
	)
);
codematrix_runtime_assert(
	$fixed_price_parent_rule_id > 0 && $fixed_price_variation_rule_id > 0,
	'Fixed-price parent and variation-specific rules are created'
);
foreach ( array( $fixed_price_parent_rule_id, $fixed_price_variation_rule_id ) as $fixed_price_rule_id ) {
	update_post_meta( $fixed_price_rule_id, 'b2bking_rule_what', 'fixed_price' );
	update_post_meta( $fixed_price_rule_id, 'b2bking_rule_who', 'group_' . $dynamic_group_id );
}
update_post_meta( $fixed_price_parent_rule_id, 'b2bking_rule_applies', 'product_' . $fixed_price_variation_parent_id );
update_post_meta( $fixed_price_parent_rule_id, 'b2bking_rule_howmuch', '40.00' );
update_post_meta( $fixed_price_parent_rule_id, 'b2bking_rule_conditions', 'product_quantity;equal;9' );
update_post_meta( $fixed_price_variation_rule_id, 'b2bking_rule_applies', 'product_' . $fixed_price_variation_a_id );
update_post_meta( $fixed_price_variation_rule_id, 'b2bking_rule_howmuch', '55.00' );
update_post_meta( $fixed_price_variation_rule_id, 'b2bking_rule_conditions', 'product_quantity;equal;5' );
$pre_fixed_price_variation_cart = WC()->cart;
$pre_fixed_price_variation_user_id = get_current_user_id();
$previous_fixed_price_variation_rule_ids = get_option( 'b2bking_have_fixed_price_rules_list_ids', '' );
$previous_fixed_price_variation_rule_elements = get_option( 'b2bking_have_fixed_price_rules_list_ids_elements', array() );
$fixed_price_variation_cart_items = array(
	'ci-fixed-variation-a-one' => array( 'product_id' => $fixed_price_variation_parent_id, 'variation_id' => $fixed_price_variation_a_id, 'quantity' => 2, 'line_total' => 60 ),
	'ci-fixed-variation-a-two' => array( 'product_id' => $fixed_price_variation_parent_id, 'variation_id' => $fixed_price_variation_a_id, 'quantity' => 3, 'line_total' => 90 ),
	'ci-fixed-variation-b' => array( 'product_id' => $fixed_price_variation_parent_id, 'variation_id' => $fixed_price_variation_b_id, 'quantity' => 4, 'line_total' => 120 ),
	'ci-fixed-variation-unrelated' => array( 'product_id' => $fixed_price_variation_unrelated_id, 'variation_id' => 0, 'quantity' => 100, 'line_total' => 700 ),
);
$fixed_price_variation_cart = new class( $fixed_price_variation_cart_items ) {
	private $items;
	public function __construct( $items ) {
		$this->items = $items;
	}
	public function get_cart() {
		return $this->items;
	}
};
WC()->cart = $fixed_price_variation_cart;
wp_set_current_user( $dynamic_user_id );
$disable_fixed_price_variation_request_cache = static function ( $enabled, $product ) {
	return false;
};
add_filter( 'b2bking_dynamic_rule_price_request_cache_enabled', $disable_fixed_price_variation_request_cache, 10, 2 );
update_option( 'b2bking_have_fixed_price_rules_list_ids', (string) $fixed_price_parent_rule_id );
update_option(
	'b2bking_have_fixed_price_rules_list_ids_elements',
	array( 'group_' . $dynamic_group_id => array( $fixed_price_parent_rule_id ) )
);
$GLOBALS['b2bking_data'] = array();
$fixed_price_parent_result = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_fixed_price(
	100.0,
	$fixed_price_variation_parent
);
codematrix_runtime_assert(
	40.0 === (float) $fixed_price_parent_result,
	'Fixed-price parent rule aggregates all child variation lines 2 + 3 + 4 and excludes the unrelated simple product'
);
update_option( 'b2bking_have_fixed_price_rules_list_ids', (string) $fixed_price_variation_rule_id );
update_option(
	'b2bking_have_fixed_price_rules_list_ids_elements',
	array( 'group_' . $dynamic_group_id => array( $fixed_price_variation_rule_id ) )
);
$GLOBALS['b2bking_data'] = array();
$fixed_price_variation_result = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_fixed_price(
	100.0,
	$fixed_price_variation_a
);
codematrix_runtime_assert(
	55.0 === (float) $fixed_price_variation_result,
	'Fixed-price variation rule aggregates duplicate variation A lines and excludes sibling variation B and unrelated products'
);
update_post_meta( $fixed_price_variation_rule_id, 'b2bking_rule_conditions', 'product_quantity;equal;9' );
$GLOBALS['b2bking_data'] = array();
$fixed_price_variation_negative_result = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_fixed_price(
	100.0,
	$fixed_price_variation_a
);
remove_filter( 'b2bking_dynamic_rule_price_request_cache_enabled', $disable_fixed_price_variation_request_cache, 10 );
codematrix_runtime_assert(
	100.0 === (float) $fixed_price_variation_negative_result,
	'Fixed-price variation rule does not count sibling variation B toward variation A quantity'
);
update_option( 'b2bking_have_fixed_price_rules_list_ids', $previous_fixed_price_variation_rule_ids );
update_option( 'b2bking_have_fixed_price_rules_list_ids_elements', $previous_fixed_price_variation_rule_elements );
WC()->cart = $pre_fixed_price_variation_cart;
$GLOBALS['b2bking_data'] = array();
wp_set_current_user( $pre_fixed_price_variation_user_id );
wp_delete_post( $fixed_price_parent_rule_id, true );
wp_delete_post( $fixed_price_variation_rule_id, true );
wp_delete_post( $fixed_price_variation_a_id, true );
wp_delete_post( $fixed_price_variation_b_id, true );
wp_delete_post( $fixed_price_variation_parent_id, true );
wp_delete_post( $fixed_price_variation_unrelated_id, true );

// Multiple-options fixed-price rules must evaluate quantity per selected
// product and aggregate duplicate lines for that product only.
$multiple_fixed_price_product_a = new WC_Product_Simple();
$multiple_fixed_price_product_a->set_name( 'CI Multiple Fixed Price product A' );
$multiple_fixed_price_product_a->set_status( 'publish' );
$multiple_fixed_price_product_a->set_regular_price( '25.00' );
$multiple_fixed_price_product_a->set_price( '25.00' );
$multiple_fixed_price_product_a_id = $multiple_fixed_price_product_a->save();
$multiple_fixed_price_product_b = new WC_Product_Simple();
$multiple_fixed_price_product_b->set_name( 'CI Multiple Fixed Price product B' );
$multiple_fixed_price_product_b->set_status( 'publish' );
$multiple_fixed_price_product_b->set_regular_price( '35.00' );
$multiple_fixed_price_product_b->set_price( '35.00' );
$multiple_fixed_price_product_b_id = $multiple_fixed_price_product_b->save();
$multiple_fixed_price_unrelated = new WC_Product_Simple();
$multiple_fixed_price_unrelated->set_name( 'CI Multiple Fixed Price unrelated product' );
$multiple_fixed_price_unrelated->set_status( 'publish' );
$multiple_fixed_price_unrelated->set_regular_price( '9.00' );
$multiple_fixed_price_unrelated->set_price( '9.00' );
$multiple_fixed_price_unrelated_id = $multiple_fixed_price_unrelated->save();
codematrix_runtime_assert(
	$multiple_fixed_price_product_a_id > 0
	&& $multiple_fixed_price_product_b_id > 0
	&& $multiple_fixed_price_unrelated_id > 0,
	'Multiple Fixed Price selected and unrelated product fixtures are created'
);
$multiple_fixed_price_rule_id = wp_insert_post(
	array(
		'post_type'   => 'b2bking_rule',
		'post_status' => 'publish',
		'post_title'  => 'CI Multiple Fixed Price per-product quantity condition',
	)
);
codematrix_runtime_assert(
	$multiple_fixed_price_rule_id > 0,
	'Multiple Fixed Price rule is created'
);
update_post_meta( $multiple_fixed_price_rule_id, 'b2bking_rule_what', 'fixed_price' );
update_post_meta( $multiple_fixed_price_rule_id, 'b2bking_rule_applies', 'multiple_options' );
update_post_meta(
	$multiple_fixed_price_rule_id,
	'b2bking_rule_applies_multiple_options',
	'product_' . $multiple_fixed_price_product_a_id . ',product_' . $multiple_fixed_price_product_b_id
);
update_post_meta( $multiple_fixed_price_rule_id, 'b2bking_rule_who', 'group_' . $dynamic_group_id );
update_post_meta( $multiple_fixed_price_rule_id, 'b2bking_rule_howmuch', '55.00' );
update_post_meta( $multiple_fixed_price_rule_id, 'b2bking_rule_conditions', 'product_quantity;equal;5' );
$pre_multiple_fixed_price_cart = WC()->cart;
$pre_multiple_fixed_price_user_id = get_current_user_id();
$previous_multiple_fixed_price_rule_ids = get_option( 'b2bking_have_fixed_price_rules_list_ids', '' );
$previous_multiple_fixed_price_rule_elements = get_option( 'b2bking_have_fixed_price_rules_list_ids_elements', array() );
$multiple_fixed_price_cart_items = array(
	'ci-multiple-fixed-a-one' => array( 'product_id' => $multiple_fixed_price_product_a_id, 'variation_id' => 0, 'quantity' => 2, 'line_total' => 50 ),
	'ci-multiple-fixed-a-two' => array( 'product_id' => $multiple_fixed_price_product_a_id, 'variation_id' => 0, 'quantity' => 3, 'line_total' => 75 ),
	'ci-multiple-fixed-b' => array( 'product_id' => $multiple_fixed_price_product_b_id, 'variation_id' => 0, 'quantity' => 4, 'line_total' => 140 ),
	'ci-multiple-fixed-unrelated' => array( 'product_id' => $multiple_fixed_price_unrelated_id, 'variation_id' => 0, 'quantity' => 100, 'line_total' => 900 ),
);
$multiple_fixed_price_cart = new class( $multiple_fixed_price_cart_items ) {
	private $items;
	public $cart_contents_count = 109;
	public function __construct( $items ) {
		$this->items = $items;
	}
	public function get_cart() {
		return $this->items;
	}
};
WC()->cart = $multiple_fixed_price_cart;
wp_set_current_user( $dynamic_user_id );
$disable_multiple_fixed_price_request_cache = static function ( $enabled, $product ) {
	return false;
};
add_filter( 'b2bking_dynamic_rule_price_request_cache_enabled', $disable_multiple_fixed_price_request_cache, 10, 2 );
update_option( 'b2bking_have_fixed_price_rules_list_ids', (string) $multiple_fixed_price_rule_id );
update_option(
	'b2bking_have_fixed_price_rules_list_ids_elements',
	array( 'group_' . $dynamic_group_id => array( $multiple_fixed_price_rule_id ) )
);
$GLOBALS['b2bking_data'] = array();
$multiple_fixed_price_product_a_result = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_fixed_price(
	100.0,
	wc_get_product( $multiple_fixed_price_product_a_id )
);
codematrix_runtime_assert(
	55.0 === (float) $multiple_fixed_price_product_a_result,
	'Multiple Fixed Price rule applies to product A when its duplicate cart lines total 2 + 3 = 5'
);
$GLOBALS['b2bking_data'] = array();
$multiple_fixed_price_product_b_result = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_fixed_price(
	100.0,
	wc_get_product( $multiple_fixed_price_product_b_id )
);
codematrix_runtime_assert(
	100.0 === (float) $multiple_fixed_price_product_b_result,
	'Multiple Fixed Price rule does not apply to product B when its own quantity is 4, despite product A reaching 5'
);
$GLOBALS['b2bking_data'] = array();
$multiple_fixed_price_unrelated_result = B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_fixed_price(
	100.0,
	wc_get_product( $multiple_fixed_price_unrelated_id )
);
remove_filter( 'b2bking_dynamic_rule_price_request_cache_enabled', $disable_multiple_fixed_price_request_cache, 10 );
codematrix_runtime_assert(
	100.0 === (float) $multiple_fixed_price_unrelated_result,
	'Multiple Fixed Price rule does not apply to an unrelated product outside its selected-products scope'
);
update_option( 'b2bking_have_fixed_price_rules_list_ids', $previous_multiple_fixed_price_rule_ids );
update_option( 'b2bking_have_fixed_price_rules_list_ids_elements', $previous_multiple_fixed_price_rule_elements );
WC()->cart = $pre_multiple_fixed_price_cart;
$GLOBALS['b2bking_data'] = array();
wp_set_current_user( $pre_multiple_fixed_price_user_id );
wp_delete_post( $multiple_fixed_price_rule_id, true );
wp_delete_post( $multiple_fixed_price_product_a_id, true );
wp_delete_post( $multiple_fixed_price_product_b_id, true );
wp_delete_post( $multiple_fixed_price_unrelated_id, true );

// Multi-select cart discounts must evaluate product_quantity per selected
// product, aggregating duplicate target lines without discounting other items.
$multiselect_cart_discount_product_a = new WC_Product_Simple();
$multiselect_cart_discount_product_a->set_name( 'CI Multi-select cart discount product A' );
$multiselect_cart_discount_product_a->set_status( 'publish' );
$multiselect_cart_discount_product_a->set_regular_price( '20.00' );
$multiselect_cart_discount_product_a->set_price( '20.00' );
$multiselect_cart_discount_product_a_id = $multiselect_cart_discount_product_a->save();
$multiselect_cart_discount_product_b = new WC_Product_Simple();
$multiselect_cart_discount_product_b->set_name( 'CI Multi-select cart discount product B' );
$multiselect_cart_discount_product_b->set_status( 'publish' );
$multiselect_cart_discount_product_b->set_regular_price( '35.00' );
$multiselect_cart_discount_product_b->set_price( '35.00' );
$multiselect_cart_discount_product_b_id = $multiselect_cart_discount_product_b->save();
$multiselect_cart_discount_unrelated = new WC_Product_Simple();
$multiselect_cart_discount_unrelated->set_name( 'CI Multi-select cart discount unrelated product' );
$multiselect_cart_discount_unrelated->set_status( 'publish' );
$multiselect_cart_discount_unrelated->set_regular_price( '9.00' );
$multiselect_cart_discount_unrelated->set_price( '9.00' );
$multiselect_cart_discount_unrelated_id = $multiselect_cart_discount_unrelated->save();
codematrix_runtime_assert(
	$multiselect_cart_discount_product_a_id > 0
	&& $multiselect_cart_discount_product_b_id > 0
	&& $multiselect_cart_discount_unrelated_id > 0,
	'Multi-select cart discount selected and unrelated product fixtures are created'
);
$multiselect_cart_discount_rule_id = wp_insert_post(
	array(
		'post_type'   => 'b2bking_rule',
		'post_status' => 'publish',
		'post_title'  => 'CI Multi-select cart discount quantity condition',
	)
);
codematrix_runtime_assert(
	$multiselect_cart_discount_rule_id > 0,
	'Multi-select cart discount rule is created'
);
update_post_meta( $multiselect_cart_discount_rule_id, 'b2bking_rule_what', 'discount_percentage' );
update_post_meta( $multiselect_cart_discount_rule_id, 'b2bking_rule_applies', 'multiple_options' );
update_post_meta(
	$multiselect_cart_discount_rule_id,
	'b2bking_rule_applies_multiple_options',
	'product_' . $multiselect_cart_discount_product_a_id . ',product_' . $multiselect_cart_discount_product_b_id
);
update_post_meta( $multiselect_cart_discount_rule_id, 'b2bking_rule_who', 'group_' . $dynamic_group_id );
update_post_meta( $multiselect_cart_discount_rule_id, 'b2bking_rule_howmuch', '10' );
update_post_meta( $multiselect_cart_discount_rule_id, 'b2bking_rule_discountname', 'CI Multi-select cart discount' );
update_post_meta( $multiselect_cart_discount_rule_id, 'b2bking_rule_conditions', 'product_quantity;equal;5' );
$pre_multiselect_cart_discount_cart = WC()->cart;
$pre_multiselect_cart_discount_user_id = get_current_user_id();
$previous_multiselect_discount_rule_ids = get_option( 'b2bking_have_discount_rules_list_ids', '' );
$previous_multiselect_discount_rule_elements = get_option( 'b2bking_have_discount_rules_list_ids_elements', array() );
$multiselect_discount_rule_ids_for_test = array_filter( array_map( 'absint', explode( ',', (string) $previous_multiselect_discount_rule_ids ) ) );
$multiselect_discount_rule_ids_for_test[] = $multiselect_cart_discount_rule_id;
update_option( 'b2bking_have_discount_rules_list_ids', implode( ',', array_unique( $multiselect_discount_rule_ids_for_test ) ) );
$multiselect_discount_rule_elements_for_test = is_array( $previous_multiselect_discount_rule_elements ) ? $previous_multiselect_discount_rule_elements : array();
$multiselect_discount_group_key = 'group_' . $dynamic_group_id;
$multiselect_discount_group_rule_ids = isset( $multiselect_discount_rule_elements_for_test[ $multiselect_discount_group_key ] ) ? $multiselect_discount_rule_elements_for_test[ $multiselect_discount_group_key ] : array();
$multiselect_discount_group_rule_ids[] = $multiselect_cart_discount_rule_id;
$multiselect_discount_rule_elements_for_test[ $multiselect_discount_group_key ] = array_values( array_unique( $multiselect_discount_group_rule_ids ) );
update_option( 'b2bking_have_discount_rules_list_ids_elements', $multiselect_discount_rule_elements_for_test );
$multiselect_cart_discount_cart = new WC_Cart();
WC()->cart = $multiselect_cart_discount_cart;
wp_set_current_user( $dynamic_user_id );
codematrix_runtime_assert(
	$multiselect_cart_discount_cart->add_to_cart( $multiselect_cart_discount_product_a_id, 2, 0, array(), array( 'ci_multi_discount_line' => 'a-one' ) )
	&& $multiselect_cart_discount_cart->add_to_cart( $multiselect_cart_discount_product_a_id, 3, 0, array(), array( 'ci_multi_discount_line' => 'a-two' ) )
	&& $multiselect_cart_discount_cart->add_to_cart( $multiselect_cart_discount_product_b_id, 4 )
	&& $multiselect_cart_discount_cart->add_to_cart( $multiselect_cart_discount_unrelated_id, 100 ),
	'Multi-select cart discount cart contains duplicate product A lines, selected product B and an unrelated product'
);
$multiselect_cart_discount_cart->calculate_totals();
$GLOBALS['b2bking_data'] = array();
B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_cart_discount( $multiselect_cart_discount_cart );
$multiselect_cart_discount_fees = array();
foreach ( $multiselect_cart_discount_cart->get_fees() as $dynamic_fee ) {
	if ( 0 === strpos( $dynamic_fee->name, 'CI Multi-select cart discount' ) ) {
		$multiselect_cart_discount_fees[] = array(
			'name'   => $dynamic_fee->name,
			'amount' => (float) $dynamic_fee->amount,
		);
	}
}
codematrix_runtime_assert(
	1 === count( $multiselect_cart_discount_fees )
	&& 'CI Multi-select cart discount CI Multi-select cart discount product A' === $multiselect_cart_discount_fees[0]['name']
	&& -10.0 === $multiselect_cart_discount_fees[0]['amount'],
	'Multi-select cart discount aggregates product A duplicate lines to 5, excludes selected product B at 4, and excludes the unrelated product'
);
update_option( 'b2bking_have_discount_rules_list_ids', $previous_multiselect_discount_rule_ids );
update_option( 'b2bking_have_discount_rules_list_ids_elements', $previous_multiselect_discount_rule_elements );
WC()->cart = $pre_multiselect_cart_discount_cart;
$GLOBALS['b2bking_data'] = array();
wp_set_current_user( $pre_multiselect_cart_discount_user_id );
wp_delete_post( $multiselect_cart_discount_rule_id, true );
wp_delete_post( $multiselect_cart_discount_product_a_id, true );
wp_delete_post( $multiselect_cart_discount_product_b_id, true );
wp_delete_post( $multiselect_cart_discount_unrelated_id, true );

// Multi-select category/tag discount conditions must aggregate all cart lines
// in the taxonomy scope and exclude products outside that scope.
$taxonomy_cart_discount_category = wp_insert_term(
	'CI Dynamic Rules category',
	'product_cat',
	array( 'slug' => 'ci-dynamic-rules-category' )
);
$taxonomy_cart_discount_tag = wp_insert_term(
	'CI Dynamic Rules tag',
	'product_tag',
	array( 'slug' => 'ci-dynamic-rules-tag' )
);
$taxonomy_cart_discount_product_a = new WC_Product_Simple();
$taxonomy_cart_discount_product_a->set_name( 'CI Taxonomy cart discount product A' );
$taxonomy_cart_discount_product_a->set_status( 'publish' );
$taxonomy_cart_discount_product_a->set_regular_price( '20.00' );
$taxonomy_cart_discount_product_a->set_price( '20.00' );
$taxonomy_cart_discount_product_a_id = $taxonomy_cart_discount_product_a->save();
$taxonomy_cart_discount_product_b = new WC_Product_Simple();
$taxonomy_cart_discount_product_b->set_name( 'CI Taxonomy cart discount product B' );
$taxonomy_cart_discount_product_b->set_status( 'publish' );
$taxonomy_cart_discount_product_b->set_regular_price( '35.00' );
$taxonomy_cart_discount_product_b->set_price( '35.00' );
$taxonomy_cart_discount_product_b_id = $taxonomy_cart_discount_product_b->save();
$taxonomy_cart_discount_unrelated = new WC_Product_Simple();
$taxonomy_cart_discount_unrelated->set_name( 'CI Taxonomy cart discount unrelated product' );
$taxonomy_cart_discount_unrelated->set_status( 'publish' );
$taxonomy_cart_discount_unrelated->set_regular_price( '9.00' );
$taxonomy_cart_discount_unrelated->set_price( '9.00' );
$taxonomy_cart_discount_unrelated_id = $taxonomy_cart_discount_unrelated->save();
$taxonomy_cart_discount_terms_created = ! is_wp_error( $taxonomy_cart_discount_category )
	&& ! is_wp_error( $taxonomy_cart_discount_tag )
	&& $taxonomy_cart_discount_product_a_id > 0
	&& $taxonomy_cart_discount_product_b_id > 0
	&& $taxonomy_cart_discount_unrelated_id > 0;
if ( $taxonomy_cart_discount_terms_created ) {
	wp_set_object_terms( $taxonomy_cart_discount_product_a_id, array( (int) $taxonomy_cart_discount_category['term_id'] ), 'product_cat' );
	wp_set_object_terms( $taxonomy_cart_discount_product_b_id, array( (int) $taxonomy_cart_discount_category['term_id'] ), 'product_cat' );
	wp_set_object_terms( $taxonomy_cart_discount_product_a_id, array( (int) $taxonomy_cart_discount_tag['term_id'] ), 'product_tag' );
	wp_set_object_terms( $taxonomy_cart_discount_product_b_id, array( (int) $taxonomy_cart_discount_tag['term_id'] ), 'product_tag' );
}
codematrix_runtime_assert(
	$taxonomy_cart_discount_terms_created,
	'Category/tag cart discount terms and product fixtures are created'
);
$taxonomy_cart_discount_category_rule_id = wp_insert_post(
	array(
		'post_type'   => 'b2bking_rule',
		'post_status' => 'publish',
		'post_title'  => 'CI Category cart discount quantity condition',
	)
);
$taxonomy_cart_discount_tag_rule_id = wp_insert_post(
	array(
		'post_type'   => 'b2bking_rule',
		'post_status' => 'publish',
		'post_title'  => 'CI Tag cart discount quantity condition',
	)
);
codematrix_runtime_assert(
	$taxonomy_cart_discount_category_rule_id > 0 && $taxonomy_cart_discount_tag_rule_id > 0,
	'Category and tag cart discount rules are created'
);
foreach ( array( $taxonomy_cart_discount_category_rule_id, $taxonomy_cart_discount_tag_rule_id ) as $taxonomy_cart_discount_rule_id ) {
	update_post_meta( $taxonomy_cart_discount_rule_id, 'b2bking_rule_what', 'discount_percentage' );
	update_post_meta( $taxonomy_cart_discount_rule_id, 'b2bking_rule_applies', 'multiple_options' );
	update_post_meta( $taxonomy_cart_discount_rule_id, 'b2bking_rule_who', 'group_' . $dynamic_group_id );
}
update_post_meta( $taxonomy_cart_discount_category_rule_id, 'b2bking_rule_applies_multiple_options', 'category_' . (int) $taxonomy_cart_discount_category['term_id'] );
update_post_meta( $taxonomy_cart_discount_category_rule_id, 'b2bking_rule_howmuch', '10' );
update_post_meta( $taxonomy_cart_discount_category_rule_id, 'b2bking_rule_discountname', 'CI Category Quantity Discount' );
update_post_meta( $taxonomy_cart_discount_category_rule_id, 'b2bking_rule_conditions', 'category_product_quantity;equal;9' );
update_post_meta( $taxonomy_cart_discount_tag_rule_id, 'b2bking_rule_applies_multiple_options', 'tag_' . (int) $taxonomy_cart_discount_tag['term_id'] );
update_post_meta( $taxonomy_cart_discount_tag_rule_id, 'b2bking_rule_howmuch', '5' );
update_post_meta( $taxonomy_cart_discount_tag_rule_id, 'b2bking_rule_discountname', 'CI Tag Quantity Discount' );
update_post_meta( $taxonomy_cart_discount_tag_rule_id, 'b2bking_rule_conditions', 'tag_product_quantity;equal;9' );
$pre_taxonomy_cart_discount_cart = WC()->cart;
$pre_taxonomy_cart_discount_user_id = get_current_user_id();
$previous_taxonomy_discount_rule_ids = get_option( 'b2bking_have_discount_rules_list_ids', '' );
$previous_taxonomy_discount_rule_elements = get_option( 'b2bking_have_discount_rules_list_ids_elements', array() );
$taxonomy_discount_rule_ids_for_test = array_filter( array_map( 'absint', explode( ',', (string) $previous_taxonomy_discount_rule_ids ) ) );
$taxonomy_discount_rule_ids_for_test[] = $taxonomy_cart_discount_category_rule_id;
$taxonomy_discount_rule_ids_for_test[] = $taxonomy_cart_discount_tag_rule_id;
update_option( 'b2bking_have_discount_rules_list_ids', implode( ',', array_unique( $taxonomy_discount_rule_ids_for_test ) ) );
$taxonomy_discount_rule_elements_for_test = is_array( $previous_taxonomy_discount_rule_elements ) ? $previous_taxonomy_discount_rule_elements : array();
$taxonomy_discount_group_key = 'group_' . $dynamic_group_id;
$taxonomy_discount_group_rule_ids = isset( $taxonomy_discount_rule_elements_for_test[ $taxonomy_discount_group_key ] ) ? $taxonomy_discount_rule_elements_for_test[ $taxonomy_discount_group_key ] : array();
$taxonomy_discount_group_rule_ids[] = $taxonomy_cart_discount_category_rule_id;
$taxonomy_discount_group_rule_ids[] = $taxonomy_cart_discount_tag_rule_id;
$taxonomy_discount_rule_elements_for_test[ $taxonomy_discount_group_key ] = array_values( array_unique( $taxonomy_discount_group_rule_ids ) );
update_option( 'b2bking_have_discount_rules_list_ids_elements', $taxonomy_discount_rule_elements_for_test );
$taxonomy_cart_discount_cart = new WC_Cart();
WC()->cart = $taxonomy_cart_discount_cart;
wp_set_current_user( $dynamic_user_id );
codematrix_runtime_assert(
	$taxonomy_cart_discount_cart->add_to_cart( $taxonomy_cart_discount_product_a_id, 2, 0, array(), array( 'ci_taxonomy_discount_line' => 'a-one' ) )
	&& $taxonomy_cart_discount_cart->add_to_cart( $taxonomy_cart_discount_product_a_id, 3, 0, array(), array( 'ci_taxonomy_discount_line' => 'a-two' ) )
	&& $taxonomy_cart_discount_cart->add_to_cart( $taxonomy_cart_discount_product_b_id, 4 )
	&& $taxonomy_cart_discount_cart->add_to_cart( $taxonomy_cart_discount_unrelated_id, 100 ),
	'Category/tag cart contains duplicate category/tag product lines and an unrelated product'
);
$taxonomy_cart_discount_cart->calculate_totals();
$GLOBALS['b2bking_data'] = array();
B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_cart_discount( $taxonomy_cart_discount_cart );
$taxonomy_cart_discount_fees = array();
foreach ( $taxonomy_cart_discount_cart->get_fees() as $dynamic_fee ) {
	if ( 0 === strpos( $dynamic_fee->name, 'CI Category Quantity Discount' ) ) {
		$taxonomy_cart_discount_fees['category'] = (float) $dynamic_fee->amount;
	} elseif ( 0 === strpos( $dynamic_fee->name, 'CI Tag Quantity Discount' ) ) {
		$taxonomy_cart_discount_fees['tag'] = (float) $dynamic_fee->amount;
	}
}
codematrix_runtime_assert(
	isset( $taxonomy_cart_discount_fees['category'] )
	&& -24.0 === $taxonomy_cart_discount_fees['category']
	&& isset( $taxonomy_cart_discount_fees['tag'] )
	&& -12.0 === $taxonomy_cart_discount_fees['tag'],
	'Category and tag cart discounts aggregate the scoped products 2 + 3 + 4 = 9, exclude the unrelated product, and calculate 10% and 5% fees'
);
update_option( 'b2bking_have_discount_rules_list_ids', $previous_taxonomy_discount_rule_ids );
update_option( 'b2bking_have_discount_rules_list_ids_elements', $previous_taxonomy_discount_rule_elements );
WC()->cart = $pre_taxonomy_cart_discount_cart;
$GLOBALS['b2bking_data'] = array();
wp_set_current_user( $pre_taxonomy_cart_discount_user_id );
wp_delete_post( $taxonomy_cart_discount_category_rule_id, true );
wp_delete_post( $taxonomy_cart_discount_tag_rule_id, true );
wp_delete_post( $taxonomy_cart_discount_product_a_id, true );
wp_delete_post( $taxonomy_cart_discount_product_b_id, true );
wp_delete_post( $taxonomy_cart_discount_unrelated_id, true );
if ( ! is_wp_error( $taxonomy_cart_discount_category ) ) {
	wp_delete_term( (int) $taxonomy_cart_discount_category['term_id'], 'product_cat' );
}
if ( ! is_wp_error( $taxonomy_cart_discount_tag ) ) {
	wp_delete_term( (int) $taxonomy_cart_discount_tag['term_id'], 'product_tag' );
}

$bogo_rule_id = wp_insert_post(
	array(
		'post_type'   => 'b2bking_rule',
		'post_status' => 'publish',
		'post_title'  => 'CI Dynamic Rules BOGO discount',
	)
);
codematrix_runtime_assert( $bogo_rule_id > 0, 'Dynamic Rules BOGO rule is created' );
update_post_meta( $bogo_rule_id, 'b2bking_rule_what', 'bogo_discount' );
update_post_meta( $bogo_rule_id, 'b2bking_rule_applies', 'product_' . $dynamic_product_id );
update_post_meta( $bogo_rule_id, 'b2bking_rule_who', 'group_' . $dynamic_group_id );
update_post_meta( $bogo_rule_id, 'b2bking_rule_howmuch', '2' );
update_post_meta( $bogo_rule_id, 'b2bking_rule_conditions', '' );
update_option(
	'b2bking_have_bogo_discount_rules_list_ids_elements',
	array( 'group_' . $dynamic_group_id => array( $bogo_rule_id ) )
);
update_option( 'b2bking_have_bogo_discount_rules_list_ids', (string) $bogo_rule_id );

$dynamic_bogo_cart = new WC_Cart();
codematrix_runtime_assert( $dynamic_bogo_cart->add_to_cart( $dynamic_product_id, 2 ), 'Dynamic Rules BOGO product is added twice to the B2B test cart' );
WC()->cart = $dynamic_bogo_cart;
$dynamic_bogo_cart->calculate_totals();
$GLOBALS['b2bking_data'] = array();
wp_set_current_user( $dynamic_user_id );
B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_bogo_discount( $dynamic_bogo_cart );
$dynamic_bogo_fees = $dynamic_bogo_cart->get_fees();
$dynamic_bogo_discount_amount = null;
foreach ( $dynamic_bogo_fees as $dynamic_fee ) {
	if ( isset( $dynamic_fee->b2bking_bogo_line_total ) ) {
		$dynamic_bogo_discount_amount = (float) $dynamic_fee->amount;
		break;
	}
}
codematrix_runtime_assert( -100.0 === $dynamic_bogo_discount_amount, 'Dynamic Rules BOGO grants one free unit when the eligible B2B cart contains two units priced at 100.00 each' );

$dynamic_b2c_bogo_cart = new WC_Cart();
codematrix_runtime_assert( $dynamic_b2c_bogo_cart->add_to_cart( $dynamic_product_id, 2 ), 'Dynamic Rules BOGO control product is added twice to the B2C test cart' );
WC()->cart = $dynamic_b2c_bogo_cart;
$dynamic_b2c_bogo_cart->calculate_totals();
$GLOBALS['b2bking_data'] = array();
wp_set_current_user( $dynamic_b2c_user_id );
B2bking_Dynamic_Rules::codematrix_b2b_dynamic_rule_bogo_discount( $dynamic_b2c_bogo_cart );
$dynamic_b2c_bogo_fees = $dynamic_b2c_bogo_cart->get_fees();
$dynamic_b2c_bogo_discount_found = false;
foreach ( $dynamic_b2c_bogo_fees as $dynamic_fee ) {
	if ( isset( $dynamic_fee->b2bking_bogo_line_total ) ) {
		$dynamic_b2c_bogo_discount_found = true;
		break;
	}
}
codematrix_runtime_assert( false === $dynamic_b2c_bogo_discount_found, 'Dynamic Rules BOGO is not applied outside the selected B2B group' );
remove_filter( 'woocommerce_cart_totals_get_fees_from_cart_taxes', array( 'B2bking_Dynamic_Rules', 'codematrix_b2b_dynamic_rule_bogo_fee_taxes' ), 10 );


 // Minimum Order cart-total quantity: aggregate the cart's quantity and enforce
 // strict less-than semantics at the configured threshold.
$minmax_rule_id = wp_insert_post(
	array(
		'post_type'   => 'b2bking_rule',
		'post_status' => 'publish',
		'post_title'  => 'CI Minimum Order cart quantity',
	)
);
$minmax_rule_option = 'b2bking_have_minmax_rules_list_ids_elements';
$previous_minmax_rule_option = get_option( $minmax_rule_option, '__codematrix_missing__' );
$minmax_group_key = 'group_' . $dynamic_group_id;
update_option( $minmax_rule_option, array( $minmax_group_key => array( $minmax_rule_id ) ) );
update_post_meta( $minmax_rule_id, 'b2bking_rule_what', 'minimum_order' );
update_post_meta( $minmax_rule_id, 'b2bking_rule_quantity_value', 'quantity' );
update_post_meta( $minmax_rule_id, 'b2bking_rule_howmuch', '6' );
update_post_meta( $minmax_rule_id, 'b2bking_rule_applies', 'cart_total' );
$previous_minmax_cart = WC()->cart;
$previous_minmax_user = get_current_user_id();
$minmax_cart = new WC_Cart();
WC()->cart = $minmax_cart;
codematrix_runtime_assert(
	$minmax_cart->add_to_cart( $dynamic_product_id, 2.1, 0, array(), array( 'ci_minmax_line' => 'first' ) )
	&& $minmax_cart->add_to_cart( $dynamic_product_id, 3.1, 0, array(), array( 'ci_minmax_line' => 'second' ) ),
	'Minimum Order fixture contains duplicate cart lines with fractional quantities 2.1 and 3.1'
);
$minmax_cart->calculate_totals();
$minmax_product_data = wc_get_product( $dynamic_product_id );
codematrix_runtime_assert( $minmax_product_data instanceof WC_Product, 'Minimum Order fixture product data can be loaded' );
foreach ( array_keys( $minmax_cart->cart_contents ) as $minmax_cart_item_key ) {
	$minmax_cart->cart_contents[ $minmax_cart_item_key ]['data'] = clone $minmax_product_data;
}
wp_set_current_user( $dynamic_user_id );
$disable_minmax_request_cache = static function( $enabled ) {
	return false;
};
add_filter( 'b2bking_dynamic_rule_request_cache_enabled', $disable_minmax_request_cache );
add_filter( 'b2bking_dynamic_rule_minmax_request_cache_enabled', $disable_minmax_request_cache );
$GLOBALS['b2bking_data'] = array();
B2bking_Dynamic_Rules::codematrix_b2b_dynamic_minmax_order_amount();
$minimum_quantity_notices = wc_get_notices( 'error' );
codematrix_runtime_assert(
	! empty( $minimum_quantity_notices ),
	'Minimum Order cart-total quantity rejects fractional cart total 5.2 when the minimum is 5.5'
);
wc_clear_notices();
update_post_meta( $minmax_rule_id, 'b2bking_rule_howmuch', '5.2' );
$GLOBALS['b2bking_data'] = array();
B2bking_Dynamic_Rules::codematrix_b2b_dynamic_minmax_order_amount();
codematrix_runtime_assert(
	empty( wc_get_notices( 'error' ) ),
	'Minimum Order cart-total quantity accepts the fractional minimum boundary of 5.2'
);
update_post_meta( $minmax_rule_id, 'b2bking_rule_what', 'maximum_order' );
update_post_meta( $minmax_rule_id, 'b2bking_rule_howmuch', '5.5' );
$GLOBALS['b2bking_data'] = array();
B2bking_Dynamic_Rules::codematrix_b2b_dynamic_minmax_order_amount();
codematrix_runtime_assert(
	empty( wc_get_notices( 'error' ) ),
	'Maximum Order cart-total quantity accepts fractional cart total 5.2 below maximum 5.5'
);
update_post_meta( $minmax_rule_id, 'b2bking_rule_howmuch', '5.1' );
$GLOBALS['b2bking_data'] = array();
B2bking_Dynamic_Rules::codematrix_b2b_dynamic_minmax_order_amount();
codematrix_runtime_assert(
	! empty( wc_get_notices( 'error' ) ),
	'Maximum Order cart-total quantity rejects fractional cart total 5.2 above maximum 5.1'
);
remove_filter( 'b2bking_dynamic_rule_request_cache_enabled', $disable_minmax_request_cache );
remove_filter( 'b2bking_dynamic_rule_minmax_request_cache_enabled', $disable_minmax_request_cache );
if ( '__codematrix_missing__' === $previous_minmax_rule_option ) {
	delete_option( $minmax_rule_option );
} else {
	update_option( $minmax_rule_option, $previous_minmax_rule_option );
}
WC()->cart = $previous_minmax_cart;
wp_set_current_user( $previous_minmax_user );
$GLOBALS['b2bking_data'] = array();
wp_delete_post( $minmax_rule_id, true );
wc_clear_notices();


 // Product editor min/max/step saving accepts finite non-negative scalars,
 // clears explicit empty values, and preserves saved values for invalid input.
if ( ! class_exists( 'B2bking_Admin', false ) ) {
	require_once dirname( __DIR__, 2 ) . '/admin/class-b2bking-admin.php';
}
codematrix_runtime_assert(
	class_exists( 'B2bking_Admin', false ) && method_exists( 'B2bking_Admin', 'codematrix_b2b_individual_product_pricing_data_save' ),
	'Product editor quantity settings save callback is available'
);
$product_settings_admin = ( new ReflectionClass( 'B2bking_Admin' ) )->newInstanceWithoutConstructor();
$previous_product_settings_user = get_current_user_id();
$product_settings_admin_ids = get_users( array( 'role' => 'administrator', 'number' => 1, 'fields' => 'ID' ) );
if ( ! empty( $product_settings_admin_ids ) ) {
	wp_set_current_user( (int) reset( $product_settings_admin_ids ) );
}
$product_settings_id = wp_insert_post(
	array(
		'post_type'   => 'product',
		'post_status' => 'publish',
		'post_title'  => 'CI Product quantity settings save',
	)
);
codematrix_runtime_assert( $product_settings_id > 0, 'Product editor quantity settings fixture is created' );
$product_quantity_meta_key = 'b2bking_quantity_product_min_b2c';
$previous_product_quantity_meta = get_post_meta( $product_settings_id, $product_quantity_meta_key, true );
$had_product_quantity_meta = metadata_exists( 'post', $product_settings_id, $product_quantity_meta_key );
$previous_product_settings_post = $_POST;
$previous_product_settings_request = $_REQUEST;
$previous_minmax_force_disabled = get_option( 'b2bking_product_minmaxstep_force_disabled', '__codematrix_missing__' );
$product_settings_nonce = wp_create_nonce( 'b2bking_save_metabox_product_' . $product_settings_id );
$product_settings_nonce_fields = array( 'b2bking_metabox_nonce' => $product_settings_nonce );
$previous_minmax_disabled_setting = get_option( 'b2bking_disable_product_level_minmaxstep_setting', '__codematrix_missing__' );

$_POST = array_merge( $product_settings_nonce_fields, array( $product_quantity_meta_key => '1.25' ) );
$product_settings_admin->codematrix_b2b_individual_product_pricing_data_save( $product_settings_id );
codematrix_runtime_assert(
	'1.25' === get_post_meta( $product_settings_id, $product_quantity_meta_key, true ),
	'Product editor saves a valid fractional minimum quantity'
);

$_POST = array_merge( $product_settings_nonce_fields, array( $product_quantity_meta_key => '0' ) );
$product_settings_admin->codematrix_b2b_individual_product_pricing_data_save( $product_settings_id );
codematrix_runtime_assert(
	'0' === get_post_meta( $product_settings_id, $product_quantity_meta_key, true ),
	'Product editor preserves an explicit zero minimum quantity'
);

foreach ( array( '-1', 'not-a-number', '1e309', array( '1.5' ) ) as $invalid_product_quantity ) {
	update_post_meta( $product_settings_id, $product_quantity_meta_key, '3.5' );
	$_POST = array_merge( $product_settings_nonce_fields, array( $product_quantity_meta_key => $invalid_product_quantity ) );
	$product_settings_admin->codematrix_b2b_individual_product_pricing_data_save( $product_settings_id );
	codematrix_runtime_assert(
		'3.5' === get_post_meta( $product_settings_id, $product_quantity_meta_key, true ),
		'Product editor preserves the saved minimum quantity for invalid input ' . ( is_array( $invalid_product_quantity ) ? 'array' : (string) $invalid_product_quantity )
	);
}

$_POST = array_merge( $product_settings_nonce_fields, array( $product_quantity_meta_key => '' ) );
$product_settings_admin->codematrix_b2b_individual_product_pricing_data_save( $product_settings_id );
codematrix_runtime_assert(
	'' === get_post_meta( $product_settings_id, $product_quantity_meta_key, true ),
	'Product editor clears a minimum quantity when an explicit empty value is submitted'
);

update_post_meta( $product_settings_id, $product_quantity_meta_key, '4.25' );
$_POST = $product_settings_nonce_fields;
$product_settings_admin->codematrix_b2b_individual_product_pricing_data_save( $product_settings_id );
codematrix_runtime_assert(
	'4.25' === get_post_meta( $product_settings_id, $product_quantity_meta_key, true ),
	'Product editor preserves a saved minimum quantity when the field is omitted'
);

$_POST = $previous_product_settings_post;
$_REQUEST = $previous_product_settings_request;
if ( '__codematrix_missing__' === $previous_minmax_force_disabled ) {
	delete_option( 'b2bking_product_minmaxstep_force_disabled' );
} else {
	update_option( 'b2bking_product_minmaxstep_force_disabled', $previous_minmax_force_disabled );
}
if ( '__codematrix_missing__' === $previous_minmax_disabled_setting ) {
	delete_option( 'b2bking_disable_product_level_minmaxstep_setting' );
} else {
	update_option( 'b2bking_disable_product_level_minmaxstep_setting', $previous_minmax_disabled_setting );
}
if ( $had_product_quantity_meta ) {
	update_post_meta( $product_settings_id, $product_quantity_meta_key, $previous_product_quantity_meta );
} else {
	delete_post_meta( $product_settings_id, $product_quantity_meta_key );
}
wp_delete_post( $product_settings_id, true );


 // Required Multiple rule save accepts finite positive integer/fractional steps
 // and leaves the previously saved value untouched for invalid submissions.
$required_multiple_save_rule_previous_user = get_current_user_id();
$required_multiple_save_admin_ids = get_users( array( 'role' => 'administrator', 'number' => 1, 'fields' => 'ID' ) );
if ( ! empty( $required_multiple_save_admin_ids ) ) {
	wp_set_current_user( (int) reset( $required_multiple_save_admin_ids ) );
}
$required_multiple_save_rule_id = wp_insert_post(
	array(
		'post_type'   => 'b2bking_rule',
		'post_status' => 'publish',
		'post_title'  => 'CI Required Multiple rule save validation',
	)
);
codematrix_runtime_assert( $required_multiple_save_rule_id > 0, 'Required Multiple rule-save fixture is created' );
$previous_rule_save_post = $_POST;
$previous_rule_save_request = $_REQUEST;
$required_multiple_save_nonce = wp_create_nonce( 'b2bking_save_metabox_b2bking_rule_' . $required_multiple_save_rule_id );
$_POST = array(
	'b2bking_metabox_nonce'       => $required_multiple_save_nonce,
	'b2bking_rule_select_what'    => 'required_multiple',
	'b2bking_rule_select_howmuch' => '4',
);
$product_settings_admin->codematrix_b2b_save_rules_metaboxes( $required_multiple_save_rule_id );
codematrix_runtime_assert(
	'4' === get_post_meta( $required_multiple_save_rule_id, 'b2bking_rule_howmuch', true ),
	'Required Multiple rule save accepts a positive integer step'
);
$_POST['b2bking_rule_select_howmuch'] = '0.5';
$product_settings_admin->codematrix_b2b_save_rules_metaboxes( $required_multiple_save_rule_id );
codematrix_runtime_assert(
	'0.5' === get_post_meta( $required_multiple_save_rule_id, 'b2bking_rule_howmuch', true ),
	'Required Multiple rule save accepts a positive fractional step'
);

foreach ( array( '', 'not-a-number', '0', '-1', '1e309', array( '2' ) ) as $invalid_required_multiple_step ) {
	update_post_meta( $required_multiple_save_rule_id, 'b2bking_rule_howmuch', '2.75' );
	$_POST['b2bking_rule_select_howmuch'] = $invalid_required_multiple_step;
	$product_settings_admin->codematrix_b2b_save_rules_metaboxes( $required_multiple_save_rule_id );
	codematrix_runtime_assert(
		'2.75' === get_post_meta( $required_multiple_save_rule_id, 'b2bking_rule_howmuch', true ),
		'Required Multiple rule save preserves the prior step for invalid input ' . ( is_array( $invalid_required_multiple_step ) ? 'array' : (string) $invalid_required_multiple_step )
	);
}
$_POST = $previous_rule_save_post;
$_REQUEST = $previous_rule_save_request;
wp_delete_post( $required_multiple_save_rule_id, true );
wp_set_current_user( $required_multiple_save_rule_previous_user );
wp_set_current_user( $previous_product_settings_user );
B2bking_Admin::codematrix_b2b_calculate_rule_numbers_database();

/*
 * Group Rules PRO: exercise the real order-triggered group transition.
 * Use an isolated customer, target group, published rule and paid WooCommerce order.
 */
codematrix_runtime_assert(
	class_exists( 'B2BKing_Group_Rules_Pro' ),
	'Group Rules PRO runtime class is loaded by the plugin bootstrap'
);
$group_rules_customer_id = wp_insert_user(
	array(
		'user_login' => 'ci_group_rules_customer',
		'user_pass'  => wp_generate_password(),
		'user_email' => 'ci-group-rules-customer@example.test',
		'role'       => 'customer',
	)
);
codematrix_runtime_assert( ! is_wp_error( $group_rules_customer_id ), 'Group Rules customer is created' );
$group_rules_source_group_id = $dynamic_group_id;
$group_rules_target_group_id = wp_insert_post(
	array(
		'post_type'   => 'b2bking_group',
		'post_status' => 'publish',
		'post_title'  => 'CI Group Rules target group',
	)
);
codematrix_runtime_assert( $group_rules_target_group_id > 0, 'Group Rules target group is created' );
update_user_meta( $group_rules_customer_id, 'b2bking_b2buser', 'yes' );
update_user_meta( $group_rules_customer_id, 'b2bking_customergroup', $group_rules_source_group_id );
$group_rules_order = new WC_Order();
$group_rules_order->set_customer_id( $group_rules_customer_id );
$group_rules_order->set_status( 'completed' );
$group_rules_order->set_total( 150 );
$group_rules_order->set_currency( get_woocommerce_currency() );
$group_rules_order_id = $group_rules_order->save();
codematrix_runtime_assert( $group_rules_order_id > 0, 'Group Rules qualifying completed order is saved' );
$group_rules_order = wc_get_order( $group_rules_order_id );
$group_rules_rule_id = wp_insert_post(
	array(
		'post_type'   => 'b2bking_grule',
		'post_status' => 'publish',
		'post_title'  => 'CI Group Rules lifetime spend promotion',
	)
);
codematrix_runtime_assert( $group_rules_rule_id > 0, 'Group Rules PRO rule is created as a published Group Rule record' );

// Destination group identifiers must be fully numeric after the optional group_ prefix.
$group_rules_group_id_method = new ReflectionMethod( 'B2BKing_Group_Rules_Pro', 'codematrix_b2b_group_rule_get_valid_group_id' );
$group_rules_group_id_method->setAccessible( true );
codematrix_runtime_assert(
    123 === $group_rules_group_id_method->invoke( null, 'group_123' )
    && 123 === $group_rules_group_id_method->invoke( null, '123' )
    && 123 === $group_rules_group_id_method->invoke( null, 'group_000123' )
    && 0 === $group_rules_group_id_method->invoke( null, 'group_123abc' )
    && 0 === $group_rules_group_id_method->invoke( null, '123abc' )
    && 0 === $group_rules_group_id_method->invoke( null, 'group_0' )
    && 0 === $group_rules_group_id_method->invoke( null, 'group_999999999999999999999' )
    && 0 === $group_rules_group_id_method->invoke( null, array( 'group_123' ) ),
    'Group Rules target group ID parser accepts only complete positive numeric IDs'
);

$group_rules_threshold_sanitizer_method = new ReflectionMethod( 'B2BKing_Group_Rules_Pro', 'codematrix_b2b_group_rule_sanitize_threshold_display' );
$group_rules_threshold_sanitizer_method->setAccessible( true );
$group_rules_threshold_sanitized = $group_rules_threshold_sanitizer_method->invoke(
    null,
    '<span class="woocommerce-Price-amount amount"><bdi>100</bdi></span><img src=x onerror=alert(4)><script>alert(5)</script>'
);
codematrix_runtime_assert(
    false !== strpos( $group_rules_threshold_sanitized, '<span class="woocommerce-Price-amount amount">' )
    && false !== strpos( $group_rules_threshold_sanitized, '<bdi>100</bdi>' )
    && false === stripos( $group_rules_threshold_sanitized, 'onerror' )
    && false === stripos( $group_rules_threshold_sanitized, '<script' ),
    'Group Rules threshold formatting preserves WooCommerce price markup while stripping unsafe HTML'
);

// A failed metadata save must also restore the post title and status changed by the editor.
$group_rules_rollback_test_id = wp_insert_post(
    array(
        'post_type' => 'b2bking_grule',
        'post_status' => 'draft',
        'post_title' => 'CI Group Rules original title',
    ),
    true
);
codematrix_runtime_assert(
    ! is_wp_error( $group_rules_rollback_test_id ) && $group_rules_rollback_test_id > 0,
    'Group Rules rollback fixture is created'
);
$group_rules_rollback_original = get_post( $group_rules_rollback_test_id );
$group_rules_rollback_snapshot = array(
    'post_title' => $group_rules_rollback_original->post_title,
    'post_status' => $group_rules_rollback_original->post_status,
);
wp_update_post(
    array(
        'ID' => $group_rules_rollback_test_id,
        'post_title' => 'CI Group Rules partially updated title',
        'post_status' => 'publish',
    )
);
$group_rules_instance = B2BKing_Group_Rules_Pro::get_instance();

$group_rules_persist_meta_method = new ReflectionMethod( 'B2BKing_Group_Rules_Pro', 'codematrix_b2b_group_rule_persist_rule_meta' );
$group_rules_persist_meta_method->setAccessible( true );

$group_rules_bulk_status_method = new ReflectionMethod( 'B2BKing_Group_Rules_Pro', 'codematrix_b2b_group_rule_persist_bulk_rule_status' );
$group_rules_bulk_status_method->setAccessible( true );

$group_rules_order_method = new ReflectionMethod( 'B2BKing_Group_Rules_Pro', 'codematrix_b2b_group_rule_persist_rule_order' );
$group_rules_order_method->setAccessible( true );
$group_rules_order_test_ids = array();
foreach ( array( 10, 30 ) as $position ) {
    $order_rule_id = wp_insert_post(
        array(
            'post_type' => 'b2bking_grule',
            'post_status' => 'publish',
            'post_title' => 'CI Group Rules order rollback ' . $position,
            'menu_order' => $position,
        ),
        true
    );
    codematrix_runtime_assert(
        !is_wp_error( $order_rule_id ) && $order_rule_id > 0,
        'Group Rules order rollback fixture at position ' . $position . ' is created'
    );
    $group_rules_order_test_ids[] = (int) $order_rule_id;
}
$group_rules_order_failed_id = $group_rules_order_test_ids[1];
$group_rules_order_failure_injected = false;
$group_rules_order_update_count = 0;
$group_rules_order_queries = array();
$group_rules_order_query_filter = static function ( $query ) use ( $wpdb, $group_rules_order_failed_id, &$group_rules_order_failure_injected, &$group_rules_order_update_count, &$group_rules_order_queries ) {
    if (
        is_string( $query )
        && stripos( $query, 'UPDATE' ) === 0
        && false !== strpos( $query, $wpdb->posts )
        && false !== stripos( $query, 'menu_order' )
    ) {
        $group_rules_order_queries[] = $query;
        ++$group_rules_order_update_count;
        if ( ! $group_rules_order_failure_injected && 2 === $group_rules_order_update_count ) {
            $group_rules_order_failure_injected = true;
            return 'UPDATE codematrix_missing_group_rules_order_table SET menu_order = 0 WHERE ID = ' . $group_rules_order_failed_id;
        }
    }
    return $query;
};
add_filter( 'query', $group_rules_order_query_filter, 10, 1 );
$group_rules_order_result = $group_rules_order_method->invoke(
    $group_rules_instance,
    $group_rules_order_test_ids,
    array( 30, 10 )
);
remove_filter( 'query', $group_rules_order_query_filter, 10 );
$group_rules_order_restored = (
    10 === (int) get_post_field( 'menu_order', $group_rules_order_test_ids[0] )
    && 30 === (int) get_post_field( 'menu_order', $group_rules_order_test_ids[1] )
);
codematrix_runtime_assert(
    false === $group_rules_order_result['success']
    && true === $group_rules_order_result['rollback_success']
    && true === $group_rules_order_restored,
    'Group Rules order update restores every original position when a later SQL update fails; result=' . wp_json_encode( $group_rules_order_result )
    . '; first_order=' . get_post_field( 'menu_order', $group_rules_order_test_ids[0] )
    . '; second_order=' . get_post_field( 'menu_order', $group_rules_order_test_ids[1] )
    . '; failure_injected=' . ( $group_rules_order_failure_injected ? 'yes' : 'no' )
    . '; update_queries=' . wp_json_encode( $group_rules_order_queries )
);
foreach ( $group_rules_order_test_ids as $order_rule_id ) {
    wp_delete_post( $order_rule_id, true );
}
$group_rules_bulk_test_ids = array();
foreach ( array( 'first', 'second' ) as $suffix ) {
    $bulk_rule_id = wp_insert_post(
        array(
            'post_type' => 'b2bking_grule',
            'post_status' => 'publish',
            'post_title' => 'CI Group Rules bulk status ' . $suffix,
        ),
        true
    );
    codematrix_runtime_assert(
        !is_wp_error( $bulk_rule_id ) && $bulk_rule_id > 0,
        'Group Rules bulk status fixture ' . $suffix . ' is created'
    );
    update_post_meta( $bulk_rule_id, 'b2bking_post_status_enabled', '0' );
    update_post_meta( $bulk_rule_id, 'b2bking_rule_enabled', '0' );
    $group_rules_bulk_test_ids[] = (int) $bulk_rule_id;
}
$group_rules_bulk_meta_filter = static function ( $check, $object_id, $meta_key ) use ( $group_rules_bulk_test_ids ) {
    if ( (int) $object_id === $group_rules_bulk_test_ids[1] && 'b2bking_rule_enabled' === $meta_key ) {
        return false;
    }
    return $check;
};
add_filter( 'update_post_metadata', $group_rules_bulk_meta_filter, 10, 5 );
$group_rules_bulk_status_result = $group_rules_bulk_status_method->invoke(
    $group_rules_instance,
    $group_rules_bulk_test_ids,
    true
);
remove_filter( 'update_post_metadata', $group_rules_bulk_meta_filter, 10 );
$group_rules_bulk_restored = true;
foreach ( $group_rules_bulk_test_ids as $bulk_rule_id ) {
    if (
        '0' !== get_post_meta( $bulk_rule_id, 'b2bking_post_status_enabled', true )
        || '0' !== get_post_meta( $bulk_rule_id, 'b2bking_rule_enabled', true )
    ) {
        $group_rules_bulk_restored = false;
    }
    wp_delete_post( $bulk_rule_id, true );
}
codematrix_runtime_assert(
    false === $group_rules_bulk_status_result['success']
    && true === $group_rules_bulk_status_result['rollback_success']
    && true === $group_rules_bulk_restored,
    'Group Rules bulk status update rolls every selected rule back when a later metadata write fails'
);
$group_rules_delete_method = new ReflectionMethod( 'B2BKing_Group_Rules_Pro', 'codematrix_b2b_group_rule_delete_group_rules' );
$group_rules_delete_method->setAccessible( true );
$group_rules_delete_ids = array();
foreach ( array( 'first', 'blocked' ) as $suffix ) {
    $delete_rule_id = wp_insert_post(
        array(
            'post_type' => 'b2bking_grule',
            'post_status' => 'publish',
            'post_title' => 'CI Group Rules delete ' . $suffix,
        ),
        true
    );
    codematrix_runtime_assert( !is_wp_error( $delete_rule_id ) && $delete_rule_id > 0, 'Group Rules delete fixture ' . $suffix . ' is created' );
    $group_rules_delete_ids[] = (int) $delete_rule_id;
}
$group_rules_delete_blocked_id = $group_rules_delete_ids[1];
$group_rules_pre_delete_filter = static function ( $check, $post, $force_delete ) use ( $group_rules_delete_blocked_id ) {
    if ( (int) $post->ID === $group_rules_delete_blocked_id ) {
        return false;
    }
    return $check;
};
add_filter( 'pre_delete_post', $group_rules_pre_delete_filter, 10, 3 );
$group_rules_partial_delete_result = $group_rules_delete_method->invoke( $group_rules_instance, $group_rules_delete_ids );
remove_filter( 'pre_delete_post', $group_rules_pre_delete_filter, 10 );
codematrix_runtime_assert(
    false === $group_rules_partial_delete_result['success']
    && array( $group_rules_delete_ids[0] ) === $group_rules_partial_delete_result['deleted_ids']
    && array( $group_rules_delete_blocked_id ) === $group_rules_partial_delete_result['failed_ids']
    && null === get_post( $group_rules_delete_ids[0] )
    && get_post( $group_rules_delete_blocked_id ) instanceof WP_Post,
    'Group Rules bulk deletion reports a partial failure and preserves the rule that WordPress refused to delete'
);
$group_rules_delete_success_result = $group_rules_delete_method->invoke( $group_rules_instance, array( $group_rules_delete_blocked_id ) );
codematrix_runtime_assert(
    true === $group_rules_delete_success_result['success']
    && array( $group_rules_delete_blocked_id ) === $group_rules_delete_success_result['deleted_ids']
    && null === get_post( $group_rules_delete_blocked_id ),
    'Group Rules bulk deletion reports success after every selected rule is removed'
);
$group_rules_other_post_id = wp_insert_post( array( 'post_type' => 'post', 'post_status' => 'draft', 'post_title' => 'CI non-Group-Rule delete guard' ), true );
$group_rules_wrong_type_delete_result = $group_rules_delete_method->invoke( $group_rules_instance, array( (int) $group_rules_other_post_id ) );
codematrix_runtime_assert(
    false === $group_rules_wrong_type_delete_result['success']
    && array( (int) $group_rules_other_post_id ) === $group_rules_wrong_type_delete_result['failed_ids']
    && get_post( $group_rules_other_post_id ) instanceof WP_Post,
    'Group Rules bulk deletion refuses to delete a post outside the Group Rules post type'
);
wp_delete_post( $group_rules_other_post_id, true );
$group_rules_toggle_test_id = wp_insert_post(
    array(
        'post_type' => 'b2bking_grule',
        'post_status' => 'publish',
        'post_title' => 'CI Group Rules atomic status toggle',
    ),
    true
);
codematrix_runtime_assert(
    !is_wp_error( $group_rules_toggle_test_id ) && $group_rules_toggle_test_id > 0,
    'Group Rules status-toggle fixture is created'
);
update_post_meta( $group_rules_toggle_test_id, 'b2bking_post_status_enabled', 0 );
update_post_meta( $group_rules_toggle_test_id, 'b2bking_rule_enabled', 0 );
$group_rules_toggle_meta_filter = static function ( $check, $object_id, $meta_key ) use ( $group_rules_toggle_test_id ) {
    if ( (int) $object_id === (int) $group_rules_toggle_test_id && 'b2bking_rule_enabled' === $meta_key ) {
        return false;
    }
    return $check;
};
add_filter( 'update_post_metadata', $group_rules_toggle_meta_filter, 10, 5 );
$group_rules_toggle_saved = $group_rules_persist_meta_method->invoke(
    $group_rules_instance,
    $group_rules_toggle_test_id,
    array(
        'b2bking_post_status_enabled' => 1,
        'b2bking_rule_enabled' => 1,
    )
);
remove_filter( 'update_post_metadata', $group_rules_toggle_meta_filter, 10 );
codematrix_runtime_assert(
    false === $group_rules_toggle_saved
    && '0' === get_post_meta( $group_rules_toggle_test_id, 'b2bking_post_status_enabled', true )
    && '0' === get_post_meta( $group_rules_toggle_test_id, 'b2bking_rule_enabled', true ),
    'Group Rules status update restores both legacy and current metadata when one write fails'
);
wp_delete_post( $group_rules_toggle_test_id, true );
$group_rules_rollback_meta_filter = static function ( $check, $object_id, $meta_key ) use ( $group_rules_rollback_test_id ) {
    if ( (int) $object_id === (int) $group_rules_rollback_test_id && 'b2bking_rule_name' === $meta_key ) {
        return false;
    }
    return $check;
};
add_filter( 'update_post_metadata', $group_rules_rollback_meta_filter, 10, 5 );
$group_rules_rollback_meta_saved = $group_rules_persist_meta_method->invoke(
    $group_rules_instance,
    $group_rules_rollback_test_id,
    array( 'b2bking_rule_name' => 'CI Group Rules value that must fail' )
);
remove_filter( 'update_post_metadata', $group_rules_rollback_meta_filter, 10 );
$group_rules_rollback_method = new ReflectionMethod( 'B2BKing_Group_Rules_Pro', 'codematrix_b2b_group_rule_restore_rule_post_snapshot' );
$group_rules_rollback_method->setAccessible( true );
$group_rules_rollback_restored = $group_rules_rollback_method->invoke(
    $group_rules_instance,
    $group_rules_rollback_test_id,
    $group_rules_rollback_snapshot
);
$group_rules_rollback_post = get_post( $group_rules_rollback_test_id );
codematrix_runtime_assert(
    false === $group_rules_rollback_meta_saved
    && true === $group_rules_rollback_restored
    && 'CI Group Rules original title' === $group_rules_rollback_post->post_title
    && 'draft' === $group_rules_rollback_post->post_status
    && ! metadata_exists( 'post', $group_rules_rollback_test_id, 'b2bking_rule_name' ),
    'Group Rules failed metadata persistence restores metadata, original title, and original status'
);
wp_delete_post( $group_rules_rollback_test_id, true );

// Exercise cache invalidation for Group Rule post lifecycle changes made through
// the WordPress APIs rather than the module's own AJAX handlers.
$group_rules_cache_method = new ReflectionMethod( 'B2BKing_Group_Rules_Pro', 'codematrix_b2b_group_rule_get_all_rules_cached' );
$group_rules_cache_method->setAccessible( true );
$group_rules_cache_method->invoke( null );
$group_rules_lifecycle_rule_id = wp_insert_post(
    array(
        'post_type' => 'b2bking_grule',
        'post_status' => 'publish',
        'post_title' => 'CI Group Rules external lifecycle',
    ),
    true
);
codematrix_runtime_assert(
    ! is_wp_error( $group_rules_lifecycle_rule_id )
    && $group_rules_lifecycle_rule_id > 0
    && false === get_transient( 'b2bking_grpro_rules_all' ),
    'Group Rules creation through the WordPress API invalidates the published-rules cache'
);
$group_rules_lifecycle_rules = $group_rules_cache_method->invoke( null );
$group_rules_lifecycle_contains = false;
foreach ( $group_rules_lifecycle_rules as $group_rules_lifecycle_rule ) {
    if ( (int) $group_rules_lifecycle_rule->ID === (int) $group_rules_lifecycle_rule_id ) {
        $group_rules_lifecycle_contains = true;
        break;
    }
}
codematrix_runtime_assert( true === $group_rules_lifecycle_contains, 'Group Rules cache rebuild includes a newly published rule' );

wp_update_post(
    array(
        'ID' => $group_rules_lifecycle_rule_id,
        'post_status' => 'draft',
    )
);
codematrix_runtime_assert(
    false === get_transient( 'b2bking_grpro_rules_all' ),
    'Group Rules unpublishing through the WordPress API invalidates the published-rules cache'
);
$group_rules_lifecycle_rules = $group_rules_cache_method->invoke( null );
$group_rules_lifecycle_contains = false;
foreach ( $group_rules_lifecycle_rules as $group_rules_lifecycle_rule ) {
    if ( (int) $group_rules_lifecycle_rule->ID === (int) $group_rules_lifecycle_rule_id ) {
        $group_rules_lifecycle_contains = true;
        break;
    }
}
codematrix_runtime_assert( false === $group_rules_lifecycle_contains, 'Group Rules cache rebuild excludes an unpublished rule' );

wp_update_post(
    array(
        'ID' => $group_rules_lifecycle_rule_id,
        'post_status' => 'publish',
    )
);
codematrix_runtime_assert(
    false === get_transient( 'b2bking_grpro_rules_all' ),
    'Group Rules republishing through the WordPress API invalidates the published-rules cache'
);
$group_rules_lifecycle_rules = $group_rules_cache_method->invoke( null );
$group_rules_lifecycle_before_order = null;
foreach ( $group_rules_lifecycle_rules as $group_rules_lifecycle_rule ) {
    if ( (int) $group_rules_lifecycle_rule->ID === (int) $group_rules_lifecycle_rule_id ) {
        $group_rules_lifecycle_before_order = (int) $group_rules_lifecycle_rule->menu_order;
        break;
    }
}
wp_update_post(
    array(
        'ID' => $group_rules_lifecycle_rule_id,
        'menu_order' => $group_rules_lifecycle_before_order + 25,
    )
);
codematrix_runtime_assert(
    false === get_transient( 'b2bking_grpro_rules_all' ),
    'Changing Group Rule menu order through the WordPress API invalidates the published-rules cache'
);
$group_rules_lifecycle_rules = $group_rules_cache_method->invoke( null );
$group_rules_lifecycle_updated_order = null;
foreach ( $group_rules_lifecycle_rules as $group_rules_lifecycle_rule ) {
    if ( (int) $group_rules_lifecycle_rule->ID === (int) $group_rules_lifecycle_rule_id ) {
        $group_rules_lifecycle_updated_order = (int) $group_rules_lifecycle_rule->menu_order;
        break;
    }
}
codematrix_runtime_assert(
    $group_rules_lifecycle_before_order !== null
    && $group_rules_lifecycle_updated_order === $group_rules_lifecycle_before_order + 25,
    'Rebuilt Group Rules cache reflects the updated menu order'
);

wp_delete_post( $group_rules_lifecycle_rule_id, true );
codematrix_runtime_assert(
    false === get_transient( 'b2bking_grpro_rules_all' ),
    'Permanent deletion through the WordPress API invalidates the published-rules cache'
);
$group_rules_lifecycle_rules = $group_rules_cache_method->invoke( null );
$group_rules_lifecycle_contains = false;
foreach ( $group_rules_lifecycle_rules as $group_rules_lifecycle_rule ) {
    if ( (int) $group_rules_lifecycle_rule->ID === (int) $group_rules_lifecycle_rule_id ) {
        $group_rules_lifecycle_contains = true;
        break;
    }
}
codematrix_runtime_assert( false === $group_rules_lifecycle_contains, 'Group Rules cache rebuild excludes a permanently deleted rule' );

update_post_meta( $group_rules_rule_id, 'b2bking_post_status_enabled', 1 );
update_post_meta( $group_rules_rule_id, 'b2bking_rule_source_groups', 'all_groups' );
update_post_meta( $group_rules_rule_id, 'b2bking_rule_applies', 'total_spent' );
update_post_meta( $group_rules_rule_id, 'b2bking_rule_operator', 'greater_equal' );
$group_rules_subaccount_id = wp_insert_user(
	array(
		'user_login' => 'ci_group_rules_subaccount',
		'user_pass'  => wp_generate_password(),
		'user_email' => 'ci-group-rules-subaccount@example.test',
		'role'       => 'customer',
	)
);
codematrix_runtime_assert( ! is_wp_error( $group_rules_subaccount_id ), 'Group Rules subaccount is created' );
update_user_meta( $group_rules_subaccount_id, 'b2bking_b2buser', 'yes' );
$group_rules_previous_subaccounts = get_user_meta( $group_rules_customer_id, 'b2bking_subaccounts_list', true );
$group_rules_had_subaccounts = metadata_exists( 'user', $group_rules_customer_id, 'b2bking_subaccounts_list' );
$group_rules_previous_equivalence = get_option( 'b2bking_enable_parent_account_equivalence', false );
update_option( 'b2bking_enable_parent_account_equivalence', 'yes' );
update_user_meta( $group_rules_customer_id, 'b2bking_subaccounts_list', (string) $group_rules_subaccount_id );
$group_rules_subaccount_order = new WC_Order();
$group_rules_subaccount_order->set_customer_id( $group_rules_subaccount_id );
$group_rules_subaccount_order->set_status( 'completed' );
$group_rules_subaccount_order->set_total( 75 );
$group_rules_subaccount_order->set_currency( get_woocommerce_currency() );
$group_rules_subaccount_order_id = $group_rules_subaccount_order->save();
codematrix_runtime_assert( $group_rules_subaccount_order_id > 0, 'Group Rules subaccount qualifying completed order is saved' );
update_post_meta( $group_rules_rule_id, 'b2bking_rule_threshold', '200' );
update_post_meta( $group_rules_rule_id, 'b2bking_rule_target_group', 'group_' . $group_rules_target_group_id );
delete_transient( 'b2bking_grpro_rules_all' );
$GLOBALS['b2bking_data'] = array();
$group_rules_changed = B2BKing_Group_Rules_Pro::apply_group_rules_pro_on_order( $group_rules_order );
codematrix_runtime_assert(
	true === $group_rules_changed
	&& (string) $group_rules_target_group_id === (string) get_user_meta( $group_rules_customer_id, 'b2bking_customergroup', true ),
	'Group Rules applies a qualifying completed-order lifetime-spend rule and moves the B2B customer to its target group'
);

 // Exercise the registered order-status lifecycle hook, not just the public evaluator.
 update_user_meta( $group_rules_customer_id, 'b2bking_customergroup', $group_rules_source_group_id );
 delete_transient( 'b2bking_grpro_rules_all' );
 $GLOBALS['b2bking_data'] = array();
 do_action( 'woocommerce_order_status_changed', $group_rules_order_id, 'processing', 'completed', $group_rules_order );
 codematrix_runtime_assert(
     (string) $group_rules_target_group_id === (string) get_user_meta( $group_rules_customer_id, 'b2bking_customergroup', true ),
     'Group Rules registered order-status handler recalculates and promotes a qualifying B2B customer'
 );

 // Exercise both Group Rules order-status membership transitions and paid-status cache invalidation through WooCommerce's order API.
 $group_rules_status_customer_id = wp_insert_user(
     array(
         'user_login' => 'ci_group_rules_status_customer',
         'user_pass'  => wp_generate_password(),
         'user_email' => 'ci-group-rules-status-customer@example.test',
         'role'       => 'customer',
     )
 );
 codematrix_runtime_assert( ! is_wp_error( $group_rules_status_customer_id ), 'Group Rules status-transition customer is created' );
 $group_rules_status_order = new WC_Order();
 $group_rules_status_order->set_customer_id( $group_rules_status_customer_id );
 $group_rules_status_order->set_status( 'processing' );
 $group_rules_status_order->set_total( 55 );
 $group_rules_status_order->set_currency( get_woocommerce_currency() );
 $group_rules_status_order_id = $group_rules_status_order->save();
 codematrix_runtime_assert( $group_rules_status_order_id > 0, 'Group Rules status-transition order is saved in processing status' );
 $group_rules_status_order = wc_get_order( $group_rules_status_order_id );
 $group_rules_status_cache_key = 'b2bking_grpro_spent_v2_ci_status_u' . $group_rules_status_customer_id;
 set_transient( $group_rules_status_cache_key, 999, HOUR_IN_SECONDS );
 update_user_meta( $group_rules_status_customer_id, 'b2bking_grpro_transient_keys', array( $group_rules_status_cache_key => 1 ) );
 $group_rules_status_order->update_status( 'completed' );
 $group_rules_completed_index = json_decode( get_user_meta( $group_rules_status_customer_id, 'b2bking_user_order_info', true ), true );
 $group_rules_status_day = $group_rules_status_order->get_date_created()->date( 'Ymd' );
 codematrix_runtime_assert(
     is_array( $group_rules_completed_index )
     && ! empty( $group_rules_completed_index['init'] )
     && 1 === (int) $group_rules_completed_index['all']['c']
     && 55.0 === (float) $group_rules_completed_index['all']['a']
     && isset( $group_rules_completed_index['days'][ $group_rules_status_day ] )
     && 1 === (int) $group_rules_completed_index['days'][ $group_rules_status_day ]['c']
     && 55.0 === (float) $group_rules_completed_index['days'][ $group_rules_status_day ]['a']
     && false === get_transient( $group_rules_status_cache_key )
     && ! metadata_exists( 'user', $group_rules_status_customer_id, 'b2bking_grpro_transient_keys' ),
     'Group Rules processing-to-completed transition rebuilds the completed-order index and clears tracked totals'
 );

 set_transient( $group_rules_status_cache_key, 1000, HOUR_IN_SECONDS );
 update_user_meta( $group_rules_status_customer_id, 'b2bking_grpro_transient_keys', array( $group_rules_status_cache_key => 1 ) );
 $group_rules_status_order->update_status( 'processing' );
 $group_rules_processing_index = json_decode( get_user_meta( $group_rules_status_customer_id, 'b2bking_user_order_info', true ), true );
 codematrix_runtime_assert(
     is_array( $group_rules_processing_index )
     && ! empty( $group_rules_processing_index['init'] )
     && 0 === (int) $group_rules_processing_index['all']['c']
     && 0.0 === (float) $group_rules_processing_index['all']['a']
     && false === get_transient( $group_rules_status_cache_key )
     && ! metadata_exists( 'user', $group_rules_status_customer_id, 'b2bking_grpro_transient_keys' ),
     'Group Rules completed-to-processing transition removes the order from the completed-order index'
 );

 // Processing remains a paid status; moving to cancelled must invalidate lifetime totals without adding a completed-order index entry.
 set_transient( $group_rules_status_cache_key, 1001, HOUR_IN_SECONDS );
 update_user_meta( $group_rules_status_customer_id, 'b2bking_grpro_transient_keys', array( $group_rules_status_cache_key => 1 ) );
 $group_rules_status_order->update_status( 'cancelled' );
 $group_rules_cancelled_index = json_decode( get_user_meta( $group_rules_status_customer_id, 'b2bking_user_order_info', true ), true );
 codematrix_runtime_assert(
     ! metadata_exists( 'user', $group_rules_status_customer_id, 'b2bking_user_order_info' )
     && false === get_transient( $group_rules_status_cache_key )
     && ! metadata_exists( 'user', $group_rules_status_customer_id, 'b2bking_grpro_transient_keys' ),
     'Group Rules paid-to-unpaid transition invalidates lifetime totals without changing completed-order membership'
 );
 $group_rules_status_order->delete( true );
 wp_delete_user( $group_rules_status_customer_id );

 // Exercise the real scheduled batch callback with an isolated one-user batch.
 $group_rules_batch_users = get_users( array(
     'number' => 500, 'offset' => 0, 'fields' => 'ID',
     'meta_key' => 'b2bking_b2buser', 'meta_value' => 'yes',
     'orderby' => 'ID', 'order' => 'ASC',
 ) );
 $group_rules_customer_offset = array_search( (int) $group_rules_customer_id, array_map( 'intval', $group_rules_batch_users ), true );
 codematrix_runtime_assert( false !== $group_rules_customer_offset, 'Group Rules cron fixture customer is present in the B2B batch query' );
 $group_rules_old_offset = get_option( 'b2bking_grpro_cron_offset', null );
 $group_rules_old_full_sweep = get_option( 'b2bking_grpro_cron_last_full_sweep', null );
 $group_rules_had_periodic_marker = metadata_exists( 'user', $group_rules_customer_id, 'b2bking_grpro_last_periodic_run' );
 $group_rules_old_periodic_marker = get_user_meta( $group_rules_customer_id, 'b2bking_grpro_last_periodic_run', true );
 update_option( 'b2bking_grpro_cron_offset', (int) $group_rules_customer_offset );
 update_option( 'b2bking_grpro_cron_last_full_sweep', '' );
 delete_user_meta( $group_rules_customer_id, 'b2bking_grpro_last_periodic_run' );
 update_user_meta( $group_rules_customer_id, 'b2bking_customergroup', $group_rules_source_group_id );
 delete_transient( 'b2bking_grpro_rules_all' );
 $GLOBALS['b2bking_data'] = array();
 $group_rules_batch_size_filter = function() { return 1; };
 add_filter( 'b2bking_grpro_cron_batch_size', $group_rules_batch_size_filter );
 B2BKing_Group_Rules_Pro::get_instance()->run_periodic_cron_batch();
 remove_filter( 'b2bking_grpro_cron_batch_size', $group_rules_batch_size_filter );
 codematrix_runtime_assert(
     (string) $group_rules_target_group_id === (string) get_user_meta( $group_rules_customer_id, 'b2bking_customergroup', true ),
     'Group Rules scheduled periodic batch evaluates the eligible B2B customer and applies the target group'
 );
 codematrix_runtime_assert(
     get_user_meta( $group_rules_customer_id, 'b2bking_grpro_last_periodic_run', true ) === current_datetime()->format( 'Ymd' ),
     'Group Rules periodic batch records the per-customer daily throttle'
 );
 if ( null === $group_rules_old_offset ) { delete_option( 'b2bking_grpro_cron_offset' ); }
 else { update_option( 'b2bking_grpro_cron_offset', $group_rules_old_offset ); }
 if ( null === $group_rules_old_full_sweep ) { delete_option( 'b2bking_grpro_cron_last_full_sweep' ); }
 else { update_option( 'b2bking_grpro_cron_last_full_sweep', $group_rules_old_full_sweep ); }
 if ( $group_rules_had_periodic_marker ) { update_user_meta( $group_rules_customer_id, 'b2bking_grpro_last_periodic_run', $group_rules_old_periodic_marker ); }
 else { delete_user_meta( $group_rules_customer_id, 'b2bking_grpro_last_periodic_run' ); }
delete_transient( 'b2bking_grpro_rules_all' );
// Verify the parent account's rebuilt order index includes completed subaccount orders.
$group_rules_previous_order_index = get_user_meta( $group_rules_customer_id, 'b2bking_user_order_info', true );
$group_rules_had_order_index = metadata_exists( 'user', $group_rules_customer_id, 'b2bking_user_order_info' );
delete_user_meta( $group_rules_customer_id, 'b2bking_user_order_info' );
$group_rules_ensure_index = new ReflectionMethod( 'B2BKing_Group_Rules_Pro', 'codematrix_b2b_group_rule_ensure_order_index_recent_days' );
$group_rules_ensure_index->setAccessible( true );
$group_rules_order_index = $group_rules_ensure_index->invoke( null, $group_rules_customer_id );
$group_rules_today_key = current_datetime()->format( 'Ymd' );
codematrix_runtime_assert(
	2 === (int) $group_rules_order_index['all']['c']
	&& 225.0 === (float) $group_rules_order_index['all']['a'],
	'Group Rules all-time order index includes parent and subaccount completed orders'
);
codematrix_runtime_assert(
	isset( $group_rules_order_index['days'][ $group_rules_today_key ] )
	&& 2 === (int) $group_rules_order_index['days'][ $group_rules_today_key ]['c']
	&& 225.0 === (float) $group_rules_order_index['days'][ $group_rules_today_key ]['a'],
	'Group Rules recent order index includes parent and subaccount orders in the daily aggregate'
);
$group_rules_get_account_ids = new ReflectionMethod( 'B2BKing_Group_Rules_Pro', 'codematrix_b2b_group_rule_get_account_customer_ids' );
$group_rules_get_account_ids->setAccessible( true );
update_option( 'b2bking_enable_parent_account_equivalence', 'no' );
$group_rules_individual_customer_ids = $group_rules_get_account_ids->invoke( null, $group_rules_customer_id );
codematrix_runtime_assert(
	array( (int) $group_rules_customer_id ) === $group_rules_individual_customer_ids,
	'Group Rules excludes subaccount orders when parent-account equivalence is disabled'
);
update_option( 'b2bking_enable_parent_account_equivalence', 'yes' );
if ( $group_rules_had_order_index ) {
	update_user_meta( $group_rules_customer_id, 'b2bking_user_order_info', $group_rules_previous_order_index );
} else {
	delete_user_meta( $group_rules_customer_id, 'b2bking_user_order_info' );
}
if ( $group_rules_had_subaccounts ) {
	update_user_meta( $group_rules_customer_id, 'b2bking_subaccounts_list', $group_rules_previous_subaccounts );
} else {
	delete_user_meta( $group_rules_customer_id, 'b2bking_subaccounts_list' );
}
if ( false === $group_rules_previous_equivalence ) {
	delete_option( 'b2bking_enable_parent_account_equivalence' );
} else {
	update_option( 'b2bking_enable_parent_account_equivalence', $group_rules_previous_equivalence );
}

// Changing a subaccount's parent must invalidate both parent order indexes and totals.
$group_rules_parent_a_id = wp_insert_user(array(
    'user_login' => 'ci_group_rules_parent_a',
    'user_pass' => wp_generate_password(),
    'user_email' => 'ci-group-rules-parent-a@example.test',
    'role' => 'customer',
));
$group_rules_parent_b_id = wp_insert_user(array(
    'user_login' => 'ci_group_rules_parent_b',
    'user_pass' => wp_generate_password(),
    'user_email' => 'ci-group-rules-parent-b@example.test',
    'role' => 'customer',
));
$group_rules_moved_subaccount_id = wp_insert_user(array(
    'user_login' => 'ci_group_rules_moved_subaccount',
    'user_pass' => wp_generate_password(),
    'user_email' => 'ci-group-rules-moved-subaccount@example.test',
    'role' => 'customer',
));
codematrix_runtime_assert(
    !is_wp_error($group_rules_parent_a_id)
    && !is_wp_error($group_rules_parent_b_id)
    && !is_wp_error($group_rules_moved_subaccount_id),
    'Group Rules parent-change fixtures are created'
);
update_user_meta($group_rules_moved_subaccount_id, 'b2bking_account_parent', $group_rules_parent_a_id);
$group_rules_parent_cache_keys = array(
    $group_rules_parent_a_id => 'b2bking_grpro_spent_v2_ci_parent_a_u' . $group_rules_parent_a_id,
    $group_rules_parent_b_id => 'b2bking_grpro_spent_v2_ci_parent_b_u' . $group_rules_parent_b_id,
);
foreach ($group_rules_parent_cache_keys as $group_rules_parent_id => $group_rules_parent_cache_key) {
    update_user_meta($group_rules_parent_id, 'b2bking_user_order_info', wp_json_encode(array('stale' => true)));
    set_transient($group_rules_parent_cache_key, 987, HOUR_IN_SECONDS);
    update_user_meta($group_rules_parent_id, 'b2bking_grpro_transient_keys', array($group_rules_parent_cache_key => 1));
}
update_user_meta($group_rules_moved_subaccount_id, 'b2bking_account_parent', $group_rules_parent_b_id);
codematrix_runtime_assert(
    (int) get_user_meta($group_rules_moved_subaccount_id, 'b2bking_account_parent', true) === (int) $group_rules_parent_b_id
    && !metadata_exists('user', $group_rules_parent_a_id, 'b2bking_user_order_info')
    && !metadata_exists('user', $group_rules_parent_b_id, 'b2bking_user_order_info')
    && false === get_transient($group_rules_parent_cache_keys[$group_rules_parent_a_id])
    && false === get_transient($group_rules_parent_cache_keys[$group_rules_parent_b_id])
    && !metadata_exists('user', $group_rules_parent_a_id, 'b2bking_grpro_transient_keys')
    && !metadata_exists('user', $group_rules_parent_b_id, 'b2bking_grpro_transient_keys'),
    'Group Rules subaccount parent reassignment invalidates both affected parent indexes and tracked totals'
);

// Removing a parent relationship must invalidate the currently assigned (former) parent.
update_user_meta($group_rules_parent_b_id, 'b2bking_user_order_info', wp_json_encode(array('stale' => true)));
set_transient($group_rules_parent_cache_keys[$group_rules_parent_b_id], 987, HOUR_IN_SECONDS);
update_user_meta($group_rules_parent_b_id, 'b2bking_grpro_transient_keys', array($group_rules_parent_cache_keys[$group_rules_parent_b_id] => 1));
delete_user_meta($group_rules_moved_subaccount_id, 'b2bking_account_parent');
codematrix_runtime_assert(
    !metadata_exists('user', $group_rules_parent_b_id, 'b2bking_user_order_info')
    && false === get_transient($group_rules_parent_cache_keys[$group_rules_parent_b_id])
    && !metadata_exists('user', $group_rules_parent_b_id, 'b2bking_grpro_transient_keys'),
    'Group Rules subaccount parent removal invalidates the former parent index and tracked totals'
);

// Adding a parent relationship must invalidate the new parent's aggregate.
update_user_meta($group_rules_parent_b_id, 'b2bking_user_order_info', wp_json_encode(array('stale' => true)));
set_transient($group_rules_parent_cache_keys[$group_rules_parent_b_id], 987, HOUR_IN_SECONDS);
update_user_meta($group_rules_parent_b_id, 'b2bking_grpro_transient_keys', array($group_rules_parent_cache_keys[$group_rules_parent_b_id] => 1));
add_user_meta($group_rules_moved_subaccount_id, 'b2bking_account_parent', $group_rules_parent_b_id, true);
codematrix_runtime_assert(
    (int) get_user_meta($group_rules_moved_subaccount_id, 'b2bking_account_parent', true) === (int) $group_rules_parent_b_id
    && !metadata_exists('user', $group_rules_parent_b_id, 'b2bking_user_order_info')
    && false === get_transient($group_rules_parent_cache_keys[$group_rules_parent_b_id])
    && !metadata_exists('user', $group_rules_parent_b_id, 'b2bking_grpro_transient_keys'),
    'Group Rules subaccount parent creation invalidates the new parent index and tracked totals'
);
delete_user_meta($group_rules_moved_subaccount_id, 'b2bking_account_parent');
wp_delete_user($group_rules_moved_subaccount_id);
wp_delete_user($group_rules_parent_b_id);
wp_delete_user($group_rules_parent_a_id);

// Reassigning an existing order must invalidate both the previous and new owners' Group Rules caches.
$group_rules_reassigned_customer_id = wp_insert_user(
	array(
		'user_login' => 'ci_group_rules_reassigned_customer',
		'user_pass'  => wp_generate_password(),
		'user_email' => 'ci-group-rules-reassigned-customer@example.test',
		'role'       => 'customer',
	)
);
codematrix_runtime_assert( ! is_wp_error( $group_rules_reassigned_customer_id ), 'Group Rules reassignment customer is created' );
$group_rules_reassigned_order = new WC_Order();
$group_rules_reassigned_order->set_customer_id( $group_rules_customer_id );
$group_rules_reassigned_order->set_status( 'completed' );
$group_rules_reassigned_order->set_total( 40 );
$group_rules_reassigned_order_id = $group_rules_reassigned_order->save();
codematrix_runtime_assert( $group_rules_reassigned_order_id > 0, 'Group Rules ownership-reassignment order is saved' );
$group_rules_reassigned_order = wc_get_order( $group_rules_reassigned_order_id );
$group_rules_old_owner_cache_key = 'b2bking_grpro_spent_v2_ci_reassign_u' . $group_rules_customer_id;
$group_rules_new_owner_cache_key = 'b2bking_grpro_spent_v2_ci_reassign_u' . $group_rules_reassigned_customer_id;
foreach (
	array(
		array( $group_rules_customer_id, $group_rules_old_owner_cache_key ),
		array( $group_rules_reassigned_customer_id, $group_rules_new_owner_cache_key ),
	) as $group_rules_owner_cache
) {
	update_user_meta( $group_rules_owner_cache[0], 'b2bking_user_order_info', wp_json_encode( array( 'stale' => true ) ) );
	set_transient( $group_rules_owner_cache[1], 123, HOUR_IN_SECONDS );
	update_user_meta( $group_rules_owner_cache[0], 'b2bking_grpro_transient_keys', array( $group_rules_owner_cache[1] => 1 ) );
}
$group_rules_reassigned_order->set_customer_id( $group_rules_reassigned_customer_id );
$group_rules_reassigned_order->save();
codematrix_runtime_assert(
	! metadata_exists( 'user', $group_rules_customer_id, 'b2bking_user_order_info' )
	&& ! metadata_exists( 'user', $group_rules_reassigned_customer_id, 'b2bking_user_order_info' )
	&& false === get_transient( $group_rules_old_owner_cache_key )
	&& false === get_transient( $group_rules_new_owner_cache_key )
	&& ! metadata_exists( 'user', $group_rules_customer_id, 'b2bking_grpro_transient_keys' )
	&& ! metadata_exists( 'user', $group_rules_reassigned_customer_id, 'b2bking_grpro_transient_keys' ),
	'Group Rules order ownership update invalidates both previous and new customer indexes and tracked totals caches'
);

 // Creating and editing a shop order must invalidate the current account's order index and tracked totals.
 $group_rules_created_order_cache_key = 'b2bking_grpro_spent_v2_ci_created_u' . $group_rules_reassigned_customer_id;
 update_user_meta( $group_rules_reassigned_customer_id, 'b2bking_user_order_info', wp_json_encode( array( 'stale' => true ) ) );
 set_transient( $group_rules_created_order_cache_key, 321, HOUR_IN_SECONDS );
 update_user_meta( $group_rules_reassigned_customer_id, 'b2bking_grpro_transient_keys', array( $group_rules_created_order_cache_key => 1 ) );
 $group_rules_created_order = new WC_Order();
 $group_rules_created_order->set_customer_id( $group_rules_reassigned_customer_id );
 $group_rules_created_order->set_status( 'pending' );
 $group_rules_created_order->set_total( 30 );
 $group_rules_created_order_id = $group_rules_created_order->save();
 codematrix_runtime_assert(
     $group_rules_created_order_id > 0
     && ! metadata_exists( 'user', $group_rules_reassigned_customer_id, 'b2bking_user_order_info' )
     && false === get_transient( $group_rules_created_order_cache_key )
     && ! metadata_exists( 'user', $group_rules_reassigned_customer_id, 'b2bking_grpro_transient_keys' ),
     'Group Rules new-order lifecycle invalidates the customer index and tracked totals caches'
 );

 $group_rules_updated_order_cache_key = 'b2bking_grpro_spent_v2_ci_updated_u' . $group_rules_reassigned_customer_id;
 update_user_meta( $group_rules_reassigned_customer_id, 'b2bking_user_order_info', wp_json_encode( array( 'stale' => true ) ) );
 set_transient( $group_rules_updated_order_cache_key, 654, HOUR_IN_SECONDS );
 update_user_meta( $group_rules_reassigned_customer_id, 'b2bking_grpro_transient_keys', array( $group_rules_updated_order_cache_key => 1 ) );
 $group_rules_created_order = wc_get_order( $group_rules_created_order_id );
 $group_rules_created_order->set_total( 60 );
 $group_rules_created_order->save();
 codematrix_runtime_assert(
     ! metadata_exists( 'user', $group_rules_reassigned_customer_id, 'b2bking_user_order_info' )
     && false === get_transient( $group_rules_updated_order_cache_key )
     && ! metadata_exists( 'user', $group_rules_reassigned_customer_id, 'b2bking_grpro_transient_keys' ),
     'Group Rules order amount update invalidates the customer index and tracked totals caches'
 );
 $group_rules_created_order->delete( true );
// Deleting the reassigned order must invalidate the current owner's index and tracked totals cache.
$group_rules_delete_cache_key = 'b2bking_grpro_spent_v2_ci_delete_u' . $group_rules_reassigned_customer_id;
update_user_meta( $group_rules_reassigned_customer_id, 'b2bking_user_order_info', wp_json_encode( array( 'stale' => true ) ) );
set_transient( $group_rules_delete_cache_key, 456, HOUR_IN_SECONDS );
update_user_meta( $group_rules_reassigned_customer_id, 'b2bking_grpro_transient_keys', array( $group_rules_delete_cache_key => 1 ) );
$group_rules_reassigned_order->delete( true );
codematrix_runtime_assert(
	! metadata_exists( 'user', $group_rules_reassigned_customer_id, 'b2bking_user_order_info' )
	&& false === get_transient( $group_rules_delete_cache_key )
	&& ! metadata_exists( 'user', $group_rules_reassigned_customer_id, 'b2bking_grpro_transient_keys' ),
	'Group Rules order deletion invalidates the current customer index and tracked totals cache'
);

// Restoring an order must invalidate the restored owner's Group Rules index.
$group_rules_restore_order = new WC_Order();
$group_rules_restore_order->set_customer_id( $group_rules_reassigned_customer_id );
$group_rules_restore_order->set_status( 'completed' );
$group_rules_restore_order->set_total( 25 );
$group_rules_restore_order_id = $group_rules_restore_order->save();
codematrix_runtime_assert( $group_rules_restore_order_id > 0, 'Group Rules restore fixture order is saved' );
$group_rules_restore_cache_key = 'b2bking_grpro_spent_v2_ci_restore_u' . $group_rules_reassigned_customer_id;
update_user_meta( $group_rules_reassigned_customer_id, 'b2bking_user_order_info', wp_json_encode( array( 'stale' => true ) ) );
set_transient( $group_rules_restore_cache_key, 789, HOUR_IN_SECONDS );
update_user_meta( $group_rules_reassigned_customer_id, 'b2bking_grpro_transient_keys', array( $group_rules_restore_cache_key => 1 ) );
$group_rules_restore_hpos_enabled = wc_get_container()->get(
	Automattic\WooCommerce\Internal\DataStores\Orders\CustomOrdersTableController::class
)->custom_orders_table_usage_is_enabled();
if ( $group_rules_restore_hpos_enabled ) {
	do_action( 'woocommerce_untrash_order', $group_rules_restore_order_id );
} else {
	do_action( 'untrashed_post', $group_rules_restore_order_id );
}
codematrix_runtime_assert(
	! metadata_exists( 'user', $group_rules_reassigned_customer_id, 'b2bking_user_order_info' )
	&& false === get_transient( $group_rules_restore_cache_key )
	&& ! metadata_exists( 'user', $group_rules_reassigned_customer_id, 'b2bking_grpro_transient_keys' ),
	'Group Rules order-restore lifecycle hook invalidates the restored customer index and tracked totals cache'
);
$group_rules_restore_order->delete( true );
wp_delete_user( $group_rules_reassigned_customer_id );

$group_rules_subaccount_order->delete( true );
 $group_rules_order->delete( true );
wp_delete_post( $group_rules_rule_id, true );
wp_delete_post( $group_rules_target_group_id, true );
wp_delete_user( $group_rules_subaccount_id );
 wp_delete_user( $group_rules_customer_id );


WC()->cart = null;


remove_filter( 'woocommerce_product_get_price', $dynamic_price_filter, 9999 );

wp_set_current_user( 0 );
wp_delete_post( $dynamic_rule_id, true );
wp_delete_post( $unpurchase_rule_id, true );
wp_delete_post( $cart_discount_rule_id, true );
wp_delete_post( $dynamic_product_id, true );
wp_delete_post( $dynamic_group_id, true );
wp_delete_user( $dynamic_user_id );
wp_delete_user( $dynamic_b2c_user_id );
delete_option( 'b2bking_have_fixed_price_rules_list_ids_elements' );
delete_option( 'b2bking_have_fixed_price_rules_list_ids' );
delete_option( 'b2bking_have_unpurchasable_rules_list_ids_elements' );
delete_option( 'b2bking_have_unpurchasable_rules_list_ids' );
delete_option( 'b2bking_have_discount_rules_list_ids' );
$GLOBALS['b2bking_data'] = array();

// A scalar/corrupt migration-job option must fail closed in both cached and
// database-refresh reads, and a save must not overwrite the malformed record.
if ( ! class_exists( 'B2bking_Price_Storage', false ) ) {
	require_once dirname( __DIR__, 2 ) . '/modules/price-storage/class-b2bking-price-storage.php';
}
if ( ! class_exists( 'B2bking_Price_Storage_Job', false ) ) {
	require_once dirname( __DIR__, 2 ) . '/modules/price-storage/class-b2bking-price-storage-job.php';
}
$price_storage_job_option = B2bking_Price_Storage::JOB_OPTION;
$missing_price_storage_job = '__codematrix_price_storage_job_missing__';
$previous_price_storage_job = get_option( $price_storage_job_option, $missing_price_storage_job );
update_option( $price_storage_job_option, 'malformed-job-record' );
$malformed_cached_job = B2bking_Price_Storage_Job::get_job();
codematrix_runtime_assert(
	'error' === $malformed_cached_job['status'] && '' !== $malformed_cached_job['last_error'],
	'Price Storage cached job read rejects a non-array option'
);
$malformed_refreshed_job = B2bking_Price_Storage_Job::get_job( true );
codematrix_runtime_assert(
	'error' === $malformed_refreshed_job['status'] && '' !== $malformed_refreshed_job['last_error'],
	'Price Storage database-refresh job read rejects a non-array option'
);
codematrix_runtime_assert(
	false === B2bking_Price_Storage_Job::save_job( B2bking_Price_Storage_Job::default_job() ),
	'Price Storage job save does not overwrite a malformed non-array option'
);
if ( $missing_price_storage_job === $previous_price_storage_job ) {
	delete_option( $price_storage_job_option );
} else {
	update_option( $price_storage_job_option, $previous_price_storage_job );
}

$server = rest_get_server();
$routes = $server->get_routes();
codematrix_runtime_assert( isset( $routes['/wc/v3/b2bking/status'] ), 'Shopify status REST route is registered' );
codematrix_runtime_assert( isset( $routes['/wc/v3/b2bking/mappings'] ), 'Shopify mappings REST route is registered' );

wp_set_current_user( 0 );
$anonymous_request  = new WP_REST_Request( 'GET', '/wc/v3/b2bking/status' );
$anonymous_response = rest_do_request( $anonymous_request );
codematrix_runtime_assert( $anonymous_response->get_status() >= 400, 'anonymous status request is denied' );

$subscriber_id = wp_insert_user(
	array(
		'user_login' => 'ci_subscriber',
		'user_pass'  => wp_generate_password(),
		'user_email' => 'ci-subscriber@example.test',
		'role'       => 'subscriber',
	)
);
codematrix_runtime_assert( ! is_wp_error( $subscriber_id ), 'insufficient-capability test account is created' );
wp_set_current_user( $subscriber_id );
$subscriber_request  = new WP_REST_Request( 'GET', '/wc/v3/b2bking/status' );
$subscriber_response = rest_do_request( $subscriber_request );
codematrix_runtime_assert( $subscriber_response->get_status() >= 400, 'subscriber without WooCommerce management capability is denied' );

$admin = get_user_by( 'login', 'admin' );
codematrix_runtime_assert( $admin instanceof WP_User, 'CI administrator account exists' );
wp_set_current_user( $admin->ID );

add_role( 'codematrix_runtime_shop_manager', 'CodeMatrix Runtime Shop Manager', array( 'read' => true, 'codematrix_manage_shop_api' => true ) );
$runtime_custom_cap_user = wp_insert_user(
	array(
		'user_login' => 'ci_custom_cap_manager',
		'user_pass'  => wp_generate_password(),
		'user_email' => 'ci-custom-cap-manager@example.test',
		'role'       => 'codematrix_runtime_shop_manager',
	)
);
$runtime_custom_cap_filter = static function () {
	return 'codematrix_manage_shop_api';
};
add_filter( 'b2bking_backend_capability_needed', $runtime_custom_cap_filter );
wp_set_current_user( $runtime_custom_cap_user );
$custom_cap_request = new WP_REST_Request( 'GET', '/wc/v3/b2bking/status' );
$custom_cap_response = rest_do_request( $custom_cap_request );
remove_filter( 'b2bking_backend_capability_needed', $runtime_custom_cap_filter );
wp_set_current_user( $admin->ID );
codematrix_runtime_assert( 200 === $custom_cap_response->get_status(), 'Shopify REST permission callback honors the configured B2BKing backend capability' );
wp_delete_user( $runtime_custom_cap_user );
remove_role( 'codematrix_runtime_shop_manager' );

$runtime_registration_role_id = wp_insert_post(
	array(
		'post_type'   => 'b2bking_custom_role',
		'post_status' => 'publish',
		'post_title'  => 'Original runtime registration role',
	),
	true
);
update_post_meta( $runtime_registration_role_id, 'b2bking_custom_role_approval', 'automatic' );
update_post_meta( $runtime_registration_role_id, 'b2bking_custom_role_automatic_approval_group', 'none' );
update_post_meta( $runtime_registration_role_id, 'b2bking_custom_role_status', 1 );
$runtime_update_registration_role = new ReflectionMethod( 'B2bking_Mcp', 'update_registration_role' );
$runtime_update_registration_role->setAccessible( true );
$runtime_registration_role_faulted = false;
$runtime_registration_role_fault = static function ( $query ) use ( &$runtime_registration_role_faulted ) {
	if ( ! $runtime_registration_role_faulted && false !== strpos( $query, 'b2bking_custom_role_approval' ) && false !== strpos( $query, 'manual' ) ) {
		$runtime_registration_role_faulted = true;
		return 'UPDATE codematrix_missing_registration_role_meta SET meta_value = 1';
	}
	return $query;
};
add_filter( 'query', $runtime_registration_role_fault );
$runtime_registration_role_result = $runtime_update_registration_role->invoke(
	null,
	array(
		'role_id'  => $runtime_registration_role_id,
		'name'     => 'Changed runtime registration role',
		'approval' => 'manual',
	)
);
remove_filter( 'query', $runtime_registration_role_fault );
$runtime_registration_role_error_data = is_wp_error( $runtime_registration_role_result ) ? $runtime_registration_role_result->get_error_data() : array();


codematrix_runtime_assert(
	$runtime_registration_role_faulted
	&& is_wp_error( $runtime_registration_role_result )
	&& 'automatic' === get_post_meta( $runtime_registration_role_id, 'b2bking_custom_role_approval', true )
	&& 'Original runtime registration role' === get_post_field( 'post_title', $runtime_registration_role_id )
	&& empty( $runtime_registration_role_error_data['unrestored_meta'] )
	&& empty( $runtime_registration_role_error_data['unrestored_post_fields'] ),
	'MCP registration-role update restores previous metadata and post fields after a metadata write fails'
);
wp_delete_post( $runtime_registration_role_id, true );


$runtime_group_credit_faulted = false;
$runtime_group_credit_fault = static function ( $query ) use ( &$runtime_group_credit_faulted ) {
	if ( ! $runtime_group_credit_faulted && false !== strpos( $query, 'b2bking_group_credit_limit' ) && false !== strpos( $query, '123.45' ) ) {
		$runtime_group_credit_faulted = true;
		return 'INSERT INTO codematrix_missing_group_credit_limit (meta_value) VALUES (1)';
	}
	return $query;
};
add_filter( 'query', $runtime_group_credit_fault );
$runtime_partial_group_result = B2bking_Mcp::create_group(
	array(
		'name'                => 'CodeMatrix Runtime Partial Persistence Group',
		'credit_limit'        => 123.45,
		'category_visibility' => 'none',
	)
);
remove_filter( 'query', $runtime_group_credit_fault );
$runtime_partial_group_data = is_wp_error( $runtime_partial_group_result ) ? $runtime_partial_group_result->get_error_data() : array();
$runtime_partial_group_id = isset( $runtime_partial_group_data['group_id'] ) ? absint( $runtime_partial_group_data['group_id'] ) : 0;
codematrix_runtime_assert(
	$runtime_group_credit_faulted
	&& is_wp_error( $runtime_partial_group_result )
	&& 'b2bking_mcp_group_persistence_failed' === $runtime_partial_group_result->get_error_code()
	&& $runtime_partial_group_id > 0
	&& 'b2bking_group' === get_post_type( $runtime_partial_group_id )
	&& ! metadata_exists( 'post', $runtime_partial_group_id, 'b2bking_group_credit_limit' ),
	'MCP group creation reports the created group ID when its later credit-limit write fails'
);
if ( $runtime_partial_group_id ) {
	wp_delete_post( $runtime_partial_group_id, true );
}

codematrix_runtime_assert( function_exists( 'wp_get_abilities' ) && function_exists( 'wp_get_ability' ) && function_exists( 'wp_has_ability_category' ), 'WordPress Abilities API is available' );
$registered_abilities = wp_get_abilities( array( 'namespace' => 'b2bking' ) );
codematrix_runtime_assert( wp_has_ability_category( 'b2bking' ), 'B2BKing Abilities API category is registered' );
codematrix_runtime_assert( isset( $registered_abilities['b2bking/get-guide'] ), 'B2BKing guide ability is registered' );
$guide_ability = wp_get_ability( 'b2bking/get-guide' );
$write_ability = wp_get_ability( 'b2bking/set-group-prices' );
codematrix_runtime_assert( $guide_ability instanceof WP_Ability && $write_ability instanceof WP_Ability, 'read and write ability objects are available' );
codematrix_runtime_assert( true === $guide_ability->check_permissions() && true === $write_ability->check_permissions(), 'administrator passes MCP read and write ability permission callbacks' );
$guide_result = $guide_ability->execute( array( 'topic' => 'overview' ) );
codematrix_runtime_assert( is_array( $guide_result ) && 'overview' === $guide_result['topic'], 'MCP guide ability executes through the WordPress Abilities API' );

wp_set_current_user( $subscriber_id );
codematrix_runtime_assert( false === $guide_ability->check_permissions() && false === $write_ability->check_permissions(), 'subscriber is denied MCP read and write ability permissions' );
wp_set_current_user( $admin->ID );

$status_request  = new WP_REST_Request( 'GET', '/wc/v3/b2bking/status' );
$status_response = rest_do_request( $status_request );
codematrix_runtime_assert( 200 === $status_response->get_status(), 'administrator can read Shopify status' );
$status = $status_response->get_data();
codematrix_runtime_assert( is_array( $status ) && ! empty( $status['active'] ) && isset( $status['version'], $status['group_ids'] ), 'Shopify status response has the expected fields' );

$product_id = wp_insert_post(
	array(
		'post_type'   => 'product',
		'post_status' => 'publish',
		'post_title'  => 'CI Shopify mapped product',
	)
);
$other_shop_product_id = wp_insert_post(
	array(
		'post_type'   => 'product',
		'post_status' => 'publish',
		'post_title'  => 'CI product from another shop',
	)
);
codematrix_runtime_assert( $product_id > 0 && $other_shop_product_id > 0, 'mapped and foreign-shop test products are created' );

update_post_meta( $product_id, '_b2bking_shopify_shop', 'ci-example-shop' );
update_post_meta( $product_id, '_b2bking_shopify_product_id', 'gid://shopify/Product/ci-product-1' );
update_post_meta( $product_id, '_b2bking_shopify_variant_id', 'ci-parent-variant' );
update_post_meta( $product_id, '_b2bking_shopify_image_fingerprint', 'ci-image-fingerprint' );
update_post_meta( $other_shop_product_id, '_b2bking_shopify_shop', 'ci-other-shop' );
update_post_meta( $other_shop_product_id, '_b2bking_shopify_product_id', 'gid://shopify/Product/other-shop-product' );

$variation_id = wp_insert_post(
	array(
		'post_type'   => 'product_variation',
		'post_status' => 'publish',
		'post_parent' => $product_id,
		'post_title'  => 'CI mapped variation',
	)
);
$unmapped_variation_id = wp_insert_post(
	array(
		'post_type'   => 'product_variation',
		'post_status' => 'publish',
		'post_parent' => $product_id,
		'post_title'  => 'CI unmapped variation',
	)
);
codematrix_runtime_assert( $variation_id > 0 && $unmapped_variation_id > 0, 'mapped and unmapped variation records are created' );
update_post_meta( $variation_id, '_b2bking_shopify_variant_id', 'gid://shopify/ProductVariant/ci-variant-1' );

$mappings_request = new WP_REST_Request( 'GET', '/wc/v3/b2bking/mappings' );
$mappings_request->set_param( 'shop', 'ci-example-shop' );
$mappings_response = rest_do_request( $mappings_request );
codematrix_runtime_assert( 200 === $mappings_response->get_status(), 'administrator can query Shopify mappings' );
$mappings = $mappings_response->get_data();
codematrix_runtime_assert( is_array( $mappings ) && isset( $mappings['products'], $mappings['total_pages'] ) && is_array( $mappings['products'] ), 'Shopify mappings response has the expected fields' );
codematrix_runtime_assert( 1 === count( $mappings['products'] ) && (int) $mappings['products'][0]['id'] === (int) $product_id, 'Shopify mappings are isolated to the requested shop' );
codematrix_runtime_assert( 1 === count( $mappings['products'][0]['variations'] ) && (int) $mappings['products'][0]['variations'][0]['id'] === (int) $variation_id, 'only variations with a Shopify variant ID are returned' );

$filtered_request = new WP_REST_Request( 'GET', '/wc/v3/b2bking/mappings' );
$filtered_request->set_param( 'shop', 'ci-example-shop' );
$filtered_request->set_param( 'product_id', 'gid://shopify/Product/ci-product-1' );
$filtered_response = rest_do_request( $filtered_request );
$filtered_data = $filtered_response->get_data();
codematrix_runtime_assert( 200 === $filtered_response->get_status() && 1 === count( $filtered_data['products'] ), 'opaque Shopify product ID filter returns its matching product' );

$foreign_request = new WP_REST_Request( 'GET', '/wc/v3/b2bking/mappings' );
$foreign_request->set_param( 'shop', 'ci-example-shop' );
$foreign_request->set_param( 'product_id', 'gid://shopify/Product/other-shop-product' );
$foreign_response = rest_do_request( $foreign_request );
$foreign_data = $foreign_response->get_data();
codematrix_runtime_assert( 200 === $foreign_response->get_status() && empty( $foreign_data['products'] ), 'product ID from another shop does not cross the shop boundary' );

$second_page_request = new WP_REST_Request( 'GET', '/wc/v3/b2bking/mappings' );
$second_page_request->set_param( 'shop', 'ci-example-shop' );
$second_page_request->set_param( 'page', '2' );
$second_page_response = rest_do_request( $second_page_request );
codematrix_runtime_assert( 200 === $second_page_response->get_status() && empty( $second_page_response->get_data()['products'] ), 'valid pagination beyond the last page returns an empty page' );

$invalid_page_request = new WP_REST_Request( 'GET', '/wc/v3/b2bking/mappings' );
$invalid_page_request->set_param( 'shop', 'ci-example-shop' );
$invalid_page_request->set_param( 'page', '2abc' );
$invalid_page_response = rest_do_request( $invalid_page_request );
codematrix_runtime_assert( 400 === $invalid_page_response->get_status(), 'malformed Shopify page parameter is rejected' );

/*
 * Exercise WooCommerce's native product CSV importer with the exact custom
 * Meta: columns emitted by the Customer Pricing export. Keep this at the end:
 * the importer defines B2BKING_WOO_IMPORT_RUNNING for the remainder of the request.
 */
$customer_pricing_native_import_previous_user = get_current_user_id();
$customer_pricing_native_import_admin_ids = get_users( array( 'role' => 'administrator', 'number' => 1, 'fields' => 'ID' ) );
$customer_pricing_native_import_admin_id = ! empty( $customer_pricing_native_import_admin_ids ) ? (int) $customer_pricing_native_import_admin_ids[0] : 1;
wp_set_current_user( $customer_pricing_native_import_admin_id );
$customer_pricing_native_import_product = new WC_Product_Simple();
$customer_pricing_native_import_product->set_name( 'CI Customer Pricing native CSV import' );
$customer_pricing_native_import_product->set_status( 'publish' );
$customer_pricing_native_import_product->set_sku( 'ci-customer-pricing-native-' . $dynamic_product_id );
$customer_pricing_native_import_product_id = $customer_pricing_native_import_product->save();
$customer_pricing_native_import_sku = $customer_pricing_native_import_product->get_sku();
$customer_pricing_native_import_meta_keys = array(
	'regular' => 'b2bking_regular_price_user_' . $dynamic_user_id,
	'sale' => 'b2bking_sale_price_user_' . $dynamic_user_id,
	'tiers' => 'b2bking_product_pricetiers_user_' . $dynamic_user_id,
);
$customer_pricing_native_import_header = array(
	'ID',
	'SKU',
	'Name',
	'Meta: ' . $customer_pricing_native_import_meta_keys['regular'],
	'Meta: ' . $customer_pricing_native_import_meta_keys['sale'],
	'Meta: ' . $customer_pricing_native_import_meta_keys['tiers'],
);
$customer_pricing_native_import_mapping = array(
	'ID' => 'id',
	'SKU' => 'sku',
	'Name' => 'name',
	$customer_pricing_native_import_header[3] => 'meta:' . $customer_pricing_native_import_meta_keys['regular'],
	$customer_pricing_native_import_header[4] => 'meta:' . $customer_pricing_native_import_meta_keys['sale'],
	$customer_pricing_native_import_header[5] => 'meta:' . $customer_pricing_native_import_meta_keys['tiers'],
);
$customer_pricing_native_import_files = array();
$customer_pricing_native_import_results = array();
$customer_pricing_native_import_error = '';
$customer_pricing_native_import_updated_by_id = false;
$customer_pricing_native_import_updated_by_sku = false;
$customer_pricing_native_import_cleared_blank_meta = false;
$customer_pricing_native_import_storage_updated = false;
$customer_pricing_native_import_storage_restored = false;
$customer_pricing_native_import_variation_parent_id = 0;
$customer_pricing_native_import_variation_id = 0;
$customer_pricing_native_import_variation_updated_by_id = false;
$customer_pricing_native_import_variation_updated_by_sku = false;
$customer_pricing_native_import_variation_storage_updated_by_id = false;
$customer_pricing_native_import_variation_storage_updated_by_sku = false;
$customer_pricing_native_import_variation_storage_restored = false;
$customer_pricing_native_import_storage_previous_config = array();
$customer_pricing_native_import_storage_missing_job = '__codematrix_native_import_storage_job_missing__';
$customer_pricing_native_import_storage_previous_job = $customer_pricing_native_import_storage_missing_job;
try {
	if ( ! class_exists( 'WP_Importer' ) ) {
		require_once ABSPATH . 'wp-admin/includes/class-wp-importer.php';
	}
	if ( ! class_exists( 'WC_Product_CSV_Importer' ) && defined( 'WC_ABSPATH' ) ) {
		require_once WC_ABSPATH . 'includes/import/class-wc-product-csv-importer.php';
	}
	if ( ! class_exists( 'WC_Product_CSV_Importer' ) || $customer_pricing_native_import_product_id <= 0 ) {
		throw new RuntimeException( 'WooCommerce native CSV importer or its disposable product fixture is unavailable.' );
	}
	$customer_pricing_native_import_upload = wp_upload_dir();
	if ( ! empty( $customer_pricing_native_import_upload['error'] ) || empty( $customer_pricing_native_import_upload['basedir'] ) ) {
		throw new RuntimeException( 'WordPress upload directory is unavailable for the native importer fixture.' );
	}
	$customer_pricing_native_import_write_csv = static function ( $row ) use ( $customer_pricing_native_import_upload, $customer_pricing_native_import_header, &$customer_pricing_native_import_files ) {
		$file = trailingslashit( $customer_pricing_native_import_upload['basedir'] ) . 'codematrix-customer-pricing-' . wp_generate_password( 12, false, false ) . '.csv';
		$stream = fopen( $file, 'w' );
		if ( false === $stream ) {
			throw new RuntimeException( 'Could not create a native Customer Pricing CSV fixture.' );
		}
		fputcsv( $stream, $customer_pricing_native_import_header );
		fputcsv( $stream, $row );
		fclose( $stream );
		$customer_pricing_native_import_files[] = $file;
		return $file;
	};
	$customer_pricing_native_import_run = static function ( $file ) use ( $customer_pricing_native_import_mapping ) {
		$importer = new WC_Product_CSV_Importer(
			$file,
			array(
				'mapping' => $customer_pricing_native_import_mapping,
				'parse' => true,
				'update_existing' => true,
				'prevent_timeouts' => false,
			)
		);
		return $importer->import();
	};

	$customer_pricing_native_import_by_id_file = $customer_pricing_native_import_write_csv(
		array(
			(string) $customer_pricing_native_import_product_id,
			$customer_pricing_native_import_sku,
			'CI Customer Pricing native CSV import',
			'77.00',
			'66.00',
			'1:55.00;5:50.00;',
		)
	);
	$customer_pricing_native_import_results['id'] = $customer_pricing_native_import_run( $customer_pricing_native_import_by_id_file );
	$customer_pricing_native_import_id_prices = b2bking()->get_user_product_prices( $customer_pricing_native_import_product_id, $dynamic_user_id );
	$customer_pricing_native_import_id_tiers = b2bking()->get_user_product_tiers( $customer_pricing_native_import_product_id, $dynamic_user_id );
	$customer_pricing_native_import_updated_by_id = in_array( $customer_pricing_native_import_product_id, $customer_pricing_native_import_results['id']['updated'] ?? array(), true )
		&& empty( $customer_pricing_native_import_results['id']['failed'] )
		&& '77.00' === (string) $customer_pricing_native_import_id_prices['regular']
		&& '66.00' === (string) $customer_pricing_native_import_id_prices['sale']
		&& '1:55.00;5:50.00;' === (string) $customer_pricing_native_import_id_tiers;

	$customer_pricing_native_import_by_sku_file = $customer_pricing_native_import_write_csv(
		array(
			'',
			$customer_pricing_native_import_sku,
			'CI Customer Pricing native CSV import',
			'88.00',
			'77.00',
			'2:60.00;5:55.00;',
		)
	);
	$customer_pricing_native_import_results['sku'] = $customer_pricing_native_import_run( $customer_pricing_native_import_by_sku_file );
	$customer_pricing_native_import_sku_prices = b2bking()->get_user_product_prices( $customer_pricing_native_import_product_id, $dynamic_user_id );
	$customer_pricing_native_import_sku_tiers = b2bking()->get_user_product_tiers( $customer_pricing_native_import_product_id, $dynamic_user_id );
	$customer_pricing_native_import_updated_by_sku = in_array( $customer_pricing_native_import_product_id, $customer_pricing_native_import_results['sku']['updated'] ?? array(), true )
		&& empty( $customer_pricing_native_import_results['sku']['failed'] )
		&& '88.00' === (string) $customer_pricing_native_import_sku_prices['regular']
		&& '77.00' === (string) $customer_pricing_native_import_sku_prices['sale']
		&& '2:60.00;5:55.00;' === (string) $customer_pricing_native_import_sku_tiers;

	$customer_pricing_native_import_clear_file = $customer_pricing_native_import_write_csv(
		array(
			'',
			$customer_pricing_native_import_sku,
			'CI Customer Pricing native CSV import',
			'',
			'',
			'',
		)
	);
	$customer_pricing_native_import_results['clear'] = $customer_pricing_native_import_run( $customer_pricing_native_import_clear_file );
	$customer_pricing_native_import_cleared_prices = b2bking()->get_user_product_prices( $customer_pricing_native_import_product_id, $dynamic_user_id );
	$customer_pricing_native_import_cleared_tiers = b2bking()->get_user_product_tiers( $customer_pricing_native_import_product_id, $dynamic_user_id );
	$customer_pricing_native_import_cleared_blank_meta = in_array( $customer_pricing_native_import_product_id, $customer_pricing_native_import_results['clear']['updated'] ?? array(), true )
		&& empty( $customer_pricing_native_import_results['clear']['failed'] )
		&& '' === (string) $customer_pricing_native_import_cleared_prices['regular']
		&& '' === (string) $customer_pricing_native_import_cleared_prices['sale']
		&& '' === (string) $customer_pricing_native_import_cleared_tiers
		&& '' === (string) get_post_meta( $customer_pricing_native_import_product_id, $customer_pricing_native_import_meta_keys['regular'], true )
		&& '' === (string) get_post_meta( $customer_pricing_native_import_product_id, $customer_pricing_native_import_meta_keys['sale'], true )
		&& '' === (string) get_post_meta( $customer_pricing_native_import_product_id, $customer_pricing_native_import_meta_keys['tiers'], true );
if ( ! $customer_pricing_native_import_cleared_blank_meta ) {
	echo 'Customer Pricing native WooCommerce importer blank-cell diagnostic: ' . wp_json_encode(
		array(
			'import_result' => array(
				'updated' => $customer_pricing_native_import_results['clear']['updated'] ?? array(),
				'failed' => array_map( static function ( $error ) {
					return is_wp_error( $error ) ? $error->get_error_message() : (string) $error;
				}, $customer_pricing_native_import_results['clear']['failed'] ?? array() ),
			),
			'helper_prices' => $customer_pricing_native_import_cleared_prices,
			'helper_tiers' => $customer_pricing_native_import_cleared_tiers,
			'meta' => array(
				'regular' => get_post_meta( $customer_pricing_native_import_product_id, $customer_pricing_native_import_meta_keys['regular'], true ),
				'sale' => get_post_meta( $customer_pricing_native_import_product_id, $customer_pricing_native_import_meta_keys['sale'], true ),
				'tiers' => get_post_meta( $customer_pricing_native_import_product_id, $customer_pricing_native_import_meta_keys['tiers'], true ),
			),
		)
	) . "\n";
}


	/*
	 * Existing variation rows need their parent reference as well as the
	 * variation ID/SKU when using WooCommerce's native CSV importer.
	 */
	$customer_pricing_native_import_variation_parent = new WC_Product_Variable();
	$customer_pricing_native_import_variation_parent->set_name( 'CI Customer Pricing variation importer parent' );
	$customer_pricing_native_import_variation_parent->set_status( 'publish' );
	$customer_pricing_native_import_variation_parent_id = $customer_pricing_native_import_variation_parent->save();
	$customer_pricing_native_import_variation = new WC_Product_Variation();
	$customer_pricing_native_import_variation->set_parent_id( $customer_pricing_native_import_variation_parent_id );
	$customer_pricing_native_import_variation->set_sku( 'ci-customer-pricing-variation-' . $dynamic_product_id );
	$customer_pricing_native_import_variation->set_regular_price( '10.00' );
	$customer_pricing_native_import_variation_id = $customer_pricing_native_import_variation->save();
	if ( $customer_pricing_native_import_variation_parent_id <= 0 || $customer_pricing_native_import_variation_id <= 0 ) {
		throw new RuntimeException( 'Could not create the disposable variable product/variation fixture.' );
	}
	$customer_pricing_native_import_variation_sku = $customer_pricing_native_import_variation->get_sku();
	$customer_pricing_native_import_variation_header = array(
		'ID',
		'SKU',
		'Name',
		'Parent',
		'Meta: ' . $customer_pricing_native_import_meta_keys['regular'],
		'Meta: ' . $customer_pricing_native_import_meta_keys['sale'],
		'Meta: ' . $customer_pricing_native_import_meta_keys['tiers'],
	);
	$customer_pricing_native_import_variation_mapping = array(
		'ID' => 'id',
		'SKU' => 'sku',
		'Name' => 'name',
		'Parent' => 'parent_id',
		$customer_pricing_native_import_variation_header[4] => 'meta:' . $customer_pricing_native_import_meta_keys['regular'],
		$customer_pricing_native_import_variation_header[5] => 'meta:' . $customer_pricing_native_import_meta_keys['sale'],
		$customer_pricing_native_import_variation_header[6] => 'meta:' . $customer_pricing_native_import_meta_keys['tiers'],
	);
	$customer_pricing_native_import_write_variation_csv = static function ( $row ) use ( $customer_pricing_native_import_upload, $customer_pricing_native_import_variation_header, &$customer_pricing_native_import_files ) {
		$file = trailingslashit( $customer_pricing_native_import_upload['basedir'] ) . 'codematrix-customer-pricing-variation-' . wp_generate_password( 12, false, false ) . '.csv';
		$stream = fopen( $file, 'w' );
		if ( false === $stream ) {
			throw new RuntimeException( 'Could not create a native Customer Pricing variation CSV fixture.' );
		}
		fputcsv( $stream, $customer_pricing_native_import_variation_header );
		fputcsv( $stream, $row );
		fclose( $stream );
		$customer_pricing_native_import_files[] = $file;
		return $file;
	};
	$customer_pricing_native_import_run_variation = static function ( $file ) use ( $customer_pricing_native_import_variation_mapping ) {
		$importer = new WC_Product_CSV_Importer(
			$file,
			array(
				'mapping' => $customer_pricing_native_import_variation_mapping,
				'parse' => true,
				'update_existing' => true,
				'prevent_timeouts' => false,
			)
		);
		return $importer->import();
	};
	$customer_pricing_native_import_variation_by_id_file = $customer_pricing_native_import_write_variation_csv(
		array(
			(string) $customer_pricing_native_import_variation_id,
			$customer_pricing_native_import_variation_sku,
			'CI Customer Pricing variation importer',
			'id:' . $customer_pricing_native_import_variation_parent_id,
			'71.00',
			'61.00',
			'1:55.00;4:50.00;',
		)
	);
	$customer_pricing_native_import_results['variation_id'] = $customer_pricing_native_import_run_variation( $customer_pricing_native_import_variation_by_id_file );
	$customer_pricing_native_import_variation_id_prices = b2bking()->get_user_product_prices( $customer_pricing_native_import_variation_id, $dynamic_user_id );
	$customer_pricing_native_import_variation_id_tiers = b2bking()->get_user_product_tiers( $customer_pricing_native_import_variation_id, $dynamic_user_id );
	$customer_pricing_native_import_variation_updated_by_id = in_array( $customer_pricing_native_import_variation_id, $customer_pricing_native_import_results['variation_id']['updated'] ?? array(), true )
		&& empty( $customer_pricing_native_import_results['variation_id']['failed'] )
		&& '71.00' === (string) $customer_pricing_native_import_variation_id_prices['regular']
		&& '61.00' === (string) $customer_pricing_native_import_variation_id_prices['sale']
		&& '1:55.00;4:50.00;' === (string) $customer_pricing_native_import_variation_id_tiers;

	$customer_pricing_native_import_variation_by_sku_file = $customer_pricing_native_import_write_variation_csv(
		array(
			'',
			$customer_pricing_native_import_variation_sku,
			'CI Customer Pricing variation importer',
			'id:' . $customer_pricing_native_import_variation_parent_id,
			'72.00',
			'62.00',
			'2:56.00;5:51.00;',
		)
	);
	$customer_pricing_native_import_results['variation_sku'] = $customer_pricing_native_import_run_variation( $customer_pricing_native_import_variation_by_sku_file );
	$customer_pricing_native_import_variation_sku_prices = b2bking()->get_user_product_prices( $customer_pricing_native_import_variation_id, $dynamic_user_id );
	$customer_pricing_native_import_variation_sku_tiers = b2bking()->get_user_product_tiers( $customer_pricing_native_import_variation_id, $dynamic_user_id );
	$customer_pricing_native_import_variation_updated_by_sku = in_array( $customer_pricing_native_import_variation_id, $customer_pricing_native_import_results['variation_sku']['updated'] ?? array(), true )
		&& empty( $customer_pricing_native_import_results['variation_sku']['failed'] )
		&& '72.00' === (string) $customer_pricing_native_import_variation_sku_prices['regular']
		&& '62.00' === (string) $customer_pricing_native_import_variation_sku_prices['sale']
		&& '2:56.00;5:51.00;' === (string) $customer_pricing_native_import_variation_sku_tiers;


	/*
	 * Repeat the native importer write while Price Storage is already active.
	 * This exercises WooCommerce's update_metadata_by_mid path through the bridge.
	 */
	$customer_pricing_native_import_storage_previous_config = B2bking_Price_Storage::get_config( true );
	$customer_pricing_native_import_storage_missing_job = '__codematrix_native_import_storage_job_missing__';
	$customer_pricing_native_import_storage_previous_job = get_option( B2bking_Price_Storage::JOB_OPTION, $customer_pricing_native_import_storage_missing_job );
	if ( B2bking_Price_Storage::STATE_STANDARD !== B2bking_Price_Storage::get_state( true ) ) {
		throw new RuntimeException( 'Native Customer Pricing importer Price Storage fixture did not start in standard state.' );
	}
	$customer_pricing_native_import_storage_seed_prices = B2bking_Globalhelper::set_user_product_prices(
		$customer_pricing_native_import_product_id,
		$dynamic_user_id,
		'50.00',
		'45.00'
	);
	$customer_pricing_native_import_storage_seed_tiers = B2bking_Globalhelper::set_user_product_tiers(
		$customer_pricing_native_import_product_id,
		$dynamic_user_id,
		array( array( 'quantity' => '5', 'price' => '42.50' ) )
	);
	if ( ! $customer_pricing_native_import_storage_seed_prices || ! $customer_pricing_native_import_storage_seed_tiers ) {
		throw new RuntimeException( 'Could not seed Customer Pricing values before native importer Price Storage migration.' );
	}
	$customer_pricing_native_import_storage_start = B2bking_Price_Storage_Job::start_optimize();
	if ( is_wp_error( $customer_pricing_native_import_storage_start ) ) {
		throw new RuntimeException( $customer_pricing_native_import_storage_start->get_error_message() );
	}
	$customer_pricing_native_import_storage_forward_iterations = 0;
	while (
		'complete' !== B2bking_Price_Storage_Job::get_job( true )['status']
		&& $customer_pricing_native_import_storage_forward_iterations < 50
	) {
		B2bking_Price_Storage_Job::forward_batch();
		$customer_pricing_native_import_storage_forward_iterations++;
	}
	if (
		'complete' !== B2bking_Price_Storage_Job::get_job( true )['status']
		|| B2bking_Price_Storage::STATE_ACTIVE !== B2bking_Price_Storage::get_state( true )
		|| ! B2bking_Price_Storage::table_exists( true )
	) {
		throw new RuntimeException( 'Native Customer Pricing importer Price Storage migration did not reach active state.' );
	}
	$customer_pricing_native_import_storage_file = $customer_pricing_native_import_write_csv(
		array(
			(string) $customer_pricing_native_import_product_id,
			$customer_pricing_native_import_sku,
			'CI Customer Pricing native CSV import',
			'99.00',
			'88.00',
			'3:77.00;',
		)
	);
	$customer_pricing_native_import_results['optimized'] = $customer_pricing_native_import_run( $customer_pricing_native_import_storage_file );
	B2bking_Price_Storage::flush_write_queue();
	clean_post_cache( $customer_pricing_native_import_product_id );
	B2bking_Price_Storage::clear_read_cache( $customer_pricing_native_import_product_id );
	$customer_pricing_native_import_storage_prices = B2bking_Globalhelper::get_user_product_prices( $customer_pricing_native_import_product_id, $dynamic_user_id );
	$customer_pricing_native_import_storage_tiers = B2bking_Globalhelper::get_user_product_tiers( $customer_pricing_native_import_product_id, $dynamic_user_id );
	$customer_pricing_native_import_storage_meta_count = $wpdb->get_var(
		$wpdb->prepare(
			"SELECT COUNT(*) FROM {$wpdb->postmeta} WHERE post_id = %d AND meta_key IN (%s, %s, %s)",
			$customer_pricing_native_import_product_id,
			$customer_pricing_native_import_meta_keys['regular'],
			$customer_pricing_native_import_meta_keys['sale'],
			$customer_pricing_native_import_meta_keys['tiers']
		)
	);
	$customer_pricing_native_import_storage_updated = in_array( $customer_pricing_native_import_product_id, $customer_pricing_native_import_results['optimized']['updated'] ?? array(), true )
		&& empty( $customer_pricing_native_import_results['optimized']['failed'] )
		&& '99.00' === (string) $customer_pricing_native_import_storage_prices['regular']
		&& '88.00' === (string) $customer_pricing_native_import_storage_prices['sale']
		&& '3:77.00;' === (string) $customer_pricing_native_import_storage_tiers
		&& 0 === (int) $customer_pricing_native_import_storage_meta_count;

	$customer_pricing_native_import_variation_storage_by_id_file = $customer_pricing_native_import_write_variation_csv(
		array(
			(string) $customer_pricing_native_import_variation_id,
			$customer_pricing_native_import_variation_sku,
			'CI Customer Pricing variation importer',
			'id:' . $customer_pricing_native_import_variation_parent_id,
			'73.00',
			'63.00',
			'3:57.00;6:52.00;',
		)
	);
	$customer_pricing_native_import_results['variation_optimized_id'] = $customer_pricing_native_import_run_variation( $customer_pricing_native_import_variation_storage_by_id_file );
	B2bking_Price_Storage::flush_write_queue();
	clean_post_cache( $customer_pricing_native_import_variation_id );
	B2bking_Price_Storage::clear_read_cache( $customer_pricing_native_import_variation_id );
	$customer_pricing_native_import_variation_storage_id_prices = B2bking_Globalhelper::get_user_product_prices( $customer_pricing_native_import_variation_id, $dynamic_user_id );
	$customer_pricing_native_import_variation_storage_id_tiers = B2bking_Globalhelper::get_user_product_tiers( $customer_pricing_native_import_variation_id, $dynamic_user_id );
	$customer_pricing_native_import_variation_storage_id_meta_count = $wpdb->get_var(
		$wpdb->prepare(
			"SELECT COUNT(*) FROM {$wpdb->postmeta} WHERE post_id = %d AND meta_key IN (%s, %s, %s)",
			$customer_pricing_native_import_variation_id,
			$customer_pricing_native_import_meta_keys['regular'],
			$customer_pricing_native_import_meta_keys['sale'],
			$customer_pricing_native_import_meta_keys['tiers']
		)
	);
	$customer_pricing_native_import_variation_storage_updated_by_id = in_array( $customer_pricing_native_import_variation_id, $customer_pricing_native_import_results['variation_optimized_id']['updated'] ?? array(), true )
		&& empty( $customer_pricing_native_import_results['variation_optimized_id']['failed'] )
		&& '73.00' === (string) $customer_pricing_native_import_variation_storage_id_prices['regular']
		&& '63.00' === (string) $customer_pricing_native_import_variation_storage_id_prices['sale']
		&& '3:57.00;6:52.00;' === (string) $customer_pricing_native_import_variation_storage_id_tiers
		&& 0 === (int) $customer_pricing_native_import_variation_storage_id_meta_count;

	$customer_pricing_native_import_variation_storage_by_sku_file = $customer_pricing_native_import_write_variation_csv(
		array(
			'',
			$customer_pricing_native_import_variation_sku,
			'CI Customer Pricing variation importer',
			'id:' . $customer_pricing_native_import_variation_parent_id,
			'74.00',
			'64.00',
			'4:58.00;7:53.00;',
		)
	);
	$customer_pricing_native_import_results['variation_optimized_sku'] = $customer_pricing_native_import_run_variation( $customer_pricing_native_import_variation_storage_by_sku_file );
	B2bking_Price_Storage::flush_write_queue();
	clean_post_cache( $customer_pricing_native_import_variation_id );
	B2bking_Price_Storage::clear_read_cache( $customer_pricing_native_import_variation_id );
	$customer_pricing_native_import_variation_storage_sku_prices = B2bking_Globalhelper::get_user_product_prices( $customer_pricing_native_import_variation_id, $dynamic_user_id );
	$customer_pricing_native_import_variation_storage_sku_tiers = B2bking_Globalhelper::get_user_product_tiers( $customer_pricing_native_import_variation_id, $dynamic_user_id );
	$customer_pricing_native_import_variation_storage_sku_meta_count = $wpdb->get_var(
		$wpdb->prepare(
			"SELECT COUNT(*) FROM {$wpdb->postmeta} WHERE post_id = %d AND meta_key IN (%s, %s, %s)",
			$customer_pricing_native_import_variation_id,
			$customer_pricing_native_import_meta_keys['regular'],
			$customer_pricing_native_import_meta_keys['sale'],
			$customer_pricing_native_import_meta_keys['tiers']
		)
	);
	$customer_pricing_native_import_variation_storage_updated_by_sku = in_array( $customer_pricing_native_import_variation_id, $customer_pricing_native_import_results['variation_optimized_sku']['updated'] ?? array(), true )
		&& empty( $customer_pricing_native_import_results['variation_optimized_sku']['failed'] )
		&& '74.00' === (string) $customer_pricing_native_import_variation_storage_sku_prices['regular']
		&& '64.00' === (string) $customer_pricing_native_import_variation_storage_sku_prices['sale']
		&& '4:58.00;7:53.00;' === (string) $customer_pricing_native_import_variation_storage_sku_tiers
		&& 0 === (int) $customer_pricing_native_import_variation_storage_sku_meta_count;

	$customer_pricing_native_import_storage_restore = B2bking_Price_Storage_Job::start_restore();
	if ( is_wp_error( $customer_pricing_native_import_storage_restore ) ) {
		throw new RuntimeException( $customer_pricing_native_import_storage_restore->get_error_message() );
	}
	$customer_pricing_native_import_storage_reverse_iterations = 0;
	while (
		B2bking_Price_Storage::STATE_RESTORING === B2bking_Price_Storage::get_state( true )
		&& $customer_pricing_native_import_storage_reverse_iterations < 50
	) {
		B2bking_Price_Storage_Job::reverse_batch();
		$customer_pricing_native_import_storage_reverse_iterations++;
	}
	clean_post_cache( $customer_pricing_native_import_product_id );
	B2bking_Price_Storage::clear_read_cache( $customer_pricing_native_import_product_id );
	$customer_pricing_native_import_storage_restored_prices = B2bking_Globalhelper::get_user_product_prices( $customer_pricing_native_import_product_id, $dynamic_user_id );
	$customer_pricing_native_import_storage_restored_tiers = B2bking_Globalhelper::get_user_product_tiers( $customer_pricing_native_import_product_id, $dynamic_user_id );
	$customer_pricing_native_import_storage_restored = B2bking_Price_Storage::STATE_STANDARD === B2bking_Price_Storage::get_state( true )
		&& ! B2bking_Price_Storage::table_exists( true )
		&& '99.00' === (string) $customer_pricing_native_import_storage_restored_prices['regular']
		&& '88.00' === (string) $customer_pricing_native_import_storage_restored_prices['sale']
		&& '3:77.00;' === (string) $customer_pricing_native_import_storage_restored_tiers;
	clean_post_cache( $customer_pricing_native_import_variation_id );
	B2bking_Price_Storage::clear_read_cache( $customer_pricing_native_import_variation_id );
	$customer_pricing_native_import_variation_storage_restored_prices = B2bking_Globalhelper::get_user_product_prices( $customer_pricing_native_import_variation_id, $dynamic_user_id );
	$customer_pricing_native_import_variation_storage_restored_tiers = B2bking_Globalhelper::get_user_product_tiers( $customer_pricing_native_import_variation_id, $dynamic_user_id );
	$customer_pricing_native_import_variation_storage_restored = B2bking_Price_Storage::STATE_STANDARD === B2bking_Price_Storage::get_state( true )
		&& ! B2bking_Price_Storage::table_exists( true )
		&& '74.00' === (string) $customer_pricing_native_import_variation_storage_restored_prices['regular']
		&& '64.00' === (string) $customer_pricing_native_import_variation_storage_restored_prices['sale']
		&& '4:58.00;7:53.00;' === (string) $customer_pricing_native_import_variation_storage_restored_tiers;
} catch ( Throwable $exception ) {
	$customer_pricing_native_import_error = $exception->getMessage();
} finally {
	if ( class_exists( 'B2bking_Price_Storage' ) ) {
		$customer_pricing_native_import_storage_state = B2bking_Price_Storage::get_state( true );
		if ( B2bking_Price_Storage::STATE_OPTIMIZING === $customer_pricing_native_import_storage_state ) {
			$customer_pricing_native_import_cleanup_iterations = 0;
			while (
				B2bking_Price_Storage::STATE_OPTIMIZING === B2bking_Price_Storage::get_state( true )
				&& $customer_pricing_native_import_cleanup_iterations < 50
			) {
				B2bking_Price_Storage_Job::forward_batch();
				$customer_pricing_native_import_cleanup_iterations++;
			}
			$customer_pricing_native_import_storage_state = B2bking_Price_Storage::get_state( true );
		}
		if ( B2bking_Price_Storage::STATE_ACTIVE === $customer_pricing_native_import_storage_state ) {
			$customer_pricing_native_import_cleanup_restore = B2bking_Price_Storage_Job::start_restore();
			if ( ! is_wp_error( $customer_pricing_native_import_cleanup_restore ) ) {
				$customer_pricing_native_import_cleanup_iterations = 0;
				while (
					B2bking_Price_Storage::STATE_RESTORING === B2bking_Price_Storage::get_state( true )
					&& $customer_pricing_native_import_cleanup_iterations < 50
				) {
					B2bking_Price_Storage_Job::reverse_batch();
					$customer_pricing_native_import_cleanup_iterations++;
				}
			}
		}
		if ( is_array( $customer_pricing_native_import_storage_previous_config ) && $customer_pricing_native_import_storage_previous_config ) {
			if ( $customer_pricing_native_import_storage_missing_job === $customer_pricing_native_import_storage_previous_job ) {
				delete_option( B2bking_Price_Storage::JOB_OPTION );
			} else {
				update_option( B2bking_Price_Storage::JOB_OPTION, $customer_pricing_native_import_storage_previous_job );
			}
			update_option( B2bking_Price_Storage::OPTION, $customer_pricing_native_import_storage_previous_config );
			B2bking_Price_Storage::reset_runtime_cache();
		}
	}
	foreach ( $customer_pricing_native_import_files as $file ) {
		if ( file_exists( $file ) ) {
			unlink( $file );
		}
	}
	if ( $customer_pricing_native_import_variation_id > 0 ) {
		wp_delete_post( $customer_pricing_native_import_variation_id, true );
	}
	if ( $customer_pricing_native_import_variation_parent_id > 0 ) {
		wp_delete_post( $customer_pricing_native_import_variation_parent_id, true );
	}
	if ( $customer_pricing_native_import_product_id > 0 ) {
		wp_delete_post( $customer_pricing_native_import_product_id, true );
	}
	wp_set_current_user( $customer_pricing_native_import_previous_user );
	b2bking()->clear_caches_transients();
}
if ( '' !== $customer_pricing_native_import_error ) {
	echo 'Customer Pricing native WooCommerce importer diagnostic: ' . $customer_pricing_native_import_error . "\n";
}
codematrix_runtime_assert(
	$customer_pricing_native_import_updated_by_id,
	'Native WooCommerce CSV importer updates Customer Pricing regular, sale and tier metadata by product ID'
);
codematrix_runtime_assert(
	$customer_pricing_native_import_updated_by_sku,
	'Native WooCommerce CSV importer updates Customer Pricing regular, sale and tier metadata by matching SKU'
);
codematrix_runtime_assert(
	$customer_pricing_native_import_cleared_blank_meta,
	'Native WooCommerce CSV importer clears Customer Pricing regular, sale and tier metadata from blank cells'
);
codematrix_runtime_assert(
	$customer_pricing_native_import_variation_updated_by_id,
	'Native WooCommerce CSV importer updates Customer Pricing regular, sale and tier metadata on a variation by ID'
);
codematrix_runtime_assert(
	$customer_pricing_native_import_variation_updated_by_sku,
	'Native WooCommerce CSV importer updates Customer Pricing regular, sale and tier metadata on a variation by SKU'
);
codematrix_runtime_assert(
	$customer_pricing_native_import_storage_updated,
	'Native WooCommerce CSV importer writes Customer Pricing values through active optimized Price Storage'
);
codematrix_runtime_assert(
	$customer_pricing_native_import_storage_restored,
	'Native WooCommerce CSV importer Price Storage restore preserves imported regular, sale and tier values'
);
codematrix_runtime_assert(
	$customer_pricing_native_import_variation_storage_updated_by_id,
	'Native WooCommerce CSV importer updates variation Customer Pricing values by ID through active optimized Price Storage'
);
codematrix_runtime_assert(
	$customer_pricing_native_import_variation_storage_updated_by_sku,
	'Native WooCommerce CSV importer updates variation Customer Pricing values by SKU through active optimized Price Storage'
);
codematrix_runtime_assert(
	$customer_pricing_native_import_variation_storage_restored,
	'Native WooCommerce CSV importer reverse Price Storage restore returns variation Customer Pricing values to standard postmeta'
);


// Exercise the public CSV Quick Order handler with a fractional quantity.
$quickorder_product = new WC_Product_Simple();
$quickorder_product->set_name( 'CI CSV Quick Order fractional quantity' );
$quickorder_product->set_status( 'publish' );
$quickorder_product->set_sku( 'ci-quick-order-fractional' );
$quickorder_product->set_regular_price( '10.00' );
$quickorder_product->set_price( '10.00' );
$quickorder_product_id = $quickorder_product->save();
codematrix_runtime_assert( $quickorder_product_id > 0, 'CSV Quick Order fractional-quantity product is created' );

$quickorder_csv_path = tempnam( sys_get_temp_dir(), 'cm-quickorder-' );
codematrix_runtime_assert( false !== $quickorder_csv_path, 'CSV Quick Order temporary upload file is created' );
file_put_contents( $quickorder_csv_path, "ci-quick-order-fractional;2.5\n" );

$quickorder_previous_cart = WC()->cart;
$quickorder_cart = new WC_Cart();
WC()->cart = $quickorder_cart;
$quickorder_previous_post = $_POST;
$quickorder_previous_files = $_FILES;
$_POST['b2bking_submit_csvorder'] = '1';
$_FILES['b2bking_csvorder'] = array(
	'name'     => 'quick-order.csv',
	'type'     => 'text/csv',
	'tmp_name' => $quickorder_csv_path,
	'error'    => UPLOAD_ERR_OK,
	'size'     => filesize( $quickorder_csv_path ),
);

try {
	$quickorder_reflection = new ReflectionClass( 'B2bking_Public' );
	$quickorder_public = $quickorder_reflection->newInstanceWithoutConstructor();
	$quickorder_public->codematrix_b2b_handle_file_upload();
	$quickorder_items = $quickorder_cart->get_cart();
	$quickorder_item = empty( $quickorder_items ) ? array() : reset( $quickorder_items );
	$quickorder_quantity = $quickorder_item['quantity'] ?? null;
} finally {
	$_POST = $quickorder_previous_post;
	$_FILES = $quickorder_previous_files;
	WC()->cart = $quickorder_previous_cart;
	if ( file_exists( $quickorder_csv_path ) ) {
		unlink( $quickorder_csv_path );
	}
	wp_delete_post( $quickorder_product_id, true );
	if ( function_exists( 'wc_clear_notices' ) ) {
		wc_clear_notices();
	}
}
codematrix_runtime_assert(
	2.5 === (float) $quickorder_quantity,
	'CSV Quick Order preserves a fractional quantity of 2.5 in the WooCommerce cart; actual: ' . wp_json_encode( $quickorder_quantity )
);

// Verify fractional offer quantities are compared against managed stock without integer truncation.
$offer_stock_product = new WC_Product_Simple();
$offer_stock_product->set_name( 'CI Offer fractional stock quantity' );
$offer_stock_product->set_status( 'publish' );
$offer_stock_product->set_manage_stock( true );
$offer_stock_product->set_stock_quantity( 2 );
$offer_stock_product->set_regular_price( '10.00' );
$offer_stock_product->set_price( '10.00' );
$offer_stock_product_id = $offer_stock_product->save();
codematrix_runtime_assert( $offer_stock_product_id > 0, 'Offer fractional-stock product is created with stock quantity 2' );

$offer_stock_id = wp_insert_post(
	array(
		'post_type'   => 'b2bking_offer',
		'post_status' => 'publish',
		'post_title'  => 'CI Offer fractional stock boundary',
	)
);
codematrix_runtime_assert( $offer_stock_id > 0, 'Offer fractional-stock fixture is created' );
update_post_meta( $offer_stock_id, 'b2bking_offer_details', 'product_' . $offer_stock_product_id . ';2.5;10.00' );
update_post_meta( $offer_stock_id, 'b2bking_post_status_enabled', '1' );

$offer_previous_user = get_current_user_id();
$offer_test_user = get_users( array( 'number' => 1, 'fields' => 'ID' ) );
$offer_test_user_id = empty( $offer_test_user ) ? 0 : (int) $offer_test_user[0];
$offer_shortcode_output = '';
$offer_shortcode_error = '';
if ( $offer_test_user_id > 0 ) {
	wp_set_current_user( $offer_test_user_id );
	$offer_query_override = static function ( $args ) use ( $offer_stock_id ) {
		return array(
			'post_type'      => 'b2bking_offer',
			'post_status'    => 'publish',
			'posts_per_page' => 1,
			'p'              => $offer_stock_id,
		);
	};
	add_filter( 'b2bking_offers_args', $offer_query_override );
	try {
		$offer_reflection = new ReflectionClass( 'B2bking_Public' );
		$offer_public = $offer_reflection->newInstanceWithoutConstructor();
		$offer_shortcode_output = $offer_public->codematrix_b2b_offers_shortcode_content( array( 'id' => 'none' ) );
	} catch ( Throwable $error ) {
		$offer_shortcode_error = $error->getMessage();
	} finally {
		remove_filter( 'b2bking_offers_args', $offer_query_override );
		wp_set_current_user( $offer_previous_user );
	}
}
wp_delete_post( $offer_stock_id, true );
wp_delete_post( $offer_stock_product_id, true );
codematrix_runtime_assert(
	'' === $offer_shortcode_error && false !== strpos( $offer_shortcode_output, 'Insufficient stock' ),
	'Offer rendering flags 2.5 requested units as insufficient when managed stock is 2; error: ' . $offer_shortcode_error
);

// CRM Hub multiple-option matching must compare complete comma-separated tokens.
$crm_rules_prefix_rule_id = wp_insert_post(
	array(
		'post_type'   => 'b2bking_rule',
		'post_status' => 'publish',
		'post_title'  => 'CI CRM rule ID prefix collision',
	)
);
$crm_rules_exact_rule_id = wp_insert_post(
	array(
		'post_type'   => 'b2bking_rule',
		'post_status' => 'publish',
		'post_title'  => 'CI CRM exact rule ID match',
	)
);
foreach ( array( $crm_rules_prefix_rule_id, $crm_rules_exact_rule_id ) as $crm_rule_id ) {
	update_post_meta( $crm_rule_id, 'b2bking_rule_what', 'replace_prices_quote' );
	update_post_meta( $crm_rule_id, 'b2bking_rule_who', 'multiple_options' );
}
update_post_meta(
	$crm_rules_prefix_rule_id,
	'b2bking_rule_who_multiple_options',
	'user_' . $dynamic_user_id . '0,group_' . $dynamic_group_id . '0'
);
update_post_meta(
	$crm_rules_exact_rule_id,
	'b2bking_rule_who_multiple_options',
	'user_' . $dynamic_user_id . ',group_' . $dynamic_group_id
);
$crm_rules_match_labels = array(
	'user_' . $dynamic_user_id => 'Direct account rule',
	'group_' . $dynamic_group_id => 'Customer group',
	'all_registered' => 'All registered customers',
	'everyone_registered_b2b' => 'All registered B2B customers',
);
$crm_rules_match_method = new ReflectionMethod( 'B2BKing_Admin', 'codematrix_b2b_get_crm_replace_quote_rules' );
$crm_rules_match_method->setAccessible( true );
$crm_rules_match_result = $crm_rules_match_method->invoke(
	null,
	$dynamic_user_id,
	$dynamic_group_id,
	true,
	$crm_rules_match_labels,
	20
);
$crm_rules_prefix_false_positive = in_array( $crm_rules_prefix_rule_id, $crm_rules_match_result['ids'], true );
$crm_rules_exact_match_found = in_array( $crm_rules_exact_rule_id, $crm_rules_match_result['ids'], true );
wp_delete_post( $crm_rules_prefix_rule_id, true );
wp_delete_post( $crm_rules_exact_rule_id, true );
codematrix_runtime_assert(
	! $crm_rules_prefix_false_positive,
	'CRM Hub excludes quote rules whose multiple-option user/group IDs only share a numeric prefix'
);
codematrix_runtime_assert(
	$crm_rules_exact_match_found,
	'CRM Hub includes quote rules with exact multiple-option user/group ID tokens'
);

echo 'WordPress/WooCommerce runtime smoke tests passed.' . PHP_EOL;
