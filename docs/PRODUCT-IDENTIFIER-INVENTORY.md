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


## 2. Confirmed additional identifiers and cleanup dependencies

Further source inspection on the same branch confirmed the following producer/consumer areas.

### Admin registrations: `admin/class-b2bking-admin.php`

- Product-owned admin-post actions: `b2bking_price_import`, `b2bking_release_system_product`.
- Registered custom post-type identifiers visible in the registration flow: `b2bking_group`, `b2bking_grule`, `b2bking_conversation`, `b2bking_offer`, `b2bking_rule`, `b2bking_custom_role`, `b2bking_custom_field`, `b2bking_quote_field`.
- The post-type names are consumed by WordPress-generated admin hooks such as `manage_b2bking_group_posts_columns` and `manage_b2bking_rule_posts_columns`. These are not platform contracts; they are derived from our own CPT slugs and must be updated with the CPT registration and all admin queries, links, capabilities and uninstall cleanup.
- Admin also registers the product-owned user profile metadata UI. The exact meta keys still need to be extracted from the corresponding save/read methods and templates before any key migration.

### Public account metadata: `public/class-b2bking-public.php`

Confirmed user-meta reads include `b2bking_account_type` and `b2bking_b2buser`. The former controls subaccount behavior; both are persisted identifiers and must be traced through every write/read, account switching, admin profile, registration and uninstall path.

### Per-user product prices: `includes/class-b2bking-global-helper.php`

The helper reads and writes product meta using dynamic keys:
- `b2bking_regular_price_user_{user_id-or-login}`
- `b2bking_sale_price_user_{user_id-or-login}`

These dynamic patterns must be searched as templates, not only as literal full keys. The helper currently contains legacy-login fallback handling; do not remove or alter that behavior accidentally while changing the namespace. The product decision still excludes compatibility with B2BKing, so any transition logic must be explicitly scoped to CodeMatrix B2B release-to-release migration rather than silently preserving upstream keys.

### Uninstall behavior: `uninstall.php`

The uninstall script is tightly coupled to current identifiers:
- `b2bking_keepdata_uninstall` filter and `b2bking_keepdata_setting` option.
- Legacy license option reads: `b2bking_license_email_setting`, `b2bking_license_key_setting`.
- Transient `b2bking_use_fallback_updates` and multisite option `b2bking_addon_updates`.
- Explicit CPT deletion list: `b2bking_custom_role`, `b2bking_custom_field`, `b2bking_group`, `b2bking_rule`, `b2bking_offer`, `b2bking_conversation`.
- Usermeta and postmeta are deleted by wildcard matching `%b2bking%`; options are also selected by a broad wildcard. This is a high-impact cleanup boundary and needs redesign around the final CodeMatrix-owned namespaces and exact product-owned keys. Do not blindly replace the substring: doing so could leave current product data behind or delete unrelated records.
- The custom price table is `{$wpdb->prefix}b2bking_customer_prices`; multisite tracking option is `b2bking_price_storage_active_sites`.

### Newly confirmed external/derived identifiers

- The helper plugin paths in the bootstrap refer to a separate third-party/private-store plugin. Treat them as an integration boundary, not as CodeMatrix identifiers.
- Hooks beginning with actual WordPress/WooCommerce names in the reviewed code (for example `init`, `plugins_loaded`, `woocommerce_add_to_cart_validation`, `wp_authenticate_user`, `added_post_meta`, `rest_request_before_callbacks`) remain unchanged.
- WPML/WCML hook names (for example `wcml_after_duplicate_product_post_meta`, `wcml_synchronize_product_variation_translations`, `wpml_pro_translation_completed`) remain unchanged.

## 3. Next audit batch

The next bounded batch is to extract every producer and consumer for the eight CPT slugs above, including registration callbacks, `WP_Query`/get_posts queries, post type checks, capability maps, admin links, REST exposure and uninstall cleanup. After that, trace user/order/product metadata writes and reads, including dynamic key builders. No production rename has been made in this batch.


## 4. CPT registration and in-file consumer map

The eight custom post types were traced to their active registrations in `admin/class-b2bking-admin.php`. All eight registrations expose the post types through the WordPress REST posts controller (`show_in_rest => true`, `rest_controller_class => WP_REST_Posts_Controller`) and all set `capability_type => product` with `map_meta_cap => true` where present. Their `rest_base` values currently mirror the CPT slug. These REST bases are product-owned API identifiers and must be renamed together with the CPTs; changing the CPT alone is not sufficient.

| Current CPT | Registration method / source lines | REST base | Confirmed in-file consumer groups |
|---|---:|---|---|
| `b2bking_grule` | `b2bking_register_post_type_group_rules()`, 1201–1259 | `b2bking_grule` | registration hook at 127; admin columns at 132–133; metabox registration and save/read flow at 1263–1627; screen notice at 1731–1740; dashboard link at 16317 |
| `b2bking_custom_role` | `codematrix_b2b_register_post_type_custom_role()`, 2410–2463 | `b2bking_custom_role` | registration hook at 186; admin columns at 193–195; protected-post and query/screen filters; role metabox/save/read flow from 2467 onward; sortable-screen checks at 16042–16055; uninstall list |
| `b2bking_custom_field` | registration around 2710–2774 | `b2bking_custom_field` | registration hook at 198; admin columns at 205–207; checkout/billing field queries and metadata; protected-post and query/screen filters; metabox/save/read flow; sortable-screen checks at 16042–16055; uninstall list |
| `b2bking_quote_field` | registration around 3600–3673 | `b2bking_quote_field` | registration hook at 213; admin columns at 215–216; metabox and quote-field consumers; screen checks at 1750 and 1115; sortable-screen checks at 16042–16055; dashboard link at 16327 |
| `b2bking_group` | registration around 3980–4036 | `b2bking_group` | registration hook at 113; admin columns at 121–123; numerous group queries and type checks; group-rule selectors; bulk group operations; profile/checkout and product-rule consumers; uninstall list |
| `b2bking_rule` | registration around 4700–4753 | `b2bking_rule` | registration hook at 171; admin columns at 181–183; rule metabox/save/read and product-pricing queries; screen filters; dashboard link at 16318; uninstall list |
| `b2bking_offer` | registration around 7150–7205 | `b2bking_offer` | registration hook at 153; admin columns at 160–162; offer metabox, editor, PDF/product selectors and account links; screen-specific asset loading; dashboard links at 16320 and 16325 |
| `b2bking_conversation` | registration around 8080–8140 | `b2bking_conversation` | registration hook at 138; admin columns at 145–147; search WHERE filter at 149; conversation metabox and message/status queries; dashboard list/link; uninstall list |

Additional confirmed coupling:

- WordPress-generated list-table hooks are derived from the CPT slugs, for example `manage_b2bking_group_posts_columns` and `manage_b2bking_conversation_posts_custom_column`. They must be updated in lockstep with each CPT registration.
- The admin file contains explicit protected-post-type arrays, post-type comparisons, `get_posts()` / query arguments, `get_post_type()` checks, admin-screen allowlists, sortable-screen allowlists, and generated admin URLs for these types. These are not all represented by the registration callbacks and need a repository-wide exact/dynamic consumer scan before a rename.
- The `rest_base` is explicitly set to the old slug on every CPT registration inspected. REST exposure is therefore confirmed, not merely inferred from WordPress defaults.
- `b2bking_group` and `b2bking_rule` are especially high-coupling types: they participate in group assignment, dynamic rule evaluation, product visibility/pricing, and admin bulk operations. They should not be renamed as an isolated one-file change.
- This pass confirms registrations and consumers visible in the active Admin class. It does not yet certify that every cross-file consumer, JS request, external integration, export/import path, or persisted post row has been mapped. No CPT rename is authorized by this audit entry.


## 5. Cross-file CPT consumers confirmed

A second source pass checked the active Core, Global Helper, Public, Dynamic Rules, Group Rules, Registration Files and Settings classes, plus the principal Admin/Public JavaScript files. The CPT identifiers are not confined to the Admin registration class:

- `includes/class-b2bking.php`: uses all eight CPT identifiers in core business logic, including queries, metadata-backed rule/group operations, conversation/offer handling and custom-field flows (source references span approximately lines 946–3931).
- `includes/class-b2bking-global-helper.php`: consumes group, group-rule, offer, dynamic-rule and custom-field identifiers in shared pricing, account and helper logic (references span approximately lines 133–3916).
- `public/class-b2bking-public.php`: consumes all eight identifiers in frontend account, offer, conversation, registration/custom-field and rule/group flows (references span approximately lines 1044–6718).
- `modules/dynamic-rules/class-dynamic-rules-pro.php`: consumes `b2bking_rule` and `b2bking_group` in rule loading/evaluation and related admin/editor logic (references span approximately lines 248–1928).
- `modules/group-rules/class-group-rules-pro.php`: consumes `b2bking_group`, `b2bking_grule` and `b2bking_rule` throughout group-rule processing and editor/log flows (references span approximately lines 62–2804).
- `modules/registration-files/class-b2bking-registration-files.php`: consumes conversation/custom-field identifiers in registration-file and customer-document handling (references span approximately lines 349–1269).
- `admin/class-b2bking-settings.php`: references group, conversation, offer and quote-field identifiers in settings and admin configuration (references span approximately lines 89–2709).
- `admin/assets/js/admin.js` and `public/assets/js/public.js`: contain additional CPT-related selectors/identifiers. Their DOM-facing references must be included in the same rename pass where they are tied to product-owned CPT screens or workflows.

This confirms a multi-layer dependency graph across PHP and JavaScript. The current scan is a bounded active-source pass, not proof that every literal, dynamically assembled identifier, test fixture, translation, external consumer or persisted post row has been captured. GitHub code search did not return indexed matches for these exact strings, so the findings above were established by direct file inspection; do not treat the absence of search results as evidence that other consumers do not exist.

## 6. Rename gate remains unchanged

No CPT or persisted-data rename was performed. Before implementation, complete the exact/dynamic scan across the remaining active files and tests, decide the CodeMatrix CPT/REST slug set, and define the release-to-release data handling for existing posts. The manual Herd/browser baseline is still pending; automated checks do not replace it.


## CPT registration method names — all eight

The eight CPT registration methods in `admin/class-b2bking-admin.php` now use the `codematrix_b2b_register_post_type_*` namespace: `customer_groups`, `group_rules`, `dynamic_rules`, `custom_role`, `custom_field`, `quote_field`, `offer`, and `conversation`. Each method has one declaration and one matching `init` callback. The four methods also used by Public/Activator/MCP retain synchronized consumers. The remaining two methods (`group_rules`, `quote_field`) are registered only in Admin. This is a method-callback rename only; CPT slugs, REST bases, stored posts and data keys are unchanged.

## Endpoint rewrite cache marker rename

The internal option `b2bking_account_endpoints_flushed` is renamed to `codematrix_b2b_account_endpoints_flushed`. Core reads/writes the new key, and Global Helper deletes it when caches are cleared. This option only records whether the current account endpoint set has had rewrite rules flushed. Existing installations will perform one rewrite-rule rebuild when the new key is first absent; no user-configured value is lost.
