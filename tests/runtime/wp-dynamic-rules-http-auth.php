<?php
/**
 * Emit short-lived credentials for the Dynamic Rules admin-ajax HTTP smoke test.
 *
 * Run only inside the disposable WordPress CI site:
 * wp eval-file tests/runtime/wp-dynamic-rules-http-auth.php
 */

$admin = get_user_by( 'login', 'admin' );
if ( ! $admin instanceof WP_User ) {
	fwrite( STDERR, 'CI administrator account is missing.' . PHP_EOL );
	exit( 1 );
}

wp_set_current_user( $admin->ID );

$rule_id = wp_insert_post(
	array(
		'post_type'   => 'b2bking_rule',
		'post_status' => 'draft',
		'post_title'  => 'CodeMatrix Dynamic Rules HTTP fixture',
	),
	true
);
if ( is_wp_error( $rule_id ) || $rule_id <= 0 ) {
	fwrite( STDERR, 'Could not create Dynamic Rules HTTP fixture.' . PHP_EOL );
	exit( 1 );
}

echo wp_json_encode(
	array(
		'cookie' => AUTH_COOKIE . '=' . wp_generate_auth_cookie( $admin->ID, time() + HOUR_IN_SECONDS, 'auth' ),
		'nonce'    => wp_create_nonce( 'b2bking_security_nonce' ),
		'rule_id' => (int) $rule_id,
	)
);
