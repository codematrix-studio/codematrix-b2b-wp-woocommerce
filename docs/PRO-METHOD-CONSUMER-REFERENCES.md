# PRO 5.7.00 — method consumer reference scan

**Scope:** literal references to the 174 class-scoped historical Core method identifiers in active PRO source files.  
**Reference map:** `reference-codematrixb2b:docs/PHP-METHOD-CROSS-REFERENCE.md`.  
**Main source commit:** `1df3251875d0e26e0f28ff1f12ff9942fad314f0`.

This is a navigation scan, not a semantic proof. Counts include declarations, call expressions, callback arrays, and other literal mentions. The original line-number snapshot predates naming passes 12–17; entries for renamed methods below are superseded by the current-state addendum at the end of this file. A method appearing in multiple classes must be interpreted in its class context.

## Batch 1 — seven main PRO classes

### `includes/class-b2bking.php`

- `b2bking_calculate_rule_numbers_database`: 4 occurrence(s), line(s) 5343, 5366, 6515, 6540
- `b2bking_tools_page_content`: 1 occurrence(s), line(s) 4708
- `b2bking_reports_page_content`: 1 occurrence(s), line(s) 4704
- `b2bking_groups_page_content`: 1 occurrence(s), line(s) 4696
- `b2bking_b2c_users_page_content`: 1 occurrence(s), line(s) 4698
- `b2bking_logged_out_users_page_content`: 1 occurrence(s), line(s) 4700
- `b2bking_customers_page_content`: 1 occurrence(s), line(s) 4706
- `b2bking_render_crm_panel`: 1 occurrence(s), line(s) 7059
- `b2bking_dashboard_page_content`: 1 occurrence(s), line(s) 4702
- `b2bking_get_dashboard_data`: 1 occurrence(s), line(s) 5410
- `b2bking_wc_get_price_to_display`: 14 occurrence(s), line(s) 11207, 11442, 12129, 12169, 13112, 15491, 15587, 15588 …
- `b2bking_save_posts_per_page`: 3 occurrence(s), line(s) 830, 831, 5634
- `b2bkingsavefieldlabel`: 3 occurrence(s), line(s) 821, 822, 5654
- `b2bkingsavefieldplaceholder`: 3 occurrence(s), line(s) 818, 819, 5602
- `b2bking_clear_rules_caches`: 7 occurrence(s), line(s) 812, 813, 2192, 3854, 5327, 13741, 14181
- `b2bking_update_sort_menu_order`: 2 occurrence(s), line(s) 855, 4027
- `b2bking_reports_get_data`: 3 occurrence(s), line(s) 838, 839, 4874
- `b2bking_refresh_dashboard_data`: 3 occurrence(s), line(s) 834, 835, 5397
- `b2bking_get_page_content`: 3 occurrence(s), line(s) 795, 796, 4675
- `b2bking_disable_ajax_loading`: 2 occurrence(s), line(s) 799, 4743
- `b2bking_get_edit_post_type_page`: 2 occurrence(s), line(s) 4431, 4732
- `b2bking_user_is_in_list`: 9 occurrence(s), line(s) 193, 369, 389, 422, 446, 464, 485, 551 …
- `b2bking_add_email_classes`: 2 occurrence(s), line(s) 936, 6737
- `b2bking_add_email_actions`: 2 occurrence(s), line(s) 938, 6757
- `b2bking_is_login_page`: 2 occurrence(s), line(s) 1057, 7038
- `b2bking_admin_customers_ajax`: 3 occurrence(s), line(s) 741, 742, 7145
- `b2bking_crm_panel_ajax`: 2 occurrence(s), line(s) 743, 7044
- `b2bking_crm_download_file_ajax`: 2 occurrence(s), line(s) 745, 7064
- `b2bking_crm_upload_file_ajax`: 2 occurrence(s), line(s) 746, 7086
- `b2bking_crm_remove_file_ajax`: 2 occurrence(s), line(s) 747, 7107
- `b2bking_crm_save_notes_ajax`: 2 occurrence(s), line(s) 744, 7125
- `b2bkingapproveuser`: 3 occurrence(s), line(s) 673, 674, 8942
- `b2bkingrejectuser`: 3 occurrence(s), line(s) 675, 676, 9166
- `b2bkingupdateuserdata`: 3 occurrence(s), line(s) 749, 750, 13555
- `b2bking_dismiss_activate_woocommerce_admin_notice`: 2 occurrence(s), line(s) 718, 13747
- `b2bking_b2c_special_group_save_settings`: 3 occurrence(s), line(s) 720, 721, 13760
- `b2bking_logged_out_special_group_save_settings`: 3 occurrence(s), line(s) 722, 723, 13818
- `b2bking_dismiss_groups_howto_admin_notice`: 2 occurrence(s), line(s) 763, 5964
- `b2bking_dismiss_groupsrules_howto_admin_notice`: 2 occurrence(s), line(s) 764, 5977
- `b2bking_dismiss_quotefields_howto_admin_notice`: 2 occurrence(s), line(s) 766, 5990
- `b2bking_dismiss_customers_howto_admin_notice`: 2 occurrence(s), line(s) 769, 6003
- `b2bking_dismiss_conversations_howto_admin_notice`: 2 occurrence(s), line(s) 770, 6016
- `b2bking_dismiss_rules_howto_admin_notice`: 2 occurrence(s), line(s) 771, 6029
- `b2bking_dismiss_roles_howto_admin_notice`: 2 occurrence(s), line(s) 772, 6042
- `b2bking_dismiss_fields_howto_admin_notice`: 2 occurrence(s), line(s) 773, 6055
- `b2bking_dismiss_offers_howto_admin_notice`: 2 occurrence(s), line(s) 774, 6068
- `b2bkingchangefield`: 3 occurrence(s), line(s) 809, 810, 5349
- `b2bkingchangefieldrequired`: 3 occurrence(s), line(s) 815, 816, 5378
- `b2bking_dismiss_review_admin_notice`: 2 occurrence(s), line(s) 777, 5924
- `b2bking_dismiss_review_admin_notice_temporary`: 2 occurrence(s), line(s) 778, 5940
- `b2bking_individual_pricing_discount_sale_price`: 5 occurrence(s), line(s) 523, 524, 525, 526, 15203
- `b2bking_individual_pricing_discount_display_dynamic_price`: 2 occurrence(s), line(s) 529, 15416
- `b2bking_individual_pricing_discount_display_dynamic_price_in_cart`: 2 occurrence(s), line(s) 531, 15619
- `b2bking_individual_pricing_discount_display_dynamic_price_in_cart_item`: 2 occurrence(s), line(s) 533, 15887
- `b2bking_dynamic_rule_discount_regular_price`: 2 occurrence(s), line(s) 390, 391
- `b2bking_dynamic_rule_discount_sale_price`: 6 occurrence(s), line(s) 395, 396, 399, 400, 401, 402
- `b2bking_dynamic_rule_discount_sale_price_variation_hash`: 1 occurrence(s), line(s) 403
- `b2bking_dynamic_rule_discount_display_dynamic_price`: 1 occurrence(s), line(s) 406
- `b2bking_dynamic_rule_discount_display_dynamic_price_in_cart`: 1 occurrence(s), line(s) 408
- `b2bking_dynamic_rule_discount_display_dynamic_price_in_cart_item`: 1 occurrence(s), line(s) 410
- `b2bking_dynamic_rule_discount_display_dynamic_sale_badge`: 1 occurrence(s), line(s) 413
- `b2bking_save_custom_registration_fields`: 1 occurrence(s), line(s) 3823
- `b2bking_disable_payment_methods`: 2 occurrence(s), line(s) 1331, 2210
- `b2bking_has_taxonomy`: 5 occurrence(s), line(s) 10960, 10987, 10987, 11003, 11009
- `b2bking_dynamic_rule_hidden_price`: 2 occurrence(s), line(s) 448, 449
- `b2bking_dynamic_rule_hidden_price_disable_purchasable`: 2 occurrence(s), line(s) 451, 452

### `includes/class-b2bking-global-helper.php`

- `b2bking_calculate_rule_numbers_database`: 1 occurrence(s), line(s) 2814
- `b2bking_wc_get_price_to_display`: 3 occurrence(s), line(s) 1956, 2120, 2493
- `b2bking_clear_rules_caches`: 1 occurrence(s), line(s) 2812
- `b2bking_has_taxonomy`: 1 occurrence(s), line(s) 2755

### `admin/class-b2bking-admin.php`

- `b2bking_register_post_type_custom_role`: 2 occurrence(s), line(s) 187, 2411
- `b2bking_custom_role_metaboxes`: 2 occurrence(s), line(s) 189, 2467
- `b2bking_custom_role_settings_metabox_content`: 2 occurrence(s), line(s) 2473, 2481
- `b2bking_save_custom_role_metaboxes`: 2 occurrence(s), line(s) 191, 2594
- `b2bking_add_columns_custom_role_menu`: 2 occurrence(s), line(s) 193, 2642
- `b2bking_columns_custom_role_data`: 2 occurrence(s), line(s) 195, 2662
- `b2bking_register_post_type_customer_groups`: 2 occurrence(s), line(s) 114, 3984
- `b2bking_groups_metaboxes`: 2 occurrence(s), line(s) 117, 4043
- `b2bking_group_payment_shipping_metabox_content`: 2 occurrence(s), line(s) 4049, 4077
- `b2bking_group_users_metabox_content`: 2 occurrence(s), line(s) 4059, 4231
- `b2bking_group_rules_metabox_content`: 2 occurrence(s), line(s) 4067, 4323
- `b2bking_save_groups_metaboxes`: 2 occurrence(s), line(s) 119, 4570
- `b2bking_register_post_type_dynamic_rules`: 2 occurrence(s), line(s) 172, 4695
- `b2bking_rules_metaboxes`: 2 occurrence(s), line(s) 174, 4757
- `b2bking_rule_details_metabox_content`: 2 occurrence(s), line(s) 4763, 4804
- `b2bking_calculate_rule_numbers_database`: 4 occurrence(s), line(s) 84, 6171, 6369, 6919
- `b2bking_save_rules_metaboxes`: 2 occurrence(s), line(s) 176, 6331
- `b2bking_offer_details_metabox_content`: 2 occurrence(s), line(s) 7223, 7283
- `b2bking_offer_customtext_metabox_content`: 2 occurrence(s), line(s) 7231, 7628
- `b2bking_offer_access_metabox_content`: 2 occurrence(s), line(s) 7215, 7876
- `b2bking_add_columns_group_menu`: 2 occurrence(s), line(s) 121, 8618
- `b2bking_columns_group_data`: 2 occurrence(s), line(s) 123, 8634
- `b2bking_add_columns_rule_menu`: 2 occurrence(s), line(s) 181, 8659
- `b2bking_columns_rule_data`: 2 occurrence(s), line(s) 183, 8681
- `b2bking_show_user_meta_profile`: 4 occurrence(s), line(s) 221, 222, 223, 9111
- `b2bking_save_user_meta_customer_group`: 5 occurrence(s), line(s) 225, 226, 227, 228, 10274
- `b2bking_add_columns_user_table`: 2 occurrence(s), line(s) 230, 10409
- `b2bking_retrieve_group_column_contents_users_table`: 2 occurrence(s), line(s) 234, 10439
- `b2bking_enable_visibility_settings_add_category`: 2 occurrence(s), line(s) 241, 10504
- `b2bking_enable_visibility_settings_edit_category`: 2 occurrence(s), line(s) 243, 10586
- `b2bking_save_category_visibility_meta_settings`: 3 occurrence(s), line(s) 245, 246, 10691
- `b2bking_product_visibility_metabox`: 3 occurrence(s), line(s) 250, 10822, 10829
- `b2bking_product_dynamic_rules_metabox_content`: 2 occurrence(s), line(s) 10812, 10856
- `b2bking_product_visibility_metabox_content`: 2 occurrence(s), line(s) 10831, 11107
- `b2bking_product_visibility_meta_update`: 2 occurrence(s), line(s) 256, 11794
- `b2bking_individual_product_pricing_data_save`: 2 occurrence(s), line(s) 280, 11939
- `b2bking_additional_panel_in_product_page`: 2 occurrence(s), line(s) 271, 12198
- `b2bking_additional_panel_in_product_page_content`: 2 occurrence(s), line(s) 272, 12207
- `b2bking_additional_panel_product_save`: 2 occurrence(s), line(s) 274, 12492
- `b2bking_settings_page`: 2 occurrence(s), line(s) 328, 13044
- `b2bking_action_links`: 2 occurrence(s), line(s) 13171, 13175
- `b2bking_settings_init`: 2 occurrence(s), line(s) 326, 13195
- `b2bking_settings_page_content`: 2 occurrence(s), line(s) 13051, 13243
- `b2bking_maybe_redirect_to_welcome_page`: 2 occurrence(s), line(s) 30, 1164
- `b2bking_welcome_page_content`: 2 occurrence(s), line(s) 13147, 13249
- `b2bking_tools_page_content`: 2 occurrence(s), line(s) 13158, 13278
- `b2bking_reports_page_content`: 2 occurrence(s), line(s) 13103, 14033
- `b2bking_groups_page_content`: 2 occurrence(s), line(s) 13114, 13639
- `b2bking_b2c_users_page_content`: 2 occurrence(s), line(s) 13125, 13702
- `b2bking_logged_out_users_page_content`: 2 occurrence(s), line(s) 13136, 13867
- `b2bking_show_header_bar_b2bking_posts`: 2 occurrence(s), line(s) 54, 1032
- `b2bking_customers_page_content`: 2 occurrence(s), line(s) 13092, 14380
- `b2bking_render_crm_panel`: 2 occurrence(s), line(s) 9505, 15025
- `b2bking_dashboard_page_content`: 2 occurrence(s), line(s) 13070, 15381
- `b2bking_get_dashboard_data`: 2 occurrence(s), line(s) 15376, 15395
- `b2bking_admin_order_meta_billing`: 2 occurrence(s), line(s) 268, 15752
- `b2bking_plugin_dependencies`: 2 occurrence(s), line(s) 36, 16866
- `b2bking_quotefields_howto`: 2 occurrence(s), line(s) 18, 1748
- `b2bking_groups_howto`: 2 occurrence(s), line(s) 16, 1765
- `b2bking_conversations_howto`: 2 occurrence(s), line(s) 19, 1781
- `b2bking_offers_howto`: 2 occurrence(s), line(s) 20, 1797
- `b2bking_rules_howto`: 2 occurrence(s), line(s) 21, 1813
- `b2bking_roles_howto`: 2 occurrence(s), line(s) 22, 1829
- `b2bking_fields_howto`: 2 occurrence(s), line(s) 23, 1845
- `b2bking_customers_howto`: 2 occurrence(s), line(s) 24, 1861
- `b2bking_clear_rules_caches`: 2 occurrence(s), line(s) 941, 10396
- `b2bking_register_post_type_custom_field`: 2 occurrence(s), line(s) 199, 2722
- `b2bking_custom_field_metaboxes`: 2 occurrence(s), line(s) 201, 2778
- `b2bking_custom_field_settings_metabox_content`: 2 occurrence(s), line(s) 2784, 2800
- `b2bking_custom_field_billing_connection_metabox_content`: 2 occurrence(s), line(s) 2792, 2983
- `b2bking_save_custom_field_metaboxes`: 2 occurrence(s), line(s) 203, 3222
- `b2bking_add_columns_custom_field_menu`: 2 occurrence(s), line(s) 205, 3367
- `b2bking_columns_custom_field_data`: 2 occurrence(s), line(s) 207, 3392
- `b2bking_register_post_type_offer`: 2 occurrence(s), line(s) 154, 7152
- `b2bking_offers_metaboxes`: 2 occurrence(s), line(s) 156, 7209
- `b2bking_save_offers_metaboxes`: 2 occurrence(s), line(s) 158, 7668
- `b2bking_register_post_type_conversation`: 2 occurrence(s), line(s) 139, 8089
- `b2bking_conversations_metaboxes`: 2 occurrence(s), line(s) 141, 8144
- `b2bking_conversation_details_metabox_content`: 2 occurrence(s), line(s) 8150, 8167
- `b2bking_conversation_messaging_metabox_content`: 2 occurrence(s), line(s) 8158, 8252
- `b2bking_save_conversations_metaboxes`: 2 occurrence(s), line(s) 143, 8385
- `b2bking_add_columns_offer_menu`: 2 occurrence(s), line(s) 160, 8459
- `b2bking_columns_offer_data`: 2 occurrence(s), line(s) 162, 8480
- `b2bking_hide_offer_post`: 2 occurrence(s), line(s) 164, 8590
- `b2bking_add_columns_conversation_menu`: 2 occurrence(s), line(s) 145, 8985
- `b2bking_onboarding_notification`: 2 occurrence(s), line(s) 26, 1088

### `admin/class-b2bking-settings.php`

- `b2bking_registration_roles_dropdown_setting_description`: 2 occurrence(s), line(s) 102, 1384
- `b2bking_approval_required_all_users_setting_description`: 2 occurrence(s), line(s) 121, 1402
- `b2bking_registration_at_checkout_setting_description`: 2 occurrence(s), line(s) 106, 1420
- `b2bking_isactivetab`: 19 occurrence(s), line(s) 2113, 2118, 2123, 2128, 2133, 2138, 2142, 2147 …
- `b2bking_current_tab_setting_content`: 2 occurrence(s), line(s) 21, 1255
- `b2bking_registration_roles_dropdown_setting_content`: 2 occurrence(s), line(s) 102, 1394
- `b2bking_approval_required_all_users_setting_content`: 2 occurrence(s), line(s) 121, 1412
- `b2bking_registration_at_checkout_setting_content`: 2 occurrence(s), line(s) 106, 1427

### `public/class-b2bking-public.php`

- `b2bking_register_post_type_custom_role`: 1 occurrence(s), line(s) 76
- `b2bking_register_post_type_customer_groups`: 1 occurrence(s), line(s) 72
- `b2bking_register_post_type_dynamic_rules`: 1 occurrence(s), line(s) 75
- `b2bking_wc_get_price_to_display`: 50 occurrence(s), line(s) 2223, 2231, 2263, 2269, 2299, 2468, 2476, 2509 …
- `b2bking_clear_rules_caches`: 3 occurrence(s), line(s) 1303, 1591, 1907
- `b2bking_user_is_in_list`: 16 occurrence(s), line(s) 496, 506, 517, 556, 567, 589, 602, 619 …
- `b2bking_individual_pricing_fixed_price`: 7 occurrence(s), line(s) 890, 891, 893, 894, 895, 896, 4498
- `b2bking_individual_pricing_discount_sale_price`: 5 occurrence(s), line(s) 903, 904, 905, 906, 4855
- `b2bking_individual_pricing_discount_display_dynamic_price`: 2 occurrence(s), line(s) 910, 5072
- `b2bking_individual_pricing_discount_display_dynamic_price_in_cart`: 2 occurrence(s), line(s) 912, 5283
- `b2bking_individual_pricing_discount_display_dynamic_price_in_cart_item`: 2 occurrence(s), line(s) 915, 5609
- `b2bking_dynamic_rule_cart_discount`: 1 occurrence(s), line(s) 497
- `b2bking_dynamic_rule_discount_regular_price`: 2 occurrence(s), line(s) 519, 520
- `b2bking_dynamic_rule_discount_sale_price`: 4 occurrence(s), line(s) 522, 523, 524, 525
- `b2bking_dynamic_rule_discount_sale_price_variation_hash`: 2 occurrence(s), line(s) 526, 917
- `b2bking_dynamic_rule_discount_display_dynamic_price`: 1 occurrence(s), line(s) 529
- `b2bking_dynamic_rule_discount_display_dynamic_price_in_cart`: 1 occurrence(s), line(s) 531
- `b2bking_dynamic_rule_discount_display_dynamic_price_in_cart_item`: 1 occurrence(s), line(s) 533
- `b2bking_dynamic_rule_discount_display_dynamic_sale_badge`: 2 occurrence(s), line(s) 536, 1962
- `b2bking_variable_cache_bust`: 2 occurrence(s), line(s) 578, 2344
- `b2bking_check_user_approval_on_login`: 2 occurrence(s), line(s) 147, 5860
- `b2bking_modify_new_account_email`: 2 occurrence(s), line(s) 159, 5919
- `b2bking_custom_registration_fields`: 4 occurrence(s), line(s) 108, 7368, 11557, 11865
- `b2bking_custom_registration_fields_checkout`: 2 occurrence(s), line(s) 116, 7702
- `b2bking_save_custom_registration_fields`: 3 occurrence(s), line(s) 130, 131, 8096
- `b2bking_check_user_approval_on_registration`: 2 occurrence(s), line(s) 142, 8484
- `b2bking_check_user_approval_on_registration_checkout`: 2 occurrence(s), line(s) 155, 8535
- `b2bking_disable_shipping_methods`: 3 occurrence(s), line(s) 1007, 1008, 9704
- `b2bking_register_post_type_custom_field`: 1 occurrence(s), line(s) 77
- `b2bking_register_post_type_offer`: 1 occurrence(s), line(s) 74
- `b2bking_register_post_type_conversation`: 1 occurrence(s), line(s) 73
- `b2bking_hide_offer_post`: 2 occurrence(s), line(s) 178, 10650
- `b2bking_dynamic_rule_hidden_price`: 3 occurrence(s), line(s) 604, 605, 2596
- `b2bking_dynamic_rule_hidden_price_disable_purchasable`: 4 occurrence(s), line(s) 607, 608, 2598, 15488

### `public/class-b2bking-dynamic-rules.php`

- `b2bking_wc_get_price_to_display`: 1 occurrence(s), line(s) 5012
- `b2bking_dynamic_rule_cart_discount`: 2 occurrence(s), line(s) 11, 260
- `b2bking_dynamic_rule_discount_regular_price`: 2 occurrence(s), line(s) 13, 2478
- `b2bking_dynamic_rule_discount_sale_price`: 3 occurrence(s), line(s) 14, 2555, 15117
- `b2bking_dynamic_rule_discount_sale_price_variation_hash`: 1 occurrence(s), line(s) 3156
- `b2bking_dynamic_rule_discount_display_dynamic_price`: 2 occurrence(s), line(s) 15, 3178
- `b2bking_dynamic_rule_discount_display_dynamic_price_in_cart`: 2 occurrence(s), line(s) 16, 3835
- `b2bking_dynamic_rule_discount_display_dynamic_price_in_cart_item`: 2 occurrence(s), line(s) 17, 4443
- `b2bking_dynamic_rule_discount_display_dynamic_sale_badge`: 2 occurrence(s), line(s) 18, 5029
- `b2bking_has_taxonomy`: 45 occurrence(s), line(s) 1000, 1000, 1523, 2228, 2314, 2905, 2994, 3544 …
- `b2bking_dynamic_rule_hidden_price`: 2 occurrence(s), line(s) 8, 40
- `b2bking_dynamic_rule_hidden_price_disable_purchasable`: 2 occurrence(s), line(s) 9, 128

### `includes/class-b2bking-activator.php`

- `b2bking_register_post_type_custom_role`: 1 occurrence(s), line(s) 23
- `b2bking_register_post_type_customer_groups`: 1 occurrence(s), line(s) 19
- `b2bking_register_post_type_dynamic_rules`: 1 occurrence(s), line(s) 22
- `b2bking_register_post_type_custom_field`: 1 occurrence(s), line(s) 24
- `b2bking_register_post_type_offer`: 1 occurrence(s), line(s) 21
- `b2bking_register_post_type_conversation`: 1 occurrence(s), line(s) 20


## Batch 2 — Dashboard, gateways, Blocks and components

### `admin/class-b2bking-dashboard-stats.php`

No historical mapped identifiers found.

### `includes/blocks/class-b2bking-company-approval-gateway-blocks.php`

No historical mapped identifiers found.

### `includes/blocks/class-b2bking-credit-gateway-blocks.php`

No historical mapped identifiers found.

### `includes/blocks/class-b2bking-invoice-gateway-blocks.php`

No historical mapped identifiers found.

### `includes/blocks/class-b2bking-purchase-order-gateway-blocks.php`

No historical mapped identifiers found.

### `includes/class-b2bking-company-approval-gateway.php`

No historical mapped identifiers found.

### `includes/class-b2bking-invoice-gateway.php`

No historical mapped identifiers found.

### `includes/class-b2bking-purchase-order-gateway.php`

No historical mapped identifiers found.

### `includes/components/class-b2bking-dynamic-rule-conditions.php`

- `b2bking_has_taxonomy`: 2 occurrence(s), line(s) 280, 281

### `includes/components/class-b2bking-email-controls.php`

No historical mapped identifiers found.

## Batch 3 — MCP, Shopify, emails and Customer Pricing

### `includes/components/class-b2bking-mcp.php`

- `b2bking_register_post_type_custom_role`: 1 occurrence(s), line(s) 5172
- `b2bking_register_post_type_customer_groups`: 1 occurrence(s), line(s) 5166
- `b2bking_register_post_type_dynamic_rules`: 1 occurrence(s), line(s) 5169
- `b2bking_calculate_rule_numbers_database`: 5 occurrence(s), line(s) 4753, 4761, 4778, 4783, 4837
- `b2bking_register_post_type_custom_field`: 1 occurrence(s), line(s) 5175

### `includes/components/class-b2bking-shopify-rest.php`

No historical mapped identifiers found.

### `includes/emails/class-b2bking-new-customer-email.php`

No historical mapped identifiers found.

### `includes/emails/class-b2bking-new-customer-requires-approval-email.php`

No historical mapped identifiers found.

### `includes/emails/class-b2bking-new-message-email.php`

No historical mapped identifiers found.

### `includes/emails/class-b2bking-new-offer-email.php`

No historical mapped identifiers found.

### `includes/emails/class-b2bking-quote-received-email.php`

No historical mapped identifiers found.

### `includes/emails/class-b2bking-your-account-approved-email.php`

No historical mapped identifiers found.

### `includes/emails/class-b2bking-your-account-rejected-email.php`

No historical mapped identifiers found.

### `modules/customer-pricing/class-customer-pricing.php`

No historical mapped identifiers found.

## Batch 4 — Dynamic Rules Pro, Early Access, Group Rules, Price Storage and Registration Files

### `modules/dynamic-rules/class-dynamic-rules-pro.php`

- `b2bking_calculate_rule_numbers_database`: 6 occurrence(s), line(s) 432, 476, 1234, 1329, 1364, 1398
- `b2bkingchangefield`: 3 occurrence(s), line(s) 420, 1323, 1357

### `modules/early-access/access.php`

No historical mapped identifiers found.

### `modules/group-rules/class-group-rules-pro-log.php`

No historical mapped identifiers found.

### `modules/group-rules/class-group-rules-pro.php`

- `b2bking_clear_rules_caches`: 2 occurrence(s), line(s) 2098, 2982

### `modules/price-storage/class-b2bking-price-storage-admin.php`

No historical mapped identifiers found.

### `modules/price-storage/class-b2bking-price-storage-cli.php`

No historical mapped identifiers found.

### `modules/price-storage/class-b2bking-price-storage-job.php`

No historical mapped identifiers found.

### `modules/price-storage/class-b2bking-price-storage-myisam.php`

No historical mapped identifiers found.

### `modules/price-storage/class-b2bking-price-storage.php`

No historical mapped identifiers found.

### `modules/registration-files/class-b2bking-registration-files.php`

No historical mapped identifiers found.


## Post-scan update — naming pass 1 (2026-12-30)

The four batch sections above are the pre-rename baseline. Three Admin post-type registration methods have since been renamed, with all known references updated in the Admin, Activator and Public classes:

- `b2bking_register_post_type_custom_role` → `codematrix_b2b_register_post_type_custom_role`
- `b2bking_register_post_type_customer_groups` → `codematrix_b2b_register_post_type_customer_groups`
- `b2bking_register_post_type_dynamic_rules` → `codematrix_b2b_register_post_type_dynamic_rules`

Literal verification after the change: zero old-name occurrences remain in the three updated files. The full pre-rename reference scan remains useful as an audit trail; consult section 6 of `PRO-PHP-METHOD-CROSS-REFERENCE.md` for the updated state. The next pass must include the remaining three Admin post-type methods and their Public callbacks, not just declarations in Admin.


## Post-scan update — naming pass 2 (2026-12-30)

Three additional Admin post-type registration methods were renamed, with references updated in Admin, Public and Activator:

- `b2bking_register_post_type_custom_field` → `codematrix_b2b_register_post_type_custom_field`
- `b2bking_register_post_type_offer` → `codematrix_b2b_register_post_type_offer`
- `b2bking_register_post_type_conversation` → `codematrix_b2b_register_post_type_conversation`

The old names now have zero occurrences in the three updated files. This completes the six historical Admin post-type registration method renames identified in the first two passes. Pass 2 validation passed: runtime `52647981453` (PHP 8.2/8.5), storage compatibility `52647981500` (all four Legacy/HPOS jobs), and static checks `52647981380`.


## Post-scan update — naming pass 3 (2026-12-30)

Three Global Helper methods were renamed and all discovered consumers were updated across seven files:

- `b2bking_wc_get_price_to_display` → `codematrix_b2b_wc_get_price_to_display`
- `b2bking_has_taxonomy` → `codematrix_b2b_has_taxonomy`
- `b2bking_clear_rules_caches` → `codematrix_b2b_clear_rules_caches`

All three old names have zero occurrences across the seven updated PHP files. Two JS source-boundary assertions were updated to follow the renamed `codematrix_b2b_clear_rules_caches` method. Validation passed: runtime `52649854272`, storage compatibility `52649854287`, static `52650255427`.


## Post-scan update — naming pass 4 (2026-12-30)

Five custom-role Admin methods were renamed in `admin/class-b2king-admin.php`. The pre-rename scan showed all five identifiers confined to this file, with two occurrences each. Post-change verification found zero old-name occurrences. The JS metabox-security test was aligned to the new `codematrix_b2b_save_custom_role_metaboxes` method name.

Validation passed: runtime `52651533654`, Legacy/HPOS `52651533596`, static `52651573570`.


## Post-scan update — naming pass 10

The two Settings render callbacks `b2bking_approval_required_all_users_setting_content` and `b2bking_registration_at_checkout_setting_content` were renamed to `codematrix_b2b_render_approval_required_all_users_setting_content` and `codematrix_b2b_render_registration_at_checkout_setting_content`. Both registrations in `add_settings_field()` were updated. The option names and Settings API field IDs were deliberately left unchanged.

Regression coverage: `tests/js/admin-settings-method-naming.test.js` checks the old names are absent and the new declarations and callback references exist. CI validation is pending.


## Post-scan update — naming pass 11

Five Settings methods were renamed in `admin/class-b2bking-settings.php`: the three registration-setting description callbacks, `b2bking_isactivetab` and `b2bking_current_tab_setting_content`. Their consumers were all within the Settings class: three direct `add_settings_field()` description callbacks, tab-template calls, and the hidden current-tab Settings API callback. All references in the class were updated. The seven-method Settings naming regression test checks absence of the old identifiers and presence of the new declarations/references. The earlier occurrence lists above remain the pre-rename scan baseline.


## Current-state addendum — passes 12–17 (2026-12-30)

The original scan above is retained as historical evidence. The following identifiers were verified against current `main`; the counts below are exact literal occurrences in the two affected class files, including declarations and consumers.

- `codematrix_b2b_register_admin_menu`: 2 occurrence(s) in current `admin/class-b2bking-admin.php`.
- `codematrix_b2b_filter_plugin_action_links`: 2 occurrence(s) in current `admin/class-b2bking-admin.php`.
- `codematrix_b2b_initialize_plugin_settings`: 2 occurrence(s) in current `admin/class-b2bking-admin.php`.
- `codematrix_b2b_render_settings_page`: 2 occurrence(s) in current `admin/class-b2bking-admin.php`.
- `codematrix_b2b_maybe_redirect_to_welcome_page`: 2 occurrence(s) in current `admin/class-b2bking-admin.php`.
- `codematrix_b2b_render_welcome_page`: 2 occurrence(s) in current `admin/class-b2bking-admin.php`.
- `codematrix_b2b_render_tools_page`: 2 occurrence(s) in current `admin/class-b2bking-admin.php`.
- `codematrix_b2b_render_reports_page`: 2 occurrence(s) in current `admin/class-b2bking-admin.php`.
- `codematrix_b2b_render_groups_page`: 2 occurrence(s) in current `admin/class-b2bking-admin.php`.
- `codematrix_b2b_render_b2c_users_page`: 2 occurrence(s) in current `admin/class-b2bking-admin.php`.
- `codematrix_b2b_render_logged_out_users_page`: 2 occurrence(s) in current `admin/class-b2bking-admin.php`.
- `codematrix_b2b_render_customers_page`: 2 occurrence(s) in current `admin/class-b2bking-admin.php`.
- `codematrix_b2b_show_onboarding_notice`: 2 occurrence(s) in current `admin/class-b2bking-admin.php`.
- `codematrix_b2b_show_review_notice`: 2 occurrence(s) in current `admin/class-b2bking-admin.php`.
- `codematrix_b2b_show_private_store_deactivated_notice`: 2 occurrence(s) in current `admin/class-b2bking-admin.php`.
- `codematrix_b2b_render_registration_roles_dropdown_setting_content`: 2 occurrence(s) in current `admin/class-b2bking-settings.php`.
- `codematrix_b2b_is_undecoded_compact_product_request`: 3 occurrence(s) in current `admin/class-b2bking-admin.php`.
- `codematrix_b2b_get_compact_product_request_error`: 10 occurrence(s) in current `admin/class-b2bking-admin.php`.
- `codematrix_b2b_get_product_post_input`: 6 occurrence(s) in current `admin/class-b2bking-admin.php`.
- `codematrix_b2b_is_welcome_page`: 2 occurrence(s) in current `admin/class-b2bking-admin.php`.


## Consumer correction — MCP fallback calls after pass 1 (2026-12-30)

A follow-up scan beyond the original three pass-1 files found four remaining exact references to the old Admin post-type registration method names in `includes/components/class-b2bking-mcp.php`, inside `B2bking_Mcp::ensure_post_types()`. Those references were updated to the current static Admin methods. A dedicated regression test was added at `tests/js/mcp-post-type-registration.test.js`.

The original pass-1 statement that the old names were absent from Admin, Public and Activator was accurate for those files but did not establish repository-wide consumer completion. This addendum records the missed MCP consumer and its correction. Static CI for the production fix and the dedicated test has passed; runtime smoke for the production fix is still running.


## Consumer correction — AJAX admin page renderer dispatch (2026-12-30)

The first browser runtime run exposed six stale Admin renderer calls in `B2bking::b2bking_get_page_content()`. All six were corrected, and the regression test `tests/js/admin-ajax-page-renderer-methods.test.js` was added. The first run failed on PHP 8.2/8.5; the subsequent runtime run `52763565990` passed on both versions. Static checks for the test also passed in run `52763599875`.


## Repository-wide exact scan for naming passes 1–17 (2026-12-30)

The 61 legacy method identifiers documented in passes 1–17 were checked at exact identifier boundaries across all 37 active PRO class files and the active non-class PHP entry points/templates reviewed in this audit. No exact legacy identifier remains in those active source files after the MCP fallback and AJAX page-dispatch fixes. Substring matches inside longer, intentionally distinct names were excluded.

The only remaining old-name hits are in separate single-`b` legacy duplicate files that are not loaded by the active root entrypoint; they are recorded in the migration audit as orphan/cleanup candidates and have not been edited or deleted.


## Ретроспективная проверка имён после проходов 3–11

При проверке стандарта обнаружено, что часть ранее переименованных методов получила только нейтральное имя без префикса продукта. Исправлены все найденные объявления и потребители: методы Admin, Settings, Core и Global Helper теперь используют `codematrix_b2b_`. Вызовы глобальной функции WooCommerce `wc_get_price_to_display()` не переименовывались: изменены только вызовы метода через `b2bking()->`. Названия AJAX action `wp_ajax_*clear_rules_caches` также сохранены; изменены только callback-методы.


## CPT registration method consumer correction — final two methods

The repository-wide active-source scan found two remaining legacy-named CPT registration callbacks in `admin/class-b2bking-admin.php`: `b2bking_register_post_type_group_rules` and `b2bking_register_post_type_quote_field`. Both declarations and their `init` callback references were renamed to `codematrix_b2b_register_post_type_group_rules` and `codematrix_b2b_register_post_type_quote_field`. No other active PHP/JS consumers were found in the scanned files. The dedicated regression test now covers all eight CPT registration methods and its Activator fixture path was corrected to the actual filename. Manual Herd validation remains outstanding.

## Consumer correction — Group Rules Admin callbacks (2026-12-30)

The Group Rules CPT callback batch was checked across Admin, Group Rules module PHP, Admin JS, related JS tests and runtime fixtures. All five old method identifiers were confined to the Admin class (declaration plus callback registration). They were renamed together to `codematrix_b2b_*`; no external PHP or JS consumer required an update. Regression coverage is in `tests/js/admin-group-rule-method-naming.test.js`.

## Consumer corrections — Admin content and order callbacks (2026-12-30)

The Custom Field, Quote Field, Offer and Conversation callback scans found declarations and registrations in Admin. Existing direct references to the Custom Field, Offer and Conversation save methods in `tests/js/admin-metabox-save-security.test.js` were updated. No other direct consumers were found in the checked runtime fixtures, Public code, modules or Admin JS.

The order/billing scan found four order-list methods confined to Admin. The shared billing-fields callback existed in both Admin and Public classes; both declarations and WooCommerce filter registrations were updated. The order-meta methods were confined to Admin declarations, internal calls and hook callback arrays.

Dedicated regression tests now cover these groups. Platform hook names remain unchanged, including classic and HPOS order-list hooks and `woocommerce_process_shop_order_meta`.

## Consumer corrections — user-group, common Admin and metabox helpers (2026-12-30)

The four user-group methods were confined to Admin except `b2bking_handle_change_user_group_action`, which was directly referenced by the existing profile/bulk-save security test; that test was updated. The five common Admin callbacks were registered and consumed in Admin, with the WooCommerce dependency notice method also used as a section boundary in `admin-script-declarations.test.js`; those test boundaries were updated. The five metabox transport/security helpers were called in Admin and referenced by `admin-metabox-save-security.test.js`; all test references were updated. Dedicated regression tests now check each group.

## Consumer corrections — visibility and offer/user-list callbacks (2026-12-30)

Visibility consumers were found in Admin and Core. The WPML visibility synchronization methods also have same-named custom filter identifiers; those filter strings were deliberately preserved while only method declarations and `$this->` calls were renamed. A targeted second scan found and corrected one missed page-visibility `add_meta_boxes` callback.

The offer/user-list methods were registered in Admin, except `hide_offer_post`, which is separately registered in Public as well. Both class declarations and callback references were updated. No other direct consumers were found in the checked tests, runtime fixtures or Admin JS. Dedicated tests cover the updated callbacks and verify platform hooks remain unchanged.

## Consumer correction — rule calculation and product-list helpers (2026-12-30)

The five helper methods were declared and called within Admin. `calculate_rule_numbers_database` had additional static consumers in `includes/class-b2bking.php`, `includes/class-b2bking-global-helper.php`, and `modules/dynamic-rules/class-dynamic-rules-pro.php`; all were updated to `B2bking_Admin::codematrix_b2b_calculate_rule_numbers_database()`. The runtime fixture `tests/runtime/wp-smoke.php` contained one direct static call and was updated. No other direct references were found in the checked tests/modules. Dedicated regression coverage asserts every cross-class call.

## Consumer correction — Admin CRM/category helpers (2026-12-30)

The five Admin helper methods were declared and consumed only in `admin/class-b2bking-admin.php`. Targeted scans across Core, Global Helper, Public, Dynamic Rules, Group Rules, runtime fixtures, browser tests and CRM/profile JS tests found no external direct method references. All in-class calls were updated and a dedicated regression test was added.

## Consumer correction — CRM rule helper methods (2026-12-30)

The five CRM rule helpers were declared and consumed only inside `admin/class-b2bking-admin.php`. Targeted scans across Core, Global Helper, Public, Dynamic Rules, Group Rules and the CRM response/order-count tests found no external direct references. All in-class calls were updated; dedicated regression coverage was added.

## Consumer correction — final CRM/dashboard helpers (2026-12-30)

The CRM panel renderer, dashboard data provider and header renderer had Core static consumers; all were updated to the CodeMatrix method names. The shared admin script dependency builder was private and Admin-only, but had direct references in script-declaration tests and a runtime ReflectionMethod fixture; all were updated. The CRM panel response and order-count tests also use the renderer/data-provider method names as source-section boundaries and were updated.

## Consumer correction — Public offer/account helpers (2026-12-30)

The offer-product integration helper had separate implementations in Public, Core and Global Helper; each was renamed and its local calls updated. The offer-in-cart and user-list helpers had separate Public and Core implementations, both updated. The account endpoint methods were declared in Public and called statically from Core; both declarations and static calls were updated. The runtime smoke fixture directly calls the user-list helper and was updated. Targeted JS test scans found no other direct method consumers.

## Consumer correction — tiered pricing helpers (2026-12-30)

All five tiered-pricing helper declarations and consumers are within `public/class-b2bking-public.php`. The test scan found one direct source assertion in `tests/js/tiered-pricing-utils.test.js`; it was updated to the new method name. No other direct consumers were found in Core, Global Helper, Public Dynamic Rules, Customer Pricing or the checked tiered-pricing tests.

## Consumer correction — Public account and registration helpers (2026-12-30)

The five methods were declared and consumed in Public. `get_all_subaccounts` also had direct calls in Core; those were updated to `codematrix_b2b_get_all_subaccounts`. Targeted scans across Global Helper, Dynamic Rules, Customer Pricing, Registration Files, runtime fixtures and the related public tests found no further direct references.

## Consumer correction — Public registration, bulk-order and agent helpers (2026-12-30)

The Public approval-message helper, registration-upload-failure notice helper, internal bulk-order shortcode renderer and excluded-category initializer were referenced only inside the Public class. The initializer is registered as a callback from the same class; all calls and registration were updated. Public shortcode tags and the custom upload-failure action were deliberately preserved.

The agent-access check, current-agent-ID helper and dynamic-price replacement helper each have separate Public and Core implementations; declarations and direct calls were updated in both classes. The purchase-order method rename helper is Public-only and its calls are internal to Public. The subaccount traversal helper was already renamed in both Public and Core to `codematrix_b2b_get_all_subaccounts`; the cross-class scan found no remaining unprefixed calls. Dedicated regression tests were added.

## Consumer inventory correction — Public direct-call methods (2026-12-30)

An exact-token consumer scan corrected the earlier remaining-count estimates. The five tiered-pricing helpers and five Public account/registration helpers were renamed in their respective passes. Pass 35 renamed the remaining four methods (`check_user_is_agent_with_access`, `get_current_agent_id`, `dynamic_replace_prices_with_quotes`, `dynamic_rename_purchase_order_method`) in Public/Core and updated all direct consumers. The Public no-callable-array inventory is closed with zero remaining methods.

## Consumer correction — approval-message Settings callbacks (2026-12-30)

The six approval-message helper methods were declared and consumed only within `admin/class-b2bking-settings.php`: two static default providers, two description callbacks and two content callbacks. Their Settings API callback registrations and internal static calls were updated. The persisted option names and form field names were intentionally preserved. A dedicated test checks declarations, references and unchanged option IDs.

## Consumer correction — Core tax/fee/order/sitemap helpers (2026-12-30)

The five Core helpers were declared and consumed only in `includes/class-b2bking.php`. Scans across Public, Global Helper, payment gateway classes, runtime smoke and the relevant order/checkout tests found no external direct method consumers. The `woocommerce_order_pay` method is a class helper, not a WordPress hook; its method declaration and direct call were renamed without changing the local output variable or platform behavior.

## Consumer correction — Core page and quote validation helpers (2026-12-30)

The five helpers were declared and consumed only in the active Core file `includes/class-b2bking.php`. The quote ticket test contained direct source references to `b2bking_validate_quote_ticket`; those were updated. The AJAX action names and handlers were not renamed.

## Consumer correction — Dashboard and remaining Admin callbacks (2026-12-30)

The dashboard page renderer had one Admin menu callback registration and one Core static caller; both now target `codematrix_b2b_dashboard_page_content`.

The nine how-to notice methods were declared and registered only in Admin. Their PHP callback names and `admin_notices` registrations were updated. The notice CSS classes and user dismissal metadata remain unchanged.

The nine remaining Admin callbacks were mapped to their registrations: `wp_insert_post_data`, `admin_footer`, `admin_post`, `add_meta_boxes`, WooCommerce formatted billing address and coupon option hooks. The price-import runtime fixture and test source anchor were updated. The system-product release action and nonce identifiers were explicitly preserved; only the callback method changed. A declaration scan of the active Admin class now reports zero `b2bking_*` method declarations.

## Consumer correction — Core coupon/account/tiered helpers (2026-12-30)

The five helpers were declared and consumed only in the active Core class. The targeted scan found no direct consumers in Public, Global Helper, Customer Pricing, Dynamic Rules, Group Rules, payment gateways or the checked runtime/tests. WooCommerce Subscriptions action strings in the coupon helper remain unchanged.

## Consumer correction — Core stock and visibility helpers (2026-12-30)

The nine stock/visibility helpers were declared and consumed only in `includes/class-b2bking.php`. The source scan covered Public, Global Helper, price storage, Customer Pricing, Dynamic Rules, Group Rules and runtime/stock-related tests. All direct calls were updated in Core; no external direct consumers were found. Actual WooCommerce stock lifecycle hooks and filters remain unchanged.

## Consumer correction — preserve endpoint flush cache marker (2026-12-30)

The endpoint helper method rename must not rename the separate stored option. Core continues to read/write `b2bking_account_endpoints_flushed`, and Global Helper continues to delete that same key. A broad replacement briefly changed it; the original option identifier was restored and a regression assertion now protects all three operations.

## Consumer/data-key correction — account-endpoint option (2026-12-30)

The method-only rename of `b2bking_account_endpoints()` had unintentionally changed the separate persisted option key `b2bking_account_endpoints_flushed` in Core and Global Helper. Restored the exact original option key in the read, update and delete operations. Added a regression test that requires the old persisted key and rejects the accidental CodeMatrix variant. No migration or data rewrite was performed.

## Consumer correction — approval message option key (2026-12-30)

The Public approval-notice method rename briefly changed the option key because the option name shared the method-name prefix. This was a collateral change, not an intended migration. The original `b2bking_approval_pending_frontend_text_setting` key is restored and matches the Settings API; only the PHP method/call sites use the CodeMatrix prefix. Regression coverage checks this distinction.


## Current-state correction — public method prefix migration (2027-01-02)

The historical consumer scan above covers the 174 class-scoped Core method mappings and earlier naming passes. A separate pass then audited every public method declaration in the three active Core/Public source files, including PHP methods with omitted visibility (implicitly public). All 337 distinct remaining legacy-prefixed public method identifiers were migrated to `codematrix_b2b_...`; direct source references and the runtime smoke fixture were synchronized. A subsequent declaration scan across all 37 active PRO class files found no remaining public or implicitly public method declarations with the `b2bking_` prefix. This does not assert that product-owned hooks, storage identifiers, global functions, or every arbitrary string reference have been migrated.
