# Product-owned identifier inventory

Date: 2026-12-30  
Branch: `main`

## Purpose and boundary

This inventory is the prerequisite for renaming product-owned identifiers. It is not a rename authorization by itself. Each identifier must be traced from declaration/registration to every consumer before changing it.

Preserve actual WordPress, WooCommerce and WPML hook names and inherited framework contracts. Rename product-owned B2BKing identifiers to the CodeMatrix B2B namespace, updating every consumer. Do not add B2BKing aliases, wrappers or data compatibility. Preserve behavior, security checks, callback signatures, schemas and return semantics.

## Confirmed first-pass findings

The following items were verified directly in the current source on `main`.

### Bootstrap: `b2bking.php`

Product identity and bootstrap identifiers still carry the upstream B2BKing namespace:

- Plugin header: `Plugin Name: B2BKing Pro`, upstream Plugin URI/description/author and `Text Domain: b2bking`.
- Constants: `B2BKING_VERSION`, `B2BKING_FILE_RELEASE`, `B2BKING_DIR`, `B2BKINGMAIN_DIR`, `B2BKING_LANG`.
- Global functions: `b2bking_run()`, `b2bking()`, `b2bking_activate()`, `b2bking_load_language()`.
- Activation/deactivation registration is attached to the plugin file; deactivation clears `b2bking_grpro_periodic_cron`, `b2bking_grpro_cron_offset` and `b2bking_grpro_cron_last_full_sweep`.
- Helper-plugin integration checks the external plugin paths `b2bking-private-store-for-woocommerce/b2bking.php` and `private-store-for-woocommerce/b2bking.php`; these are external plugin identifiers and must be classified separately rather than mechanically renamed.
- Language loading currently uses text domain `b2bking`.

### Core: `includes/class-b2bking.php`

The active Core constructor contains product-owned hooks, options and metadata identifiers. Confirmed examples from the inspected source:

- Custom filters: `b2bking_flush_permalinks`, `b2bking_uploaded_file_prefix`, `b2bking_backend_capability_needed`, `b2bking_force_cancel_api_requests`, `b2bking_quote_products_rules_hide_price`, `b2bking_remove_tiered_table_quote_mode`, `b2bking_disable_price_table`, `b2bking_dynamic_rules_taxonomy_option`, `b2bking_brands_taxonomy`, `b2bking_apply_visibility_in_ajax`.
- Options: `b2bking_plugin_status_setting`, `b2bking_account_endpoints_flushed`, `b2bking_product_visibility_cache_setting`, `b2bking_all_products_visible_all_users_setting`, `b2bking_use_general_visibility`, `b2bking_have_quotes_products_rules`, `b2bking_have_quotes_products_rules_list`, `b2bking_hide_prices_quote_only_setting`, `b2bking_use_brands_taxonomy_setting`, `b2bking_enable_bulk_order_form_setting`, `b2bking_search_product_description_setting`, `b2bking_disable_visibility_setting`, `b2bking_hidden_has_priority_setting`, `b2bking_completely_category_restrict`.
- Custom admin-post action: `b2bking_become_b2b_loggedin`.
- Custom REST error code: `b2bking_rest_media_hidden`.
- Product-owned global accessor usage: `b2bking()`.

These are confirmed examples, not an exhaustive count of the Core class.

## Remaining inventory work

The following categories still require repository-wide extraction and consumer mapping before any bulk rename:

1. Custom actions, filters and `do_action`/`apply_filters` identifiers, including dynamic registrations.
2. `wp_ajax_*` and `admin_post_*` action names and JS request payload consumers.
3. CPTs, taxonomies, query vars, rewrite endpoints and permalink-flush state.
4. User, order, post and term meta keys; options; transients; custom DB tables/columns.
5. REST namespaces/routes, WP Abilities IDs and schema/property identifiers.
6. WP-CLI command roots, cron hook IDs and scheduled-event arguments.
7. Shortcode tags, email IDs/settings keys and template identifiers.
8. CSS/JS handles, localized script object names, DOM IDs/classes/data attributes and JS object keys.
9. Global functions/constants, class names, namespaces, file paths and text domain.
10. Uninstall cleanup keys and any migration required between CodeMatrix B2B releases.

## Safety rules for the audit

- Every candidate must have a declaration/registration location, all known consumers, and a classification: product-owned; WordPress/WooCommerce/WPML contract; third-party contract; persisted data; or external plugin identifier.
- Search exact identifiers across PHP, JS, templates, tests, build/package files and documentation. Inspect dynamic concatenation and AJAX payload construction; literal-only search is insufficient.
- For persisted keys, map both writes and reads plus uninstall behavior. Do not rename a key until the migration decision is explicit. No B2BKing data migration or compatibility is planned.
- For hooks, distinguish custom B2BKing hooks from real platform hooks. Never rename a WordPress/WooCommerce/WPML hook merely because it appears in a B2BKing class.
- Keep each implementation batch small and add a regression test for the complete producer/consumer path.

## Current status

- Bootstrap and the beginning of the active Core constructor inspected; the examples above are verified.
- This document is a starting register, not a completed repository-wide inventory.
- No production identifiers were changed as part of this inventory pass.
- The local Herd/browser baseline remains unverified. Automated CI results do not replace that manual check.
