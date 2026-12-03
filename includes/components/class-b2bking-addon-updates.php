<?php

if ( ! defined( 'WPINC' ) ) {
	die;
}

/**
 * Updates for the B2BKing add-ons through the B2BKing license.
 *
 * Every hook returns WordPress's own value unchanged if anything unexpected happens, so a problem
 * here can only mean "no add-on update shown", never a broken page or update.
 */
class B2bking_Addon_Updates {

	const OPTION = 'b2bking_addon_updates';

	// Marks the update entries added here, so they can be found again.
	const ID_PREFIX = 'kingsplugins.com/b2bking-addon/';

	// Add-on key => main plugin file (folder names differ between sites).
	private static $addons = array(
		'AD_CC'    => 'b2bkingcredit.php',
		'AD_WCFM'  => 'b2bkingwcfm.php',
		'AD_DOKAN' => 'b2bkingdokan.php',
		'AD_WL'    => 'b2bking-label.php',
	);

	public static function init() {
		add_filter( 'puc_request_info_query_args-b2bking', array( __CLASS__, 'request_addons' ) );
		add_filter( 'puc_request_metadata_http_result-b2bking', array( __CLASS__, 'save_addons' ) );
		add_filter( 'site_transient_update_plugins', array( __CLASS__, 'add_updates' ) );
		add_filter( 'pre_set_site_transient_update_plugins', array( __CLASS__, 'remove_updates' ) );
		add_filter( 'plugins_api', array( __CLASS__, 'plugin_information' ), 20, 3 );
		add_filter( 'upgrader_source_selection', array( __CLASS__, 'keep_folder_name' ), 10, 4 );
	}

	public static function request_addons( $query_args ) {
		if ( is_array( $query_args ) ) {
			$query_args['addons'] = '1';
		}
		return $query_args;
	}

	// Saves the add-on versions and leaves the B2BKing update data as the update checker expects it.
	public static function save_addons( $result ) {
		try {
			if ( is_wp_error( $result ) || ! is_array( $result ) || 200 !== (int) wp_remote_retrieve_response_code( $result ) ) {
				return $result; // keep the last known versions
			}

			$answer = json_decode( (string) wp_remote_retrieve_body( $result ) );
			if ( ! is_object( $answer ) ) {
				delete_site_option( self::OPTION );
				return $result;
			}

			$addons = array();
			if ( isset( $answer->addons ) && is_object( $answer->addons ) ) {
				foreach ( get_object_vars( $answer->addons ) as $key => $addon ) {
					if ( ! isset( self::$addons[ $key ] ) || ! is_object( $addon ) || ! isset( $addon->version, $addon->download_url ) || ! is_string( $addon->version ) || ! is_string( $addon->download_url ) ) {
						continue;
					}
					if ( ! preg_match( '/^\d+(\.\d+){1,3}$/', $addon->version ) || 0 !== strpos( $addon->download_url, 'https://' ) ) {
						continue;
					}
					$addons[ $key ] = array(
						'version'      => $addon->version,
						'download_url' => esc_url_raw( $addon->download_url ),
						'name'         => ( isset( $addon->name ) && is_string( $addon->name ) ) ? sanitize_text_field( $addon->name ) : '',
					);
				}
			}

			if ( empty( $addons ) ) {
				delete_site_option( self::OPTION );
			} else {
				update_site_option( self::OPTION, $addons );
			}

			if ( property_exists( $answer, 'addons' ) ) {
				unset( $answer->addons );
				$body = wp_json_encode( $answer );
				if ( is_string( $body ) && '' !== $body ) {
					$result['body'] = $body;
				}
			}
		} catch ( \Throwable $e ) {
			self::log( $e );
		}
		return $result;
	}

	public static function add_updates( $transient ) {
		try {
			$transient = self::remove_updates( $transient );

			if ( ! is_object( $transient ) ) {
				return $transient;
			}
			// WordPress lists every installed plugin's version here. Older versions (e.g. 5.4) leave it out
			// after a fresh check, so read the installed plugins then.
			$checked = ( ! empty( $transient->checked ) && is_array( $transient->checked ) ) ? $transient->checked : self::plugin_versions();
			if ( empty( $checked ) ) {
				return $transient;
			}
			foreach ( array( 'response', 'no_update' ) as $list ) {
				if ( ! isset( $transient->$list ) ) {
					$transient->$list = array();
				} elseif ( ! is_array( $transient->$list ) ) {
					return $transient;
				}
			}

			$addons = self::saved_addons();
			if ( empty( $addons ) ) {
				return $transient;
			}

			foreach ( self::installed_addons( $checked ) as $file => $installed ) {
				if ( empty( $addons[ $installed['key'] ] ) ) {
					continue;
				}
				$addon = $addons[ $installed['key'] ];
				$item  = (object) array(
					'id'            => self::ID_PREFIX . $installed['key'],
					'slug'          => dirname( $file ),
					'plugin'        => $file,
					'new_version'   => $addon['version'],
					'url'           => 'https://kingsplugins.com/my-account/downloads-licenses/',
					'package'       => $addon['download_url'],
					'icons'         => array(),
					'banners'       => array(),
					'banners_rtl'   => array(),
					'tested'        => '',
					'requires_php'  => '',
					'compatibility' => new stdClass(),
				);

				if ( version_compare( $addon['version'], $installed['version'], '>' ) ) {
					$transient->response[ $file ] = $item;
				} else {
					// Listed as up to date, so WordPress shows the "Enable auto-updates" link.
					$item->new_version = $installed['version'];
					$item->package     = '';
					$transient->no_update[ $file ] = $item;
				}
			}
		} catch ( \Throwable $e ) {
			self::log( $e );
		}
		return $transient;
	}

	// Never saved with WordPress's update list: they are added again each time the list is read.
	public static function remove_updates( $transient ) {
		try {
			if ( ! is_object( $transient ) ) {
				return $transient;
			}
			foreach ( array( 'response', 'no_update' ) as $list ) {
				if ( empty( $transient->$list ) || ! is_array( $transient->$list ) ) {
					continue;
				}
				foreach ( $transient->$list as $file => $item ) {
					if ( is_object( $item ) && isset( $item->id ) && is_string( $item->id ) && 0 === strpos( $item->id, self::ID_PREFIX ) ) {
						unset( $transient->{$list}[ $file ] );
					}
				}
			}
		} catch ( \Throwable $e ) {
			self::log( $e );
		}
		return $transient;
	}

	// The "View version details" window on the Plugins page.
	public static function plugin_information( $result, $action, $args ) {
		try {
			if ( 'plugin_information' !== $action || ! is_object( $args ) || empty( $args->slug ) || ! is_string( $args->slug ) ) {
				return $result;
			}
			$transient = get_site_transient( 'update_plugins' );
			if ( ! is_object( $transient ) ) {
				return $result;
			}
			foreach ( array( 'response', 'no_update' ) as $list ) {
				if ( empty( $transient->$list ) || ! is_array( $transient->$list ) ) {
					continue;
				}
				foreach ( $transient->$list as $file => $item ) {
					if ( ! is_object( $item ) || ! isset( $item->id, $item->slug ) || $item->slug !== $args->slug || 0 !== strpos( (string) $item->id, self::ID_PREFIX ) ) {
						continue;
					}
					$name = '';
					if ( function_exists( 'get_plugins' ) ) {
						$plugins = get_plugins();
						$name    = isset( $plugins[ $file ]['Name'] ) ? $plugins[ $file ]['Name'] : '';
					}
					return (object) array(
						'name'          => '' !== $name ? $name : $args->slug,
						'slug'          => $args->slug,
						'version'       => $item->new_version,
						'author'        => 'WebWizards',
						'homepage'      => $item->url,
						'download_link' => $item->package,
						'sections'      => array(
							'description' => esc_html__( 'This add-on is updated through your B2BKing license. Downloads and add-on files are also available in your KingsPlugins.com account.', 'b2bking' ),
						),
						'external'      => true,
					);
				}
			}
		} catch ( \Throwable $e ) {
			self::log( $e );
		}
		return $result;
	}

	// Keeps the add-on in its installed folder, so WordPress replaces it instead of adding a second copy.
	public static function keep_folder_name( $source, $remote_source, $upgrader, $hook_extra = array() ) {
		if ( ! is_array( $hook_extra ) || empty( $hook_extra['plugin'] ) || ! is_string( $hook_extra['plugin'] ) || ! is_string( $source ) || ! is_string( $remote_source ) ) {
			return $source;
		}
		$file = $hook_extra['plugin'];
		$main = basename( $file );
		if ( ! in_array( $main, self::$addons, true ) || '.' === dirname( $file ) ) {
			return $source; // not one of the add-ons
		}

		// Errors stop this update before WordPress removes anything; the installed version stays.
		try {
			global $wp_filesystem;
			if ( ! is_object( $wp_filesystem ) || ! $wp_filesystem->exists( trailingslashit( $source ) . $main ) ) {
				return new WP_Error( 'b2bking_addon_package', esc_html__( 'The update package does not contain this add-on.', 'b2bking' ) );
			}
			$target = trailingslashit( $remote_source ) . dirname( $file ) . '/';
			if ( untrailingslashit( $source ) === untrailingslashit( $target ) || untrailingslashit( $source ) === untrailingslashit( $remote_source ) ) {
				return $source; // already right, or a ZIP without a folder (WordPress handles that)
			}
			if ( $wp_filesystem->move( $source, $target, true ) ) {
				return $target;
			}
		} catch ( \Throwable $e ) {
			self::log( $e );
		}
		return new WP_Error( 'b2bking_addon_folder', esc_html__( 'The add-on update folder could not be renamed to match the installed add-on.', 'b2bking' ) );
	}

	// Saved add-on versions, checked again in case the stored value was changed elsewhere.
	private static function saved_addons() {
		$saved  = get_site_option( self::OPTION, array() );
		$addons = array();
		if ( is_array( $saved ) ) {
			foreach ( $saved as $key => $addon ) {
				if ( isset( self::$addons[ $key ] ) && is_array( $addon ) && isset( $addon['version'], $addon['download_url'] ) && is_string( $addon['version'] ) && is_string( $addon['download_url'] ) ) {
					$addons[ $key ] = $addon;
				}
			}
		}
		return $addons;
	}

	// Installed add-ons (active or not) from WordPress's list of checked plugins: plugin file => key, version.
	private static function installed_addons( array $checked ) {
		$keys      = array_flip( self::$addons );
		$installed = array();
		foreach ( $checked as $file => $version ) {
			$file = (string) $file;
			if ( false !== strpos( $file, '/' ) && isset( $keys[ basename( $file ) ] ) ) {
				$installed[ $file ] = array(
					'key'     => $keys[ basename( $file ) ],
					'version' => (string) $version,
				);
			}
		}
		return $installed;
	}

	// Installed plugin versions (plugin file => version), read once per request; only used when WordPress's list is missing.
	private static function plugin_versions() {
		static $versions = null;
		if ( null === $versions ) {
			$versions = array();
			if ( ! function_exists( 'get_plugins' ) ) {
				require_once ABSPATH . 'wp-admin/includes/plugin.php';
			}
			foreach ( get_plugins() as $file => $headers ) {
				$versions[ $file ] = isset( $headers['Version'] ) ? (string) $headers['Version'] : '';
			}
		}
		return $versions;
	}

	// Once per request, and only with WP_DEBUG on.
	private static function log( $e ) {
		static $logged = false;
		if ( ! $logged && defined( 'WP_DEBUG' ) && WP_DEBUG ) {
			$logged = true;
			error_log( 'B2BKing add-on updates: ' . $e->getMessage() ); // phpcs:ignore WordPress.PHP.DevelopmentFunctions
		}
	}
}
