<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class B2bking_Dashboard_Stats {

	const OPTION_NAME = 'b2bking_dashboard_stats_v1';
	const CACHE_TIME = 1800;
	const FAILURE_COOLDOWN = 21600;
	const FORCE_RETRY_DELAY = 60;

	public static function codematrix_b2b_get_data( $force = false ) {
		$defaults = self::codematrix_b2b_get_defaults();

		if ( ! apply_filters( 'b2bking_enable_dashboard_data', true ) ) {
			return $defaults;
		}

		$now = time();
		$statuses = self::codematrix_b2b_get_statuses();
		$plugin_status = get_option( 'b2bking_plugin_status_setting', 'b2b' );
		$codematrix_b2b_uses_hpos = self::codematrix_b2b_uses_hpos();
		$currency = self::codematrix_b2b_get_currency_config();
		$context = self::codematrix_b2b_get_context( $statuses, $plugin_status, $codematrix_b2b_uses_hpos, $currency );
		$snapshot = get_option( self::OPTION_NAME, array() );

		if ( ! is_array( $snapshot ) || ! isset( $snapshot['context'] ) || $snapshot['context'] !== $context ) {
			$snapshot = array(
				'data'       => array(),
				'time'       => 0,
				'attempt'    => 0,
				'refreshing' => false,
				'context'    => $context,
			);
		}

		$fallback = ! empty( $snapshot['data'] ) && is_array( $snapshot['data'] )
			? array_replace( $defaults, $snapshot['data'] )
			: $defaults;
		$cache_time = (int) apply_filters( 'b2bking_dashboard_stats_cache_time', self::CACHE_TIME );
		$cache_time = max( 300, min( DAY_IN_SECONDS, $cache_time ) );
		$last_success = isset( $snapshot['time'] ) ? (int) $snapshot['time'] : 0;
		$last_attempt = isset( $snapshot['attempt'] ) ? (int) $snapshot['attempt'] : 0;
		$refreshing = ! empty( $snapshot['refreshing'] );

		if ( ! $force && $last_success > 0 && ( $now - $last_success ) < $cache_time ) {
			return $fallback;
		}

		if ( $refreshing ) {
			$retry_delay = $force ? self::FORCE_RETRY_DELAY : self::FAILURE_COOLDOWN;
			if ( ( $now - $last_attempt ) < $retry_delay ) {
				return $fallback;
			}
		}

		$snapshot['attempt'] = $now;
		$snapshot['refreshing'] = true;
		self::codematrix_b2b_save_snapshot( $snapshot );

		try {
			$data = self::codematrix_b2b_calculate( $statuses, $plugin_status, $codematrix_b2b_uses_hpos, $currency );
		} catch ( Throwable $throwable ) {
			$data = null;
		}

		if ( ! is_array( $data ) ) {
			return $fallback;
		}

		$snapshot = array(
			'data'       => array_replace( $defaults, $data ),
			'time'       => time(),
			'attempt'    => $now,
			'refreshing' => false,
			'context'    => $context,
		);
		self::codematrix_b2b_save_snapshot( $snapshot );

		return $snapshot['data'];
	}

	private static function codematrix_b2b_save_snapshot( $snapshot ) {
		update_option( self::OPTION_NAME, $snapshot, false );
	}

	private static function codematrix_b2b_get_defaults() {
		$hours = array();
		for ( $hour = 0; $hour < 24; $hour++ ) {
			$hours[ str_pad( (string) $hour, 2, '0', STR_PAD_LEFT ) ] = 0;
		}

		return array(
			'days_sales_array'                 => array_fill( 0, 31, 0 ),
			'days_sales_b2c_array'             => array_fill( 0, 31, 0 ),
			'hours_sales_array'                => $hours,
			'hours_sales_b2c_array'            => $hours,
			'total_b2b_sales_today'            => 0,
			'total_b2b_sales_seven_days'       => 0,
			'total_b2b_sales_thirtyone_days'   => 0,
			'number_b2b_sales_today'           => 0,
			'number_b2b_sales_seven_days'      => 0,
			'number_b2b_sales_thirtyone_days'  => 0,
			'customers_b2b_sales_today'        => 0,
			'customers_b2b_sales_seven_days'   => 0,
			'customers_b2b_sales_thirtyone_days' => 0,
			'tax_b2b_sales_today'              => 0,
			'tax_b2b_sales_seven_days'         => 0,
			'tax_b2b_sales_thirtyone_days'     => 0,
		);
	}

	private static function codematrix_b2b_get_statuses() {
		$statuses = (array) apply_filters(
			'b2bking_reports_statuses',
			array( 'wc-on-hold', 'wc-pending', 'wc-processing', 'wc-completed' )
		);
		$normalized = array();

		foreach ( $statuses as $status ) {
			$status = sanitize_key( $status );
			if ( '' === $status ) {
				continue;
			}
			if ( 0 !== strpos( $status, 'wc-' ) ) {
				$status = 'wc-' . $status;
			}
			$normalized[] = $status;
		}

		return array_values( array_unique( $normalized ) );
	}

	private static function codematrix_b2b_uses_hpos() {
		if ( ! class_exists( '\\Automattic\\WooCommerce\\Utilities\\OrderUtil' ) ) {
			return false;
		}

		try {
			return \Automattic\WooCommerce\Utilities\OrderUtil::custom_orders_table_usage_is_enabled();
		} catch ( Throwable $throwable ) {
			return false;
		}
	}

	private static function codematrix_b2b_get_currency_config() {
		$config = array(
			'default' => get_woocommerce_currency(),
			'rates'   => array(),
		);

		if ( ! defined( 'WOOCS_VERSION' ) ) {
			return $config;
		}

		try {
			global $WOOCS;
			if ( ! is_object( $WOOCS ) || ! method_exists( $WOOCS, 'get_currencies' ) ) {
				return $config;
			}

			if ( ! empty( $WOOCS->default_currency ) ) {
				$config['default'] = (string) $WOOCS->default_currency;
			}

			foreach ( (array) $WOOCS->get_currencies() as $code => $details ) {
				if ( isset( $details['rate'] ) && (float) $details['rate'] > 0 ) {
					$config['rates'][ (string) $code ] = (float) $details['rate'];
				}
			}
		} catch ( Throwable $throwable ) {
			return $config;
		}

		ksort( $config['rates'] );
		return $config;
	}

	private static function codematrix_b2b_get_context( $statuses, $plugin_status, $codematrix_b2b_uses_hpos, $currency ) {
		return md5(
			wp_json_encode(
				array(
					'statuses'      => $statuses,
					'plugin_status' => $plugin_status,
					'hpos'          => $codematrix_b2b_uses_hpos,
					'timezone'      => wp_timezone()->getName(),
					'currency'      => $currency,
				)
			)
		);
	}

	private static function codematrix_b2b_calculate( $statuses, $plugin_status, $codematrix_b2b_uses_hpos, $currency ) {
		if ( empty( $statuses ) ) {
			return self::codematrix_b2b_get_defaults();
		}

		$ranges = self::codematrix_b2b_get_ranges();
		$rows = self::codematrix_b2b_get_time_rows( $statuses, $plugin_status, $codematrix_b2b_uses_hpos, $currency['default'], $ranges );
		$customers = self::codematrix_b2b_get_customer_counts( $statuses, $plugin_status, $codematrix_b2b_uses_hpos, $ranges );

		if ( null === $rows || null === $customers ) {
			return null;
		}

		$data = self::codematrix_b2b_get_defaults();
		$day_indexes = array();
		for ( $day = 0; $day < 31; $day++ ) {
			$day_indexes[ $ranges['today']->modify( '-' . $day . ' days' )->format( 'Y-m-d' ) ] = $day;
		}

		$source_timezone = $codematrix_b2b_uses_hpos ? new DateTimeZone( 'UTC' ) : wp_timezone();
		$site_timezone = wp_timezone();
		$today_key = $ranges['today']->format( 'Y-m-d' );
		$seven_key = $ranges['seven']->format( 'Y-m-d' );
		$thirtyone_key = $ranges['thirtyone']->format( 'Y-m-d' );

		foreach ( $rows as $row ) {
			$quarter = max( 0, min( 3, (int) $row->order_quarter ) );
			$datetime = DateTimeImmutable::createFromFormat(
				'!Y-m-d H:i:s',
				$row->order_hour . ':' . str_pad( (string) ( $quarter * 15 ), 2, '0', STR_PAD_LEFT ) . ':00',
				$source_timezone
			);
			if ( false === $datetime ) {
				continue;
			}

			$local = $datetime->setTimezone( $site_timezone );
			$date_key = $local->format( 'Y-m-d' );
			$hour_key = $local->format( 'H' );
			$is_b2b = 1 === (int) $row->is_b2b;
			$sales = self::codematrix_b2b_convert_amount( (float) $row->total_sales, (string) $row->order_currency, $currency );
			$tax = self::codematrix_b2b_convert_amount( (float) $row->total_tax, (string) $row->order_currency, $currency );
			$order_count = (int) $row->order_count;

			if ( isset( $day_indexes[ $date_key ] ) ) {
				$index = $day_indexes[ $date_key ];
				if ( $is_b2b ) {
					$data['days_sales_array'][ $index ] += $sales;
				} else {
					$data['days_sales_b2c_array'][ $index ] += $sales;
				}
			}

			if ( $today_key === $date_key ) {
				if ( $is_b2b ) {
					$data['hours_sales_array'][ $hour_key ] += $sales;
				} else {
					$data['hours_sales_b2c_array'][ $hour_key ] += $sales;
				}
			}

			if ( ! $is_b2b ) {
				continue;
			}

			if ( $date_key >= $thirtyone_key ) {
				$data['total_b2b_sales_thirtyone_days'] += $sales;
				$data['tax_b2b_sales_thirtyone_days'] += $tax;
				$data['number_b2b_sales_thirtyone_days'] += $order_count;
			}
			if ( $date_key >= $seven_key ) {
				$data['total_b2b_sales_seven_days'] += $sales;
				$data['tax_b2b_sales_seven_days'] += $tax;
				$data['number_b2b_sales_seven_days'] += $order_count;
			}
			if ( $today_key === $date_key ) {
				$data['total_b2b_sales_today'] += $sales;
				$data['tax_b2b_sales_today'] += $tax;
				$data['number_b2b_sales_today'] += $order_count;
			}
		}

		$data['customers_b2b_sales_today'] = (int) $customers->customers_today;
		$data['customers_b2b_sales_seven_days'] = (int) $customers->customers_seven;
		$data['customers_b2b_sales_thirtyone_days'] = (int) $customers->customers_thirtyone;

		return $data;
	}

	private static function codematrix_b2b_get_ranges() {
		$timezone = wp_timezone();
		$today = new DateTimeImmutable( 'today', $timezone );

		return array(
			'today'     => $today,
			'seven'     => $today->modify( '-7 days' ),
			'thirtyone' => $today->modify( '-31 days' ),
			'end'       => $today->modify( '+1 day' ),
		);
	}

	private static function codematrix_b2b_get_time_rows( $statuses, $plugin_status, $codematrix_b2b_uses_hpos, $default_currency, $ranges ) {
		return $codematrix_b2b_uses_hpos
			? self::codematrix_b2b_get_hpos_time_rows( $statuses, $plugin_status, $default_currency, $ranges )
			: self::codematrix_b2b_get_cpt_time_rows( $statuses, $plugin_status, $default_currency, $ranges );
	}

	private static function codematrix_b2b_get_customer_counts( $statuses, $plugin_status, $codematrix_b2b_uses_hpos, $ranges ) {
		return $codematrix_b2b_uses_hpos
			? self::codematrix_b2b_get_hpos_customer_counts( $statuses, $plugin_status, $ranges )
			: self::codematrix_b2b_get_cpt_customer_counts( $statuses, $plugin_status, $ranges );
	}

	private static function codematrix_b2b_get_hpos_time_rows( $statuses, $plugin_status, $default_currency, $ranges ) {
		global $wpdb;
		$table = $wpdb->prefix . 'wc_orders';
		$operational_table = $wpdb->prefix . 'wc_order_operational_data';
		$join = self::codematrix_b2b_get_b2b_user_join( $plugin_status, 'o.customer_id' );
		$is_b2b = 'b2b' === $plugin_status ? '1' : 'CASE WHEN b2b_users.user_id IS NULL THEN 0 ELSE 1 END';
		$placeholders = implode( ', ', array_fill( 0, count( $statuses ), '%s' ) );
		$start = self::codematrix_b2b_format_utc( $ranges['thirtyone'] );
		$end = self::codematrix_b2b_format_utc( $ranges['end'] );

		$sql = "SELECT
			DATE_FORMAT(o.date_created_gmt, '%%Y-%%m-%%d %%H') AS order_hour,
			FLOOR(MINUTE(o.date_created_gmt) / 15) AS order_quarter,
			COALESCE(NULLIF(o.currency, ''), %s) AS order_currency,
			{$is_b2b} AS is_b2b,
			SUM(COALESCE(o.total_amount, 0)) AS total_sales,
			SUM(COALESCE(o.tax_amount, 0) + COALESCE(od.shipping_tax_amount, 0)) AS total_tax,
			COUNT(*) AS order_count
		FROM {$table} o
		LEFT JOIN {$operational_table} od ON od.order_id = o.id
		{$join}
		WHERE o.type = 'shop_order'
			AND o.status IN ({$placeholders})
			AND o.date_created_gmt >= %s
			AND o.date_created_gmt < %s
		GROUP BY order_hour, order_quarter, order_currency, is_b2b";
		$args = array_merge( array( $default_currency ), $statuses, array( $start, $end ) );

		return self::codematrix_b2b_get_results( $wpdb->prepare( $sql, $args ) );
	}

	private static function codematrix_b2b_get_hpos_customer_counts( $statuses, $plugin_status, $ranges ) {
		global $wpdb;
		$table = $wpdb->prefix . 'wc_orders';
		$join = self::codematrix_b2b_get_b2b_user_join( $plugin_status, 'o.customer_id' );
		$b2b_where = 'b2b' === $plugin_status ? '' : 'AND b2b_users.user_id IS NOT NULL';
		$placeholders = implode( ', ', array_fill( 0, count( $statuses ), '%s' ) );
		$today = self::codematrix_b2b_format_utc( $ranges['today'] );
		$seven = self::codematrix_b2b_format_utc( $ranges['seven'] );
		$thirtyone = self::codematrix_b2b_format_utc( $ranges['thirtyone'] );
		$end = self::codematrix_b2b_format_utc( $ranges['end'] );

		$sql = "SELECT
			COUNT(DISTINCT CASE WHEN o.date_created_gmt >= %s THEN o.customer_id END) AS customers_today,
			COUNT(DISTINCT CASE WHEN o.date_created_gmt >= %s THEN o.customer_id END) AS customers_seven,
			COUNT(DISTINCT CASE WHEN o.date_created_gmt >= %s THEN o.customer_id END) AS customers_thirtyone
		FROM {$table} o
		{$join}
		WHERE o.type = 'shop_order'
			AND o.status IN ({$placeholders})
			AND o.date_created_gmt >= %s
			AND o.date_created_gmt < %s
			{$b2b_where}";
		$args = array_merge( array( $today, $seven, $thirtyone ), $statuses, array( $thirtyone, $end ) );
		$rows = self::codematrix_b2b_get_results( $wpdb->prepare( $sql, $args ) );

		return null === $rows || empty( $rows ) ? null : $rows[0];
	}

	private static function codematrix_b2b_get_cpt_time_rows( $statuses, $plugin_status, $default_currency, $ranges ) {
		global $wpdb;
		$join = self::codematrix_b2b_get_b2b_user_join( $plugin_status, 'orders.customer_id' );
		$is_b2b = 'b2b' === $plugin_status ? '1' : 'CASE WHEN b2b_users.user_id IS NULL THEN 0 ELSE 1 END';
		$placeholders = implode( ', ', array_fill( 0, count( $statuses ), '%s' ) );
		$start = $ranges['thirtyone']->format( 'Y-m-d H:i:s' );
		$end = $ranges['end']->format( 'Y-m-d H:i:s' );

		$sql = "SELECT
			DATE_FORMAT(orders.post_date, '%%Y-%%m-%%d %%H') AS order_hour,
			FLOOR(MINUTE(orders.post_date) / 15) AS order_quarter,
			orders.order_currency,
			{$is_b2b} AS is_b2b,
			SUM(orders.total_sales) AS total_sales,
			SUM(orders.order_tax + orders.shipping_tax) AS total_tax,
			COUNT(*) AS order_count
		FROM (
			SELECT
				p.ID,
				p.post_date,
				COALESCE(NULLIF(MAX(CASE WHEN meta.meta_key = '_order_currency' THEN meta.meta_value END), ''), %s) AS order_currency,
				COALESCE(MAX(CASE WHEN meta.meta_key = '_order_total' THEN CAST(meta.meta_value AS DECIMAL(26, 8)) END), 0) AS total_sales,
				COALESCE(MAX(CASE WHEN meta.meta_key = '_order_tax' THEN CAST(meta.meta_value AS DECIMAL(26, 8)) END), 0) AS order_tax,
				COALESCE(MAX(CASE WHEN meta.meta_key = '_order_shipping_tax' THEN CAST(meta.meta_value AS DECIMAL(26, 8)) END), 0) AS shipping_tax,
				COALESCE((
					SELECT CAST(customer.meta_value AS UNSIGNED)
					FROM {$wpdb->postmeta} customer
					WHERE customer.post_id = p.ID AND customer.meta_key = '_customer_user'
					ORDER BY customer.meta_id ASC
					LIMIT 1
				), 0) AS customer_id
			FROM {$wpdb->posts} p
			LEFT JOIN {$wpdb->postmeta} meta ON meta.post_id = p.ID
				AND meta.meta_key IN ('_order_total', '_order_tax', '_order_shipping_tax', '_order_currency')
			WHERE p.post_type = 'shop_order'
				AND p.post_status IN ({$placeholders})
				AND p.post_date >= %s
				AND p.post_date < %s
			GROUP BY p.ID, p.post_date
		) orders
		{$join}
		GROUP BY order_hour, order_quarter, order_currency, is_b2b";
		$args = array_merge( array( $default_currency ), $statuses, array( $start, $end ) );

		return self::codematrix_b2b_get_results( $wpdb->prepare( $sql, $args ) );
	}

	private static function codematrix_b2b_get_cpt_customer_counts( $statuses, $plugin_status, $ranges ) {
		global $wpdb;
		$join = self::codematrix_b2b_get_b2b_user_join( $plugin_status, 'orders.customer_id' );
		$b2b_where = 'b2b' === $plugin_status ? '' : 'AND b2b_users.user_id IS NOT NULL';
		$placeholders = implode( ', ', array_fill( 0, count( $statuses ), '%s' ) );
		$today = $ranges['today']->format( 'Y-m-d H:i:s' );
		$seven = $ranges['seven']->format( 'Y-m-d H:i:s' );
		$thirtyone = $ranges['thirtyone']->format( 'Y-m-d H:i:s' );
		$end = $ranges['end']->format( 'Y-m-d H:i:s' );

		$sql = "SELECT
			COUNT(DISTINCT CASE WHEN orders.post_date >= %s THEN orders.customer_id END) AS customers_today,
			COUNT(DISTINCT CASE WHEN orders.post_date >= %s THEN orders.customer_id END) AS customers_seven,
			COUNT(DISTINCT CASE WHEN orders.post_date >= %s THEN orders.customer_id END) AS customers_thirtyone
		FROM (
			SELECT
				p.ID,
				p.post_date,
				COALESCE((
					SELECT CAST(customer.meta_value AS UNSIGNED)
					FROM {$wpdb->postmeta} customer
					WHERE customer.post_id = p.ID AND customer.meta_key = '_customer_user'
					ORDER BY customer.meta_id ASC
					LIMIT 1
				), 0) AS customer_id
			FROM {$wpdb->posts} p
			WHERE p.post_type = 'shop_order'
				AND p.post_status IN ({$placeholders})
				AND p.post_date >= %s
				AND p.post_date < %s
		) orders
		{$join}
		WHERE 1 = 1
			{$b2b_where}";
		$args = array_merge( array( $today, $seven, $thirtyone ), $statuses, array( $thirtyone, $end ) );
		$rows = self::codematrix_b2b_get_results( $wpdb->prepare( $sql, $args ) );

		return null === $rows || empty( $rows ) ? null : $rows[0];
	}

	private static function codematrix_b2b_get_b2b_user_join( $plugin_status, $customer_expression ) {
		if ( 'b2b' === $plugin_status ) {
			return '';
		}

		global $wpdb;
		return "LEFT JOIN (
			SELECT DISTINCT user_id
			FROM {$wpdb->usermeta}
			WHERE meta_key = 'b2bking_b2buser' AND meta_value = 'yes'
		) b2b_users ON b2b_users.user_id = {$customer_expression}";
	}

	private static function codematrix_b2b_get_results( $sql ) {
		global $wpdb;
		$previous_suppression = $wpdb->suppress_errors( true );
		$wpdb->last_error = '';
		$rows = $wpdb->codematrix_b2b_get_results( $sql );
		$error = $wpdb->last_error;
		$wpdb->suppress_errors( $previous_suppression );

		return '' === $error && is_array( $rows ) ? $rows : null;
	}

	private static function codematrix_b2b_format_utc( $datetime ) {
		return $datetime->setTimezone( new DateTimeZone( 'UTC' ) )->format( 'Y-m-d H:i:s' );
	}

	private static function codematrix_b2b_convert_amount( $amount, $order_currency, $currency ) {
		if (
			$order_currency &&
			$order_currency !== $currency['default'] &&
			isset( $currency['rates'][ $order_currency ] ) &&
			(float) $currency['rates'][ $order_currency ] > 0
		) {
			return $amount / (float) $currency['rates'][ $order_currency ];
		}

		return $amount;
	}
}
