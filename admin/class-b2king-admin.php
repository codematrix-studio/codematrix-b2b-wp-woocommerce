<?php
/**
 * Backward-compatibility shim for integrations using the legacy admin class path.
 *
 * @package B2BKing
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

require_once __DIR__ . '/class-b2bking-admin.php';
