<?php
/**
 * Backward-compatibility shim for integrations using the legacy dynamic-rules path.
 *
 * @package B2BKing
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

require_once __DIR__ . '/class-b2bking-dynamic-rules.php';
