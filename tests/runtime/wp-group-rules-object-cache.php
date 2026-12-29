<?php
/**
 * Group Rules integration smoke test for a real persistent WordPress object cache.
 *
 * Run after enabling the Redis Object Cache drop-in.
 */

if ( ! function_exists( 'wp_using_ext_object_cache' ) || ! wp_using_ext_object_cache() ) {
	throw new RuntimeException( 'Persistent object cache is not enabled.' );
}
if ( ! function_exists( 'wp_cache_flush_runtime' ) ) {
	throw new RuntimeException( 'WordPress runtime-cache flush API is unavailable.' );
}

$assert = static function ( $condition, $message ) {
	if ( ! $condition ) {
		throw new RuntimeException( 'FAIL: ' . $message );
	}
	echo 'PASS: ' . $message . PHP_EOL;
};
$flush_runtime = static function () {
	wp_cache_flush_runtime();
};
$token = strtolower( str_replace( '-', '', wp_generate_uuid4() ) );
$parent_id = 0;
$child_id = 0;
$rule_id = 0;
$probe_key = 'codematrix_redis_probe_' . $token;
$parent_cache_key = 'b2bking_grpro_spent_ci_u';
$rule_cache_key = 'b2bking_grpro_rules_all';

try {
	// Confirm that values survive a runtime-cache reset, proving that the
	// active backend stores them outside the current PHP request memory.
	set_transient( $probe_key, 'persisted-in-object-cache', HOUR_IN_SECONDS );
	$flush_runtime();
	$assert(
		'persisted-in-object-cache' === get_transient( $probe_key ),
		'WordPress transients survive a runtime-cache reset through the persistent object cache'
	);

	$parent_id = wp_insert_user(
		array(
			'user_login' => 'ci_group_rules_redis_parent_' . $token,
			'user_pass'  => wp_generate_password(),
			'user_email' => 'ci-group-rules-redis-parent-' . $token . '@example.test',
			'role'       => 'customer',
		)
	);
	$child_id = wp_insert_user(
		array(
			'user_login' => 'ci_group_rules_redis_child_' . $token,
			'user_pass'  => wp_generate_password(),
			'user_email' => 'ci-group-rules-redis-child-' . $token . '@example.test',
			'role'       => 'customer',
		)
	);
	$assert( ! is_wp_error( $parent_id ) && ! is_wp_error( $child_id ), 'Redis-backed Group Rules parent and subaccount fixtures are created' );

	update_user_meta( $parent_id, 'b2bking_user_order_info', wp_json_encode( array( 'stale' => true ) ) );
	$parent_cache_key .= $parent_id;
	set_transient( $parent_cache_key, 987, HOUR_IN_SECONDS );
	update_user_meta( $parent_id, 'b2bking_grpro_transient_keys', array( $parent_cache_key => 1 ) );
	$assert( 987 === get_transient( $parent_cache_key ), 'Tracked Group Rules total is readable immediately after creation' );
	$flush_runtime();
	$assert( false !== get_transient( $parent_cache_key ) && 987 === (int) get_transient( $parent_cache_key ), 'Tracked Group Rules total survives a runtime-cache reset before parent assignment' );

	update_user_meta( $child_id, 'b2bking_account_parent', $parent_id );
	$flush_runtime();
	$assert(
		false === get_transient( $parent_cache_key )
		&& ! metadata_exists( 'user', $parent_id, 'b2bking_grpro_transient_keys' )
		&& ! metadata_exists( 'user', $parent_id, 'b2bking_user_order_info' ),
		'Adding a subaccount relationship invalidates the parent order index and tracked Redis-backed totals'
	);

	// Re-seed the cache and exercise the pre-delete relationship hook.
	update_user_meta( $parent_id, 'b2bking_user_order_info', wp_json_encode( array( 'stale' => true ) ) );
	set_transient( $parent_cache_key, 654, HOUR_IN_SECONDS );
	update_user_meta( $parent_id, 'b2bking_grpro_transient_keys', array( $parent_cache_key => 1 ) );
	$flush_runtime();
	$assert( false !== get_transient( $parent_cache_key ) && 654 === (int) get_transient( $parent_cache_key ), 'Tracked Group Rules totals can be re-created in the persistent object cache' );

	delete_user_meta( $child_id, 'b2bking_account_parent' );
	$flush_runtime();
	$assert(
		false === get_transient( $parent_cache_key )
		&& ! metadata_exists( 'user', $parent_id, 'b2bking_grpro_transient_keys' )
		&& ! metadata_exists( 'user', $parent_id, 'b2bking_user_order_info' ),
		'Deleting a subaccount relationship invalidates the former parent order index and tracked Redis-backed totals'
	);

	// The published-rules list uses the WordPress transient API too.
	set_transient( $rule_cache_key, array( (object) array( 'ID' => 999999 ) ), HOUR_IN_SECONDS );
	$flush_runtime();
	$assert( false !== get_transient( $rule_cache_key ), 'Published Group Rules list cache is stored in the persistent object cache' );

	$rule_id = wp_insert_post(
		array(
			'post_type'   => 'b2bking_grule',
			'post_status' => 'publish',
			'post_title'  => 'CI Group Rules Redis cache invalidation ' . $token,
		),
		true
	);
	$assert( ! is_wp_error( $rule_id ) && $rule_id > 0, 'A published Group Rule fixture is created with the persistent object cache enabled' );
	$flush_runtime();
	$assert( false === get_transient( $rule_cache_key ), 'Creating a Group Rule invalidates the persistent published-rules cache' );
} finally {
	delete_transient( $probe_key );
	delete_transient( $parent_cache_key );
	delete_transient( $rule_cache_key );
	if ( $rule_id > 0 && ! is_wp_error( $rule_id ) ) {
		wp_delete_post( $rule_id, true );
	}
	if ( $child_id > 0 && ! is_wp_error( $child_id ) ) {
		delete_user_meta( $child_id, 'b2bking_account_parent' );
		wp_delete_user( $child_id );
	}
	if ( $parent_id > 0 && ! is_wp_error( $parent_id ) ) {
		delete_user_meta( $parent_id, 'b2bking_grpro_transient_keys' );
		delete_user_meta( $parent_id, 'b2bking_user_order_info' );
		wp_delete_user( $parent_id );
	}
	$flush_runtime();
}
