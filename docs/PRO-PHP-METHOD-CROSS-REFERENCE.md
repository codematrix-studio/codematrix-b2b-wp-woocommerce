# PRO 5.7.00 — PHP class/method cross-reference

**Branch:** `main`  
**Source commit checked:** `bdbce814d8f1ff4b5e4c0c0af9621c2d66a837ce`  
**Reference:** `reference-codematrixb2b:docs/PHP-METHOD-CROSS-REFERENCE.md`  
**Purpose:** map the previous Core CodeMatrix method work onto the actual PRO 5.7.00 classes before the new CodeMatrix B2B naming pass. This is a static source inventory, not a runtime test.

## Current naming decision

CodeMatrix B2B is an independent product. B2BKing compatibility is not a requirement. Historical old names below are recorded only to trace where Core work maps into PRO. Do not add legacy wrappers or aliases during the rename. Keep only WordPress/WooCommerce and third-party API contracts required by those platforms. Product-owned metadata, options, transients, hooks and internal identifiers are in scope for CodeMatrix naming; any migration is only between our own CodeMatrix B2B versions if needed.

## 0. Naming boundary for every class reviewed below

The independent-product decision supersedes any older wording in this audit that suggested preserving product-owned B2BKing identifiers. All product-owned classes, methods, functions, callback names, hooks/filters/actions, AJAX action suffixes, CPT/meta/option/transient keys, admin/menu/page slugs, REST namespaces/routes, Ability IDs, CLI command roots, cron hook IDs, shortcode tags, email IDs, CSS/JS handles and file names are migration targets for the CodeMatrix B2B namespace. A public method is a rename candidate only when its existing name carries the legacy product prefix `b2bking_`. Replace that prefix with `codematrix_b2b_`. Do not add `codematrix_b2b_` to methods that were originally generic (for example `init`, `enqueue`, `register_routes`, `ajax_*` or `render_*`) merely for uniformity. Rename an originally generic method only for a separately documented technical reason. Preserve PHP magic methods and required WordPress/WooCommerce interface overrides.

Keep only actual platform and third-party contracts: WordPress/WooCommerce/WPML hook names, required inherited method names/signatures, framework callback argument behavior, HTTP methods and data semantics. A platform hook name stays the same while the product-owned callback method registered on it is renamed. Custom B2BKing hook/action names do not stay as aliases. Stored CodeMatrix data may be migrated between CodeMatrix versions if necessary; B2BKing compatibility and B2BKing data migration are not goals.

## 1. PRO class inventory

The 37 PRO classes are inventoried below. Method counts are class-level PHP declaration counts; the count includes constructors and platform overrides.

| Class | File | Methods |
|---|---|---:|
| `B2bking` | `includes/class-b2bking.php` | 251 |
| `B2bking_Globalhelper` | `includes/class-b2bking-global-helper.php` | 109 |
| `B2bking_Admin` | `admin/class-b2bking-admin.php` | 171 |
| `B2bking_Settings` | `admin/class-b2bking-settings.php` | 162 |
| `B2bking_Public` | `public/class-b2bking-public.php` | 219 |
| `B2bking_Dynamic_Rules` | `public/class-b2bking-dynamic-rules.php` | 36 |
| `B2bking_Activator` | `includes/class-b2bking-activator.php` | 2 |
| `B2bking_Dashboard_Stats` | `admin/class-b2bking-dashboard-stats.php` | 19 |
| `B2BKing_Approval_Gateway_Blocks` | `includes/blocks/class-b2bking-company-approval-gateway-blocks.php` | 4 |
| `B2BKing_Credit_Gateway_Blocks` | `includes/blocks/class-b2bking-credit-gateway-blocks.php` | 4 |
| `B2BKing_Invoice_Gateway_Blocks` | `includes/blocks/class-b2bking-invoice-gateway-blocks.php` | 5 |
| `B2BKing_Purchase_Order_Gateway_Blocks` | `includes/blocks/class-b2bking-purchase-order-gateway-blocks.php` | 5 |
| `B2BKing_Approval_Gateway` | `includes/class-b2bking-company-approval-gateway.php` | 4 |
| `B2BKing_Invoice_Gateway` | `includes/class-b2bking-invoice-gateway.php` | 3 |
| `B2BKing_Purchase_Order_Gateway` | `includes/class-b2bking-purchase-order-gateway.php` | 8 |
| `B2bking_Dynamic_Rule_Conditions` | `includes/components/class-b2bking-dynamic-rule-conditions.php` | 14 |
| `B2bking_Email_Controls` | `includes/components/class-b2bking-email-controls.php` | 18 |
| `B2bking_Mcp` | `includes/components/class-b2bking-mcp.php` | 126 |
| `B2bking_Shopify_Rest` | `includes/components/class-b2bking-shopify-rest.php` | 9 |
| `B2bking_New_Customer_Email` | `includes/emails/class-b2bking-new-customer-email.php` | 5 |
| `B2bking_New_Customer_Requires_Approval_Email` | `includes/emails/class-b2bking-new-customer-requires-approval-email.php` | 5 |
| `B2bking_New_Message_Email` | `includes/emails/class-b2bking-new-message-email.php` | 6 |
| `B2bking_New_Offer_Email` | `includes/emails/class-b2bking-new-offer-email.php` | 6 |
| `B2bking_Quote_Received_Email` | `includes/emails/class-b2bking-quote-received-email.php` | 5 |
| `B2bking_Your_Account_Approved_Email` | `includes/emails/class-b2bking-your-account-approved-email.php` | 9 |
| `B2bking_Your_Account_Rejected_Email` | `includes/emails/class-b2bking-your-account-rejected-email.php` | 9 |
| `B2BKing_Customer_Pricing_Module` | `modules/customer-pricing/class-customer-pricing.php` | 24 |
| `B2BKing_Dynamic_Rules_Pro` | `modules/dynamic-rules/class-dynamic-rules-pro.php` | 27 |
| `B2BKing_Early_Access_Module` | `modules/early-access/access.php` | 13 |
| `B2BKing_Group_Rules_Log` | `modules/group-rules/class-group-rules-pro-log.php` | 10 |
| `B2BKing_Group_Rules_Pro` | `modules/group-rules/class-group-rules-pro.php` | 80 |
| `B2bking_Price_Storage_Admin` | `modules/price-storage/class-b2bking-price-storage-admin.php` | 16 |
| `B2bking_Price_Storage_CLI` | `modules/price-storage/class-b2bking-price-storage-cli.php` | 11 |
| `B2bking_Price_Storage_Job` | `modules/price-storage/class-b2bking-price-storage-job.php` | 45 |
| `B2bking_Price_Storage_MyISAM` | `modules/price-storage/class-b2bking-price-storage-myisam.php` | 3 |
| `B2bking_Price_Storage` | `modules/price-storage/class-b2bking-price-storage.php` | 45 |
| `B2bking_Registration_Files` | `modules/registration-files/class-b2bking-registration-files.php` | 99 |

**Inventory total (recounted on current `main`, 2026-12-30):** 37 classes; 1,587 class-level PHP method declarations.

The active bootstrap paths were checked. Root `b2bking.php` loads `includes/class-b2bking.php` and `modules/registration-files/class-b2bking-registration-files.php`; the main class loads `admin/class-b2bking-admin.php` and `public/class-b2bking-dynamic-rules.php`. The similarly named Core copies `admin/class-b2king-admin.php`, `includes/class-b2king.php`, and `modules/registration-files/class-b2king-registration-files.php` are not referenced by the active bootstrap and are not counted as PRO classes. `public/class-b2king-dynamic-rules.php` (single-b filename) is a 224-byte include shim and is also not loaded by the active bootstrap. Do not delete these files until repository-wide reference checks are complete; no external B2BKing compatibility is intended. The checkout-fields registration file defines a function, not a class.

## 2. Historical Core method mapping against PRO

The reference document yields **174 class-scoped legacy method mapping entries** (147 original mappings plus 27 later mappings). The check is class-scoped: each old method is tested against the corresponding PRO class file, not merely searched across the repository.

| Result | Entries |
|---|---:|
| Old declaration exists in the corresponding PRO class | 164 |
| Declaration moved to another PRO class | 2 |
| Not found in mapped PRO class | 8 |
| **Total** | **174** |

### Complete mapping register

| Reference class/section | PRO file | Historical method | Prior CodeMatrix target | PRO check |
|---|---|---|---|---|
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_register_post_type_custom_role` | `codematrix_b2b_register_post_type_custom_role` | renamed in pass 1 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_custom_role_metaboxes` | `codematrix_b2b_custom_role_metaboxes` | renamed in pass 4 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_custom_role_settings_metabox_content` | `codematrix_b2b_custom_role_settings_metabox_content` | renamed in pass 4 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_save_custom_role_metaboxes` | `codematrix_b2b_save_custom_role_metaboxes` | renamed in pass 4 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_add_columns_custom_role_menu` | `codematrix_b2b_add_columns_custom_role_menu` | renamed in pass 4 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_columns_custom_role_data` | `codematrix_b2b_columns_custom_role_data` | renamed in pass 4 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_register_post_type_customer_groups` | `codematrix_b2b_register_post_type_customer_groups` | renamed in pass 1 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_groups_metaboxes` | `codematrix_b2b_groups_metaboxes` | renamed in pass 5 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_group_payment_shipping_metabox_content` | `codematrix_b2b_group_payment_shipping_metabox_content` | renamed in pass 5 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_group_users_metabox_content` | `codematrix_b2b_group_users_metabox_content` | renamed in pass 5 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_group_rules_metabox_content` | `codematrix_b2b_group_rules_metabox_content` | renamed in pass 5 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_save_groups_metaboxes` | `codematrix_b2b_save_groups_metaboxes` | renamed in pass 5 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_register_post_type_dynamic_rules` | `codematrix_b2b_register_post_type_dynamic_rules` | renamed in pass 1 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_rules_metaboxes` | `codematrix_b2b_rules_metaboxes` | renamed in pass 6 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_rule_details_metabox_content` | `codematrix_b2b_rule_details_metabox_content` | renamed in pass 6 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `codematrix_b2b_calculate_rule_numbers_database` | `calculate_rule_numbers_database` | same class: declared |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_save_rules_metaboxes` | `codematrix_b2b_save_rules_metaboxes` | renamed in pass 6 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_offer_details_metabox_content` | `codematrix_b2b_offer_details_metabox_content` | renamed in pass 7 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_offer_customtext_metabox_content` | `codematrix_b2b_offer_customtext_metabox_content` | renamed in pass 7 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_offer_access_metabox_content` | `codematrix_b2b_offer_access_metabox_content` | renamed in pass 7 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_add_columns_group_menu` | `codematrix_b2b_add_columns_group_menu` | renamed in pass 7 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_columns_group_data` | `codematrix_b2b_columns_group_data` | renamed in pass 7 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_add_columns_rule_menu` | `codematrix_b2b_add_columns_rule_menu` | renamed in pass 6 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_columns_rule_data` | `codematrix_b2b_columns_rule_data` | renamed in pass 6 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_show_user_meta_profile` | `codematrix_b2b_show_user_meta_profile` | renamed in pass 8 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_save_user_meta_customer_group` | `codematrix_b2b_save_user_meta_customer_group` | renamed in pass 8 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_add_columns_user_table` | `codematrix_b2b_add_columns_user_table` | renamed in pass 8 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_retrieve_group_column_contents_users_table` | `codematrix_b2b_retrieve_group_column_contents_users_table` | renamed in pass 8 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_enable_visibility_settings_add_category` | `codematrix_b2b_enable_visibility_settings_add_category` | renamed in pass 8 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_enable_visibility_settings_edit_category` | `codematrix_b2b_enable_visibility_settings_edit_category` | renamed in pass 9 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_save_category_visibility_meta_settings` | `codematrix_b2b_save_category_visibility_meta_settings` | renamed in pass 9 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_product_visibility_metabox` | `codematrix_b2b_product_visibility_metabox` | renamed in pass 9 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_product_dynamic_rules_metabox_content` | `codematrix_b2b_product_dynamic_rules_metabox_content` | renamed in pass 9 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_product_visibility_metabox_content` | `codematrix_b2b_product_visibility_metabox_content` | renamed in pass 9 |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_product_visibility_meta_update` | `product_visibility_meta_update` | same class: declared |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_individual_product_pricing_data_save` | `individual_product_pricing_data_save` | same class: declared |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_additional_panel_in_product_page` | `additional_panel_in_product_page` | same class: declared |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_additional_panel_in_product_page_content` | `additional_panel_in_product_page_content` | same class: declared |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_additional_panel_product_save` | `additional_panel_product_save` | same class: declared |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_settings_page` | `codematrix_b2b_register_admin_menu` | same class: declared |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_action_links` | `codematrix_b2b_filter_plugin_action_links` | same class: declared |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_settings_init` | `codematrix_b2b_initialize_plugin_settings` | same class: declared |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_settings_page_content` | `codematrix_b2b_render_settings_page` | same class: declared |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_maybe_redirect_to_welcome_page` | `codematrix_b2b_maybe_redirect_to_welcome_page` | same class: declared |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_welcome_page_content` | `codematrix_b2b_render_welcome_page` | same class: declared |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_tools_page_content` | `codematrix_b2b_render_tools_page` | same class: declared |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_display_modules_cards` | `display_modules_cards` | not found in mapped class |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_profeatures_page_content` | `profeatures_page_content` | not found in mapped class |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_reports_page_content` | `codematrix_b2b_render_reports_page` | same class: declared |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_groups_page_content` | `codematrix_b2b_render_groups_page` | same class: declared |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_b2c_users_page_content` | `codematrix_b2b_render_b2c_users_page` | same class: declared |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_logged_out_users_page_content` | `codematrix_b2b_render_logged_out_users_page` | same class: declared |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_show_header_bar_b2bking_posts` | `show_plugin_post_type_header_bar` | same class: declared |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_orderform_page_content` | `orderform_page_content` | not found in mapped class |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_tieredpricing_page_content` | `tieredpricing_page_content` | not found in mapped class |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_businessregistration_page_content` | `businessregistration_page_content` | not found in mapped class |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_customers_page_content` | `codematrix_b2b_render_customers_page` | same class: declared |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_render_crm_panel` | `render_crm_panel` | same class: declared |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_dashboard_page_content` | `dashboard_page_content` | same class: declared |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_get_dashboard_data` | `get_dashboard_data` | same class: declared |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_admin_order_meta_billing` | `append_custom_fields_to_billing_address` | same class: declared |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_plugin_dependencies` | `plugin_dependencies` | same class: declared |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_quotefields_howto` | `quotefields_howto` | same class: declared |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_groups_howto` | `groups_howto` | same class: declared |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_conversations_howto` | `conversations_howto` | same class: declared |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_offers_howto` | `offers_howto` | same class: declared |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_rules_howto` | `rules_howto` | same class: declared |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_roles_howto` | `roles_howto` | same class: declared |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_fields_howto` | `fields_howto` | same class: declared |
| CodeMatrixB2B_Admin | `admin/class-b2bking-admin.php` | `b2bking_customers_howto` | `customers_howto` | same class: declared |
| CodeMatrixB2B_Settings | `admin/class-b2bking-settings.php` | `b2bking_registration_roles_dropdown_setting_description` | `codematrix_b2b_registration_roles_dropdown_setting_description` | renamed in pass 11 |
| CodeMatrixB2B_Settings | `admin/class-b2bking-settings.php` | `b2bking_approval_required_all_users_setting_description` | `codematrix_b2b_approval_required_all_users_setting_description` | renamed in pass 11 |
| CodeMatrixB2B_Settings | `admin/class-b2bking-settings.php` | `b2bking_registration_at_checkout_setting_description` | `codematrix_b2b_registration_at_checkout_setting_description` | renamed in pass 11 |
| CodeMatrixB2B_Settings | `admin/class-b2bking-settings.php` | `b2bking_isactivetab` | `codematrix_b2b_is_active_tab` | renamed in pass 11 |
| CodeMatrixB2B_Settings | `admin/class-b2bking-settings.php` | `b2bking_current_tab_setting_content` | `codematrix_b2b_render_current_tab_setting_content` | renamed in pass 11 |
| CodeMatrixB2B_Settings | `admin/class-b2bking-settings.php` | `b2bking_registration_roles_dropdown_setting_content` | `codematrix_b2b_render_registration_roles_dropdown_setting_content` | same class: declared |
| CodeMatrixB2B_Settings | `admin/class-b2bking-settings.php` | `b2bking_approval_required_all_users_setting_content` | `codematrix_b2b_render_approval_required_all_users_setting_content` | same class: declared |
| CodeMatrixB2B_Settings | `admin/class-b2bking-settings.php` | `b2bking_registration_at_checkout_setting_content` | `codematrix_b2b_render_registration_at_checkout_setting_content` | same class: declared |
| CodeMatrixB2B_GlobalHelper | `includes/class-b2bking-global-helper.php` | `b2bking_wc_get_price_to_display` | `codematrix_b2b_wc_get_price_to_display` | renamed in pass 3 |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_save_posts_per_page` | `save_posts_per_page` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bkingsavefieldlabel` | `save_field_label_ajax` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bkingsavefieldplaceholder` | `save_field_placeholder_ajax` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_clear_rules_caches` | `codematrix_b2b_clear_rules_caches` | renamed in pass 3 |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_update_sort_menu_order` | `update_sort_menu_order` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_reports_get_data` | `get_reports_data` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_refresh_dashboard_data` | `refresh_dashboard_data` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_get_page_content` | `get_page_content` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_disable_ajax_loading` | `disable_ajax_loading` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_get_edit_post_type_page` | `get_edit_post_type_page` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_user_is_in_list` | `user_is_in_list` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_add_email_classes` | `add_email_classes` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_add_email_actions` | `add_email_actions` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_is_login_page` | `is_login_page` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_admin_customers_ajax` | `handle_admin_customers_ajax` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_crm_panel_ajax` | `handle_crm_panel_ajax` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_crm_download_file_ajax` | `download_crm_file_ajax` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_crm_upload_file_ajax` | `upload_crm_file_ajax` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_crm_remove_file_ajax` | `remove_crm_file_ajax` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_crm_save_notes_ajax` | `save_crm_notes_ajax` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bkingapproveuser` | `approve_user_ajax` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bkingrejectuser` | `reject_user_ajax` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bkingupdateuserdata` | `update_user_data_ajax` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_dismiss_activate_woocommerce_admin_notice` | `dismiss_activate_woocommerce_admin_notice` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_b2c_special_group_save_settings` | `save_b2c_special_group_settings` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_logged_out_special_group_save_settings` | `save_logged_out_special_group_settings` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_individual_pricing_fixed_price` | `individual_pricing_fixed_price` | moved: public/class-b2bking-public.php |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_dismiss_groups_howto_admin_notice` | `dismiss_groups_howto_admin_notice` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_dismiss_groupsrules_howto_admin_notice` | `dismiss_groupsrules_howto_admin_notice` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_dismiss_quotefields_howto_admin_notice` | `dismiss_quotefields_howto_admin_notice` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_dismiss_customers_howto_admin_notice` | `dismiss_customers_howto_admin_notice` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_dismiss_conversations_howto_admin_notice` | `dismiss_conversations_howto_admin_notice` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_dismiss_rules_howto_admin_notice` | `dismiss_rules_howto_admin_notice` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_dismiss_roles_howto_admin_notice` | `dismiss_roles_howto_admin_notice` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_dismiss_fields_howto_admin_notice` | `dismiss_fields_howto_admin_notice` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_dismiss_offers_howto_admin_notice` | `dismiss_offers_howto_admin_notice` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bkingchangefield` | `change_field_ajax` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bkingchangefieldrequired` | `change_field_required_ajax` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_dismiss_review_admin_notice` | `dismiss_review_admin_notice` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_dismiss_review_admin_notice_temporary` | `dismiss_review_admin_notice_temporary` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_individual_pricing_discount_sale_price` | `individual_pricing_discount_sale_price` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_individual_pricing_discount_display_dynamic_price` | `individual_pricing_discount_display_dynamic_price` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_individual_pricing_discount_display_dynamic_price_in_cart` | `individual_pricing_discount_display_dynamic_price_in_cart` | same class: declared |
| CodeMatrixB2B_Core | `includes/class-b2bking.php` | `b2bking_individual_pricing_discount_display_dynamic_price_in_cart_item` | `individual_pricing_discount_display_dynamic_price_in_cart_item` | same class: declared |
| CodeMatrixB2B_Dynamic_Rules | `public/class-b2bking-dynamic-rules.php` | `b2bking_dynamic_rule_cart_discount` | `dynamic_rule_cart_discount` | same class: declared |
| CodeMatrixB2B_Dynamic_Rules | `public/class-b2bking-dynamic-rules.php` | `b2bking_dynamic_rule_discount_regular_price` | `dynamic_rule_discount_regular_price` | same class: declared |
| CodeMatrixB2B_Dynamic_Rules | `public/class-b2bking-dynamic-rules.php` | `b2bking_dynamic_rule_discount_sale_price` | `dynamic_rule_discount_sale_price` | same class: declared |
| CodeMatrixB2B_Dynamic_Rules | `public/class-b2bking-dynamic-rules.php` | `b2bking_dynamic_rule_discount_sale_price_variation_hash` | `dynamic_rule_discount_sale_price_variation_hash` | same class: declared |
| CodeMatrixB2B_Dynamic_Rules | `public/class-b2bking-dynamic-rules.php` | `b2bking_dynamic_rule_discount_display_dynamic_price` | `dynamic_rule_discount_display_dynamic_price` | same class: declared |
| CodeMatrixB2B_Dynamic_Rules | `public/class-b2bking-dynamic-rules.php` | `b2bking_dynamic_rule_discount_display_dynamic_price_in_cart` | `dynamic_rule_discount_display_dynamic_price_in_cart` | same class: declared |
| CodeMatrixB2B_Dynamic_Rules | `public/class-b2bking-dynamic-rules.php` | `b2bking_dynamic_rule_discount_display_dynamic_price_in_cart_item` | `dynamic_rule_discount_display_dynamic_price_in_cart_item` | same class: declared |
| CodeMatrixB2B_Dynamic_Rules | `public/class-b2bking-dynamic-rules.php` | `b2bking_dynamic_rule_discount_display_dynamic_sale_badge` | `dynamic_rule_discount_display_dynamic_sale_badge` | same class: declared |
| CodeMatrixB2B_Public | `public/class-b2bking-public.php` | `b2bking_variable_cache_bust` | `bust_variable_price_cache` | same class: declared |
| CodeMatrixB2B_Public | `public/class-b2bking-public.php` | `b2bking_individual_pricing_fixed_price` | `individual_pricing_fixed_price` | same class: declared |
| CodeMatrixB2B_Public | `public/class-b2bking-public.php` | `b2bking_individual_pricing_discount_sale_price` | `individual_pricing_discount_sale_price` | same class: declared |
| CodeMatrixB2B_Public | `public/class-b2bking-public.php` | `b2bking_individual_pricing_discount_display_dynamic_price` | `individual_pricing_discount_display_dynamic_price` | same class: declared |
| CodeMatrixB2B_Public | `public/class-b2bking-public.php` | `b2bking_individual_pricing_discount_display_dynamic_price_in_cart` | `individual_pricing_discount_display_dynamic_price_in_cart` | same class: declared |
| CodeMatrixB2B_Public | `public/class-b2bking-public.php` | `b2bking_individual_pricing_discount_display_dynamic_price_in_cart_item` | `individual_pricing_discount_display_dynamic_price_in_cart_item` | same class: declared |
| CodeMatrixB2B_Public | `public/class-b2bking-public.php` | `b2bking_check_user_approval_on_login` | `filter_login_errors_for_user_approval` | same class: declared |
| CodeMatrixB2B_Public | `public/class-b2bking-public.php` | `b2bking_modify_new_account_email` | `modify_new_account_email_footer` | same class: declared |
| CodeMatrixB2B_Public | `public/class-b2bking-public.php` | `b2bking_custom_registration_fields` | `render_registration_fields` | same class: declared |
| CodeMatrixB2B_Public | `public/class-b2bking-public.php` | `b2bking_custom_registration_fields_checkout` | `render_checkout_registration_fields` | same class: declared |
| CodeMatrixB2B_Public | `public/class-b2bking-public.php` | `b2bking_save_custom_registration_fields` | `save_registration_fields` | same class: declared |
| CodeMatrixB2B_Public | `public/class-b2bking-public.php` | `b2bking_check_user_approval_on_registration` | `filter_registration_redirect_for_user_approval` | same class: declared |
| CodeMatrixB2B_Public | `public/class-b2bking-public.php` | `b2bking_check_user_approval_on_registration_checkout` | `handle_user_approval_after_checkout` | same class: declared |
| CodeMatrixB2B_Public | `public/class-b2bking-public.php` | `b2bking_user_is_in_list` | `user_is_in_list` | same class: declared |
| CodeMatrixB2B_Public | `public/class-b2bking-public.php` | `b2bking_disable_shipping_methods` | `filter_shipping_rates` | same class: declared |
| CodeMatrixB2B_Public | `public/class-b2bking-public.php` | `b2bking_disable_payment_methods` | `filter_available_payment_gateways` | moved: includes/class-b2bking.php |
| Admin — `admin/class-codematrix-b2b-admin.php` | `admin/class-b2bking-admin.php` | `b2bking_register_post_type_custom_field` | `codematrix_b2b_register_post_type_custom_field` | renamed in pass 2 |
| Admin — `admin/class-codematrix-b2b-admin.php` | `admin/class-b2bking-admin.php` | `b2bking_custom_field_metaboxes` | `custom_field_metaboxes` | same class: declared |
| Admin — `admin/class-codematrix-b2b-admin.php` | `admin/class-b2bking-admin.php` | `b2bking_custom_field_settings_metabox_content` | `custom_field_settings_metabox_content` | same class: declared |
| Admin — `admin/class-codematrix-b2b-admin.php` | `admin/class-b2bking-admin.php` | `b2bking_custom_field_billing_connection_metabox_content` | `custom_field_billing_connection_metabox_content` | same class: declared |
| Admin — `admin/class-codematrix-b2b-admin.php` | `admin/class-b2bking-admin.php` | `b2bking_save_custom_field_metaboxes` | `save_custom_field_metaboxes` | same class: declared |
| Admin — `admin/class-codematrix-b2b-admin.php` | `admin/class-b2bking-admin.php` | `b2bking_add_columns_custom_field_menu` | `add_columns_custom_field_menu` | same class: declared |
| Admin — `admin/class-codematrix-b2b-admin.php` | `admin/class-b2bking-admin.php` | `b2bking_columns_custom_field_data` | `columns_custom_field_data` | same class: declared |
| Admin — `admin/class-codematrix-b2b-admin.php` | `admin/class-b2bking-admin.php` | `b2bking_register_post_type_offer` | `codematrix_b2b_register_post_type_offer` | renamed in pass 2 |
| Admin — `admin/class-codematrix-b2b-admin.php` | `admin/class-b2bking-admin.php` | `b2bking_offers_metaboxes` | `offers_metaboxes` | same class: declared |
| Admin — `admin/class-codematrix-b2b-admin.php` | `admin/class-b2bking-admin.php` | `b2bking_save_offers_metaboxes` | `save_offers_metaboxes` | same class: declared |
| Admin — `admin/class-codematrix-b2b-admin.php` | `admin/class-b2bking-admin.php` | `b2bking_register_post_type_conversation` | `codematrix_b2b_register_post_type_conversation` | renamed in pass 2 |
| Admin — `admin/class-codematrix-b2b-admin.php` | `admin/class-b2bking-admin.php` | `b2bking_conversations_metaboxes` | `conversations_metaboxes` | same class: declared |
| Admin — `admin/class-codematrix-b2b-admin.php` | `admin/class-b2bking-admin.php` | `b2bking_conversation_details_metabox_content` | `conversation_details_metabox_content` | same class: declared |
| Admin — `admin/class-codematrix-b2b-admin.php` | `admin/class-b2bking-admin.php` | `b2bking_conversation_messaging_metabox_content` | `conversation_messaging_metabox_content` | same class: declared |
| Admin — `admin/class-codematrix-b2b-admin.php` | `admin/class-b2bking-admin.php` | `b2bking_save_conversations_metaboxes` | `save_conversations_metaboxes` | same class: declared |
| Admin — `admin/class-codematrix-b2b-admin.php` | `admin/class-b2bking-admin.php` | `b2bking_add_columns_offer_menu` | `add_columns_offer_menu` | same class: declared |
| Admin — `admin/class-codematrix-b2b-admin.php` | `admin/class-b2bking-admin.php` | `b2bking_columns_offer_data` | `columns_offer_data` | same class: declared |
| Admin — `admin/class-codematrix-b2b-admin.php` | `admin/class-b2bking-admin.php` | `b2bking_hide_offer_post` | `hide_offer_post` | same class: declared |
| Admin — `admin/class-codematrix-b2b-admin.php` | `admin/class-b2bking-admin.php` | `b2bking_add_columns_conversation_menu` | `add_columns_conversation_menu` | same class: declared |
| Admin — `admin/class-codematrix-b2b-admin.php` | `admin/class-b2bking-admin.php` | `b2bking_offers_page_content` | `offers_page_content` | not found in mapped class |
| Admin — `admin/class-codematrix-b2b-admin.php` | `admin/class-b2bking-admin.php` | `b2bking_fields_page_content` | `fields_page_content` | not found in mapped class |
| Admin — `admin/class-codematrix-b2b-admin.php` | `admin/class-b2bking-admin.php` | `b2bking_conversations_page_content` | `conversations_page_content` | not found in mapped class |
| Admin — `admin/class-codematrix-b2b-admin.php` | `admin/class-b2bking-admin.php` | `b2bking_onboarding_notification` | `onboarding_notification` | same class: declared |
| Global Helper — `includes/class-codematrix-b2b-global-helper.php` | `includes/class-b2bking-global-helper.php` | `b2bking_has_taxonomy` | `codematrix_b2b_has_taxonomy` | renamed in pass 3 |
| Global Helper — `includes/class-codematrix-b2b-global-helper.php` | `includes/class-b2bking-global-helper.php` | `b2bking_clear_rules_caches` | `codematrix_b2b_clear_rules_caches` | renamed in pass 3 |
| Dynamic Rules — `public/class-codematrix-b2b-dynamic-rules.php` | `public/class-b2bking-dynamic-rules.php` | `b2bking_dynamic_rule_hidden_price` | `dynamic_rule_hidden_price` | same class: declared |
| Dynamic Rules — `public/class-codematrix-b2b-dynamic-rules.php` | `public/class-b2bking-dynamic-rules.php` | `b2bking_dynamic_rule_hidden_price_disable_purchasable` | `dynamic_rule_hidden_price_disable_purchasable` | same class: declared |

### 2.1. Moved implementations

Two methods are not in the class where the Core reference places them, but are declared in another main PRO class:

- `b2bking_individual_pricing_fixed_price()`: Core reference section `CodeMatrixB2B_Core`; PRO declaration is in `public/class-b2bking-public.php`.
- `b2bking_disable_payment_methods()`: Core reference section `CodeMatrixB2B_Public`; PRO declaration is in `includes/class-b2bking.php`.

These are relocation findings, not missing functionality. Their actual call sites and signatures still need a dedicated check during the relevant rename pass.

### 2.2. Eight historical methods not found in the mapped PRO class

- `b2bking_display_modules_cards()`
- `b2bking_profeatures_page_content()`
- `b2bking_orderform_page_content()`
- `b2bking_tieredpricing_page_content()`
- `b2bking_businessregistration_page_content()`
- `b2bking_offers_page_content()`
- `b2bking_fields_page_content()`
- `b2bking_conversations_page_content()`

These are not to be copied automatically. Several are Core/Premium placeholder page renderers that have no role in the unified PRO product. The exact call-site/feature classification is to be completed before any source removal or rename.

Two Settings wrappers in the historical reference have no corresponding new target name recorded in that reference: `b2bking_approval_required_all_users_setting_content()` and `b2bking_registration_at_checkout_setting_content()`. They are retained in the register as unresolved target naming, not as a reason to preserve B2BKing compatibility.

## 3. Remaining cross-reference work

1. Verify signatures, visibility, static/non-static usage, and call sites for all 174 mapped entries, especially the two moved methods and the two Settings methods with no target name.
2. Resolve the eight absent methods by checking all references and classifying them as Core-only placeholders, obsolete, or genuinely missing PRO behavior.
3. Review the 30 PRO-only classes against their internal methods, hooks, interfaces, gateway/Blocks contracts, email contracts, MCP and Shopify routes. The class inventory is complete; the per-method consumer map for these classes is not yet complete.
4. Inspect the three parallel Core-named source copies and confirm whether they are loaded by the active PRO bootstrap. Do not rename or delete them until that is proven.
5. After the cross-reference is closed, begin sequential CodeMatrix naming passes in small batches (maximum five logical changes per pass), with focused tests after each pass.

**Boundary:** all 37 classes now have a first-pass classification of platform overrides, registered callbacks, lifecycle entry points and internal/service methods. This is not yet a complete per-method call graph for all 1,587 methods: internal helper consumers, dynamic callables, templates/JS references and any public extension surface still require targeted tracing before each rename.


## 4. Consumer-reference scan across all 37 PRO classes

The separate [`docs/PRO-METHOD-CONSUMER-REFERENCES.md`](PRO-METHOD-CONSUMER-REFERENCES.md) records literal occurrences of historical method identifiers across all 37 active PRO class files.

- 167 unique historical method identifiers were found in the 174 class-scoped mapping entries.
- 159 identifiers have at least one literal occurrence across the 37 PRO class files.
- 8 identifiers have no literal occurrence in any of the 37 scanned PRO class files; these are the same eight absent entries listed above.
- 619 literal occurrences were recorded.
- 37 identifiers occur in more than one PRO class file and therefore need class-scoped call-site review.

The scan records declarations, direct calls, callback references and other literal mentions together. It is a navigation index, not a parser-backed call graph: comments, strings and callback arrays can contribute occurrences, and line locations must be checked in context before changing a method. This scan closes the repository-wide class-file search for the historical 174 identifiers; it does not replace signature, visibility, callback contract or runtime verification.


## 5. Signature and staticness comparison against the prior Core reference

A follow-up declaration comparison was performed for the 174 mappings. It found seven concrete differences that must not be overwritten by copying the earlier Core implementation:

1. Six PRO Admin post-type registration methods are `public static`, while the corresponding Core reference implementations are non-static:
   - `b2bking_register_post_type_custom_role()`
   - `b2bking_register_post_type_customer_groups()`
   - `b2bking_register_post_type_dynamic_rules()`
   - `b2bking_register_post_type_custom_field()`
   - `b2bking_register_post_type_offer()`
   - `b2bking_register_post_type_conversation()`

   PRO registers these methods through instance callbacks (for example, `array( $this, 'b2bking_register_post_type_custom_role' )`). Preserve the PRO staticness and callback behavior during rename; do not copy the Core non-static declaration.

2. `b2bking_dynamic_rule_discount_display_dynamic_sale_badge( $text, $post = 0, $product = null )` in PRO has defaults for `$post` and `$product`, while the earlier Core target omits those defaults. Preserve the PRO defaults unless a separate behavior change is explicitly intended.

The two relocated methods are class-location differences, not signature changes. The declaration check treats implicit PHP visibility as public. The remaining 159 mappings with a matching declaration were otherwise signature-aligned at the simple parameter-list level; nested/complex PHP types and full behavioral equivalence still require contextual review.


## 6. Naming pass 1 — Admin post-type registration methods

**Methods renamed:**

- `b2bking_register_post_type_custom_role()` → `codematrix_b2b_register_post_type_custom_role()`
- `b2bking_register_post_type_customer_groups()` → `codematrix_b2b_register_post_type_customer_groups()`
- `b2bking_register_post_type_dynamic_rules()` → `codematrix_b2b_register_post_type_dynamic_rules()`

**Updated source files:**

- `admin/class-b2bking-admin.php`: renamed declarations and Admin hook registrations.
- `includes/class-b2bking-activator.php`: updated activation-time calls.
- `public/class-b2bking-public.php`: updated Public hook callbacks that target the Admin methods.

Post-change literal verification: each old name has **zero** occurrences in these three files. Each new name appears twice in Admin, once in Activator and once in Public. The PRO `public static` declaration behavior was preserved; no B2BKing compatibility wrappers were added.

**Validation:** clean-workflow runtime run `52646684292` passed PHP 8.2 and PHP 8.5, including Redis-backed Group Rules checks; static run `52646684248` passed. Temporary callback diagnostics were removed from the workflow.


## 7. Naming pass 2 — remaining Admin post-type registration methods

**Methods renamed:**

- `b2bking_register_post_type_custom_field()` → `codematrix_b2b_register_post_type_custom_field()`
- `b2bking_register_post_type_offer()` → `codematrix_b2b_register_post_type_offer()`
- `b2bking_register_post_type_conversation()` → `codematrix_b2b_register_post_type_conversation()`

**Updated source files:**

- `admin/class-b2bking-admin.php`: renamed declarations and Admin hook registrations.
- `public/class-b2bking-public.php`: updated Public hook callbacks.
- `includes/class-b2bking-activator.php`: updated activation-time calls.

Post-change literal verification: each old name has zero occurrences in all three files. Each new name appears twice in Admin, once in Public and once in Activator. PRO static declarations were preserved; no B2BKing wrappers were introduced.

**Validation:** runtime run `52647981453` passed on PHP 8.2 and PHP 8.5; storage compatibility run `52647981500` passed all four Legacy/HPOS × PHP 8.2/8.5 jobs; static run `52647981380` passed. All checks ran against code commit `a0c839ad5edfbdd4c92261e091a2dd003c9ae5a0`.


## 8. Naming pass 3 — Global Helper methods

**Methods renamed:**

- `b2bking_wc_get_price_to_display()` → `codematrix_b2b_wc_get_price_to_display()`
- `b2bking_has_taxonomy()` → `codematrix_b2b_has_taxonomy()`
- `b2bking_clear_rules_caches()` → `codematrix_b2b_clear_rules_caches()`

**Updated source files:**

- `includes/class-b2bking-global-helper.php`
- `includes/class-b2bking.php`
- `admin/class-b2bking-admin.php`
- `public/class-b2bking-public.php`
- `public/class-b2bking-dynamic-rules.php`
- `includes/components/class-b2bking-dynamic-rule-conditions.php`
- `modules/group-rules/class-group-rules-pro.php`

Post-change literal verification: all three old names have zero occurrences across all seven files. Method visibility, staticness and parameter lists were preserved. `codematrix_b2b_wc_get_price_to_display()` is a method on the Global Helper object; call sites remain object-method calls and do not replace WooCommerce's global function.

**Code commit:** `d5fd99aa8d75036b11873b01ea708c97321421a9`. Validation passed: runtime `52649854272` SUCCESS on PHP 8.2/8.5; storage compatibility `52649854287` SUCCESS in all four Legacy/HPOS × PHP jobs; static checks `52650255427` SUCCESS. Two source-boundary assertions in JS tests were updated to the new method name.


## 9. Naming pass 4 — custom-role Admin methods

**Methods renamed:**

- `b2bking_custom_role_metaboxes()` → `codematrix_b2b_custom_role_metaboxes()`
- `b2bking_custom_role_settings_metabox_content()` → `codematrix_b2b_custom_role_settings_metabox_content()`
- `b2bking_save_custom_role_metaboxes()` → `codematrix_b2b_save_custom_role_metaboxes()`
- `b2bking_add_columns_custom_role_menu()` → `codematrix_b2b_add_columns_custom_role_menu()`
- `b2bking_columns_custom_role_data()` → `codematrix_b2b_columns_custom_role_data()`

**Updated files:** `admin/class-b2bking-admin.php` and `tests/js/admin-metabox-save-security.test.js`. All five declarations and their Admin hook/callback references were updated. The metabox security test now targets the renamed save method. Verified zero occurrences of all five old method names in the Admin source; no compatibility wrappers were added.

**Validation:** runtime run `52651533654` SUCCESS on PHP 8.2 and PHP 8.5; Legacy/HPOS run `52651533596` SUCCESS across both storage modes and PHP versions; static run `52651573570` SUCCESS on PHP 8.2–8.5.



## 10. Naming pass 5 — customer-group Admin methods

**Methods renamed:**

- `b2bking_groups_metaboxes()` → `codematrix_b2b_groups_metaboxes()`
- `b2bking_group_payment_shipping_metabox_content()` → `codematrix_b2b_group_payment_shipping_metabox_content()`
- `b2bking_group_users_metabox_content()` → `codematrix_b2b_group_users_metabox_content()`
- `b2bking_group_rules_metabox_content()` → `codematrix_b2b_group_rules_metabox_content()`
- `b2bking_save_groups_metaboxes()` → `codematrix_b2b_save_groups_metaboxes()`

**Updated files:** `admin/class-b2bking-admin.php` and `tests/js/admin-metabox-save-security.test.js`. Updated Admin hook registrations, three metabox callbacks and the security regression test. The consumer reference scan showed all five identifiers confined to the Admin class; no external method consumers were found. No B2BKing wrappers were added.

**Validation:** runtime `52652479485` SUCCESS on PHP 8.2 and 8.5; Legacy/HPOS `52652479423` SUCCESS across both storage modes and PHP versions; static `52652485399` SUCCESS on PHP 8.2–8.5.



## 11. Naming pass 6 — Dynamic Rules Admin methods

**Methods renamed:**

- `b2bking_rules_metaboxes()` → `codematrix_b2b_rules_metaboxes()`
- `b2bking_rule_details_metabox_content()` → `codematrix_b2b_rule_details_metabox_content()`
- `b2bking_save_rules_metaboxes()` → `codematrix_b2b_save_rules_metaboxes()`
- `b2bking_add_columns_rule_menu()` → `codematrix_b2b_add_columns_rule_menu()`
- `b2bking_columns_rule_data()` → `codematrix_b2b_columns_rule_data()`

**Updated files:** `admin/class-b2bking-admin.php`, `tests/js/admin-metabox-save-security.test.js`, and `tests/runtime/wp-smoke.php`. The runtime fixture contained three direct calls to the old save method; all were updated after the first CI run exposed them. The consumer scan showed all five names confined to the Admin class; the runtime test fixture was the only additional direct caller found.

**Validation:** final runtime `52653948328` SUCCESS on PHP 8.2 and 8.5; Legacy/HPOS `52653948299` SUCCESS across both storage modes and PHP versions; static `52653948311` SUCCESS on PHP 8.2–8.5.



## 12. Naming pass 7 — offer metaboxes and group columns

**Methods renamed:**

- `b2bking_offer_details_metabox_content()` → `codematrix_b2b_offer_details_metabox_content()`
- `b2bking_offer_customtext_metabox_content()` → `codematrix_b2b_offer_customtext_metabox_content()`
- `b2bking_offer_access_metabox_content()` → `codematrix_b2b_offer_access_metabox_content()`
- `b2bking_add_columns_group_menu()` → `codematrix_b2b_add_columns_group_menu()`
- `b2bking_columns_group_data()` → `codematrix_b2b_columns_group_data()`

**Updated file:** `admin/class-b2bking-admin.php`. Updated three offer metabox callback references and two group-column callbacks. The consumer scan showed all five names confined to the Admin class. No additional test references were found; no B2BKing wrappers were added. Verified zero occurrences of the five old identifiers in the Admin source.

**Validation:** runtime `52655229075` SUCCESS on PHP 8.2 and 8.5; Legacy/HPOS `52655229054` SUCCESS across both storage modes and PHP versions; static `52655229066` SUCCESS on PHP 8.2–8.5.



## 13. Naming pass 8 — user profile and category visibility Admin methods

**Methods renamed:**

- `b2bking_show_user_meta_profile()` → `codematrix_b2b_show_user_meta_profile()`
- `b2bking_save_user_meta_customer_group()` → `codematrix_b2b_save_user_meta_customer_group()`
- `b2bking_add_columns_user_table()` → `codematrix_b2b_add_columns_user_table()`
- `b2bking_retrieve_group_column_contents_users_table()` → `codematrix_b2b_retrieve_group_column_contents_users_table()`
- `b2bking_enable_visibility_settings_add_category()` → `codematrix_b2b_enable_visibility_settings_add_category()`

**Updated files:** `admin/class-b2bking-admin.php` and `tests/js/admin-profile-bulk-save-security.test.js`. Updated profile hooks, user-table column hooks and category visibility callback. The test's two direct references to the group-save method were updated. The similarly named `b2bking_show_user_meta_profile_demo()` method was intentionally left untouched; the rename matched only the exact method identifier, not its suffix. No B2BKing wrappers were added.

**Validation:** runtime `52656424156` SUCCESS on PHP 8.2 and 8.5; Legacy/HPOS `52656424148` SUCCESS across both storage modes and PHP versions; static `52656629040` SUCCESS on PHP 8.2–8.5.



## 14. Naming pass 9 — category and product visibility Admin methods

**Methods renamed:**

- `b2bking_enable_visibility_settings_edit_category()` → `codematrix_b2b_enable_visibility_settings_edit_category()`
- `b2bking_save_category_visibility_meta_settings()` → `codematrix_b2b_save_category_visibility_meta_settings()`
- `b2bking_product_visibility_metabox()` → `codematrix_b2b_product_visibility_metabox()`
- `b2bking_product_dynamic_rules_metabox_content()` → `codematrix_b2b_product_dynamic_rules_metabox_content()`
- `b2bking_product_visibility_metabox_content()` → `codematrix_b2b_product_visibility_metabox_content()`

**Updated file:** `admin/class-b2bking-admin.php`. Updated category visibility and product metabox hook/callback references. The consumer scan showed all five methods confined to the Admin class; no test or runtime-fixture references were found. Exact identifier replacement preserved neighboring methods with longer names. Verified zero occurrences of the five old identifiers in the Admin source. No B2BKing wrappers were added.

**Validation:** runtime `52657788886` SUCCESS on PHP 8.2 and 8.5; Legacy/HPOS `52657788952` SUCCESS across both storage modes and PHP versions; static `52657788980` SUCCESS on PHP 8.2–8.5.



## 15. Naming pass 10 — remaining registration setting render callbacks

Two historical Settings methods had no CodeMatrix target name recorded in the earlier reference. The current source confirms both are active Settings API callbacks registered through `add_settings_field()`.

Renamed:

- `b2bking_approval_required_all_users_setting_content()` → `codematrix_b2b_render_approval_required_all_users_setting_content()`
- `b2bking_registration_at_checkout_setting_content()` → `codematrix_b2b_render_registration_at_checkout_setting_content()`

Updated both method declarations and their `add_settings_field()` callback references in `admin/class-b2bking-settings.php`. No option names, settings field IDs, section IDs, values, or storage keys were changed. No B2BKing compatibility wrappers were added.

Added `tests/js/admin-settings-method-naming.test.js` to assert the old identifiers are absent and both new declarations and callback references are present.

**Validation:** pending CI for commit `845261384b80487dd21b58c63a3c274e5ebbe032` and test commit `33fe050895e894ff1ea79367b73931fbcc21f404`.


## 16. Naming pass 11 — Settings descriptions and tab helpers

Renamed five Settings methods in `admin/class-b2bking-settings.php`:
- `b2bking_registration_roles_dropdown_setting_description` → `codematrix_b2b_registration_roles_dropdown_setting_description`
- `b2bking_approval_required_all_users_setting_description` → `codematrix_b2b_approval_required_all_users_setting_description`
- `b2bking_registration_at_checkout_setting_description` → `codematrix_b2b_registration_at_checkout_setting_description`
- `b2bking_isactivetab` → `codematrix_b2b_is_active_tab`
- `b2bking_current_tab_setting_content` → `codematrix_b2b_render_current_tab_setting_content`

Updated all internal method calls and Settings API callback references in the same class. Settings IDs, option names and stored values were not changed. The naming regression test now covers all seven renamed Settings methods. Validation is pending for code commit `bdbce814d8f1ff4b5e4c0c0af9621c2d66a837ce` and test commits `e71ce92d7c63eca8875cca045b47051e692d144b`, `b6a451fab010e7adce89b8b633ab1bd4997f85d1`, and `ea827906b5b4e697527ed5ec9729f84c3146e183`.


## 6. PRO-only helper candidates surfaced by naming pass 17

These four private helpers are not part of the 174 historical Core mappings. They must be tracked separately rather than selected by a prefix-only scan. The current source declarations and immediate internal consumers were inspected on `main`.

| PRO class | Current method | Visibility | Classification | Candidate CodeMatrix name | Decision |
|---|---|---|---|---|---|
| `B2bking_Admin` | `is_undecoded_compact_product_request` | private | Internal request-state helper | `codematrix_b2b_is_undecoded_compact_product_request` | Renamed in pass 17; private internal helper, all in-class consumers updated |
| `B2bking_Admin` | `get_compact_product_request_error` | private | Internal request-validation/termination helper | `codematrix_b2b_get_compact_product_request_error` | Renamed in pass 17; private internal validation helper, all in-class consumers updated |
| `B2bking_Admin` | `get_product_post_input` | private | Internal request-input accessor | `codematrix_b2b_get_product_post_input` | Renamed in pass 17; private internal input accessor, all in-class consumers updated |
| `B2bking_Admin` | `is_welcome_page` | private | Internal admin-page predicate | `codematrix_b2b_is_welcome_page` | Renamed in pass 17; private internal page predicate, all in-class consumers updated |

**Review result (2026-12-30):** these four helpers were renamed in pass 17 and subsequently corrected to the required `codematrix_b2b_` prefix. They are private internal methods, not WordPress/WooCommerce callbacks or third-party contracts. All literal references found in the Admin class were updated. This classification is based on their private visibility and in-class call sites; it does not replace runtime validation.

**Coverage boundary:** this is only the four helpers already changed in pass 17, not the complete inventory of PRO-only methods. A complete PRO-only method map still requires extracting all declarations from the 37 inventoried classes and classifying platform overrides, callbacks, integration contracts and internal implementation methods.


## 7. Completed pass 12–16 method mapping and classification

| Original method | Current method | Class | Classification / callback role |
|---|---|---|---|
| `b2bking_registration_roles_dropdown_setting_content` | `codematrix_b2b_render_registration_roles_dropdown_setting_content` | `B2bking_Settings` | WordPress Settings API field-render callback; registered with `add_settings_field`; field ID and option contract unchanged |
| `b2bking_settings_page` | `codematrix_b2b_register_admin_menu` | `B2bking_Admin` | WordPress `admin_menu` callback; registers plugin admin pages |
| `b2bking_action_links` | `codematrix_b2b_filter_plugin_action_links` | `B2bking_Admin` | WordPress `plugin_action_links_*` filter callback |
| `b2bking_settings_init` | `codematrix_b2b_initialize_plugin_settings` | `B2bking_Admin` | WordPress `admin_init` callback; invokes settings registration/initialization |
| `b2bking_settings_page_content` | `codematrix_b2b_render_settings_page` | `B2bking_Admin` | Internal admin page renderer, referenced by registered menu callback |
| `b2bking_maybe_redirect_to_welcome_page` | `codematrix_b2b_maybe_redirect_to_welcome_page` | `B2bking_Admin` | WordPress `admin_init` callback; internal redirect guard |
| `b2bking_welcome_page_content` | `codematrix_b2b_render_welcome_page` | `B2bking_Admin` | Internal admin page renderer |
| `b2bking_tools_page_content` | `codematrix_b2b_render_tools_page` | `B2bking_Admin` | Internal admin page renderer |
| `b2bking_reports_page_content` | `codematrix_b2b_render_reports_page` | `B2bking_Admin` | Internal admin page renderer |
| `b2bking_groups_page_content` | `codematrix_b2b_render_groups_page` | `B2bking_Admin` | Internal admin page renderer |
| `b2bking_b2c_users_page_content` | `codematrix_b2b_render_b2c_users_page` | `B2bking_Admin` | Internal admin page renderer |
| `b2bking_logged_out_users_page_content` | `codematrix_b2b_render_logged_out_users_page` | `B2bking_Admin` | Internal admin page renderer |
| `b2bking_customers_page_content` | `codematrix_b2b_render_customers_page` | `B2bking_Admin` | Internal admin page renderer |
| `b2bking_onboarding_notification` | `codematrix_b2b_show_onboarding_notice` | `B2bking_Admin` | WordPress `admin_notices` callback |
| `b2bking_review_notification` | `codematrix_b2b_show_review_notice` | `B2bking_Admin` | Admin notice renderer; registration is currently commented out, so not an active hook callback |
| `b2bking_private_store_deactivated_notification` | `codematrix_b2b_show_private_store_deactivated_notice` | `B2bking_Admin` | WordPress `admin_notices` callback |

The mapping above records the current declarations and their actual consumers, not merely a suggested name derived from the legacy identifier. The historical mapping remains useful for navigation but does not override the current semantic classification.


## 8. PRO-only method contract review — payment gateways and dynamic conditions (2026-12-30)

This is the first explicit PRO-only contract batch. The class names and all non-override methods are product-owned and move to the CodeMatrix B2B namespace. Only the following inherited WooCommerce framework overrides retain their exact method names/signatures.

| Class / file | Methods | Classification | Naming decision |
|---|---|---|---|
| `B2BKing_Approval_Gateway_Blocks` — `includes/blocks/class-b2bking-company-approval-gateway-blocks.php` | `initialize`, `is_active`, `get_payment_method_script_handles`, `get_payment_method_data` | Overrides of WooCommerce Blocks `AbstractPaymentMethodType` | Preserve exact names/signatures |
| `B2BKing_Credit_Gateway_Blocks` — `includes/blocks/class-b2bking-credit-gateway-blocks.php` | `initialize`, `is_active`, `get_payment_method_script_handles`, `get_payment_method_data` | Overrides of WooCommerce Blocks `AbstractPaymentMethodType` | Preserve exact names/signatures |
| `B2BKing_Invoice_Gateway_Blocks` — `includes/blocks/class-b2bking-invoice-gateway-blocks.php` | `initialize`, `is_active`, `get_payment_method_script_handles`, `get_payment_method_data`, `get_supported_features` | Overrides of WooCommerce Blocks `AbstractPaymentMethodType` | Preserve exact names/signatures |
| `B2BKing_Purchase_Order_Gateway_Blocks` — `includes/blocks/class-b2bking-purchase-order-gateway-blocks.php` | `initialize`, `is_active`, `get_payment_method_script_handles`, `get_payment_method_data`, `get_supported_features` | Overrides of WooCommerce Blocks `AbstractPaymentMethodType` | Preserve exact names/signatures |
| `B2BKing_Approval_Gateway` — `includes/class-b2bking-company-approval-gateway.php` | `init_form_fields`, `is_available`, `process_payment` are WooCommerce overrides; `setup_properties` is a plugin-owned initialization helper | Mixed: three framework overrides plus one internal helper | Preserve exact names/signatures only for the three inherited overrides; rename `setup_properties` with the CodeMatrix B2B prefix after call-site verification |
| `B2BKing_Invoice_Gateway` — `includes/class-b2bking-invoice-gateway.php` | `init_form_fields`, `process_payment` are WooCommerce overrides; `setup_properties` is a plugin-owned initialization helper | Mixed: two framework overrides plus one internal helper | Preserve exact names/signatures only for the two inherited overrides; rename `setup_properties` with the CodeMatrix B2B prefix after call-site verification |
| `B2BKing_Purchase_Order_Gateway` — `includes/class-b2bking-purchase-order-gateway.php` | `__construct`, `init_form_fields`, `admin_options`, `payment_fields`, `process_payment`, `validate_fields` are PHP/WooCommerce lifecycle methods; `thank_you` is a product-owned callback on a WooCommerce thank-you hook | Mixed: inherited framework methods plus one plugin callback | Preserve magic/inherited method names/signatures; rename `thank_you` with the CodeMatrix B2B prefix and update its hook registration |
| `B2bking_Dynamic_Rule_Conditions` — `includes/components/class-b2bking-dynamic-rule-conditions.php` | `init`, `get_applicable_products_total_quantity_label`, `filter_rules`, `rule_passes`, `get_matching_conditions`, `get_applicable_products_total_quantity`, `has_cart`, `has_supported_scope`, `get_scope_selectors`, `cart_item_is_in_scope`, `cart_item_matches_selector`, `include_cart_item`, `get_quantity_cache_key`, `compare` | Plugin-owned condition engine; no inherited WooCommerce gateway contract identified in the class declaration | Internal candidates; inspect hook registrations and cross-class consumers before any rename |

The additional PHP class method in `B2BKing_Purchase_Order_Gateway` is `get_post`, an internal request helper that should receive the CodeMatrix B2B prefix after its consumers are checked. `thank_you` is also product-owned callback logic, not a WooCommerce inherited method, and should be renamed with its registration. The six names `preventDefaults`, `highlight`, `unhighlight`, `handleDrop`, `handleFile` and `displayFile` are inline JavaScript functions, not PHP methods, and belong to the separate JS identifier audit. All remain unchanged.

**Scope boundary:** this batch classifies framework contracts and flags unresolved public helpers. It does not claim that the full PRO-only inventory is complete. No production code was changed in this review.


## 9. Consumer audit correction — MCP post-type fallback (2026-12-30)

A repository-source review found four stale static method calls in `B2bking_Mcp::ensure_post_types()`. The Admin methods had already been renamed in pass 1, but this fallback path still called their old names. The defect would surface when MCP needed to create one or more missing B2B post types.

Updated the four calls to the current Admin declarations:

- `B2bking_Admin::codematrix_b2b_register_post_type_customer_groups()`
- `B2bking_Admin::codematrix_b2b_register_post_type_dynamic_rules()`
- `B2bking_Admin::codematrix_b2b_register_post_type_custom_role()`
- `B2bking_Admin::codematrix_b2b_register_post_type_custom_field()`

Added `tests/js/mcp-post-type-registration.test.js` to assert that each current declaration and MCP call exists and that the stale prefixed call is absent. This is a consumer-reference correction, not a new method rename. The four Admin method names themselves remain unchanged in this pass.


## 10. PRO-only callback classification — integrations and modules (2026-12-30)

| Class / file | Verified registration surface | Method classification | Naming boundary |
|---|---|---|---|
| `B2bking_Email_Controls` — `includes/components/class-b2bking-email-controls.php` | `woocommerce_locate_template`, `b2bking_recipient_new_message`, `b2bking_recipient_new_message_quote`, WooCommerce email subject/heading filters, `wp_ajax_b2bking_send_test_email` | `maybe_use_custom_template`, recipient methods, subject replacement and test-email method are hook/AJAX callbacks; remaining methods are internal helpers/renderers | Keep actual WordPress/WooCommerce hook names and callback argument contracts; rename custom B2BKing hook names, AJAX action suffixes and product-owned PHP callback methods together with all registrations/consumers. |
| `B2bking_Mcp` — `includes/components/class-b2bking-mcp.php` | `wp_abilities_api_categories_init`, `wp_abilities_api_init`; ability definitions registered through `wp_register_ability` | WordPress hook callbacks, registered ability handlers, permission callbacks and internal helpers | Prefix PHP methods with `codematrix_b2b_mcp_` and update callback references. Preserve public ability IDs (`b2bking/...`), WordPress hook names, schemas, permission behavior and result shapes. |
| `B2bking_Shopify_Rest` — `includes/components/class-b2bking-shopify-rest.php` | `rest_api_init`; routes `wc/v3/b2bking/status` and `wc/v3/b2bking/mappings` | `register_routes` is a WordPress hook callback; permission, validation and route response methods are REST callbacks/helpers | Rename the product-owned REST namespace and route paths; preserve HTTP methods, permissions, schemas and response formats. PHP callback names are internal linkage and also move to the CodeMatrix B2B prefix. |
| `B2BKing_Customer_Pricing_Module` — `modules/customer-pricing/class-customer-pricing.php` | `admin_enqueue_scripts`, `woocommerce_product_options_pricing`, `woocommerce_variation_options_pricing`, five `wp_ajax_b2bking_*` actions | `enqueue`, product/variation link renderers and AJAX methods are registered callbacks; price normalization, authorization and row-rendering methods are internal | Rename custom AJAX action suffixes and PHP callback methods; preserve the WordPress `wp_ajax_` mechanism, nonce/capability checks, hook arguments and response formats. |

**Review note:** these classes expose many public PHP methods, but public visibility alone does not establish an external PHP API. WordPress/WooCommerce hook names are platform contracts; the custom REST namespace, Ability IDs, AJAX action suffixes and PHP callback names are CodeMatrix-owned identifiers and are migration targets. Preserve schemas, permission behavior and response semantics while renaming those identifiers. No method in this batch was renamed. The remaining modules and all additional methods in the seven classes still require per-method consumer review before a rename decision.


## 11. PRO-only callback classification — price storage and registration files (2026-12-30)

| Class / file | Verified registration surface | Callback / externally visible methods | Naming boundary |
|---|---|---|---|
| `B2bking_Price_Storage_Admin` — `modules/price-storage/class-b2bking-price-storage-admin.php` | `admin_enqueue_scripts`, `admin_notices`, `b2bking_tools_cache_system_end`, dynamic `wp_ajax_b2bking_price_storage_*` actions | `enqueue`, `render_notice`, `render_section`, and `ajax_status/analyze/optimize/run_step/resume/move_back/dismiss` | Preserve the platform `admin_notices`/`admin_enqueue_scripts` hooks and request/response/authorization semantics; rename custom B2BKing hook/AJAX action suffixes and callback methods with dynamic registrations updated. |
| `B2bking_Price_Storage_CLI` — `modules/price-storage/class-b2bking-price-storage-cli.php` | `WP_CLI::add_command( 'b2bking price-storage', __CLASS__ )` | `status`, `analyze`, `optimize`, `move_back`, `pause`, `resume`, `run`, `recheck` are WP-CLI subcommands | Rename the product-owned command root from `b2bking price-storage` to the CodeMatrix B2B command root; preserve neutral subcommand names, argument behavior and CLI semantics. |
| `B2bking_Price_Storage_Job` — `modules/price-storage/class-b2bking-price-storage-job.php` | Scheduled `TICK_HOOK` / `WATCHDOG_HOOK` callbacks | `action_tick`, `watchdog`; remaining methods implement job lifecycle, storage operations and locking | Rename product-owned scheduled hook identifiers and callback method names; preserve the WP-Cron API mechanism, recurrence semantics and callback signatures. |
| `B2bking_Price_Storage` — `modules/price-storage/class-b2bking-price-storage.php` | WordPress metadata hooks, WooCommerce REST/import/product hooks, multisite `wpmu_drop_tables` filter | Registered callbacks include `wpmu_drop_tables`, `read_default_metadata`, `queue_meta_write`, `queue_wp_all_import_write`, `flush_write_queue`, `guard_unique_add`, `guard_update`, `handle_delete_before/after`, product metadata handlers, REST/import handlers and duplication handlers | Preserve actual WordPress/WooCommerce hook identifiers, priorities, accepted-argument counts and callback behavior; rename product-owned B2BKing hooks/filters and PHP callback methods with all consumers. |
| `B2bking_Registration_Files` — `modules/registration-files/class-b2bking-registration-files.php` | `init`, post deletion, custom download filters, scheduled tick/watchdog/cleanup hooks, template/redirect/oEmbed guards, dynamic AJAX actions, admin-post action, admin notices | Registered callbacks include `register_post_type`, `before_delete_post`, `download_mode`, `tick`, `watchdog`, `cleanup`, `guard_attachment_page`, `guard_redirect`, `guard_oembed`, `enqueue`, `render_section`, dynamic AJAX handlers, `serve_shared`, `crm_remove`, `new_key`, `key_notice` | Rename the product-owned CPT slug, custom download filters, scheduled hook IDs, AJAX/admin-post action suffixes and branded URL path segments. Preserve WordPress API mechanisms, token security, encryption/storage semantics and callback argument behavior. |

**Review note:** these five classes contain a mix of public callback methods and private implementation helpers. Public visibility is not sufficient to classify a method as a platform contract. No production method was renamed in this batch. Remaining methods in these classes and all unreviewed classes still require individual classification.


## 12. PRO-only classification — activation, dashboard, WooCommerce emails and auxiliary modules (2026-12-30)

| Class / file | Methods and observed consumers | Classification | Naming boundary |
|---|---|---|---|
| `B2bking_Activator` — `includes/class-b2bking-activator.php` | `activate` is invoked by the plugin activation wrapper `b2bking_activate()`; private `b2bking_set_welcome_redirect_state` is called from `activate` | `activate` is part of the activation lifecycle; the private helper is internal | Rename the product-owned activation wrapper and private helper; preserve the WordPress `register_activation_hook` mechanism and activation semantics. |
| `B2bking_Dashboard_Stats` — `admin/class-b2bking-dashboard-stats.php` | Public static `get_data` is called by `B2bking_Admin::b2bking_get_dashboard_data`; remaining 18 methods are private static calculation/cache/query helpers | Internal dashboard data service; `get_data` is a cross-class internal entry point, remaining methods are private implementation | Rename product-owned dashboard filter/JS keys and methods with their consumers; preserve data value semantics and update the JS consumers atomically. |
| Seven `B2bking_*_Email` classes — `includes/emails/class-b2bking-*-email.php` | All extend WooCommerce `WC_Email`. Public methods include constructor, `trigger`, content renderers, `init_form_fields`; selected classes also implement `get_subject`, `get_heading`, `get_headers`, `get_attachments`, `get_default_additional_content` and `get_additional_content`. Trigger methods are registered on WooCommerce/plugin notification hooks. | WooCommerce email subclass contract and plugin notification callbacks | Preserve only required `WC_Email` override method names/signatures and WooCommerce callback contracts. Rename product-owned email IDs, settings option keys, custom notification hook names and template identifiers; preserve rendering semantics and migrate CodeMatrix settings only if needed. |
| `B2BKing_Early_Access_Module` — `modules/early-access/access.php` | Singleton `get_instance`; WordPress callbacks `add_early_access_menu`, `enqueue_early_access_scripts`; AJAX callbacks `toggle_feature`, `get_feature_info`, `submit_feedback`; public `render_early_access_page` is registered as submenu callback | Hook/AJAX callbacks plus internal feature catalogue and page helpers | Preserve WordPress admin hook names, capability/nonce checks and JSON response semantics; rename product-owned submenu slugs, script/style handles and AJAX action suffixes. Private `get_category_display_name`, `verify_ajax_nonce`, `get_post_scalar` are internal candidates after complete consumer scan. |
| `B2BKing_Group_Rules_Log` — `modules/group-rules/class-group-rules-pro-log.php` | Singleton `get_instance`; `add_log` is called by Group Rules event listener; `get_logs`, `search_logs`, `get_user_logs`, `get_rule_logs`, `cleanup_old_logs`, `get_stats`, `drop_table` are service methods | Plugin-owned logging service; no WordPress/WooCommerce method override identified | Rename product-owned table/column identifiers where branded; preserve log row/data semantics and callers, with CodeMatrix data migration if needed. Public visibility does not establish an external API. |
| `B2BKing_Group_Rules_Pro` — `modules/group-rules/class-group-rules-pro.php` | WordPress/WooCommerce callbacks include admin menu/enqueue, order lifecycle, user-meta invalidation, save/delete, AJAX, cron scheduling/batch, applied-rule logging and deactivation cleanup. Public static `apply_group_rules_pro_on_order` and `apply_group_rules_pro_periodic_for_user` are callable service entry points. Private methods implement persistence, validation, calculations and order-index caching. | Large mixed class: framework callbacks, plugin hook consumers and private internal helpers | Preserve WooCommerce order-lifecycle hooks and HPOS/Legacy storage compatibility; rename product-owned custom hooks/events, cron hook IDs, AJAX action suffixes, CPT/meta keys and PHP callback methods. Preserve recurrence behavior and data semantics. Private helpers are potential candidates only after per-method call graph review. |
| `B2bking_Price_Storage_MyISAM` — `modules/price-storage/class-b2bking-price-storage-myisam.php` | Static `applies`, `restore_row`, `mirror` are called from Price Storage and Price Storage Job | Plugin-internal storage-engine adapter; no external callback or platform override identified | Preserve SQL/storage semantics and transaction behavior; rename product-owned table/column/meta identifiers in the separate schema layer. These methods remain cross-class internal candidates until call-site mapping is complete. |

**Scope and limits:** this batch classifies 13 files (activation, dashboard, seven email classes, Early Access, Group Rules log, Group Rules engine and MyISAM adapter). It does not authorize broad public-method renames. The email methods are deliberately excluded from rename candidates because they subclass `WC_Email`. Remaining unreviewed classes and unresolved consumer graphs still need examination. No production code was changed in this batch.


## 13. Inventory recount correction — class methods versus other function declarations (2026-12-30)

The earlier regex-only totals counted any line containing a named `function` declaration as a class method. That was too broad: it included inline JavaScript function declarations, nested PHP functions declared inside methods, and a file-level bootstrap function. The inventory was rechecked against PHP mode and class-body brace depth for all 37 listed source files.

Corrected class-level method counts:

- `B2bking`: 255 → 251 (four inline JavaScript functions excluded).
- `B2bking_Admin`: 174 → 171 (three nested PHP helper functions excluded).
- `B2bking_Public`: 228 → 219 (four nested PHP helper functions, two inline JavaScript functions and three commented-out declarations excluded).
- `B2bking_Dynamic_Rules`: 38 → 36 (two nested PHP global callbacks excluded).
- `B2BKing_Purchase_Order_Gateway`: 14 → 8 (six inline JavaScript functions excluded).
- `B2bking_Email_Controls`: 19 → 18 (one file-level bootstrap function excluded).

**Corrected inventory: 37 classes; 1,587 class-level PHP method declarations.** The 25 excluded declarations are not discarded from the product audit: nine nested PHP functions and one file-level PHP function remain separate procedural identifiers; three commented-out declarations are non-executable; twelve inline JavaScript declarations belong to the JS identifier audit, not the PHP method inventory.

The recount does not alter source code. It corrects the unit being counted and supersedes the earlier regex-only totals in this document.


## 14. Separate procedural-function track — non-method declarations (2026-12-30)

The 25 declarations excluded from the class-method total were individually separated into four categories. The nine nested PHP functions below are real global function declarations at runtime, not methods. Their global names and callback references must be audited separately from class methods.

| File / enclosing method | Global function | Observed role / consumer | Rename constraint |
|---|---|---|---|
| `admin/class-b2bking-admin.php` / `B2bking_Admin::b2bking_save_price_import` | `error_handler` | Registered with PHP `set_error_handler('error_handler')` for the price import operation | Preserve PHP error-handler signature/restore behavior; rename the global callback and its registration together. |
| `admin/class-b2bking-admin.php` / `B2bking_Admin::codematrix_b2b_rule_details_metabox_content` | `sortCategories`, `bkmoveElement` | Recursive category sorter; `sortCategories` calls `bkmoveElement` | Both are global functions despite being declared inside a method; check runtime redeclaration/collision behavior and update both names/calls together. |
| `public/class-b2bking-public.php` / `B2bking_Public::b2bking_modify_suffix_vat` | `add_price_suffix`, `add_price_suffixtwo` | Registered as `woocommerce_get_price_suffix` callbacks | Preserve the WooCommerce filter name, callback signature and behavior; rename the product-owned global callback and update callback strings/declarations together. |
| `public/class-b2bking-public.php` / order-form category rendering | `buildCategoryHierarchy`, `flattenCategoryHierarchy` | Guarded global helpers; hierarchy builder and recursive flattener | Preserve data shape and recursive consumer relationship; rename guarded declarations and every call together. |
| `public/class-b2bking-dynamic-rules.php` / `B2bking_Dynamic_Rules::b2bking_dynamic_rule_tax_exemption` | `add_price_suffixb`, `add_price_suffixtwob` | Guarded global functions registered as `woocommerce_get_price_suffix` callbacks | Preserve callback signature and filter behavior; update callback strings and guarded declarations together. |
| `includes/components/class-b2bking-email-controls.php` | `b2bking_email_controls` | File-level guarded bootstrap function; called immediately after declaration and returns `B2bking_Email_Controls::init()` | Treat as a global plugin entry point; update declaration, guard and invocation atomically if renamed. |

Three additional method-shaped declarations in `public/class-b2bking-public.php` (`b2bking_product_information_shortcode`, `b2bking_show_custom_information_table_shortcode_content`, `b2bking_tiered_pricing_table_shortcode_content`) are inside a block comment and are not executable declarations. They are not included in the method count or procedural-function rename scope.

Twelve other matches are JavaScript function declarations embedded in inline scripts, not PHP identifiers: `valid`, `setCookie`, `getCookie`, `urlWithVat`; `createCookie`, `addContentAfterBillingCheckbox`; and `preventDefaults`, `highlight`, `unhighlight`, `handleDrop`, `handleFile`, `displayFile`. They belong to the separate JS/DOM naming audit.

**Count reconciliation:** 1,587 class-level PHP methods + 9 nested PHP global functions + 1 file-level PHP global function + 3 commented-out declarations + 12 inline JavaScript declarations = 1,612 raw regex matches. This explains the earlier inflated total and keeps non-method identifiers in their proper audit tracks.


## 15. Core runtime class — callback inventory and unresolved internal methods (2026-12-30)

Reviewed `includes/class-b2bking.php` against its 251 class-level PHP methods.

- **218 distinct instance methods** are referenced through callable arrays using `$this` (302 callable-array occurrences, including repeated registrations).
- **One additional static method**, `b2bking_prefix_upload_filename`, is referenced through a static callable array and registered on `wp_handle_upload_prefilter`.
- Thus **219 methods have an explicit callable-array consumer** in this source file. Actual WordPress/WooCommerce hook names, Store API contracts and callback argument signatures are platform contracts. Product-owned shortcode tags, AJAX action suffixes and custom REST namespaces/routes are migration targets. PHP callback method names are also renamed with every registration/reference updated.
- **0 remaining unprefixed methods** from this Core no-callable-array inventory remain; all 31 methods are either CodeMatrix-prefixed or have been renamed with synchronized consumers.

The original 31-method direct-call list is now closed; see naming passes 37–40 for the consumer mappings and method renames.

Seven methods were already `codematrix_b2b_*`; 24 legacy methods were renamed in passes 37–40. No unprefixed method from this inventory remains.

`b2bking_prefix_upload_filename` is not in the 31-method helper list because it is the static callback identified above.

No production methods were renamed in this review. The 31-method list is a navigation set, not an assertion that all are private or safe to rename. Each still needs call-site, visibility and extension-contract review.


## 16. Public Dynamic Rules class — callback and helper map (2026-12-30)

Reviewed `public/class-b2bking-dynamic-rules.php`: **36 class-level PHP methods**. The two price-suffix callbacks `add_price_suffixb` and `add_price_suffixtwob` are nested global PHP functions, already recorded separately in section 14.

**24 methods** have callable-array references in `B2bking` and are registered as WordPress/WooCommerce callbacks:

`b2bking_dynamic_rule_fixed_price`, `b2bking_dynamic_rule_discount_regular_price`, `b2bking_dynamic_rule_discount_sale_price`, `b2bking_dynamic_rule_discount_sale_price_variation_hash`, `b2bking_dynamic_rule_discount_display_dynamic_price`, `b2bking_dynamic_rule_discount_display_dynamic_price_in_cart`, `b2bking_dynamic_rule_discount_display_dynamic_price_in_cart_item`, `b2bking_dynamic_rule_discount_display_dynamic_sale_badge`, `b2bking_dynamic_rule_tax_exemption`, `b2bking_dynamic_rule_tax_exemption_prices_excl_tax_in_shop`, `b2bking_dynamic_rule_tax_exemption_fees_display_only`, `b2bking_avalara_tax_exemption`, `b2bking_dynamic_rule_hidden_price`, `b2bking_dynamic_rule_hidden_price_disable_purchasable`, `b2bking_dynamic_minmax_order_amount_quantity`, `b2bking_dynamic_minmax_order_amount_quantity_variation`, `b2bking_validate_dynamic_minmax_quantity`, `b2bking_validate_dynamic_minmax_cart_quantity`, `b2bking_validate_dynamic_minmax_store_api_quantity`, `b2bking_dynamic_rule_required_multiple_quantity`, `b2bking_dynamic_rule_required_multiple_quantity_variation`, `b2bking_dynamic_rule_required_multiple_quantity_number`, `b2bking_dynamic_rule_currency_symbol`, `b2bking_dynamic_rule_currency`.

Preserve actual WooCommerce hook names, accepted argument counts, priorities, Store API validation behavior and filter return contracts. Rename product-owned PHP callback method names alongside all callable-array references and direct callers.

**Five additional methods have explicit direct/helper references** in the reviewed core/public files or within the class: `b2bking_dynamic_rule_get_cart_total_value`, `b2bking_dynamic_minmax_order_amount`, `b2bking_get_dynamic_minmax_cart_total_quantity`, `b2bking_dynamic_rule_required_multiple`, `user_qualifies_for_tax_exemption`. These are not to be treated as hook contracts solely because they are public.

**Seven methods had no explicit references** in the three reviewed consumer files (`B2bking`, `B2bking_Public`, and this class): `b2bking_dynamic_rule_unpurchasable_disable_purchasable`, `b2bking_dynamic_rule_cart_discount`, `b2bking_dynamic_rule_bogo_discount`, `b2bking_dynamic_rule_bogo_fee_taxes`, `b2bking_dynamic_rule_add_tax_fee`, `b2bking_dynamic_rule_free_shipping`, `b2bking_dynamic_rule_zero_tax_product`. This is not yet proof of dead code: a repository-wide search through templates, JS, dynamic callables and plugin integrations is still required.

No production code was changed in this review.


## 17. Global Helper class — bootstrap, WPML callbacks and shared service methods (2026-12-30)

Reviewed `includes/class-b2bking-global-helper.php`: **109 class-level methods**.

- `init` is the singleton/bootstrap entry point returned by the global `b2bking()` accessor. Rename the product-owned accessor to the CodeMatrix B2B global name and prefix the bootstrap method; preserve singleton semantics and return behavior.
- Four methods are registered as WordPress/WPML metadata synchronization callbacks from the main `B2bking` constructor:
  - `sync_wpml_product_meta_change` — `added_post_meta`, `updated_post_meta`, `deleted_post_meta`;
  - `sync_wpml_product_meta` — `wcml_after_duplicate_product_post_meta`;
  - `sync_wpml_variation_meta` — `wcml_synchronize_product_variation_translations`;
  - `sync_wpml_completed_translation` — `wpml_pro_translation_completed`.
- The remaining **104 methods** are shared plugin service/helper methods. They are invoked through the `b2bking()` instance across Core, Admin, Public, Dynamic Rules, MCP, Customer Pricing, Group Rules, Price Storage and activation flows. Representative high-fan-out methods include `get_top_parent_account`, `tofloat`, `get_user_group`, `codematrix_b2b_wc_get_price_to_display`, `get_woocs_price`, `get_applicable_rules`, `clear_caches_transients` and `use_wpml_cache`.

The four WPML callback methods were renamed in the 2026-12-31 pass to `codematrix_b2b_sync_wpml_product_meta_change`, `codematrix_b2b_sync_wpml_product_meta`, `codematrix_b2b_sync_wpml_variation_meta` and `codematrix_b2b_sync_wpml_completed_translation`. Their registrations in `includes/class-b2bking.php` and internal calls in this helper were updated. The WordPress/WPML hook names, priorities, accepted arguments, and the existing `b2bking_sync_wpml_product_meta` filter contract were preserved. A focused naming test now asserts the new declarations and registration references. The remaining 104 shared helper methods still require cross-class consumer and return/data mapping before renaming.

The next shared-method audit reviewed `get_top_parent_account` and `tofloat` without renaming either. `get_top_parent_account` is declared `public static` on `B2bking_Globalhelper`; the global `b2bking()` accessor returns `B2bking_Globalhelper::init()`, so calls through `b2bking()->get_top_parent_account(...)` are calls to the helper singleton. Its consumers include the helper itself and the main `B2bking` class, with additional call sites requiring a complete repository-wide consumer inventory before any rename. `tofloat` is likewise declared `public static` on the helper and is called across the main `B2bking`, Admin, Public and Dynamic Rules classes. Its second argument is not merely decorative: at least one Public call supplies `4`, allowing precision above the WooCommerce rounding precision. The method also reads the `b2bking_rounding_precision` filter and `woocommerce_price_num_decimals` option. These are shared pricing semantics, so the method remains unchanged until all consumers and compatibility surfaces are inventoried. No method declaration, call site, hook, filter, option, or stored key was changed in this audit.


## 18. Admin class — callback map and unresolved helper methods (2026-12-30)

Reviewed `admin/class-b2bking-admin.php`: **171 class-level methods**.

- Found **143 distinct methods** referenced in callable arrays using `$this` (156 occurrences). These are admin hooks, menu/page callbacks, metabox render/save callbacks, user/order/product callbacks and AJAX handlers.
- Their PHP names are product-owned callback linkage and are renamed with all registrations/consumers. Preserve actual WordPress hook/action/filter names, capability/nonce checks, argument counts and data semantics. Rename product-owned CPT slugs, metabox IDs, screen IDs, AJAX action suffixes and persisted key names; migrate CodeMatrix data only if necessary.
- **0 remaining methods** from this Admin no-callable-array inventory remain unmapped; all previously listed methods now have CodeMatrix-prefixed declarations and synchronized direct consumers. Other class methods still require independent review.

The three nested PHP functions `error_handler`, `sortCategories` and `bkmoveElement` are not class methods and are covered by the separate procedural-function inventory in section 14. This review also includes the earlier MCP correction: all four static MCP fallback calls now target the current Admin post-type registration methods.

No production code was changed in this review. The 27-method set is a consumer-navigation list, not a claim that all entries are private or safe to rename.


## 19. Settings class — Settings API callbacks and internal rendering helpers (2026-12-30)

Reviewed `admin/class-b2bking-settings.php`: **162 class-level methods**.

- **102 distinct methods** appear in callable arrays using `$this` (102 occurrences). They are predominantly WordPress Settings API field-render callbacks registered by `register_all_settings()`. Their PHP names are callback linkage; rename product-owned settings group names, option IDs, field IDs and section IDs; preserve sanitization behavior and rendered field value semantics.
- **60 methods** have no callable-array reference in this class. This set includes `register_all_settings`, setting-description renderers invoked while assembling fields, page/tab rendering helpers, `codematrix_b2b_is_active_tab`, `mask_email` and `render_settings_page_content`. The initialization method is reached from the Admin settings initialization flow; page rendering is reached from the Admin settings page renderer. These are internal cross-class/helper relationships, not independent WordPress hook names.
- The previously renamed `codematrix_b2b_render_registration_roles_dropdown_setting_content` remains a Settings API field callback. Its callback reference is current; the field ID and stored option key have not yet been migrated and remain product-owned naming targets.

Rename product-owned setting IDs, option keys, setting group/section identifiers and field IDs together with their registrations and any required CodeMatrix data migration. Preserve sanitization and value semantics, not B2BKing key names. Callback method names also receive the CodeMatrix prefix. The 60 non-callback methods need direct-call mapping before rename decisions. No production code was changed in this review.


## 20. Public class — callback map and unresolved helper methods (2026-12-30)

Reviewed `public/class-b2bking-public.php`: **219 class-level PHP methods**.

- **199 distinct methods** are referenced through callable arrays using `$this` (267 occurrences). These cover frontend hooks/filters, product-owned shortcodes, WooCommerce cart/checkout/order callbacks, Store API/REST visibility integration, registration and account endpoints, pricing/stock behavior, and third-party theme/plugin integrations.
- Preserve actual WordPress/WooCommerce hook names, Store API contracts, third-party integration contracts, accepted arguments and callback signatures. Rename product-owned shortcode tags, endpoint/query-var names, AJAX action suffixes, custom metadata keys and all PHP callback methods with their consumers.
- **0 remaining methods** from this Public no-callable-array inventory remain unmapped. Five actual legacy methods were renamed in pass 35; four names that appeared unprefixed under substring matching were already `codematrix_b2b_*` methods.

Four nested PHP global functions in this file (`add_price_suffix`, `add_price_suffixtwo`, `buildCategoryHierarchy`, `flattenCategoryHierarchy`) are tracked separately in section 14. The three commented-out method-shaped declarations are not executable. Two inline JavaScript functions are tracked by the JS naming audit.

No production code was changed in this review. The 19-method list is a consumer-navigation set, not an assertion that these methods are safe to rename.


## 21. Consumer audit correction — AJAX admin page renderer dispatch (2026-12-30)

A second repository consumer scan found six stale static calls in `B2bking::b2bking_get_page_content()` (`includes/class-b2bking.php`). The Admin renderer methods had already been renamed, but AJAX navigation still called their legacy names. This caused real HTTP 500 responses when navigating to Reports and Customers; the runtime browser traces recorded:

- `B2bking_Admin::b2bking_reports_page_content()` — undefined method;
- `B2bking_Admin::b2bking_customers_page_content()` — undefined method.

Corrected all six dispatch branches, not only the two observed failures:

- `groups` → `codematrix_b2b_render_groups_page`;
- `b2c_users` → `codematrix_b2b_render_b2c_users_page`;
- `logged_out_users` → `codematrix_b2b_render_logged_out_users_page`;
- `reports` → `codematrix_b2b_render_reports_page`;
- `customers` → `codematrix_b2b_render_customers_page`;
- `tools` → `codematrix_b2b_render_tools_page`.

Added `tests/js/admin-ajax-page-renderer-methods.test.js` to verify each current Admin declaration, the matching AJAX dispatch call, and the absence of the old static call. This is a consumer-reference fix; no additional method rename was performed. The first runtime smoke was failed on both PHP 8.2 and PHP 8.5. After the six dispatch calls were corrected, a fresh runtime run passed on PHP 8.2 and PHP 8.5 (run `52763565990`). Static checks for the dedicated regression test also passed (run `52763599875`).


## 22. PRO modules — Group Rules, Price Storage and Registration Files callback counts (2026-12-30)

A per-method callable-reference scan was completed for three high-impact modules. It distinguishes explicit callback arrays, dynamic callback construction and file-level module bootstraps.

| Class / file | Class methods | Registered/lifecycle callback methods | Bootstrap | Remaining internal/service methods |
|---|---:|---|---|---:|
| `B2BKing_Group_Rules_Pro` — `modules/group-rules/class-group-rules-pro.php` | 80 | 28 explicit instance callback methods; `on_plugin_deactivation` is additionally invoked by the root plugin's `register_deactivation_hook` closure | `get_instance()` singleton | 49 |
| `B2bking_Price_Storage` — `modules/price-storage/class-b2bking-price-storage.php` | 45 | 18 explicit static callback methods covering WP metadata, multisite, WooCommerce REST/import and product lifecycle hooks | `B2bking_Price_Storage::init()` called at the end of its own file | 26 |
| `B2bking_Registration_Files` — `modules/registration-files/class-b2bking-registration-files.php` | 99 | 15 explicit static callback methods plus three dynamically constructed AJAX callbacks: `ajax_status`, `ajax_start`, `ajax_run_step` | `B2bking_Registration_Files::init()` called at the end of its own file | 80 |

**Group Rules contracts:** preserve WooCommerce order-lifecycle hook selection for HPOS versus Legacy storage and order-index behavior; rename the custom applied-rule hook, cron hook ID, AJAX action suffixes, CPT/meta identifiers and product-owned callback methods. Preserve recurrence semantics. `on_plugin_deactivation` is a lifecycle callback even though it is not in a callable array inside the class.

**Price Storage contracts:** preserve WordPress/WooCommerce hook identifiers, priorities, accepted-argument counts, metadata queue semantics, REST/import null-delete behavior and multisite cleanup behavior; rename product-owned custom hooks and branded table/meta identifiers as part of the schema layer. `init` is a product bootstrap method and is renamed, not a third-party callback.

**Registration Files contracts:** rename the product-owned CPT slug, custom download filter, tick/watchdog/cleanup hook IDs, dynamically built AJAX action suffixes, admin-post action and branded URL path segments. Preserve token security, encryption/storage semantics and cleanup behavior. Dynamic AJAX methods must not be misclassified as private helpers simply because their callback arrays are built from `'ajax_' . $action`.

No production code was changed in this review. Internal methods remain candidates only after complete direct-consumer and persistence-contract mapping.


## 23. Dynamic Rules Pro module — admin/AJAX callbacks and internal methods (2026-12-30)

Reviewed `modules/dynamic-rules/class-dynamic-rules-pro.php`: **27 class-level methods**.

**12 methods are registered callbacks:**
- Admin lifecycle: `register_admin_menu`, `enqueue_scripts`;
- submenu page renderers: `dynamic_rules_pro_page_content`, `dynamic_rule_pro_editor_page_content`;
- AJAX handlers: `ajax_load_rules`, `ajax_toggle_status`, `ajax_delete_rule`, `ajax_update_order`, `ajax_save_rule`, `ajax_bulk_enable`, `ajax_bulk_disable`, `ajax_bulk_delete`.

Rename product-owned admin parent/menu/page slugs, all eight AJAX action suffixes, rule CPT/meta identifiers and product-owned callback method names. Preserve capability filters, nonce/authorization checks, request/response semantics and ordering behavior; update constructor registrations and submenu callback arrays.

The other **15 methods** comprise singleton/constructor, private metadata transaction helpers `persist_rule_meta` and `restore_rule_meta_snapshot`, ID validation helpers, rule-condition/display formatters and WPML item expansion. These are plugin-internal methods, but direct call graphs and metadata contracts must be reviewed before renaming.

No production code was changed in this review.


## Naming pass 18 — remaining CPT registration callbacks

Renamed the two remaining product-owned CPT registration methods in `admin/class-b2bking-admin.php`:
- `b2bking_register_post_type_group_rules()` → `codematrix_b2b_register_post_type_group_rules()`
- `b2bking_register_post_type_quote_field()` → `codematrix_b2b_register_post_type_quote_field()`

Updated the matching `init` callback registrations in the same class. A targeted scan across active PHP and JS files found no additional consumers. The dedicated CPT regression test was expanded to include both methods and its Activator fixture path was corrected from the nonexistent single-`b` filename to `includes/class-b2bking-activator.php`. CPT slugs and REST bases were not changed.


## 24. Group Rules Admin callback naming correction (2026-12-30)

The five product-owned Group Rules Admin callback methods were moved to the CodeMatrix namespace with their callback registrations:
- `b2bking_group_rules_metaboxes` → `codematrix_b2b_group_rules_metaboxes`
- `b2bking_grule_details_metabox_content` → `codematrix_b2b_grule_details_metabox_content`
- `b2bking_save_group_rules_metaboxes` → `codematrix_b2b_save_group_rules_metaboxes`
- `b2bking_add_columns_grule_menu` → `codematrix_b2b_add_columns_grule_menu`
- `b2bking_columns_grule_data` → `codematrix_b2b_columns_grule_data`

The callback scan covered the Admin class, Group Rules module PHP, Admin JS, related tests and runtime fixtures. No consumer outside the Admin class was found. WordPress hook names, CPT slugs and stored metadata remain unchanged.

## 25. Admin callback naming corrections — content types and orders (2026-12-30)

The Custom Field, Quote Field, Offer and Conversation Admin callback groups were renamed to the CodeMatrix namespace, including all matching hook registrations. The Custom Field, Offer and Conversation save references in the metabox security test were updated. Five order/billing callback methods were renamed across Admin and Public, including the shared billing-fields method in both classes. Five order-meta callback/helper methods were renamed with their internal calls and callback arrays.

Consumer scans found no direct consumers outside the relevant Admin class, except the shared billing-fields callback in Public. Platform hooks, CPT slugs, REST bases, the custom order-columns filter and persisted metadata were left unchanged. Dedicated tests were added for each group.

## 26. User-group, common Admin and metabox helper naming corrections (2026-12-30)

Renamed four user-group filter/bulk-action methods, five common Admin callbacks and five metabox transport/security helpers to the CodeMatrix namespace. Updated all in-class callback arrays and calls. Updated the existing user-group bulk-save, Admin script-declaration and metabox security tests where they directly referenced the old method names or used them as section delimiters. Dedicated regression tests cover all three groups.

The callback names are product-owned; WordPress hooks such as `admin_menu`, `in_admin_header`, `admin_head`, `edit_form_top` and `save_post` were preserved. Nonce actions, capabilities, request validation and persistence semantics were not changed.

## 27. Visibility and offer/user-list method naming corrections (2026-12-30)

Renamed four Admin visibility methods and one Core visibility query callback to `codematrix_b2b_*`. Updated declarations, internal calls and hooks. Preserved the WPML filter identifiers, metabox DOM identifier and WordPress hooks. The consumer scan identified one missed Page Visibility callback on the first pass; it was fixed in a follow-up commit and explicitly covered by the regression test.

Renamed five Offer/user-list methods in Admin and Public. The offer-hiding callback is declared separately in both classes and both registrations now use the CodeMatrix method name. Other callbacks cover the system-product row notice, conversation search, sortable user columns and user-list ordering. Platform hook names were preserved. Dedicated regression tests were added for both groups.


## 28. Rule calculation helper consumer correction (2026-12-30)

The Admin helper methods `codematrix_b2b_append_saved_rule_terms`, `codematrix_b2b_calculate_rule_numbers_database`, `codematrix_b2b_refresh_minmaxmultiple_rules_products`, `codematrix_b2b_build_minmaxmultiple_products_string` and `codematrix_b2b_get_all_products_in_category_list` were renamed to their `codematrix_b2b_*` equivalents. The static `calculate_rule_numbers_database` method has cross-class callers in Core, Global Helper and Dynamic Rules, plus a runtime smoke fixture; all callers were synchronized.

The earlier 27-method no-callable-array inventory above is historical. Its entries for metabox security, order-meta, visibility synchronization and these rule helpers now use their current CodeMatrix names; remaining entries still require direct-call mapping before any rename.

## 29. Admin CRM/category helper naming correction (2026-12-30)

Renamed `b2bking_get_all_categories_and_children`, `b2bking_show_user_meta_profile_demo`, `set_offer_credit_visible`, `b2bking_get_crm_rule_type_label` and `b2bking_get_crm_rule_howmuch` to `codematrix_b2b_*` methods. Their consumers were confined to Admin. Added a dedicated regression test.

The direct-call inventory for Admin now has nine remaining methods without callable-array references that still need mapping before renaming: `b2bking_get_crm_rule_edit_url`, `b2bking_crm_add_rule_ids`, `b2bking_get_crm_rule_match_labels`, `b2bking_get_crm_replace_quote_rules`, `b2bking_get_crm_customer_rules`, `b2bking_render_crm_panel`, `b2bking_get_dashboard_data`, `get_header_bar`, and `get_global_admin_script_dependencies`.

## 30. CRM rule helper consumer correction (2026-12-30)

Renamed the five Admin-only CRM rule helper methods to `codematrix_b2b_*` and updated their direct in-class consumers. The remaining Admin methods from the no-callable-array inventory are now four: `b2bking_render_crm_panel`, `b2bking_get_dashboard_data`, `get_header_bar`, and `get_global_admin_script_dependencies`. These still require consumer mapping before renaming.

## 31. Admin direct-call inventory closed (2026-12-30)

Renamed the final four Admin methods without callable-array references: `b2bking_render_crm_panel`, `b2bking_get_dashboard_data`, `get_header_bar`, and `get_global_admin_script_dependencies`. Updated Admin internal calls, Core static consumers, CRM panel/order-count test section markers, script dependency tests and the runtime ReflectionMethod fixture.

The Admin no-callable-array direct-call inventory is now closed: **0 remaining methods** from the previous list require mapping before renaming. This does not mean every method in every class has been migrated; remaining class methods still need their own consumer and framework-override review.

## 32. Public offer/account method consumer correction (2026-12-30)

Renamed the Public/Core/Global Helper offer-product integration method, the Public/Core offer-in-cart and user-list methods, and the Public static custom/account endpoint methods. Updated the Core static endpoint calls and the runtime smoke fixture. Added a regression test covering all declarations and cross-class consumers.

The Public no-callable-array inventory now has **14 remaining methods** to map: `b2bking_tiered_range_price_will_be_replaced`, `b2bking_get_tiered_quantity_grid`, `b2bking_get_tiered_quantity_start`, `b2bking_get_tiered_quantity_range`, `b2bking_format_tiered_quantity`, `b2bking_approval_pending_frontend_text`, `b2bking_registration_file_upload_failed_notice`, `b2bking_internal_bulkorder_shortcode`, `get_all_subaccounts`, `b2bking_init_set_excluded_categories`, `check_user_is_agent_with_access`, `get_current_agent_id`, `dynamic_replace_prices_with_quotes`, and `dynamic_rename_purchase_order_method`.

## 33. Tiered pricing helper consumer correction (2026-12-30)

Renamed five Public tiered-pricing helpers to `codematrix_b2b_*` and updated their internal calls. Updated the single direct test reference in `tests/js/tiered-pricing-utils.test.js` and added a dedicated naming test. The Public no-callable-array inventory now has **9 remaining methods** to map: `b2bking_approval_pending_frontend_text`, `b2bking_registration_file_upload_failed_notice`, `b2bking_internal_bulkorder_shortcode`, `get_all_subaccounts`, `b2bking_init_set_excluded_categories`, `check_user_is_agent_with_access`, `get_current_agent_id`, `dynamic_replace_prices_with_quotes`, and `dynamic_rename_purchase_order_method`.

## 34. Public account and registration helper consumer correction (2026-12-30)

Renamed five Public helpers to `codematrix_b2b_*`, including the subaccount listing helper. Updated Core's direct subaccount calls and added regression coverage. The Public no-callable-array inventory now has **4 remaining methods** to map: `check_user_is_agent_with_access`, `get_current_agent_id`, `dynamic_replace_prices_with_quotes`, and `dynamic_rename_purchase_order_method`.

## 26. Public registration, bulk-order and agent helper naming (2026-12-30)

Four Public methods were renamed to `codematrix_b2b_*`: approval-pending message, registration file-upload failure notice, internal bulk-order shortcode renderer, and excluded-category initializer. All direct calls and the initializer callback registration were updated. Public shortcode tags and the custom upload-failure action were preserved.

Three duplicated helpers were renamed in both Public and Core: agent access check, current agent ID, and dynamic price replacement. The Public-only purchase-order rename helper was also renamed with its internal consumers. The already-renamed subaccount traversal helper was verified in both classes. Regression tests cover exact legacy method tokens, declarations and consumer counts.


## Public direct-call inventory exact-token correction (2026-12-30)

The earlier “14 / 9 / 4 remaining” counts were historical checkpoints based on substring matching and were superseded by exact-token consumer mapping. The five tiered-pricing helpers and the five Public account/registration helpers were renamed in their respective passes. Pass 35 then renamed the remaining four actual legacy methods — `check_user_is_agent_with_access`, `get_current_agent_id`, `dynamic_replace_prices_with_quotes`, and `dynamic_rename_purchase_order_method` — with their Public/Core consumers. **Zero remaining methods** from the original Public no-callable-array inventory require renaming or consumer mapping.

## 27. Approval-message Settings callback naming (2026-12-30)

Renamed the six approval-message Settings helpers to `codematrix_b2b_*`, including static defaults, text field descriptions and content renderers. Updated all references in the Settings class. Existing option names and form field names remain unchanged. Added a dedicated regression test.

## 35. Core direct-call inventory — first verified batch (2026-12-30)

Renamed five Core-only helpers: tax display override, gateway fee add/remove, order-pay renderer, and hidden-product sitemap lookup. Updated all direct calls and added a regression test. Exact-token verification of the original 31-method inventory found seven methods already CodeMatrix-prefixed before this work and five actual legacy methods renamed in this batch. **19 unprefixed methods remain** and still require direct-call/cross-class mapping: `b2bking_get_edit_post_type_page`, `b2bking_price_is_already_formatted`, `b2bking_is_login_page`, `b2bking_quote_turnstile_required`, `b2bking_validate_quote_ticket`, `b2bking_coupon_value_features_apply`, `b2bking_coupon_is_loading_for_subscription_cart`, `b2bking_destroy_account_sessions`, `b2bking_send_feedback`, `b2bking_tiered_pricing_calculate_value`, `get_visibility_set_transient`, `b2bking_direct_update_product_stock`, `b2bking_update_product_stock`, `b2bking_get_quantity_in_cart`, `b2bking_get_stock_quantity_addable_self`, `b2bking_increase_stock_levels`, `b2bking_reduce_stock_levels`, `b2bking_trigger_stock_change_notifications`, and `get_visibility_set_transient_live`.

## 36. Core page and quote helper consumer correction (2026-12-30)

Renamed five Core direct-call helpers and updated their in-class calls. Updated `tests/js/quote-turnstile-ticket.test.js` and added a dedicated method-naming test. The Core no-callable-array inventory now has **14 remaining unprefixed methods** to map: `b2bking_coupon_value_features_apply`, `b2bking_coupon_is_loading_for_subscription_cart`, `b2bking_destroy_account_sessions`, `b2bking_send_feedback`, `b2bking_tiered_pricing_calculate_value`, `get_visibility_set_transient`, `b2bking_direct_update_product_stock`, `b2bking_update_product_stock`, `b2bking_get_quantity_in_cart`, `b2bking_get_stock_quantity_addable_self`, `b2bking_increase_stock_levels`, `b2bking_reduce_stock_levels`, `b2bking_trigger_stock_change_notifications`, and `get_visibility_set_transient_live`.

## 28. Dashboard and remaining Admin callback method naming (2026-12-30)

The dashboard page renderer was renamed and its Admin callback/Core static consumer synchronized. Nine Admin how-to notice callbacks were renamed; their HTML CSS classes and dismissal metadata were preserved. Nine further Admin callback methods were renamed with their registrations and the price-import runtime/test references updated. The system-product release admin-post action and nonce identifiers remain unchanged, separate from the renamed PHP callback.

The active `admin/class-b2bking-admin.php` class now has zero PHP method declarations beginning with the old `b2bking_*` prefix. This declaration check is scoped to the active class and does not imply that all other product identifiers or every class in the plugin have been migrated.

## 37. Core coupon/account helper consumer correction (2026-12-30)

Renamed five Core-only helpers to `codematrix_b2b_*` and updated their direct in-class calls. The subscription-cart detection helper still checks the original WooCommerce Subscriptions actions. The Core no-callable-array inventory now has **9 remaining unprefixed methods**: `get_visibility_set_transient`, `b2bking_direct_update_product_stock`, `b2bking_update_product_stock`, `b2bking_get_quantity_in_cart`, `b2bking_get_stock_quantity_addable_self`, `b2bking_increase_stock_levels`, `b2bking_reduce_stock_levels`, `b2bking_trigger_stock_change_notifications`, and `get_visibility_set_transient_live`.


## 38. Core no-callable-array inventory closed (2026-12-30)

Renamed the final nine Core stock/visibility methods to `codematrix_b2b_*` and updated their direct in-class calls. Added a regression test that verifies the method declarations and preserves WooCommerce stock lifecycle hooks.

The original Core no-callable-array inventory is now closed: **0 remaining unprefixed methods** from the 31-method list. Seven were already CodeMatrix-prefixed, and the remaining 24 were renamed in the verified passes. This closure applies only to the direct-call inventory; other Core methods and all other classes still require their own review.


## Persisted option key correction (2026-12-30)

A source-diff audit identified a collateral change caused by replacing the method name `b2bking_account_endpoints` as a raw substring: the separate option key `b2bking_account_endpoints_flushed` was unintentionally rewritten in Core and Global Helper. This was corrected by restoring the original key in `get_option`, `update_option` and `delete_option`. The method rename remains; the option key is intentionally unchanged until a separately designed migration. Regression coverage now asserts the original key and rejects `codematrix_b2b_account_endpoints_flushed`.


## 39. Shared Global Helper `get_user_group` consumer audit (2027-01-01)

Audited the `get_user_group` declaration and direct consumers across the active Core, Admin, Public, Dynamic Rules, Customer Pricing, Group Rules and MCP components.

The method is declared as a public static method on `B2bking_Globalhelper` and is exposed through the `b2bking()` helper accessor. It returns the user-group value from user meta. Its behavior includes the `b2bking_group_key_name` filter, whose default remains the persisted meta key `b2bking_customergroup`; calls without an explicit user ID resolve the current user. These are compatibility contracts, not method-name fragments, and must remain unchanged.

Direct call-site inventory in the audited active files:
- Global Helper: 6 calls (plus the declaration).
- Core: 24 calls.
- Admin: 7 calls.
- Public: 44 calls.
- Dynamic Rules: 31 calls.
- Customer Pricing: 1 call.
- Group Rules: 1 call.
- MCP: 5 calls.

The method is therefore a widely shared service accessor, not a local helper. Consumers cover pricing, group-rule evaluation, user/account administration, subaccount group synchronization and MCP operations. The separate `get_user_group_name` method was observed beside the declaration but was not included in this method's call count.

**No method rename was performed.** The direct inventory across the listed active components is established, but this method's public service surface and any integrations outside the repository still need to be considered before changing its callable name. The filter name and stored user-meta key must not be renamed as part of a PHP method migration.


## 40. Shared Global Helper `get_applicable_rules` consumer audit (2027-01-01)

Audited the declaration and direct consumers in the active Global Helper, Core, Public and Dynamic Rules classes, plus the main Pro module/component files for customer pricing, group rules, dynamic rules, price storage, MCP and dynamic-rule conditions.

Direct call-site inventory in the audited active files:
- Global Helper: 6 calls (plus the declaration).
- Core: 5 calls.
- Public: 14 calls.
- Dynamic Rules: 14 calls.
- Admin, Customer Pricing, Group Rules, Pro Dynamic Rules, Price Storage and MCP: no direct calls found in the inspected files.

The method is a shared rule-resolution service. Its callers request different rule types, including `quotes_products`, `discount_everywhere`, `tiered_price`, `hidden_price`, `fixed_price`, `info_table`, `discount`, `bogo_discount`, `unpurchasable`, `required_multiple` and `minmax`. It resolves the current user's top-level account and group, builds user/group applicability, and uses shared cached rule data before resolving product applicability.

Compatibility surfaces observed in the method body include:
- Filters `b2bking_product_has_quote` and `b2bking_product_does_not_have_quote` for quote overrides.
- Filter `b2bking_user_applicable_rules_threshold` for the strategy threshold.
- Filter `b2bking_dynamic_rules_taxonomy_option` for the tag taxonomy.
- Filter `b2bking_products_excluding_rules_do_not_apply_to_variations` for variation handling.
- Existing `b2bking_*` option, post-meta and global-data cache identifiers, which are persisted/runtime data contracts rather than PHP method names.

The return contract is not a simple list in all cases: the method can return `'norules'`, quote override values, or the calculated rule IDs. The `$rule_type` argument controls the rule family and the optional product ID controls product applicability.

**No method rename was performed.** Although the direct in-repository call sites are mapped in the inspected active classes, the method is a public shared service and its return/cache/filter contracts need to remain intact. The filter names, persisted option/meta keys and cache identifiers must not be mechanically renamed with the PHP method.


## 41. Shared Global Helper `clear_caches_transients` consumer audit (2027-01-01)

Audited the method declaration and direct consumers in the active Core, Admin, Public and Dynamic Rules classes.

Direct call-site inventory in the audited active files:
- Core: 17 calls.
- Admin: 15 calls.
- Public: 3 calls.
- Dynamic Rules: no direct calls.

The method accepts an optional user ID. With a valid user ID, it clears user-scoped transient data for the target account and, when parent-account equivalence is enabled, the related parent/subaccount tree. It also accounts for WPML language suffixes. This scoped path clears `b2bking_global_data`, resets the in-memory `$b2bking_data` array and returns without performing a full object-cache flush.

Without a user ID, or when the split-transient strategy requires the global path, the method deletes matching B2BKing transients, clears the current top-level account's AJAX-visibility transient, optionally flushes the WordPress object cache, and removes dashboard cache entries. Both paths mark commission and dynamic rules as changed and set the shutdown-write guard so stale in-memory global data is not written back.

Compatibility contracts observed in the implementation:
- Filter `b2bking_split_data_transients` selects the split-transient behavior.
- Filter `b2bking_flush_cache_wp` controls the global `wp_cache_flush()` call.
- Option keys `b2bking_commission_rules_have_changed`, `b2bking_dynamic_rules_have_changed`, `b2bking_enable_parent_account_equivalence` and `b2bking_account_endpoints_flushed` are persisted settings/state and must remain unchanged.
- Existing transient names, including the user AJAX-visibility, category exclusion, quote replacement, search and block billing-field keys, are runtime cache contracts.
- WPML integration uses its existing language filters and `icl_sitepress_settings`; these are not method identifiers.

**No method rename was performed.** The direct consumers in the four inspected active classes are mapped, but the method is a shared public service and may be called by integrations outside the inspected files. Any future callable-name migration must preserve its optional-argument semantics, scoped/global clearing distinction, filters, persisted option keys and transient identifiers.


## 42. Shared Global Helper `use_wpml_cache` consumer audit (2027-01-01)

Audited the method declaration and direct consumers in the active Global Helper, Core, Admin, Settings, Public and Dynamic Rules files.

Direct call-site inventory in the inspected active files:
- Core: 17 calls.
- Public: 16 calls.
- Admin: no direct calls.
- Settings: no direct calls.
- Dynamic Rules: no direct calls.
- Global Helper: declaration only; no internal call sites.

The method returns a boolean. It enables WPML-specific cache handling only when the `ICL_LANGUAGE_NAME_EN` constant exists, the `wpml_current_language` filter returns a language code, and `wpml_translated_language_name` maps that code to a non-empty English language name equal to the constant. If any condition fails, it returns `false`.

Consumers use this result to decide whether to add language suffixes to cache keys or to take the non-WPML cache path. The method is therefore a shared cache-strategy predicate, not a cache-clearing routine.

Compatibility contracts:
- The WPML constant `ICL_LANGUAGE_NAME_EN` is read as supplied by WPML.
- Filters `wpml_current_language` and `wpml_translated_language_name` are external WPML integration points and must retain their exact names and argument behavior.
- The boolean return contract must remain unchanged; callers branch directly on its truth value.
- No B2BKing option, transient or stored data key is defined by this method itself.

**No method rename was performed.** The inspected Core and Public call sites are mapped, but the callable is public on the shared Global Helper and may be used by third-party code. A future rename must update all 33 inspected direct calls and preserve the WPML validation and boolean semantics. The repository-wide external consumer surface has not been independently proven exhaustive.


## 43. Shared Global Helper `get_all_rules` consumer audit (2027-01-01)

Audited the declaration and searched the active Core, Admin, Public and Dynamic Rules classes, the Global Helper itself, the main Pro module classes (Customer Pricing, Dynamic Rules, Group Rules, Price Storage and MCP), Early Access, and the plugin bootstrap for direct calls to `get_all_rules`.

The only exact method-name occurrence found in the inspected active source was the declaration in `B2bking_Globalhelper`. No direct call sites were found in the inspected classes or modules. A similarly named private Group Rules method, `get_all_rules_cached`, is a separate method and is not a consumer of this helper.

The method accepts `$rule_type` (default `all`) and `$user_id` (default `current`). It resolves the current user when requested, converts the account to its top-level parent, reads the user's group, and queries published `b2bking_rule` posts using the stored rule audience fields. The audience query includes group-specific and user-specific assignments, plus the applicable all-registered / B2B / B2C audiences. When a non-`all` rule type is supplied, it filters the resulting IDs by the persisted `b2bking_rule_what` post-meta value. The return value is the resulting array of rule post IDs.

Compatibility contracts:
- The `b2bking_rule` post type and persisted meta keys `b2bking_rule_who_multiple_options`, `b2bking_rule_who`, `b2bking_b2buser` and `b2bking_rule_what` are data contracts and must not be changed as part of PHP method naming.
- The `current` sentinel and default argument values are part of the callable behavior.
- The query depends on `get_top_parent_account()` and `get_user_group()`; their account and group semantics must remain intact.

**No method rename was performed.** No in-repository direct consumers were found in the inspected active files, but the method is public and callable through the shared `b2bking()` accessor. Repository-local absence does not prove that third-party integrations do not call it. Before renaming, check for external usage and decide whether a compatibility alias is required.


## 44. Shared Global Helper `get_global_data` / `set_global_data` cache API audit (2027-01-01)

Audited both paired methods because they read and write the same shared in-memory and transient-backed data structure. Inspected declarations and direct call sites in the active Global Helper, Core, Admin, Settings, Public, Dynamic Rules and plugin bootstrap files.

The inspected files contain 59 direct calls to `get_global_data()` and 51 active direct calls to `set_global_data()`. The latter count excludes the declaration and four commented-out legacy calls. Calls are concentrated in the Global Helper, Core, Public and Dynamic Rules classes; no direct calls were found in the inspected Admin, Settings or bootstrap files.

The getter supports four access shapes: whole cache, top-level key, key plus product ID, key plus user ID, and key plus both product and user IDs. It lazily loads the global cache from the `b2bking_global_data` transient, or a single key from `b2bking_global_data_{key}` when the `b2bking_split_data_transients` filter enables split mode. It returns the selected value or `false` when the requested path is absent. The setter mirrors the same key/product/user nesting, marks the shared data dirty, and in split mode tracks dirty keys so shutdown persistence can update only affected transients.

Compatibility contracts:
- Both methods are public on `B2bking_Globalhelper` and called through the global `b2bking()` accessor. Their callable names are therefore potentially used by third-party integrations.
- Preserve argument order and the distinction between `false` and numeric/string IDs. The optional product and user scopes determine the exact cache-array shape.
- Preserve the `b2bking_split_data_transients` filter and its boolean behavior.
- Cache identifiers passed as `$requested` (including `b2bking_*` keys and `custom_set_price`) are runtime data contracts. Do not rename them as part of PHP method naming.
- Preserve the transient identifiers `b2bking_global_data` and `b2bking_global_data_{key}`, the global cache state and dirty-key coordination used by shutdown persistence.

**No method rename was performed.** These are high-fan-out shared cache APIs with paired readers and writers. A rename must update all in-repository consumers together and separately account for third-party code using `b2bking()->get_global_data()` or `b2bking()->set_global_data()`. The inspected file set is not proof that no external consumer exists.


## 45. Shared Global Helper `set_global_data_update` shutdown persistence audit (2027-01-01)

Audited the declaration, all direct references in the active Core, Admin, Settings, Public, Dynamic Rules and bootstrap files, and the Core registration that invokes the method.

Only one in-repository direct call was found outside the declaration: the Core registers an anonymous callback on WordPress `shutdown`, and that callback calls `b2bking()->set_global_data_update()`. No other direct calls were found in the inspected active files. The method is not itself registered as a named WordPress callback; the registered callback is anonymous.

The method persists the shared global cache only when data exists and the dirty flag is true. It first honors the stale-write guard set by cache-clearing logic and returns without persisting when that guard is active. In split-transient mode, it writes only keys tracked in the dirty-key registry, skipping the request-local `custom_set_price` marker. In normal mode, it writes the cache to `b2bking_global_data` after removing that marker. Persisted transients use a 30-day lifetime.

Compatibility contracts:
- The method is public on `B2bking_Globalhelper` and is invoked through `b2bking()`; external code could call it even though only one internal call site was found.
- Preserve the WordPress `shutdown` timing and the anonymous callback behavior in Core.
- Preserve coordination with the global dirty flag, dirty-key registry and stale-write guard; changing this method in isolation could cause cleared or stale cache data to be written back.
- Preserve the `b2bking_split_data_transients` filter and transient identifiers `b2bking_global_data` / `b2bking_global_data_{key}`.
- The `custom_set_price` key is deliberately request-local and must remain excluded from persisted cache data.

**No method rename was performed.** The method has low internal call-site count but is a public persistence endpoint coupled to both cache setter/getter methods and the cache-clearing guard. Any future rename must be coordinated with the shutdown callback and the full cache lifecycle; repository-local call count does not rule out third-party use.


## 46. Shared Global Helper `product_has_quote_rule` consumer audit (2027-01-01)

Audited the declaration and direct references in the active Global Helper, Core, Admin, Settings, Public, Dynamic Rules and bootstrap files.

Seven direct call sites were found, all in `includes/class-b2bking.php`; no direct calls were found in the inspected Admin, Settings, Public, Dynamic Rules or bootstrap files. The Core callers pass both product IDs and a `WC_Product` object, so the accepted input shape is not limited to an integer ID.

The method normalizes a `WC_Product` or `WC_Product_Variation` object to its ID, then delegates to `get_applicable_rules('quotes_products', $product_id)`. It returns `true` when the returned rule structure contains at least one applicable quote rule; otherwise it returns `false`. The result is a boolean predicate used by Core quote-product handling.

Compatibility contracts:
- Preserve support for both product objects and numeric product identifiers; callers currently use both forms.
- Preserve the `quotes_products` rule-type identifier and the delegated `get_applicable_rules()` result interpretation, including its `norules` sentinel and nested rule array.
- The method is public and called through `b2bking()`. Although all seven inspected internal consumers are in Core, external integrations may call it.
- The method itself does not define or write persisted option, post-meta or transient keys; the underlying rule lookup relies on the existing rule/cache contracts documented in the `get_applicable_rules` audit.

**No method rename was performed.** The seven internal consumers are known, but a public method rename still requires an explicit external-compatibility decision and coordinated Core updates.


## 47. Shared Global Helper `is_offer_child` / `populate_offer_child_products` cart-state audit (2027-01-01)

Audited the two methods together because `is_offer_child()` lazily invokes `populate_offer_child_products()` and both read or build the same request-global lookup.

The exact in-repository method call inventory in the active Core, Admin, Settings, Public, Dynamic Rules and bootstrap files found three direct calls to `is_offer_child()`, all in `public/class-b2bking-public.php` (lines 2013, 2044 and 2070). They occur in purchasability filters and make products already present in the cart as offer children purchasable. No other direct calls to either method were found in those inspected files. The only direct call to `populate_offer_child_products()` is the lazy call from `is_offer_child()` itself in the Global Helper.

`populate_offer_child_products()` initializes the global `$b2bking_offer_child_products` lookup only when it is not already an array. If WooCommerce and its cart are available, it iterates the current cart and records a boolean for each cart item's product ID and, when present, variation ID. The boolean is derived from the cart-item field `b2bking_is_offer_child` being exactly `yes`. If the cart is unavailable, it leaves an initialized empty array. Subsequent calls do not rebuild the lookup while the global remains an array.

`is_offer_child($product_id)` ensures that lookup has been populated, then returns the stored boolean for the supplied product ID or `false` when the ID is absent. It does not itself query the cart or mutate cart contents.

Compatibility contracts:
- Preserve the shared global variable name `$b2bking_offer_child_products` and its lazy initialization semantics.
- Preserve the cart-item data key `b2bking_is_offer_child` and the exact `yes` marker. This is cart data, not a PHP method identifier.
- Preserve indexing by both parent product ID and variation ID; public callers pass product IDs returned by WooCommerce product objects.
- Preserve the boolean return contract, including `false` for an unindexed product.
- The three public purchasability call sites depend on this predicate to allow offer-child products through quote and offer purchasability restrictions.

**No method rename was performed.** The internal call graph is small and known in the inspected active files, but both methods are public on the shared Global Helper and may be called by third-party code. Any rename must update the lazy internal call and the three Public callers together, while separately deciding whether compatibility aliases are required.


## 48. Shared Global Helper `user_has_p_in_cart` cart classification audit (2027-01-01)

Audited the method implementation and direct call sites in the active Core, Admin, Settings, Public, Dynamic Rules, bootstrap and inspected Pro module files.

Nine direct calls were found in the inspected active code: four in `includes/class-b2bking.php` and five in `public/class-b2bking-public.php`. Callers pass only the two supported string values, `quote` and `cart`. No direct calls were found in the inspected Admin, Settings, Dynamic Rules, bootstrap or Pro module files.

The method scans the current WooCommerce cart and returns the string `yes` or `no` (not a boolean). It first returns `no` when the WooCommerce function is unavailable or no cart object is available. For each cart item, it uses the variation ID when non-zero, otherwise the product ID. Items marked with cart-item key `b2bking_is_offer_child` equal to `yes` are skipped so offer components do not independently classify the cart.

The configured offer product ID (`b2bking_offer_product_id_setting`) is treated as a regular cart item for the `cart` query and as not a quote item for the `quote` query. Other items are classified through `get_applicable_rules('quotes_products', $current_product_id)`. For `quote`, an item with applicable quote rules makes the result `yes`, except a MarketKing pack product is excluded. For `cart`, an item without quote rules makes the result `yes`; MarketKing pack products are also treated as cart items. The method exits early once a matching item is found.

Callers use the result to configure mutually exclusive quote/cart behavior: quote-only cart restrictions, purchasability filters, checkout redirection and related UI text or purchase-list actions.

Compatibility contracts:
- Preserve the accepted values `quote` and `cart` and the exact string return values `yes` / `no`; callers compare them strictly.
- Preserve variation-first ID selection and the exclusion of offer-child cart items.
- Preserve the configured offer product special case and the MarketKing pack-product integration behavior.
- Preserve the cart item key `b2bking_is_offer_child`, option key `b2bking_offer_product_id_setting` and quote rule type `quotes_products`; these are data/integration contracts, not PHP method names.
- The method is public on the shared Global Helper and is invoked through `b2bking()`. The nine internal call sites are mapped, but external code may also call it.

**No method rename was performed.** Although the internal call graph is bounded in the inspected files, changing the method name without an explicit external-compatibility decision could break third-party integrations. Any rename must update all nine internal callers and preserve the string return contract and cart-classification behavior.


## 49. Shared Global Helper customer-specific product price storage methods audit (2027-01-01)

Audited the four related public methods `get_user_product_prices()`, `set_user_product_prices()`, `get_user_product_tiers()` and `set_user_product_tiers()` together because they implement one customer/product metadata storage contract. The direct-call scan covered 20 active PHP files: the plugin bootstrap, Core, Global Helper, Admin, Settings, Public, Dynamic Rules, MCP, Customer Pricing, Price Storage, Early Access, payment gateways and selected Blocks integrations. It did not include third-party code or every bundled/vendor/template PHP file.

The inspected internal call sites are:
- `get_user_product_prices()`: 21 calls outside its declaration, across Global Helper, Public, MCP and Customer Pricing.
- `set_user_product_prices()`: 2 calls outside its declaration, in MCP and Customer Pricing.
- `get_user_product_tiers()`: 15 calls outside its declaration, across Core, Global Helper, Public, MCP and Customer Pricing.
- `set_user_product_tiers()`: 2 calls outside its declaration, in MCP and Customer Pricing.

The two getter methods read per-user product post meta. Price getters return an array with `regular` and `sale` values; the tier getter returns the stored tier string/value. The setters normalize submitted price/tier values, write or delete canonical user-ID-based metadata, verify the saved values through the getters and return a boolean persistence result. For legacy records, getters can fall back to user-login-based metadata when the login is not ambiguous. Setters remove a legacy login-based key only after the canonical value is verified.

Compatibility contracts:
- Preserve the exact metadata prefixes `b2bking_regular_price_user_`, `b2bking_sale_price_user_` and `b2bking_product_pricetiers_user_`. These are persisted product metadata keys, not PHP method names.
- Preserve getter result shapes and setter boolean return values. MCP and Customer Pricing use these results to build responses and verify writes.
- Preserve the legacy user-login fallback and the ambiguity guard `codematrix_b2b_has_ambiguous_numeric_user_login()`; changing either could expose another user's metadata or make legacy values unreadable.
- Preserve the existing method argument order and the distinction between an empty value (delete metadata) and a populated value (write metadata).
- MCP checks for setter method existence before performing customer-price writes, so method names are also part of an in-repository capability check.

**No method rename was performed.** These methods form a coupled read/write API with persisted metadata and MCP/Customer Pricing consumers. The call inventory is based on the 20 named active PHP files only; it does not establish absence of other repository or third-party consumers. Any future rename must update the method-existence checks and all consumers together, without changing the stored metadata keys or migration/fallback behavior.


## 50. Global Helper serialization, formatting, request-context and visibility-cache methods audit (2027-01-01)

Audited the following public static methods as related utility groups: `escape_user_choices()`, `unescape_user_choices()`, `format_price_range()`, `convert_date_from_to_range()`, `get_user_application_type()`, `safe_get_queried_object_id()`, `force_purge_caches()`, `check_visibility_cache_integrity()` and `update_visibility_integrity_log()`. The direct-call inventory covered the same 20 active PHP files listed in the customer-price helper audit. It is an in-repository scan of those files, not proof that third-party code does not call these public methods.

### Call-site inventory

- `escape_user_choices()`: 21 internal calls outside its declaration, in Core, Admin, Public, MCP and Blocks checkout-field registration.
- `unescape_user_choices()`: 21 internal calls outside its declaration, in the same five areas.
- `format_price_range()`: 11 calls outside its declaration, in Core, Admin, Public and Dynamic Rules.
- `convert_date_from_to_range()`: no direct call found in the 20 inspected files.
- `get_user_application_type()`: 2 calls in Public.
- `safe_get_queried_object_id()`: 10 calls in Public.
- `force_purge_caches()`: one internal call from `check_visibility_cache_integrity()`; no other direct call found in the inspected files.
- `check_visibility_cache_integrity()`: 9 calls outside its declaration, in Core and Public.
- `update_visibility_integrity_log()`: 9 calls outside its declaration, in Core and Public.

### Contracts and behavior

- The choice escaping pair is order-dependent: `escape_user_choices()` replaces the literal marker `[,]` with a control-character sentinel before comma-delimited parsing; `unescape_user_choices()` restores the literal comma after splitting and supports both a scalar and an array. The two methods must remain behaviorally paired. Do not change the sentinel or the stored custom-field choice representation as part of method naming.
- `format_price_range()` delegates to WooCommerce's `wc_format_price_range()` and removes the screen-reader span from the returned markup. Its output is formatted HTML, not a numeric value.
- `convert_date_from_to_range()` converts a date into a local-time start/end Unix timestamp range using the WordPress timezone. No internal caller was found in the inspected file set; this does not prove the public method is unused by extensions.
- `get_user_application_type()` reads user meta `registration_role_agent` and returns the string `agent` or `customer`. The meta key and return strings are data/behavior contracts.
- `safe_get_queried_object_id()` returns the queried object ID when the global query object is available, otherwise zero. Public consumers use it in request and product-context resolution.
- `force_purge_caches()` invokes common cache actions and conditionally calls APIs exposed by Rocket, W3 Total Cache, LiteSpeed and WP Fastest Cache. Its action names and third-party class/function identifiers are integration contracts, not candidates for PHP method renaming.
- `check_visibility_cache_integrity()` currently exits immediately and returns the supplied product-ID cache unchanged; the older integrity-check implementation below that return is unreachable. Do not describe the dormant code as active behavior. The method still has nine internal call sites.
- `update_visibility_integrity_log()` is active only when `b2bking_use_cache_integrity_checks` is enabled. It records product counts in per-user option keys `b2bking_cache_integrity_log{user_id}`, with a minimum-count threshold controlled by `b2bking_min_expected_products`. These option names and the per-user suffix are persisted data contracts.

**No methods were renamed.** The escape/unescape pair, cache-integrity functions and their consumers have behavioral dependencies that should be preserved. The remaining public utility methods have no demonstrated external compatibility guarantee, so a rename decision requires an explicit compatibility policy and a complete repository-wide reference check first. The call counts above cover the named 20-file active PHP subset only.

## 51. Global Helper marketplace, pricing, VAT, cart, credit and group-rule methods audit (2027-01-01)

Audited the following public Global Helper methods as a related group: `is_marketplace_dashboard()`, `get_tiered_raise_price_val()`, `get_selectable_attributes_count()`, `vies_validation()`, `has_id_in_cart()`, `update_user_credit()`, `get_soap_client()`, `get_tag_id_by_name()` and `get_group_rules()`. Direct call-site checks covered the same 19 active PHP files used in the preceding audit batch (Core, Public, Admin, Settings, dashboard stats, Dynamic Rules, MCP, selected modules, payment gateways, Blocks and bootstrap). This is not a complete scan of every template/vendor file or third-party integration.

### Call-site inventory

- `is_marketplace_dashboard()`: 2 calls in Public, both used to decide whether to enqueue marketplace-related styles.
- `get_tiered_raise_price_val()`: 2 calls in Public, for minimum and maximum product prices.
- `get_selectable_attributes_count()`: 2 calls in Public, in variable-product add-to-cart presentation logic.
- `vies_validation()`: 7 calls outside its declaration: 2 in Core, 4 in Public and 1 in Blocks checkout-field registration.
- `has_id_in_cart()`: 8 calls outside its declaration: 4 in Core and 4 in Public. Callers pass the default `product` type or explicit `category`.
- `update_user_credit()`: no direct call found in the 19 inspected files.
- `get_soap_client()`: one direct call from `vies_validation()`; no other direct call found in the inspected files.
- `get_tag_id_by_name()`: one call in Core, used while checking product-tag rule conditions.
- `get_group_rules()`: 4 calls outside its declaration: 1 in Core and 3 in Public.

### Contracts and behavior

- `is_marketplace_dashboard()` returns `dokan`, `wcfm` or `false`. It only checks marketplace dashboards on non-admin requests and conditionally calls the Dokan and WCFM integration functions. Preserve these return values and optional-integration checks.
- `get_tiered_raise_price_val()` applies a product-specific raise percentage first, invokes the `b2bking_raise_price_final` filter after the raise, then applies the global discount-everywhere percentage. Callers expect a numeric price. Preserve this order and filter contract.
- `get_selectable_attributes_count()` returns zero for a missing/non-variable product and otherwise counts the variable product's variation attributes. Public UI logic compares the result strictly to integer values, including `1`.
- `vies_validation()` returns the VIES validation response object used by Core, Public and Blocks VAT checks. The `b2bking_vies_use_curl` filter selects SOAP or cURL; the SOAP path depends on `get_soap_client()`. Preserve country-code/VAT-number argument order and the response object's `valid` property. The cURL fallback currently sets `CURLOPT_SSL_VERIFYPEER` to false; this is a separate security concern and was not changed in this naming audit.
- `get_soap_client()` constructs a `SoapClient` for the VIES WSDL. The `b2bking_vies_use_https` and `b2bking_vies_client_options` filters are integration contracts. Its only observed internal consumer is `vies_validation()`.
- `has_id_in_cart()` scans WooCommerce cart items and returns a boolean. The default type checks product IDs; `category` checks product category term IDs. Preserve the two accepted type strings and boolean result. Current callers use it to suppress shipping/payment methods based on product/category restrictions.
- `update_user_credit()` updates the persisted user credit history and consumed-balance metadata. It records a `reimburse` operation and subtracts the supplied amount from the consumed balance; positive and negative amounts therefore have opposite effects. The method writes `b2bking_user_credit_history` and `b2bking_user_credit_consumed_balance`. No in-repository caller was found in the inspected files, but the method is public and may be called by external integrations.
- `get_tag_id_by_name()` looks up a `product_tag` term by name and returns its term ID or `false`. Core passes that result into a taxonomy predicate; preserve the false-on-missing behavior.
- `get_group_rules()` queries published `b2bking_grule` posts, keeps only rules whose `b2bking_post_status_enabled` metadata is `1`, then matches `b2bking_rule_agents_who` against `all_groups`, a single `group_{id}` or the normalized values in `b2bking_rule_agents_who_multiple_options`. It returns an array of rule post IDs. Preserve the post type, metadata keys, matching sentinels and array return shape.

**No methods were renamed.** These are public methods exposed through the shared `b2bking()` accessor. The observed call graph is mapped for the inspected files, but public visibility means third-party callers cannot be ruled out. The credit updater has no observed internal call in this subset; that is not evidence that it is unused. The VIES fallback's disabled TLS peer verification was noted but deliberately left outside this naming-only pass.

## 52. Global Helper stock, pricing-rule and WooCommerce Blocks utility audit (2027-01-01)

Audited the following public Global Helper methods together: `fix_stock_status()`, `has_tiered_price_table()`, `has_blocks_cart()`, `has_blocks_checkout()`, `make_clickable()`, `convert_after_date_from_to_range()`, `get_raise_price_percentage()`, `get_discount_everywhere_percentage()` and `get_discount_everywhere_amount()`. Direct-call checks covered the same 19 active PHP files used in the preceding batches. This inventory does not cover every bundled template/vendor file or third-party integration.

### Call-site inventory

- `fix_stock_status()`: 3 calls in Core.
- `has_tiered_price_table()`: 1 call in Public.
- `has_blocks_cart()`: 22 calls in the inspected files: 1 in Public and 21 in Dynamic Rules.
- `has_blocks_checkout()`: no direct call found in the inspected files.
- `make_clickable()`: no direct call found in the inspected files.
- `convert_after_date_from_to_range()`: no direct call found in the inspected files.
- `get_raise_price_percentage()`, `get_discount_everywhere_percentage()` and `get_discount_everywhere_amount()`: no direct call found outside the Global Helper in the inspected files. The first two are called internally by `get_tiered_raise_price_val()`.

### Contracts and behavior

- `fix_stock_status()` reconciles WooCommerce's persisted `_stock`, `_stock_status` and `_backorders` metadata. It can update stock status to `instock`, `outofstock` or `onbackorder`; it does not return a status value. Preserve the exact WooCommerce metadata keys and status strings.
- `has_tiered_price_table()` checks whether the pricing table is enabled for a product and whether any child variation has B2C or current-group tier metadata. It uses the top-level account and the `b2bking_b2b_group_for_pricing` filter. It returns a boolean. Preserve the `b2bking_show_pricing_table`, `b2bking_product_pricetiers_group_b2c` and `b2bking_product_pricetiers_group_{group}` metadata contracts.
- `has_blocks_cart()` and `has_blocks_checkout()` inspect the configured WooCommerce cart/checkout page for the corresponding WooCommerce Blocks block and otherwise inspect the legacy shortcode. Both return booleans. Their checks depend on WooCommerce Blocks' `WC_Blocks_Utils::has_block_in_page()`, page IDs and the legacy shortcodes `woocommerce_cart` / `woocommerce_checkout`.
- `make_clickable()` converts plain HTTP(S) URLs into anchor markup unless the `b2bking_disable_make_clickable` filter disables conversion. It returns the original input unchanged when disabled. No direct consumer was found in the inspected files; retain the filter and HTML output behavior if it is ever changed.
- `convert_after_date_from_to_range()` converts the supplied start date through the current local date into a timestamp range, using WordPress timezone handling. No direct consumer was found in the inspected files; absence here does not rule out extension use.
- `get_raise_price_percentage()` filters applicable `discount_everywhere` rules to raise-price rules and returns the highest configured percentage. `get_discount_everywhere_percentage()` excludes raise-price and fixed-amount rules, then returns the highest percentage. `get_discount_everywhere_amount()` excludes raise-price and percentage rules, then returns the highest fixed amount. These are distinct rule calculations and must not be merged or treated as interchangeable. They rely on `get_applicable_rules()`, rule priority and persisted rule meta including `b2bking_rule_raise_price`, `b2bking_rule_howmuch` and `b2bking_rule_what`.
- The percentage methods are used internally by `get_tiered_raise_price_val()`, which applies the raise first and the discount percentage second. Preserve this order and the `b2bking_raise_price_final` filter documented in section 51.

**No methods were renamed.** The Blocks cart helper has a comparatively high observed call count, while the stock and tier-table helpers have active Core/Public consumers. The pricing percentage methods are coupled to the tiered price calculation. The remaining methods have no observed direct consumers in this inspected subset, but all are public on the shared `b2bking()` accessor; a complete external-compatibility check is still required before any rename.


## 53. Global Helper rule filters, credit display, stock metadata and UI utility methods audit (2027-01-01)

Audited the following public Global Helper methods together: `filter_check_rules_apply_countries_requires()`, `filter_check_rules_apply_meta_value()`, `filter_check_rules_apply_current_user()`, `get_credit_gateway_content()`, `get_stock_val_new()`, `has_notice()`, `duplicate_post()` and `get_icons()`. Direct-call checks covered the same 19 active PHP files listed in the preceding audit batches. This is not a complete scan of every bundled template/vendor file or third-party integration.

### Call-site inventory

- `filter_check_rules_apply_countries_requires()`: 6 calls, all in Public Dynamic Rules tax-exemption processing.
- `filter_check_rules_apply_meta_value()`: 8 calls: 1 in Core, 2 in Public and 5 in Dynamic Rules. The calls use both exact matching and the literal `LIKE` operator.
- `filter_check_rules_apply_current_user()`: 25 calls: 5 in Core, 4 in Public and 16 in Dynamic Rules.
- `get_credit_gateway_content()`: 1 call in the Blocks credit gateway integration, where its HTML is returned as payment fields.
- `get_stock_val_new()`: 10 calls in Core, all related to variable-product B2B stock, backorder and separate-stock values.
- `has_notice()`: 24 calls in Dynamic Rules. Searches also surfaced WooCommerce's separate `wc_has_notice()`; those are not calls to this helper.
- `duplicate_post()`: 1 call in Core, in custom-field duplication.
- `get_icons()`: 9 calls: 4 in Core, 1 in Settings, 3 in Public and 1 in Dynamic Rules.

### Contracts and behavior

- `filter_check_rules_apply_countries_requires()` filters a list of rule post IDs in two stages: first by the current WooCommerce customer country against `b2bking_rule_countries`, then by VAT status against `b2bking_rule_requires`. It uses the top-level account for user VAT metadata and can use the `b2bking_validated_vat_status` cookie when the checkout VAT-validation button is enabled. Preserve the country and VAT matching behavior, the metadata keys and the input/output array-of-rule-IDs shape.
- `filter_check_rules_apply_meta_value()` removes rules whose selected post-meta value does not match the supplied value. The default operator `equal` uses strict equality; `LIKE` uses substring matching. Preserve the operator spelling and default, argument order, strict comparison semantics and returned filtered array.
- `filter_check_rules_apply_current_user()` keeps rules applicable to the current top-level account, its group, all registered users, registered B2B/B2C users, or matching entries in `b2bking_rule_who_multiple_options`. The user/group and audience tokens are persisted rule values. Preserve those tokens and the array return shape; many Core and Dynamic Rules flows depend on this filter.
- `get_credit_gateway_content()` builds and returns an HTML string showing available credit or insufficient credit, based on the top-level account's user credit limit, group limit or configured default, minus consumed balance. It can run during the `b2bking_update_fees` AJAX action even in admin context; otherwise it returns an empty string in admin. Filters `b2bking_credit_gateway_cart_total_for_credit_check` and `b2bking_credit_gateway_available_credit_html` are integration contracts. Preserve the HTML-string return type and the Blocks payment-fields consumer.
- `get_stock_val_new()` reads the requested variation metadata key. If the canonical value is empty, it checks the deprecated key formed by appending `_{variation_id}`; when a legacy value exists, it copies it to the canonical key and blanks the legacy key. This is a one-way data migration performed during read. Preserve the argument order and legacy-key migration; do not rename or rewrite the stored metadata keys as part of method naming.
- `has_notice()` uses the global `$b2bking_notices` array to deduplicate notice text during the request. It returns `true` when the exact text is already present; otherwise it adds the text and returns `false`. Callers use the inverse condition to show a notice only once. Preserve this somewhat non-obvious return polarity and request-global state behavior.
- `duplicate_post()` creates a new post with the source title, slug, status and post type, copies its post metadata and taxonomy terms, updates its menu sort order and returns the new post ID (or zero for an invalid source post). The Core consumer uses it when duplicating custom fields. The helper does not clone every possible post property; do not silently broaden its behavior during a naming change.
- `get_icons()` returns an associative array of SVG strings under the keys `lock`, `login`, `wholesale`, `business` and `custom`. The custom entry is supplied by the `b2bking_custom_icon` filter. Callers consume the named keys for UI output. Preserve the keys, markup and filter contract.

**No methods were renamed.** These helpers are shared public methods with active consumers. In particular, `get_stock_val_new()` performs a legacy metadata migration, `has_notice()` has a strict one-time-display return convention, and the rule filters have broad call graphs. Their existing names and behaviors should remain unchanged until a separate, explicit compatibility decision is made. The call counts above are limited to the inspected 19-file active PHP subset.


## 54. Global Helper offer, backend-order, post-update and min/max/step methods audit (2027-01-01)

Audited `get_offer_quantity_total()`, `get_substitute_user_id()`, `is_manual_backend_order_price()`, `update_sort_order()`, `update_title()`, `update_status()`, `get_product_meta_max()`, `get_product_meta_min()`, `get_product_meta_applies_variations()` and `get_product_meta_step()`. Direct-call inventory is based on the 19 active PHP files used in the preceding batches; it does not establish absence of third-party calls or calls in every template.

### Call-site inventory

- `get_offer_quantity_total()`: 1 call in Public Dynamic Rules.
- `get_substitute_user_id()`: 2 calls, in Core and Public bootstrap paths.
- `is_manual_backend_order_price()`: 3 direct calls in Core, plus 2 calls internally from `get_top_parent_account()` and `get_substitute_user_id()`. One additional Core occurrence is a comment, not an invocation. The method's filter can extend behavior externally.
- `update_sort_order()`: 1 call in Admin and 1 internal call from `duplicate_post()`.
- `update_title()`: 1 call in Core, for custom-field title updates.
- `update_status()`: 1 call in Core, 1 in MCP and 4 in Dynamic Rules; other search hits named `$order->update_status()` are WooCommerce order methods, not this helper.
- `get_product_meta_max()`: 7 calls, all in Public Dynamic Rules.
- `get_product_meta_min()`: 9 calls: 8 in Public Dynamic Rules and 1 in Public.
- `get_product_meta_applies_variations()`: 7 active calls in Public Dynamic Rules; one additional Admin occurrence is a comment describing the forced return.
- `get_product_meta_step()`: 13 calls in Public Dynamic Rules.

### Contracts and behavior

- `get_offer_quantity_total()` totals the quantities of products contained in offer-cart items, multiplying each offer component quantity by the cart item's quantity and subtracting the offer product's own quantity. It uses the configured offer product ID and marketplace integration product IDs. Preserve the cart metadata contract `b2bking_offer_id` / `b2bking_offer_details` and the integer-like total return behavior.
- `get_substitute_user_id()` replaces the supplied user ID with the customer selected in backend order search when manual backend order pricing is active and a customer ID is set. Core and Public use it when preparing user context. Preserve the `b2bking_backend_customer_order_search` user-meta key and the backend-pricing filter contract.
- `is_manual_backend_order_price()` detects the WooCommerce AJAX action `woocommerce_add_order_item`, then passes the boolean through `b2bking_use_customer_pricing_backend_orders`. It is also used by top-level-account and substitute-user resolution. Preserve the action check and filter; the filter is an intentional extension point.
- `update_sort_order()`, `update_title()` and `update_status()` directly update the corresponding `wp_posts` columns (`menu_order`, `post_title`, `post_status`) by post ID through `$wpdb->update()`. Their argument order differs by field but is stable. Keep these as distinct helpers; do not confuse the helper `update_status()` with WooCommerce's `WC_Order::update_status()`.
- `get_product_meta_max()`, `get_product_meta_min()` and `get_product_meta_step()` resolve per-product or per-variation quantity constraints for the current user. They first honor the global disable option, then check B2B group-specific metadata, optionally fall back to B2C metadata through `b2bking_product_minmaxstep_fallback_to_regular`, and apply their respective value filters. Invalid, nonnumeric, non-finite or nonpositive values return `false`; valid values are returned unchanged. Preserve the metadata naming patterns `b2bking_quantity_product_{max|min|step}_{group}` and the existing filters.
- `get_product_meta_applies_variations()` currently returns `true` unconditionally. The previous metadata-based branch below that return is unreachable. Multiple Dynamic Rules call sites depend on the current unconditional behavior. Do not remove the early return or reactivate the old setting logic as part of a naming-only task.

**No methods were renamed.** These methods have active consumers in Core, Admin, Public and MCP. The product quantity methods have a broad Dynamic Rules call graph, and the variation helper is intentionally forced to `true` in the current implementation. Preserve all existing names, argument order, metadata keys and filters pending a separate compatibility decision. Call counts are limited to the inspected active PHP subset.


## 55. Global Helper: locale, product access, visibility and tier formatting

Audited methods: `switch_to_user_locale()`, `restore_locale()`, `wc_get_product_bk()`, `group_has_product()`, `get_rules_apply_priority()`, `apply_tax_to_tiers()`, `convert_price_tiers()`, `price_is_already_formatted()`, `has_b2b_application_pending()`.

### Call-site findings

The following counts are direct textual invocations in the 12 inspected active PHP files (not a claim of whole-repository coverage):

- `wc_get_product_bk()`: 10 calls in Core.
- `group_has_product()`: 2 calls in Admin.
- `get_rules_apply_priority()`: 20 calls in Public Dynamic Rules.
- `apply_tax_to_tiers()`: 3 calls in Core.
- `convert_price_tiers()`: 25 calls: 8 Core and 17 Public.
- `price_is_already_formatted()`: 2 calls in Public.
- `has_b2b_application_pending()`: 6 calls in Public.
- No direct calls to `switch_to_user_locale()` or `restore_locale()` found in those 12 files. This does not exclude calls from templates or other repository files.

### Contracts and behavior

- `switch_to_user_locale($email_address)` resolves a WordPress user by email, switches to that user's locale and reloads the `b2bking` text domain. `restore_locale()` restores the previous locale and reloads the plugin text domain. Keep these methods paired; they manipulate WordPress locale state and the `plugin_locale` filter. The `b2bking` text domain and language path are integration contracts.
- `wc_get_product_bk($product_id)` returns an object argument unchanged, returns empty/zero input unchanged, otherwise caches the result of `wc_get_product()` in the global `$b2bking_product_objects` array. Do not confuse it with WooCommerce's `wc_get_product()`.
- `group_has_product($group_id, $product_id)` evaluates category-based visibility when the global all-products-visible option is disabled. It normalizes variations to their parent, respects manual visibility override, and checks category user/group term metadata. Relevant option, taxonomy filter and metadata names beginning `b2bking_` are persisted/plugin integration contracts.
- `get_rules_apply_priority($rules)` first applies `b2bking_applied_rules`; if any rule has a nonzero `b2bking_standard_rule_priority`, it retains only rules with the highest such priority. Otherwise it returns the filtered input list. The filter and metadata key are external contracts.
- `apply_tax_to_tiers($tieredpricing, $product)` parses semicolon-separated tiers, converts each tier's price component through `tofloat()` and the plugin's WooCommerce display-price wrapper, then rebuilds the tier string. Preserve the serialized delimiter/field structure.
- `convert_price_tiers($price_tiers_original, $product)` normalizes tier strings, supports product types through `b2bking_tiered_pricing_supported_product_types`, applies customer-specific tiers and dynamic tiered-price rules, and handles percentage mode and flat-value subtraction through filters. It also uses stored product/customer pricing metadata. This is a high-fan-out method; no rename should be attempted without tracing all 25 inspected calls and the full tier-table data flow.
- `price_is_already_formatted($price)` returns true when the input contains the WooCommerce currency symbol, comma or period. Its heuristic is intentionally broader than numeric validation; callers should not assume it proves a value is valid currency.
- `has_b2b_application_pending($user_id)` checks `b2bking_b2b_application_pending`; an already-B2B user normally returns false unless `b2bking_allow_b2b_user_application` permits another application. Preserve the filter and user-meta key.

### Naming decision

No methods were renamed in this pass. Several methods have multiple consumers or manipulate locale state, cached product objects, visibility metadata, or serialized tier data. The absence of calls in the inspected subset is not proof that locale methods are unused elsewhere. Their current names remain unchanged pending a complete repository-wide reference check.


## 56. Global Helper: customer accounts, user fields, currency and taxonomy helpers

Audited 21 methods. Call counts below are direct textual invocations in the 14 inspected active PHP files, not whole-repository totals:

- `get_customer_total_spent_without_tax()`: 4 calls (Core 2, Admin 1, Public 1).
- `is_b2b_user()`: 8 calls (Core 2, Public 6).
- `get_user_group_name()`: no calls found in the inspected files.
- `get_user_subaccounts()`: 3 calls in MCP.
- `is_subaccount()`: 2 calls (Core 1, MCP 1).
- `is_approved()`: no calls found.
- `get_user_custom_field()`: no calls found.
- `get_user_vat_number()`: 12 calls (Core 2, Admin 4, Public 4, Blocks checkout registration 2).
- `set_user_vat_number()`: 5 calls (Core 4, Public 1).
- `get_user_phone()` and `get_user_company()`: no calls found.
- `find_first_parent_account()`: 2 calls (Public 1, MCP 1).
- `update_user_group()`: 20 calls (Core 8, Admin 3, Public 4, MCP 4, Group Rules 1).
- `custom_modulo()`: 6 calls in Dynamic Rules.
- `get_woocs_price()`: 159 calls (Core 16, Public 64, Dynamic Rules 79).
- `is_rest_api_request()`: 10 calls (Core 3, Admin 1, Public 6).
- `get_taxonomy_name()`: 40 calls in Dynamic Rules.
- `get_taxonomies()`: 11 calls (Core 1, Public 2, Dynamic Rules 8).
- `get_all_product_categories_taxonomies()`: 56 calls (Core 2, Public 2, Dynamic Rules 52).
- `is_side_cart()`: 14 calls in Dynamic Rules.
- `codematrix_b2b_has_taxonomy()`: 50 calls (Core 5, Dynamic Rules 45).

### Behavior and compatibility contracts

- `get_customer_total_spent_without_tax($user_id)` sums paid WooCommerce order totals less order tax using legacy `shop_order` posts and order post meta. It returns zero when no total is found. Its SQL/data assumptions are part of its current behavior; this audit did not modernize it for HPOS.
- `is_b2b_user()` reads B2B status and customer group, then always passes the boolean result through `b2bking_is_b2b_user`. The `b2bking_b2buser`, `b2bking_customergroup` metadata and filter are contracts.
- `get_user_group_name()` resolves the configured group meta key through `b2bking_group_key_name` and returns the group's post title. No in-scope direct calls found.
- `get_user_subaccounts()` parses the comma-separated `b2bking_subaccounts_list` user meta into unique non-empty values. `is_subaccount()` checks `b2bking_account_type`; `find_first_parent_account()` walks `b2bking_account_parent` until it reaches a non-subaccount. These are persisted account-tree contracts.
- `is_approved()` returns false only when `b2bking_account_approved` is exactly `no`; all other values return true. No in-scope calls found.
- `get_user_custom_field()` reads `b2bking_custom_field_{field_id}`. No in-scope calls found.
- `get_user_vat_number()` searches configured active custom fields connected to `billing_vat`, then legacy `vat_number` / `billing_vat` user meta. When a field ID is supplied, it avoids returning a different configured VAT field's value. `set_user_vat_number()` normalizes the value and writes several legacy, custom-field and WooCommerce billing/shipping meta keys. Preserve all of these storage keys and the argument order.
- `get_user_phone()` and `get_user_company()` prefer billing user meta and fall back to shipping meta. No in-scope calls found.
- `update_user_group()` updates the selected group meta key, propagates it to subaccounts and second-level subaccounts when parent-account equivalence is enabled, and fires `b2bking_user_group_updated`. Preserve the filter, action signature and propagation behavior.
- `custom_modulo()` checks whether a quantity is evenly divisible by a step, with tolerance for floating-point error. Invalid or nonpositive step input returns 1 rather than dividing.
- `get_woocs_price()` integrates WOOCS, WCML, WCCS and CURCY, then applies `b2bking_currency_converted_price`. At 159 inspected calls it is high-fan-out and a critical integration boundary. Do not rename or alter conversion order as part of a naming-only pass.
- `is_rest_api_request()` detects WordPress/WooCommerce REST and legacy API request paths, consumer credentials, REST_REQUEST, and an optional CLI cron override. It applies both `b2bking_force_cancel_cron_requests` and `is_rest_api_request` filters. Preserve those hooks and request-detection semantics.
- `get_taxonomy_name()` maps `category` to `product_cat`, and `tag` through `b2bking_dynamic_rules_taxonomy_option`. `get_taxonomies()` conditionally includes tags through `b2bking_dynamic_rules_show_tags`.
- `get_all_product_categories_taxonomies()` caches product term IDs, adds parent-product terms for variations, and normally includes ancestor terms. The `b2bking_apply_rules_to_direct_categories_only` filter changes that behavior. Its transient/global cache identifiers must remain stable.
- `codematrix_b2b_has_taxonomy()` checks whether a category/term ID is present in the product's cached direct and ancestor taxonomy IDs, respecting the same direct-categories-only filter. Its name already uses the agreed `codematrix_b2b_` prefix.
- `is_side_cart()` detects the plugin mini-cart global and a specific AJAX popup action, then applies `b2bking_is_side_cart`. The AJAX action belongs to a third-party theme integration.

### Naming decision

No method was renamed in this pass. The 159 currency-conversion calls, 56 category-resolution calls, 50 taxonomy-membership calls and 20 group-update calls make mechanical renaming especially risky. Methods with no calls in the inspected subset remain candidates for a broader repository/template search; zero here is not proof of dead code. Existing `b2bking_*` user-meta keys, filters, actions, transient names and third-party integration identifiers are data/API contracts, not method names to migrate.


## 57. Global Helper: order stock validation, formatted-price parsing and rounding helpers

Audited methods: `order_has_enough_stock()`, `reverse_wc_price()`, `price_difference_may_be_rounding_error()` and the already-prefixed `codematrix_b2b_wc_get_price_to_display()`.

### Call-site findings

Counts below cover direct textual invocations in eight inspected active PHP files: Core, Admin, Settings, Public, Public Dynamic Rules, Dynamic Rules Pro, MCP and Global Helper. They are not repository-wide totals and do not include third-party extensions.

- `order_has_enough_stock()`: 2 calls, both in Core order-processing logic.
- `reverse_wc_price()`: 1 call in Core, plus 2 internal calls from `price_difference_may_be_rounding_error()`.
- `price_difference_may_be_rounding_error()`: 2 calls in Public price-comparison logic.
- `codematrix_b2b_wc_get_price_to_display()`: 61 calls outside its declaration: 13 in Core, 46 in Public, 1 in Public Dynamic Rules and 1 in Global Helper (`apply_tax_to_tiers()`).

### Contracts and behavior

- `order_has_enough_stock($order_id)` loads the WooCommerce order, iterates line items, obtains the ordered quantity through `woocommerce_order_item_quantity`, and checks each resolved product with `has_enough_stock()`. It returns true when no checked item fails the stock check, and also returns true when the order cannot be loaded. Preserve the filter, order-item iteration and boolean return semantics. The method currently resolves the product using the line item's product ID; this audit did not change variation handling or stock behavior.
- `reverse_wc_price($price)` strips HTML and non-breaking spaces, reads the configured WooCommerce currency symbol and separators, removes recognized currency symbols and thousands separators, and converts the remaining formatted amount to a float. It is a parser for WooCommerce-formatted display strings, not a general locale-aware money parser. Its current separator fallback and decimal parsing behavior are preserved.
- `price_difference_may_be_rounding_error($wholesale_price, $retail_price)` converts nonnumeric formatted values through `reverse_wc_price()`, then returns true when two numeric values differ by less than 0.2% of the larger value. This tolerance is broader than a strict decimal-place comparison. Public consumers use it to avoid treating near-equal formatted prices as meaningful differences. Preserve the threshold and boolean semantics.
- `codematrix_b2b_wc_get_price_to_display($product, $args)` is already named with the agreed `codematrix_b2b_` prefix. It accepts a WooCommerce product object and optional `qty` / `price` arguments, then chooses inclusive or exclusive tax calculation according to cart/checkout or shop display settings and the current customer's VAT-exempt status. Invalid product input returns zero. It deliberately wraps WooCommerce tax helpers rather than simply calling `wc_get_price_to_display()`; its 61 call sites span price tables, variations, cart pricing and rule calculations. Preserve argument defaults, VAT-exemption behavior and the distinction between shop and cart tax display.

### Naming decision

No methods were renamed in this pass. `codematrix_b2b_wc_get_price_to_display()` already follows the target naming convention. The other three methods have active price/order consumers, and their behavior includes stock validation or parsing of formatted currency values. Keep their current names and behavior until any proposed migration is separately checked against all repository files and external integrations. The counts above are limited to the eight inspected files.
## 58. Global Helper: locale, product, group and pricing helpers

The current `includes/class-b2bking-global-helper.php` declares these methods as public static methods. This matters for the naming migration: even methods with no direct calls in the inspected first-party files remain externally callable, so absence of an internal call is not proof that a rename is safe.

### Consumer cross-check

The following counts were checked against the current `main` versions of the seven listed files: `includes/class-b2bking.php`, `public/class-b2bking-public.php`, `public/class-b2bking-dynamic-rules.php`, `admin/class-b2bking-admin.php`, `includes/components/class-b2bking-mcp.php`, `modules/dynamic-rules/class-dynamic-rules-pro.php`, and `modules/group-rules/class-group-rules-pro.php`.

| Method | Calls in inspected files |
|---|---:|
| `switch_to_user_locale()` | 0 |
| `restore_locale()` | 0 |
| `wc_get_product_bk()` | 10 |
| `group_has_product()` | 2 |
| `get_rules_apply_priority()` | 20 |
| `apply_tax_to_tiers()` | 3 |
| `convert_price_tiers()` | 25 |
| `price_is_already_formatted()` | 2 |
| `has_b2b_application_pending()` | 6 |

### Naming decision

- `switch_to_user_locale()` and `restore_locale()` have no direct calls in these seven files. They are public methods, so do not rename based only on this limited search.
- `wc_get_product_bk()` is used by Core in ten places. Its custom product lookup/cache behavior must be preserved if a future rename is approved.
- `group_has_product()` is used by Admin in two places to check group/product applicability.
- `get_rules_apply_priority()` has twenty Dynamic Rules consumers. Its priority resolution is a shared dependency, not a local helper.
- `apply_tax_to_tiers()` has three Core consumers. `convert_price_tiers()` has twenty-five consumers across Core and Public; both are high-connectivity methods.
- `price_is_already_formatted()` has two Public consumers. `has_b2b_application_pending()` has six Public consumers.

No code identifiers or runtime behavior were changed in this pass. The call counts are scoped to the seven inspected files; they are not claimed as whole-repository totals. Since these methods are public static API, a rename requires a deliberate compatibility decision and a repository-wide reference check, not a mechanical prefix operation.
## 59. Global Helper: user, account and group methods

Consumer references were counted in the current `main` versions of ten PHP files: Global Helper, Core, Public, Public Dynamic Rules, Admin, Settings, MCP, Dynamic Rules Pro, Group Rules Pro and Customer Pricing. Counts below are raw method-call-pattern matches; the Global Helper count includes its own declaration and internal references, so it is not presented as an external-call total.

| Method | Matches by file (Global Helper; Core; Public; Public Dynamic Rules; Admin; MCP; Group Rules Pro; Customer Pricing) |
|---|---|
| `get_customer_total_spent_without_tax()` | 1; 2; 1; —; 1; —; —; — |
| `is_b2b_user()` | 2; 2; 6; —; —; —; —; — |
| `get_user_group()` | 7; 26; 49; 37; 7; 5; 1; 1 |
| `get_user_group_name()` | 1; —; —; —; —; —; —; — |
| `get_user_subaccounts()` | 2; —; —; —; —; 3; —; — |
| `is_subaccount()` | 1; 1; —; —; —; 1; —; — |
| `is_approved()` | 1; —; —; —; —; —; —; — |
| `get_user_custom_field()` | 1; —; —; —; —; —; —; — |
| `get_user_vat_number()` | 1; 2; 4; —; 4; —; —; — |
| `set_user_vat_number()` | 1; 4; 1; —; —; —; —; — |
| `get_user_phone()` / `get_user_company()` | 1 each; —; —; —; —; —; —; — |
| `find_first_parent_account()` | 2; —; 1; —; —; 1; —; — |
| `update_user_group()` | 1; 8; 4; —; 3; 4; 1; — |

### Behavior and naming decision

- `get_user_group()` is a heavily shared accessor. It reads the customer-group user meta through the `b2bking_group_key_name` filter; its default storage key is `b2bking_customergroup`. The filter and stored key are integration/data contracts, not method-name candidates.
- `update_user_group()` writes the selected group and, when parent-account equivalence is enabled, propagates it through subaccounts. Its consumers span Core, Public, Admin, MCP and Group Rules. Do not rename or alter its propagation semantics as part of a blind prefix pass.
- `get_user_vat_number()` and `set_user_vat_number()` participate in VAT/custom-field storage. The setter writes several legacy and WooCommerce billing/shipping metadata locations; those keys must remain unchanged.
- `is_b2b_user()` exposes the `b2bking_is_b2b_user` filter. `get_user_group()` and `get_user_group_name()` use `b2bking_group_key_name`. These hook names remain external contracts even if a PHP method is ever migrated.
- `get_user_subaccounts()`, `is_subaccount()` and `find_first_parent_account()` operate on the parent/subaccount metadata model. `find_first_parent_account()` walks upward through parent IDs; changing its behavior could affect account hierarchy resolution.
- `get_user_group_name()`, `is_approved()`, `get_user_custom_field()`, `get_user_phone()` and `get_user_company()` show no direct consumers outside the helper in the inspected files. They are public static methods; this limited result does not establish that they are unused by templates, extensions or external callers.
- `get_customer_total_spent_without_tax()` has consumers in Core, Public and Admin. Its SQL and paid-order status handling were not modified in this pass.

No PHP methods, hooks, metadata keys or runtime behavior were changed. The audit only records consumer evidence and identifies public methods whose apparent lack of internal consumers is insufficient grounds for renaming.


## 60. Global Helper: currency, REST, taxonomy and cache methods

Consumer references were checked in the current `main` versions of five active PHP files: Global Helper, Core, Public, Admin and MCP. Counts are raw textual method-call-pattern matches and include the declaration/internal references in Global Helper; they are scoped to these five files, not the entire repository.

| Method | Global Helper | Core | Public | Admin | MCP |
|---|---:|---:|---:|---:|---:|
| `custom_modulo()` | 1 | — | — | — | — |
| `get_woocs_price()` | 1 | 16 | 64 | — | — |
| `is_rest_api_request()` | 1 | 3 | 6 | 1 | — |
| `get_taxonomy_name()` | 1 | — | — | — | — |
| `get_taxonomies()` | 9 | 1 | 2 | — | — |
| `get_all_product_categories_taxonomies()` | 38 | 2 | 2 | — | — |
| `is_side_cart()` | 1 | — | — | — | — |
| `codematrix_b2b_clear_rules_caches()` | 1 | 5 | 3 | 2 | — |
| `use_wpml_cache()` | 1 | 17 | 16 | — | — |
| `clear_caches_transients()` | 1 | 17 | 3 | 15 | 14 |
| `get_all_rules()` | 1 | — | — | — | — |
| `get_global_data()` | 11 | 10 | 10 | — | — |
| `set_global_data()` | 6 | 7 | 10 | — | — |
| `set_global_data_update()` | 1 | 1 | — | — | — |
| `product_has_quote_rule()` | 1 | 7 | — | — | — |
| `is_offer_child()` | 1 | — | 3 | — | — |
| `populate_offer_child_products()` | 2 | — | — | — | — |
| `user_has_p_in_cart()` | 1 | 4 | 5 | — | — |
| `get_applicable_rules()` | 7 | 5 | 14 | — | — |

### Contracts and behavior

- `get_woocs_price()` is a currency-conversion integration point. It checks installed currency-switcher integrations and adjusts the supplied price using the active currency/rate. Its 80 direct references in Core and Public in this scan make it a high-connectivity method. Keep integration detection and rate semantics intact.
- `is_rest_api_request()` centralizes REST/API request detection and is called from Core, Public and Admin. The previously audited filters and CLI/cron handling are part of its behavior; do not replace it with a simple `REST_REQUEST` check.
- `get_taxonomies()` and `get_all_product_categories_taxonomies()` underpin dynamic-rule taxonomy selection and product term resolution. The latter has 42 matches in this five-file scan and handles product/variation taxonomy context and category ancestry. Preserve its filters, cache identifiers and variation-parent behavior.
- `get_taxonomy_name()` and `is_side_cart()` have no direct consumers outside Global Helper in these five files. Both are public static methods; this narrow scan does not establish that templates, modules or external integrations do not call them.
- `codematrix_b2b_clear_rules_caches()` already follows the target prefix and is called from Core, Public and Admin. It delegates rule-number database recalculation to Admin; preserve this coupling unless a separate refactor is designed.
- `use_wpml_cache()` is called 33 times across Core and Public in this scan. It validates the active WPML language through WPML filters before enabling the plugin's WPML-aware cache path. Keep WPML filter names and cache selection behavior unchanged.
- `clear_caches_transients()` has 49 matches across the five inspected files. It is a shared invalidation entry point used by Core, Public, Admin and MCP. Transient names, user/product scoping and invalidation order are persistent runtime contracts.
- `get_global_data()` / `set_global_data()` form a shared global-data storage API with 20 and 17 matches respectively outside/inside the helper scan as tabulated. Their cache keys and storage scope must not be mechanically renamed.
- `get_applicable_rules()` has 19 matches across Core and Public in addition to helper-internal references. It remains a central dynamic-rule resolver; its previously documented rule-type, filter and cache-key contracts still apply.
- `custom_modulo()`, `get_all_rules()`, `get_taxonomy_name()`, `is_side_cart()`, `set_global_data_update()`, `product_has_quote_rule()`, `is_offer_child()`, `populate_offer_child_products()` and `user_has_p_in_cart()` show no external matches in at least one of the inspected classes, but their public visibility and/or internal call graph means that a broader search is required before any rename.

### Naming decision

No PHP identifiers, hooks, cache keys, metadata keys or runtime behavior were changed. The highly connected currency, REST, taxonomy, cache and global-data methods are not safe candidates for a mechanical rename based on this scan. The counts above are limited to the five listed PHP files; templates, tests, other modules and third-party callers were not included in this pass.


## 61. Applying the naming map: remaining unprefixed methods checked against runtime registrations

This pass used the existing method cross-reference as a decision aid and checked remaining unprefixed declarations in the current Core, Public, Global Helper, Dynamic Rules and email-class sources. It did not treat absence of an in-repository call as sufficient rename approval.

### Candidates rejected for direct rename

- `monthly_yearly_group_rules()` and `cache_calculated_categories()` are registered as callbacks through `add_action()` in the Public class. Their method names are callback targets and must be updated together with registrations if ever migrated.
- `add_price_suffixb()` and `add_price_suffixtwob()` are registered as WooCommerce price-suffix callbacks. They are conditionally declared global functions; changing names requires updating both registration and guarded declaration paths.
- `buildCategoryHierarchy()` and `flattenCategoryHierarchy()` are conditionally declared global functions inside the bulk-order rendering path. `flattenCategoryHierarchy()` is recursive. They are not ordinary class methods; changing them would alter globally visible function names and must preserve the recursion and `function_exists()` guards.
- `get_variation_attribute_string()` is a public (non-static) Global Helper instance method. No direct in-repository consumer was found in the inspected first-party class/module set. Because it remains publicly callable, the absence of internal consumers does not establish external compatibility safety.
- Email-class methods such as `trigger()`, `get_content_html()`, `get_content_plain()`, `get_headers()`, `get_attachments()`, `get_subject()`, `get_heading()` and `init_form_fields()` are WooCommerce email lifecycle/override methods. They must retain framework-defined method names.

### Decision

No code identifier was changed in this pass. The naming map was applied to classify candidates by runtime role: registered callbacks, global functions, public helper API and framework override methods. These are not safe for blind prefix migration. A future migration of any callback must be an atomic change covering its registration and declaration; a public helper API rename requires an explicit compatibility policy. This decision prevents the naming convention from overriding WordPress/WooCommerce contracts.


## 62. Applied naming map: Registration Files private implementation methods

The map was applied to `modules/registration-files/class-b2king-registration-files.php`. All 70 private static implementation methods in this class now use the `codematrix_b2b_*` prefix. Their internal `self::method()` references were updated in the same file.

The migration covered:
- upload and record helpers: `store_upload`, `uploader_hash`, `schedule_cleanup`, `record`, `prefixed_attachment`;
- access and reference helpers: `guarded`, `in_use`, `is_po_reference`, `orders_meta_table`, `share_key`;
- file naming, URL, storage and path helpers;
- key, nonce, backend-selection and cryptographic helpers;
- file read/write, encryption, parsing and serving helpers;
- migration query, job, locking, cleanup and admin-visibility helpers.

### Compatibility boundary

Public methods were intentionally left unchanged because they are called by other plugin components or registered as WordPress/WooCommerce callbacks: `init`, `enabled`, `can_accept_upload`, `register_post_type`, `handle_upload`, `maybe_serve`, `file_link`, `file_url`, `claim`, `file_info`, `download_mode`, `before_delete_post`, `serve_shared`, `cleanup`, `guard_attachment_page`, `guard_redirect`, `guard_oembed`, `crm_remove`, `key_notice`, `new_key`, `legacy_count`, `status`, `tick`, `watchdog`, `enqueue`, `render_section`, `ajax_status`, `ajax_start`, and `ajax_run_step`.

No hooks, AJAX action names, metadata keys, option/transient names, file format fields, storage paths or serialized values were renamed. Verification confirmed that reversing only the new method declarations and `self::` calls reproduces the pre-migration file byte-for-byte. This confirms the change did not alter comments, strings, variable names or other runtime identifiers. The repository workflow API returned no workflow runs for the latest push; CI is therefore not reported as passed.


## 63. Group Rules Pro — private persistence methods

В `modules/group-rules/class-group-rules-pro.php` переименованы пять внутренних методов сохранения и отката данных. Обновлены только объявления `private function` и соответствующие вызовы `$this->...`:

- `persist_rule_meta` → `codematrix_b2b_group_rule_persist_rule_meta`
- `restore_rule_meta_snapshot` → `codematrix_b2b_group_rule_restore_rule_meta_snapshot`
- `invalidate_account_parent_order_data` → `codematrix_b2b_group_rule_invalidate_account_parent_order_data`
- `persist_bulk_rule_status` → `codematrix_b2b_group_rule_persist_bulk_rule_status`
- `persist_rule_order` → `codematrix_b2b_group_rule_persist_rule_order`

Это приватные методы класса, используемые внутренними вызовами. Публичные методы, WordPress/WooCommerce hooks, meta-ключи и сохраняемые значения не переименовывались. Проверка текущего файла: старые имена отсутствуют в коде; тесты и CI в рамках этого прохода не запускались.


## 64. Group Rules Pro — методы отката и обработки правил

В `modules/group-rules/class-group-rules-pro.php` переименованы ещё четыре приватных метода. Обновлены объявления `private function` и внутренние вызовы `$this->...`:

- `restore_rule_post_snapshot` → `codematrix_b2b_group_rule_restore_rule_post_snapshot`
- `get_valid_group_rule_id` → `codematrix_b2b_group_rule_get_valid_group_rule_id`
- `get_valid_bulk_group_rule_ids` → `codematrix_b2b_group_rule_get_valid_bulk_group_rule_ids`
- `delete_group_rules` → `codematrix_b2b_group_rule_delete_group_rules`

Публичные интерфейсы и внешние контракты не менялись. Проверено отсутствие старых имён в текущем файле. Тесты и CI не запускались.


## 65. Customer Pricing — private implementation methods

В `modules/customer-pricing/class-customer-pricing.php` применена карта нейминга к 13 приватным методам. Переименованы только объявления `private function` и соответствующие внутренние вызовы `$this->...`:

- `product_link_html` → `codematrix_b2b_customer_pricing_product_link_html`
- `normalize_price_value` → `codematrix_b2b_customer_pricing_normalize_price_value`
- `is_valid_product` → `codematrix_b2b_customer_pricing_is_valid_product`
- `is_valid_customer` → `codematrix_b2b_customer_pricing_is_valid_customer`
- `get_request_scalar` → `codematrix_b2b_customer_pricing_get_request_scalar`
- `can_ajax` → `codematrix_b2b_customer_pricing_can_ajax`
- `get_customer_product_ids` → `codematrix_b2b_customer_pricing_get_customer_product_ids`
- `render_product_rows` → `codematrix_b2b_customer_pricing_render_product_rows`
- `render_customer_rows` → `codematrix_b2b_customer_pricing_render_customer_rows`
- `count_customers_with_prices` → `codematrix_b2b_customer_pricing_count_customers_with_prices`
- `render_customer_row` → `codematrix_b2b_customer_pricing_render_customer_row`
- `render_tiers_panel` → `codematrix_b2b_customer_pricing_render_tiers_panel`
- `render_pager` → `codematrix_b2b_customer_pricing_render_pager`

### Compatibility boundary

Публичные методы и callback-имена не менялись: в частности, `enqueue`, `product_page_link`, `variation_page_link`, `crm_pricing_products`, `product_customer_prices`, `export_woo_csv` и `save_price`. Также сохранены AJAX action names, nonce/capability filters, мета-ключи индивидуальных цен, формат CSV и интеграция с Price Storage. Все изменения ограничены приватными объявлениями и внутренними вызовами класса.

Проверка текущего файла подтвердила, что все приватные методы имеют префикс `codematrix_b2b_`; старых имён среди приватных объявлений и их вызовов не осталось. Тесты и CI в этом проходе не запускались.


## 66. Dynamic Rules Pro — private implementation methods

В `modules/dynamic-rules/class-dynamic-rules-pro.php` переименованы все 13 приватных методов. Изменены только объявления `private function` и соответствующие внутренние вызовы `$this->...`:

- `persist_rule_meta` → `codematrix_b2b_dynamic_rule_persist_rule_meta`
- `restore_rule_meta_snapshot` → `codematrix_b2b_dynamic_rule_restore_rule_meta_snapshot`
- `get_valid_dynamic_rule_id` → `codematrix_b2b_dynamic_rule_get_valid_dynamic_rule_id`
- `get_valid_bulk_rule_ids` → `codematrix_b2b_dynamic_rule_get_valid_bulk_rule_ids`
- `get_condition_base_text` → `codematrix_b2b_dynamic_rule_get_condition_base_text`
- `get_operator_symbol` → `codematrix_b2b_dynamic_rule_get_operator_symbol`
- `get_rule_type_display` → `codematrix_b2b_dynamic_rule_get_rule_type_display`
- `get_applies_to_display` → `codematrix_b2b_dynamic_rule_get_applies_to_display`
- `get_customer_group_display` → `codematrix_b2b_dynamic_rule_get_customer_group_display`
- `get_how_much_display` → `codematrix_b2b_dynamic_rule_get_how_much_display`
- `get_how_much_label` → `codematrix_b2b_dynamic_rule_get_how_much_label`
- `get_products_for_scope_term` → `codematrix_b2b_dynamic_rule_get_products_for_scope_term`
- `expand_wpml_translations` → `codematrix_b2b_dynamic_rule_expand_wpml_translations`

Публичные AJAX-обработчики и методы, зарегистрированные как callbacks, не переименовывались. Сохранены имена AJAX actions, фильтров, meta/options keys, WPML-интеграции и формат сохранённых правил. Проверка текущего файла подтвердила отсутствие старых имён приватных методов и наличие префикса у всех приватных методов. Тесты и CI в этом проходе не запускались.


## 67. Group Rules Pro — remaining private implementation methods

Завершено применение карты нейминга к оставшимся приватным методам `modules/group-rules/class-group-rules-pro.php`. Переименованы 38 методов, относящихся к форматированию и нормализации условий, вычислению групповых правил, обработке заказов, индексированию агрегатов и кешированию итогов пользователя.

Для каждого метода изменены только приватное объявление и соответствующие вызовы внутри класса (`$this->...` или `self::...`). Публичные методы, ранее переименованные приватные методы из разделов 63–64, регистрации WordPress/WooCommerce callbacks, хуки, фильтры, meta/options/transient keys, SQL-структуры и формат данных не переименовывались.

Проверка актуального файла: все 47 приватных методов имеют префикс `codematrix_b2b_`; непереименованных приватных методов не осталось. Тесты и CI в этом проходе не запускались.


## 68. Price Storage — private implementation methods

В модуле `modules/price-storage` применена карта нейминга ко всем приватным методам пяти PHP-классов. Изменены только приватные объявления и внутренние вызовы соответствующего класса:

- `class-b2bking-price-storage.php`: 6 приватных методов — регистрация runtime hooks, multisite state, очередь записи метаданных, очистка значения таблицы и снятие внутренних no-op обработчиков.
- `class-b2bking-price-storage-admin.php`: 5 приватных методов — рекомендации, проверка admin screen, чтение scalar-параметра, авторизация и отправка результата AJAX.
- `class-b2bking-price-storage-cli.php`: 2 приватных метода — проверка подтверждения CLI и обработка результата.
- `class-b2bking-price-storage-job.php`: 21 приватный метод — нормализация задания, перенос/очистка строк, фоновые проверки, блокировки, проверка collation, SQL-границы и очистка кешей.
- `class-b2bking-price-storage-myisam.php`: приватных методов нет.

Публичные методы и зарегистрированные callbacks сохранены. Не менялись имена хуков, WP-CLI-команд, Action Scheduler hooks, option/transient keys, названия таблиц и колонок, meta keys, SQL-контракты и формат задания. Проверка актуальных пяти файлов подтвердила: все приватные методы имеют префикс `codematrix_b2b_`; непереименованных приватных методов не осталось. Тесты и CI в этом проходе не запускались.



## 69. Additional classes — private implementation methods

В этом проходе карта нейминга применена ещё к четырём классам:

- `includes/class-b2bking-activator.php`: `b2bking_set_welcome_redirect_state` → `codematrix_b2b_activator_b2bking_set_welcome_redirect_state`.
- `includes/components/class-b2bking-dynamic-rule-conditions.php`: 10 приватных static-методов (`rule_passes`, `get_matching_conditions`, `has_cart`, `has_supported_scope`, `get_scope_selectors`, `cart_item_is_in_scope`, `cart_item_matches_selector`, `include_cart_item`, `get_quantity_cache_key`, `compare`) получили префикс `codematrix_b2b_dynamic_rule_conditions_`.
- `includes/components/class-b2bking-email-controls.php`: 5 приватных методов (`get_wc_email_instance`, `build_registration_fields`, `get_placeholder_values`, `get_context_user`, `render_email_panel`) получили префикс `codematrix_b2b_email_controls_`.
- `includes/class-b2bking-purchase-order-gateway.php`: приватный `get_post` → `codematrix_b2b_purchase_order_gateway_get_post`.

Менялись только приватные объявления и соответствующие внутренние вызовы `self::` / `$this->`. Конструктор, публичные callbacks, защищённые методы WooCommerce gateway (`setup_properties`), имена хуков и внешние контракты не менялись. Тесты и CI в этом проходе не запускались.


## 70. MCP component — first private-method group

В `includes/components/class-b2bking-mcp.php` переименована первая группа из 10 приватных static-методов: `register_ability`, `pagination_schema`, `customer_schema`, `price_schema`, `tiers_schema`, `audience_schema`, `role_schema`, `field_schema`, `rule_schema`, `enabled`. Новые имена используют префикс `codematrix_b2b_mcp_`.

Для каждого метода изменены только приватное объявление и внутренние вызовы `self::`. Публичные точки входа MCP, имена зарегистрированных abilities/tools и внешние схемы не переименовывались. В этом классе остаётся следующая группа приватных методов без префикса; миграция продолжается поэтапно. Тесты и CI в этом проходе не запускались.


## 71. MCP component — settings and diagnostics helpers

В том же `includes/components/class-b2bking-mcp.php` переименована следующая группа из 10 приватных static-методов: `guide_topics`, `guide_content`, `settings_map`, `settings_schema`, `settings_values`, `woocommerce_info`, `setup_checks`, `check`, `enabled_rule_type_counts`, `has_free_shipping_method`. Все новые имена имеют префикс `codematrix_b2b_mcp_`; внутренние вызовы `self::` синхронизированы. Публичные MCP-интерфейсы и их внешние идентификаторы не затрагивались. Остальные приватные методы этого класса ещё требуют такой же поэтапной обработки. Тесты и CI не запускались.


## 72. MCP component — remaining private methods

Завершена миграция оставшихся 65 приватных static-методов в `includes/components/class-b2bking-mcp.php`. Переименованы методы работы с группами и ролями, полями, клиентами, ценами, вариациями, видимостью товаров, WPML, правилами, нормализацией входных данных и проверкой идентификаторов. Новые имена используют единый префикс `codematrix_b2b_mcp_`; соответствующие внутренние вызовы `self::` обновлены.

Вместе с группами из разделов 70–71 все 85 приватных static-методов этого класса теперь имеют префикс `codematrix_b2b_mcp_`. Внешние MCP ability/tool identifiers, публичные методы и передаваемые внешним системам схемы не переименовывались. Тесты и CI не запускались.


## 73. Legacy-named admin and core classes — private methods

Переименованы оставшиеся приватные методы в двух legacy-named классах:

- `admin/class-b2king-admin.php`: 14 приватных методов получили префикс `codematrix_b2b_legacy_admin_`; обновлены внутренние вызовы `$this->` и `self::`.
- `includes/class-b2king.php`: 2 приватных метода получили префикс `codematrix_b2b_legacy_core_`; обновлены внутренние вызовы `$this->`.

В этих двух классах не обнаружено ссылок на указанные методы в виде строковых callback-имён; публичные методы и внешние точки регистрации не затрагивались. Названия самих legacy-классов и файлов не менялись. Тесты и CI не запускались.


## 74. Early Access — private implementation methods

В `modules/early-access/access.php` переименованы четыре приватных метода: `init_hooks`, `get_category_display_name`, `verify_ajax_nonce`, `get_post_scalar`. Все получили префикс `codematrix_b2b_early_access_`; внутренние вызовы `$this->` синхронизированы. Приватный конструктор `__construct` сохранён как специальный метод PHP. Имена AJAX actions, nonce actions и другие внешние контракты не менялись. Тесты и CI не запускались.


## 75. Registration Files — active bootstrap-loaded implementation

Контроль bootstrap выявил два одноимённых по классу файла Registration Files с близким содержимым, но разными путями. В разделе 62 была отражена миграция файла `modules/registration-files/class-b2king-registration-files.php` (одна `b` после `2` в имени `b2king`), однако bootstrap в `b2bking.php` фактически подключает `modules/registration-files/class-b2bking-registration-files.php` (две `b` после `2`). В подключаемом файле 70 приватных static-методов оставались без префикса.

Исправлено: все 70 приватных static-методов именно активного, подключаемого bootstrap файла получили префикс `codematrix_b2b_registration_file_`; соответствующие внутренние вызовы `self::` обновлены. Для каждого метода проверено новое объявление, отсутствие старого приватного объявления и отсутствие старых вызовов `self::` в этом файле. Публичные методы, AJAX actions, nonce actions, option/meta keys, hooks и формат хранения не менялись.

Файл с альтернативным путём из раздела 62 не подключается через найденный bootstrap include; его прежняя миграция не заменяла необходимость изменить активный файл. Коммит активного файла: `bb680bf58a019b8d567245c1fc67449f382747c4`. Тесты и CI не запускались.


## 76. Reflection tests — synchronized private method names

После сверки CI обновлены тестовые обращения к приватным методам, переименованным в Dynamic Rules Pro, Group Rules Pro, MCP и активном Registration Files. Исправлены как прямые `ReflectionMethod`, так и вызовы через тестовый helper `invoke_private_static()`. Обновлены только строки с именами приватных методов; публичные API и runtime identifiers не менялись.

Проверка GitHub Actions на коммите `a3d6412b8fe18c4f3cd05b056a3393bd16cdf55e`:
- PHP syntax check всех отслеживаемых PHP-файлов: успешно на PHP 8.2, 8.3, 8.4 и 8.5.
- `tests/php/validation-tests.php`: успешно на всех четырёх версиях PHP.
- JavaScript regression tests: падает существующий тест №980 `abandoned verified quote uploads are scheduled for cleanup and submitted files are preserved`; к PHP-переименованиям он не относится по месту выполнения, но причина пока отдельно не исследована.
- WordPress runtime smoke на коммите `0511dafd4041a328ed17b5f346473e3312784f55` прошёл проверки Reflection и Registration Files, но завершился на проверке Customer Pricing: `removes an individual sale price from optimized Price Storage while preserving the regular price`. Причина этого отдельного функционального сбоя пока не установлена.

Итого: PHP-синтаксис и standalone PHP validation подтверждены CI; полный CI пока не зелёный. Не заявлять общий успех CI до устранения двух независимых тестовых сбоев.

## 77. Registration Files quote cleanup regression test — synchronized and revalidated

CI выявил, что `tests/js/quote-turnstile-ticket.test.js` всё ещё проверял старые приватные имена Registration Files (`record`, `schedule_cleanup`, `uploader_hash`) после миграции активного файла из раздела 75. Исправлены только статические ссылки теста на актуальные имена `codematrix_b2b_registration_file_record`, `codematrix_b2b_registration_file_schedule_cleanup` и `codematrix_b2b_registration_file_uploader_hash`. Проверка по-прежнему подтверждает, что публичная точка входа `handle_upload()` ставит очистку в расписание, а приватный scheduler не вызывается извне.

На последнем коммите с этими исправлениями `4300f0f59ae4a49de0ba7d916a4237b426260ca4` workflow **Static checks завершился успешно**: PHP syntax check, standalone PHP validation и JavaScript regression tests прошли на PHP 8.2, 8.3, 8.4 и 8.5.

Отдельно остаётся красным WordPress/WooCommerce runtime smoke и матрица order storage: оба прерываются на функциональной проверке удаления индивидуальной sale price из оптимизированного Price Storage при сохранении regular price. Переименования Customer Pricing в трёх соответствующих коммитах содержали только изменения приватных имён и внутренних вызовов; логика `save_price()` и Globalhelper не менялась. Поэтому этот сбой нельзя приписывать неймингу без отдельного доказательства. Следующий шаг — изолировать поведение удаления sale price в Price Storage; до этого полный runtime CI не считать зелёным.


## 78. Price Storage WPML helper callsite — runtime regression fixed

После диагностики падения Customer Pricing в runtime smoke и order-storage compatibility установлена причина: в `modules/price-storage/class-b2bking-price-storage.php` оставался вызов старого имени публичного метода `B2bking_Globalhelper::sync_wpml_product_meta_change()`, тогда как объявление в `includes/class-b2bking-global-helper.php` уже использовало имя `codematrix_b2b_sync_wpml_product_meta_change()`. Обработчик AJAX завершался с исключением до формирования JSON-ответа; при этом сама проверка таблицы Price Storage показывала корректное сохранение regular price, удаление sale price и сохранение tiers.

Исправлен ровно один устаревший callsite; объявление метода и остальные внешние контракты не менялись. Коммит исправления: `7d45967cc1908a959714ef8af381fb9221e64880`.

GitHub Actions для этого коммита подтвердили:
- Static checks — успешно на PHP 8.2, 8.3, 8.4 и 8.5.
- WordPress/WooCommerce runtime smoke — успешно на PHP 8.2 и 8.5.
- WooCommerce order storage compatibility — успешно для HPOS и legacy storage на PHP 8.2 и 8.5.

Таким образом, ранее описанный в разделе 77 runtime/order-storage сбой устранён, и все три указанных CI-направления прошли после исправления.



## 79. Repository-wide private-method naming verification

После исправления runtime regression выполнена повторная статическая сверка приватных методов по всем 37 активным PRO-классам из инвентаря раздела 1. Проверены реальные PHP-файлы классов, включая Globalhelper, Admin/Settings/Public, gateway и Blocks-классы, email-классы, MCP/Shopify components и модули Customer Pricing, Dynamic Rules, Group Rules, Price Storage и Registration Files.

Результат: среди проверенных объявлений `private function` и `private static function` не обнаружено методов без префикса `codematrix_b2b_`, за исключением специальных конструкторов `__construct`, которые должны сохранять имя PHP magic method. В частности, в `includes/class-b2bking-global-helper.php` все четыре приватных метода уже имеют префикс; в `public/class-b2bking-public.php` все пять приватных методов также имеют префикс.

Это статическая проверка объявлений приватных методов, а не аудит всех публичных методов, callback identifiers, hooks, storage keys или внешних интеграционных контрактов. Никаких переименований кода в этом проходе не выполнялось. Проверка проведена по состоянию ветки `main` перед коммитом этого раздела.



## 80. Admin WPML helper callsite — stale public method reference fixed

После предыдущего исправления WPML-вызова в Price Storage дополнительная сверка статических обращений к `B2bking_Globalhelper::` выявила второй устаревший вызов в `admin/class-b2bking-admin.php`: `B2bking_Globalhelper::sync_wpml_product_meta($post_id)`. Фактическое публичное объявление в `includes/class-b2bking-global-helper.php` — `codematrix_b2b_sync_wpml_product_meta($source_id, $target_id = 0, $only_meta_key = '')`.

Исправлен один callsite с сохранением аргумента и поведения: вызов теперь обращается к `B2bking_Globalhelper::codematrix_b2b_sync_wpml_product_meta($post_id)`. Проверка файла подтвердила, что старое имя встречалось в нём один раз. Коммит: `f949f6635ea1a56c7358f32adc0b7d05d01e6c90`.

GitHub Actions на этом коммите прошли полностью:
- Static checks — PHP 8.2, 8.3, 8.4 и 8.5.
- WordPress/WooCommerce runtime smoke — PHP 8.2 и 8.5.
- WooCommerce order storage compatibility — HPOS и legacy storage, PHP 8.2 и 8.5.

Таким образом, оба выявленных устаревших WPML callsite исправлены и подтверждены runtime/order-storage CI. Это закрывает найденные ссылки на четыре WPML-метода Globalhelper в проверенных местах, но не является завершением общего аудита всех публичных методов и callback/string references.


## 74. MCP component — public methods and callback targets (2027-01-02)

In commit `cbd84931bf25bdd2ce951c37e29d527185271305`, all 41 public static methods in `includes/components/class-b2bking-mcp.php` were renamed to the `codematrix_b2b_mcp_*` namespace. This includes the WordPress category/ability registration callbacks, all ability execution callbacks, permission callbacks and the component initializer. The two WordPress hook registrations, the `B2bking_Mcp::init()` bootstrap call, and every in-class callback target were updated together.

The 26 registered ability IDs remain unchanged (for example `b2bking/get-guide` and `b2bking/list-groups`). WordPress Abilities API hook names, input schemas, permission behavior, response shapes and external identifiers were not changed. The 41 public declarations were checked after the commit: all use the new prefix, and no old public method identifiers remain in the component source.

GitHub Actions for this commit were still queued at the time of verification; CI success is not yet confirmed.


### MCP public-method test references — correction (2027-01-02)

The first runtime smoke-test run after the public-method rename exposed stale test-only references in `tests/runtime/wp-smoke.php` and `tests/php/validation-tests.php`. Updated the ReflectionMethod targets and direct static calls to the new `codematrix_b2b_mcp_*` method names. No compatibility aliases were added to the production class. A follow-up source scan of both test files found no remaining references to the old MCP public method names. Runtime CI was running after the test correction; its final result remains pending.


### MCP, Shopify REST and Dynamic Rules — test references and CI revalidated (2027-01-02)

После синхронизации тестовых ссылок на переименованные публичные методы MCP и Shopify REST runtime smoke на промежуточных коммитах выявил ещё две группы устаревших обращений: тестовые вызовы Shopify REST и обращения к методам Dynamic Rules в `tests/runtime/wp-smoke.php`. Они исправлены; дополнительно обновлён вызов `get_applicable_products_total_quantity_label()` в редакторе Dynamic Rules.

На актуальном коммите `3bd2ad3` все три GitHub Actions workflow завершились успешно:
- Static checks — success.
- WordPress/WooCommerce runtime smoke — success.
- WooCommerce order storage compatibility — success, HPOS и legacy storage.

Таким образом, тестовые обращения MCP, Shopify REST и Dynamic Rules синхронизированы с текущими объявлениями, а текущая ветка `main` имеет зелёный CI. Это подтверждение конкретных проверок на указанном коммите, а не завершение общего аудита публичных методов.


### Public-method naming rule correction (2027-01-02)

The `codematrix_b2b_` prefix replaces an existing product-owned `b2bking_` method prefix; it is not a requirement to prefix every public method. Originally generic public method names remain unchanged unless a specific technical reason is documented. MCP, Shopify REST, Dynamic Rule Conditions and Email Controls methods that were mechanically prefixed despite having no original `b2bking_` prefix have been restored to their generic names. Existing product-prefixed methods and public WordPress/WooCommerce contracts remain unchanged.
