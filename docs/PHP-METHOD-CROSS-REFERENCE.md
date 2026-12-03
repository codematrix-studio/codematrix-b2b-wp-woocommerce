# PHP method cross-reference: legacy identifiers

**Дата:** 3 декабря 2026 года.  
**Ветка:** `main`.  
**Scope:** 12 собственных class files; 174 public legacy method names остаются доступными: 163 исходных legacy declarations и 11 deprecated compatibility wrappers. Три новых CodeMatrix method names отражены отдельно. Глобальные функции `b2bking()` и `b2bking_limit_groups_number_text()` исключены.  
**Назначение:** точная навигационная инвентаризация declarations и literal references. Это не доказательство отсутствия Premium/third-party consumers и не разрешение на переименование.

## Как читать карту

- `Видимость` — visibility на declaration.
- `Строка` — строка объявления в соответствующем PHP-файле `main`.
- `Вхождения` — все точные word-boundary occurrences в 12 собственных class files, включая declaration; это сырой статический счётчик, не число вызовов.
- `Файлы и строки` — все найденные места упоминания. Callback/hook/direct-call semantics сверяются отдельно по исходному контексту и разделу 36 `NAMING-AUDIT.md`.
- Отсутствие ссылки в Core не исключает внешнего вызова через legacy class aliases или `b2bking()`.

## Инвентаризация

### CodeMatrixB2B_Admin

| Метод | Видимость | Объявление | Вхождения | Файлы и строки |
|---|---|---:|---:|---|
| `b2bking_register_post_type_custom_role()` | public | 168 | 3 | admin/class-codematrix-b2b-admin.php:84<br>admin/class-codematrix-b2b-admin.php:168<br>includes/class-codematrix-b2b-activator.php:20 |
| `custom_role_metaboxes()` | public | 221 | 4 | admin/class-codematrix-b2b-admin.php:86<br>admin/class-codematrix-b2b-admin.php:221<br>admin/class-codematrix-b2b-admin.php:8339<br>admin/class-codematrix-b2b-admin.php:8342 |
| `b2bking_custom_role_metaboxes()` (deprecated wrapper) | public | 8341 | 1 | admin/class-codematrix-b2b-admin.php:8341 |
| `custom_role_settings_metabox_content()` | public | 236 | 4 | admin/class-codematrix-b2b-admin.php:227<br>admin/class-codematrix-b2b-admin.php:236<br>admin/class-codematrix-b2b-admin.php:8348<br>admin/class-codematrix-b2b-admin.php:8351 |
| `b2bking_custom_role_settings_metabox_content()` (deprecated wrapper) | public | 8350 | 1 | admin/class-codematrix-b2b-admin.php:8350 |
| `save_custom_role_metaboxes()` | public | 337 | 4 | admin/class-codematrix-b2b-admin.php:88<br>admin/class-codematrix-b2b-admin.php:337<br>admin/class-codematrix-b2b-admin.php:8357<br>admin/class-codematrix-b2b-admin.php:8360 |
| `b2bking_save_custom_role_metaboxes()` (deprecated wrapper) | public | 8359 | 1 | admin/class-codematrix-b2b-admin.php:8359 |
| `b2bking_add_columns_custom_role_menu()` | public | 381 | 2 | admin/class-codematrix-b2b-admin.php:90<br>admin/class-codematrix-b2b-admin.php:381 |
| `b2bking_columns_custom_role_data()` | public | 401 | 2 | admin/class-codematrix-b2b-admin.php:92<br>admin/class-codematrix-b2b-admin.php:401 |
| `b2bking_register_post_type_custom_field()` | public | 451 | 1 | admin/class-codematrix-b2b-admin.php:451 |
| `b2bking_custom_field_metaboxes()` | public | 504 | 1 | admin/class-codematrix-b2b-admin.php:504 |
| `b2bking_custom_field_settings_metabox_content()` | public | 526 | 2 | admin/class-codematrix-b2b-admin.php:510<br>admin/class-codematrix-b2b-admin.php:526 |
| `b2bking_custom_field_billing_connection_metabox_content()` | public | 706 | 2 | admin/class-codematrix-b2b-admin.php:518<br>admin/class-codematrix-b2b-admin.php:706 |
| `b2bking_save_custom_field_metaboxes()` | public | 876 | 1 | admin/class-codematrix-b2b-admin.php:876 |
| `b2bking_add_columns_custom_field_menu()` | public | 991 | 1 | admin/class-codematrix-b2b-admin.php:991 |
| `b2bking_columns_custom_field_data()` | public | 1012 | 1 | admin/class-codematrix-b2b-admin.php:1012 |
| `b2bking_register_post_type_customer_groups()` | public | 1074 | 3 | admin/class-codematrix-b2b-admin.php:60<br>admin/class-codematrix-b2b-admin.php:1074<br>includes/class-codematrix-b2b-activator.php:18 |
| `groups_metaboxes()` | public | 1127 | 4 | admin/class-codematrix-b2b-admin.php:62<br>admin/class-codematrix-b2b-admin.php:1127<br>admin/class-codematrix-b2b-admin.php:1162 |
| `b2bking_groups_metaboxes()` (deprecated wrapper) | public | 1161 | 1 | admin/class-codematrix-b2b-admin.php:1161 |
| `group_payment_shipping_metabox_content()` | public | 1166 | 4 | admin/class-codematrix-b2b-admin.php:1133<br>admin/class-codematrix-b2b-admin.php:1166<br>admin/class-codematrix-b2b-admin.php:1307 |
| `b2bking_group_payment_shipping_metabox_content()` (deprecated wrapper) | public | 1306 | 1 | admin/class-codematrix-b2b-admin.php:1306 |
| `group_users_metabox_content()` | public | 1311 | 4 | admin/class-codematrix-b2b-admin.php:1143<br>admin/class-codematrix-b2b-admin.php:1311<br>admin/class-codematrix-b2b-admin.php:1350 |
| `b2bking_group_users_metabox_content()` (deprecated wrapper) | public | 1349 | 1 | admin/class-codematrix-b2b-admin.php:1349 |
| `group_rules_metabox_content()` | public | 1354 | 4 | admin/class-codematrix-b2b-admin.php:1151<br>admin/class-codematrix-b2b-admin.php:1354<br>admin/class-codematrix-b2b-admin.php:1538 |
| `b2bking_group_rules_metabox_content()` (deprecated wrapper) | public | 1537 | 1 | admin/class-codematrix-b2b-admin.php:1537 |
| `save_groups_metaboxes()` | public | 1542 | 4 | admin/class-codematrix-b2b-admin.php:64<br>admin/class-codematrix-b2b-admin.php:1542<br>admin/class-codematrix-b2b-admin.php:1675 |
| `b2bking_save_groups_metaboxes()` (deprecated wrapper) | public | 1674 | 1 | admin/class-codematrix-b2b-admin.php:1674 |
| `b2bking_register_post_type_dynamic_rules()` | public | 1654 | 3 | admin/class-codematrix-b2b-admin.php:72<br>admin/class-codematrix-b2b-admin.php:1654<br>includes/class-codematrix-b2b-activator.php:19 |
| `b2bking_rules_metaboxes()` | public | 1707 | 2 | admin/class-codematrix-b2b-admin.php:74<br>admin/class-codematrix-b2b-admin.php:1707 |
| `b2bking_rule_details_metabox_content()` | public | 1722 | 2 | admin/class-codematrix-b2b-admin.php:1713<br>admin/class-codematrix-b2b-admin.php:1722 |
| `b2bking_calculate_rule_numbers_database()` | public | 2327 | 6 | admin/class-codematrix-b2b-admin.php:54<br>admin/class-codematrix-b2b-admin.php:2327<br>admin/class-codematrix-b2b-admin.php:3088<br>includes/class-codematrix-b2b-global-helper.php:2581<br>includes/class-codematrix-b2b.php:304<br>includes/class-codematrix-b2b.php:1993 |
| `b2bking_save_rules_metaboxes()` | public | 2910 | 2 | admin/class-codematrix-b2b-admin.php:76<br>admin/class-codematrix-b2b-admin.php:2910 |
| `b2bking_register_post_type_offer()` | public | 3093 | 1 | admin/class-codematrix-b2b-admin.php:3093 |
| `b2bking_offers_metaboxes()` | public | 3145 | 1 | admin/class-codematrix-b2b-admin.php:3145 |
| `offer_details_metabox_content()` | public | 3185 | 4 | admin/class-codematrix-b2b-admin.php:3168<br>admin/class-codematrix-b2b-admin.php:3185<br>admin/class-codematrix-b2b-admin.php:3293 |
| `b2bking_offer_details_metabox_content()` (deprecated wrapper) | public | 3292 | 1 | admin/class-codematrix-b2b-admin.php:3292 |
| `offer_customtext_metabox_content()` | public | 3296 | 4 | admin/class-codematrix-b2b-admin.php:3176<br>admin/class-codematrix-b2b-admin.php:3296<br>admin/class-codematrix-b2b-admin.php:3322 |
| `b2bking_offer_customtext_metabox_content()` (deprecated wrapper) | public | 3321 | 1 | admin/class-codematrix-b2b-admin.php:3321 |
| `b2bking_save_offers_metaboxes()` | public | 3299 | 1 | admin/class-codematrix-b2b-admin.php:3299 |
| `offer_access_metabox_content()` | public | 3365 | 4 | admin/class-codematrix-b2b-admin.php:3160<br>admin/class-codematrix-b2b-admin.php:3365<br>admin/class-codematrix-b2b-admin.php:3442 |
| `b2bking_offer_access_metabox_content()` (deprecated wrapper) | public | 3441 | 1 | admin/class-codematrix-b2b-admin.php:3441 |
| `b2bking_register_post_type_conversation()` | public | 3428 | 1 | admin/class-codematrix-b2b-admin.php:3428 |
| `b2bking_conversations_metaboxes()` | public | 3480 | 1 | admin/class-codematrix-b2b-admin.php:3480 |
| `b2bking_conversation_details_metabox_content()` | public | 3503 | 2 | admin/class-codematrix-b2b-admin.php:3486<br>admin/class-codematrix-b2b-admin.php:3503 |
| `b2bking_conversation_messaging_metabox_content()` | public | 3548 | 2 | admin/class-codematrix-b2b-admin.php:3494<br>admin/class-codematrix-b2b-admin.php:3548 |
| `b2bking_save_conversations_metaboxes()` | public | 3609 | 1 | admin/class-codematrix-b2b-admin.php:3609 |
| `b2bking_add_columns_offer_menu()` | public | 3666 | 1 | admin/class-codematrix-b2b-admin.php:3666 |
| `b2bking_columns_offer_data()` | public | 3684 | 1 | admin/class-codematrix-b2b-admin.php:3684 |
| `b2bking_hide_offer_post()` | public | 3712 | 1 | admin/class-codematrix-b2b-admin.php:3712 |
| `b2bking_add_columns_group_menu()` | public | 3719 | 2 | admin/class-codematrix-b2b-admin.php:66<br>admin/class-codematrix-b2b-admin.php:3719 |
| `b2bking_columns_group_data()` | public | 3736 | 2 | admin/class-codematrix-b2b-admin.php:68<br>admin/class-codematrix-b2b-admin.php:3736 |
| `b2bking_add_columns_rule_menu()` | public | 3754 | 2 | admin/class-codematrix-b2b-admin.php:78<br>admin/class-codematrix-b2b-admin.php:3754 |
| `b2bking_columns_rule_data()` | public | 3777 | 2 | admin/class-codematrix-b2b-admin.php:80<br>admin/class-codematrix-b2b-admin.php:3777 |
| `b2bking_add_columns_conversation_menu()` | public | 3985 | 1 | admin/class-codematrix-b2b-admin.php:3985 |
| `b2bking_show_user_meta_profile()` | public | 4007 | 4 | admin/class-codematrix-b2b-admin.php:97<br>admin/class-codematrix-b2b-admin.php:98<br>admin/class-codematrix-b2b-admin.php:99<br>admin/class-codematrix-b2b-admin.php:4007 |
| `b2bking_save_user_meta_customer_group()` | public | 4542 | 4 | admin/class-codematrix-b2b-admin.php:101<br>admin/class-codematrix-b2b-admin.php:102<br>admin/class-codematrix-b2b-admin.php:103<br>admin/class-codematrix-b2b-admin.php:4542 |
| `b2bking_add_columns_user_table()` | public | 4643 | 2 | admin/class-codematrix-b2b-admin.php:105<br>admin/class-codematrix-b2b-admin.php:4643 |
| `b2bking_retrieve_group_column_contents_users_table()` | public | 4648 | 2 | admin/class-codematrix-b2b-admin.php:107<br>admin/class-codematrix-b2b-admin.php:4648 |
| `b2bking_enable_visibility_settings_add_category()` | public | 4698 | 2 | admin/class-codematrix-b2b-admin.php:111<br>admin/class-codematrix-b2b-admin.php:4698 |
| `b2bking_enable_visibility_settings_edit_category()` | public | 4772 | 2 | admin/class-codematrix-b2b-admin.php:113<br>admin/class-codematrix-b2b-admin.php:4772 |
| `b2bking_save_category_visibility_meta_settings()` | public | 4870 | 3 | admin/class-codematrix-b2b-admin.php:115<br>admin/class-codematrix-b2b-admin.php:116<br>admin/class-codematrix-b2b-admin.php:4870 |
| `b2bking_product_visibility_metabox()` | public | 4925 | 3 | admin/class-codematrix-b2b-admin.php:120<br>admin/class-codematrix-b2b-admin.php:4925<br>admin/class-codematrix-b2b-admin.php:4929 |
| `b2bking_product_dynamic_rules_metabox_content()` | public | 4949 | 2 | admin/class-codematrix-b2b-admin.php:4940<br>admin/class-codematrix-b2b-admin.php:4949 |
| `b2bking_product_visibility_metabox_content()` | public | 5148 | 2 | admin/class-codematrix-b2b-admin.php:4931<br>admin/class-codematrix-b2b-admin.php:5148 |
| `b2bking_product_visibility_meta_update()` | public | 5163 | 2 | admin/class-codematrix-b2b-admin.php:122<br>admin/class-codematrix-b2b-admin.php:5163 |
| `b2bking_individual_product_pricing_data_save()` | public | 5229 | 2 | admin/class-codematrix-b2b-admin.php:137<br>admin/class-codematrix-b2b-admin.php:5229 |
| `b2bking_additional_panel_in_product_page()` | public | 5292 | 2 | admin/class-codematrix-b2b-admin.php:129<br>admin/class-codematrix-b2b-admin.php:5292 |
| `b2bking_additional_panel_in_product_page_content()` | public | 5301 | 2 | admin/class-codematrix-b2b-admin.php:130<br>admin/class-codematrix-b2b-admin.php:5301 |
| `b2bking_additional_panel_product_save()` | public | 5321 | 2 | admin/class-codematrix-b2b-admin.php:132<br>admin/class-codematrix-b2b-admin.php:5321 |
| `b2bking_settings_page()` | public | 5527 | 2 | admin/class-codematrix-b2b-admin.php:160<br>admin/class-codematrix-b2b-admin.php:5527 |
| `b2bking_action_links()` | public | 5706 | 2 | admin/class-codematrix-b2b-admin.php:5680<br>admin/class-codematrix-b2b-admin.php:5706 |
| `b2bking_settings_init()` | public | 5725 | 2 | admin/class-codematrix-b2b-admin.php:158<br>admin/class-codematrix-b2b-admin.php:5725 |
| `b2bking_settings_page_content()` | public | 5736 | 2 | admin/class-codematrix-b2b-admin.php:5533<br>admin/class-codematrix-b2b-admin.php:5736 |
| `b2bking_maybe_redirect_to_welcome_page()` | public | 5750 | 2 | admin/class-codematrix-b2b-admin.php:17<br>admin/class-codematrix-b2b-admin.php:5750 |
| `b2bking_welcome_page_content()` | public | 5789 | 2 | admin/class-codematrix-b2b-admin.php:5624<br>admin/class-codematrix-b2b-admin.php:5789 |
| `b2bking_offers_page_content()` | public | 5793 | 1 | admin/class-codematrix-b2b-admin.php:5793 |
| `b2bking_fields_page_content()` | public | 5806 | 1 | admin/class-codematrix-b2b-admin.php:5806 |
| `b2bking_conversations_page_content()` | public | 5819 | 1 | admin/class-codematrix-b2b-admin.php:5819 |
| `b2bking_tools_page_content()` | public | 5832 | 2 | admin/class-codematrix-b2b-admin.php:5832<br>includes/class-codematrix-b2b.php:844 |
| `b2bking_display_modules_cards()` | public | 5845 | 2 | admin/class-codematrix-b2b-admin.php:5845<br>admin/class-codematrix-b2b-admin.php:5963 |
| `b2bking_profeatures_page_content()` | public | 5945 | 3 | admin/class-codematrix-b2b-admin.php:5669<br>admin/class-codematrix-b2b-admin.php:5945<br>includes/class-codematrix-b2b.php:848 |
| `b2bking_reports_page_content()` | public | 5973 | 3 | admin/class-codematrix-b2b-admin.php:5590<br>admin/class-codematrix-b2b-admin.php:5973<br>includes/class-codematrix-b2b.php:846 |
| `b2bking_groups_page_content()` | public | 6317 | 3 | admin/class-codematrix-b2b-admin.php:5579<br>admin/class-codematrix-b2b-admin.php:6317<br>includes/class-codematrix-b2b.php:828 |
| `b2bking_b2c_users_page_content()` | public | 6380 | 3 | admin/class-codematrix-b2b-admin.php:5602<br>admin/class-codematrix-b2b-admin.php:6380<br>includes/class-codematrix-b2b.php:830 |
| `b2bking_logged_out_users_page_content()` | public | 6534 | 3 | admin/class-codematrix-b2b-admin.php:5613<br>admin/class-codematrix-b2b-admin.php:6534<br>includes/class-codematrix-b2b.php:832 |
| `b2bking_show_header_bar_b2bking_posts()` | public | 6723 | 2 | admin/class-codematrix-b2b-admin.php:143<br>admin/class-codematrix-b2b-admin.php:6723 |
| `b2bking_orderform_page_content()` | public | 6756 | 3 | admin/class-codematrix-b2b-admin.php:5635<br>admin/class-codematrix-b2b-admin.php:6756<br>includes/class-codematrix-b2b.php:838 |
| `b2bking_tieredpricing_page_content()` | public | 6777 | 3 | admin/class-codematrix-b2b-admin.php:5646<br>admin/class-codematrix-b2b-admin.php:6777<br>includes/class-codematrix-b2b.php:840 |
| `b2bking_businessregistration_page_content()` | public | 6797 | 3 | admin/class-codematrix-b2b-admin.php:5658<br>admin/class-codematrix-b2b-admin.php:6797<br>includes/class-codematrix-b2b.php:842 |
| `b2bking_customers_page_content()` | public | 6817 | 3 | admin/class-codematrix-b2b-admin.php:5568<br>admin/class-codematrix-b2b-admin.php:6817<br>includes/class-codematrix-b2b.php:836 |
| `b2bking_render_crm_panel()` | public | 7072 | 3 | admin/class-codematrix-b2b-admin.php:4308<br>admin/class-codematrix-b2b-admin.php:7072<br>includes/class-codematrix-b2b.php:1444 |
| `b2bking_dashboard_page_content()` | public | 7364 | 3 | admin/class-codematrix-b2b-admin.php:5546<br>admin/class-codematrix-b2b-admin.php:7364<br>includes/class-codematrix-b2b.php:834 |
| `b2bking_get_dashboard_data()` | public | 7637 | 3 | admin/class-codematrix-b2b-admin.php:7377<br>admin/class-codematrix-b2b-admin.php:7637<br>includes/class-codematrix-b2b.php:801 |
| `b2bking_admin_order_meta_billing()` | public | 7642 | 2 | admin/class-codematrix-b2b-admin.php:126<br>admin/class-codematrix-b2b-admin.php:7642 |
| `b2bking_plugin_dependencies()` | public | 8111 | 2 | admin/class-codematrix-b2b-admin.php:20<br>admin/class-codematrix-b2b-admin.php:8111 |
| `b2bking_onboarding_notification()` | public | 8124 | 1 | admin/class-codematrix-b2b-admin.php:8124 |
| `b2bking_quotefields_howto()` | public | 8138 | 2 | admin/class-codematrix-b2b-admin.php:9<br>admin/class-codematrix-b2b-admin.php:8138 |
| `b2bking_groups_howto()` | public | 8155 | 2 | admin/class-codematrix-b2b-admin.php:8<br>admin/class-codematrix-b2b-admin.php:8155 |
| `b2bking_conversations_howto()` | public | 8171 | 2 | admin/class-codematrix-b2b-admin.php:10<br>admin/class-codematrix-b2b-admin.php:8171 |
| `b2bking_offers_howto()` | public | 8187 | 2 | admin/class-codematrix-b2b-admin.php:11<br>admin/class-codematrix-b2b-admin.php:8187 |
| `b2bking_rules_howto()` | public | 8203 | 2 | admin/class-codematrix-b2b-admin.php:12<br>admin/class-codematrix-b2b-admin.php:8203 |
| `b2bking_roles_howto()` | public | 8219 | 2 | admin/class-codematrix-b2b-admin.php:13<br>admin/class-codematrix-b2b-admin.php:8219 |
| `b2bking_fields_howto()` | public | 8235 | 2 | admin/class-codematrix-b2b-admin.php:14<br>admin/class-codematrix-b2b-admin.php:8235 |
| `b2bking_customers_howto()` | public | 8251 | 2 | admin/class-codematrix-b2b-admin.php:15<br>admin/class-codematrix-b2b-admin.php:8251 |

### CodeMatrixB2B_Settings

| Метод | Видимость | Объявление | Вхождения | Файлы и строки |
|---|---|---:|---:|---|
| `b2bking_current_tab_setting_content()` | public | 39 | 2 | admin/class-codematrix-b2b-settings.php:18<br>admin/class-codematrix-b2b-settings.php:39 |
| `b2bking_registration_roles_dropdown_setting_description()` | public | 45 | 2 | admin/class-codematrix-b2b-settings.php:26<br>admin/class-codematrix-b2b-settings.php:45 |
| `b2bking_registration_roles_dropdown_setting_content()` | public | 56 | 2 | admin/class-codematrix-b2b-settings.php:26<br>admin/class-codematrix-b2b-settings.php:56 |
| `b2bking_approval_required_all_users_setting_description()` | public | 64 | 2 | admin/class-codematrix-b2b-settings.php:30<br>admin/class-codematrix-b2b-settings.php:64 |
| `b2bking_approval_required_all_users_setting_content()` | public | 74 | 2 | admin/class-codematrix-b2b-settings.php:30<br>admin/class-codematrix-b2b-settings.php:74 |
| `b2bking_registration_at_checkout_setting_description()` | public | 82 | 2 | admin/class-codematrix-b2b-settings.php:34<br>admin/class-codematrix-b2b-settings.php:82 |
| `b2bking_registration_at_checkout_setting_content()` | public | 89 | 2 | admin/class-codematrix-b2b-settings.php:34<br>admin/class-codematrix-b2b-settings.php:89 |
| `b2bking_isactivetab()` | public | 573 | 11 | admin/class-codematrix-b2b-settings.php:112<br>admin/class-codematrix-b2b-settings.php:116<br>admin/class-codematrix-b2b-settings.php:120<br>admin/class-codematrix-b2b-settings.php:132<br>admin/class-codematrix-b2b-settings.php:205<br>admin/class-codematrix-b2b-settings.php:265<br>admin/class-codematrix-b2b-settings.php:504<br>admin/class-codematrix-b2b-settings.php:519<br>admin/class-codematrix-b2b-settings.php:534<br>admin/class-codematrix-b2b-settings.php:549<br>admin/class-codematrix-b2b-settings.php:573 |

### CodeMatrixB2B_GlobalHelper

| Метод | Видимость | Объявление | Вхождения | Файлы и строки |
|---|---|---:|---:|---|
| `b2bking_wc_get_price_to_display()` | public | 2257 | 6 | includes/class-codematrix-b2b-global-helper.php:1808<br>includes/class-codematrix-b2b-global-helper.php:1911<br>includes/class-codematrix-b2b-global-helper.php:2257<br>includes/class-codematrix-b2b.php:2219<br>public/class-codematrix-b2b-dynamic-rules.php:5023<br>public/class-codematrix-b2b-public.php:418 |
| `b2bking_has_taxonomy()` | public | 2522 | 1 | includes/class-codematrix-b2b-global-helper.php:2522 |
| `b2bking_clear_rules_caches()` | public | 2579 | 3 | includes/class-codematrix-b2b-global-helper.php:2579<br>includes/class-codematrix-b2b.php:160<br>includes/class-codematrix-b2b.php:288 |

### CodeMatrixB2B_Core

| Метод | Видимость | Объявление | Вхождения | Файлы и строки |
|---|---|---:|---:|---|
| `b2bking_save_posts_per_page()` | public | 211 | 2 | includes/class-codematrix-b2b.php:168<br>includes/class-codematrix-b2b.php:211 |
| `b2bkingsavefieldlabel()` | public | 240 | 2 | includes/class-codematrix-b2b.php:166<br>includes/class-codematrix-b2b.php:240 |
| `b2bkingsavefieldplaceholder()` | public | 265 | 2 | includes/class-codematrix-b2b.php:164<br>includes/class-codematrix-b2b.php:265 |
| `b2bking_clear_rules_caches()` | public | 288 | 3 | includes/class-codematrix-b2b-global-helper.php:2579<br>includes/class-codematrix-b2b.php:160<br>includes/class-codematrix-b2b.php:288 |
| `b2bking_update_sort_menu_order()` | public | 310 | 2 | includes/class-codematrix-b2b.php:170<br>includes/class-codematrix-b2b.php:310 |
| `b2bking_reports_get_data()` | public | 375 | 2 | includes/class-codematrix-b2b.php:155<br>includes/class-codematrix-b2b.php:375 |
| `b2bking_refresh_dashboard_data()` | public | 788 | 2 | includes/class-codematrix-b2b.php:152<br>includes/class-codematrix-b2b.php:788 |
| `b2bking_get_page_content()` | public | 807 | 2 | includes/class-codematrix-b2b.php:146<br>includes/class-codematrix-b2b.php:807 |
| `b2bking_disable_ajax_loading()` | public | 867 | 2 | includes/class-codematrix-b2b.php:149<br>includes/class-codematrix-b2b.php:867 |
| `b2bking_get_edit_post_type_page()` | public | 887 | 2 | includes/class-codematrix-b2b.php:854<br>includes/class-codematrix-b2b.php:887 |
| `b2bking_user_is_in_list()` | public | 1115 | 6 | includes/class-codematrix-b2b.php:70<br>includes/class-codematrix-b2b.php:77<br>includes/class-codematrix-b2b.php:1115<br>public/class-codematrix-b2b-public.php:58<br>public/class-codematrix-b2b-public.php:66<br>public/class-codematrix-b2b-public.php:705 |
| `b2bking_add_email_classes()` | public | 1161 | 2 | includes/class-codematrix-b2b.php:175<br>includes/class-codematrix-b2b.php:1161 |
| `b2bking_add_email_actions()` | public | 1175 | 2 | includes/class-codematrix-b2b.php:177<br>includes/class-codematrix-b2b.php:1175 |
| `b2bking_is_login_page()` | public | 1182 | 2 | includes/class-codematrix-b2b.php:196<br>includes/class-codematrix-b2b.php:1182 |
| `b2bking_admin_customers_ajax()` | public | 1188 | 2 | includes/class-codematrix-b2b.php:135<br>includes/class-codematrix-b2b.php:1188 |
| `b2bking_crm_panel_ajax()` | public | 1433 | 2 | includes/class-codematrix-b2b.php:136<br>includes/class-codematrix-b2b.php:1433 |
| `b2bking_crm_download_file_ajax()` | public | 1449 | 2 | includes/class-codematrix-b2b.php:138<br>includes/class-codematrix-b2b.php:1449 |
| `b2bking_crm_upload_file_ajax()` | public | 1466 | 2 | includes/class-codematrix-b2b.php:139<br>includes/class-codematrix-b2b.php:1466 |
| `b2bking_crm_remove_file_ajax()` | public | 1483 | 2 | includes/class-codematrix-b2b.php:140<br>includes/class-codematrix-b2b.php:1483 |
| `b2bking_crm_save_notes_ajax()` | public | 1496 | 2 | includes/class-codematrix-b2b.php:137<br>includes/class-codematrix-b2b.php:1496 |
| `b2bkingapproveuser()` | public | 1511 | 2 | includes/class-codematrix-b2b.php:106<br>includes/class-codematrix-b2b.php:1511 |
| `b2bkingrejectuser()` | public | 1581 | 2 | includes/class-codematrix-b2b.php:107<br>includes/class-codematrix-b2b.php:1581 |
| `b2bkingupdateuserdata()` | public | 1630 | 2 | includes/class-codematrix-b2b.php:143<br>includes/class-codematrix-b2b.php:1630 |
| `b2bking_dismiss_activate_woocommerce_admin_notice()` | public | 1657 | 2 | includes/class-codematrix-b2b.php:110<br>includes/class-codematrix-b2b.php:1657 |
| `b2bking_b2c_special_group_save_settings()` | public | 1670 | 2 | includes/class-codematrix-b2b.php:131<br>includes/class-codematrix-b2b.php:1670 |
| `b2bking_logged_out_special_group_save_settings()` | public | 1737 | 2 | includes/class-codematrix-b2b.php:132<br>includes/class-codematrix-b2b.php:1737 |
| `b2bking_individual_pricing_fixed_price()` | public | 1802 | 14 | includes/class-codematrix-b2b.php:42<br>includes/class-codematrix-b2b.php:43<br>includes/class-codematrix-b2b.php:45<br>includes/class-codematrix-b2b.php:46<br>includes/class-codematrix-b2b.php:47<br>includes/class-codematrix-b2b.php:48<br>includes/class-codematrix-b2b.php:1802<br>public/class-codematrix-b2b-public.php:95<br>public/class-codematrix-b2b-public.php:96<br>public/class-codematrix-b2b-public.php:98<br>public/class-codematrix-b2b-public.php:99<br>public/class-codematrix-b2b-public.php:100<br>public/class-codematrix-b2b-public.php:101<br>public/class-codematrix-b2b-public.php:150 |
| `b2bking_dismiss_groups_howto_admin_notice()` | public | 1847 | 2 | includes/class-codematrix-b2b.php:113<br>includes/class-codematrix-b2b.php:1847 |
| `b2bking_dismiss_groupsrules_howto_admin_notice()` | public | 1860 | 2 | includes/class-codematrix-b2b.php:114<br>includes/class-codematrix-b2b.php:1860 |
| `b2bking_dismiss_quotefields_howto_admin_notice()` | public | 1873 | 2 | includes/class-codematrix-b2b.php:116<br>includes/class-codematrix-b2b.php:1873 |
| `b2bking_dismiss_customers_howto_admin_notice()` | public | 1886 | 2 | includes/class-codematrix-b2b.php:119<br>includes/class-codematrix-b2b.php:1886 |
| `b2bking_dismiss_conversations_howto_admin_notice()` | public | 1899 | 2 | includes/class-codematrix-b2b.php:120<br>includes/class-codematrix-b2b.php:1899 |
| `b2bking_dismiss_rules_howto_admin_notice()` | public | 1912 | 2 | includes/class-codematrix-b2b.php:121<br>includes/class-codematrix-b2b.php:1912 |
| `b2bking_dismiss_roles_howto_admin_notice()` | public | 1925 | 2 | includes/class-codematrix-b2b.php:122<br>includes/class-codematrix-b2b.php:1925 |
| `b2bking_dismiss_fields_howto_admin_notice()` | public | 1938 | 2 | includes/class-codematrix-b2b.php:123<br>includes/class-codematrix-b2b.php:1938 |
| `b2bking_dismiss_offers_howto_admin_notice()` | public | 1951 | 2 | includes/class-codematrix-b2b.php:124<br>includes/class-codematrix-b2b.php:1951 |
| `b2bkingchangefield()` | public | 1964 | 2 | includes/class-codematrix-b2b.php:158<br>includes/class-codematrix-b2b.php:1964 |
| `b2bkingchangefieldrequired()` | public | 2011 | 2 | includes/class-codematrix-b2b.php:162<br>includes/class-codematrix-b2b.php:2011 |
| `b2bking_dismiss_review_admin_notice()` | public | 2037 | 2 | includes/class-codematrix-b2b.php:127<br>includes/class-codematrix-b2b.php:2037 |
| `b2bking_dismiss_review_admin_notice_temporary()` | public | 2053 | 2 | includes/class-codematrix-b2b.php:128<br>includes/class-codematrix-b2b.php:2053 |
| `b2bking_individual_pricing_discount_sale_price()` | public | 2067 | 10 | includes/class-codematrix-b2b.php:50<br>includes/class-codematrix-b2b.php:51<br>includes/class-codematrix-b2b.php:52<br>includes/class-codematrix-b2b.php:53<br>includes/class-codematrix-b2b.php:2067<br>public/class-codematrix-b2b-public.php:103<br>public/class-codematrix-b2b-public.php:104<br>public/class-codematrix-b2b-public.php:105<br>public/class-codematrix-b2b-public.php:106<br>public/class-codematrix-b2b-public.php:232 |
| `b2bking_individual_pricing_discount_display_dynamic_price()` | public | 2107 | 4 | includes/class-codematrix-b2b.php:56<br>includes/class-codematrix-b2b.php:2107<br>public/class-codematrix-b2b-public.php:109<br>public/class-codematrix-b2b-public.php:269 |
| `b2bking_individual_pricing_discount_display_dynamic_price_in_cart()` | public | 2154 | 4 | includes/class-codematrix-b2b.php:58<br>includes/class-codematrix-b2b.php:2154<br>public/class-codematrix-b2b-public.php:111<br>public/class-codematrix-b2b-public.php:315 |
| `b2bking_individual_pricing_discount_display_dynamic_price_in_cart_item()` | public | 2195 | 4 | includes/class-codematrix-b2b.php:60<br>includes/class-codematrix-b2b.php:2195<br>public/class-codematrix-b2b-public.php:113<br>public/class-codematrix-b2b-public.php:379 |

### CodeMatrixB2B_Dynamic_Rules

| Метод | Видимость | Объявление | Вхождения | Файлы и строки |
|---|---|---:|---:|---|
| `b2bking_dynamic_rule_hidden_price()` | public | 21 | 2 | public/class-codematrix-b2b-dynamic-rules.php:7<br>public/class-codematrix-b2b-dynamic-rules.php:21 |
| `b2bking_dynamic_rule_hidden_price_disable_purchasable()` | public | 345 | 2 | public/class-codematrix-b2b-dynamic-rules.php:8<br>public/class-codematrix-b2b-dynamic-rules.php:345 |
| `b2bking_dynamic_rule_cart_discount()` | public | 669 | 4 | includes/class-codematrix-b2b.php:71<br>public/class-codematrix-b2b-dynamic-rules.php:9<br>public/class-codematrix-b2b-dynamic-rules.php:669<br>public/class-codematrix-b2b-public.php:59 |
| `b2bking_dynamic_rule_discount_regular_price()` | public | 1982 | 6 | includes/class-codematrix-b2b.php:79<br>includes/class-codematrix-b2b.php:80<br>public/class-codematrix-b2b-dynamic-rules.php:10<br>public/class-codematrix-b2b-dynamic-rules.php:1982<br>public/class-codematrix-b2b-public.php:68<br>public/class-codematrix-b2b-public.php:69 |
| `b2bking_dynamic_rule_discount_sale_price()` | public | 2000 | 10 | includes/class-codematrix-b2b.php:82<br>includes/class-codematrix-b2b.php:83<br>includes/class-codematrix-b2b.php:84<br>includes/class-codematrix-b2b.php:85<br>public/class-codematrix-b2b-dynamic-rules.php:11<br>public/class-codematrix-b2b-dynamic-rules.php:2000<br>public/class-codematrix-b2b-public.php:71<br>public/class-codematrix-b2b-public.php:72<br>public/class-codematrix-b2b-public.php:73<br>public/class-codematrix-b2b-public.php:74 |
| `b2bking_dynamic_rule_discount_sale_price_variation_hash()` | public | 2732 | 4 | includes/class-codematrix-b2b.php:86<br>public/class-codematrix-b2b-dynamic-rules.php:2732<br>public/class-codematrix-b2b-public.php:75<br>public/class-codematrix-b2b-public.php:114 |
| `b2bking_dynamic_rule_discount_display_dynamic_price()` | public | 2745 | 4 | includes/class-codematrix-b2b.php:89<br>public/class-codematrix-b2b-dynamic-rules.php:12<br>public/class-codematrix-b2b-dynamic-rules.php:2745<br>public/class-codematrix-b2b-public.php:78 |
| `b2bking_dynamic_rule_discount_display_dynamic_price_in_cart()` | public | 3488 | 4 | includes/class-codematrix-b2b.php:91<br>public/class-codematrix-b2b-dynamic-rules.php:13<br>public/class-codematrix-b2b-dynamic-rules.php:3488<br>public/class-codematrix-b2b-public.php:80 |
| `b2bking_dynamic_rule_discount_display_dynamic_price_in_cart_item()` | public | 4271 | 4 | includes/class-codematrix-b2b.php:93<br>public/class-codematrix-b2b-dynamic-rules.php:14<br>public/class-codematrix-b2b-dynamic-rules.php:4271<br>public/class-codematrix-b2b-public.php:82 |
| `b2bking_dynamic_rule_discount_display_dynamic_sale_badge()` | public | 5038 | 4 | includes/class-codematrix-b2b.php:96<br>public/class-codematrix-b2b-dynamic-rules.php:15<br>public/class-codematrix-b2b-dynamic-rules.php:5038<br>public/class-codematrix-b2b-public.php:85 |

### CodeMatrixB2B_Public

| Метод | Видимость | Объявление | Вхождения | Файлы и строки |
|---|---|---:|---:|---|
| `b2bking_variable_cache_bust()` | public | 143 | 2 | public/class-codematrix-b2b-public.php:87<br>public/class-codematrix-b2b-public.php:143 |
| `b2bking_individual_pricing_fixed_price()` | public | 150 | 14 | includes/class-codematrix-b2b.php:42<br>includes/class-codematrix-b2b.php:43<br>includes/class-codematrix-b2b.php:45<br>includes/class-codematrix-b2b.php:46<br>includes/class-codematrix-b2b.php:47<br>includes/class-codematrix-b2b.php:48<br>includes/class-codematrix-b2b.php:1802<br>public/class-codematrix-b2b-public.php:95<br>public/class-codematrix-b2b-public.php:96<br>public/class-codematrix-b2b-public.php:98<br>public/class-codematrix-b2b-public.php:99<br>public/class-codematrix-b2b-public.php:100<br>public/class-codematrix-b2b-public.php:101<br>public/class-codematrix-b2b-public.php:150 |
| `b2bking_individual_pricing_discount_sale_price()` | public | 232 | 10 | includes/class-codematrix-b2b.php:50<br>includes/class-codematrix-b2b.php:51<br>includes/class-codematrix-b2b.php:52<br>includes/class-codematrix-b2b.php:53<br>includes/class-codematrix-b2b.php:2067<br>public/class-codematrix-b2b-public.php:103<br>public/class-codematrix-b2b-public.php:104<br>public/class-codematrix-b2b-public.php:105<br>public/class-codematrix-b2b-public.php:106<br>public/class-codematrix-b2b-public.php:232 |
| `b2bking_individual_pricing_discount_display_dynamic_price()` | public | 269 | 4 | includes/class-codematrix-b2b.php:56<br>includes/class-codematrix-b2b.php:2107<br>public/class-codematrix-b2b-public.php:109<br>public/class-codematrix-b2b-public.php:269 |
| `b2bking_individual_pricing_discount_display_dynamic_price_in_cart()` | public | 315 | 4 | includes/class-codematrix-b2b.php:58<br>includes/class-codematrix-b2b.php:2154<br>public/class-codematrix-b2b-public.php:111<br>public/class-codematrix-b2b-public.php:315 |
| `b2bking_individual_pricing_discount_display_dynamic_price_in_cart_item()` | public | 379 | 4 | includes/class-codematrix-b2b.php:60<br>includes/class-codematrix-b2b.php:2195<br>public/class-codematrix-b2b-public.php:113<br>public/class-codematrix-b2b-public.php:379 |
| `b2bking_check_user_approval_on_login()` | public | 428 | 2 | public/class-codematrix-b2b-public.php:42<br>public/class-codematrix-b2b-public.php:428 |
| `b2bking_modify_new_account_email()` | public | 451 | 2 | public/class-codematrix-b2b-public.php:47<br>public/class-codematrix-b2b-public.php:451 |
| `b2bking_custom_registration_fields()` | public | 472 | 2 | public/class-codematrix-b2b-public.php:27<br>public/class-codematrix-b2b-public.php:472 |
| `b2bking_custom_registration_fields_checkout()` | public | 545 | 2 | public/class-codematrix-b2b-public.php:32<br>public/class-codematrix-b2b-public.php:545 |
| `b2bking_save_custom_registration_fields()` | public | 592 | 3 | public/class-codematrix-b2b-public.php:37<br>public/class-codematrix-b2b-public.php:38<br>public/class-codematrix-b2b-public.php:592 |
| `b2bking_check_user_approval_on_registration()` | public | 672 | 2 | public/class-codematrix-b2b-public.php:40<br>public/class-codematrix-b2b-public.php:672 |
| `b2bking_check_user_approval_on_registration_checkout()` | public | 689 | 2 | public/class-codematrix-b2b-public.php:44<br>public/class-codematrix-b2b-public.php:689 |
| `b2bking_user_is_in_list()` | public | 705 | 6 | includes/class-codematrix-b2b.php:70<br>includes/class-codematrix-b2b.php:77<br>includes/class-codematrix-b2b.php:1115<br>public/class-codematrix-b2b-public.php:58<br>public/class-codematrix-b2b-public.php:66<br>public/class-codematrix-b2b-public.php:705 |
| `b2bking_disable_shipping_methods()` | public | 742 | 2 | public/class-codematrix-b2b-public.php:124<br>public/class-codematrix-b2b-public.php:742 |
| `b2bking_disable_payment_methods()` | public | 935 | 2 | public/class-codematrix-b2b-public.php:131<br>public/class-codematrix-b2b-public.php:935 |

## Ограничения и решение

Все 174 declarations имеют `public` visibility. В текущем Core сохранены legacy class aliases и глобальный wrapper `b2bking()`, поэтому нельзя переименовывать методы по одному только отсутствию внутренних ссылок. Следующий этап для каждого семейства — классификация callback registrations, прямых вызовов, WordPress/WooCommerce hook contracts и реальных Premium consumers. Переименование допускается только после этой проверки и синхронного обновления всех подтверждённых связей.

## Повторная классификация внутренних ссылок Core

**Дата:** 3 декабря 2026 года.  
**Статус:** выполнена повторная проверка всех 174 имён из реестра по 12 основным PHP class files; код не изменялся.

### Методы без буквальных внутренних ссылок

У 20 методов не найдено ни одного дополнительного буквального упоминания в проверенных PHP class files, кроме собственного объявления:

| Класс | Метод |
|---|---|
| `CodeMatrixB2B_Admin` | `b2bking_register_post_type_custom_field()` |
| `CodeMatrixB2B_Admin` | `b2bking_custom_field_metaboxes()` |
| `CodeMatrixB2B_Admin` | `b2bking_save_custom_field_metaboxes()` |
| `CodeMatrixB2B_Admin` | `b2bking_add_columns_custom_field_menu()` |
| `CodeMatrixB2B_Admin` | `b2bking_columns_custom_field_data()` |
| `CodeMatrixB2B_Admin` | `b2bking_register_post_type_offer()` |
| `CodeMatrixB2B_Admin` | `b2bking_offers_metaboxes()` |
| `CodeMatrixB2B_Admin` | `b2bking_save_offers_metaboxes()` |
| `CodeMatrixB2B_Admin` | `b2bking_register_post_type_conversation()` |
| `CodeMatrixB2B_Admin` | `b2bking_conversations_metaboxes()` |
| `CodeMatrixB2B_Admin` | `b2bking_save_conversations_metaboxes()` |
| `CodeMatrixB2B_Admin` | `b2bking_add_columns_offer_menu()` |
| `CodeMatrixB2B_Admin` | `b2bking_columns_offer_data()` |
| `CodeMatrixB2B_Admin` | `b2bking_hide_offer_post()` |
| `CodeMatrixB2B_Admin` | `b2bking_add_columns_conversation_menu()` |
| `CodeMatrixB2B_Admin` | `b2bking_offers_page_content()` |
| `CodeMatrixB2B_Admin` | `b2bking_fields_page_content()` |
| `CodeMatrixB2B_Admin` | `b2bking_conversations_page_content()` |
| `CodeMatrixB2B_Admin` | `b2bking_onboarding_notification()` |
| `CodeMatrixB2B_GlobalHelper` | `b2bking_has_taxonomy()` |

Отсутствие внутренних ссылок не является основанием для удаления или переименования. Методы остаются public, а legacy class aliases позволяют внешнему коду обращаться к исходным классам. Для каждого требуется проверка Premium/third-party consumers либо отдельное решение о сохранении API.

### Слитные legacy method names в Core

В `CodeMatrixB2B_Core` дополнительно подтверждены семь публичных методов без разделителя после `b2bking`:

- `b2bkingsavefieldlabel()`
- `b2bkingsavefieldplaceholder()`
- `b2bkingapproveuser()`
- `b2bkingrejectuser()`
- `b2bkingupdateuserdata()`
- `b2bkingchangefield()`
- `b2bkingchangefieldrequired()`

Все семь имеют соответствующие внутренние `wp_ajax_*` callback registrations в том же Core-классе. Имена AJAX actions — отдельные WordPress hook contracts; их нельзя менять вместе с именами методов автоматически. Если метод будет переименовываться после внешней проверки, его callback registration и все остальные подтверждённые consumers должны обновляться синхронно.

### Граница результата

Проверка использовала точные имена из этого реестра и literal search по 12 основным PHP class files. Она не обнаруживает динамические вызовы, вызовы из PHP-файлов вне этого набора, Premium и сторонних расширений. Поэтому 20 методов отмечены как **без Core references**, а не как мёртвый код. Ни один из 174 public methods в этом проходе не переименовывался.



## Обновление: callback metabox Offer Access

В `admin/class-codematrix-b2b-admin.php` регистрация metabox переведена на `offer_access_metabox_content()`. Реализация метода получила имя без legacy-префикса в соответствии с `NAMING-STANDARD.md`. Старое публичное имя `b2bking_offer_access_metabox_content()` сохранено как deprecated wrapper, вызывающий новый метод, чтобы не обрывать возможные внешние вызовы. WordPress metabox ID `b2bking_offer_access_metabox` не менялся: это отдельный экранный идентификатор.


## Обновление: callbacks metabox Offer

Три callback-метода Offer теперь используют имена без продуктового префикса: `offer_details_metabox_content()`, `offer_customtext_metabox_content()` и `offer_access_metabox_content()`. Все три `add_meta_box()` регистрации указывают на новые имена. Старые публичные имена сохранены как deprecated wrappers. Идентификаторы самих WordPress metabox (`b2bking_offer_details_metabox`, `b2bking_offer_customtext_metabox`, `b2bking_offer_access_metabox`) и POST/storage keys не менялись.


## Обновление: callbacks metabox Groups

Пять callbacks группы переведены на имена без legacy-префикса: `groups_metaboxes()`, `group_payment_shipping_metabox_content()`, `group_users_metabox_content()`, `group_rules_metabox_content()` и `save_groups_metaboxes()`. Обновлены `add_action()` registrations (`add_meta_boxes`, `save_post`) и все `add_meta_box()` callback references. Старые публичные имена сохранены как deprecated wrappers. CPT `b2bking_group`, metabox IDs, POST/meta keys и WordPress hook names не менялись.

## Обновление: Custom Role metabox callbacks

**Дата:** 3 декабря 2026 года.
**Статус:** Core references синхронизированы; три старых публичных имени сохранены как deprecated wrappers.

- b2bking_custom_role_metaboxes() → custom_role_metaboxes(); add_meta_boxes registration обновлена.
- b2bking_custom_role_settings_metabox_content() → custom_role_settings_metabox_content(); callback внутри add_meta_box() обновлён.
- b2bking_save_custom_role_metaboxes() → save_custom_role_metaboxes(); save_post registration обновлена.
- Старые методы доступны как public wrappers и вызывают новые реализации.
- CPT, metabox ID, POST/meta keys и WordPress hook names не менялись.

Поиск до изменения охватил все 23 собственных PHP-файла: три исходных имени встречались только в административном классе. Runtime-проверка ещё не выполнялась. Текущие номера строк и occurrences для новых методов и wrappers отражены в таблице выше.
