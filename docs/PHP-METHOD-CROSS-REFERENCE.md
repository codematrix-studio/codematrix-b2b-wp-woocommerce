# PHP method cross-reference: legacy identifiers

**Дата:** 3 декабря 2026 года.  
**Ветка:** `main`.  
**Scope:** 12 собственных class files; 174 public legacy method names остаются доступными: 76 исходных legacy declarations и 98 deprecated compatibility wrappers. Девяносто восемь новых CodeMatrix method declarations отражены отдельно. Глобальные функции `b2bking()` и `b2bking_limit_groups_number_text()` исключены.  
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
| `register_post_type_custom_role()` | public | 168 | 5 | admin/class-codematrix-b2b-admin.php:84<br>admin/class-codematrix-b2b-admin.php:168<br>admin/class-codematrix-b2b-admin.php:8384<br>admin/class-codematrix-b2b-admin.php:8387<br>includes/class-codematrix-b2b-activator.php:20 |
| `b2bking_register_post_type_custom_role()` (deprecated wrapper) | public | 8386 | 1 | admin/class-codematrix-b2b-admin.php:8386 |
| `custom_role_metaboxes()` | public | 221 | 4 | admin/class-codematrix-b2b-admin.php:86<br>admin/class-codematrix-b2b-admin.php:221<br>admin/class-codematrix-b2b-admin.php:8339<br>admin/class-codematrix-b2b-admin.php:8342 |
| `b2bking_custom_role_metaboxes()` (deprecated wrapper) | public | 8341 | 1 | admin/class-codematrix-b2b-admin.php:8341 |
| `custom_role_settings_metabox_content()` | public | 236 | 4 | admin/class-codematrix-b2b-admin.php:227<br>admin/class-codematrix-b2b-admin.php:236<br>admin/class-codematrix-b2b-admin.php:8348<br>admin/class-codematrix-b2b-admin.php:8351 |
| `b2bking_custom_role_settings_metabox_content()` (deprecated wrapper) | public | 8350 | 1 | admin/class-codematrix-b2b-admin.php:8350 |
| `save_custom_role_metaboxes()` | public | 337 | 4 | admin/class-codematrix-b2b-admin.php:88<br>admin/class-codematrix-b2b-admin.php:337<br>admin/class-codematrix-b2b-admin.php:8357<br>admin/class-codematrix-b2b-admin.php:8360 |
| `b2bking_save_custom_role_metaboxes()` (deprecated wrapper) | public | 8359 | 1 | admin/class-codematrix-b2b-admin.php:8359 |
| `add_columns_custom_role_menu()` | public | 381 | 4 | admin/class-codematrix-b2b-admin.php:90<br>admin/class-codematrix-b2b-admin.php:381<br>admin/class-codematrix-b2b-admin.php:8393<br>admin/class-codematrix-b2b-admin.php:8396 |
| `b2bking_add_columns_custom_role_menu()` (deprecated wrapper) | public | 8395 | 1 | admin/class-codematrix-b2b-admin.php:8395 |
| `columns_custom_role_data()` | public | 401 | 4 | admin/class-codematrix-b2b-admin.php:92<br>admin/class-codematrix-b2b-admin.php:401<br>admin/class-codematrix-b2b-admin.php:8402<br>admin/class-codematrix-b2b-admin.php:8405 |
| `b2bking_columns_custom_role_data()` (deprecated wrapper) | public | 8404 | 1 | admin/class-codematrix-b2b-admin.php:8404 |
| `b2bking_register_post_type_custom_field()` | public | 451 | 1 | admin/class-codematrix-b2b-admin.php:451 |
| `b2bking_custom_field_metaboxes()` | public | 504 | 1 | admin/class-codematrix-b2b-admin.php:504 |
| `b2bking_custom_field_settings_metabox_content()` | public | 526 | 2 | admin/class-codematrix-b2b-admin.php:510<br>admin/class-codematrix-b2b-admin.php:526 |
| `b2bking_custom_field_billing_connection_metabox_content()` | public | 706 | 2 | admin/class-codematrix-b2b-admin.php:518<br>admin/class-codematrix-b2b-admin.php:706 |
| `b2bking_save_custom_field_metaboxes()` | public | 876 | 1 | admin/class-codematrix-b2b-admin.php:876 |
| `b2bking_add_columns_custom_field_menu()` | public | 991 | 1 | admin/class-codematrix-b2b-admin.php:991 |
| `b2bking_columns_custom_field_data()` | public | 1012 | 1 | admin/class-codematrix-b2b-admin.php:1012 |
| `register_post_type_customer_groups()` | public | 1074 | 5 | admin/class-codematrix-b2b-admin.php:60<br>admin/class-codematrix-b2b-admin.php:1074<br>admin/class-codematrix-b2b-admin.php:8753<br>admin/class-codematrix-b2b-admin.php:8756<br>includes/class-codematrix-b2b-activator.php:18 |
| `b2bking_register_post_type_customer_groups()` (deprecated wrapper) | public | 8755 | 1 | admin/class-codematrix-b2b-admin.php:8755 |
| `groups_metaboxes()` | public | 1127 | 4 | admin/class-codematrix-b2b-admin.php:62<br>admin/class-codematrix-b2b-admin.php:1127<br>admin/class-codematrix-b2b-admin.php:1160<br>admin/class-codematrix-b2b-admin.php:1162 |
| `b2bking_groups_metaboxes()` (deprecated wrapper) | public | 1161 | 1 | admin/class-codematrix-b2b-admin.php:1161 |
| `group_payment_shipping_metabox_content()` | public | 1166 | 4 | admin/class-codematrix-b2b-admin.php:1133<br>admin/class-codematrix-b2b-admin.php:1166<br>admin/class-codematrix-b2b-admin.php:1305<br>admin/class-codematrix-b2b-admin.php:1307 |
| `b2bking_group_payment_shipping_metabox_content()` (deprecated wrapper) | public | 1306 | 1 | admin/class-codematrix-b2b-admin.php:1306 |
| `group_users_metabox_content()` | public | 1311 | 4 | admin/class-codematrix-b2b-admin.php:1143<br>admin/class-codematrix-b2b-admin.php:1311<br>admin/class-codematrix-b2b-admin.php:1348<br>admin/class-codematrix-b2b-admin.php:1350 |
| `b2bking_group_users_metabox_content()` (deprecated wrapper) | public | 1349 | 1 | admin/class-codematrix-b2b-admin.php:1349 |
| `group_rules_metabox_content()` | public | 1354 | 4 | admin/class-codematrix-b2b-admin.php:1151<br>admin/class-codematrix-b2b-admin.php:1354<br>admin/class-codematrix-b2b-admin.php:1536<br>admin/class-codematrix-b2b-admin.php:1538 |
| `b2bking_group_rules_metabox_content()` (deprecated wrapper) | public | 1537 | 1 | admin/class-codematrix-b2b-admin.php:1537 |
| `save_groups_metaboxes()` | public | 1542 | 4 | admin/class-codematrix-b2b-admin.php:64<br>admin/class-codematrix-b2b-admin.php:1542<br>admin/class-codematrix-b2b-admin.php:1673<br>admin/class-codematrix-b2b-admin.php:1675 |
| `b2bking_save_groups_metaboxes()` (deprecated wrapper) | public | 1674 | 1 | admin/class-codematrix-b2b-admin.php:1674 |
| `register_post_type_dynamic_rules()` | public | 1679 | 5 | admin/class-codematrix-b2b-admin.php:72<br>admin/class-codematrix-b2b-admin.php:1679<br>admin/class-codematrix-b2b-admin.php:8762<br>admin/class-codematrix-b2b-admin.php:8765<br>includes/class-codematrix-b2b-activator.php:19 |
| `b2bking_register_post_type_dynamic_rules()` (deprecated wrapper) | public | 8764 | 1 | admin/class-codematrix-b2b-admin.php:8764 |
| `rules_metaboxes()` | public | 1732 | 4 | admin/class-codematrix-b2b-admin.php:74<br>admin/class-codematrix-b2b-admin.php:1732<br>admin/class-codematrix-b2b-admin.php:8366<br>admin/class-codematrix-b2b-admin.php:8369 |
| `b2bking_rules_metaboxes()` (deprecated wrapper) | public | 8368 | 1 | admin/class-codematrix-b2b-admin.php:8368 |
| `rule_details_metabox_content()` | public | 1756 | 4 | admin/class-codematrix-b2b-admin.php:1738<br>admin/class-codematrix-b2b-admin.php:1749<br>admin/class-codematrix-b2b-admin.php:1752<br>admin/class-codematrix-b2b-admin.php:1756 |
| `b2bking_rule_details_metabox_content()` (deprecated wrapper) | public | 1751 | 1 | admin/class-codematrix-b2b-admin.php:1751 |
| `b2bking_calculate_rule_numbers_database()` | public | 2361 | 6 | admin/class-codematrix-b2b-admin.php:54<br>admin/class-codematrix-b2b-admin.php:2361<br>admin/class-codematrix-b2b-admin.php:3122<br>includes/class-codematrix-b2b-global-helper.php:2581<br>includes/class-codematrix-b2b.php:304<br>includes/class-codematrix-b2b.php:1993 |
| `save_rules_metaboxes()` | public | 2944 | 4 | admin/class-codematrix-b2b-admin.php:76<br>admin/class-codematrix-b2b-admin.php:2944<br>admin/class-codematrix-b2b-admin.php:8375<br>admin/class-codematrix-b2b-admin.php:8378 |
| `b2bking_save_rules_metaboxes()` (deprecated wrapper) | public | 8377 | 1 | admin/class-codematrix-b2b-admin.php:8377 |
| `b2bking_register_post_type_offer()` | public | 3127 | 1 | admin/class-codematrix-b2b-admin.php:3127 |
| `b2bking_offers_metaboxes()` | public | 3179 | 1 | admin/class-codematrix-b2b-admin.php:3179 |
| `offer_details_metabox_content()` | public | 3210 | 4 | admin/class-codematrix-b2b-admin.php:3193<br>admin/class-codematrix-b2b-admin.php:3210<br>admin/class-codematrix-b2b-admin.php:3315<br>admin/class-codematrix-b2b-admin.php:3318 |
| `b2bking_offer_details_metabox_content()` (deprecated wrapper) | public | 3317 | 1 | admin/class-codematrix-b2b-admin.php:3317 |
| `offer_customtext_metabox_content()` | public | 3321 | 4 | admin/class-codematrix-b2b-admin.php:3201<br>admin/class-codematrix-b2b-admin.php:3321<br>admin/class-codematrix-b2b-admin.php:3344<br>admin/class-codematrix-b2b-admin.php:3347 |
| `b2bking_offer_customtext_metabox_content()` (deprecated wrapper) | public | 3346 | 1 | admin/class-codematrix-b2b-admin.php:3346 |
| `b2bking_save_offers_metaboxes()` | public | 3351 | 1 | admin/class-codematrix-b2b-admin.php:3351 |
| `offer_access_metabox_content()` | public | 3408 | 4 | admin/class-codematrix-b2b-admin.php:3185<br>admin/class-codematrix-b2b-admin.php:3408<br>admin/class-codematrix-b2b-admin.php:3482<br>admin/class-codematrix-b2b-admin.php:3485 |
| `b2bking_offer_access_metabox_content()` (deprecated wrapper) | public | 3484 | 1 | admin/class-codematrix-b2b-admin.php:3484 |
| `b2bking_register_post_type_conversation()` | public | 3489 | 1 | admin/class-codematrix-b2b-admin.php:3489 |
| `b2bking_conversations_metaboxes()` | public | 3541 | 1 | admin/class-codematrix-b2b-admin.php:3541 |
| `b2bking_conversation_details_metabox_content()` | public | 3564 | 2 | admin/class-codematrix-b2b-admin.php:3547<br>admin/class-codematrix-b2b-admin.php:3564 |
| `b2bking_conversation_messaging_metabox_content()` | public | 3609 | 2 | admin/class-codematrix-b2b-admin.php:3555<br>admin/class-codematrix-b2b-admin.php:3609 |
| `b2bking_save_conversations_metaboxes()` | public | 3670 | 1 | admin/class-codematrix-b2b-admin.php:3670 |
| `b2bking_add_columns_offer_menu()` | public | 3727 | 1 | admin/class-codematrix-b2b-admin.php:3727 |
| `b2bking_columns_offer_data()` | public | 3745 | 1 | admin/class-codematrix-b2b-admin.php:3745 |
| `b2bking_hide_offer_post()` | public | 3773 | 1 | admin/class-codematrix-b2b-admin.php:3773 |
| `add_columns_group_menu()` | public | 3780 | 4 | admin/class-codematrix-b2b-admin.php:66<br>admin/class-codematrix-b2b-admin.php:3780<br>admin/class-codematrix-b2b-admin.php:8771<br>admin/class-codematrix-b2b-admin.php:8774 |
| `b2bking_add_columns_group_menu()` (deprecated wrapper) | public | 8773 | 1 | admin/class-codematrix-b2b-admin.php:8773 |
| `columns_group_data()` | public | 3797 | 4 | admin/class-codematrix-b2b-admin.php:68<br>admin/class-codematrix-b2b-admin.php:3797<br>admin/class-codematrix-b2b-admin.php:8780<br>admin/class-codematrix-b2b-admin.php:8783 |
| `b2bking_columns_group_data()` (deprecated wrapper) | public | 8782 | 1 | admin/class-codematrix-b2b-admin.php:8782 |
| `add_columns_rule_menu()` | public | 3815 | 4 | admin/class-codematrix-b2b-admin.php:78<br>admin/class-codematrix-b2b-admin.php:3815<br>admin/class-codematrix-b2b-admin.php:8789<br>admin/class-codematrix-b2b-admin.php:8792 |
| `b2bking_add_columns_rule_menu()` (deprecated wrapper) | public | 8791 | 1 | admin/class-codematrix-b2b-admin.php:8791 |
| `columns_rule_data()` | public | 3838 | 4 | admin/class-codematrix-b2b-admin.php:80<br>admin/class-codematrix-b2b-admin.php:3838<br>admin/class-codematrix-b2b-admin.php:8798<br>admin/class-codematrix-b2b-admin.php:8801 |
| `b2bking_columns_rule_data()` (deprecated wrapper) | public | 8800 | 1 | admin/class-codematrix-b2b-admin.php:8800 |
| `b2bking_add_columns_conversation_menu()` | public | 4046 | 1 | admin/class-codematrix-b2b-admin.php:4046 |
| `show_user_meta_profile()` | public | 4068 | 6 | admin/class-codematrix-b2b-admin.php:97<br>admin/class-codematrix-b2b-admin.php:98<br>admin/class-codematrix-b2b-admin.php:99<br>admin/class-codematrix-b2b-admin.php:4068<br>admin/class-codematrix-b2b-admin.php:8411<br>admin/class-codematrix-b2b-admin.php:8414 |
| `b2bking_show_user_meta_profile()` (deprecated wrapper) | public | 8413 | 1 | admin/class-codematrix-b2b-admin.php:8413 |
| `save_user_meta_customer_group()` | public | 4603 | 6 | admin/class-codematrix-b2b-admin.php:101<br>admin/class-codematrix-b2b-admin.php:102<br>admin/class-codematrix-b2b-admin.php:103<br>admin/class-codematrix-b2b-admin.php:4603<br>admin/class-codematrix-b2b-admin.php:8420<br>admin/class-codematrix-b2b-admin.php:8423 |
| `b2bking_save_user_meta_customer_group()` (deprecated wrapper) | public | 8422 | 1 | admin/class-codematrix-b2b-admin.php:8422 |
| `add_columns_user_table()` | public | 4704 | 4 | admin/class-codematrix-b2b-admin.php:105<br>admin/class-codematrix-b2b-admin.php:4704<br>admin/class-codematrix-b2b-admin.php:8429<br>admin/class-codematrix-b2b-admin.php:8432 |
| `b2bking_add_columns_user_table()` (deprecated wrapper) | public | 8431 | 1 | admin/class-codematrix-b2b-admin.php:8431 |
| `retrieve_group_column_contents_users_table()` | public | 4709 | 4 | admin/class-codematrix-b2b-admin.php:107<br>admin/class-codematrix-b2b-admin.php:4709<br>admin/class-codematrix-b2b-admin.php:8438<br>admin/class-codematrix-b2b-admin.php:8441 |
| `b2bking_retrieve_group_column_contents_users_table()` (deprecated wrapper) | public | 8440 | 1 | admin/class-codematrix-b2b-admin.php:8440 |
| `enable_visibility_settings_add_category()` | public | 4759 | 4 | admin/class-codematrix-b2b-admin.php:111<br>admin/class-codematrix-b2b-admin.php:4759<br>admin/class-codematrix-b2b-admin.php:8447<br>admin/class-codematrix-b2b-admin.php:8450 |
| `b2bking_enable_visibility_settings_add_category()` (deprecated wrapper) | public | 8449 | 1 | admin/class-codematrix-b2b-admin.php:8449 |
| `enable_visibility_settings_edit_category()` | public | 4833 | 4 | admin/class-codematrix-b2b-admin.php:113<br>admin/class-codematrix-b2b-admin.php:4833<br>admin/class-codematrix-b2b-admin.php:8456<br>admin/class-codematrix-b2b-admin.php:8459 |
| `b2bking_enable_visibility_settings_edit_category()` (deprecated wrapper) | public | 8458 | 1 | admin/class-codematrix-b2b-admin.php:8458 |
| `save_category_visibility_meta_settings()` | public | 4931 | 5 | admin/class-codematrix-b2b-admin.php:115<br>admin/class-codematrix-b2b-admin.php:116<br>admin/class-codematrix-b2b-admin.php:4931<br>admin/class-codematrix-b2b-admin.php:8465<br>admin/class-codematrix-b2b-admin.php:8468 |
| `b2bking_save_category_visibility_meta_settings()` (deprecated wrapper) | public | 8467 | 1 | admin/class-codematrix-b2b-admin.php:8467 |
| `product_visibility_metabox()` | public | 4986 | 4 | admin/class-codematrix-b2b-admin.php:120<br>admin/class-codematrix-b2b-admin.php:4986<br>admin/class-codematrix-b2b-admin.php:8474<br>admin/class-codematrix-b2b-admin.php:8477 |
| `b2bking_product_visibility_metabox()` (deprecated wrapper) | public | 8476 | 2 | admin/class-codematrix-b2b-admin.php:4990<br>admin/class-codematrix-b2b-admin.php:8476 |
| `product_dynamic_rules_metabox_content()` | public | 5010 | 4 | admin/class-codematrix-b2b-admin.php:5001<br>admin/class-codematrix-b2b-admin.php:5010<br>admin/class-codematrix-b2b-admin.php:8483<br>admin/class-codematrix-b2b-admin.php:8486 |
| `b2bking_product_dynamic_rules_metabox_content()` (deprecated wrapper) | public | 8485 | 1 | admin/class-codematrix-b2b-admin.php:8485 |
| `product_visibility_metabox_content()` | public | 5209 | 4 | admin/class-codematrix-b2b-admin.php:4992<br>admin/class-codematrix-b2b-admin.php:5209<br>admin/class-codematrix-b2b-admin.php:8492<br>admin/class-codematrix-b2b-admin.php:8495 |
| `b2bking_product_visibility_metabox_content()` (deprecated wrapper) | public | 8494 | 1 | admin/class-codematrix-b2b-admin.php:8494 |
| `product_visibility_meta_update()` | public | 5224 | 4 | admin/class-codematrix-b2b-admin.php:122<br>admin/class-codematrix-b2b-admin.php:5224<br>admin/class-codematrix-b2b-admin.php:8501<br>admin/class-codematrix-b2b-admin.php:8504 |
| `b2bking_product_visibility_meta_update()` (deprecated wrapper) | public | 8503 | 1 | admin/class-codematrix-b2b-admin.php:8503 |
| `individual_product_pricing_data_save()` | public | 5290 | 4 | admin/class-codematrix-b2b-admin.php:137<br>admin/class-codematrix-b2b-admin.php:5290<br>admin/class-codematrix-b2b-admin.php:8510<br>admin/class-codematrix-b2b-admin.php:8513 |
| `b2bking_individual_product_pricing_data_save()` (deprecated wrapper) | public | 8512 | 1 | admin/class-codematrix-b2b-admin.php:8512 |
| `additional_panel_in_product_page()` | public | 5353 | 4 | admin/class-codematrix-b2b-admin.php:129<br>admin/class-codematrix-b2b-admin.php:5353<br>admin/class-codematrix-b2b-admin.php:8519<br>admin/class-codematrix-b2b-admin.php:8522 |
| `b2bking_additional_panel_in_product_page()` (deprecated wrapper) | public | 8521 | 1 | admin/class-codematrix-b2b-admin.php:8521 |
| `additional_panel_in_product_page_content()` | public | 5362 | 4 | admin/class-codematrix-b2b-admin.php:130<br>admin/class-codematrix-b2b-admin.php:5362<br>admin/class-codematrix-b2b-admin.php:8528<br>admin/class-codematrix-b2b-admin.php:8531 |
| `b2bking_additional_panel_in_product_page_content()` (deprecated wrapper) | public | 8530 | 1 | admin/class-codematrix-b2b-admin.php:8530 |
| `additional_panel_product_save()` | public | 5382 | 4 | admin/class-codematrix-b2b-admin.php:132<br>admin/class-codematrix-b2b-admin.php:5382<br>admin/class-codematrix-b2b-admin.php:8537<br>admin/class-codematrix-b2b-admin.php:8540 |
| `b2bking_additional_panel_product_save()` (deprecated wrapper) | public | 8539 | 1 | admin/class-codematrix-b2b-admin.php:8539 |
| `settings_page()` | public | 5588 | 4 | admin/class-codematrix-b2b-admin.php:160<br>admin/class-codematrix-b2b-admin.php:5588<br>admin/class-codematrix-b2b-admin.php:8636<br>admin/class-codematrix-b2b-admin.php:8639 |
| `b2bking_settings_page()` (deprecated wrapper) | public | 8638 | 1 | admin/class-codematrix-b2b-admin.php:8638 |
| `add_plugin_action_links()` | public | 5767 | 4 | admin/class-codematrix-b2b-admin.php:5741<br>admin/class-codematrix-b2b-admin.php:5767<br>admin/class-codematrix-b2b-admin.php:8834<br>admin/class-codematrix-b2b-admin.php:8837 |
| `b2bking_action_links()` (deprecated wrapper) | public | 8836 | 1 | admin/class-codematrix-b2b-admin.php:8836 |
| `register_settings()` | public | 5786 | 4 | admin/class-codematrix-b2b-admin.php:158<br>admin/class-codematrix-b2b-admin.php:5786<br>admin/class-codematrix-b2b-admin.php:8825<br>admin/class-codematrix-b2b-admin.php:8828 |
| `b2bking_settings_init()` (deprecated wrapper) | public | 8827 | 1 | admin/class-codematrix-b2b-admin.php:8827 |
| `settings_page_content()` | public | 5797 | 4 | admin/class-codematrix-b2b-admin.php:5594<br>admin/class-codematrix-b2b-admin.php:5797<br>admin/class-codematrix-b2b-admin.php:8645<br>admin/class-codematrix-b2b-admin.php:8648 |
| `b2bking_settings_page_content()` (deprecated wrapper) | public | 8647 | 1 | admin/class-codematrix-b2b-admin.php:8647 |
| `maybe_redirect_to_welcome_page()` | public | 5811 | 4 | admin/class-codematrix-b2b-admin.php:17<br>admin/class-codematrix-b2b-admin.php:5811<br>admin/class-codematrix-b2b-admin.php:8546<br>admin/class-codematrix-b2b-admin.php:8549 |
| `b2bking_maybe_redirect_to_welcome_page()` (deprecated wrapper) | public | 8548 | 1 | admin/class-codematrix-b2b-admin.php:8548 |
| `welcome_page_content()` | public | 5850 | 4 | admin/class-codematrix-b2b-admin.php:5685<br>admin/class-codematrix-b2b-admin.php:5850<br>admin/class-codematrix-b2b-admin.php:8708<br>admin/class-codematrix-b2b-admin.php:8711 |
| `b2bking_welcome_page_content()` (deprecated wrapper) | public | 8710 | 1 | admin/class-codematrix-b2b-admin.php:8710 |
| `b2bking_offers_page_content()` | public | 5854 | 1 | admin/class-codematrix-b2b-admin.php:5854 |
| `b2bking_fields_page_content()` | public | 5867 | 1 | admin/class-codematrix-b2b-admin.php:5867 |
| `b2bking_conversations_page_content()` | public | 5880 | 1 | admin/class-codematrix-b2b-admin.php:5880 |
| `b2bking_tools_page_content()` | public | 5893 | 2 | admin/class-codematrix-b2b-admin.php:5893<br>includes/class-codematrix-b2b.php:844 |
| `b2bking_display_modules_cards()` | public | 5906 | 2 | admin/class-codematrix-b2b-admin.php:5906<br>admin/class-codematrix-b2b-admin.php:6024 |
| `profeatures_page_content()` | public | 6006 | 5 | admin/class-codematrix-b2b-admin.php:5730<br>admin/class-codematrix-b2b-admin.php:6006<br>admin/class-codematrix-b2b-admin.php:8744<br>admin/class-codematrix-b2b-admin.php:8747<br>includes/class-codematrix-b2b.php:848 |
| `b2bking_profeatures_page_content()` (deprecated wrapper) | public | 8746 | 1 | admin/class-codematrix-b2b-admin.php:8746 |
| `reports_page_content()` | public | 6034 | 5 | admin/class-codematrix-b2b-admin.php:5651<br>admin/class-codematrix-b2b-admin.php:6034<br>admin/class-codematrix-b2b-admin.php:8681<br>admin/class-codematrix-b2b-admin.php:8684<br>includes/class-codematrix-b2b.php:846 |
| `b2bking_reports_page_content()` (deprecated wrapper) | public | 8683 | 1 | admin/class-codematrix-b2b-admin.php:8683 |
| `groups_page_content()` | public | 6378 | 5 | admin/class-codematrix-b2b-admin.php:5640<br>admin/class-codematrix-b2b-admin.php:6378<br>admin/class-codematrix-b2b-admin.php:8672<br>admin/class-codematrix-b2b-admin.php:8675<br>includes/class-codematrix-b2b.php:828 |
| `b2bking_groups_page_content()` (deprecated wrapper) | public | 8674 | 1 | admin/class-codematrix-b2b-admin.php:8674 |
| `b2c_users_page_content()` | public | 6441 | 5 | admin/class-codematrix-b2b-admin.php:5663<br>admin/class-codematrix-b2b-admin.php:6441<br>admin/class-codematrix-b2b-admin.php:8690<br>admin/class-codematrix-b2b-admin.php:8693<br>includes/class-codematrix-b2b.php:830 |
| `b2bking_b2c_users_page_content()` (deprecated wrapper) | public | 8692 | 1 | admin/class-codematrix-b2b-admin.php:8692 |
| `logged_out_users_page_content()` | public | 6595 | 5 | admin/class-codematrix-b2b-admin.php:5674<br>admin/class-codematrix-b2b-admin.php:6595<br>admin/class-codematrix-b2b-admin.php:8699<br>admin/class-codematrix-b2b-admin.php:8702<br>includes/class-codematrix-b2b.php:832 |
| `b2bking_logged_out_users_page_content()` (deprecated wrapper) | public | 8701 | 1 | admin/class-codematrix-b2b-admin.php:8701 |
| `show_plugin_post_type_header_bar()` | public | 6784 | 4 | admin/class-codematrix-b2b-admin.php:143<br>admin/class-codematrix-b2b-admin.php:6784<br>admin/class-codematrix-b2b-admin.php:8816<br>admin/class-codematrix-b2b-admin.php:8819 |
| `b2bking_show_header_bar_b2bking_posts()` (deprecated wrapper) | public | 8818 | 1 | admin/class-codematrix-b2b-admin.php:8818 |
| `orderform_page_content()` | public | 6817 | 5 | admin/class-codematrix-b2b-admin.php:5696<br>admin/class-codematrix-b2b-admin.php:6817<br>admin/class-codematrix-b2b-admin.php:8717<br>admin/class-codematrix-b2b-admin.php:8720<br>includes/class-codematrix-b2b.php:838 |
| `b2bking_orderform_page_content()` (deprecated wrapper) | public | 8719 | 1 | admin/class-codematrix-b2b-admin.php:8719 |
| `tieredpricing_page_content()` | public | 6838 | 5 | admin/class-codematrix-b2b-admin.php:5707<br>admin/class-codematrix-b2b-admin.php:6838<br>admin/class-codematrix-b2b-admin.php:8726<br>admin/class-codematrix-b2b-admin.php:8729<br>includes/class-codematrix-b2b.php:840 |
| `b2bking_tieredpricing_page_content()` (deprecated wrapper) | public | 8728 | 1 | admin/class-codematrix-b2b-admin.php:8728 |
| `businessregistration_page_content()` | public | 6858 | 5 | admin/class-codematrix-b2b-admin.php:5719<br>admin/class-codematrix-b2b-admin.php:6858<br>admin/class-codematrix-b2b-admin.php:8735<br>admin/class-codematrix-b2b-admin.php:8738<br>includes/class-codematrix-b2b.php:842 |
| `b2bking_businessregistration_page_content()` (deprecated wrapper) | public | 8737 | 1 | admin/class-codematrix-b2b-admin.php:8737 |
| `customers_page_content()` | public | 6878 | 5 | admin/class-codematrix-b2b-admin.php:5629<br>admin/class-codematrix-b2b-admin.php:6878<br>admin/class-codematrix-b2b-admin.php:8663<br>admin/class-codematrix-b2b-admin.php:8666<br>includes/class-codematrix-b2b.php:836 |
| `b2bking_customers_page_content()` (deprecated wrapper) | public | 8665 | 1 | admin/class-codematrix-b2b-admin.php:8665 |
| `b2bking_render_crm_panel()` | public | 7133 | 3 | admin/class-codematrix-b2b-admin.php:4369<br>admin/class-codematrix-b2b-admin.php:7133<br>includes/class-codematrix-b2b.php:1444 |
| `dashboard_page_content()` | public | 7425 | 5 | admin/class-codematrix-b2b-admin.php:5607<br>admin/class-codematrix-b2b-admin.php:7425<br>admin/class-codematrix-b2b-admin.php:8654<br>admin/class-codematrix-b2b-admin.php:8657<br>includes/class-codematrix-b2b.php:834 |
| `b2bking_dashboard_page_content()` (deprecated wrapper) | public | 8656 | 1 | admin/class-codematrix-b2b-admin.php:8656 |
| `b2bking_get_dashboard_data()` | public | 7698 | 3 | admin/class-codematrix-b2b-admin.php:7438<br>admin/class-codematrix-b2b-admin.php:7698<br>includes/class-codematrix-b2b.php:801 |
| `append_custom_fields_to_billing_address()` | public | 7703 | 4 | admin/class-codematrix-b2b-admin.php:126<br>admin/class-codematrix-b2b-admin.php:7703<br>admin/class-codematrix-b2b-admin.php:8807<br>admin/class-codematrix-b2b-admin.php:8810 |
| `b2bking_admin_order_meta_billing()` (deprecated wrapper) | public | 8809 | 1 | admin/class-codematrix-b2b-admin.php:8809 |
| `plugin_dependencies()` | public | 8176 | 4 | admin/class-codematrix-b2b-admin.php:20<br>admin/class-codematrix-b2b-admin.php:8176<br>admin/class-codematrix-b2b-admin.php:8555<br>admin/class-codematrix-b2b-admin.php:8558 |
| `b2bking_plugin_dependencies()` (deprecated wrapper) | public | 8557 | 1 | admin/class-codematrix-b2b-admin.php:8557 |
| `b2bking_onboarding_notification()` | public | 8189 | 1 | admin/class-codematrix-b2b-admin.php:8189 |
| `quotefields_howto()` | public | 8203 | 4 | admin/class-codematrix-b2b-admin.php:9<br>admin/class-codematrix-b2b-admin.php:8203<br>admin/class-codematrix-b2b-admin.php:8564<br>admin/class-codematrix-b2b-admin.php:8567 |
| `b2bking_quotefields_howto()` (deprecated wrapper) | public | 8566 | 1 | admin/class-codematrix-b2b-admin.php:8566 |
| `groups_howto()` | public | 8220 | 4 | admin/class-codematrix-b2b-admin.php:8<br>admin/class-codematrix-b2b-admin.php:8220<br>admin/class-codematrix-b2b-admin.php:8573<br>admin/class-codematrix-b2b-admin.php:8576 |
| `b2bking_groups_howto()` (deprecated wrapper) | public | 8575 | 1 | admin/class-codematrix-b2b-admin.php:8575 |
| `conversations_howto()` | public | 8236 | 4 | admin/class-codematrix-b2b-admin.php:10<br>admin/class-codematrix-b2b-admin.php:8236<br>admin/class-codematrix-b2b-admin.php:8582<br>admin/class-codematrix-b2b-admin.php:8585 |
| `b2bking_conversations_howto()` (deprecated wrapper) | public | 8584 | 1 | admin/class-codematrix-b2b-admin.php:8584 |
| `offers_howto()` | public | 8252 | 4 | admin/class-codematrix-b2b-admin.php:11<br>admin/class-codematrix-b2b-admin.php:8252<br>admin/class-codematrix-b2b-admin.php:8591<br>admin/class-codematrix-b2b-admin.php:8594 |
| `b2bking_offers_howto()` (deprecated wrapper) | public | 8593 | 1 | admin/class-codematrix-b2b-admin.php:8593 |
| `rules_howto()` | public | 8268 | 4 | admin/class-codematrix-b2b-admin.php:12<br>admin/class-codematrix-b2b-admin.php:8268<br>admin/class-codematrix-b2b-admin.php:8600<br>admin/class-codematrix-b2b-admin.php:8603 |
| `b2bking_rules_howto()` (deprecated wrapper) | public | 8602 | 1 | admin/class-codematrix-b2b-admin.php:8602 |
| `roles_howto()` | public | 8284 | 4 | admin/class-codematrix-b2b-admin.php:13<br>admin/class-codematrix-b2b-admin.php:8284<br>admin/class-codematrix-b2b-admin.php:8609<br>admin/class-codematrix-b2b-admin.php:8612 |
| `b2bking_roles_howto()` (deprecated wrapper) | public | 8611 | 1 | admin/class-codematrix-b2b-admin.php:8611 |
| `fields_howto()` | public | 8300 | 4 | admin/class-codematrix-b2b-admin.php:14<br>admin/class-codematrix-b2b-admin.php:8300<br>admin/class-codematrix-b2b-admin.php:8618<br>admin/class-codematrix-b2b-admin.php:8621 |
| `b2bking_fields_howto()` (deprecated wrapper) | public | 8620 | 1 | admin/class-codematrix-b2b-admin.php:8620 |
| `customers_howto()` | public | 8316 | 4 | admin/class-codematrix-b2b-admin.php:15<br>admin/class-codematrix-b2b-admin.php:8316<br>admin/class-codematrix-b2b-admin.php:8627<br>admin/class-codematrix-b2b-admin.php:8630 |
| `b2bking_customers_howto()` (deprecated wrapper) | public | 8629 | 1 | admin/class-codematrix-b2b-admin.php:8629 |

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

# PHP method cross-reference: legacy identifiers

**Дата:** 3 декабря 2026 года.  
**Ветка:** `main`.  
**Scope:** 12 собственных class files; 174 public legacy method names остаются доступными: 109 исходных legacy declarations и 65 deprecated compatibility wrappers. Шестьдесят пять новых CodeMatrix method names отражены отдельно. Глобальные функции `b2bking()` и `b2bking_limit_groups_number_text()` исключены.  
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
| `register_post_type_custom_role()` | public | 168 | 5 | admin/class-codematrix-b2b-admin.php:84<br>admin/class-codematrix-b2b-admin.php:168<br>admin/class-codematrix-b2b-admin.php:8384<br>admin/class-codematrix-b2b-admin.php:8387<br>includes/class-codematrix-b2b-activator.php:20 |
| `b2bking_register_post_type_custom_role()` (deprecated wrapper) | public | 8386 | 1 | admin/class-codematrix-b2b-admin.php:8386 |
| `custom_role_metaboxes()` | public | 221 | 4 | admin/class-codematrix-b2b-admin.php:86<br>admin/class-codematrix-b2b-admin.php:221<br>admin/class-codematrix-b2b-admin.php:8339<br>admin/class-codematrix-b2b-admin.php:8342 |
| `b2bking_custom_role_metaboxes()` (deprecated wrapper) | public | 8341 | 1 | admin/class-codematrix-b2b-admin.php:8341 |
| `custom_role_settings_metabox_content()` | public | 236 | 4 | admin/class-codematrix-b2b-admin.php:227<br>admin/class-codematrix-b2b-admin.php:236<br>admin/class-codematrix-b2b-admin.php:8348<br>admin/class-codematrix-b2b-admin.php:8351 |
| `b2bking_custom_role_settings_metabox_content()` (deprecated wrapper) | public | 8350 | 1 | admin/class-codematrix-b2b-admin.php:8350 |
| `save_custom_role_metaboxes()` | public | 337 | 4 | admin/class-codematrix-b2b-admin.php:88<br>admin/class-codematrix-b2b-admin.php:337<br>admin/class-codematrix-b2b-admin.php:8357<br>admin/class-codematrix-b2b-admin.php:8360 |
| `b2bking_save_custom_role_metaboxes()` (deprecated wrapper) | public | 8359 | 1 | admin/class-codematrix-b2b-admin.php:8359 |
| `add_columns_custom_role_menu()` | public | 381 | 4 | admin/class-codematrix-b2b-admin.php:90<br>admin/class-codematrix-b2b-admin.php:381<br>admin/class-codematrix-b2b-admin.php:8393<br>admin/class-codematrix-b2b-admin.php:8396 |
| `b2bking_add_columns_custom_role_menu()` (deprecated wrapper) | public | 8395 | 1 | admin/class-codematrix-b2b-admin.php:8395 |
| `columns_custom_role_data()` | public | 401 | 4 | admin/class-codematrix-b2b-admin.php:92<br>admin/class-codematrix-b2b-admin.php:401<br>admin/class-codematrix-b2b-admin.php:8402<br>admin/class-codematrix-b2b-admin.php:8405 |
| `b2bking_columns_custom_role_data()` (deprecated wrapper) | public | 8404 | 1 | admin/class-codematrix-b2b-admin.php:8404 |
| `b2bking_register_post_type_custom_field()` | public | 451 | 1 | admin/class-codematrix-b2b-admin.php:451 |
| `b2bking_custom_field_metaboxes()` | public | 504 | 1 | admin/class-codematrix-b2b-admin.php:504 |
| `b2bking_custom_field_settings_metabox_content()` | public | 526 | 2 | admin/class-codematrix-b2b-admin.php:510<br>admin/class-codematrix-b2b-admin.php:526 |
| `b2bking_custom_field_billing_connection_metabox_content()` | public | 706 | 2 | admin/class-codematrix-b2b-admin.php:518<br>admin/class-codematrix-b2b-admin.php:706 |
| `b2bking_save_custom_field_metaboxes()` | public | 876 | 1 | admin/class-codematrix-b2b-admin.php:876 |
| `b2bking_add_columns_custom_field_menu()` | public | 991 | 1 | admin/class-codematrix-b2b-admin.php:991 |
| `b2bking_columns_custom_field_data()` | public | 1012 | 1 | admin/class-codematrix-b2b-admin.php:1012 |
| `register_post_type_customer_groups()` | public | 1074 | 5 | admin/class-codematrix-b2b-admin.php:60<br>admin/class-codematrix-b2b-admin.php:1074<br>admin/class-codematrix-b2b-admin.php:8753<br>admin/class-codematrix-b2b-admin.php:8756<br>includes/class-codematrix-b2b-activator.php:18 |
| `b2bking_register_post_type_customer_groups()` (deprecated wrapper) | public | 8755 | 1 | admin/class-codematrix-b2b-admin.php:8755 |
| `groups_metaboxes()` | public | 1127 | 4 | admin/class-codematrix-b2b-admin.php:62<br>admin/class-codematrix-b2b-admin.php:1127<br>admin/class-codematrix-b2b-admin.php:1160<br>admin/class-codematrix-b2b-admin.php:1162 |
| `b2bking_groups_metaboxes()` (deprecated wrapper) | public | 1161 | 1 | admin/class-codematrix-b2b-admin.php:1161 |
| `group_payment_shipping_metabox_content()` | public | 1166 | 4 | admin/class-codematrix-b2b-admin.php:1133<br>admin/class-codematrix-b2b-admin.php:1166<br>admin/class-codematrix-b2b-admin.php:1305<br>admin/class-codematrix-b2b-admin.php:1307 |
| `b2bking_group_payment_shipping_metabox_content()` (deprecated wrapper) | public | 1306 | 1 | admin/class-codematrix-b2b-admin.php:1306 |
| `group_users_metabox_content()` | public | 1311 | 4 | admin/class-codematrix-b2b-admin.php:1143<br>admin/class-codematrix-b2b-admin.php:1311<br>admin/class-codematrix-b2b-admin.php:1348<br>admin/class-codematrix-b2b-admin.php:1350 |
| `b2bking_group_users_metabox_content()` (deprecated wrapper) | public | 1349 | 1 | admin/class-codematrix-b2b-admin.php:1349 |
| `group_rules_metabox_content()` | public | 1354 | 4 | admin/class-codematrix-b2b-admin.php:1151<br>admin/class-codematrix-b2b-admin.php:1354<br>admin/class-codematrix-b2b-admin.php:1536<br>admin/class-codematrix-b2b-admin.php:1538 |
| `b2bking_group_rules_metabox_content()` (deprecated wrapper) | public | 1537 | 1 | admin/class-codematrix-b2b-admin.php:1537 |
| `save_groups_metaboxes()` | public | 1542 | 4 | admin/class-codematrix-b2b-admin.php:64<br>admin/class-codematrix-b2b-admin.php:1542<br>admin/class-codematrix-b2b-admin.php:1673<br>admin/class-codematrix-b2b-admin.php:1675 |
| `b2bking_save_groups_metaboxes()` (deprecated wrapper) | public | 1674 | 1 | admin/class-codematrix-b2b-admin.php:1674 |
| `register_post_type_dynamic_rules()` | public | 1679 | 5 | admin/class-codematrix-b2b-admin.php:72<br>admin/class-codematrix-b2b-admin.php:1679<br>admin/class-codematrix-b2b-admin.php:8762<br>admin/class-codematrix-b2b-admin.php:8765<br>includes/class-codematrix-b2b-activator.php:19 |
| `b2bking_register_post_type_dynamic_rules()` (deprecated wrapper) | public | 8764 | 1 | admin/class-codematrix-b2b-admin.php:8764 |
| `rules_metaboxes()` | public | 1732 | 4 | admin/class-codematrix-b2b-admin.php:74<br>admin/class-codematrix-b2b-admin.php:1732<br>admin/class-codematrix-b2b-admin.php:8366<br>admin/class-codematrix-b2b-admin.php:8369 |
| `b2bking_rules_metaboxes()` (deprecated wrapper) | public | 8368 | 1 | admin/class-codematrix-b2b-admin.php:8368 |
| `rule_details_metabox_content()` | public | 1756 | 4 | admin/class-codematrix-b2b-admin.php:1738<br>admin/class-codematrix-b2b-admin.php:1749<br>admin/class-codematrix-b2b-admin.php:1752<br>admin/class-codematrix-b2b-admin.php:1756 |
| `b2bking_rule_details_metabox_content()` (deprecated wrapper) | public | 1751 | 1 | admin/class-codematrix-b2b-admin.php:1751 |
| `b2bking_calculate_rule_numbers_database()` | public | 2361 | 6 | admin/class-codematrix-b2b-admin.php:54<br>admin/class-codematrix-b2b-admin.php:2361<br>admin/class-codematrix-b2b-admin.php:3122<br>includes/class-codematrix-b2b-global-helper.php:2581<br>includes/class-codematrix-b2b.php:304<br>includes/class-codematrix-b2b.php:1993 |
| `save_rules_metaboxes()` | public | 2944 | 4 | admin/class-codematrix-b2b-admin.php:76<br>admin/class-codematrix-b2b-admin.php:2944<br>admin/class-codematrix-b2b-admin.php:8375<br>admin/class-codematrix-b2b-admin.php:8378 |
| `b2bking_save_rules_metaboxes()` (deprecated wrapper) | public | 8377 | 1 | admin/class-codematrix-b2b-admin.php:8377 |
| `b2bking_register_post_type_offer()` | public | 3127 | 1 | admin/class-codematrix-b2b-admin.php:3127 |
| `b2bking_offers_metaboxes()` | public | 3179 | 1 | admin/class-codematrix-b2b-admin.php:3179 |
| `offer_details_metabox_content()` | public | 3210 | 4 | admin/class-codematrix-b2b-admin.php:3193<br>admin/class-codematrix-b2b-admin.php:3210<br>admin/class-codematrix-b2b-admin.php:3315<br>admin/class-codematrix-b2b-admin.php:3318 |
| `b2bking_offer_details_metabox_content()` (deprecated wrapper) | public | 3317 | 1 | admin/class-codematrix-b2b-admin.php:3317 |
| `offer_customtext_metabox_content()` | public | 3321 | 4 | admin/class-codematrix-b2b-admin.php:3201<br>admin/class-codematrix-b2b-admin.php:3321<br>admin/class-codematrix-b2b-admin.php:3344<br>admin/class-codematrix-b2b-admin.php:3347 |
| `b2bking_offer_customtext_metabox_content()` (deprecated wrapper) | public | 3346 | 1 | admin/class-codematrix-b2b-admin.php:3346 |
| `b2bking_save_offers_metaboxes()` | public | 3351 | 1 | admin/class-codematrix-b2b-admin.php:3351 |
| `offer_access_metabox_content()` | public | 3408 | 4 | admin/class-codematrix-b2b-admin.php:3185<br>admin/class-codematrix-b2b-admin.php:3408<br>admin/class-codematrix-b2b-admin.php:3482<br>admin/class-codematrix-b2b-admin.php:3485 |
| `b2bking_offer_access_metabox_content()` (deprecated wrapper) | public | 3484 | 1 | admin/class-codematrix-b2b-admin.php:3484 |
| `b2bking_register_post_type_conversation()` | public | 3489 | 1 | admin/class-codematrix-b2b-admin.php:3489 |
| `b2bking_conversations_metaboxes()` | public | 3541 | 1 | admin/class-codematrix-b2b-admin.php:3541 |
| `b2bking_conversation_details_metabox_content()` | public | 3564 | 2 | admin/class-codematrix-b2b-admin.php:3547<br>admin/class-codematrix-b2b-admin.php:3564 |
| `b2bking_conversation_messaging_metabox_content()` | public | 3609 | 2 | admin/class-codematrix-b2b-admin.php:3555<br>admin/class-codematrix-b2b-admin.php:3609 |
| `b2bking_save_conversations_metaboxes()` | public | 3670 | 1 | admin/class-codematrix-b2b-admin.php:3670 |
| `b2bking_add_columns_offer_menu()` | public | 3727 | 1 | admin/class-codematrix-b2b-admin.php:3727 |
| `b2bking_columns_offer_data()` | public | 3745 | 1 | admin/class-codematrix-b2b-admin.php:3745 |
| `b2bking_hide_offer_post()` | public | 3773 | 1 | admin/class-codematrix-b2b-admin.php:3773 |
| `add_columns_group_menu()` | public | 3780 | 4 | admin/class-codematrix-b2b-admin.php:66<br>admin/class-codematrix-b2b-admin.php:3780<br>admin/class-codematrix-b2b-admin.php:8771<br>admin/class-codematrix-b2b-admin.php:8774 |
| `b2bking_add_columns_group_menu()` (deprecated wrapper) | public | 8773 | 1 | admin/class-codematrix-b2b-admin.php:8773 |
| `columns_group_data()` | public | 3797 | 4 | admin/class-codematrix-b2b-admin.php:68<br>admin/class-codematrix-b2b-admin.php:3797<br>admin/class-codematrix-b2b-admin.php:8780<br>admin/class-codematrix-b2b-admin.php:8783 |
| `b2bking_columns_group_data()` (deprecated wrapper) | public | 8782 | 1 | admin/class-codematrix-b2b-admin.php:8782 |
| `add_columns_rule_menu()` | public | 3815 | 4 | admin/class-codematrix-b2b-admin.php:78<br>admin/class-codematrix-b2b-admin.php:3815<br>admin/class-codematrix-b2b-admin.php:8789<br>admin/class-codematrix-b2b-admin.php:8792 |
| `b2bking_add_columns_rule_menu()` (deprecated wrapper) | public | 8791 | 1 | admin/class-codematrix-b2b-admin.php:8791 |
| `columns_rule_data()` | public | 3838 | 4 | admin/class-codematrix-b2b-admin.php:80<br>admin/class-codematrix-b2b-admin.php:3838<br>admin/class-codematrix-b2b-admin.php:8798<br>admin/class-codematrix-b2b-admin.php:8801 |
| `b2bking_columns_rule_data()` (deprecated wrapper) | public | 8800 | 1 | admin/class-codematrix-b2b-admin.php:8800 |
| `b2bking_add_columns_conversation_menu()` | public | 4046 | 1 | admin/class-codematrix-b2b-admin.php:4046 |
| `show_user_meta_profile()` | public | 4068 | 6 | admin/class-codematrix-b2b-admin.php:97<br>admin/class-codematrix-b2b-admin.php:98<br>admin/class-codematrix-b2b-admin.php:99<br>admin/class-codematrix-b2b-admin.php:4068<br>admin/class-codematrix-b2b-admin.php:8411<br>admin/class-codematrix-b2b-admin.php:8414 |
| `b2bking_show_user_meta_profile()` (deprecated wrapper) | public | 8413 | 1 | admin/class-codematrix-b2b-admin.php:8413 |
| `save_user_meta_customer_group()` | public | 4603 | 6 | admin/class-codematrix-b2b-admin.php:101<br>admin/class-codematrix-b2b-admin.php:102<br>admin/class-codematrix-b2b-admin.php:103<br>admin/class-codematrix-b2b-admin.php:4603<br>admin/class-codematrix-b2b-admin.php:8420<br>admin/class-codematrix-b2b-admin.php:8423 |
| `b2bking_save_user_meta_customer_group()` (deprecated wrapper) | public | 8422 | 1 | admin/class-codematrix-b2b-admin.php:8422 |
| `add_columns_user_table()` | public | 4704 | 4 | admin/class-codematrix-b2b-admin.php:105<br>admin/class-codematrix-b2b-admin.php:4704<br>admin/class-codematrix-b2b-admin.php:8429<br>admin/class-codematrix-b2b-admin.php:8432 |
| `b2bking_add_columns_user_table()` (deprecated wrapper) | public | 8431 | 1 | admin/class-codematrix-b2b-admin.php:8431 |
| `retrieve_group_column_contents_users_table()` | public | 4709 | 4 | admin/class-codematrix-b2b-admin.php:107<br>admin/class-codematrix-b2b-admin.php:4709<br>admin/class-codematrix-b2b-admin.php:8438<br>admin/class-codematrix-b2b-admin.php:8441 |
| `b2bking_retrieve_group_column_contents_users_table()` (deprecated wrapper) | public | 8440 | 1 | admin/class-codematrix-b2b-admin.php:8440 |
| `enable_visibility_settings_add_category()` | public | 4759 | 4 | admin/class-codematrix-b2b-admin.php:111<br>admin/class-codematrix-b2b-admin.php:4759<br>admin/class-codematrix-b2b-admin.php:8447<br>admin/class-codematrix-b2b-admin.php:8450 |
| `b2bking_enable_visibility_settings_add_category()` (deprecated wrapper) | public | 8449 | 1 | admin/class-codematrix-b2b-admin.php:8449 |
| `enable_visibility_settings_edit_category()` | public | 4833 | 4 | admin/class-codematrix-b2b-admin.php:113<br>admin/class-codematrix-b2b-admin.php:4833<br>admin/class-codematrix-b2b-admin.php:8456<br>admin/class-codematrix-b2b-admin.php:8459 |
| `b2bking_enable_visibility_settings_edit_category()` (deprecated wrapper) | public | 8458 | 1 | admin/class-codematrix-b2b-admin.php:8458 |
| `save_category_visibility_meta_settings()` | public | 4931 | 5 | admin/class-codematrix-b2b-admin.php:115<br>admin/class-codematrix-b2b-admin.php:116<br>admin/class-codematrix-b2b-admin.php:4931<br>admin/class-codematrix-b2b-admin.php:8465<br>admin/class-codematrix-b2b-admin.php:8468 |
| `b2bking_save_category_visibility_meta_settings()` (deprecated wrapper) | public | 8467 | 1 | admin/class-codematrix-b2b-admin.php:8467 |
| `product_visibility_metabox()` | public | 4986 | 4 | admin/class-codematrix-b2b-admin.php:120<br>admin/class-codematrix-b2b-admin.php:4986<br>admin/class-codematrix-b2b-admin.php:8474<br>admin/class-codematrix-b2b-admin.php:8477 |
| `b2bking_product_visibility_metabox()` (deprecated wrapper) | public | 8476 | 2 | admin/class-codematrix-b2b-admin.php:4990<br>admin/class-codematrix-b2b-admin.php:8476 |
| `product_dynamic_rules_metabox_content()` | public | 5010 | 4 | admin/class-codematrix-b2b-admin.php:5001<br>admin/class-codematrix-b2b-admin.php:5010<br>admin/class-codematrix-b2b-admin.php:8483<br>admin/class-codematrix-b2b-admin.php:8486 |
| `b2bking_product_dynamic_rules_metabox_content()` (deprecated wrapper) | public | 8485 | 1 | admin/class-codematrix-b2b-admin.php:8485 |
| `product_visibility_metabox_content()` | public | 5209 | 4 | admin/class-codematrix-b2b-admin.php:4992<br>admin/class-codematrix-b2b-admin.php:5209<br>admin/class-codematrix-b2b-admin.php:8492<br>admin/class-codematrix-b2b-admin.php:8495 |
| `b2bking_product_visibility_metabox_content()` (deprecated wrapper) | public | 8494 | 1 | admin/class-codematrix-b2b-admin.php:8494 |
| `product_visibility_meta_update()` | public | 5224 | 4 | admin/class-codematrix-b2b-admin.php:122<br>admin/class-codematrix-b2b-admin.php:5224<br>admin/class-codematrix-b2b-admin.php:8501<br>admin/class-codematrix-b2b-admin.php:8504 |
| `b2bking_product_visibility_meta_update()` (deprecated wrapper) | public | 8503 | 1 | admin/class-codematrix-b2b-admin.php:8503 |
| `individual_product_pricing_data_save()` | public | 5290 | 4 | admin/class-codematrix-b2b-admin.php:137<br>admin/class-codematrix-b2b-admin.php:5290<br>admin/class-codematrix-b2b-admin.php:8510<br>admin/class-codematrix-b2b-admin.php:8513 |
| `b2bking_individual_product_pricing_data_save()` (deprecated wrapper) | public | 8512 | 1 | admin/class-codematrix-b2b-admin.php:8512 |
| `additional_panel_in_product_page()` | public | 5353 | 4 | admin/class-codematrix-b2b-admin.php:129<br>admin/class-codematrix-b2b-admin.php:5353<br>admin/class-codematrix-b2b-admin.php:8519<br>admin/class-codematrix-b2b-admin.php:8522 |
| `b2bking_additional_panel_in_product_page()` (deprecated wrapper) | public | 8521 | 1 | admin/class-codematrix-b2b-admin.php:8521 |
| `additional_panel_in_product_page_content()` | public | 5362 | 4 | admin/class-codematrix-b2b-admin.php:130<br>admin/class-codematrix-b2b-admin.php:5362<br>admin/class-codematrix-b2b-admin.php:8528<br>admin/class-codematrix-b2b-admin.php:8531 |
| `b2bking_additional_panel_in_product_page_content()` (deprecated wrapper) | public | 8530 | 1 | admin/class-codematrix-b2b-admin.php:8530 |
| `additional_panel_product_save()` | public | 5382 | 4 | admin/class-codematrix-b2b-admin.php:132<br>admin/class-codematrix-b2b-admin.php:5382<br>admin/class-codematrix-b2b-admin.php:8537<br>admin/class-codematrix-b2b-admin.php:8540 |
| `b2bking_additional_panel_product_save()` (deprecated wrapper) | public | 8539 | 1 | admin/class-codematrix-b2b-admin.php:8539 |
| `settings_page()` | public | 5588 | 4 | admin/class-codematrix-b2b-admin.php:160<br>admin/class-codematrix-b2b-admin.php:5588<br>admin/class-codematrix-b2b-admin.php:8636<br>admin/class-codematrix-b2b-admin.php:8639 |
| `b2bking_settings_page()` (deprecated wrapper) | public | 8638 | 1 | admin/class-codematrix-b2b-admin.php:8638 |
| `add_plugin_action_links()` | public | 5767 | 4 | admin/class-codematrix-b2b-admin.php:5741<br>admin/class-codematrix-b2b-admin.php:5767<br>admin/class-codematrix-b2b-admin.php:8834<br>admin/class-codematrix-b2b-admin.php:8837 |
| `b2bking_action_links()` (deprecated wrapper) | public | 8836 | 1 | admin/class-codematrix-b2b-admin.php:8836 |
| `register_settings()` | public | 5786 | 4 | admin/class-codematrix-b2b-admin.php:158<br>admin/class-codematrix-b2b-admin.php:5786<br>admin/class-codematrix-b2b-admin.php:8825<br>admin/class-codematrix-b2b-admin.php:8828 |
| `b2bking_settings_init()` (deprecated wrapper) | public | 8827 | 1 | admin/class-codematrix-b2b-admin.php:8827 |
| `settings_page_content()` | public | 5797 | 4 | admin/class-codematrix-b2b-admin.php:5594<br>admin/class-codematrix-b2b-admin.php:5797<br>admin/class-codematrix-b2b-admin.php:8645<br>admin/class-codematrix-b2b-admin.php:8648 |
| `b2bking_settings_page_content()` (deprecated wrapper) | public | 8647 | 1 | admin/class-codematrix-b2b-admin.php:8647 |
| `maybe_redirect_to_welcome_page()` | public | 5811 | 4 | admin/class-codematrix-b2b-admin.php:17<br>admin/class-codematrix-b2b-admin.php:5811<br>admin/class-codematrix-b2b-admin.php:8546<br>admin/class-codematrix-b2b-admin.php:8549 |
| `b2bking_maybe_redirect_to_welcome_page()` (deprecated wrapper) | public | 8548 | 1 | admin/class-codematrix-b2b-admin.php:8548 |
| `welcome_page_content()` | public | 5850 | 4 | admin/class-codematrix-b2b-admin.php:5685<br>admin/class-codematrix-b2b-admin.php:5850<br>admin/class-codematrix-b2b-admin.php:8708<br>admin/class-codematrix-b2b-admin.php:8711 |
| `b2bking_welcome_page_content()` (deprecated wrapper) | public | 8710 | 1 | admin/class-codematrix-b2b-admin.php:8710 |
| `b2bking_offers_page_content()` | public | 5854 | 1 | admin/class-codematrix-b2b-admin.php:5854 |
| `b2bking_fields_page_content()` | public | 5867 | 1 | admin/class-codematrix-b2b-admin.php:5867 |
| `b2bking_conversations_page_content()` | public | 5880 | 1 | admin/class-codematrix-b2b-admin.php:5880 |
| `b2bking_tools_page_content()` | public | 5893 | 2 | admin/class-codematrix-b2b-admin.php:5893<br>includes/class-codematrix-b2b.php:844 |
| `b2bking_display_modules_cards()` | public | 5906 | 2 | admin/class-codematrix-b2b-admin.php:5906<br>admin/class-codematrix-b2b-admin.php:6024 |
| `profeatures_page_content()` | public | 6006 | 5 | admin/class-codematrix-b2b-admin.php:5730<br>admin/class-codematrix-b2b-admin.php:6006<br>admin/class-codematrix-b2b-admin.php:8744<br>admin/class-codematrix-b2b-admin.php:8747<br>includes/class-codematrix-b2b.php:848 |
| `b2bking_profeatures_page_content()` (deprecated wrapper) | public | 8746 | 1 | admin/class-codematrix-b2b-admin.php:8746 |
| `reports_page_content()` | public | 6034 | 5 | admin/class-codematrix-b2b-admin.php:5651<br>admin/class-codematrix-b2b-admin.php:6034<br>admin/class-codematrix-b2b-admin.php:8681<br>admin/class-codematrix-b2b-admin.php:8684<br>includes/class-codematrix-b2b.php:846 |
| `b2bking_reports_page_content()` (deprecated wrapper) | public | 8683 | 1 | admin/class-codematrix-b2b-admin.php:8683 |
| `groups_page_content()` | public | 6378 | 5 | admin/class-codematrix-b2b-admin.php:5640<br>admin/class-codematrix-b2b-admin.php:6378<br>admin/class-codematrix-b2b-admin.php:8672<br>admin/class-codematrix-b2b-admin.php:8675<br>includes/class-codematrix-b2b.php:828 |
| `b2bking_groups_page_content()` (deprecated wrapper) | public | 8674 | 1 | admin/class-codematrix-b2b-admin.php:8674 |
| `b2c_users_page_content()` | public | 6441 | 5 | admin/class-codematrix-b2b-admin.php:5663<br>admin/class-codematrix-b2b-admin.php:6441<br>admin/class-codematrix-b2b-admin.php:8690<br>admin/class-codematrix-b2b-admin.php:8693<br>includes/class-codematrix-b2b.php:830 |
| `b2bking_b2c_users_page_content()` (deprecated wrapper) | public | 8692 | 1 | admin/class-codematrix-b2b-admin.php:8692 |
| `logged_out_users_page_content()` | public | 6595 | 5 | admin/class-codematrix-b2b-admin.php:5674<br>admin/class-codematrix-b2b-admin.php:6595<br>admin/class-codematrix-b2b-admin.php:8699<br>admin/class-codematrix-b2b-admin.php:8702<br>includes/class-codematrix-b2b.php:832 |
| `b2bking_logged_out_users_page_content()` (deprecated wrapper) | public | 8701 | 1 | admin/class-codematrix-b2b-admin.php:8701 |
| `show_plugin_post_type_header_bar()` | public | 6784 | 4 | admin/class-codematrix-b2b-admin.php:143<br>admin/class-codematrix-b2b-admin.php:6784<br>admin/class-codematrix-b2b-admin.php:8816<br>admin/class-codematrix-b2b-admin.php:8819 |
| `b2bking_show_header_bar_b2bking_posts()` (deprecated wrapper) | public | 8818 | 1 | admin/class-codematrix-b2b-admin.php:8818 |
| `orderform_page_content()` | public | 6817 | 5 | admin/class-codematrix-b2b-admin.php:5696<br>admin/class-codematrix-b2b-admin.php:6817<br>admin/class-codematrix-b2b-admin.php:8717<br>admin/class-codematrix-b2b-admin.php:8720<br>includes/class-codematrix-b2b.php:838 |
| `b2bking_orderform_page_content()` (deprecated wrapper) | public | 8719 | 1 | admin/class-codematrix-b2b-admin.php:8719 |
| `tieredpricing_page_content()` | public | 6838 | 5 | admin/class-codematrix-b2b-admin.php:5707<br>admin/class-codematrix-b2b-admin.php:6838<br>admin/class-codematrix-b2b-admin.php:8726<br>admin/class-codematrix-b2b-admin.php:8729<br>includes/class-codematrix-b2b.php:840 |
| `b2bking_tieredpricing_page_content()` (deprecated wrapper) | public | 8728 | 1 | admin/class-codematrix-b2b-admin.php:8728 |
| `businessregistration_page_content()` | public | 6858 | 5 | admin/class-codematrix-b2b-admin.php:5719<br>admin/class-codematrix-b2b-admin.php:6858<br>admin/class-codematrix-b2b-admin.php:8735<br>admin/class-codematrix-b2b-admin.php:8738<br>includes/class-codematrix-b2b.php:842 |
| `b2bking_businessregistration_page_content()` (deprecated wrapper) | public | 8737 | 1 | admin/class-codematrix-b2b-admin.php:8737 |
| `customers_page_content()` | public | 6878 | 5 | admin/class-codematrix-b2b-admin.php:5629<br>admin/class-codematrix-b2b-admin.php:6878<br>admin/class-codematrix-b2b-admin.php:8663<br>admin/class-codematrix-b2b-admin.php:8666<br>includes/class-codematrix-b2b.php:836 |
| `b2bking_customers_page_content()` (deprecated wrapper) | public | 8665 | 1 | admin/class-codematrix-b2b-admin.php:8665 |
| `b2bking_render_crm_panel()` | public | 7133 | 3 | admin/class-codematrix-b2b-admin.php:4369<br>admin/class-codematrix-b2b-admin.php:7133<br>includes/class-codematrix-b2b.php:1444 |
| `dashboard_page_content()` | public | 7425 | 5 | admin/class-codematrix-b2b-admin.php:5607<br>admin/class-codematrix-b2b-admin.php:7425<br>admin/class-codematrix-b2b-admin.php:8654<br>admin/class-codematrix-b2b-admin.php:8657<br>includes/class-codematrix-b2b.php:834 |
| `b2bking_dashboard_page_content()` (deprecated wrapper) | public | 8656 | 1 | admin/class-codematrix-b2b-admin.php:8656 |
| `b2bking_get_dashboard_data()` | public | 7698 | 3 | admin/class-codematrix-b2b-admin.php:7438<br>admin/class-codematrix-b2b-admin.php:7698<br>includes/class-codematrix-b2b.php:801 |
| `append_custom_fields_to_billing_address()` | public | 7703 | 4 | admin/class-codematrix-b2b-admin.php:126<br>admin/class-codematrix-b2b-admin.php:7703<br>admin/class-codematrix-b2b-admin.php:8807<br>admin/class-codematrix-b2b-admin.php:8810 |
| `b2bking_admin_order_meta_billing()` (deprecated wrapper) | public | 8809 | 1 | admin/class-codematrix-b2b-admin.php:8809 |
| `plugin_dependencies()` | public | 8176 | 4 | admin/class-codematrix-b2b-admin.php:20<br>admin/class-codematrix-b2b-admin.php:8176<br>admin/class-codematrix-b2b-admin.php:8555<br>admin/class-codematrix-b2b-admin.php:8558 |
| `b2bking_plugin_dependencies()` (deprecated wrapper) | public | 8557 | 1 | admin/class-codematrix-b2b-admin.php:8557 |
| `b2bking_onboarding_notification()` | public | 8189 | 1 | admin/class-codematrix-b2b-admin.php:8189 |
| `quotefields_howto()` | public | 8203 | 4 | admin/class-codematrix-b2b-admin.php:9<br>admin/class-codematrix-b2b-admin.php:8203<br>admin/class-codematrix-b2b-admin.php:8564<br>admin/class-codematrix-b2b-admin.php:8567 |
| `b2bking_quotefields_howto()` (deprecated wrapper) | public | 8566 | 1 | admin/class-codematrix-b2b-admin.php:8566 |
| `groups_howto()` | public | 8220 | 4 | admin/class-codematrix-b2b-admin.php:8<br>admin/class-codematrix-b2b-admin.php:8220<br>admin/class-codematrix-b2b-admin.php:8573<br>admin/class-codematrix-b2b-admin.php:8576 |
| `b2bking_groups_howto()` (deprecated wrapper) | public | 8575 | 1 | admin/class-codematrix-b2b-admin.php:8575 |
| `conversations_howto()` | public | 8236 | 4 | admin/class-codematrix-b2b-admin.php:10<br>admin/class-codematrix-b2b-admin.php:8236<br>admin/class-codematrix-b2b-admin.php:8582<br>admin/class-codematrix-b2b-admin.php:8585 |
| `b2bking_conversations_howto()` (deprecated wrapper) | public | 8584 | 1 | admin/class-codematrix-b2b-admin.php:8584 |
| `offers_howto()` | public | 8252 | 4 | admin/class-codematrix-b2b-admin.php:11<br>admin/class-codematrix-b2b-admin.php:8252<br>admin/class-codematrix-b2b-admin.php:8591<br>admin/class-codematrix-b2b-admin.php:8594 |
| `b2bking_offers_howto()` (deprecated wrapper) | public | 8593 | 1 | admin/class-codematrix-b2b-admin.php:8593 |
| `rules_howto()` | public | 8268 | 4 | admin/class-codematrix-b2b-admin.php:12<br>admin/class-codematrix-b2b-admin.php:8268<br>admin/class-codematrix-b2b-admin.php:8600<br>admin/class-codematrix-b2b-admin.php:8603 |
| `b2bking_rules_howto()` (deprecated wrapper) | public | 8602 | 1 | admin/class-codematrix-b2b-admin.php:8602 |
| `roles_howto()` | public | 8284 | 4 | admin/class-codematrix-b2b-admin.php:13<br>admin/class-codematrix-b2b-admin.php:8284<br>admin/class-codematrix-b2b-admin.php:8609<br>admin/class-codematrix-b2b-admin.php:8612 |
| `b2bking_roles_howto()` (deprecated wrapper) | public | 8611 | 1 | admin/class-codematrix-b2b-admin.php:8611 |
| `fields_howto()` | public | 8300 | 4 | admin/class-codematrix-b2b-admin.php:14<br>admin/class-codematrix-b2b-admin.php:8300<br>admin/class-codematrix-b2b-admin.php:8618<br>admin/class-codematrix-b2b-admin.php:8621 |
| `b2bking_fields_howto()` (deprecated wrapper) | public | 8620 | 1 | admin/class-codematrix-b2b-admin.php:8620 |
| `customers_howto()` | public | 8316 | 4 | admin/class-codematrix-b2b-admin.php:15<br>admin/class-codematrix-b2b-admin.php:8316<br>admin/class-codematrix-b2b-admin.php:8627<br>admin/class-codematrix-b2b-admin.php:8630 |
| `b2bking_customers_howto()` (deprecated wrapper) | public | 8629 | 1 | admin/class-codematrix-b2b-admin.php:8629 |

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

# PHP method cross-reference: legacy identifiers

**Дата:** 3 декабря 2026 года.  
**Ветка:** `main`.  
**Scope:** 12 собственных class files; 174 public legacy method names остаются доступными: 87 исходных legacy declarations и 87 deprecated compatibility wrappers. Восемьдесят семь новых CodeMatrix method declarations отражены отдельно. Глобальные функции `b2bking()` и `b2bking_limit_groups_number_text()` исключены.  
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
| `register_post_type_custom_role()` | public | 168 | 5 | admin/class-codematrix-b2b-admin.php:84<br>admin/class-codematrix-b2b-admin.php:168<br>admin/class-codematrix-b2b-admin.php:8384<br>admin/class-codematrix-b2b-admin.php:8387<br>includes/class-codematrix-b2b-activator.php:20 |
| `b2bking_register_post_type_custom_role()` (deprecated wrapper) | public | 8386 | 1 | admin/class-codematrix-b2b-admin.php:8386 |
| `custom_role_metaboxes()` | public | 221 | 4 | admin/class-codematrix-b2b-admin.php:86<br>admin/class-codematrix-b2b-admin.php:221<br>admin/class-codematrix-b2b-admin.php:8339<br>admin/class-codematrix-b2b-admin.php:8342 |
| `b2bking_custom_role_metaboxes()` (deprecated wrapper) | public | 8341 | 1 | admin/class-codematrix-b2b-admin.php:8341 |
| `custom_role_settings_metabox_content()` | public | 236 | 4 | admin/class-codematrix-b2b-admin.php:227<br>admin/class-codematrix-b2b-admin.php:236<br>admin/class-codematrix-b2b-admin.php:8348<br>admin/class-codematrix-b2b-admin.php:8351 |
| `b2bking_custom_role_settings_metabox_content()` (deprecated wrapper) | public | 8350 | 1 | admin/class-codematrix-b2b-admin.php:8350 |
| `save_custom_role_metaboxes()` | public | 337 | 4 | admin/class-codematrix-b2b-admin.php:88<br>admin/class-codematrix-b2b-admin.php:337<br>admin/class-codematrix-b2b-admin.php:8357<br>admin/class-codematrix-b2b-admin.php:8360 |
| `b2bking_save_custom_role_metaboxes()` (deprecated wrapper) | public | 8359 | 1 | admin/class-codematrix-b2b-admin.php:8359 |
| `add_columns_custom_role_menu()` | public | 381 | 4 | admin/class-codematrix-b2b-admin.php:90<br>admin/class-codematrix-b2b-admin.php:381<br>admin/class-codematrix-b2b-admin.php:8393<br>admin/class-codematrix-b2b-admin.php:8396 |
| `b2bking_add_columns_custom_role_menu()` (deprecated wrapper) | public | 8395 | 1 | admin/class-codematrix-b2b-admin.php:8395 |
| `columns_custom_role_data()` | public | 401 | 4 | admin/class-codematrix-b2b-admin.php:92<br>admin/class-codematrix-b2b-admin.php:401<br>admin/class-codematrix-b2b-admin.php:8402<br>admin/class-codematrix-b2b-admin.php:8405 |
| `b2bking_columns_custom_role_data()` (deprecated wrapper) | public | 8404 | 1 | admin/class-codematrix-b2b-admin.php:8404 |
| `b2bking_register_post_type_custom_field()` | public | 451 | 1 | admin/class-codematrix-b2b-admin.php:451 |
| `b2bking_custom_field_metaboxes()` | public | 504 | 1 | admin/class-codematrix-b2b-admin.php:504 |
| `b2bking_custom_field_settings_metabox_content()` | public | 526 | 2 | admin/class-codematrix-b2b-admin.php:510<br>admin/class-codematrix-b2b-admin.php:526 |
| `b2bking_custom_field_billing_connection_metabox_content()` | public | 706 | 2 | admin/class-codematrix-b2b-admin.php:518<br>admin/class-codematrix-b2b-admin.php:706 |
| `b2bking_save_custom_field_metaboxes()` | public | 876 | 1 | admin/class-codematrix-b2b-admin.php:876 |
| `b2bking_add_columns_custom_field_menu()` | public | 991 | 1 | admin/class-codematrix-b2b-admin.php:991 |
| `b2bking_columns_custom_field_data()` | public | 1012 | 1 | admin/class-codematrix-b2b-admin.php:1012 |
| `register_post_type_customer_groups()` | public | 1074 | 5 | admin/class-codematrix-b2b-admin.php:60<br>admin/class-codematrix-b2b-admin.php:1074<br>admin/class-codematrix-b2b-admin.php:8753<br>admin/class-codematrix-b2b-admin.php:8756<br>includes/class-codematrix-b2b-activator.php:18 |
| `b2bking_register_post_type_customer_groups()` (deprecated wrapper) | public | 8755 | 1 | admin/class-codematrix-b2b-admin.php:8755 |
| `groups_metaboxes()` | public | 1127 | 4 | admin/class-codematrix-b2b-admin.php:62<br>admin/class-codematrix-b2b-admin.php:1127<br>admin/class-codematrix-b2b-admin.php:1160<br>admin/class-codematrix-b2b-admin.php:1162 |
| `b2bking_groups_metaboxes()` (deprecated wrapper) | public | 1161 | 1 | admin/class-codematrix-b2b-admin.php:1161 |
| `group_payment_shipping_metabox_content()` | public | 1166 | 4 | admin/class-codematrix-b2b-admin.php:1133<br>admin/class-codematrix-b2b-admin.php:1166<br>admin/class-codematrix-b2b-admin.php:1305<br>admin/class-codematrix-b2b-admin.php:1307 |
| `b2bking_group_payment_shipping_metabox_content()` (deprecated wrapper) | public | 1306 | 1 | admin/class-codematrix-b2b-admin.php:1306 |
| `group_users_metabox_content()` | public | 1311 | 4 | admin/class-codematrix-b2b-admin.php:1143<br>admin/class-codematrix-b2b-admin.php:1311<br>admin/class-codematrix-b2b-admin.php:1348<br>admin/class-codematrix-b2b-admin.php:1350 |
| `b2bking_group_users_metabox_content()` (deprecated wrapper) | public | 1349 | 1 | admin/class-codematrix-b2b-admin.php:1349 |
| `group_rules_metabox_content()` | public | 1354 | 4 | admin/class-codematrix-b2b-admin.php:1151<br>admin/class-codematrix-b2b-admin.php:1354<br>admin/class-codematrix-b2b-admin.php:1536<br>admin/class-codematrix-b2b-admin.php:1538 |
| `b2bking_group_rules_metabox_content()` (deprecated wrapper) | public | 1537 | 1 | admin/class-codematrix-b2b-admin.php:1537 |
| `save_groups_metaboxes()` | public | 1542 | 4 | admin/class-codematrix-b2b-admin.php:64<br>admin/class-codematrix-b2b-admin.php:1542<br>admin/class-codematrix-b2b-admin.php:1673<br>admin/class-codematrix-b2b-admin.php:1675 |
| `b2bking_save_groups_metaboxes()` (deprecated wrapper) | public | 1674 | 1 | admin/class-codematrix-b2b-admin.php:1674 |
| `register_post_type_dynamic_rules()` | public | 1679 | 5 | admin/class-codematrix-b2b-admin.php:72<br>admin/class-codematrix-b2b-admin.php:1679<br>admin/class-codematrix-b2b-admin.php:8762<br>admin/class-codematrix-b2b-admin.php:8765<br>includes/class-codematrix-b2b-activator.php:19 |
| `b2bking_register_post_type_dynamic_rules()` (deprecated wrapper) | public | 8764 | 1 | admin/class-codematrix-b2b-admin.php:8764 |
| `rules_metaboxes()` | public | 1732 | 4 | admin/class-codematrix-b2b-admin.php:74<br>admin/class-codematrix-b2b-admin.php:1732<br>admin/class-codematrix-b2b-admin.php:8366<br>admin/class-codematrix-b2b-admin.php:8369 |
| `b2bking_rules_metaboxes()` (deprecated wrapper) | public | 8368 | 1 | admin/class-codematrix-b2b-admin.php:8368 |
| `rule_details_metabox_content()` | public | 1756 | 4 | admin/class-codematrix-b2b-admin.php:1738<br>admin/class-codematrix-b2b-admin.php:1749<br>admin/class-codematrix-b2b-admin.php:1752<br>admin/class-codematrix-b2b-admin.php:1756 |
| `b2bking_rule_details_metabox_content()` (deprecated wrapper) | public | 1751 | 1 | admin/class-codematrix-b2b-admin.php:1751 |
| `b2bking_calculate_rule_numbers_database()` | public | 2361 | 6 | admin/class-codematrix-b2b-admin.php:54<br>admin/class-codematrix-b2b-admin.php:2361<br>admin/class-codematrix-b2b-admin.php:3122<br>includes/class-codematrix-b2b-global-helper.php:2581<br>includes/class-codematrix-b2b.php:304<br>includes/class-codematrix-b2b.php:1993 |
| `save_rules_metaboxes()` | public | 2944 | 4 | admin/class-codematrix-b2b-admin.php:76<br>admin/class-codematrix-b2b-admin.php:2944<br>admin/class-codematrix-b2b-admin.php:8375<br>admin/class-codematrix-b2b-admin.php:8378 |
| `b2bking_save_rules_metaboxes()` (deprecated wrapper) | public | 8377 | 1 | admin/class-codematrix-b2b-admin.php:8377 |
| `b2bking_register_post_type_offer()` | public | 3127 | 1 | admin/class-codematrix-b2b-admin.php:3127 |
| `b2bking_offers_metaboxes()` | public | 3179 | 1 | admin/class-codematrix-b2b-admin.php:3179 |
| `offer_details_metabox_content()` | public | 3210 | 4 | admin/class-codematrix-b2b-admin.php:3193<br>admin/class-codematrix-b2b-admin.php:3210<br>admin/class-codematrix-b2b-admin.php:3315<br>admin/class-codematrix-b2b-admin.php:3318 |
| `b2bking_offer_details_metabox_content()` (deprecated wrapper) | public | 3317 | 1 | admin/class-codematrix-b2b-admin.php:3317 |
| `offer_customtext_metabox_content()` | public | 3321 | 4 | admin/class-codematrix-b2b-admin.php:3201<br>admin/class-codematrix-b2b-admin.php:3321<br>admin/class-codematrix-b2b-admin.php:3344<br>admin/class-codematrix-b2b-admin.php:3347 |
| `b2bking_offer_customtext_metabox_content()` (deprecated wrapper) | public | 3346 | 1 | admin/class-codematrix-b2b-admin.php:3346 |
| `b2bking_save_offers_metaboxes()` | public | 3351 | 1 | admin/class-codematrix-b2b-admin.php:3351 |
| `offer_access_metabox_content()` | public | 3408 | 4 | admin/class-codematrix-b2b-admin.php:3185<br>admin/class-codematrix-b2b-admin.php:3408<br>admin/class-codematrix-b2b-admin.php:3482<br>admin/class-codematrix-b2b-admin.php:3485 |
| `b2bking_offer_access_metabox_content()` (deprecated wrapper) | public | 3484 | 1 | admin/class-codematrix-b2b-admin.php:3484 |
| `b2bking_register_post_type_conversation()` | public | 3489 | 1 | admin/class-codematrix-b2b-admin.php:3489 |
| `b2bking_conversations_metaboxes()` | public | 3541 | 1 | admin/class-codematrix-b2b-admin.php:3541 |
| `b2bking_conversation_details_metabox_content()` | public | 3564 | 2 | admin/class-codematrix-b2b-admin.php:3547<br>admin/class-codematrix-b2b-admin.php:3564 |
| `b2bking_conversation_messaging_metabox_content()` | public | 3609 | 2 | admin/class-codematrix-b2b-admin.php:3555<br>admin/class-codematrix-b2b-admin.php:3609 |
| `b2bking_save_conversations_metaboxes()` | public | 3670 | 1 | admin/class-codematrix-b2b-admin.php:3670 |
| `b2bking_add_columns_offer_menu()` | public | 3727 | 1 | admin/class-codematrix-b2b-admin.php:3727 |
| `b2bking_columns_offer_data()` | public | 3745 | 1 | admin/class-codematrix-b2b-admin.php:3745 |
| `b2bking_hide_offer_post()` | public | 3773 | 1 | admin/class-codematrix-b2b-admin.php:3773 |
| `add_columns_group_menu()` | public | 3780 | 4 | admin/class-codematrix-b2b-admin.php:66<br>admin/class-codematrix-b2b-admin.php:3780<br>admin/class-codematrix-b2b-admin.php:8771<br>admin/class-codematrix-b2b-admin.php:8774 |
| `b2bking_add_columns_group_menu()` (deprecated wrapper) | public | 8773 | 1 | admin/class-codematrix-b2b-admin.php:8773 |
| `columns_group_data()` | public | 3797 | 4 | admin/class-codematrix-b2b-admin.php:68<br>admin/class-codematrix-b2b-admin.php:3797<br>admin/class-codematrix-b2b-admin.php:8780<br>admin/class-codematrix-b2b-admin.php:8783 |
| `b2bking_columns_group_data()` (deprecated wrapper) | public | 8782 | 1 | admin/class-codematrix-b2b-admin.php:8782 |
| `add_columns_rule_menu()` | public | 3815 | 4 | admin/class-codematrix-b2b-admin.php:78<br>admin/class-codematrix-b2b-admin.php:3815<br>admin/class-codematrix-b2b-admin.php:8789<br>admin/class-codematrix-b2b-admin.php:8792 |
| `b2bking_add_columns_rule_menu()` (deprecated wrapper) | public | 8791 | 1 | admin/class-codematrix-b2b-admin.php:8791 |
| `columns_rule_data()` | public | 3838 | 4 | admin/class-codematrix-b2b-admin.php:80<br>admin/class-codematrix-b2b-admin.php:3838<br>admin/class-codematrix-b2b-admin.php:8798<br>admin/class-codematrix-b2b-admin.php:8801 |
| `b2bking_columns_rule_data()` (deprecated wrapper) | public | 8800 | 1 | admin/class-codematrix-b2b-admin.php:8800 |
| `b2bking_add_columns_conversation_menu()` | public | 4046 | 1 | admin/class-codematrix-b2b-admin.php:4046 |
| `show_user_meta_profile()` | public | 4068 | 6 | admin/class-codematrix-b2b-admin.php:97<br>admin/class-codematrix-b2b-admin.php:98<br>admin/class-codematrix-b2b-admin.php:99<br>admin/class-codematrix-b2b-admin.php:4068<br>admin/class-codematrix-b2b-admin.php:8411<br>admin/class-codematrix-b2b-admin.php:8414 |
| `b2bking_show_user_meta_profile()` (deprecated wrapper) | public | 8413 | 1 | admin/class-codematrix-b2b-admin.php:8413 |
| `save_user_meta_customer_group()` | public | 4603 | 6 | admin/class-codematrix-b2b-admin.php:101<br>admin/class-codematrix-b2b-admin.php:102<br>admin/class-codematrix-b2b-admin.php:103<br>admin/class-codematrix-b2b-admin.php:4603<br>admin/class-codematrix-b2b-admin.php:8420<br>admin/class-codematrix-b2b-admin.php:8423 |
| `b2bking_save_user_meta_customer_group()` (deprecated wrapper) | public | 8422 | 1 | admin/class-codematrix-b2b-admin.php:8422 |
| `add_columns_user_table()` | public | 4704 | 4 | admin/class-codematrix-b2b-admin.php:105<br>admin/class-codematrix-b2b-admin.php:4704<br>admin/class-codematrix-b2b-admin.php:8429<br>admin/class-codematrix-b2b-admin.php:8432 |
| `b2bking_add_columns_user_table()` (deprecated wrapper) | public | 8431 | 1 | admin/class-codematrix-b2b-admin.php:8431 |
| `retrieve_group_column_contents_users_table()` | public | 4709 | 4 | admin/class-codematrix-b2b-admin.php:107<br>admin/class-codematrix-b2b-admin.php:4709<br>admin/class-codematrix-b2b-admin.php:8438<br>admin/class-codematrix-b2b-admin.php:8441 |
| `b2bking_retrieve_group_column_contents_users_table()` (deprecated wrapper) | public | 8440 | 1 | admin/class-codematrix-b2b-admin.php:8440 |
| `enable_visibility_settings_add_category()` | public | 4759 | 4 | admin/class-codematrix-b2b-admin.php:111<br>admin/class-codematrix-b2b-admin.php:4759<br>admin/class-codematrix-b2b-admin.php:8447<br>admin/class-codematrix-b2b-admin.php:8450 |
| `b2bking_enable_visibility_settings_add_category()` (deprecated wrapper) | public | 8449 | 1 | admin/class-codematrix-b2b-admin.php:8449 |
| `enable_visibility_settings_edit_category()` | public | 4833 | 4 | admin/class-codematrix-b2b-admin.php:113<br>admin/class-codematrix-b2b-admin.php:4833<br>admin/class-codematrix-b2b-admin.php:8456<br>admin/class-codematrix-b2b-admin.php:8459 |
| `b2bking_enable_visibility_settings_edit_category()` (deprecated wrapper) | public | 8458 | 1 | admin/class-codematrix-b2b-admin.php:8458 |
| `save_category_visibility_meta_settings()` | public | 4931 | 5 | admin/class-codematrix-b2b-admin.php:115<br>admin/class-codematrix-b2b-admin.php:116<br>admin/class-codematrix-b2b-admin.php:4931<br>admin/class-codematrix-b2b-admin.php:8465<br>admin/class-codematrix-b2b-admin.php:8468 |
| `b2bking_save_category_visibility_meta_settings()` (deprecated wrapper) | public | 8467 | 1 | admin/class-codematrix-b2b-admin.php:8467 |
| `product_visibility_metabox()` | public | 4986 | 4 | admin/class-codematrix-b2b-admin.php:120<br>admin/class-codematrix-b2b-admin.php:4986<br>admin/class-codematrix-b2b-admin.php:8474<br>admin/class-codematrix-b2b-admin.php:8477 |
| `b2bking_product_visibility_metabox()` (deprecated wrapper) | public | 8476 | 2 | admin/class-codematrix-b2b-admin.php:4990<br>admin/class-codematrix-b2b-admin.php:8476 |
| `product_dynamic_rules_metabox_content()` | public | 5010 | 4 | admin/class-codematrix-b2b-admin.php:5001<br>admin/class-codematrix-b2b-admin.php:5010<br>admin/class-codematrix-b2b-admin.php:8483<br>admin/class-codematrix-b2b-admin.php:8486 |
| `b2bking_product_dynamic_rules_metabox_content()` (deprecated wrapper) | public | 8485 | 1 | admin/class-codematrix-b2b-admin.php:8485 |
| `product_visibility_metabox_content()` | public | 5209 | 4 | admin/class-codematrix-b2b-admin.php:4992<br>admin/class-codematrix-b2b-admin.php:5209<br>admin/class-codematrix-b2b-admin.php:8492<br>admin/class-codematrix-b2b-admin.php:8495 |
| `b2bking_product_visibility_metabox_content()` (deprecated wrapper) | public | 8494 | 1 | admin/class-codematrix-b2b-admin.php:8494 |
| `product_visibility_meta_update()` | public | 5224 | 4 | admin/class-codematrix-b2b-admin.php:122<br>admin/class-codematrix-b2b-admin.php:5224<br>admin/class-codematrix-b2b-admin.php:8501<br>admin/class-codematrix-b2b-admin.php:8504 |
| `b2bking_product_visibility_meta_update()` (deprecated wrapper) | public | 8503 | 1 | admin/class-codematrix-b2b-admin.php:8503 |
| `individual_product_pricing_data_save()` | public | 5290 | 4 | admin/class-codematrix-b2b-admin.php:137<br>admin/class-codematrix-b2b-admin.php:5290<br>admin/class-codematrix-b2b-admin.php:8510<br>admin/class-codematrix-b2b-admin.php:8513 |
| `b2bking_individual_product_pricing_data_save()` (deprecated wrapper) | public | 8512 | 1 | admin/class-codematrix-b2b-admin.php:8512 |
| `additional_panel_in_product_page()` | public | 5353 | 4 | admin/class-codematrix-b2b-admin.php:129<br>admin/class-codematrix-b2b-admin.php:5353<br>admin/class-codematrix-b2b-admin.php:8519<br>admin/class-codematrix-b2b-admin.php:8522 |
| `b2bking_additional_panel_in_product_page()` (deprecated wrapper) | public | 8521 | 1 | admin/class-codematrix-b2b-admin.php:8521 |
| `additional_panel_in_product_page_content()` | public | 5362 | 4 | admin/class-codematrix-b2b-admin.php:130<br>admin/class-codematrix-b2b-admin.php:5362<br>admin/class-codematrix-b2b-admin.php:8528<br>admin/class-codematrix-b2b-admin.php:8531 |
| `b2bking_additional_panel_in_product_page_content()` (deprecated wrapper) | public | 8530 | 1 | admin/class-codematrix-b2b-admin.php:8530 |
| `additional_panel_product_save()` | public | 5382 | 4 | admin/class-codematrix-b2b-admin.php:132<br>admin/class-codematrix-b2b-admin.php:5382<br>admin/class-codematrix-b2b-admin.php:8537<br>admin/class-codematrix-b2b-admin.php:8540 |
| `b2bking_additional_panel_product_save()` (deprecated wrapper) | public | 8539 | 1 | admin/class-codematrix-b2b-admin.php:8539 |
| `settings_page()` | public | 5588 | 4 | admin/class-codematrix-b2b-admin.php:160<br>admin/class-codematrix-b2b-admin.php:5588<br>admin/class-codematrix-b2b-admin.php:8636<br>admin/class-codematrix-b2b-admin.php:8639 |
| `b2bking_settings_page()` (deprecated wrapper) | public | 8638 | 1 | admin/class-codematrix-b2b-admin.php:8638 |
| `add_plugin_action_links()` | public | 5767 | 4 | admin/class-codematrix-b2b-admin.php:5741<br>admin/class-codematrix-b2b-admin.php:5767<br>admin/class-codematrix-b2b-admin.php:8834<br>admin/class-codematrix-b2b-admin.php:8837 |
| `b2bking_action_links()` (deprecated wrapper) | public | 8836 | 1 | admin/class-codematrix-b2b-admin.php:8836 |
| `register_settings()` | public | 5786 | 4 | admin/class-codematrix-b2b-admin.php:158<br>admin/class-codematrix-b2b-admin.php:5786<br>admin/class-codematrix-b2b-admin.php:8825<br>admin/class-codematrix-b2b-admin.php:8828 |
| `b2bking_settings_init()` (deprecated wrapper) | public | 8827 | 1 | admin/class-codematrix-b2b-admin.php:8827 |
| `settings_page_content()` | public | 5797 | 4 | admin/class-codematrix-b2b-admin.php:5594<br>admin/class-codematrix-b2b-admin.php:5797<br>admin/class-codematrix-b2b-admin.php:8645<br>admin/class-codematrix-b2b-admin.php:8648 |
| `b2bking_settings_page_content()` (deprecated wrapper) | public | 8647 | 1 | admin/class-codematrix-b2b-admin.php:8647 |
| `maybe_redirect_to_welcome_page()` | public | 5811 | 4 | admin/class-codematrix-b2b-admin.php:17<br>admin/class-codematrix-b2b-admin.php:5811<br>admin/class-codematrix-b2b-admin.php:8546<br>admin/class-codematrix-b2b-admin.php:8549 |
| `b2bking_maybe_redirect_to_welcome_page()` (deprecated wrapper) | public | 8548 | 1 | admin/class-codematrix-b2b-admin.php:8548 |
| `welcome_page_content()` | public | 5850 | 4 | admin/class-codematrix-b2b-admin.php:5685<br>admin/class-codematrix-b2b-admin.php:5850<br>admin/class-codematrix-b2b-admin.php:8708<br>admin/class-codematrix-b2b-admin.php:8711 |
| `b2bking_welcome_page_content()` (deprecated wrapper) | public | 8710 | 1 | admin/class-codematrix-b2b-admin.php:8710 |
| `b2bking_offers_page_content()` | public | 5854 | 1 | admin/class-codematrix-b2b-admin.php:5854 |
| `b2bking_fields_page_content()` | public | 5867 | 1 | admin/class-codematrix-b2b-admin.php:5867 |
| `b2bking_conversations_page_content()` | public | 5880 | 1 | admin/class-codematrix-b2b-admin.php:5880 |
| `b2bking_tools_page_content()` | public | 5893 | 2 | admin/class-codematrix-b2b-admin.php:5893<br>includes/class-codematrix-b2b.php:844 |
| `b2bking_display_modules_cards()` | public | 5906 | 2 | admin/class-codematrix-b2b-admin.php:5906<br>admin/class-codematrix-b2b-admin.php:6024 |
| `profeatures_page_content()` | public | 6006 | 5 | admin/class-codematrix-b2b-admin.php:5730<br>admin/class-codematrix-b2b-admin.php:6006<br>admin/class-codematrix-b2b-admin.php:8744<br>admin/class-codematrix-b2b-admin.php:8747<br>includes/class-codematrix-b2b.php:848 |
| `b2bking_profeatures_page_content()` (deprecated wrapper) | public | 8746 | 1 | admin/class-codematrix-b2b-admin.php:8746 |
| `reports_page_content()` | public | 6034 | 5 | admin/class-codematrix-b2b-admin.php:5651<br>admin/class-codematrix-b2b-admin.php:6034<br>admin/class-codematrix-b2b-admin.php:8681<br>admin/class-codematrix-b2b-admin.php:8684<br>includes/class-codematrix-b2b.php:846 |
| `b2bking_reports_page_content()` (deprecated wrapper) | public | 8683 | 1 | admin/class-codematrix-b2b-admin.php:8683 |
| `groups_page_content()` | public | 6378 | 5 | admin/class-codematrix-b2b-admin.php:5640<br>admin/class-codematrix-b2b-admin.php:6378<br>admin/class-codematrix-b2b-admin.php:8672<br>admin/class-codematrix-b2b-admin.php:8675<br>includes/class-codematrix-b2b.php:828 |
| `b2bking_groups_page_content()` (deprecated wrapper) | public | 8674 | 1 | admin/class-codematrix-b2b-admin.php:8674 |
| `b2c_users_page_content()` | public | 6441 | 5 | admin/class-codematrix-b2b-admin.php:5663<br>admin/class-codematrix-b2b-admin.php:6441<br>admin/class-codematrix-b2b-admin.php:8690<br>admin/class-codematrix-b2b-admin.php:8693<br>includes/class-codematrix-b2b.php:830 |
| `b2bking_b2c_users_page_content()` (deprecated wrapper) | public | 8692 | 1 | admin/class-codematrix-b2b-admin.php:8692 |
| `logged_out_users_page_content()` | public | 6595 | 5 | admin/class-codematrix-b2b-admin.php:5674<br>admin/class-codematrix-b2b-admin.php:6595<br>admin/class-codematrix-b2b-admin.php:8699<br>admin/class-codematrix-b2b-admin.php:8702<br>includes/class-codematrix-b2b.php:832 |
| `b2bking_logged_out_users_page_content()` (deprecated wrapper) | public | 8701 | 1 | admin/class-codematrix-b2b-admin.php:8701 |
| `show_plugin_post_type_header_bar()` | public | 6784 | 4 | admin/class-codematrix-b2b-admin.php:143<br>admin/class-codematrix-b2b-admin.php:6784<br>admin/class-codematrix-b2b-admin.php:8816<br>admin/class-codematrix-b2b-admin.php:8819 |
| `b2bking_show_header_bar_b2bking_posts()` (deprecated wrapper) | public | 8818 | 1 | admin/class-codematrix-b2b-admin.php:8818 |
| `orderform_page_content()` | public | 6817 | 5 | admin/class-codematrix-b2b-admin.php:5696<br>admin/class-codematrix-b2b-admin.php:6817<br>admin/class-codematrix-b2b-admin.php:8717<br>admin/class-codematrix-b2b-admin.php:8720<br>includes/class-codematrix-b2b.php:838 |
| `b2bking_orderform_page_content()` (deprecated wrapper) | public | 8719 | 1 | admin/class-codematrix-b2b-admin.php:8719 |
| `tieredpricing_page_content()` | public | 6838 | 5 | admin/class-codematrix-b2b-admin.php:5707<br>admin/class-codematrix-b2b-admin.php:6838<br>admin/class-codematrix-b2b-admin.php:8726<br>admin/class-codematrix-b2b-admin.php:8729<br>includes/class-codematrix-b2b.php:840 |
| `b2bking_tieredpricing_page_content()` (deprecated wrapper) | public | 8728 | 1 | admin/class-codematrix-b2b-admin.php:8728 |
| `businessregistration_page_content()` | public | 6858 | 5 | admin/class-codematrix-b2b-admin.php:5719<br>admin/class-codematrix-b2b-admin.php:6858<br>admin/class-codematrix-b2b-admin.php:8735<br>admin/class-codematrix-b2b-admin.php:8738<br>includes/class-codematrix-b2b.php:842 |
| `b2bking_businessregistration_page_content()` (deprecated wrapper) | public | 8737 | 1 | admin/class-codematrix-b2b-admin.php:8737 |
| `customers_page_content()` | public | 6878 | 5 | admin/class-codematrix-b2b-admin.php:5629<br>admin/class-codematrix-b2b-admin.php:6878<br>admin/class-codematrix-b2b-admin.php:8663<br>admin/class-codematrix-b2b-admin.php:8666<br>includes/class-codematrix-b2b.php:836 |
| `b2bking_customers_page_content()` (deprecated wrapper) | public | 8665 | 1 | admin/class-codematrix-b2b-admin.php:8665 |
| `b2bking_render_crm_panel()` | public | 7133 | 3 | admin/class-codematrix-b2b-admin.php:4369<br>admin/class-codematrix-b2b-admin.php:7133<br>includes/class-codematrix-b2b.php:1444 |
| `dashboard_page_content()` | public | 7425 | 5 | admin/class-codematrix-b2b-admin.php:5607<br>admin/class-codematrix-b2b-admin.php:7425<br>admin/class-codematrix-b2b-admin.php:8654<br>admin/class-codematrix-b2b-admin.php:8657<br>includes/class-codematrix-b2b.php:834 |
| `b2bking_dashboard_page_content()` (deprecated wrapper) | public | 8656 | 1 | admin/class-codematrix-b2b-admin.php:8656 |
| `b2bking_get_dashboard_data()` | public | 7698 | 3 | admin/class-codematrix-b2b-admin.php:7438<br>admin/class-codematrix-b2b-admin.php:7698<br>includes/class-codematrix-b2b.php:801 |
| `append_custom_fields_to_billing_address()` | public | 7703 | 4 | admin/class-codematrix-b2b-admin.php:126<br>admin/class-codematrix-b2b-admin.php:7703<br>admin/class-codematrix-b2b-admin.php:8807<br>admin/class-codematrix-b2b-admin.php:8810 |
| `b2bking_admin_order_meta_billing()` (deprecated wrapper) | public | 8809 | 1 | admin/class-codematrix-b2b-admin.php:8809 |
| `plugin_dependencies()` | public | 8176 | 4 | admin/class-codematrix-b2b-admin.php:20<br>admin/class-codematrix-b2b-admin.php:8176<br>admin/class-codematrix-b2b-admin.php:8555<br>admin/class-codematrix-b2b-admin.php:8558 |
| `b2bking_plugin_dependencies()` (deprecated wrapper) | public | 8557 | 1 | admin/class-codematrix-b2b-admin.php:8557 |
| `b2bking_onboarding_notification()` | public | 8189 | 1 | admin/class-codematrix-b2b-admin.php:8189 |
| `quotefields_howto()` | public | 8203 | 4 | admin/class-codematrix-b2b-admin.php:9<br>admin/class-codematrix-b2b-admin.php:8203<br>admin/class-codematrix-b2b-admin.php:8564<br>admin/class-codematrix-b2b-admin.php:8567 |
| `b2bking_quotefields_howto()` (deprecated wrapper) | public | 8566 | 1 | admin/class-codematrix-b2b-admin.php:8566 |
| `groups_howto()` | public | 8220 | 4 | admin/class-codematrix-b2b-admin.php:8<br>admin/class-codematrix-b2b-admin.php:8220<br>admin/class-codematrix-b2b-admin.php:8573<br>admin/class-codematrix-b2b-admin.php:8576 |
| `b2bking_groups_howto()` (deprecated wrapper) | public | 8575 | 1 | admin/class-codematrix-b2b-admin.php:8575 |
| `conversations_howto()` | public | 8236 | 4 | admin/class-codematrix-b2b-admin.php:10<br>admin/class-codematrix-b2b-admin.php:8236<br>admin/class-codematrix-b2b-admin.php:8582<br>admin/class-codematrix-b2b-admin.php:8585 |
| `b2bking_conversations_howto()` (deprecated wrapper) | public | 8584 | 1 | admin/class-codematrix-b2b-admin.php:8584 |
| `offers_howto()` | public | 8252 | 4 | admin/class-codematrix-b2b-admin.php:11<br>admin/class-codematrix-b2b-admin.php:8252<br>admin/class-codematrix-b2b-admin.php:8591<br>admin/class-codematrix-b2b-admin.php:8594 |
| `b2bking_offers_howto()` (deprecated wrapper) | public | 8593 | 1 | admin/class-codematrix-b2b-admin.php:8593 |
| `rules_howto()` | public | 8268 | 4 | admin/class-codematrix-b2b-admin.php:12<br>admin/class-codematrix-b2b-admin.php:8268<br>admin/class-codematrix-b2b-admin.php:8600<br>admin/class-codematrix-b2b-admin.php:8603 |
| `b2bking_rules_howto()` (deprecated wrapper) | public | 8602 | 1 | admin/class-codematrix-b2b-admin.php:8602 |
| `roles_howto()` | public | 8284 | 4 | admin/class-codematrix-b2b-admin.php:13<br>admin/class-codematrix-b2b-admin.php:8284<br>admin/class-codematrix-b2b-admin.php:8609<br>admin/class-codematrix-b2b-admin.php:8612 |
| `b2bking_roles_howto()` (deprecated wrapper) | public | 8611 | 1 | admin/class-codematrix-b2b-admin.php:8611 |
| `fields_howto()` | public | 8300 | 4 | admin/class-codematrix-b2b-admin.php:14<br>admin/class-codematrix-b2b-admin.php:8300<br>admin/class-codematrix-b2b-admin.php:8618<br>admin/class-codematrix-b2b-admin.php:8621 |
| `b2bking_fields_howto()` (deprecated wrapper) | public | 8620 | 1 | admin/class-codematrix-b2b-admin.php:8620 |
| `customers_howto()` | public | 8316 | 4 | admin/class-codematrix-b2b-admin.php:15<br>admin/class-codematrix-b2b-admin.php:8316<br>admin/class-codematrix-b2b-admin.php:8627<br>admin/class-codematrix-b2b-admin.php:8630 |
| `b2bking_customers_howto()` (deprecated wrapper) | public | 8629 | 1 | admin/class-codematrix-b2b-admin.php:8629 |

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

# PHP method cross-reference: legacy identifiers

**Дата:** 3 декабря 2026 года.  
**Ветка:** `main`.  
**Scope:** 12 собственных class files; 174 public legacy method names остаются доступными: 109 исходных legacy declarations и 65 deprecated compatibility wrappers. Шестьдесят пять новых CodeMatrix method names отражены отдельно. Глобальные функции `b2bking()` и `b2bking_limit_groups_number_text()` исключены.  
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
| `register_post_type_custom_role()` | public | 168 | 5 | admin/class-codematrix-b2b-admin.php:84<br>admin/class-codematrix-b2b-admin.php:168<br>admin/class-codematrix-b2b-admin.php:8384<br>admin/class-codematrix-b2b-admin.php:8387<br>includes/class-codematrix-b2b-activator.php:20 |
| `b2bking_register_post_type_custom_role()` (deprecated wrapper) | public | 8386 | 1 | admin/class-codematrix-b2b-admin.php:8386 |
| `custom_role_metaboxes()` | public | 221 | 4 | admin/class-codematrix-b2b-admin.php:86<br>admin/class-codematrix-b2b-admin.php:221<br>admin/class-codematrix-b2b-admin.php:8339<br>admin/class-codematrix-b2b-admin.php:8342 |
| `b2bking_custom_role_metaboxes()` (deprecated wrapper) | public | 8341 | 1 | admin/class-codematrix-b2b-admin.php:8341 |
| `custom_role_settings_metabox_content()` | public | 236 | 4 | admin/class-codematrix-b2b-admin.php:227<br>admin/class-codematrix-b2b-admin.php:236<br>admin/class-codematrix-b2b-admin.php:8348<br>admin/class-codematrix-b2b-admin.php:8351 |
| `b2bking_custom_role_settings_metabox_content()` (deprecated wrapper) | public | 8350 | 1 | admin/class-codematrix-b2b-admin.php:8350 |
| `save_custom_role_metaboxes()` | public | 337 | 4 | admin/class-codematrix-b2b-admin.php:88<br>admin/class-codematrix-b2b-admin.php:337<br>admin/class-codematrix-b2b-admin.php:8357<br>admin/class-codematrix-b2b-admin.php:8360 |
| `b2bking_save_custom_role_metaboxes()` (deprecated wrapper) | public | 8359 | 1 | admin/class-codematrix-b2b-admin.php:8359 |
| `add_columns_custom_role_menu()` | public | 381 | 4 | admin/class-codematrix-b2b-admin.php:90<br>admin/class-codematrix-b2b-admin.php:381<br>admin/class-codematrix-b2b-admin.php:8393<br>admin/class-codematrix-b2b-admin.php:8396 |
| `b2bking_add_columns_custom_role_menu()` (deprecated wrapper) | public | 8395 | 1 | admin/class-codematrix-b2b-admin.php:8395 |
| `columns_custom_role_data()` | public | 401 | 4 | admin/class-codematrix-b2b-admin.php:92<br>admin/class-codematrix-b2b-admin.php:401<br>admin/class-codematrix-b2b-admin.php:8402<br>admin/class-codematrix-b2b-admin.php:8405 |
| `b2bking_columns_custom_role_data()` (deprecated wrapper) | public | 8404 | 1 | admin/class-codematrix-b2b-admin.php:8404 |
| `b2bking_register_post_type_custom_field()` | public | 451 | 1 | admin/class-codematrix-b2b-admin.php:451 |
| `b2bking_custom_field_metaboxes()` | public | 504 | 1 | admin/class-codematrix-b2b-admin.php:504 |
| `b2bking_custom_field_settings_metabox_content()` | public | 526 | 2 | admin/class-codematrix-b2b-admin.php:510<br>admin/class-codematrix-b2b-admin.php:526 |
| `b2bking_custom_field_billing_connection_metabox_content()` | public | 706 | 2 | admin/class-codematrix-b2b-admin.php:518<br>admin/class-codematrix-b2b-admin.php:706 |
| `b2bking_save_custom_field_metaboxes()` | public | 876 | 1 | admin/class-codematrix-b2b-admin.php:876 |
| `b2bking_add_columns_custom_field_menu()` | public | 991 | 1 | admin/class-codematrix-b2b-admin.php:991 |
| `b2bking_columns_custom_field_data()` | public | 1012 | 1 | admin/class-codematrix-b2b-admin.php:1012 |
| `register_post_type_customer_groups()` | public | 1074 | 5 | admin/class-codematrix-b2b-admin.php:60<br>admin/class-codematrix-b2b-admin.php:1074<br>admin/class-codematrix-b2b-admin.php:8753<br>admin/class-codematrix-b2b-admin.php:8756<br>includes/class-codematrix-b2b-activator.php:18 |
| `b2bking_register_post_type_customer_groups()` (deprecated wrapper) | public | 8755 | 1 | admin/class-codematrix-b2b-admin.php:8755 |
| `groups_metaboxes()` | public | 1127 | 4 | admin/class-codematrix-b2b-admin.php:62<br>admin/class-codematrix-b2b-admin.php:1127<br>admin/class-codematrix-b2b-admin.php:1160<br>admin/class-codematrix-b2b-admin.php:1162 |
| `b2bking_groups_metaboxes()` (deprecated wrapper) | public | 1161 | 1 | admin/class-codematrix-b2b-admin.php:1161 |
| `group_payment_shipping_metabox_content()` | public | 1166 | 4 | admin/class-codematrix-b2b-admin.php:1133<br>admin/class-codematrix-b2b-admin.php:1166<br>admin/class-codematrix-b2b-admin.php:1305<br>admin/class-codematrix-b2b-admin.php:1307 |
| `b2bking_group_payment_shipping_metabox_content()` (deprecated wrapper) | public | 1306 | 1 | admin/class-codematrix-b2b-admin.php:1306 |
| `group_users_metabox_content()` | public | 1311 | 4 | admin/class-codematrix-b2b-admin.php:1143<br>admin/class-codematrix-b2b-admin.php:1311<br>admin/class-codematrix-b2b-admin.php:1348<br>admin/class-codematrix-b2b-admin.php:1350 |
| `b2bking_group_users_metabox_content()` (deprecated wrapper) | public | 1349 | 1 | admin/class-codematrix-b2b-admin.php:1349 |
| `group_rules_metabox_content()` | public | 1354 | 4 | admin/class-codematrix-b2b-admin.php:1151<br>admin/class-codematrix-b2b-admin.php:1354<br>admin/class-codematrix-b2b-admin.php:1536<br>admin/class-codematrix-b2b-admin.php:1538 |
| `b2bking_group_rules_metabox_content()` (deprecated wrapper) | public | 1537 | 1 | admin/class-codematrix-b2b-admin.php:1537 |
| `save_groups_metaboxes()` | public | 1542 | 4 | admin/class-codematrix-b2b-admin.php:64<br>admin/class-codematrix-b2b-admin.php:1542<br>admin/class-codematrix-b2b-admin.php:1673<br>admin/class-codematrix-b2b-admin.php:1675 |
| `b2bking_save_groups_metaboxes()` (deprecated wrapper) | public | 1674 | 1 | admin/class-codematrix-b2b-admin.php:1674 |
| `register_post_type_dynamic_rules()` | public | 1679 | 5 | admin/class-codematrix-b2b-admin.php:72<br>admin/class-codematrix-b2b-admin.php:1679<br>admin/class-codematrix-b2b-admin.php:8762<br>admin/class-codematrix-b2b-admin.php:8765<br>includes/class-codematrix-b2b-activator.php:19 |
| `b2bking_register_post_type_dynamic_rules()` (deprecated wrapper) | public | 8764 | 1 | admin/class-codematrix-b2b-admin.php:8764 |
| `rules_metaboxes()` | public | 1732 | 4 | admin/class-codematrix-b2b-admin.php:74<br>admin/class-codematrix-b2b-admin.php:1732<br>admin/class-codematrix-b2b-admin.php:8366<br>admin/class-codematrix-b2b-admin.php:8369 |
| `b2bking_rules_metaboxes()` (deprecated wrapper) | public | 8368 | 1 | admin/class-codematrix-b2b-admin.php:8368 |
| `rule_details_metabox_content()` | public | 1756 | 4 | admin/class-codematrix-b2b-admin.php:1738<br>admin/class-codematrix-b2b-admin.php:1749<br>admin/class-codematrix-b2b-admin.php:1752<br>admin/class-codematrix-b2b-admin.php:1756 |
| `b2bking_rule_details_metabox_content()` (deprecated wrapper) | public | 1751 | 1 | admin/class-codematrix-b2b-admin.php:1751 |
| `b2bking_calculate_rule_numbers_database()` | public | 2361 | 6 | admin/class-codematrix-b2b-admin.php:54<br>admin/class-codematrix-b2b-admin.php:2361<br>admin/class-codematrix-b2b-admin.php:3122<br>includes/class-codematrix-b2b-global-helper.php:2581<br>includes/class-codematrix-b2b.php:304<br>includes/class-codematrix-b2b.php:1993 |
| `save_rules_metaboxes()` | public | 2944 | 4 | admin/class-codematrix-b2b-admin.php:76<br>admin/class-codematrix-b2b-admin.php:2944<br>admin/class-codematrix-b2b-admin.php:8375<br>admin/class-codematrix-b2b-admin.php:8378 |
| `b2bking_save_rules_metaboxes()` (deprecated wrapper) | public | 8377 | 1 | admin/class-codematrix-b2b-admin.php:8377 |
| `b2bking_register_post_type_offer()` | public | 3127 | 1 | admin/class-codematrix-b2b-admin.php:3127 |
| `b2bking_offers_metaboxes()` | public | 3179 | 1 | admin/class-codematrix-b2b-admin.php:3179 |
| `offer_details_metabox_content()` | public | 3210 | 4 | admin/class-codematrix-b2b-admin.php:3193<br>admin/class-codematrix-b2b-admin.php:3210<br>admin/class-codematrix-b2b-admin.php:3315<br>admin/class-codematrix-b2b-admin.php:3318 |
| `b2bking_offer_details_metabox_content()` (deprecated wrapper) | public | 3317 | 1 | admin/class-codematrix-b2b-admin.php:3317 |
| `offer_customtext_metabox_content()` | public | 3321 | 4 | admin/class-codematrix-b2b-admin.php:3201<br>admin/class-codematrix-b2b-admin.php:3321<br>admin/class-codematrix-b2b-admin.php:3344<br>admin/class-codematrix-b2b-admin.php:3347 |
| `b2bking_offer_customtext_metabox_content()` (deprecated wrapper) | public | 3346 | 1 | admin/class-codematrix-b2b-admin.php:3346 |
| `b2bking_save_offers_metaboxes()` | public | 3351 | 1 | admin/class-codematrix-b2b-admin.php:3351 |
| `offer_access_metabox_content()` | public | 3408 | 4 | admin/class-codematrix-b2b-admin.php:3185<br>admin/class-codematrix-b2b-admin.php:3408<br>admin/class-codematrix-b2b-admin.php:3482<br>admin/class-codematrix-b2b-admin.php:3485 |
| `b2bking_offer_access_metabox_content()` (deprecated wrapper) | public | 3484 | 1 | admin/class-codematrix-b2b-admin.php:3484 |
| `b2bking_register_post_type_conversation()` | public | 3489 | 1 | admin/class-codematrix-b2b-admin.php:3489 |
| `b2bking_conversations_metaboxes()` | public | 3541 | 1 | admin/class-codematrix-b2b-admin.php:3541 |
| `b2bking_conversation_details_metabox_content()` | public | 3564 | 2 | admin/class-codematrix-b2b-admin.php:3547<br>admin/class-codematrix-b2b-admin.php:3564 |
| `b2bking_conversation_messaging_metabox_content()` | public | 3609 | 2 | admin/class-codematrix-b2b-admin.php:3555<br>admin/class-codematrix-b2b-admin.php:3609 |
| `b2bking_save_conversations_metaboxes()` | public | 3670 | 1 | admin/class-codematrix-b2b-admin.php:3670 |
| `b2bking_add_columns_offer_menu()` | public | 3727 | 1 | admin/class-codematrix-b2b-admin.php:3727 |
| `b2bking_columns_offer_data()` | public | 3745 | 1 | admin/class-codematrix-b2b-admin.php:3745 |
| `b2bking_hide_offer_post()` | public | 3773 | 1 | admin/class-codematrix-b2b-admin.php:3773 |
| `add_columns_group_menu()` | public | 3780 | 4 | admin/class-codematrix-b2b-admin.php:66<br>admin/class-codematrix-b2b-admin.php:3780<br>admin/class-codematrix-b2b-admin.php:8771<br>admin/class-codematrix-b2b-admin.php:8774 |
| `b2bking_add_columns_group_menu()` (deprecated wrapper) | public | 8773 | 1 | admin/class-codematrix-b2b-admin.php:8773 |
| `columns_group_data()` | public | 3797 | 4 | admin/class-codematrix-b2b-admin.php:68<br>admin/class-codematrix-b2b-admin.php:3797<br>admin/class-codematrix-b2b-admin.php:8780<br>admin/class-codematrix-b2b-admin.php:8783 |
| `b2bking_columns_group_data()` (deprecated wrapper) | public | 8782 | 1 | admin/class-codematrix-b2b-admin.php:8782 |
| `add_columns_rule_menu()` | public | 3815 | 4 | admin/class-codematrix-b2b-admin.php:78<br>admin/class-codematrix-b2b-admin.php:3815<br>admin/class-codematrix-b2b-admin.php:8789<br>admin/class-codematrix-b2b-admin.php:8792 |
| `b2bking_add_columns_rule_menu()` (deprecated wrapper) | public | 8791 | 1 | admin/class-codematrix-b2b-admin.php:8791 |
| `columns_rule_data()` | public | 3838 | 4 | admin/class-codematrix-b2b-admin.php:80<br>admin/class-codematrix-b2b-admin.php:3838<br>admin/class-codematrix-b2b-admin.php:8798<br>admin/class-codematrix-b2b-admin.php:8801 |
| `b2bking_columns_rule_data()` (deprecated wrapper) | public | 8800 | 1 | admin/class-codematrix-b2b-admin.php:8800 |
| `b2bking_add_columns_conversation_menu()` | public | 4046 | 1 | admin/class-codematrix-b2b-admin.php:4046 |
| `show_user_meta_profile()` | public | 4068 | 6 | admin/class-codematrix-b2b-admin.php:97<br>admin/class-codematrix-b2b-admin.php:98<br>admin/class-codematrix-b2b-admin.php:99<br>admin/class-codematrix-b2b-admin.php:4068<br>admin/class-codematrix-b2b-admin.php:8411<br>admin/class-codematrix-b2b-admin.php:8414 |
| `b2bking_show_user_meta_profile()` (deprecated wrapper) | public | 8413 | 1 | admin/class-codematrix-b2b-admin.php:8413 |
| `save_user_meta_customer_group()` | public | 4603 | 6 | admin/class-codematrix-b2b-admin.php:101<br>admin/class-codematrix-b2b-admin.php:102<br>admin/class-codematrix-b2b-admin.php:103<br>admin/class-codematrix-b2b-admin.php:4603<br>admin/class-codematrix-b2b-admin.php:8420<br>admin/class-codematrix-b2b-admin.php:8423 |
| `b2bking_save_user_meta_customer_group()` (deprecated wrapper) | public | 8422 | 1 | admin/class-codematrix-b2b-admin.php:8422 |
| `add_columns_user_table()` | public | 4704 | 4 | admin/class-codematrix-b2b-admin.php:105<br>admin/class-codematrix-b2b-admin.php:4704<br>admin/class-codematrix-b2b-admin.php:8429<br>admin/class-codematrix-b2b-admin.php:8432 |
| `b2bking_add_columns_user_table()` (deprecated wrapper) | public | 8431 | 1 | admin/class-codematrix-b2b-admin.php:8431 |
| `retrieve_group_column_contents_users_table()` | public | 4709 | 4 | admin/class-codematrix-b2b-admin.php:107<br>admin/class-codematrix-b2b-admin.php:4709<br>admin/class-codematrix-b2b-admin.php:8438<br>admin/class-codematrix-b2b-admin.php:8441 |
| `b2bking_retrieve_group_column_contents_users_table()` (deprecated wrapper) | public | 8440 | 1 | admin/class-codematrix-b2b-admin.php:8440 |
| `enable_visibility_settings_add_category()` | public | 4759 | 4 | admin/class-codematrix-b2b-admin.php:111<br>admin/class-codematrix-b2b-admin.php:4759<br>admin/class-codematrix-b2b-admin.php:8447<br>admin/class-codematrix-b2b-admin.php:8450 |
| `b2bking_enable_visibility_settings_add_category()` (deprecated wrapper) | public | 8449 | 1 | admin/class-codematrix-b2b-admin.php:8449 |
| `enable_visibility_settings_edit_category()` | public | 4833 | 4 | admin/class-codematrix-b2b-admin.php:113<br>admin/class-codematrix-b2b-admin.php:4833<br>admin/class-codematrix-b2b-admin.php:8456<br>admin/class-codematrix-b2b-admin.php:8459 |
| `b2bking_enable_visibility_settings_edit_category()` (deprecated wrapper) | public | 8458 | 1 | admin/class-codematrix-b2b-admin.php:8458 |
| `save_category_visibility_meta_settings()` | public | 4931 | 5 | admin/class-codematrix-b2b-admin.php:115<br>admin/class-codematrix-b2b-admin.php:116<br>admin/class-codematrix-b2b-admin.php:4931<br>admin/class-codematrix-b2b-admin.php:8465<br>admin/class-codematrix-b2b-admin.php:8468 |
| `b2bking_save_category_visibility_meta_settings()` (deprecated wrapper) | public | 8467 | 1 | admin/class-codematrix-b2b-admin.php:8467 |
| `product_visibility_metabox()` | public | 4986 | 4 | admin/class-codematrix-b2b-admin.php:120<br>admin/class-codematrix-b2b-admin.php:4986<br>admin/class-codematrix-b2b-admin.php:8474<br>admin/class-codematrix-b2b-admin.php:8477 |
| `b2bking_product_visibility_metabox()` (deprecated wrapper) | public | 8476 | 2 | admin/class-codematrix-b2b-admin.php:4990<br>admin/class-codematrix-b2b-admin.php:8476 |
| `product_dynamic_rules_metabox_content()` | public | 5010 | 4 | admin/class-codematrix-b2b-admin.php:5001<br>admin/class-codematrix-b2b-admin.php:5010<br>admin/class-codematrix-b2b-admin.php:8483<br>admin/class-codematrix-b2b-admin.php:8486 |
| `b2bking_product_dynamic_rules_metabox_content()` (deprecated wrapper) | public | 8485 | 1 | admin/class-codematrix-b2b-admin.php:8485 |
| `product_visibility_metabox_content()` | public | 5209 | 4 | admin/class-codematrix-b2b-admin.php:4992<br>admin/class-codematrix-b2b-admin.php:5209<br>admin/class-codematrix-b2b-admin.php:8492<br>admin/class-codematrix-b2b-admin.php:8495 |
| `b2bking_product_visibility_metabox_content()` (deprecated wrapper) | public | 8494 | 1 | admin/class-codematrix-b2b-admin.php:8494 |
| `product_visibility_meta_update()` | public | 5224 | 4 | admin/class-codematrix-b2b-admin.php:122<br>admin/class-codematrix-b2b-admin.php:5224<br>admin/class-codematrix-b2b-admin.php:8501<br>admin/class-codematrix-b2b-admin.php:8504 |
| `b2bking_product_visibility_meta_update()` (deprecated wrapper) | public | 8503 | 1 | admin/class-codematrix-b2b-admin.php:8503 |
| `individual_product_pricing_data_save()` | public | 5290 | 4 | admin/class-codematrix-b2b-admin.php:137<br>admin/class-codematrix-b2b-admin.php:5290<br>admin/class-codematrix-b2b-admin.php:8510<br>admin/class-codematrix-b2b-admin.php:8513 |
| `b2bking_individual_product_pricing_data_save()` (deprecated wrapper) | public | 8512 | 1 | admin/class-codematrix-b2b-admin.php:8512 |
| `additional_panel_in_product_page()` | public | 5353 | 4 | admin/class-codematrix-b2b-admin.php:129<br>admin/class-codematrix-b2b-admin.php:5353<br>admin/class-codematrix-b2b-admin.php:8519<br>admin/class-codematrix-b2b-admin.php:8522 |
| `b2bking_additional_panel_in_product_page()` (deprecated wrapper) | public | 8521 | 1 | admin/class-codematrix-b2b-admin.php:8521 |
| `additional_panel_in_product_page_content()` | public | 5362 | 4 | admin/class-codematrix-b2b-admin.php:130<br>admin/class-codematrix-b2b-admin.php:5362<br>admin/class-codematrix-b2b-admin.php:8528<br>admin/class-codematrix-b2b-admin.php:8531 |
| `b2bking_additional_panel_in_product_page_content()` (deprecated wrapper) | public | 8530 | 1 | admin/class-codematrix-b2b-admin.php:8530 |
| `additional_panel_product_save()` | public | 5382 | 4 | admin/class-codematrix-b2b-admin.php:132<br>admin/class-codematrix-b2b-admin.php:5382<br>admin/class-codematrix-b2b-admin.php:8537<br>admin/class-codematrix-b2b-admin.php:8540 |
| `b2bking_additional_panel_product_save()` (deprecated wrapper) | public | 8539 | 1 | admin/class-codematrix-b2b-admin.php:8539 |
| `settings_page()` | public | 5588 | 4 | admin/class-codematrix-b2b-admin.php:160<br>admin/class-codematrix-b2b-admin.php:5588<br>admin/class-codematrix-b2b-admin.php:8636<br>admin/class-codematrix-b2b-admin.php:8639 |
| `b2bking_settings_page()` (deprecated wrapper) | public | 8638 | 1 | admin/class-codematrix-b2b-admin.php:8638 |
| `add_plugin_action_links()` | public | 5767 | 4 | admin/class-codematrix-b2b-admin.php:5741<br>admin/class-codematrix-b2b-admin.php:5767<br>admin/class-codematrix-b2b-admin.php:8834<br>admin/class-codematrix-b2b-admin.php:8837 |
| `b2bking_action_links()` (deprecated wrapper) | public | 8836 | 1 | admin/class-codematrix-b2b-admin.php:8836 |
| `register_settings()` | public | 5786 | 4 | admin/class-codematrix-b2b-admin.php:158<br>admin/class-codematrix-b2b-admin.php:5786<br>admin/class-codematrix-b2b-admin.php:8825<br>admin/class-codematrix-b2b-admin.php:8828 |
| `b2bking_settings_init()` (deprecated wrapper) | public | 8827 | 1 | admin/class-codematrix-b2b-admin.php:8827 |
| `settings_page_content()` | public | 5797 | 4 | admin/class-codematrix-b2b-admin.php:5594<br>admin/class-codematrix-b2b-admin.php:5797<br>admin/class-codematrix-b2b-admin.php:8645<br>admin/class-codematrix-b2b-admin.php:8648 |
| `b2bking_settings_page_content()` (deprecated wrapper) | public | 8647 | 1 | admin/class-codematrix-b2b-admin.php:8647 |
| `maybe_redirect_to_welcome_page()` | public | 5811 | 4 | admin/class-codematrix-b2b-admin.php:17<br>admin/class-codematrix-b2b-admin.php:5811<br>admin/class-codematrix-b2b-admin.php:8546<br>admin/class-codematrix-b2b-admin.php:8549 |
| `b2bking_maybe_redirect_to_welcome_page()` (deprecated wrapper) | public | 8548 | 1 | admin/class-codematrix-b2b-admin.php:8548 |
| `welcome_page_content()` | public | 5850 | 4 | admin/class-codematrix-b2b-admin.php:5685<br>admin/class-codematrix-b2b-admin.php:5850<br>admin/class-codematrix-b2b-admin.php:8708<br>admin/class-codematrix-b2b-admin.php:8711 |
| `b2bking_welcome_page_content()` (deprecated wrapper) | public | 8710 | 1 | admin/class-codematrix-b2b-admin.php:8710 |
| `b2bking_offers_page_content()` | public | 5854 | 1 | admin/class-codematrix-b2b-admin.php:5854 |
| `b2bking_fields_page_content()` | public | 5867 | 1 | admin/class-codematrix-b2b-admin.php:5867 |
| `b2bking_conversations_page_content()` | public | 5880 | 1 | admin/class-codematrix-b2b-admin.php:5880 |
| `b2bking_tools_page_content()` | public | 5893 | 2 | admin/class-codematrix-b2b-admin.php:5893<br>includes/class-codematrix-b2b.php:844 |
| `b2bking_display_modules_cards()` | public | 5906 | 2 | admin/class-codematrix-b2b-admin.php:5906<br>admin/class-codematrix-b2b-admin.php:6024 |
| `profeatures_page_content()` | public | 6006 | 5 | admin/class-codematrix-b2b-admin.php:5730<br>admin/class-codematrix-b2b-admin.php:6006<br>admin/class-codematrix-b2b-admin.php:8744<br>admin/class-codematrix-b2b-admin.php:8747<br>includes/class-codematrix-b2b.php:848 |
| `b2bking_profeatures_page_content()` (deprecated wrapper) | public | 8746 | 1 | admin/class-codematrix-b2b-admin.php:8746 |
| `reports_page_content()` | public | 6034 | 5 | admin/class-codematrix-b2b-admin.php:5651<br>admin/class-codematrix-b2b-admin.php:6034<br>admin/class-codematrix-b2b-admin.php:8681<br>admin/class-codematrix-b2b-admin.php:8684<br>includes/class-codematrix-b2b.php:846 |
| `b2bking_reports_page_content()` (deprecated wrapper) | public | 8683 | 1 | admin/class-codematrix-b2b-admin.php:8683 |
| `groups_page_content()` | public | 6378 | 5 | admin/class-codematrix-b2b-admin.php:5640<br>admin/class-codematrix-b2b-admin.php:6378<br>admin/class-codematrix-b2b-admin.php:8672<br>admin/class-codematrix-b2b-admin.php:8675<br>includes/class-codematrix-b2b.php:828 |
| `b2bking_groups_page_content()` (deprecated wrapper) | public | 8674 | 1 | admin/class-codematrix-b2b-admin.php:8674 |
| `b2c_users_page_content()` | public | 6441 | 5 | admin/class-codematrix-b2b-admin.php:5663<br>admin/class-codematrix-b2b-admin.php:6441<br>admin/class-codematrix-b2b-admin.php:8690<br>admin/class-codematrix-b2b-admin.php:8693<br>includes/class-codematrix-b2b.php:830 |
| `b2bking_b2c_users_page_content()` (deprecated wrapper) | public | 8692 | 1 | admin/class-codematrix-b2b-admin.php:8692 |
| `logged_out_users_page_content()` | public | 6595 | 5 | admin/class-codematrix-b2b-admin.php:5674<br>admin/class-codematrix-b2b-admin.php:6595<br>admin/class-codematrix-b2b-admin.php:8699<br>admin/class-codematrix-b2b-admin.php:8702<br>includes/class-codematrix-b2b.php:832 |
| `b2bking_logged_out_users_page_content()` (deprecated wrapper) | public | 8701 | 1 | admin/class-codematrix-b2b-admin.php:8701 |
| `show_plugin_post_type_header_bar()` | public | 6784 | 4 | admin/class-codematrix-b2b-admin.php:143<br>admin/class-codematrix-b2b-admin.php:6784<br>admin/class-codematrix-b2b-admin.php:8816<br>admin/class-codematrix-b2b-admin.php:8819 |
| `b2bking_show_header_bar_b2bking_posts()` (deprecated wrapper) | public | 8818 | 1 | admin/class-codematrix-b2b-admin.php:8818 |
| `orderform_page_content()` | public | 6817 | 5 | admin/class-codematrix-b2b-admin.php:5696<br>admin/class-codematrix-b2b-admin.php:6817<br>admin/class-codematrix-b2b-admin.php:8717<br>admin/class-codematrix-b2b-admin.php:8720<br>includes/class-codematrix-b2b.php:838 |
| `b2bking_orderform_page_content()` (deprecated wrapper) | public | 8719 | 1 | admin/class-codematrix-b2b-admin.php:8719 |
| `tieredpricing_page_content()` | public | 6838 | 5 | admin/class-codematrix-b2b-admin.php:5707<br>admin/class-codematrix-b2b-admin.php:6838<br>admin/class-codematrix-b2b-admin.php:8726<br>admin/class-codematrix-b2b-admin.php:8729<br>includes/class-codematrix-b2b.php:840 |
| `b2bking_tieredpricing_page_content()` (deprecated wrapper) | public | 8728 | 1 | admin/class-codematrix-b2b-admin.php:8728 |
| `businessregistration_page_content()` | public | 6858 | 5 | admin/class-codematrix-b2b-admin.php:5719<br>admin/class-codematrix-b2b-admin.php:6858<br>admin/class-codematrix-b2b-admin.php:8735<br>admin/class-codematrix-b2b-admin.php:8738<br>includes/class-codematrix-b2b.php:842 |
| `b2bking_businessregistration_page_content()` (deprecated wrapper) | public | 8737 | 1 | admin/class-codematrix-b2b-admin.php:8737 |
| `customers_page_content()` | public | 6878 | 5 | admin/class-codematrix-b2b-admin.php:5629<br>admin/class-codematrix-b2b-admin.php:6878<br>admin/class-codematrix-b2b-admin.php:8663<br>admin/class-codematrix-b2b-admin.php:8666<br>includes/class-codematrix-b2b.php:836 |
| `b2bking_customers_page_content()` (deprecated wrapper) | public | 8665 | 1 | admin/class-codematrix-b2b-admin.php:8665 |
| `b2bking_render_crm_panel()` | public | 7133 | 3 | admin/class-codematrix-b2b-admin.php:4369<br>admin/class-codematrix-b2b-admin.php:7133<br>includes/class-codematrix-b2b.php:1444 |
| `dashboard_page_content()` | public | 7425 | 5 | admin/class-codematrix-b2b-admin.php:5607<br>admin/class-codematrix-b2b-admin.php:7425<br>admin/class-codematrix-b2b-admin.php:8654<br>admin/class-codematrix-b2b-admin.php:8657<br>includes/class-codematrix-b2b.php:834 |
| `b2bking_dashboard_page_content()` (deprecated wrapper) | public | 8656 | 1 | admin/class-codematrix-b2b-admin.php:8656 |
| `b2bking_get_dashboard_data()` | public | 7698 | 3 | admin/class-codematrix-b2b-admin.php:7438<br>admin/class-codematrix-b2b-admin.php:7698<br>includes/class-codematrix-b2b.php:801 |
| `append_custom_fields_to_billing_address()` | public | 7703 | 4 | admin/class-codematrix-b2b-admin.php:126<br>admin/class-codematrix-b2b-admin.php:7703<br>admin/class-codematrix-b2b-admin.php:8807<br>admin/class-codematrix-b2b-admin.php:8810 |
| `b2bking_admin_order_meta_billing()` (deprecated wrapper) | public | 8809 | 1 | admin/class-codematrix-b2b-admin.php:8809 |
| `plugin_dependencies()` | public | 8176 | 4 | admin/class-codematrix-b2b-admin.php:20<br>admin/class-codematrix-b2b-admin.php:8176<br>admin/class-codematrix-b2b-admin.php:8555<br>admin/class-codematrix-b2b-admin.php:8558 |
| `b2bking_plugin_dependencies()` (deprecated wrapper) | public | 8557 | 1 | admin/class-codematrix-b2b-admin.php:8557 |
| `b2bking_onboarding_notification()` | public | 8189 | 1 | admin/class-codematrix-b2b-admin.php:8189 |
| `quotefields_howto()` | public | 8203 | 4 | admin/class-codematrix-b2b-admin.php:9<br>admin/class-codematrix-b2b-admin.php:8203<br>admin/class-codematrix-b2b-admin.php:8564<br>admin/class-codematrix-b2b-admin.php:8567 |
| `b2bking_quotefields_howto()` (deprecated wrapper) | public | 8566 | 1 | admin/class-codematrix-b2b-admin.php:8566 |
| `groups_howto()` | public | 8220 | 4 | admin/class-codematrix-b2b-admin.php:8<br>admin/class-codematrix-b2b-admin.php:8220<br>admin/class-codematrix-b2b-admin.php:8573<br>admin/class-codematrix-b2b-admin.php:8576 |
| `b2bking_groups_howto()` (deprecated wrapper) | public | 8575 | 1 | admin/class-codematrix-b2b-admin.php:8575 |
| `conversations_howto()` | public | 8236 | 4 | admin/class-codematrix-b2b-admin.php:10<br>admin/class-codematrix-b2b-admin.php:8236<br>admin/class-codematrix-b2b-admin.php:8582<br>admin/class-codematrix-b2b-admin.php:8585 |
| `b2bking_conversations_howto()` (deprecated wrapper) | public | 8584 | 1 | admin/class-codematrix-b2b-admin.php:8584 |
| `offers_howto()` | public | 8252 | 4 | admin/class-codematrix-b2b-admin.php:11<br>admin/class-codematrix-b2b-admin.php:8252<br>admin/class-codematrix-b2b-admin.php:8591<br>admin/class-codematrix-b2b-admin.php:8594 |
| `b2bking_offers_howto()` (deprecated wrapper) | public | 8593 | 1 | admin/class-codematrix-b2b-admin.php:8593 |
| `rules_howto()` | public | 8268 | 4 | admin/class-codematrix-b2b-admin.php:12<br>admin/class-codematrix-b2b-admin.php:8268<br>admin/class-codematrix-b2b-admin.php:8600<br>admin/class-codematrix-b2b-admin.php:8603 |
| `b2bking_rules_howto()` (deprecated wrapper) | public | 8602 | 1 | admin/class-codematrix-b2b-admin.php:8602 |
| `roles_howto()` | public | 8284 | 4 | admin/class-codematrix-b2b-admin.php:13<br>admin/class-codematrix-b2b-admin.php:8284<br>admin/class-codematrix-b2b-admin.php:8609<br>admin/class-codematrix-b2b-admin.php:8612 |
| `b2bking_roles_howto()` (deprecated wrapper) | public | 8611 | 1 | admin/class-codematrix-b2b-admin.php:8611 |
| `fields_howto()` | public | 8300 | 4 | admin/class-codematrix-b2b-admin.php:14<br>admin/class-codematrix-b2b-admin.php:8300<br>admin/class-codematrix-b2b-admin.php:8618<br>admin/class-codematrix-b2b-admin.php:8621 |
| `b2bking_fields_howto()` (deprecated wrapper) | public | 8620 | 1 | admin/class-codematrix-b2b-admin.php:8620 |
| `customers_howto()` | public | 8316 | 4 | admin/class-codematrix-b2b-admin.php:15<br>admin/class-codematrix-b2b-admin.php:8316<br>admin/class-codematrix-b2b-admin.php:8627<br>admin/class-codematrix-b2b-admin.php:8630 |
| `b2bking_customers_howto()` (deprecated wrapper) | public | 8629 | 1 | admin/class-codematrix-b2b-admin.php:8629 |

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

# PHP method cross-reference: legacy identifiers

**Дата:** 3 декабря 2026 года.  
**Ветка:** `main`.  
**Scope:** 12 собственных class files; 174 public legacy method names остаются доступными: 85 исходных legacy declarations и 89 deprecated compatibility wrappers. Восемьдесят девять новых CodeMatrix method declarations отражены отдельно. Глобальные функции `b2bking()` и `b2bking_limit_groups_number_text()` исключены.  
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
| `register_post_type_custom_role()` | public | 168 | 5 | admin/class-codematrix-b2b-admin.php:84<br>admin/class-codematrix-b2b-admin.php:168<br>admin/class-codematrix-b2b-admin.php:8384<br>admin/class-codematrix-b2b-admin.php:8387<br>includes/class-codematrix-b2b-activator.php:20 |
| `b2bking_register_post_type_custom_role()` (deprecated wrapper) | public | 8386 | 1 | admin/class-codematrix-b2b-admin.php:8386 |
| `custom_role_metaboxes()` | public | 221 | 4 | admin/class-codematrix-b2b-admin.php:86<br>admin/class-codematrix-b2b-admin.php:221<br>admin/class-codematrix-b2b-admin.php:8339<br>admin/class-codematrix-b2b-admin.php:8342 |
| `b2bking_custom_role_metaboxes()` (deprecated wrapper) | public | 8341 | 1 | admin/class-codematrix-b2b-admin.php:8341 |
| `custom_role_settings_metabox_content()` | public | 236 | 4 | admin/class-codematrix-b2b-admin.php:227<br>admin/class-codematrix-b2b-admin.php:236<br>admin/class-codematrix-b2b-admin.php:8348<br>admin/class-codematrix-b2b-admin.php:8351 |
| `b2bking_custom_role_settings_metabox_content()` (deprecated wrapper) | public | 8350 | 1 | admin/class-codematrix-b2b-admin.php:8350 |
| `save_custom_role_metaboxes()` | public | 337 | 4 | admin/class-codematrix-b2b-admin.php:88<br>admin/class-codematrix-b2b-admin.php:337<br>admin/class-codematrix-b2b-admin.php:8357<br>admin/class-codematrix-b2b-admin.php:8360 |
| `b2bking_save_custom_role_metaboxes()` (deprecated wrapper) | public | 8359 | 1 | admin/class-codematrix-b2b-admin.php:8359 |
| `add_columns_custom_role_menu()` | public | 381 | 4 | admin/class-codematrix-b2b-admin.php:90<br>admin/class-codematrix-b2b-admin.php:381<br>admin/class-codematrix-b2b-admin.php:8393<br>admin/class-codematrix-b2b-admin.php:8396 |
| `b2bking_add_columns_custom_role_menu()` (deprecated wrapper) | public | 8395 | 1 | admin/class-codematrix-b2b-admin.php:8395 |
| `columns_custom_role_data()` | public | 401 | 4 | admin/class-codematrix-b2b-admin.php:92<br>admin/class-codematrix-b2b-admin.php:401<br>admin/class-codematrix-b2b-admin.php:8402<br>admin/class-codematrix-b2b-admin.php:8405 |
| `b2bking_columns_custom_role_data()` (deprecated wrapper) | public | 8404 | 1 | admin/class-codematrix-b2b-admin.php:8404 |
| `b2bking_register_post_type_custom_field()` | public | 451 | 1 | admin/class-codematrix-b2b-admin.php:451 |
| `b2bking_custom_field_metaboxes()` | public | 504 | 1 | admin/class-codematrix-b2b-admin.php:504 |
| `b2bking_custom_field_settings_metabox_content()` | public | 526 | 2 | admin/class-codematrix-b2b-admin.php:510<br>admin/class-codematrix-b2b-admin.php:526 |
| `b2bking_custom_field_billing_connection_metabox_content()` | public | 706 | 2 | admin/class-codematrix-b2b-admin.php:518<br>admin/class-codematrix-b2b-admin.php:706 |
| `b2bking_save_custom_field_metaboxes()` | public | 876 | 1 | admin/class-codematrix-b2b-admin.php:876 |
| `b2bking_add_columns_custom_field_menu()` | public | 991 | 1 | admin/class-codematrix-b2b-admin.php:991 |
| `b2bking_columns_custom_field_data()` | public | 1012 | 1 | admin/class-codematrix-b2b-admin.php:1012 |
| `register_post_type_customer_groups()` | public | 1074 | 5 | admin/class-codematrix-b2b-admin.php:60<br>admin/class-codematrix-b2b-admin.php:1074<br>admin/class-codematrix-b2b-admin.php:8753<br>admin/class-codematrix-b2b-admin.php:8756<br>includes/class-codematrix-b2b-activator.php:18 |
| `b2bking_register_post_type_customer_groups()` (deprecated wrapper) | public | 8755 | 1 | admin/class-codematrix-b2b-admin.php:8755 |
| `groups_metaboxes()` | public | 1127 | 4 | admin/class-codematrix-b2b-admin.php:62<br>admin/class-codematrix-b2b-admin.php:1127<br>admin/class-codematrix-b2b-admin.php:1160<br>admin/class-codematrix-b2b-admin.php:1162 |
| `b2bking_groups_metaboxes()` (deprecated wrapper) | public | 1161 | 1 | admin/class-codematrix-b2b-admin.php:1161 |
| `group_payment_shipping_metabox_content()` | public | 1166 | 4 | admin/class-codematrix-b2b-admin.php:1133<br>admin/class-codematrix-b2b-admin.php:1166<br>admin/class-codematrix-b2b-admin.php:1305<br>admin/class-codematrix-b2b-admin.php:1307 |
| `b2bking_group_payment_shipping_metabox_content()` (deprecated wrapper) | public | 1306 | 1 | admin/class-codematrix-b2b-admin.php:1306 |
| `group_users_metabox_content()` | public | 1311 | 4 | admin/class-codematrix-b2b-admin.php:1143<br>admin/class-codematrix-b2b-admin.php:1311<br>admin/class-codematrix-b2b-admin.php:1348<br>admin/class-codematrix-b2b-admin.php:1350 |
| `b2bking_group_users_metabox_content()` (deprecated wrapper) | public | 1349 | 1 | admin/class-codematrix-b2b-admin.php:1349 |
| `group_rules_metabox_content()` | public | 1354 | 4 | admin/class-codematrix-b2b-admin.php:1151<br>admin/class-codematrix-b2b-admin.php:1354<br>admin/class-codematrix-b2b-admin.php:1536<br>admin/class-codematrix-b2b-admin.php:1538 |
| `b2bking_group_rules_metabox_content()` (deprecated wrapper) | public | 1537 | 1 | admin/class-codematrix-b2b-admin.php:1537 |
| `save_groups_metaboxes()` | public | 1542 | 4 | admin/class-codematrix-b2b-admin.php:64<br>admin/class-codematrix-b2b-admin.php:1542<br>admin/class-codematrix-b2b-admin.php:1673<br>admin/class-codematrix-b2b-admin.php:1675 |
| `b2bking_save_groups_metaboxes()` (deprecated wrapper) | public | 1674 | 1 | admin/class-codematrix-b2b-admin.php:1674 |
| `register_post_type_dynamic_rules()` | public | 1679 | 5 | admin/class-codematrix-b2b-admin.php:72<br>admin/class-codematrix-b2b-admin.php:1679<br>admin/class-codematrix-b2b-admin.php:8762<br>admin/class-codematrix-b2b-admin.php:8765<br>includes/class-codematrix-b2b-activator.php:19 |
| `b2bking_register_post_type_dynamic_rules()` (deprecated wrapper) | public | 8764 | 1 | admin/class-codematrix-b2b-admin.php:8764 |
| `rules_metaboxes()` | public | 1732 | 4 | admin/class-codematrix-b2b-admin.php:74<br>admin/class-codematrix-b2b-admin.php:1732<br>admin/class-codematrix-b2b-admin.php:8366<br>admin/class-codematrix-b2b-admin.php:8369 |
| `b2bking_rules_metaboxes()` (deprecated wrapper) | public | 8368 | 1 | admin/class-codematrix-b2b-admin.php:8368 |
| `rule_details_metabox_content()` | public | 1756 | 4 | admin/class-codematrix-b2b-admin.php:1738<br>admin/class-codematrix-b2b-admin.php:1749<br>admin/class-codematrix-b2b-admin.php:1752<br>admin/class-codematrix-b2b-admin.php:1756 |
| `b2bking_rule_details_metabox_content()` (deprecated wrapper) | public | 1751 | 1 | admin/class-codematrix-b2b-admin.php:1751 |
| `b2bking_calculate_rule_numbers_database()` | public | 2361 | 6 | admin/class-codematrix-b2b-admin.php:54<br>admin/class-codematrix-b2b-admin.php:2361<br>admin/class-codematrix-b2b-admin.php:3122<br>includes/class-codematrix-b2b-global-helper.php:2581<br>includes/class-codematrix-b2b.php:304<br>includes/class-codematrix-b2b.php:1993 |
| `save_rules_metaboxes()` | public | 2944 | 4 | admin/class-codematrix-b2b-admin.php:76<br>admin/class-codematrix-b2b-admin.php:2944<br>admin/class-codematrix-b2b-admin.php:8375<br>admin/class-codematrix-b2b-admin.php:8378 |
| `b2bking_save_rules_metaboxes()` (deprecated wrapper) | public | 8377 | 1 | admin/class-codematrix-b2b-admin.php:8377 |
| `b2bking_register_post_type_offer()` | public | 3127 | 1 | admin/class-codematrix-b2b-admin.php:3127 |
| `b2bking_offers_metaboxes()` | public | 3179 | 1 | admin/class-codematrix-b2b-admin.php:3179 |
| `offer_details_metabox_content()` | public | 3210 | 4 | admin/class-codematrix-b2b-admin.php:3193<br>admin/class-codematrix-b2b-admin.php:3210<br>admin/class-codematrix-b2b-admin.php:3315<br>admin/class-codematrix-b2b-admin.php:3318 |
| `b2bking_offer_details_metabox_content()` (deprecated wrapper) | public | 3317 | 1 | admin/class-codematrix-b2b-admin.php:3317 |
| `offer_customtext_metabox_content()` | public | 3321 | 4 | admin/class-codematrix-b2b-admin.php:3201<br>admin/class-codematrix-b2b-admin.php:3321<br>admin/class-codematrix-b2b-admin.php:3344<br>admin/class-codematrix-b2b-admin.php:3347 |
| `b2bking_offer_customtext_metabox_content()` (deprecated wrapper) | public | 3346 | 1 | admin/class-codematrix-b2b-admin.php:3346 |
| `b2bking_save_offers_metaboxes()` | public | 3351 | 1 | admin/class-codematrix-b2b-admin.php:3351 |
| `offer_access_metabox_content()` | public | 3408 | 4 | admin/class-codematrix-b2b-admin.php:3185<br>admin/class-codematrix-b2b-admin.php:3408<br>admin/class-codematrix-b2b-admin.php:3482<br>admin/class-codematrix-b2b-admin.php:3485 |
| `b2bking_offer_access_metabox_content()` (deprecated wrapper) | public | 3484 | 1 | admin/class-codematrix-b2b-admin.php:3484 |
| `b2bking_register_post_type_conversation()` | public | 3489 | 1 | admin/class-codematrix-b2b-admin.php:3489 |
| `b2bking_conversations_metaboxes()` | public | 3541 | 1 | admin/class-codematrix-b2b-admin.php:3541 |
| `b2bking_conversation_details_metabox_content()` | public | 3564 | 2 | admin/class-codematrix-b2b-admin.php:3547<br>admin/class-codematrix-b2b-admin.php:3564 |
| `b2bking_conversation_messaging_metabox_content()` | public | 3609 | 2 | admin/class-codematrix-b2b-admin.php:3555<br>admin/class-codematrix-b2b-admin.php:3609 |
| `b2bking_save_conversations_metaboxes()` | public | 3670 | 1 | admin/class-codematrix-b2b-admin.php:3670 |
| `b2bking_add_columns_offer_menu()` | public | 3727 | 1 | admin/class-codematrix-b2b-admin.php:3727 |
| `b2bking_columns_offer_data()` | public | 3745 | 1 | admin/class-codematrix-b2b-admin.php:3745 |
| `b2bking_hide_offer_post()` | public | 3773 | 1 | admin/class-codematrix-b2b-admin.php:3773 |
| `add_columns_group_menu()` | public | 3780 | 4 | admin/class-codematrix-b2b-admin.php:66<br>admin/class-codematrix-b2b-admin.php:3780<br>admin/class-codematrix-b2b-admin.php:8771<br>admin/class-codematrix-b2b-admin.php:8774 |
| `b2bking_add_columns_group_menu()` (deprecated wrapper) | public | 8773 | 1 | admin/class-codematrix-b2b-admin.php:8773 |
| `columns_group_data()` | public | 3797 | 4 | admin/class-codematrix-b2b-admin.php:68<br>admin/class-codematrix-b2b-admin.php:3797<br>admin/class-codematrix-b2b-admin.php:8780<br>admin/class-codematrix-b2b-admin.php:8783 |
| `b2bking_columns_group_data()` (deprecated wrapper) | public | 8782 | 1 | admin/class-codematrix-b2b-admin.php:8782 |
| `add_columns_rule_menu()` | public | 3815 | 4 | admin/class-codematrix-b2b-admin.php:78<br>admin/class-codematrix-b2b-admin.php:3815<br>admin/class-codematrix-b2b-admin.php:8789<br>admin/class-codematrix-b2b-admin.php:8792 |
| `b2bking_add_columns_rule_menu()` (deprecated wrapper) | public | 8791 | 1 | admin/class-codematrix-b2b-admin.php:8791 |
| `columns_rule_data()` | public | 3838 | 4 | admin/class-codematrix-b2b-admin.php:80<br>admin/class-codematrix-b2b-admin.php:3838<br>admin/class-codematrix-b2b-admin.php:8798<br>admin/class-codematrix-b2b-admin.php:8801 |
| `b2bking_columns_rule_data()` (deprecated wrapper) | public | 8800 | 1 | admin/class-codematrix-b2b-admin.php:8800 |
| `b2bking_add_columns_conversation_menu()` | public | 4046 | 1 | admin/class-codematrix-b2b-admin.php:4046 |
| `show_user_meta_profile()` | public | 4068 | 6 | admin/class-codematrix-b2b-admin.php:97<br>admin/class-codematrix-b2b-admin.php:98<br>admin/class-codematrix-b2b-admin.php:99<br>admin/class-codematrix-b2b-admin.php:4068<br>admin/class-codematrix-b2b-admin.php:8411<br>admin/class-codematrix-b2b-admin.php:8414 |
| `b2bking_show_user_meta_profile()` (deprecated wrapper) | public | 8413 | 1 | admin/class-codematrix-b2b-admin.php:8413 |
| `save_user_meta_customer_group()` | public | 4603 | 6 | admin/class-codematrix-b2b-admin.php:101<br>admin/class-codematrix-b2b-admin.php:102<br>admin/class-codematrix-b2b-admin.php:103<br>admin/class-codematrix-b2b-admin.php:4603<br>admin/class-codematrix-b2b-admin.php:8420<br>admin/class-codematrix-b2b-admin.php:8423 |
| `b2bking_save_user_meta_customer_group()` (deprecated wrapper) | public | 8422 | 1 | admin/class-codematrix-b2b-admin.php:8422 |
| `add_columns_user_table()` | public | 4704 | 4 | admin/class-codematrix-b2b-admin.php:105<br>admin/class-codematrix-b2b-admin.php:4704<br>admin/class-codematrix-b2b-admin.php:8429<br>admin/class-codematrix-b2b-admin.php:8432 |
| `b2bking_add_columns_user_table()` (deprecated wrapper) | public | 8431 | 1 | admin/class-codematrix-b2b-admin.php:8431 |
| `retrieve_group_column_contents_users_table()` | public | 4709 | 4 | admin/class-codematrix-b2b-admin.php:107<br>admin/class-codematrix-b2b-admin.php:4709<br>admin/class-codematrix-b2b-admin.php:8438<br>admin/class-codematrix-b2b-admin.php:8441 |
| `b2bking_retrieve_group_column_contents_users_table()` (deprecated wrapper) | public | 8440 | 1 | admin/class-codematrix-b2b-admin.php:8440 |
| `enable_visibility_settings_add_category()` | public | 4759 | 4 | admin/class-codematrix-b2b-admin.php:111<br>admin/class-codematrix-b2b-admin.php:4759<br>admin/class-codematrix-b2b-admin.php:8447<br>admin/class-codematrix-b2b-admin.php:8450 |
| `b2bking_enable_visibility_settings_add_category()` (deprecated wrapper) | public | 8449 | 1 | admin/class-codematrix-b2b-admin.php:8449 |
| `enable_visibility_settings_edit_category()` | public | 4833 | 4 | admin/class-codematrix-b2b-admin.php:113<br>admin/class-codematrix-b2b-admin.php:4833<br>admin/class-codematrix-b2b-admin.php:8456<br>admin/class-codematrix-b2b-admin.php:8459 |
| `b2bking_enable_visibility_settings_edit_category()` (deprecated wrapper) | public | 8458 | 1 | admin/class-codematrix-b2b-admin.php:8458 |
| `save_category_visibility_meta_settings()` | public | 4931 | 5 | admin/class-codematrix-b2b-admin.php:115<br>admin/class-codematrix-b2b-admin.php:116<br>admin/class-codematrix-b2b-admin.php:4931<br>admin/class-codematrix-b2b-admin.php:8465<br>admin/class-codematrix-b2b-admin.php:8468 |
| `b2bking_save_category_visibility_meta_settings()` (deprecated wrapper) | public | 8467 | 1 | admin/class-codematrix-b2b-admin.php:8467 |
| `product_visibility_metabox()` | public | 4986 | 4 | admin/class-codematrix-b2b-admin.php:120<br>admin/class-codematrix-b2b-admin.php:4986<br>admin/class-codematrix-b2b-admin.php:8474<br>admin/class-codematrix-b2b-admin.php:8477 |
| `b2bking_product_visibility_metabox()` (deprecated wrapper) | public | 8476 | 2 | admin/class-codematrix-b2b-admin.php:4990<br>admin/class-codematrix-b2b-admin.php:8476 |
| `product_dynamic_rules_metabox_content()` | public | 5010 | 4 | admin/class-codematrix-b2b-admin.php:5001<br>admin/class-codematrix-b2b-admin.php:5010<br>admin/class-codematrix-b2b-admin.php:8483<br>admin/class-codematrix-b2b-admin.php:8486 |
| `b2bking_product_dynamic_rules_metabox_content()` (deprecated wrapper) | public | 8485 | 1 | admin/class-codematrix-b2b-admin.php:8485 |
| `product_visibility_metabox_content()` | public | 5209 | 4 | admin/class-codematrix-b2b-admin.php:4992<br>admin/class-codematrix-b2b-admin.php:5209<br>admin/class-codematrix-b2b-admin.php:8492<br>admin/class-codematrix-b2b-admin.php:8495 |
| `b2bking_product_visibility_metabox_content()` (deprecated wrapper) | public | 8494 | 1 | admin/class-codematrix-b2b-admin.php:8494 |
| `product_visibility_meta_update()` | public | 5224 | 4 | admin/class-codematrix-b2b-admin.php:122<br>admin/class-codematrix-b2b-admin.php:5224<br>admin/class-codematrix-b2b-admin.php:8501<br>admin/class-codematrix-b2b-admin.php:8504 |
| `b2bking_product_visibility_meta_update()` (deprecated wrapper) | public | 8503 | 1 | admin/class-codematrix-b2b-admin.php:8503 |
| `individual_product_pricing_data_save()` | public | 5290 | 4 | admin/class-codematrix-b2b-admin.php:137<br>admin/class-codematrix-b2b-admin.php:5290<br>admin/class-codematrix-b2b-admin.php:8510<br>admin/class-codematrix-b2b-admin.php:8513 |
| `b2bking_individual_product_pricing_data_save()` (deprecated wrapper) | public | 8512 | 1 | admin/class-codematrix-b2b-admin.php:8512 |
| `additional_panel_in_product_page()` | public | 5353 | 4 | admin/class-codematrix-b2b-admin.php:129<br>admin/class-codematrix-b2b-admin.php:5353<br>admin/class-codematrix-b2b-admin.php:8519<br>admin/class-codematrix-b2b-admin.php:8522 |
| `b2bking_additional_panel_in_product_page()` (deprecated wrapper) | public | 8521 | 1 | admin/class-codematrix-b2b-admin.php:8521 |
| `additional_panel_in_product_page_content()` | public | 5362 | 4 | admin/class-codematrix-b2b-admin.php:130<br>admin/class-codematrix-b2b-admin.php:5362<br>admin/class-codematrix-b2b-admin.php:8528<br>admin/class-codematrix-b2b-admin.php:8531 |
| `b2bking_additional_panel_in_product_page_content()` (deprecated wrapper) | public | 8530 | 1 | admin/class-codematrix-b2b-admin.php:8530 |
| `additional_panel_product_save()` | public | 5382 | 4 | admin/class-codematrix-b2b-admin.php:132<br>admin/class-codematrix-b2b-admin.php:5382<br>admin/class-codematrix-b2b-admin.php:8537<br>admin/class-codematrix-b2b-admin.php:8540 |
| `b2bking_additional_panel_product_save()` (deprecated wrapper) | public | 8539 | 1 | admin/class-codematrix-b2b-admin.php:8539 |
| `settings_page()` | public | 5588 | 4 | admin/class-codematrix-b2b-admin.php:160<br>admin/class-codematrix-b2b-admin.php:5588<br>admin/class-codematrix-b2b-admin.php:8636<br>admin/class-codematrix-b2b-admin.php:8639 |
| `b2bking_settings_page()` (deprecated wrapper) | public | 8638 | 1 | admin/class-codematrix-b2b-admin.php:8638 |
| `add_plugin_action_links()` | public | 5767 | 4 | admin/class-codematrix-b2b-admin.php:5741<br>admin/class-codematrix-b2b-admin.php:5767<br>admin/class-codematrix-b2b-admin.php:8834<br>admin/class-codematrix-b2b-admin.php:8837 |
| `b2bking_action_links()` (deprecated wrapper) | public | 8836 | 1 | admin/class-codematrix-b2b-admin.php:8836 |
| `register_settings()` | public | 5786 | 4 | admin/class-codematrix-b2b-admin.php:158<br>admin/class-codematrix-b2b-admin.php:5786<br>admin/class-codematrix-b2b-admin.php:8825<br>admin/class-codematrix-b2b-admin.php:8828 |
| `b2bking_settings_init()` (deprecated wrapper) | public | 8827 | 1 | admin/class-codematrix-b2b-admin.php:8827 |
| `settings_page_content()` | public | 5797 | 4 | admin/class-codematrix-b2b-admin.php:5594<br>admin/class-codematrix-b2b-admin.php:5797<br>admin/class-codematrix-b2b-admin.php:8645<br>admin/class-codematrix-b2b-admin.php:8648 |
| `b2bking_settings_page_content()` (deprecated wrapper) | public | 8647 | 1 | admin/class-codematrix-b2b-admin.php:8647 |
| `maybe_redirect_to_welcome_page()` | public | 5811 | 4 | admin/class-codematrix-b2b-admin.php:17<br>admin/class-codematrix-b2b-admin.php:5811<br>admin/class-codematrix-b2b-admin.php:8546<br>admin/class-codematrix-b2b-admin.php:8549 |
| `b2bking_maybe_redirect_to_welcome_page()` (deprecated wrapper) | public | 8548 | 1 | admin/class-codematrix-b2b-admin.php:8548 |
| `welcome_page_content()` | public | 5850 | 4 | admin/class-codematrix-b2b-admin.php:5685<br>admin/class-codematrix-b2b-admin.php:5850<br>admin/class-codematrix-b2b-admin.php:8708<br>admin/class-codematrix-b2b-admin.php:8711 |
| `b2bking_welcome_page_content()` (deprecated wrapper) | public | 8710 | 1 | admin/class-codematrix-b2b-admin.php:8710 |
| `b2bking_offers_page_content()` | public | 5854 | 1 | admin/class-codematrix-b2b-admin.php:5854 |
| `b2bking_fields_page_content()` | public | 5867 | 1 | admin/class-codematrix-b2b-admin.php:5867 |
| `b2bking_conversations_page_content()` | public | 5880 | 1 | admin/class-codematrix-b2b-admin.php:5880 |
| `b2bking_tools_page_content()` | public | 5893 | 2 | admin/class-codematrix-b2b-admin.php:5893<br>includes/class-codematrix-b2b.php:844 |
| `b2bking_display_modules_cards()` | public | 5906 | 2 | admin/class-codematrix-b2b-admin.php:5906<br>admin/class-codematrix-b2b-admin.php:6024 |
| `profeatures_page_content()` | public | 6006 | 5 | admin/class-codematrix-b2b-admin.php:5730<br>admin/class-codematrix-b2b-admin.php:6006<br>admin/class-codematrix-b2b-admin.php:8744<br>admin/class-codematrix-b2b-admin.php:8747<br>includes/class-codematrix-b2b.php:848 |
| `b2bking_profeatures_page_content()` (deprecated wrapper) | public | 8746 | 1 | admin/class-codematrix-b2b-admin.php:8746 |
| `reports_page_content()` | public | 6034 | 5 | admin/class-codematrix-b2b-admin.php:5651<br>admin/class-codematrix-b2b-admin.php:6034<br>admin/class-codematrix-b2b-admin.php:8681<br>admin/class-codematrix-b2b-admin.php:8684<br>includes/class-codematrix-b2b.php:846 |
| `b2bking_reports_page_content()` (deprecated wrapper) | public | 8683 | 1 | admin/class-codematrix-b2b-admin.php:8683 |
| `groups_page_content()` | public | 6378 | 5 | admin/class-codematrix-b2b-admin.php:5640<br>admin/class-codematrix-b2b-admin.php:6378<br>admin/class-codematrix-b2b-admin.php:8672<br>admin/class-codematrix-b2b-admin.php:8675<br>includes/class-codematrix-b2b.php:828 |
| `b2bking_groups_page_content()` (deprecated wrapper) | public | 8674 | 1 | admin/class-codematrix-b2b-admin.php:8674 |
| `b2c_users_page_content()` | public | 6441 | 5 | admin/class-codematrix-b2b-admin.php:5663<br>admin/class-codematrix-b2b-admin.php:6441<br>admin/class-codematrix-b2b-admin.php:8690<br>admin/class-codematrix-b2b-admin.php:8693<br>includes/class-codematrix-b2b.php:830 |
| `b2bking_b2c_users_page_content()` (deprecated wrapper) | public | 8692 | 1 | admin/class-codematrix-b2b-admin.php:8692 |
| `logged_out_users_page_content()` | public | 6595 | 5 | admin/class-codematrix-b2b-admin.php:5674<br>admin/class-codematrix-b2b-admin.php:6595<br>admin/class-codematrix-b2b-admin.php:8699<br>admin/class-codematrix-b2b-admin.php:8702<br>includes/class-codematrix-b2b.php:832 |
| `b2bking_logged_out_users_page_content()` (deprecated wrapper) | public | 8701 | 1 | admin/class-codematrix-b2b-admin.php:8701 |
| `show_plugin_post_type_header_bar()` | public | 6784 | 4 | admin/class-codematrix-b2b-admin.php:143<br>admin/class-codematrix-b2b-admin.php:6784<br>admin/class-codematrix-b2b-admin.php:8816<br>admin/class-codematrix-b2b-admin.php:8819 |
| `b2bking_show_header_bar_b2bking_posts()` (deprecated wrapper) | public | 8818 | 1 | admin/class-codematrix-b2b-admin.php:8818 |
| `orderform_page_content()` | public | 6817 | 5 | admin/class-codematrix-b2b-admin.php:5696<br>admin/class-codematrix-b2b-admin.php:6817<br>admin/class-codematrix-b2b-admin.php:8717<br>admin/class-codematrix-b2b-admin.php:8720<br>includes/class-codematrix-b2b.php:838 |
| `b2bking_orderform_page_content()` (deprecated wrapper) | public | 8719 | 1 | admin/class-codematrix-b2b-admin.php:8719 |
| `tieredpricing_page_content()` | public | 6838 | 5 | admin/class-codematrix-b2b-admin.php:5707<br>admin/class-codematrix-b2b-admin.php:6838<br>admin/class-codematrix-b2b-admin.php:8726<br>admin/class-codematrix-b2b-admin.php:8729<br>includes/class-codematrix-b2b.php:840 |
| `b2bking_tieredpricing_page_content()` (deprecated wrapper) | public | 8728 | 1 | admin/class-codematrix-b2b-admin.php:8728 |
| `businessregistration_page_content()` | public | 6858 | 5 | admin/class-codematrix-b2b-admin.php:5719<br>admin/class-codematrix-b2b-admin.php:6858<br>admin/class-codematrix-b2b-admin.php:8735<br>admin/class-codematrix-b2b-admin.php:8738<br>includes/class-codematrix-b2b.php:842 |
| `b2bking_businessregistration_page_content()` (deprecated wrapper) | public | 8737 | 1 | admin/class-codematrix-b2b-admin.php:8737 |
| `customers_page_content()` | public | 6878 | 5 | admin/class-codematrix-b2b-admin.php:5629<br>admin/class-codematrix-b2b-admin.php:6878<br>admin/class-codematrix-b2b-admin.php:8663<br>admin/class-codematrix-b2b-admin.php:8666<br>includes/class-codematrix-b2b.php:836 |
| `b2bking_customers_page_content()` (deprecated wrapper) | public | 8665 | 1 | admin/class-codematrix-b2b-admin.php:8665 |
| `b2bking_render_crm_panel()` | public | 7133 | 3 | admin/class-codematrix-b2b-admin.php:4369<br>admin/class-codematrix-b2b-admin.php:7133<br>includes/class-codematrix-b2b.php:1444 |
| `dashboard_page_content()` | public | 7425 | 5 | admin/class-codematrix-b2b-admin.php:5607<br>admin/class-codematrix-b2b-admin.php:7425<br>admin/class-codematrix-b2b-admin.php:8654<br>admin/class-codematrix-b2b-admin.php:8657<br>includes/class-codematrix-b2b.php:834 |
| `b2bking_dashboard_page_content()` (deprecated wrapper) | public | 8656 | 1 | admin/class-codematrix-b2b-admin.php:8656 |
| `b2bking_get_dashboard_data()` | public | 7698 | 3 | admin/class-codematrix-b2b-admin.php:7438<br>admin/class-codematrix-b2b-admin.php:7698<br>includes/class-codematrix-b2b.php:801 |
| `append_custom_fields_to_billing_address()` | public | 7703 | 4 | admin/class-codematrix-b2b-admin.php:126<br>admin/class-codematrix-b2b-admin.php:7703<br>admin/class-codematrix-b2b-admin.php:8807<br>admin/class-codematrix-b2b-admin.php:8810 |
| `b2bking_admin_order_meta_billing()` (deprecated wrapper) | public | 8809 | 1 | admin/class-codematrix-b2b-admin.php:8809 |
| `plugin_dependencies()` | public | 8176 | 4 | admin/class-codematrix-b2b-admin.php:20<br>admin/class-codematrix-b2b-admin.php:8176<br>admin/class-codematrix-b2b-admin.php:8555<br>admin/class-codematrix-b2b-admin.php:8558 |
| `b2bking_plugin_dependencies()` (deprecated wrapper) | public | 8557 | 1 | admin/class-codematrix-b2b-admin.php:8557 |
| `b2bking_onboarding_notification()` | public | 8189 | 1 | admin/class-codematrix-b2b-admin.php:8189 |
| `quotefields_howto()` | public | 8203 | 4 | admin/class-codematrix-b2b-admin.php:9<br>admin/class-codematrix-b2b-admin.php:8203<br>admin/class-codematrix-b2b-admin.php:8564<br>admin/class-codematrix-b2b-admin.php:8567 |
| `b2bking_quotefields_howto()` (deprecated wrapper) | public | 8566 | 1 | admin/class-codematrix-b2b-admin.php:8566 |
| `groups_howto()` | public | 8220 | 4 | admin/class-codematrix-b2b-admin.php:8<br>admin/class-codematrix-b2b-admin.php:8220<br>admin/class-codematrix-b2b-admin.php:8573<br>admin/class-codematrix-b2b-admin.php:8576 |
| `b2bking_groups_howto()` (deprecated wrapper) | public | 8575 | 1 | admin/class-codematrix-b2b-admin.php:8575 |
| `conversations_howto()` | public | 8236 | 4 | admin/class-codematrix-b2b-admin.php:10<br>admin/class-codematrix-b2b-admin.php:8236<br>admin/class-codematrix-b2b-admin.php:8582<br>admin/class-codematrix-b2b-admin.php:8585 |
| `b2bking_conversations_howto()` (deprecated wrapper) | public | 8584 | 1 | admin/class-codematrix-b2b-admin.php:8584 |
| `offers_howto()` | public | 8252 | 4 | admin/class-codematrix-b2b-admin.php:11<br>admin/class-codematrix-b2b-admin.php:8252<br>admin/class-codematrix-b2b-admin.php:8591<br>admin/class-codematrix-b2b-admin.php:8594 |
| `b2bking_offers_howto()` (deprecated wrapper) | public | 8593 | 1 | admin/class-codematrix-b2b-admin.php:8593 |
| `rules_howto()` | public | 8268 | 4 | admin/class-codematrix-b2b-admin.php:12<br>admin/class-codematrix-b2b-admin.php:8268<br>admin/class-codematrix-b2b-admin.php:8600<br>admin/class-codematrix-b2b-admin.php:8603 |
| `b2bking_rules_howto()` (deprecated wrapper) | public | 8602 | 1 | admin/class-codematrix-b2b-admin.php:8602 |
| `roles_howto()` | public | 8284 | 4 | admin/class-codematrix-b2b-admin.php:13<br>admin/class-codematrix-b2b-admin.php:8284<br>admin/class-codematrix-b2b-admin.php:8609<br>admin/class-codematrix-b2b-admin.php:8612 |
| `b2bking_roles_howto()` (deprecated wrapper) | public | 8611 | 1 | admin/class-codematrix-b2b-admin.php:8611 |
| `fields_howto()` | public | 8300 | 4 | admin/class-codematrix-b2b-admin.php:14<br>admin/class-codematrix-b2b-admin.php:8300<br>admin/class-codematrix-b2b-admin.php:8618<br>admin/class-codematrix-b2b-admin.php:8621 |
| `b2bking_fields_howto()` (deprecated wrapper) | public | 8620 | 1 | admin/class-codematrix-b2b-admin.php:8620 |
| `customers_howto()` | public | 8316 | 4 | admin/class-codematrix-b2b-admin.php:15<br>admin/class-codematrix-b2b-admin.php:8316<br>admin/class-codematrix-b2b-admin.php:8627<br>admin/class-codematrix-b2b-admin.php:8630 |
| `b2bking_customers_howto()` (deprecated wrapper) | public | 8629 | 1 | admin/class-codematrix-b2b-admin.php:8629 |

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

# PHP method cross-reference: legacy identifiers

**Дата:** 3 декабря 2026 года.  
**Ветка:** `main`.  
**Scope:** 12 собственных class files; 174 public legacy method names остаются доступными: 109 исходных legacy declarations и 65 deprecated compatibility wrappers. Шестьдесят пять новых CodeMatrix method names отражены отдельно. Глобальные функции `b2bking()` и `b2bking_limit_groups_number_text()` исключены.  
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
| `register_post_type_custom_role()` | public | 168 | 5 | admin/class-codematrix-b2b-admin.php:84<br>admin/class-codematrix-b2b-admin.php:168<br>admin/class-codematrix-b2b-admin.php:8384<br>admin/class-codematrix-b2b-admin.php:8387<br>includes/class-codematrix-b2b-activator.php:20 |
| `b2bking_register_post_type_custom_role()` (deprecated wrapper) | public | 8386 | 1 | admin/class-codematrix-b2b-admin.php:8386 |
| `custom_role_metaboxes()` | public | 221 | 4 | admin/class-codematrix-b2b-admin.php:86<br>admin/class-codematrix-b2b-admin.php:221<br>admin/class-codematrix-b2b-admin.php:8339<br>admin/class-codematrix-b2b-admin.php:8342 |
| `b2bking_custom_role_metaboxes()` (deprecated wrapper) | public | 8341 | 1 | admin/class-codematrix-b2b-admin.php:8341 |
| `custom_role_settings_metabox_content()` | public | 236 | 4 | admin/class-codematrix-b2b-admin.php:227<br>admin/class-codematrix-b2b-admin.php:236<br>admin/class-codematrix-b2b-admin.php:8348<br>admin/class-codematrix-b2b-admin.php:8351 |
| `b2bking_custom_role_settings_metabox_content()` (deprecated wrapper) | public | 8350 | 1 | admin/class-codematrix-b2b-admin.php:8350 |
| `save_custom_role_metaboxes()` | public | 337 | 4 | admin/class-codematrix-b2b-admin.php:88<br>admin/class-codematrix-b2b-admin.php:337<br>admin/class-codematrix-b2b-admin.php:8357<br>admin/class-codematrix-b2b-admin.php:8360 |
| `b2bking_save_custom_role_metaboxes()` (deprecated wrapper) | public | 8359 | 1 | admin/class-codematrix-b2b-admin.php:8359 |
| `add_columns_custom_role_menu()` | public | 381 | 4 | admin/class-codematrix-b2b-admin.php:90<br>admin/class-codematrix-b2b-admin.php:381<br>admin/class-codematrix-b2b-admin.php:8393<br>admin/class-codematrix-b2b-admin.php:8396 |
| `b2bking_add_columns_custom_role_menu()` (deprecated wrapper) | public | 8395 | 1 | admin/class-codematrix-b2b-admin.php:8395 |
| `columns_custom_role_data()` | public | 401 | 4 | admin/class-codematrix-b2b-admin.php:92<br>admin/class-codematrix-b2b-admin.php:401<br>admin/class-codematrix-b2b-admin.php:8402<br>admin/class-codematrix-b2b-admin.php:8405 |
| `b2bking_columns_custom_role_data()` (deprecated wrapper) | public | 8404 | 1 | admin/class-codematrix-b2b-admin.php:8404 |
| `b2bking_register_post_type_custom_field()` | public | 451 | 1 | admin/class-codematrix-b2b-admin.php:451 |
| `b2bking_custom_field_metaboxes()` | public | 504 | 1 | admin/class-codematrix-b2b-admin.php:504 |
| `b2bking_custom_field_settings_metabox_content()` | public | 526 | 2 | admin/class-codematrix-b2b-admin.php:510<br>admin/class-codematrix-b2b-admin.php:526 |
| `b2bking_custom_field_billing_connection_metabox_content()` | public | 706 | 2 | admin/class-codematrix-b2b-admin.php:518<br>admin/class-codematrix-b2b-admin.php:706 |
| `b2bking_save_custom_field_metaboxes()` | public | 876 | 1 | admin/class-codematrix-b2b-admin.php:876 |
| `b2bking_add_columns_custom_field_menu()` | public | 991 | 1 | admin/class-codematrix-b2b-admin.php:991 |
| `b2bking_columns_custom_field_data()` | public | 1012 | 1 | admin/class-codematrix-b2b-admin.php:1012 |
| `register_post_type_customer_groups()` | public | 1074 | 5 | admin/class-codematrix-b2b-admin.php:60<br>admin/class-codematrix-b2b-admin.php:1074<br>admin/class-codematrix-b2b-admin.php:8753<br>admin/class-codematrix-b2b-admin.php:8756<br>includes/class-codematrix-b2b-activator.php:18 |
| `b2bking_register_post_type_customer_groups()` (deprecated wrapper) | public | 8755 | 1 | admin/class-codematrix-b2b-admin.php:8755 |
| `groups_metaboxes()` | public | 1127 | 4 | admin/class-codematrix-b2b-admin.php:62<br>admin/class-codematrix-b2b-admin.php:1127<br>admin/class-codematrix-b2b-admin.php:1160<br>admin/class-codematrix-b2b-admin.php:1162 |
| `b2bking_groups_metaboxes()` (deprecated wrapper) | public | 1161 | 1 | admin/class-codematrix-b2b-admin.php:1161 |
| `group_payment_shipping_metabox_content()` | public | 1166 | 4 | admin/class-codematrix-b2b-admin.php:1133<br>admin/class-codematrix-b2b-admin.php:1166<br>admin/class-codematrix-b2b-admin.php:1305<br>admin/class-codematrix-b2b-admin.php:1307 |
| `b2bking_group_payment_shipping_metabox_content()` (deprecated wrapper) | public | 1306 | 1 | admin/class-codematrix-b2b-admin.php:1306 |
| `group_users_metabox_content()` | public | 1311 | 4 | admin/class-codematrix-b2b-admin.php:1143<br>admin/class-codematrix-b2b-admin.php:1311<br>admin/class-codematrix-b2b-admin.php:1348<br>admin/class-codematrix-b2b-admin.php:1350 |
| `b2bking_group_users_metabox_content()` (deprecated wrapper) | public | 1349 | 1 | admin/class-codematrix-b2b-admin.php:1349 |
| `group_rules_metabox_content()` | public | 1354 | 4 | admin/class-codematrix-b2b-admin.php:1151<br>admin/class-codematrix-b2b-admin.php:1354<br>admin/class-codematrix-b2b-admin.php:1536<br>admin/class-codematrix-b2b-admin.php:1538 |
| `b2bking_group_rules_metabox_content()` (deprecated wrapper) | public | 1537 | 1 | admin/class-codematrix-b2b-admin.php:1537 |
| `save_groups_metaboxes()` | public | 1542 | 4 | admin/class-codematrix-b2b-admin.php:64<br>admin/class-codematrix-b2b-admin.php:1542<br>admin/class-codematrix-b2b-admin.php:1673<br>admin/class-codematrix-b2b-admin.php:1675 |
| `b2bking_save_groups_metaboxes()` (deprecated wrapper) | public | 1674 | 1 | admin/class-codematrix-b2b-admin.php:1674 |
| `register_post_type_dynamic_rules()` | public | 1679 | 5 | admin/class-codematrix-b2b-admin.php:72<br>admin/class-codematrix-b2b-admin.php:1679<br>admin/class-codematrix-b2b-admin.php:8762<br>admin/class-codematrix-b2b-admin.php:8765<br>includes/class-codematrix-b2b-activator.php:19 |
| `b2bking_register_post_type_dynamic_rules()` (deprecated wrapper) | public | 8764 | 1 | admin/class-codematrix-b2b-admin.php:8764 |
| `rules_metaboxes()` | public | 1732 | 4 | admin/class-codematrix-b2b-admin.php:74<br>admin/class-codematrix-b2b-admin.php:1732<br>admin/class-codematrix-b2b-admin.php:8366<br>admin/class-codematrix-b2b-admin.php:8369 |
| `b2bking_rules_metaboxes()` (deprecated wrapper) | public | 8368 | 1 | admin/class-codematrix-b2b-admin.php:8368 |
| `rule_details_metabox_content()` | public | 1756 | 4 | admin/class-codematrix-b2b-admin.php:1738<br>admin/class-codematrix-b2b-admin.php:1749<br>admin/class-codematrix-b2b-admin.php:1752<br>admin/class-codematrix-b2b-admin.php:1756 |
| `b2bking_rule_details_metabox_content()` (deprecated wrapper) | public | 1751 | 1 | admin/class-codematrix-b2b-admin.php:1751 |
| `b2bking_calculate_rule_numbers_database()` | public | 2361 | 6 | admin/class-codematrix-b2b-admin.php:54<br>admin/class-codematrix-b2b-admin.php:2361<br>admin/class-codematrix-b2b-admin.php:3122<br>includes/class-codematrix-b2b-global-helper.php:2581<br>includes/class-codematrix-b2b.php:304<br>includes/class-codematrix-b2b.php:1993 |
| `save_rules_metaboxes()` | public | 2944 | 4 | admin/class-codematrix-b2b-admin.php:76<br>admin/class-codematrix-b2b-admin.php:2944<br>admin/class-codematrix-b2b-admin.php:8375<br>admin/class-codematrix-b2b-admin.php:8378 |
| `b2bking_save_rules_metaboxes()` (deprecated wrapper) | public | 8377 | 1 | admin/class-codematrix-b2b-admin.php:8377 |
| `b2bking_register_post_type_offer()` | public | 3127 | 1 | admin/class-codematrix-b2b-admin.php:3127 |
| `b2bking_offers_metaboxes()` | public | 3179 | 1 | admin/class-codematrix-b2b-admin.php:3179 |
| `offer_details_metabox_content()` | public | 3210 | 4 | admin/class-codematrix-b2b-admin.php:3193<br>admin/class-codematrix-b2b-admin.php:3210<br>admin/class-codematrix-b2b-admin.php:3315<br>admin/class-codematrix-b2b-admin.php:3318 |
| `b2bking_offer_details_metabox_content()` (deprecated wrapper) | public | 3317 | 1 | admin/class-codematrix-b2b-admin.php:3317 |
| `offer_customtext_metabox_content()` | public | 3321 | 4 | admin/class-codematrix-b2b-admin.php:3201<br>admin/class-codematrix-b2b-admin.php:3321<br>admin/class-codematrix-b2b-admin.php:3344<br>admin/class-codematrix-b2b-admin.php:3347 |
| `b2bking_offer_customtext_metabox_content()` (deprecated wrapper) | public | 3346 | 1 | admin/class-codematrix-b2b-admin.php:3346 |
| `b2bking_save_offers_metaboxes()` | public | 3351 | 1 | admin/class-codematrix-b2b-admin.php:3351 |
| `offer_access_metabox_content()` | public | 3408 | 4 | admin/class-codematrix-b2b-admin.php:3185<br>admin/class-codematrix-b2b-admin.php:3408<br>admin/class-codematrix-b2b-admin.php:3482<br>admin/class-codematrix-b2b-admin.php:3485 |
| `b2bking_offer_access_metabox_content()` (deprecated wrapper) | public | 3484 | 1 | admin/class-codematrix-b2b-admin.php:3484 |
| `b2bking_register_post_type_conversation()` | public | 3489 | 1 | admin/class-codematrix-b2b-admin.php:3489 |
| `b2bking_conversations_metaboxes()` | public | 3541 | 1 | admin/class-codematrix-b2b-admin.php:3541 |
| `b2bking_conversation_details_metabox_content()` | public | 3564 | 2 | admin/class-codematrix-b2b-admin.php:3547<br>admin/class-codematrix-b2b-admin.php:3564 |
| `b2bking_conversation_messaging_metabox_content()` | public | 3609 | 2 | admin/class-codematrix-b2b-admin.php:3555<br>admin/class-codematrix-b2b-admin.php:3609 |
| `b2bking_save_conversations_metaboxes()` | public | 3670 | 1 | admin/class-codematrix-b2b-admin.php:3670 |
| `b2bking_add_columns_offer_menu()` | public | 3727 | 1 | admin/class-codematrix-b2b-admin.php:3727 |
| `b2bking_columns_offer_data()` | public | 3745 | 1 | admin/class-codematrix-b2b-admin.php:3745 |
| `b2bking_hide_offer_post()` | public | 3773 | 1 | admin/class-codematrix-b2b-admin.php:3773 |
| `add_columns_group_menu()` | public | 3780 | 4 | admin/class-codematrix-b2b-admin.php:66<br>admin/class-codematrix-b2b-admin.php:3780<br>admin/class-codematrix-b2b-admin.php:8771<br>admin/class-codematrix-b2b-admin.php:8774 |
| `b2bking_add_columns_group_menu()` (deprecated wrapper) | public | 8773 | 1 | admin/class-codematrix-b2b-admin.php:8773 |
| `columns_group_data()` | public | 3797 | 4 | admin/class-codematrix-b2b-admin.php:68<br>admin/class-codematrix-b2b-admin.php:3797<br>admin/class-codematrix-b2b-admin.php:8780<br>admin/class-codematrix-b2b-admin.php:8783 |
| `b2bking_columns_group_data()` (deprecated wrapper) | public | 8782 | 1 | admin/class-codematrix-b2b-admin.php:8782 |
| `add_columns_rule_menu()` | public | 3815 | 4 | admin/class-codematrix-b2b-admin.php:78<br>admin/class-codematrix-b2b-admin.php:3815<br>admin/class-codematrix-b2b-admin.php:8789<br>admin/class-codematrix-b2b-admin.php:8792 |
| `b2bking_add_columns_rule_menu()` (deprecated wrapper) | public | 8791 | 1 | admin/class-codematrix-b2b-admin.php:8791 |
| `columns_rule_data()` | public | 3838 | 4 | admin/class-codematrix-b2b-admin.php:80<br>admin/class-codematrix-b2b-admin.php:3838<br>admin/class-codematrix-b2b-admin.php:8798<br>admin/class-codematrix-b2b-admin.php:8801 |
| `b2bking_columns_rule_data()` (deprecated wrapper) | public | 8800 | 1 | admin/class-codematrix-b2b-admin.php:8800 |
| `b2bking_add_columns_conversation_menu()` | public | 4046 | 1 | admin/class-codematrix-b2b-admin.php:4046 |
| `show_user_meta_profile()` | public | 4068 | 6 | admin/class-codematrix-b2b-admin.php:97<br>admin/class-codematrix-b2b-admin.php:98<br>admin/class-codematrix-b2b-admin.php:99<br>admin/class-codematrix-b2b-admin.php:4068<br>admin/class-codematrix-b2b-admin.php:8411<br>admin/class-codematrix-b2b-admin.php:8414 |
| `b2bking_show_user_meta_profile()` (deprecated wrapper) | public | 8413 | 1 | admin/class-codematrix-b2b-admin.php:8413 |
| `save_user_meta_customer_group()` | public | 4603 | 6 | admin/class-codematrix-b2b-admin.php:101<br>admin/class-codematrix-b2b-admin.php:102<br>admin/class-codematrix-b2b-admin.php:103<br>admin/class-codematrix-b2b-admin.php:4603<br>admin/class-codematrix-b2b-admin.php:8420<br>admin/class-codematrix-b2b-admin.php:8423 |
| `b2bking_save_user_meta_customer_group()` (deprecated wrapper) | public | 8422 | 1 | admin/class-codematrix-b2b-admin.php:8422 |
| `add_columns_user_table()` | public | 4704 | 4 | admin/class-codematrix-b2b-admin.php:105<br>admin/class-codematrix-b2b-admin.php:4704<br>admin/class-codematrix-b2b-admin.php:8429<br>admin/class-codematrix-b2b-admin.php:8432 |
| `b2bking_add_columns_user_table()` (deprecated wrapper) | public | 8431 | 1 | admin/class-codematrix-b2b-admin.php:8431 |
| `retrieve_group_column_contents_users_table()` | public | 4709 | 4 | admin/class-codematrix-b2b-admin.php:107<br>admin/class-codematrix-b2b-admin.php:4709<br>admin/class-codematrix-b2b-admin.php:8438<br>admin/class-codematrix-b2b-admin.php:8441 |
| `b2bking_retrieve_group_column_contents_users_table()` (deprecated wrapper) | public | 8440 | 1 | admin/class-codematrix-b2b-admin.php:8440 |
| `enable_visibility_settings_add_category()` | public | 4759 | 4 | admin/class-codematrix-b2b-admin.php:111<br>admin/class-codematrix-b2b-admin.php:4759<br>admin/class-codematrix-b2b-admin.php:8447<br>admin/class-codematrix-b2b-admin.php:8450 |
| `b2bking_enable_visibility_settings_add_category()` (deprecated wrapper) | public | 8449 | 1 | admin/class-codematrix-b2b-admin.php:8449 |
| `enable_visibility_settings_edit_category()` | public | 4833 | 4 | admin/class-codematrix-b2b-admin.php:113<br>admin/class-codematrix-b2b-admin.php:4833<br>admin/class-codematrix-b2b-admin.php:8456<br>admin/class-codematrix-b2b-admin.php:8459 |
| `b2bking_enable_visibility_settings_edit_category()` (deprecated wrapper) | public | 8458 | 1 | admin/class-codematrix-b2b-admin.php:8458 |
| `save_category_visibility_meta_settings()` | public | 4931 | 5 | admin/class-codematrix-b2b-admin.php:115<br>admin/class-codematrix-b2b-admin.php:116<br>admin/class-codematrix-b2b-admin.php:4931<br>admin/class-codematrix-b2b-admin.php:8465<br>admin/class-codematrix-b2b-admin.php:8468 |
| `b2bking_save_category_visibility_meta_settings()` (deprecated wrapper) | public | 8467 | 1 | admin/class-codematrix-b2b-admin.php:8467 |
| `product_visibility_metabox()` | public | 4986 | 4 | admin/class-codematrix-b2b-admin.php:120<br>admin/class-codematrix-b2b-admin.php:4986<br>admin/class-codematrix-b2b-admin.php:8474<br>admin/class-codematrix-b2b-admin.php:8477 |
| `b2bking_product_visibility_metabox()` (deprecated wrapper) | public | 8476 | 2 | admin/class-codematrix-b2b-admin.php:4990<br>admin/class-codematrix-b2b-admin.php:8476 |
| `product_dynamic_rules_metabox_content()` | public | 5010 | 4 | admin/class-codematrix-b2b-admin.php:5001<br>admin/class-codematrix-b2b-admin.php:5010<br>admin/class-codematrix-b2b-admin.php:8483<br>admin/class-codematrix-b2b-admin.php:8486 |
| `b2bking_product_dynamic_rules_metabox_content()` (deprecated wrapper) | public | 8485 | 1 | admin/class-codematrix-b2b-admin.php:8485 |
| `product_visibility_metabox_content()` | public | 5209 | 4 | admin/class-codematrix-b2b-admin.php:4992<br>admin/class-codematrix-b2b-admin.php:5209<br>admin/class-codematrix-b2b-admin.php:8492<br>admin/class-codematrix-b2b-admin.php:8495 |
| `b2bking_product_visibility_metabox_content()` (deprecated wrapper) | public | 8494 | 1 | admin/class-codematrix-b2b-admin.php:8494 |
| `product_visibility_meta_update()` | public | 5224 | 4 | admin/class-codematrix-b2b-admin.php:122<br>admin/class-codematrix-b2b-admin.php:5224<br>admin/class-codematrix-b2b-admin.php:8501<br>admin/class-codematrix-b2b-admin.php:8504 |
| `b2bking_product_visibility_meta_update()` (deprecated wrapper) | public | 8503 | 1 | admin/class-codematrix-b2b-admin.php:8503 |
| `individual_product_pricing_data_save()` | public | 5290 | 4 | admin/class-codematrix-b2b-admin.php:137<br>admin/class-codematrix-b2b-admin.php:5290<br>admin/class-codematrix-b2b-admin.php:8510<br>admin/class-codematrix-b2b-admin.php:8513 |
| `b2bking_individual_product_pricing_data_save()` (deprecated wrapper) | public | 8512 | 1 | admin/class-codematrix-b2b-admin.php:8512 |
| `additional_panel_in_product_page()` | public | 5353 | 4 | admin/class-codematrix-b2b-admin.php:129<br>admin/class-codematrix-b2b-admin.php:5353<br>admin/class-codematrix-b2b-admin.php:8519<br>admin/class-codematrix-b2b-admin.php:8522 |
| `b2bking_additional_panel_in_product_page()` (deprecated wrapper) | public | 8521 | 1 | admin/class-codematrix-b2b-admin.php:8521 |
| `additional_panel_in_product_page_content()` | public | 5362 | 4 | admin/class-codematrix-b2b-admin.php:130<br>admin/class-codematrix-b2b-admin.php:5362<br>admin/class-codematrix-b2b-admin.php:8528<br>admin/class-codematrix-b2b-admin.php:8531 |
| `b2bking_additional_panel_in_product_page_content()` (deprecated wrapper) | public | 8530 | 1 | admin/class-codematrix-b2b-admin.php:8530 |
| `additional_panel_product_save()` | public | 5382 | 4 | admin/class-codematrix-b2b-admin.php:132<br>admin/class-codematrix-b2b-admin.php:5382<br>admin/class-codematrix-b2b-admin.php:8537<br>admin/class-codematrix-b2b-admin.php:8540 |
| `b2bking_additional_panel_product_save()` (deprecated wrapper) | public | 8539 | 1 | admin/class-codematrix-b2b-admin.php:8539 |
| `settings_page()` | public | 5588 | 4 | admin/class-codematrix-b2b-admin.php:160<br>admin/class-codematrix-b2b-admin.php:5588<br>admin/class-codematrix-b2b-admin.php:8636<br>admin/class-codematrix-b2b-admin.php:8639 |
| `b2bking_settings_page()` (deprecated wrapper) | public | 8638 | 1 | admin/class-codematrix-b2b-admin.php:8638 |
| `add_plugin_action_links()` | public | 5767 | 4 | admin/class-codematrix-b2b-admin.php:5741<br>admin/class-codematrix-b2b-admin.php:5767<br>admin/class-codematrix-b2b-admin.php:8834<br>admin/class-codematrix-b2b-admin.php:8837 |
| `b2bking_action_links()` (deprecated wrapper) | public | 8836 | 1 | admin/class-codematrix-b2b-admin.php:8836 |
| `register_settings()` | public | 5786 | 4 | admin/class-codematrix-b2b-admin.php:158<br>admin/class-codematrix-b2b-admin.php:5786<br>admin/class-codematrix-b2b-admin.php:8825<br>admin/class-codematrix-b2b-admin.php:8828 |
| `b2bking_settings_init()` (deprecated wrapper) | public | 8827 | 1 | admin/class-codematrix-b2b-admin.php:8827 |
| `settings_page_content()` | public | 5797 | 4 | admin/class-codematrix-b2b-admin.php:5594<br>admin/class-codematrix-b2b-admin.php:5797<br>admin/class-codematrix-b2b-admin.php:8645<br>admin/class-codematrix-b2b-admin.php:8648 |
| `b2bking_settings_page_content()` (deprecated wrapper) | public | 8647 | 1 | admin/class-codematrix-b2b-admin.php:8647 |
| `maybe_redirect_to_welcome_page()` | public | 5811 | 4 | admin/class-codematrix-b2b-admin.php:17<br>admin/class-codematrix-b2b-admin.php:5811<br>admin/class-codematrix-b2b-admin.php:8546<br>admin/class-codematrix-b2b-admin.php:8549 |
| `b2bking_maybe_redirect_to_welcome_page()` (deprecated wrapper) | public | 8548 | 1 | admin/class-codematrix-b2b-admin.php:8548 |
| `welcome_page_content()` | public | 5850 | 4 | admin/class-codematrix-b2b-admin.php:5685<br>admin/class-codematrix-b2b-admin.php:5850<br>admin/class-codematrix-b2b-admin.php:8708<br>admin/class-codematrix-b2b-admin.php:8711 |
| `b2bking_welcome_page_content()` (deprecated wrapper) | public | 8710 | 1 | admin/class-codematrix-b2b-admin.php:8710 |
| `b2bking_offers_page_content()` | public | 5854 | 1 | admin/class-codematrix-b2b-admin.php:5854 |
| `b2bking_fields_page_content()` | public | 5867 | 1 | admin/class-codematrix-b2b-admin.php:5867 |
| `b2bking_conversations_page_content()` | public | 5880 | 1 | admin/class-codematrix-b2b-admin.php:5880 |
| `b2bking_tools_page_content()` | public | 5893 | 2 | admin/class-codematrix-b2b-admin.php:5893<br>includes/class-codematrix-b2b.php:844 |
| `b2bking_display_modules_cards()` | public | 5906 | 2 | admin/class-codematrix-b2b-admin.php:5906<br>admin/class-codematrix-b2b-admin.php:6024 |
| `profeatures_page_content()` | public | 6006 | 5 | admin/class-codematrix-b2b-admin.php:5730<br>admin/class-codematrix-b2b-admin.php:6006<br>admin/class-codematrix-b2b-admin.php:8744<br>admin/class-codematrix-b2b-admin.php:8747<br>includes/class-codematrix-b2b.php:848 |
| `b2bking_profeatures_page_content()` (deprecated wrapper) | public | 8746 | 1 | admin/class-codematrix-b2b-admin.php:8746 |
| `reports_page_content()` | public | 6034 | 5 | admin/class-codematrix-b2b-admin.php:5651<br>admin/class-codematrix-b2b-admin.php:6034<br>admin/class-codematrix-b2b-admin.php:8681<br>admin/class-codematrix-b2b-admin.php:8684<br>includes/class-codematrix-b2b.php:846 |
| `b2bking_reports_page_content()` (deprecated wrapper) | public | 8683 | 1 | admin/class-codematrix-b2b-admin.php:8683 |
| `groups_page_content()` | public | 6378 | 5 | admin/class-codematrix-b2b-admin.php:5640<br>admin/class-codematrix-b2b-admin.php:6378<br>admin/class-codematrix-b2b-admin.php:8672<br>admin/class-codematrix-b2b-admin.php:8675<br>includes/class-codematrix-b2b.php:828 |
| `b2bking_groups_page_content()` (deprecated wrapper) | public | 8674 | 1 | admin/class-codematrix-b2b-admin.php:8674 |
| `b2c_users_page_content()` | public | 6441 | 5 | admin/class-codematrix-b2b-admin.php:5663<br>admin/class-codematrix-b2b-admin.php:6441<br>admin/class-codematrix-b2b-admin.php:8690<br>admin/class-codematrix-b2b-admin.php:8693<br>includes/class-codematrix-b2b.php:830 |
| `b2bking_b2c_users_page_content()` (deprecated wrapper) | public | 8692 | 1 | admin/class-codematrix-b2b-admin.php:8692 |
| `logged_out_users_page_content()` | public | 6595 | 5 | admin/class-codematrix-b2b-admin.php:5674<br>admin/class-codematrix-b2b-admin.php:6595<br>admin/class-codematrix-b2b-admin.php:8699<br>admin/class-codematrix-b2b-admin.php:8702<br>includes/class-codematrix-b2b.php:832 |
| `b2bking_logged_out_users_page_content()` (deprecated wrapper) | public | 8701 | 1 | admin/class-codematrix-b2b-admin.php:8701 |
| `show_plugin_post_type_header_bar()` | public | 6784 | 4 | admin/class-codematrix-b2b-admin.php:143<br>admin/class-codematrix-b2b-admin.php:6784<br>admin/class-codematrix-b2b-admin.php:8816<br>admin/class-codematrix-b2b-admin.php:8819 |
| `b2bking_show_header_bar_b2bking_posts()` (deprecated wrapper) | public | 8818 | 1 | admin/class-codematrix-b2b-admin.php:8818 |
| `orderform_page_content()` | public | 6817 | 5 | admin/class-codematrix-b2b-admin.php:5696<br>admin/class-codematrix-b2b-admin.php:6817<br>admin/class-codematrix-b2b-admin.php:8717<br>admin/class-codematrix-b2b-admin.php:8720<br>includes/class-codematrix-b2b.php:838 |
| `b2bking_orderform_page_content()` (deprecated wrapper) | public | 8719 | 1 | admin/class-codematrix-b2b-admin.php:8719 |
| `tieredpricing_page_content()` | public | 6838 | 5 | admin/class-codematrix-b2b-admin.php:5707<br>admin/class-codematrix-b2b-admin.php:6838<br>admin/class-codematrix-b2b-admin.php:8726<br>admin/class-codematrix-b2b-admin.php:8729<br>includes/class-codematrix-b2b.php:840 |
| `b2bking_tieredpricing_page_content()` (deprecated wrapper) | public | 8728 | 1 | admin/class-codematrix-b2b-admin.php:8728 |
| `businessregistration_page_content()` | public | 6858 | 5 | admin/class-codematrix-b2b-admin.php:5719<br>admin/class-codematrix-b2b-admin.php:6858<br>admin/class-codematrix-b2b-admin.php:8735<br>admin/class-codematrix-b2b-admin.php:8738<br>includes/class-codematrix-b2b.php:842 |
| `b2bking_businessregistration_page_content()` (deprecated wrapper) | public | 8737 | 1 | admin/class-codematrix-b2b-admin.php:8737 |
| `customers_page_content()` | public | 6878 | 5 | admin/class-codematrix-b2b-admin.php:5629<br>admin/class-codematrix-b2b-admin.php:6878<br>admin/class-codematrix-b2b-admin.php:8663<br>admin/class-codematrix-b2b-admin.php:8666<br>includes/class-codematrix-b2b.php:836 |
| `b2bking_customers_page_content()` (deprecated wrapper) | public | 8665 | 1 | admin/class-codematrix-b2b-admin.php:8665 |
| `b2bking_render_crm_panel()` | public | 7133 | 3 | admin/class-codematrix-b2b-admin.php:4369<br>admin/class-codematrix-b2b-admin.php:7133<br>includes/class-codematrix-b2b.php:1444 |
| `dashboard_page_content()` | public | 7425 | 5 | admin/class-codematrix-b2b-admin.php:5607<br>admin/class-codematrix-b2b-admin.php:7425<br>admin/class-codematrix-b2b-admin.php:8654<br>admin/class-codematrix-b2b-admin.php:8657<br>includes/class-codematrix-b2b.php:834 |
| `b2bking_dashboard_page_content()` (deprecated wrapper) | public | 8656 | 1 | admin/class-codematrix-b2b-admin.php:8656 |
| `b2bking_get_dashboard_data()` | public | 7698 | 3 | admin/class-codematrix-b2b-admin.php:7438<br>admin/class-codematrix-b2b-admin.php:7698<br>includes/class-codematrix-b2b.php:801 |
| `append_custom_fields_to_billing_address()` | public | 7703 | 4 | admin/class-codematrix-b2b-admin.php:126<br>admin/class-codematrix-b2b-admin.php:7703<br>admin/class-codematrix-b2b-admin.php:8807<br>admin/class-codematrix-b2b-admin.php:8810 |
| `b2bking_admin_order_meta_billing()` (deprecated wrapper) | public | 8809 | 1 | admin/class-codematrix-b2b-admin.php:8809 |
| `plugin_dependencies()` | public | 8176 | 4 | admin/class-codematrix-b2b-admin.php:20<br>admin/class-codematrix-b2b-admin.php:8176<br>admin/class-codematrix-b2b-admin.php:8555<br>admin/class-codematrix-b2b-admin.php:8558 |
| `b2bking_plugin_dependencies()` (deprecated wrapper) | public | 8557 | 1 | admin/class-codematrix-b2b-admin.php:8557 |
| `b2bking_onboarding_notification()` | public | 8189 | 1 | admin/class-codematrix-b2b-admin.php:8189 |
| `quotefields_howto()` | public | 8203 | 4 | admin/class-codematrix-b2b-admin.php:9<br>admin/class-codematrix-b2b-admin.php:8203<br>admin/class-codematrix-b2b-admin.php:8564<br>admin/class-codematrix-b2b-admin.php:8567 |
| `b2bking_quotefields_howto()` (deprecated wrapper) | public | 8566 | 1 | admin/class-codematrix-b2b-admin.php:8566 |
| `groups_howto()` | public | 8220 | 4 | admin/class-codematrix-b2b-admin.php:8<br>admin/class-codematrix-b2b-admin.php:8220<br>admin/class-codematrix-b2b-admin.php:8573<br>admin/class-codematrix-b2b-admin.php:8576 |
| `b2bking_groups_howto()` (deprecated wrapper) | public | 8575 | 1 | admin/class-codematrix-b2b-admin.php:8575 |
| `conversations_howto()` | public | 8236 | 4 | admin/class-codematrix-b2b-admin.php:10<br>admin/class-codematrix-b2b-admin.php:8236<br>admin/class-codematrix-b2b-admin.php:8582<br>admin/class-codematrix-b2b-admin.php:8585 |
| `b2bking_conversations_howto()` (deprecated wrapper) | public | 8584 | 1 | admin/class-codematrix-b2b-admin.php:8584 |
| `offers_howto()` | public | 8252 | 4 | admin/class-codematrix-b2b-admin.php:11<br>admin/class-codematrix-b2b-admin.php:8252<br>admin/class-codematrix-b2b-admin.php:8591<br>admin/class-codematrix-b2b-admin.php:8594 |
| `b2bking_offers_howto()` (deprecated wrapper) | public | 8593 | 1 | admin/class-codematrix-b2b-admin.php:8593 |
| `rules_howto()` | public | 8268 | 4 | admin/class-codematrix-b2b-admin.php:12<br>admin/class-codematrix-b2b-admin.php:8268<br>admin/class-codematrix-b2b-admin.php:8600<br>admin/class-codematrix-b2b-admin.php:8603 |
| `b2bking_rules_howto()` (deprecated wrapper) | public | 8602 | 1 | admin/class-codematrix-b2b-admin.php:8602 |
| `roles_howto()` | public | 8284 | 4 | admin/class-codematrix-b2b-admin.php:13<br>admin/class-codematrix-b2b-admin.php:8284<br>admin/class-codematrix-b2b-admin.php:8609<br>admin/class-codematrix-b2b-admin.php:8612 |
| `b2bking_roles_howto()` (deprecated wrapper) | public | 8611 | 1 | admin/class-codematrix-b2b-admin.php:8611 |
| `fields_howto()` | public | 8300 | 4 | admin/class-codematrix-b2b-admin.php:14<br>admin/class-codematrix-b2b-admin.php:8300<br>admin/class-codematrix-b2b-admin.php:8618<br>admin/class-codematrix-b2b-admin.php:8621 |
| `b2bking_fields_howto()` (deprecated wrapper) | public | 8620 | 1 | admin/class-codematrix-b2b-admin.php:8620 |
| `customers_howto()` | public | 8316 | 4 | admin/class-codematrix-b2b-admin.php:15<br>admin/class-codematrix-b2b-admin.php:8316<br>admin/class-codematrix-b2b-admin.php:8627<br>admin/class-codematrix-b2b-admin.php:8630 |
| `b2bking_customers_howto()` (deprecated wrapper) | public | 8629 | 1 | admin/class-codematrix-b2b-admin.php:8629 |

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

# PHP method cross-reference: legacy identifiers

**Дата:** 3 декабря 2026 года.  
**Ветка:** `main`.  
**Scope:** 12 собственных class files; 174 public legacy method names остаются доступными: 87 исходных legacy declarations и 87 deprecated compatibility wrappers. Восемьдесят семь новых CodeMatrix method declarations отражены отдельно. Глобальные функции `b2bking()` и `b2bking_limit_groups_number_text()` исключены.  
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
| `register_post_type_custom_role()` | public | 168 | 5 | admin/class-codematrix-b2b-admin.php:84<br>admin/class-codematrix-b2b-admin.php:168<br>admin/class-codematrix-b2b-admin.php:8384<br>admin/class-codematrix-b2b-admin.php:8387<br>includes/class-codematrix-b2b-activator.php:20 |
| `b2bking_register_post_type_custom_role()` (deprecated wrapper) | public | 8386 | 1 | admin/class-codematrix-b2b-admin.php:8386 |
| `custom_role_metaboxes()` | public | 221 | 4 | admin/class-codematrix-b2b-admin.php:86<br>admin/class-codematrix-b2b-admin.php:221<br>admin/class-codematrix-b2b-admin.php:8339<br>admin/class-codematrix-b2b-admin.php:8342 |
| `b2bking_custom_role_metaboxes()` (deprecated wrapper) | public | 8341 | 1 | admin/class-codematrix-b2b-admin.php:8341 |
| `custom_role_settings_metabox_content()` | public | 236 | 4 | admin/class-codematrix-b2b-admin.php:227<br>admin/class-codematrix-b2b-admin.php:236<br>admin/class-codematrix-b2b-admin.php:8348<br>admin/class-codematrix-b2b-admin.php:8351 |
| `b2bking_custom_role_settings_metabox_content()` (deprecated wrapper) | public | 8350 | 1 | admin/class-codematrix-b2b-admin.php:8350 |
| `save_custom_role_metaboxes()` | public | 337 | 4 | admin/class-codematrix-b2b-admin.php:88<br>admin/class-codematrix-b2b-admin.php:337<br>admin/class-codematrix-b2b-admin.php:8357<br>admin/class-codematrix-b2b-admin.php:8360 |
| `b2bking_save_custom_role_metaboxes()` (deprecated wrapper) | public | 8359 | 1 | admin/class-codematrix-b2b-admin.php:8359 |
| `add_columns_custom_role_menu()` | public | 381 | 4 | admin/class-codematrix-b2b-admin.php:90<br>admin/class-codematrix-b2b-admin.php:381<br>admin/class-codematrix-b2b-admin.php:8393<br>admin/class-codematrix-b2b-admin.php:8396 |
| `b2bking_add_columns_custom_role_menu()` (deprecated wrapper) | public | 8395 | 1 | admin/class-codematrix-b2b-admin.php:8395 |
| `columns_custom_role_data()` | public | 401 | 4 | admin/class-codematrix-b2b-admin.php:92<br>admin/class-codematrix-b2b-admin.php:401<br>admin/class-codematrix-b2b-admin.php:8402<br>admin/class-codematrix-b2b-admin.php:8405 |
| `b2bking_columns_custom_role_data()` (deprecated wrapper) | public | 8404 | 1 | admin/class-codematrix-b2b-admin.php:8404 |
| `b2bking_register_post_type_custom_field()` | public | 451 | 1 | admin/class-codematrix-b2b-admin.php:451 |
| `b2bking_custom_field_metaboxes()` | public | 504 | 1 | admin/class-codematrix-b2b-admin.php:504 |
| `b2bking_custom_field_settings_metabox_content()` | public | 526 | 2 | admin/class-codematrix-b2b-admin.php:510<br>admin/class-codematrix-b2b-admin.php:526 |
| `b2bking_custom_field_billing_connection_metabox_content()` | public | 706 | 2 | admin/class-codematrix-b2b-admin.php:518<br>admin/class-codematrix-b2b-admin.php:706 |
| `b2bking_save_custom_field_metaboxes()` | public | 876 | 1 | admin/class-codematrix-b2b-admin.php:876 |
| `b2bking_add_columns_custom_field_menu()` | public | 991 | 1 | admin/class-codematrix-b2b-admin.php:991 |
| `b2bking_columns_custom_field_data()` | public | 1012 | 1 | admin/class-codematrix-b2b-admin.php:1012 |
| `register_post_type_customer_groups()` | public | 1074 | 5 | admin/class-codematrix-b2b-admin.php:60<br>admin/class-codematrix-b2b-admin.php:1074<br>admin/class-codematrix-b2b-admin.php:8753<br>admin/class-codematrix-b2b-admin.php:8756<br>includes/class-codematrix-b2b-activator.php:18 |
| `b2bking_register_post_type_customer_groups()` (deprecated wrapper) | public | 8755 | 1 | admin/class-codematrix-b2b-admin.php:8755 |
| `groups_metaboxes()` | public | 1127 | 4 | admin/class-codematrix-b2b-admin.php:62<br>admin/class-codematrix-b2b-admin.php:1127<br>admin/class-codematrix-b2b-admin.php:1160<br>admin/class-codematrix-b2b-admin.php:1162 |
| `b2bking_groups_metaboxes()` (deprecated wrapper) | public | 1161 | 1 | admin/class-codematrix-b2b-admin.php:1161 |
| `group_payment_shipping_metabox_content()` | public | 1166 | 4 | admin/class-codematrix-b2b-admin.php:1133<br>admin/class-codematrix-b2b-admin.php:1166<br>admin/class-codematrix-b2b-admin.php:1305<br>admin/class-codematrix-b2b-admin.php:1307 |
| `b2bking_group_payment_shipping_metabox_content()` (deprecated wrapper) | public | 1306 | 1 | admin/class-codematrix-b2b-admin.php:1306 |
| `group_users_metabox_content()` | public | 1311 | 4 | admin/class-codematrix-b2b-admin.php:1143<br>admin/class-codematrix-b2b-admin.php:1311<br>admin/class-codematrix-b2b-admin.php:1348<br>admin/class-codematrix-b2b-admin.php:1350 |
| `b2bking_group_users_metabox_content()` (deprecated wrapper) | public | 1349 | 1 | admin/class-codematrix-b2b-admin.php:1349 |
| `group_rules_metabox_content()` | public | 1354 | 4 | admin/class-codematrix-b2b-admin.php:1151<br>admin/class-codematrix-b2b-admin.php:1354<br>admin/class-codematrix-b2b-admin.php:1536<br>admin/class-codematrix-b2b-admin.php:1538 |
| `b2bking_group_rules_metabox_content()` (deprecated wrapper) | public | 1537 | 1 | admin/class-codematrix-b2b-admin.php:1537 |
| `save_groups_metaboxes()` | public | 1542 | 4 | admin/class-codematrix-b2b-admin.php:64<br>admin/class-codematrix-b2b-admin.php:1542<br>admin/class-codematrix-b2b-admin.php:1673<br>admin/class-codematrix-b2b-admin.php:1675 |
| `b2bking_save_groups_metaboxes()` (deprecated wrapper) | public | 1674 | 1 | admin/class-codematrix-b2b-admin.php:1674 |
| `register_post_type_dynamic_rules()` | public | 1679 | 5 | admin/class-codematrix-b2b-admin.php:72<br>admin/class-codematrix-b2b-admin.php:1679<br>admin/class-codematrix-b2b-admin.php:8762<br>admin/class-codematrix-b2b-admin.php:8765<br>includes/class-codematrix-b2b-activator.php:19 |
| `b2bking_register_post_type_dynamic_rules()` (deprecated wrapper) | public | 8764 | 1 | admin/class-codematrix-b2b-admin.php:8764 |
| `rules_metaboxes()` | public | 1732 | 4 | admin/class-codematrix-b2b-admin.php:74<br>admin/class-codematrix-b2b-admin.php:1732<br>admin/class-codematrix-b2b-admin.php:8366<br>admin/class-codematrix-b2b-admin.php:8369 |
| `b2bking_rules_metaboxes()` (deprecated wrapper) | public | 8368 | 1 | admin/class-codematrix-b2b-admin.php:8368 |
| `rule_details_metabox_content()` | public | 1756 | 4 | admin/class-codematrix-b2b-admin.php:1738<br>admin/class-codematrix-b2b-admin.php:1749<br>admin/class-codematrix-b2b-admin.php:1752<br>admin/class-codematrix-b2b-admin.php:1756 |
| `b2bking_rule_details_metabox_content()` (deprecated wrapper) | public | 1751 | 1 | admin/class-codematrix-b2b-admin.php:1751 |
| `b2bking_calculate_rule_numbers_database()` | public | 2361 | 6 | admin/class-codematrix-b2b-admin.php:54<br>admin/class-codematrix-b2b-admin.php:2361<br>admin/class-codematrix-b2b-admin.php:3122<br>includes/class-codematrix-b2b-global-helper.php:2581<br>includes/class-codematrix-b2b.php:304<br>includes/class-codematrix-b2b.php:1993 |
| `save_rules_metaboxes()` | public | 2944 | 4 | admin/class-codematrix-b2b-admin.php:76<br>admin/class-codematrix-b2b-admin.php:2944<br>admin/class-codematrix-b2b-admin.php:8375<br>admin/class-codematrix-b2b-admin.php:8378 |
| `b2bking_save_rules_metaboxes()` (deprecated wrapper) | public | 8377 | 1 | admin/class-codematrix-b2b-admin.php:8377 |
| `b2bking_register_post_type_offer()` | public | 3127 | 1 | admin/class-codematrix-b2b-admin.php:3127 |
| `b2bking_offers_metaboxes()` | public | 3179 | 1 | admin/class-codematrix-b2b-admin.php:3179 |
| `offer_details_metabox_content()` | public | 3210 | 4 | admin/class-codematrix-b2b-admin.php:3193<br>admin/class-codematrix-b2b-admin.php:3210<br>admin/class-codematrix-b2b-admin.php:3315<br>admin/class-codematrix-b2b-admin.php:3318 |
| `b2bking_offer_details_metabox_content()` (deprecated wrapper) | public | 3317 | 1 | admin/class-codematrix-b2b-admin.php:3317 |
| `offer_customtext_metabox_content()` | public | 3321 | 4 | admin/class-codematrix-b2b-admin.php:3201<br>admin/class-codematrix-b2b-admin.php:3321<br>admin/class-codematrix-b2b-admin.php:3344<br>admin/class-codematrix-b2b-admin.php:3347 |
| `b2bking_offer_customtext_metabox_content()` (deprecated wrapper) | public | 3346 | 1 | admin/class-codematrix-b2b-admin.php:3346 |
| `b2bking_save_offers_metaboxes()` | public | 3351 | 1 | admin/class-codematrix-b2b-admin.php:3351 |
| `offer_access_metabox_content()` | public | 3408 | 4 | admin/class-codematrix-b2b-admin.php:3185<br>admin/class-codematrix-b2b-admin.php:3408<br>admin/class-codematrix-b2b-admin.php:3482<br>admin/class-codematrix-b2b-admin.php:3485 |
| `b2bking_offer_access_metabox_content()` (deprecated wrapper) | public | 3484 | 1 | admin/class-codematrix-b2b-admin.php:3484 |
| `b2bking_register_post_type_conversation()` | public | 3489 | 1 | admin/class-codematrix-b2b-admin.php:3489 |
| `b2bking_conversations_metaboxes()` | public | 3541 | 1 | admin/class-codematrix-b2b-admin.php:3541 |
| `b2bking_conversation_details_metabox_content()` | public | 3564 | 2 | admin/class-codematrix-b2b-admin.php:3547<br>admin/class-codematrix-b2b-admin.php:3564 |
| `b2bking_conversation_messaging_metabox_content()` | public | 3609 | 2 | admin/class-codematrix-b2b-admin.php:3555<br>admin/class-codematrix-b2b-admin.php:3609 |
| `b2bking_save_conversations_metaboxes()` | public | 3670 | 1 | admin/class-codematrix-b2b-admin.php:3670 |
| `b2bking_add_columns_offer_menu()` | public | 3727 | 1 | admin/class-codematrix-b2b-admin.php:3727 |
| `b2bking_columns_offer_data()` | public | 3745 | 1 | admin/class-codematrix-b2b-admin.php:3745 |
| `b2bking_hide_offer_post()` | public | 3773 | 1 | admin/class-codematrix-b2b-admin.php:3773 |
| `add_columns_group_menu()` | public | 3780 | 4 | admin/class-codematrix-b2b-admin.php:66<br>admin/class-codematrix-b2b-admin.php:3780<br>admin/class-codematrix-b2b-admin.php:8771<br>admin/class-codematrix-b2b-admin.php:8774 |
| `b2bking_add_columns_group_menu()` (deprecated wrapper) | public | 8773 | 1 | admin/class-codematrix-b2b-admin.php:8773 |
| `columns_group_data()` | public | 3797 | 4 | admin/class-codematrix-b2b-admin.php:68<br>admin/class-codematrix-b2b-admin.php:3797<br>admin/class-codematrix-b2b-admin.php:8780<br>admin/class-codematrix-b2b-admin.php:8783 |
| `b2bking_columns_group_data()` (deprecated wrapper) | public | 8782 | 1 | admin/class-codematrix-b2b-admin.php:8782 |
| `add_columns_rule_menu()` | public | 3815 | 4 | admin/class-codematrix-b2b-admin.php:78<br>admin/class-codematrix-b2b-admin.php:3815<br>admin/class-codematrix-b2b-admin.php:8789<br>admin/class-codematrix-b2b-admin.php:8792 |
| `b2bking_add_columns_rule_menu()` (deprecated wrapper) | public | 8791 | 1 | admin/class-codematrix-b2b-admin.php:8791 |
| `columns_rule_data()` | public | 3838 | 4 | admin/class-codematrix-b2b-admin.php:80<br>admin/class-codematrix-b2b-admin.php:3838<br>admin/class-codematrix-b2b-admin.php:8798<br>admin/class-codematrix-b2b-admin.php:8801 |
| `b2bking_columns_rule_data()` (deprecated wrapper) | public | 8800 | 1 | admin/class-codematrix-b2b-admin.php:8800 |
| `b2bking_add_columns_conversation_menu()` | public | 4046 | 1 | admin/class-codematrix-b2b-admin.php:4046 |
| `show_user_meta_profile()` | public | 4068 | 6 | admin/class-codematrix-b2b-admin.php:97<br>admin/class-codematrix-b2b-admin.php:98<br>admin/class-codematrix-b2b-admin.php:99<br>admin/class-codematrix-b2b-admin.php:4068<br>admin/class-codematrix-b2b-admin.php:8411<br>admin/class-codematrix-b2b-admin.php:8414 |
| `b2bking_show_user_meta_profile()` (deprecated wrapper) | public | 8413 | 1 | admin/class-codematrix-b2b-admin.php:8413 |
| `save_user_meta_customer_group()` | public | 4603 | 6 | admin/class-codematrix-b2b-admin.php:101<br>admin/class-codematrix-b2b-admin.php:102<br>admin/class-codematrix-b2b-admin.php:103<br>admin/class-codematrix-b2b-admin.php:4603<br>admin/class-codematrix-b2b-admin.php:8420<br>admin/class-codematrix-b2b-admin.php:8423 |
| `b2bking_save_user_meta_customer_group()` (deprecated wrapper) | public | 8422 | 1 | admin/class-codematrix-b2b-admin.php:8422 |
| `add_columns_user_table()` | public | 4704 | 4 | admin/class-codematrix-b2b-admin.php:105<br>admin/class-codematrix-b2b-admin.php:4704<br>admin/class-codematrix-b2b-admin.php:8429<br>admin/class-codematrix-b2b-admin.php:8432 |
| `b2bking_add_columns_user_table()` (deprecated wrapper) | public | 8431 | 1 | admin/class-codematrix-b2b-admin.php:8431 |
| `retrieve_group_column_contents_users_table()` | public | 4709 | 4 | admin/class-codematrix-b2b-admin.php:107<br>admin/class-codematrix-b2b-admin.php:4709<br>admin/class-codematrix-b2b-admin.php:8438<br>admin/class-codematrix-b2b-admin.php:8441 |
| `b2bking_retrieve_group_column_contents_users_table()` (deprecated wrapper) | public | 8440 | 1 | admin/class-codematrix-b2b-admin.php:8440 |
| `enable_visibility_settings_add_category()` | public | 4759 | 4 | admin/class-codematrix-b2b-admin.php:111<br>admin/class-codematrix-b2b-admin.php:4759<br>admin/class-codematrix-b2b-admin.php:8447<br>admin/class-codematrix-b2b-admin.php:8450 |
| `b2bking_enable_visibility_settings_add_category()` (deprecated wrapper) | public | 8449 | 1 | admin/class-codematrix-b2b-admin.php:8449 |
| `enable_visibility_settings_edit_category()` | public | 4833 | 4 | admin/class-codematrix-b2b-admin.php:113<br>admin/class-codematrix-b2b-admin.php:4833<br>admin/class-codematrix-b2b-admin.php:8456<br>admin/class-codematrix-b2b-admin.php:8459 |
| `b2bking_enable_visibility_settings_edit_category()` (deprecated wrapper) | public | 8458 | 1 | admin/class-codematrix-b2b-admin.php:8458 |
| `save_category_visibility_meta_settings()` | public | 4931 | 5 | admin/class-codematrix-b2b-admin.php:115<br>admin/class-codematrix-b2b-admin.php:116<br>admin/class-codematrix-b2b-admin.php:4931<br>admin/class-codematrix-b2b-admin.php:8465<br>admin/class-codematrix-b2b-admin.php:8468 |
| `b2bking_save_category_visibility_meta_settings()` (deprecated wrapper) | public | 8467 | 1 | admin/class-codematrix-b2b-admin.php:8467 |
| `product_visibility_metabox()` | public | 4986 | 4 | admin/class-codematrix-b2b-admin.php:120<br>admin/class-codematrix-b2b-admin.php:4986<br>admin/class-codematrix-b2b-admin.php:8474<br>admin/class-codematrix-b2b-admin.php:8477 |
| `b2bking_product_visibility_metabox()` (deprecated wrapper) | public | 8476 | 2 | admin/class-codematrix-b2b-admin.php:4990<br>admin/class-codematrix-b2b-admin.php:8476 |
| `product_dynamic_rules_metabox_content()` | public | 5010 | 4 | admin/class-codematrix-b2b-admin.php:5001<br>admin/class-codematrix-b2b-admin.php:5010<br>admin/class-codematrix-b2b-admin.php:8483<br>admin/class-codematrix-b2b-admin.php:8486 |
| `b2bking_product_dynamic_rules_metabox_content()` (deprecated wrapper) | public | 8485 | 1 | admin/class-codematrix-b2b-admin.php:8485 |
| `product_visibility_metabox_content()` | public | 5209 | 4 | admin/class-codematrix-b2b-admin.php:4992<br>admin/class-codematrix-b2b-admin.php:5209<br>admin/class-codematrix-b2b-admin.php:8492<br>admin/class-codematrix-b2b-admin.php:8495 |
| `b2bking_product_visibility_metabox_content()` (deprecated wrapper) | public | 8494 | 1 | admin/class-codematrix-b2b-admin.php:8494 |
| `product_visibility_meta_update()` | public | 5224 | 4 | admin/class-codematrix-b2b-admin.php:122<br>admin/class-codematrix-b2b-admin.php:5224<br>admin/class-codematrix-b2b-admin.php:8501<br>admin/class-codematrix-b2b-admin.php:8504 |
| `b2bking_product_visibility_meta_update()` (deprecated wrapper) | public | 8503 | 1 | admin/class-codematrix-b2b-admin.php:8503 |
| `individual_product_pricing_data_save()` | public | 5290 | 4 | admin/class-codematrix-b2b-admin.php:137<br>admin/class-codematrix-b2b-admin.php:5290<br>admin/class-codematrix-b2b-admin.php:8510<br>admin/class-codematrix-b2b-admin.php:8513 |
| `b2bking_individual_product_pricing_data_save()` (deprecated wrapper) | public | 8512 | 1 | admin/class-codematrix-b2b-admin.php:8512 |
| `additional_panel_in_product_page()` | public | 5353 | 4 | admin/class-codematrix-b2b-admin.php:129<br>admin/class-codematrix-b2b-admin.php:5353<br>admin/class-codematrix-b2b-admin.php:8519<br>admin/class-codematrix-b2b-admin.php:8522 |
| `b2bking_additional_panel_in_product_page()` (deprecated wrapper) | public | 8521 | 1 | admin/class-codematrix-b2b-admin.php:8521 |
| `additional_panel_in_product_page_content()` | public | 5362 | 4 | admin/class-codematrix-b2b-admin.php:130<br>admin/class-codematrix-b2b-admin.php:5362<br>admin/class-codematrix-b2b-admin.php:8528<br>admin/class-codematrix-b2b-admin.php:8531 |
| `b2bking_additional_panel_in_product_page_content()` (deprecated wrapper) | public | 8530 | 1 | admin/class-codematrix-b2b-admin.php:8530 |
| `additional_panel_product_save()` | public | 5382 | 4 | admin/class-codematrix-b2b-admin.php:132<br>admin/class-codematrix-b2b-admin.php:5382<br>admin/class-codematrix-b2b-admin.php:8537<br>admin/class-codematrix-b2b-admin.php:8540 |
| `b2bking_additional_panel_product_save()` (deprecated wrapper) | public | 8539 | 1 | admin/class-codematrix-b2b-admin.php:8539 |
| `settings_page()` | public | 5588 | 4 | admin/class-codematrix-b2b-admin.php:160<br>admin/class-codematrix-b2b-admin.php:5588<br>admin/class-codematrix-b2b-admin.php:8636<br>admin/class-codematrix-b2b-admin.php:8639 |
| `b2bking_settings_page()` (deprecated wrapper) | public | 8638 | 1 | admin/class-codematrix-b2b-admin.php:8638 |
| `add_plugin_action_links()` | public | 5767 | 4 | admin/class-codematrix-b2b-admin.php:5741<br>admin/class-codematrix-b2b-admin.php:5767<br>admin/class-codematrix-b2b-admin.php:8834<br>admin/class-codematrix-b2b-admin.php:8837 |
| `b2bking_action_links()` (deprecated wrapper) | public | 8836 | 1 | admin/class-codematrix-b2b-admin.php:8836 |
| `register_settings()` | public | 5786 | 4 | admin/class-codematrix-b2b-admin.php:158<br>admin/class-codematrix-b2b-admin.php:5786<br>admin/class-codematrix-b2b-admin.php:8825<br>admin/class-codematrix-b2b-admin.php:8828 |
| `b2bking_settings_init()` (deprecated wrapper) | public | 8827 | 1 | admin/class-codematrix-b2b-admin.php:8827 |
| `settings_page_content()` | public | 5797 | 4 | admin/class-codematrix-b2b-admin.php:5594<br>admin/class-codematrix-b2b-admin.php:5797<br>admin/class-codematrix-b2b-admin.php:8645<br>admin/class-codematrix-b2b-admin.php:8648 |
| `b2bking_settings_page_content()` (deprecated wrapper) | public | 8647 | 1 | admin/class-codematrix-b2b-admin.php:8647 |
| `maybe_redirect_to_welcome_page()` | public | 5811 | 4 | admin/class-codematrix-b2b-admin.php:17<br>admin/class-codematrix-b2b-admin.php:5811<br>admin/class-codematrix-b2b-admin.php:8546<br>admin/class-codematrix-b2b-admin.php:8549 |
| `b2bking_maybe_redirect_to_welcome_page()` (deprecated wrapper) | public | 8548 | 1 | admin/class-codematrix-b2b-admin.php:8548 |
| `welcome_page_content()` | public | 5850 | 4 | admin/class-codematrix-b2b-admin.php:5685<br>admin/class-codematrix-b2b-admin.php:5850<br>admin/class-codematrix-b2b-admin.php:8708<br>admin/class-codematrix-b2b-admin.php:8711 |
| `b2bking_welcome_page_content()` (deprecated wrapper) | public | 8710 | 1 | admin/class-codematrix-b2b-admin.php:8710 |
| `b2bking_offers_page_content()` | public | 5854 | 1 | admin/class-codematrix-b2b-admin.php:5854 |
| `b2bking_fields_page_content()` | public | 5867 | 1 | admin/class-codematrix-b2b-admin.php:5867 |
| `b2bking_conversations_page_content()` | public | 5880 | 1 | admin/class-codematrix-b2b-admin.php:5880 |
| `b2bking_tools_page_content()` | public | 5893 | 2 | admin/class-codematrix-b2b-admin.php:5893<br>includes/class-codematrix-b2b.php:844 |
| `b2bking_display_modules_cards()` | public | 5906 | 2 | admin/class-codematrix-b2b-admin.php:5906<br>admin/class-codematrix-b2b-admin.php:6024 |
| `profeatures_page_content()` | public | 6006 | 5 | admin/class-codematrix-b2b-admin.php:5730<br>admin/class-codematrix-b2b-admin.php:6006<br>admin/class-codematrix-b2b-admin.php:8744<br>admin/class-codematrix-b2b-admin.php:8747<br>includes/class-codematrix-b2b.php:848 |
| `b2bking_profeatures_page_content()` (deprecated wrapper) | public | 8746 | 1 | admin/class-codematrix-b2b-admin.php:8746 |
| `reports_page_content()` | public | 6034 | 5 | admin/class-codematrix-b2b-admin.php:5651<br>admin/class-codematrix-b2b-admin.php:6034<br>admin/class-codematrix-b2b-admin.php:8681<br>admin/class-codematrix-b2b-admin.php:8684<br>includes/class-codematrix-b2b.php:846 |
| `b2bking_reports_page_content()` (deprecated wrapper) | public | 8683 | 1 | admin/class-codematrix-b2b-admin.php:8683 |
| `groups_page_content()` | public | 6378 | 5 | admin/class-codematrix-b2b-admin.php:5640<br>admin/class-codematrix-b2b-admin.php:6378<br>admin/class-codematrix-b2b-admin.php:8672<br>admin/class-codematrix-b2b-admin.php:8675<br>includes/class-codematrix-b2b.php:828 |
| `b2bking_groups_page_content()` (deprecated wrapper) | public | 8674 | 1 | admin/class-codematrix-b2b-admin.php:8674 |
| `b2c_users_page_content()` | public | 6441 | 5 | admin/class-codematrix-b2b-admin.php:5663<br>admin/class-codematrix-b2b-admin.php:6441<br>admin/class-codematrix-b2b-admin.php:8690<br>admin/class-codematrix-b2b-admin.php:8693<br>includes/class-codematrix-b2b.php:830 |
| `b2bking_b2c_users_page_content()` (deprecated wrapper) | public | 8692 | 1 | admin/class-codematrix-b2b-admin.php:8692 |
| `logged_out_users_page_content()` | public | 6595 | 5 | admin/class-codematrix-b2b-admin.php:5674<br>admin/class-codematrix-b2b-admin.php:6595<br>admin/class-codematrix-b2b-admin.php:8699<br>admin/class-codematrix-b2b-admin.php:8702<br>includes/class-codematrix-b2b.php:832 |
| `b2bking_logged_out_users_page_content()` (deprecated wrapper) | public | 8701 | 1 | admin/class-codematrix-b2b-admin.php:8701 |
| `show_plugin_post_type_header_bar()` | public | 6784 | 4 | admin/class-codematrix-b2b-admin.php:143<br>admin/class-codematrix-b2b-admin.php:6784<br>admin/class-codematrix-b2b-admin.php:8816<br>admin/class-codematrix-b2b-admin.php:8819 |
| `b2bking_show_header_bar_b2bking_posts()` (deprecated wrapper) | public | 8818 | 1 | admin/class-codematrix-b2b-admin.php:8818 |
| `orderform_page_content()` | public | 6817 | 5 | admin/class-codematrix-b2b-admin.php:5696<br>admin/class-codematrix-b2b-admin.php:6817<br>admin/class-codematrix-b2b-admin.php:8717<br>admin/class-codematrix-b2b-admin.php:8720<br>includes/class-codematrix-b2b.php:838 |
| `b2bking_orderform_page_content()` (deprecated wrapper) | public | 8719 | 1 | admin/class-codematrix-b2b-admin.php:8719 |
| `tieredpricing_page_content()` | public | 6838 | 5 | admin/class-codematrix-b2b-admin.php:5707<br>admin/class-codematrix-b2b-admin.php:6838<br>admin/class-codematrix-b2b-admin.php:8726<br>admin/class-codematrix-b2b-admin.php:8729<br>includes/class-codematrix-b2b.php:840 |
| `b2bking_tieredpricing_page_content()` (deprecated wrapper) | public | 8728 | 1 | admin/class-codematrix-b2b-admin.php:8728 |
| `businessregistration_page_content()` | public | 6858 | 5 | admin/class-codematrix-b2b-admin.php:5719<br>admin/class-codematrix-b2b-admin.php:6858<br>admin/class-codematrix-b2b-admin.php:8735<br>admin/class-codematrix-b2b-admin.php:8738<br>includes/class-codematrix-b2b.php:842 |
| `b2bking_businessregistration_page_content()` (deprecated wrapper) | public | 8737 | 1 | admin/class-codematrix-b2b-admin.php:8737 |
| `customers_page_content()` | public | 6878 | 5 | admin/class-codematrix-b2b-admin.php:5629<br>admin/class-codematrix-b2b-admin.php:6878<br>admin/class-codematrix-b2b-admin.php:8663<br>admin/class-codematrix-b2b-admin.php:8666<br>includes/class-codematrix-b2b.php:836 |
| `b2bking_customers_page_content()` (deprecated wrapper) | public | 8665 | 1 | admin/class-codematrix-b2b-admin.php:8665 |
| `b2bking_render_crm_panel()` | public | 7133 | 3 | admin/class-codematrix-b2b-admin.php:4369<br>admin/class-codematrix-b2b-admin.php:7133<br>includes/class-codematrix-b2b.php:1444 |
| `dashboard_page_content()` | public | 7425 | 5 | admin/class-codematrix-b2b-admin.php:5607<br>admin/class-codematrix-b2b-admin.php:7425<br>admin/class-codematrix-b2b-admin.php:8654<br>admin/class-codematrix-b2b-admin.php:8657<br>includes/class-codematrix-b2b.php:834 |
| `b2bking_dashboard_page_content()` (deprecated wrapper) | public | 8656 | 1 | admin/class-codematrix-b2b-admin.php:8656 |
| `b2bking_get_dashboard_data()` | public | 7698 | 3 | admin/class-codematrix-b2b-admin.php:7438<br>admin/class-codematrix-b2b-admin.php:7698<br>includes/class-codematrix-b2b.php:801 |
| `append_custom_fields_to_billing_address()` | public | 7703 | 4 | admin/class-codematrix-b2b-admin.php:126<br>admin/class-codematrix-b2b-admin.php:7703<br>admin/class-codematrix-b2b-admin.php:8807<br>admin/class-codematrix-b2b-admin.php:8810 |
| `b2bking_admin_order_meta_billing()` (deprecated wrapper) | public | 8809 | 1 | admin/class-codematrix-b2b-admin.php:8809 |
| `plugin_dependencies()` | public | 8176 | 4 | admin/class-codematrix-b2b-admin.php:20<br>admin/class-codematrix-b2b-admin.php:8176<br>admin/class-codematrix-b2b-admin.php:8555<br>admin/class-codematrix-b2b-admin.php:8558 |
| `b2bking_plugin_dependencies()` (deprecated wrapper) | public | 8557 | 1 | admin/class-codematrix-b2b-admin.php:8557 |
| `b2bking_onboarding_notification()` | public | 8189 | 1 | admin/class-codematrix-b2b-admin.php:8189 |
| `quotefields_howto()` | public | 8203 | 4 | admin/class-codematrix-b2b-admin.php:9<br>admin/class-codematrix-b2b-admin.php:8203<br>admin/class-codematrix-b2b-admin.php:8564<br>admin/class-codematrix-b2b-admin.php:8567 |
| `b2bking_quotefields_howto()` (deprecated wrapper) | public | 8566 | 1 | admin/class-codematrix-b2b-admin.php:8566 |
| `groups_howto()` | public | 8220 | 4 | admin/class-codematrix-b2b-admin.php:8<br>admin/class-codematrix-b2b-admin.php:8220<br>admin/class-codematrix-b2b-admin.php:8573<br>admin/class-codematrix-b2b-admin.php:8576 |
| `b2bking_groups_howto()` (deprecated wrapper) | public | 8575 | 1 | admin/class-codematrix-b2b-admin.php:8575 |
| `conversations_howto()` | public | 8236 | 4 | admin/class-codematrix-b2b-admin.php:10<br>admin/class-codematrix-b2b-admin.php:8236<br>admin/class-codematrix-b2b-admin.php:8582<br>admin/class-codematrix-b2b-admin.php:8585 |
| `b2bking_conversations_howto()` (deprecated wrapper) | public | 8584 | 1 | admin/class-codematrix-b2b-admin.php:8584 |
| `offers_howto()` | public | 8252 | 4 | admin/class-codematrix-b2b-admin.php:11<br>admin/class-codematrix-b2b-admin.php:8252<br>admin/class-codematrix-b2b-admin.php:8591<br>admin/class-codematrix-b2b-admin.php:8594 |
| `b2bking_offers_howto()` (deprecated wrapper) | public | 8593 | 1 | admin/class-codematrix-b2b-admin.php:8593 |
| `rules_howto()` | public | 8268 | 4 | admin/class-codematrix-b2b-admin.php:12<br>admin/class-codematrix-b2b-admin.php:8268<br>admin/class-codematrix-b2b-admin.php:8600<br>admin/class-codematrix-b2b-admin.php:8603 |
| `b2bking_rules_howto()` (deprecated wrapper) | public | 8602 | 1 | admin/class-codematrix-b2b-admin.php:8602 |
| `roles_howto()` | public | 8284 | 4 | admin/class-codematrix-b2b-admin.php:13<br>admin/class-codematrix-b2b-admin.php:8284<br>admin/class-codematrix-b2b-admin.php:8609<br>admin/class-codematrix-b2b-admin.php:8612 |
| `b2bking_roles_howto()` (deprecated wrapper) | public | 8611 | 1 | admin/class-codematrix-b2b-admin.php:8611 |
| `fields_howto()` | public | 8300 | 4 | admin/class-codematrix-b2b-admin.php:14<br>admin/class-codematrix-b2b-admin.php:8300<br>admin/class-codematrix-b2b-admin.php:8618<br>admin/class-codematrix-b2b-admin.php:8621 |
| `b2bking_fields_howto()` (deprecated wrapper) | public | 8620 | 1 | admin/class-codematrix-b2b-admin.php:8620 |
| `customers_howto()` | public | 8316 | 4 | admin/class-codematrix-b2b-admin.php:15<br>admin/class-codematrix-b2b-admin.php:8316<br>admin/class-codematrix-b2b-admin.php:8627<br>admin/class-codematrix-b2b-admin.php:8630 |
| `b2bking_customers_howto()` (deprecated wrapper) | public | 8629 | 1 | admin/class-codematrix-b2b-admin.php:8629 |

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

# PHP method cross-reference: legacy identifiers

**Дата:** 3 декабря 2026 года.  
**Ветка:** `main`.  
**Scope:** 12 собственных class files; 174 public legacy method names остаются доступными: 109 исходных legacy declarations и 65 deprecated compatibility wrappers. Шестьдесят пять новых CodeMatrix method names отражены отдельно. Глобальные функции `b2bking()` и `b2bking_limit_groups_number_text()` исключены.  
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
| `register_post_type_custom_role()` | public | 168 | 5 | admin/class-codematrix-b2b-admin.php:84<br>admin/class-codematrix-b2b-admin.php:168<br>admin/class-codematrix-b2b-admin.php:8384<br>admin/class-codematrix-b2b-admin.php:8387<br>includes/class-codematrix-b2b-activator.php:20 |
| `b2bking_register_post_type_custom_role()` (deprecated wrapper) | public | 8386 | 1 | admin/class-codematrix-b2b-admin.php:8386 |
| `custom_role_metaboxes()` | public | 221 | 4 | admin/class-codematrix-b2b-admin.php:86<br>admin/class-codematrix-b2b-admin.php:221<br>admin/class-codematrix-b2b-admin.php:8339<br>admin/class-codematrix-b2b-admin.php:8342 |
| `b2bking_custom_role_metaboxes()` (deprecated wrapper) | public | 8341 | 1 | admin/class-codematrix-b2b-admin.php:8341 |
| `custom_role_settings_metabox_content()` | public | 236 | 4 | admin/class-codematrix-b2b-admin.php:227<br>admin/class-codematrix-b2b-admin.php:236<br>admin/class-codematrix-b2b-admin.php:8348<br>admin/class-codematrix-b2b-admin.php:8351 |
| `b2bking_custom_role_settings_metabox_content()` (deprecated wrapper) | public | 8350 | 1 | admin/class-codematrix-b2b-admin.php:8350 |
| `save_custom_role_metaboxes()` | public | 337 | 4 | admin/class-codematrix-b2b-admin.php:88<br>admin/class-codematrix-b2b-admin.php:337<br>admin/class-codematrix-b2b-admin.php:8357<br>admin/class-codematrix-b2b-admin.php:8360 |
| `b2bking_save_custom_role_metaboxes()` (deprecated wrapper) | public | 8359 | 1 | admin/class-codematrix-b2b-admin.php:8359 |
| `add_columns_custom_role_menu()` | public | 381 | 4 | admin/class-codematrix-b2b-admin.php:90<br>admin/class-codematrix-b2b-admin.php:381<br>admin/class-codematrix-b2b-admin.php:8393<br>admin/class-codematrix-b2b-admin.php:8396 |
| `b2bking_add_columns_custom_role_menu()` (deprecated wrapper) | public | 8395 | 1 | admin/class-codematrix-b2b-admin.php:8395 |
| `columns_custom_role_data()` | public | 401 | 4 | admin/class-codematrix-b2b-admin.php:92<br>admin/class-codematrix-b2b-admin.php:401<br>admin/class-codematrix-b2b-admin.php:8402<br>admin/class-codematrix-b2b-admin.php:8405 |
| `b2bking_columns_custom_role_data()` (deprecated wrapper) | public | 8404 | 1 | admin/class-codematrix-b2b-admin.php:8404 |
| `b2bking_register_post_type_custom_field()` | public | 451 | 1 | admin/class-codematrix-b2b-admin.php:451 |
| `b2bking_custom_field_metaboxes()` | public | 504 | 1 | admin/class-codematrix-b2b-admin.php:504 |
| `b2bking_custom_field_settings_metabox_content()` | public | 526 | 2 | admin/class-codematrix-b2b-admin.php:510<br>admin/class-codematrix-b2b-admin.php:526 |
| `b2bking_custom_field_billing_connection_metabox_content()` | public | 706 | 2 | admin/class-codematrix-b2b-admin.php:518<br>admin/class-codematrix-b2b-admin.php:706 |
| `b2bking_save_custom_field_metaboxes()` | public | 876 | 1 | admin/class-codematrix-b2b-admin.php:876 |
| `b2bking_add_columns_custom_field_menu()` | public | 991 | 1 | admin/class-codematrix-b2b-admin.php:991 |
| `b2bking_columns_custom_field_data()` | public | 1012 | 1 | admin/class-codematrix-b2b-admin.php:1012 |
| `register_post_type_customer_groups()` | public | 1074 | 5 | admin/class-codematrix-b2b-admin.php:60<br>admin/class-codematrix-b2b-admin.php:1074<br>admin/class-codematrix-b2b-admin.php:8753<br>admin/class-codematrix-b2b-admin.php:8756<br>includes/class-codematrix-b2b-activator.php:18 |
| `b2bking_register_post_type_customer_groups()` (deprecated wrapper) | public | 8755 | 1 | admin/class-codematrix-b2b-admin.php:8755 |
| `groups_metaboxes()` | public | 1127 | 4 | admin/class-codematrix-b2b-admin.php:62<br>admin/class-codematrix-b2b-admin.php:1127<br>admin/class-codematrix-b2b-admin.php:1160<br>admin/class-codematrix-b2b-admin.php:1162 |
| `b2bking_groups_metaboxes()` (deprecated wrapper) | public | 1161 | 1 | admin/class-codematrix-b2b-admin.php:1161 |
| `group_payment_shipping_metabox_content()` | public | 1166 | 4 | admin/class-codematrix-b2b-admin.php:1133<br>admin/class-codematrix-b2b-admin.php:1166<br>admin/class-codematrix-b2b-admin.php:1305<br>admin/class-codematrix-b2b-admin.php:1307 |
| `b2bking_group_payment_shipping_metabox_content()` (deprecated wrapper) | public | 1306 | 1 | admin/class-codematrix-b2b-admin.php:1306 |
| `group_users_metabox_content()` | public | 1311 | 4 | admin/class-codematrix-b2b-admin.php:1143<br>admin/class-codematrix-b2b-admin.php:1311<br>admin/class-codematrix-b2b-admin.php:1348<br>admin/class-codematrix-b2b-admin.php:1350 |
| `b2bking_group_users_metabox_content()` (deprecated wrapper) | public | 1349 | 1 | admin/class-codematrix-b2b-admin.php:1349 |
| `group_rules_metabox_content()` | public | 1354 | 4 | admin/class-codematrix-b2b-admin.php:1151<br>admin/class-codematrix-b2b-admin.php:1354<br>admin/class-codematrix-b2b-admin.php:1536<br>admin/class-codematrix-b2b-admin.php:1538 |
| `b2bking_group_rules_metabox_content()` (deprecated wrapper) | public | 1537 | 1 | admin/class-codematrix-b2b-admin.php:1537 |
| `save_groups_metaboxes()` | public | 1542 | 4 | admin/class-codematrix-b2b-admin.php:64<br>admin/class-codematrix-b2b-admin.php:1542<br>admin/class-codematrix-b2b-admin.php:1673<br>admin/class-codematrix-b2b-admin.php:1675 |
| `b2bking_save_groups_metaboxes()` (deprecated wrapper) | public | 1674 | 1 | admin/class-codematrix-b2b-admin.php:1674 |
| `register_post_type_dynamic_rules()` | public | 1679 | 5 | admin/class-codematrix-b2b-admin.php:72<br>admin/class-codematrix-b2b-admin.php:1679<br>admin/class-codematrix-b2b-admin.php:8762<br>admin/class-codematrix-b2b-admin.php:8765<br>includes/class-codematrix-b2b-activator.php:19 |
| `b2bking_register_post_type_dynamic_rules()` (deprecated wrapper) | public | 8764 | 1 | admin/class-codematrix-b2b-admin.php:8764 |
| `rules_metaboxes()` | public | 1732 | 4 | admin/class-codematrix-b2b-admin.php:74<br>admin/class-codematrix-b2b-admin.php:1732<br>admin/class-codematrix-b2b-admin.php:8366<br>admin/class-codematrix-b2b-admin.php:8369 |
| `b2bking_rules_metaboxes()` (deprecated wrapper) | public | 8368 | 1 | admin/class-codematrix-b2b-admin.php:8368 |
| `rule_details_metabox_content()` | public | 1756 | 4 | admin/class-codematrix-b2b-admin.php:1738<br>admin/class-codematrix-b2b-admin.php:1749<br>admin/class-codematrix-b2b-admin.php:1752<br>admin/class-codematrix-b2b-admin.php:1756 |
| `b2bking_rule_details_metabox_content()` (deprecated wrapper) | public | 1751 | 1 | admin/class-codematrix-b2b-admin.php:1751 |
| `b2bking_calculate_rule_numbers_database()` | public | 2361 | 6 | admin/class-codematrix-b2b-admin.php:54<br>admin/class-codematrix-b2b-admin.php:2361<br>admin/class-codematrix-b2b-admin.php:3122<br>includes/class-codematrix-b2b-global-helper.php:2581<br>includes/class-codematrix-b2b.php:304<br>includes/class-codematrix-b2b.php:1993 |
| `save_rules_metaboxes()` | public | 2944 | 4 | admin/class-codematrix-b2b-admin.php:76<br>admin/class-codematrix-b2b-admin.php:2944<br>admin/class-codematrix-b2b-admin.php:8375<br>admin/class-codematrix-b2b-admin.php:8378 |
| `b2bking_save_rules_metaboxes()` (deprecated wrapper) | public | 8377 | 1 | admin/class-codematrix-b2b-admin.php:8377 |
| `b2bking_register_post_type_offer()` | public | 3127 | 1 | admin/class-codematrix-b2b-admin.php:3127 |
| `b2bking_offers_metaboxes()` | public | 3179 | 1 | admin/class-codematrix-b2b-admin.php:3179 |
| `offer_details_metabox_content()` | public | 3210 | 4 | admin/class-codematrix-b2b-admin.php:3193<br>admin/class-codematrix-b2b-admin.php:3210<br>admin/class-codematrix-b2b-admin.php:3315<br>admin/class-codematrix-b2b-admin.php:3318 |
| `b2bking_offer_details_metabox_content()` (deprecated wrapper) | public | 3317 | 1 | admin/class-codematrix-b2b-admin.php:3317 |
| `offer_customtext_metabox_content()` | public | 3321 | 4 | admin/class-codematrix-b2b-admin.php:3201<br>admin/class-codematrix-b2b-admin.php:3321<br>admin/class-codematrix-b2b-admin.php:3344<br>admin/class-codematrix-b2b-admin.php:3347 |
| `b2bking_offer_customtext_metabox_content()` (deprecated wrapper) | public | 3346 | 1 | admin/class-codematrix-b2b-admin.php:3346 |
| `b2bking_save_offers_metaboxes()` | public | 3351 | 1 | admin/class-codematrix-b2b-admin.php:3351 |
| `offer_access_metabox_content()` | public | 3408 | 4 | admin/class-codematrix-b2b-admin.php:3185<br>admin/class-codematrix-b2b-admin.php:3408<br>admin/class-codematrix-b2b-admin.php:3482<br>admin/class-codematrix-b2b-admin.php:3485 |
| `b2bking_offer_access_metabox_content()` (deprecated wrapper) | public | 3484 | 1 | admin/class-codematrix-b2b-admin.php:3484 |
| `b2bking_register_post_type_conversation()` | public | 3489 | 1 | admin/class-codematrix-b2b-admin.php:3489 |
| `b2bking_conversations_metaboxes()` | public | 3541 | 1 | admin/class-codematrix-b2b-admin.php:3541 |
| `b2bking_conversation_details_metabox_content()` | public | 3564 | 2 | admin/class-codematrix-b2b-admin.php:3547<br>admin/class-codematrix-b2b-admin.php:3564 |
| `b2bking_conversation_messaging_metabox_content()` | public | 3609 | 2 | admin/class-codematrix-b2b-admin.php:3555<br>admin/class-codematrix-b2b-admin.php:3609 |
| `b2bking_save_conversations_metaboxes()` | public | 3670 | 1 | admin/class-codematrix-b2b-admin.php:3670 |
| `b2bking_add_columns_offer_menu()` | public | 3727 | 1 | admin/class-codematrix-b2b-admin.php:3727 |
| `b2bking_columns_offer_data()` | public | 3745 | 1 | admin/class-codematrix-b2b-admin.php:3745 |
| `b2bking_hide_offer_post()` | public | 3773 | 1 | admin/class-codematrix-b2b-admin.php:3773 |
| `add_columns_group_menu()` | public | 3780 | 4 | admin/class-codematrix-b2b-admin.php:66<br>admin/class-codematrix-b2b-admin.php:3780<br>admin/class-codematrix-b2b-admin.php:8771<br>admin/class-codematrix-b2b-admin.php:8774 |
| `b2bking_add_columns_group_menu()` (deprecated wrapper) | public | 8773 | 1 | admin/class-codematrix-b2b-admin.php:8773 |
| `columns_group_data()` | public | 3797 | 4 | admin/class-codematrix-b2b-admin.php:68<br>admin/class-codematrix-b2b-admin.php:3797<br>admin/class-codematrix-b2b-admin.php:8780<br>admin/class-codematrix-b2b-admin.php:8783 |
| `b2bking_columns_group_data()` (deprecated wrapper) | public | 8782 | 1 | admin/class-codematrix-b2b-admin.php:8782 |
| `add_columns_rule_menu()` | public | 3815 | 4 | admin/class-codematrix-b2b-admin.php:78<br>admin/class-codematrix-b2b-admin.php:3815<br>admin/class-codematrix-b2b-admin.php:8789<br>admin/class-codematrix-b2b-admin.php:8792 |
| `b2bking_add_columns_rule_menu()` (deprecated wrapper) | public | 8791 | 1 | admin/class-codematrix-b2b-admin.php:8791 |
| `columns_rule_data()` | public | 3838 | 4 | admin/class-codematrix-b2b-admin.php:80<br>admin/class-codematrix-b2b-admin.php:3838<br>admin/class-codematrix-b2b-admin.php:8798<br>admin/class-codematrix-b2b-admin.php:8801 |
| `b2bking_columns_rule_data()` (deprecated wrapper) | public | 8800 | 1 | admin/class-codematrix-b2b-admin.php:8800 |
| `b2bking_add_columns_conversation_menu()` | public | 4046 | 1 | admin/class-codematrix-b2b-admin.php:4046 |
| `show_user_meta_profile()` | public | 4068 | 6 | admin/class-codematrix-b2b-admin.php:97<br>admin/class-codematrix-b2b-admin.php:98<br>admin/class-codematrix-b2b-admin.php:99<br>admin/class-codematrix-b2b-admin.php:4068<br>admin/class-codematrix-b2b-admin.php:8411<br>admin/class-codematrix-b2b-admin.php:8414 |
| `b2bking_show_user_meta_profile()` (deprecated wrapper) | public | 8413 | 1 | admin/class-codematrix-b2b-admin.php:8413 |
| `save_user_meta_customer_group()` | public | 4603 | 6 | admin/class-codematrix-b2b-admin.php:101<br>admin/class-codematrix-b2b-admin.php:102<br>admin/class-codematrix-b2b-admin.php:103<br>admin/class-codematrix-b2b-admin.php:4603<br>admin/class-codematrix-b2b-admin.php:8420<br>admin/class-codematrix-b2b-admin.php:8423 |
| `b2bking_save_user_meta_customer_group()` (deprecated wrapper) | public | 8422 | 1 | admin/class-codematrix-b2b-admin.php:8422 |
| `add_columns_user_table()` | public | 4704 | 4 | admin/class-codematrix-b2b-admin.php:105<br>admin/class-codematrix-b2b-admin.php:4704<br>admin/class-codematrix-b2b-admin.php:8429<br>admin/class-codematrix-b2b-admin.php:8432 |
| `b2bking_add_columns_user_table()` (deprecated wrapper) | public | 8431 | 1 | admin/class-codematrix-b2b-admin.php:8431 |
| `retrieve_group_column_contents_users_table()` | public | 4709 | 4 | admin/class-codematrix-b2b-admin.php:107<br>admin/class-codematrix-b2b-admin.php:4709<br>admin/class-codematrix-b2b-admin.php:8438<br>admin/class-codematrix-b2b-admin.php:8441 |
| `b2bking_retrieve_group_column_contents_users_table()` (deprecated wrapper) | public | 8440 | 1 | admin/class-codematrix-b2b-admin.php:8440 |
| `enable_visibility_settings_add_category()` | public | 4759 | 4 | admin/class-codematrix-b2b-admin.php:111<br>admin/class-codematrix-b2b-admin.php:4759<br>admin/class-codematrix-b2b-admin.php:8447<br>admin/class-codematrix-b2b-admin.php:8450 |
| `b2bking_enable_visibility_settings_add_category()` (deprecated wrapper) | public | 8449 | 1 | admin/class-codematrix-b2b-admin.php:8449 |
| `enable_visibility_settings_edit_category()` | public | 4833 | 4 | admin/class-codematrix-b2b-admin.php:113<br>admin/class-codematrix-b2b-admin.php:4833<br>admin/class-codematrix-b2b-admin.php:8456<br>admin/class-codematrix-b2b-admin.php:8459 |
| `b2bking_enable_visibility_settings_edit_category()` (deprecated wrapper) | public | 8458 | 1 | admin/class-codematrix-b2b-admin.php:8458 |
| `save_category_visibility_meta_settings()` | public | 4931 | 5 | admin/class-codematrix-b2b-admin.php:115<br>admin/class-codematrix-b2b-admin.php:116<br>admin/class-codematrix-b2b-admin.php:4931<br>admin/class-codematrix-b2b-admin.php:8465<br>admin/class-codematrix-b2b-admin.php:8468 |
| `b2bking_save_category_visibility_meta_settings()` (deprecated wrapper) | public | 8467 | 1 | admin/class-codematrix-b2b-admin.php:8467 |
| `product_visibility_metabox()` | public | 4986 | 4 | admin/class-codematrix-b2b-admin.php:120<br>admin/class-codematrix-b2b-admin.php:4986<br>admin/class-codematrix-b2b-admin.php:8474<br>admin/class-codematrix-b2b-admin.php:8477 |
| `b2bking_product_visibility_metabox()` (deprecated wrapper) | public | 8476 | 2 | admin/class-codematrix-b2b-admin.php:4990<br>admin/class-codematrix-b2b-admin.php:8476 |
| `product_dynamic_rules_metabox_content()` | public | 5010 | 4 | admin/class-codematrix-b2b-admin.php:5001<br>admin/class-codematrix-b2b-admin.php:5010<br>admin/class-codematrix-b2b-admin.php:8483<br>admin/class-codematrix-b2b-admin.php:8486 |
| `b2bking_product_dynamic_rules_metabox_content()` (deprecated wrapper) | public | 8485 | 1 | admin/class-codematrix-b2b-admin.php:8485 |
| `product_visibility_metabox_content()` | public | 5209 | 4 | admin/class-codematrix-b2b-admin.php:4992<br>admin/class-codematrix-b2b-admin.php:5209<br>admin/class-codematrix-b2b-admin.php:8492<br>admin/class-codematrix-b2b-admin.php:8495 |
| `b2bking_product_visibility_metabox_content()` (deprecated wrapper) | public | 8494 | 1 | admin/class-codematrix-b2b-admin.php:8494 |
| `product_visibility_meta_update()` | public | 5224 | 4 | admin/class-codematrix-b2b-admin.php:122<br>admin/class-codematrix-b2b-admin.php:5224<br>admin/class-codematrix-b2b-admin.php:8501<br>admin/class-codematrix-b2b-admin.php:8504 |
| `b2bking_product_visibility_meta_update()` (deprecated wrapper) | public | 8503 | 1 | admin/class-codematrix-b2b-admin.php:8503 |
| `individual_product_pricing_data_save()` | public | 5290 | 4 | admin/class-codematrix-b2b-admin.php:137<br>admin/class-codematrix-b2b-admin.php:5290<br>admin/class-codematrix-b2b-admin.php:8510<br>admin/class-codematrix-b2b-admin.php:8513 |
| `b2bking_individual_product_pricing_data_save()` (deprecated wrapper) | public | 8512 | 1 | admin/class-codematrix-b2b-admin.php:8512 |
| `additional_panel_in_product_page()` | public | 5353 | 4 | admin/class-codematrix-b2b-admin.php:129<br>admin/class-codematrix-b2b-admin.php:5353<br>admin/class-codematrix-b2b-admin.php:8519<br>admin/class-codematrix-b2b-admin.php:8522 |
| `b2bking_additional_panel_in_product_page()` (deprecated wrapper) | public | 8521 | 1 | admin/class-codematrix-b2b-admin.php:8521 |
| `additional_panel_in_product_page_content()` | public | 5362 | 4 | admin/class-codematrix-b2b-admin.php:130<br>admin/class-codematrix-b2b-admin.php:5362<br>admin/class-codematrix-b2b-admin.php:8528<br>admin/class-codematrix-b2b-admin.php:8531 |
| `b2bking_additional_panel_in_product_page_content()` (deprecated wrapper) | public | 8530 | 1 | admin/class-codematrix-b2b-admin.php:8530 |
| `additional_panel_product_save()` | public | 5382 | 4 | admin/class-codematrix-b2b-admin.php:132<br>admin/class-codematrix-b2b-admin.php:5382<br>admin/class-codematrix-b2b-admin.php:8537<br>admin/class-codematrix-b2b-admin.php:8540 |
| `b2bking_additional_panel_product_save()` (deprecated wrapper) | public | 8539 | 1 | admin/class-codematrix-b2b-admin.php:8539 |
| `settings_page()` | public | 5588 | 4 | admin/class-codematrix-b2b-admin.php:160<br>admin/class-codematrix-b2b-admin.php:5588<br>admin/class-codematrix-b2b-admin.php:8636<br>admin/class-codematrix-b2b-admin.php:8639 |
| `b2bking_settings_page()` (deprecated wrapper) | public | 8638 | 1 | admin/class-codematrix-b2b-admin.php:8638 |
| `add_plugin_action_links()` | public | 5767 | 4 | admin/class-codematrix-b2b-admin.php:5741<br>admin/class-codematrix-b2b-admin.php:5767<br>admin/class-codematrix-b2b-admin.php:8834<br>admin/class-codematrix-b2b-admin.php:8837 |
| `b2bking_action_links()` (deprecated wrapper) | public | 8836 | 1 | admin/class-codematrix-b2b-admin.php:8836 |
| `register_settings()` | public | 5786 | 4 | admin/class-codematrix-b2b-admin.php:158<br>admin/class-codematrix-b2b-admin.php:5786<br>admin/class-codematrix-b2b-admin.php:8825<br>admin/class-codematrix-b2b-admin.php:8828 |
| `b2bking_settings_init()` (deprecated wrapper) | public | 8827 | 1 | admin/class-codematrix-b2b-admin.php:8827 |
| `settings_page_content()` | public | 5797 | 4 | admin/class-codematrix-b2b-admin.php:5594<br>admin/class-codematrix-b2b-admin.php:5797<br>admin/class-codematrix-b2b-admin.php:8645<br>admin/class-codematrix-b2b-admin.php:8648 |
| `b2bking_settings_page_content()` (deprecated wrapper) | public | 8647 | 1 | admin/class-codematrix-b2b-admin.php:8647 |
| `maybe_redirect_to_welcome_page()` | public | 5811 | 4 | admin/class-codematrix-b2b-admin.php:17<br>admin/class-codematrix-b2b-admin.php:5811<br>admin/class-codematrix-b2b-admin.php:8546<br>admin/class-codematrix-b2b-admin.php:8549 |
| `b2bking_maybe_redirect_to_welcome_page()` (deprecated wrapper) | public | 8548 | 1 | admin/class-codematrix-b2b-admin.php:8548 |
| `welcome_page_content()` | public | 5850 | 4 | admin/class-codematrix-b2b-admin.php:5685<br>admin/class-codematrix-b2b-admin.php:5850<br>admin/class-codematrix-b2b-admin.php:8708<br>admin/class-codematrix-b2b-admin.php:8711 |
| `b2bking_welcome_page_content()` (deprecated wrapper) | public | 8710 | 1 | admin/class-codematrix-b2b-admin.php:8710 |
| `b2bking_offers_page_content()` | public | 5854 | 1 | admin/class-codematrix-b2b-admin.php:5854 |
| `b2bking_fields_page_content()` | public | 5867 | 1 | admin/class-codematrix-b2b-admin.php:5867 |
| `b2bking_conversations_page_content()` | public | 5880 | 1 | admin/class-codematrix-b2b-admin.php:5880 |
| `b2bking_tools_page_content()` | public | 5893 | 2 | admin/class-codematrix-b2b-admin.php:5893<br>includes/class-codematrix-b2b.php:844 |
| `b2bking_display_modules_cards()` | public | 5906 | 2 | admin/class-codematrix-b2b-admin.php:5906<br>admin/class-codematrix-b2b-admin.php:6024 |
| `profeatures_page_content()` | public | 6006 | 5 | admin/class-codematrix-b2b-admin.php:5730<br>admin/class-codematrix-b2b-admin.php:6006<br>admin/class-codematrix-b2b-admin.php:8744<br>admin/class-codematrix-b2b-admin.php:8747<br>includes/class-codematrix-b2b.php:848 |
| `b2bking_profeatures_page_content()` (deprecated wrapper) | public | 8746 | 1 | admin/class-codematrix-b2b-admin.php:8746 |
| `reports_page_content()` | public | 6034 | 5 | admin/class-codematrix-b2b-admin.php:5651<br>admin/class-codematrix-b2b-admin.php:6034<br>admin/class-codematrix-b2b-admin.php:8681<br>admin/class-codematrix-b2b-admin.php:8684<br>includes/class-codematrix-b2b.php:846 |
| `b2bking_reports_page_content()` (deprecated wrapper) | public | 8683 | 1 | admin/class-codematrix-b2b-admin.php:8683 |
| `groups_page_content()` | public | 6378 | 5 | admin/class-codematrix-b2b-admin.php:5640<br>admin/class-codematrix-b2b-admin.php:6378<br>admin/class-codematrix-b2b-admin.php:8672<br>admin/class-codematrix-b2b-admin.php:8675<br>includes/class-codematrix-b2b.php:828 |
| `b2bking_groups_page_content()` (deprecated wrapper) | public | 8674 | 1 | admin/class-codematrix-b2b-admin.php:8674 |
| `b2c_users_page_content()` | public | 6441 | 5 | admin/class-codematrix-b2b-admin.php:5663<br>admin/class-codematrix-b2b-admin.php:6441<br>admin/class-codematrix-b2b-admin.php:8690<br>admin/class-codematrix-b2b-admin.php:8693<br>includes/class-codematrix-b2b.php:830 |
| `b2bking_b2c_users_page_content()` (deprecated wrapper) | public | 8692 | 1 | admin/class-codematrix-b2b-admin.php:8692 |
| `logged_out_users_page_content()` | public | 6595 | 5 | admin/class-codematrix-b2b-admin.php:5674<br>admin/class-codematrix-b2b-admin.php:6595<br>admin/class-codematrix-b2b-admin.php:8699<br>admin/class-codematrix-b2b-admin.php:8702<br>includes/class-codematrix-b2b.php:832 |
| `b2bking_logged_out_users_page_content()` (deprecated wrapper) | public | 8701 | 1 | admin/class-codematrix-b2b-admin.php:8701 |
| `show_plugin_post_type_header_bar()` | public | 6784 | 4 | admin/class-codematrix-b2b-admin.php:143<br>admin/class-codematrix-b2b-admin.php:6784<br>admin/class-codematrix-b2b-admin.php:8816<br>admin/class-codematrix-b2b-admin.php:8819 |
| `b2bking_show_header_bar_b2bking_posts()` (deprecated wrapper) | public | 8818 | 1 | admin/class-codematrix-b2b-admin.php:8818 |
| `orderform_page_content()` | public | 6817 | 5 | admin/class-codematrix-b2b-admin.php:5696<br>admin/class-codematrix-b2b-admin.php:6817<br>admin/class-codematrix-b2b-admin.php:8717<br>admin/class-codematrix-b2b-admin.php:8720<br>includes/class-codematrix-b2b.php:838 |
| `b2bking_orderform_page_content()` (deprecated wrapper) | public | 8719 | 1 | admin/class-codematrix-b2b-admin.php:8719 |
| `tieredpricing_page_content()` | public | 6838 | 5 | admin/class-codematrix-b2b-admin.php:5707<br>admin/class-codematrix-b2b-admin.php:6838<br>admin/class-codematrix-b2b-admin.php:8726<br>admin/class-codematrix-b2b-admin.php:8729<br>includes/class-codematrix-b2b.php:840 |
| `b2bking_tieredpricing_page_content()` (deprecated wrapper) | public | 8728 | 1 | admin/class-codematrix-b2b-admin.php:8728 |
| `businessregistration_page_content()` | public | 6858 | 5 | admin/class-codematrix-b2b-admin.php:5719<br>admin/class-codematrix-b2b-admin.php:6858<br>admin/class-codematrix-b2b-admin.php:8735<br>admin/class-codematrix-b2b-admin.php:8738<br>includes/class-codematrix-b2b.php:842 |
| `b2bking_businessregistration_page_content()` (deprecated wrapper) | public | 8737 | 1 | admin/class-codematrix-b2b-admin.php:8737 |
| `customers_page_content()` | public | 6878 | 5 | admin/class-codematrix-b2b-admin.php:5629<br>admin/class-codematrix-b2b-admin.php:6878<br>admin/class-codematrix-b2b-admin.php:8663<br>admin/class-codematrix-b2b-admin.php:8666<br>includes/class-codematrix-b2b.php:836 |
| `b2bking_customers_page_content()` (deprecated wrapper) | public | 8665 | 1 | admin/class-codematrix-b2b-admin.php:8665 |
| `b2bking_render_crm_panel()` | public | 7133 | 3 | admin/class-codematrix-b2b-admin.php:4369<br>admin/class-codematrix-b2b-admin.php:7133<br>includes/class-codematrix-b2b.php:1444 |
| `dashboard_page_content()` | public | 7425 | 5 | admin/class-codematrix-b2b-admin.php:5607<br>admin/class-codematrix-b2b-admin.php:7425<br>admin/class-codematrix-b2b-admin.php:8654<br>admin/class-codematrix-b2b-admin.php:8657<br>includes/class-codematrix-b2b.php:834 |
| `b2bking_dashboard_page_content()` (deprecated wrapper) | public | 8656 | 1 | admin/class-codematrix-b2b-admin.php:8656 |
| `b2bking_get_dashboard_data()` | public | 7698 | 3 | admin/class-codematrix-b2b-admin.php:7438<br>admin/class-codematrix-b2b-admin.php:7698<br>includes/class-codematrix-b2b.php:801 |
| `append_custom_fields_to_billing_address()` | public | 7703 | 4 | admin/class-codematrix-b2b-admin.php:126<br>admin/class-codematrix-b2b-admin.php:7703<br>admin/class-codematrix-b2b-admin.php:8807<br>admin/class-codematrix-b2b-admin.php:8810 |
| `b2bking_admin_order_meta_billing()` (deprecated wrapper) | public | 8809 | 1 | admin/class-codematrix-b2b-admin.php:8809 |
| `plugin_dependencies()` | public | 8176 | 4 | admin/class-codematrix-b2b-admin.php:20<br>admin/class-codematrix-b2b-admin.php:8176<br>admin/class-codematrix-b2b-admin.php:8555<br>admin/class-codematrix-b2b-admin.php:8558 |
| `b2bking_plugin_dependencies()` (deprecated wrapper) | public | 8557 | 1 | admin/class-codematrix-b2b-admin.php:8557 |
| `b2bking_onboarding_notification()` | public | 8189 | 1 | admin/class-codematrix-b2b-admin.php:8189 |
| `quotefields_howto()` | public | 8203 | 4 | admin/class-codematrix-b2b-admin.php:9<br>admin/class-codematrix-b2b-admin.php:8203<br>admin/class-codematrix-b2b-admin.php:8564<br>admin/class-codematrix-b2b-admin.php:8567 |
| `b2bking_quotefields_howto()` (deprecated wrapper) | public | 8566 | 1 | admin/class-codematrix-b2b-admin.php:8566 |
| `groups_howto()` | public | 8220 | 4 | admin/class-codematrix-b2b-admin.php:8<br>admin/class-codematrix-b2b-admin.php:8220<br>admin/class-codematrix-b2b-admin.php:8573<br>admin/class-codematrix-b2b-admin.php:8576 |
| `b2bking_groups_howto()` (deprecated wrapper) | public | 8575 | 1 | admin/class-codematrix-b2b-admin.php:8575 |
| `conversations_howto()` | public | 8236 | 4 | admin/class-codematrix-b2b-admin.php:10<br>admin/class-codematrix-b2b-admin.php:8236<br>admin/class-codematrix-b2b-admin.php:8582<br>admin/class-codematrix-b2b-admin.php:8585 |
| `b2bking_conversations_howto()` (deprecated wrapper) | public | 8584 | 1 | admin/class-codematrix-b2b-admin.php:8584 |
| `offers_howto()` | public | 8252 | 4 | admin/class-codematrix-b2b-admin.php:11<br>admin/class-codematrix-b2b-admin.php:8252<br>admin/class-codematrix-b2b-admin.php:8591<br>admin/class-codematrix-b2b-admin.php:8594 |
| `b2bking_offers_howto()` (deprecated wrapper) | public | 8593 | 1 | admin/class-codematrix-b2b-admin.php:8593 |
| `rules_howto()` | public | 8268 | 4 | admin/class-codematrix-b2b-admin.php:12<br>admin/class-codematrix-b2b-admin.php:8268<br>admin/class-codematrix-b2b-admin.php:8600<br>admin/class-codematrix-b2b-admin.php:8603 |
| `b2bking_rules_howto()` (deprecated wrapper) | public | 8602 | 1 | admin/class-codematrix-b2b-admin.php:8602 |
| `roles_howto()` | public | 8284 | 4 | admin/class-codematrix-b2b-admin.php:13<br>admin/class-codematrix-b2b-admin.php:8284<br>admin/class-codematrix-b2b-admin.php:8609<br>admin/class-codematrix-b2b-admin.php:8612 |
| `b2bking_roles_howto()` (deprecated wrapper) | public | 8611 | 1 | admin/class-codematrix-b2b-admin.php:8611 |
| `fields_howto()` | public | 8300 | 4 | admin/class-codematrix-b2b-admin.php:14<br>admin/class-codematrix-b2b-admin.php:8300<br>admin/class-codematrix-b2b-admin.php:8618<br>admin/class-codematrix-b2b-admin.php:8621 |
| `b2bking_fields_howto()` (deprecated wrapper) | public | 8620 | 1 | admin/class-codematrix-b2b-admin.php:8620 |
| `customers_howto()` | public | 8316 | 4 | admin/class-codematrix-b2b-admin.php:15<br>admin/class-codematrix-b2b-admin.php:8316<br>admin/class-codematrix-b2b-admin.php:8627<br>admin/class-codematrix-b2b-admin.php:8630 |
| `b2bking_customers_howto()` (deprecated wrapper) | public | 8629 | 1 | admin/class-codematrix-b2b-admin.php:8629 |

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

# PHP method cross-reference: legacy identifiers

**Дата:** 3 декабря 2026 года.  
**Ветка:** `main`.  
**Scope:** 12 собственных class files; 174 public legacy method names остаются доступными: 79 исходных legacy declarations и 95 deprecated compatibility wrappers. Девяносто пять новых CodeMatrix method declarations отражены отдельно. Глобальные функции `b2bking()` и `b2bking_limit_groups_number_text()` исключены.  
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
| `register_post_type_custom_role()` | public | 168 | 5 | admin/class-codematrix-b2b-admin.php:84<br>admin/class-codematrix-b2b-admin.php:168<br>admin/class-codematrix-b2b-admin.php:8384<br>admin/class-codematrix-b2b-admin.php:8387<br>includes/class-codematrix-b2b-activator.php:20 |
| `b2bking_register_post_type_custom_role()` (deprecated wrapper) | public | 8386 | 1 | admin/class-codematrix-b2b-admin.php:8386 |
| `custom_role_metaboxes()` | public | 221 | 4 | admin/class-codematrix-b2b-admin.php:86<br>admin/class-codematrix-b2b-admin.php:221<br>admin/class-codematrix-b2b-admin.php:8339<br>admin/class-codematrix-b2b-admin.php:8342 |
| `b2bking_custom_role_metaboxes()` (deprecated wrapper) | public | 8341 | 1 | admin/class-codematrix-b2b-admin.php:8341 |
| `custom_role_settings_metabox_content()` | public | 236 | 4 | admin/class-codematrix-b2b-admin.php:227<br>admin/class-codematrix-b2b-admin.php:236<br>admin/class-codematrix-b2b-admin.php:8348<br>admin/class-codematrix-b2b-admin.php:8351 |
| `b2bking_custom_role_settings_metabox_content()` (deprecated wrapper) | public | 8350 | 1 | admin/class-codematrix-b2b-admin.php:8350 |
| `save_custom_role_metaboxes()` | public | 337 | 4 | admin/class-codematrix-b2b-admin.php:88<br>admin/class-codematrix-b2b-admin.php:337<br>admin/class-codematrix-b2b-admin.php:8357<br>admin/class-codematrix-b2b-admin.php:8360 |
| `b2bking_save_custom_role_metaboxes()` (deprecated wrapper) | public | 8359 | 1 | admin/class-codematrix-b2b-admin.php:8359 |
| `add_columns_custom_role_menu()` | public | 381 | 4 | admin/class-codematrix-b2b-admin.php:90<br>admin/class-codematrix-b2b-admin.php:381<br>admin/class-codematrix-b2b-admin.php:8393<br>admin/class-codematrix-b2b-admin.php:8396 |
| `b2bking_add_columns_custom_role_menu()` (deprecated wrapper) | public | 8395 | 1 | admin/class-codematrix-b2b-admin.php:8395 |
| `columns_custom_role_data()` | public | 401 | 4 | admin/class-codematrix-b2b-admin.php:92<br>admin/class-codematrix-b2b-admin.php:401<br>admin/class-codematrix-b2b-admin.php:8402<br>admin/class-codematrix-b2b-admin.php:8405 |
| `b2bking_columns_custom_role_data()` (deprecated wrapper) | public | 8404 | 1 | admin/class-codematrix-b2b-admin.php:8404 |
| `b2bking_register_post_type_custom_field()` | public | 451 | 1 | admin/class-codematrix-b2b-admin.php:451 |
| `b2bking_custom_field_metaboxes()` | public | 504 | 1 | admin/class-codematrix-b2b-admin.php:504 |
| `b2bking_custom_field_settings_metabox_content()` | public | 526 | 2 | admin/class-codematrix-b2b-admin.php:510<br>admin/class-codematrix-b2b-admin.php:526 |
| `b2bking_custom_field_billing_connection_metabox_content()` | public | 706 | 2 | admin/class-codematrix-b2b-admin.php:518<br>admin/class-codematrix-b2b-admin.php:706 |
| `b2bking_save_custom_field_metaboxes()` | public | 876 | 1 | admin/class-codematrix-b2b-admin.php:876 |
| `b2bking_add_columns_custom_field_menu()` | public | 991 | 1 | admin/class-codematrix-b2b-admin.php:991 |
| `b2bking_columns_custom_field_data()` | public | 1012 | 1 | admin/class-codematrix-b2b-admin.php:1012 |
| `register_post_type_customer_groups()` | public | 1074 | 5 | admin/class-codematrix-b2b-admin.php:60<br>admin/class-codematrix-b2b-admin.php:1074<br>admin/class-codematrix-b2b-admin.php:8753<br>admin/class-codematrix-b2b-admin.php:8756<br>includes/class-codematrix-b2b-activator.php:18 |
| `b2bking_register_post_type_customer_groups()` (deprecated wrapper) | public | 8755 | 1 | admin/class-codematrix-b2b-admin.php:8755 |
| `groups_metaboxes()` | public | 1127 | 4 | admin/class-codematrix-b2b-admin.php:62<br>admin/class-codematrix-b2b-admin.php:1127<br>admin/class-codematrix-b2b-admin.php:1160<br>admin/class-codematrix-b2b-admin.php:1162 |
| `b2bking_groups_metaboxes()` (deprecated wrapper) | public | 1161 | 1 | admin/class-codematrix-b2b-admin.php:1161 |
| `group_payment_shipping_metabox_content()` | public | 1166 | 4 | admin/class-codematrix-b2b-admin.php:1133<br>admin/class-codematrix-b2b-admin.php:1166<br>admin/class-codematrix-b2b-admin.php:1305<br>admin/class-codematrix-b2b-admin.php:1307 |
| `b2bking_group_payment_shipping_metabox_content()` (deprecated wrapper) | public | 1306 | 1 | admin/class-codematrix-b2b-admin.php:1306 |
| `group_users_metabox_content()` | public | 1311 | 4 | admin/class-codematrix-b2b-admin.php:1143<br>admin/class-codematrix-b2b-admin.php:1311<br>admin/class-codematrix-b2b-admin.php:1348<br>admin/class-codematrix-b2b-admin.php:1350 |
| `b2bking_group_users_metabox_content()` (deprecated wrapper) | public | 1349 | 1 | admin/class-codematrix-b2b-admin.php:1349 |
| `group_rules_metabox_content()` | public | 1354 | 4 | admin/class-codematrix-b2b-admin.php:1151<br>admin/class-codematrix-b2b-admin.php:1354<br>admin/class-codematrix-b2b-admin.php:1536<br>admin/class-codematrix-b2b-admin.php:1538 |
| `b2bking_group_rules_metabox_content()` (deprecated wrapper) | public | 1537 | 1 | admin/class-codematrix-b2b-admin.php:1537 |
| `save_groups_metaboxes()` | public | 1542 | 4 | admin/class-codematrix-b2b-admin.php:64<br>admin/class-codematrix-b2b-admin.php:1542<br>admin/class-codematrix-b2b-admin.php:1673<br>admin/class-codematrix-b2b-admin.php:1675 |
| `b2bking_save_groups_metaboxes()` (deprecated wrapper) | public | 1674 | 1 | admin/class-codematrix-b2b-admin.php:1674 |
| `register_post_type_dynamic_rules()` | public | 1679 | 5 | admin/class-codematrix-b2b-admin.php:72<br>admin/class-codematrix-b2b-admin.php:1679<br>admin/class-codematrix-b2b-admin.php:8762<br>admin/class-codematrix-b2b-admin.php:8765<br>includes/class-codematrix-b2b-activator.php:19 |
| `b2bking_register_post_type_dynamic_rules()` (deprecated wrapper) | public | 8764 | 1 | admin/class-codematrix-b2b-admin.php:8764 |
| `rules_metaboxes()` | public | 1732 | 4 | admin/class-codematrix-b2b-admin.php:74<br>admin/class-codematrix-b2b-admin.php:1732<br>admin/class-codematrix-b2b-admin.php:8366<br>admin/class-codematrix-b2b-admin.php:8369 |
| `b2bking_rules_metaboxes()` (deprecated wrapper) | public | 8368 | 1 | admin/class-codematrix-b2b-admin.php:8368 |
| `rule_details_metabox_content()` | public | 1756 | 4 | admin/class-codematrix-b2b-admin.php:1738<br>admin/class-codematrix-b2b-admin.php:1749<br>admin/class-codematrix-b2b-admin.php:1752<br>admin/class-codematrix-b2b-admin.php:1756 |
| `b2bking_rule_details_metabox_content()` (deprecated wrapper) | public | 1751 | 1 | admin/class-codematrix-b2b-admin.php:1751 |
| `b2bking_calculate_rule_numbers_database()` | public | 2361 | 6 | admin/class-codematrix-b2b-admin.php:54<br>admin/class-codematrix-b2b-admin.php:2361<br>admin/class-codematrix-b2b-admin.php:3122<br>includes/class-codematrix-b2b-global-helper.php:2581<br>includes/class-codematrix-b2b.php:304<br>includes/class-codematrix-b2b.php:1993 |
| `save_rules_metaboxes()` | public | 2944 | 4 | admin/class-codematrix-b2b-admin.php:76<br>admin/class-codematrix-b2b-admin.php:2944<br>admin/class-codematrix-b2b-admin.php:8375<br>admin/class-codematrix-b2b-admin.php:8378 |
| `b2bking_save_rules_metaboxes()` (deprecated wrapper) | public | 8377 | 1 | admin/class-codematrix-b2b-admin.php:8377 |
| `b2bking_register_post_type_offer()` | public | 3127 | 1 | admin/class-codematrix-b2b-admin.php:3127 |
| `b2bking_offers_metaboxes()` | public | 3179 | 1 | admin/class-codematrix-b2b-admin.php:3179 |
| `offer_details_metabox_content()` | public | 3210 | 4 | admin/class-codematrix-b2b-admin.php:3193<br>admin/class-codematrix-b2b-admin.php:3210<br>admin/class-codematrix-b2b-admin.php:3315<br>admin/class-codematrix-b2b-admin.php:3318 |
| `b2bking_offer_details_metabox_content()` (deprecated wrapper) | public | 3317 | 1 | admin/class-codematrix-b2b-admin.php:3317 |
| `offer_customtext_metabox_content()` | public | 3321 | 4 | admin/class-codematrix-b2b-admin.php:3201<br>admin/class-codematrix-b2b-admin.php:3321<br>admin/class-codematrix-b2b-admin.php:3344<br>admin/class-codematrix-b2b-admin.php:3347 |
| `b2bking_offer_customtext_metabox_content()` (deprecated wrapper) | public | 3346 | 1 | admin/class-codematrix-b2b-admin.php:3346 |
| `b2bking_save_offers_metaboxes()` | public | 3351 | 1 | admin/class-codematrix-b2b-admin.php:3351 |
| `offer_access_metabox_content()` | public | 3408 | 4 | admin/class-codematrix-b2b-admin.php:3185<br>admin/class-codematrix-b2b-admin.php:3408<br>admin/class-codematrix-b2b-admin.php:3482<br>admin/class-codematrix-b2b-admin.php:3485 |
| `b2bking_offer_access_metabox_content()` (deprecated wrapper) | public | 3484 | 1 | admin/class-codematrix-b2b-admin.php:3484 |
| `b2bking_register_post_type_conversation()` | public | 3489 | 1 | admin/class-codematrix-b2b-admin.php:3489 |
| `b2bking_conversations_metaboxes()` | public | 3541 | 1 | admin/class-codematrix-b2b-admin.php:3541 |
| `b2bking_conversation_details_metabox_content()` | public | 3564 | 2 | admin/class-codematrix-b2b-admin.php:3547<br>admin/class-codematrix-b2b-admin.php:3564 |
| `b2bking_conversation_messaging_metabox_content()` | public | 3609 | 2 | admin/class-codematrix-b2b-admin.php:3555<br>admin/class-codematrix-b2b-admin.php:3609 |
| `b2bking_save_conversations_metaboxes()` | public | 3670 | 1 | admin/class-codematrix-b2b-admin.php:3670 |
| `b2bking_add_columns_offer_menu()` | public | 3727 | 1 | admin/class-codematrix-b2b-admin.php:3727 |
| `b2bking_columns_offer_data()` | public | 3745 | 1 | admin/class-codematrix-b2b-admin.php:3745 |
| `b2bking_hide_offer_post()` | public | 3773 | 1 | admin/class-codematrix-b2b-admin.php:3773 |
| `add_columns_group_menu()` | public | 3780 | 4 | admin/class-codematrix-b2b-admin.php:66<br>admin/class-codematrix-b2b-admin.php:3780<br>admin/class-codematrix-b2b-admin.php:8771<br>admin/class-codematrix-b2b-admin.php:8774 |
| `b2bking_add_columns_group_menu()` (deprecated wrapper) | public | 8773 | 1 | admin/class-codematrix-b2b-admin.php:8773 |
| `columns_group_data()` | public | 3797 | 4 | admin/class-codematrix-b2b-admin.php:68<br>admin/class-codematrix-b2b-admin.php:3797<br>admin/class-codematrix-b2b-admin.php:8780<br>admin/class-codematrix-b2b-admin.php:8783 |
| `b2bking_columns_group_data()` (deprecated wrapper) | public | 8782 | 1 | admin/class-codematrix-b2b-admin.php:8782 |
| `add_columns_rule_menu()` | public | 3815 | 4 | admin/class-codematrix-b2b-admin.php:78<br>admin/class-codematrix-b2b-admin.php:3815<br>admin/class-codematrix-b2b-admin.php:8789<br>admin/class-codematrix-b2b-admin.php:8792 |
| `b2bking_add_columns_rule_menu()` (deprecated wrapper) | public | 8791 | 1 | admin/class-codematrix-b2b-admin.php:8791 |
| `columns_rule_data()` | public | 3838 | 4 | admin/class-codematrix-b2b-admin.php:80<br>admin/class-codematrix-b2b-admin.php:3838<br>admin/class-codematrix-b2b-admin.php:8798<br>admin/class-codematrix-b2b-admin.php:8801 |
| `b2bking_columns_rule_data()` (deprecated wrapper) | public | 8800 | 1 | admin/class-codematrix-b2b-admin.php:8800 |
| `b2bking_add_columns_conversation_menu()` | public | 4046 | 1 | admin/class-codematrix-b2b-admin.php:4046 |
| `show_user_meta_profile()` | public | 4068 | 6 | admin/class-codematrix-b2b-admin.php:97<br>admin/class-codematrix-b2b-admin.php:98<br>admin/class-codematrix-b2b-admin.php:99<br>admin/class-codematrix-b2b-admin.php:4068<br>admin/class-codematrix-b2b-admin.php:8411<br>admin/class-codematrix-b2b-admin.php:8414 |
| `b2bking_show_user_meta_profile()` (deprecated wrapper) | public | 8413 | 1 | admin/class-codematrix-b2b-admin.php:8413 |
| `save_user_meta_customer_group()` | public | 4603 | 6 | admin/class-codematrix-b2b-admin.php:101<br>admin/class-codematrix-b2b-admin.php:102<br>admin/class-codematrix-b2b-admin.php:103<br>admin/class-codematrix-b2b-admin.php:4603<br>admin/class-codematrix-b2b-admin.php:8420<br>admin/class-codematrix-b2b-admin.php:8423 |
| `b2bking_save_user_meta_customer_group()` (deprecated wrapper) | public | 8422 | 1 | admin/class-codematrix-b2b-admin.php:8422 |
| `add_columns_user_table()` | public | 4704 | 4 | admin/class-codematrix-b2b-admin.php:105<br>admin/class-codematrix-b2b-admin.php:4704<br>admin/class-codematrix-b2b-admin.php:8429<br>admin/class-codematrix-b2b-admin.php:8432 |
| `b2bking_add_columns_user_table()` (deprecated wrapper) | public | 8431 | 1 | admin/class-codematrix-b2b-admin.php:8431 |
| `retrieve_group_column_contents_users_table()` | public | 4709 | 4 | admin/class-codematrix-b2b-admin.php:107<br>admin/class-codematrix-b2b-admin.php:4709<br>admin/class-codematrix-b2b-admin.php:8438<br>admin/class-codematrix-b2b-admin.php:8441 |
| `b2bking_retrieve_group_column_contents_users_table()` (deprecated wrapper) | public | 8440 | 1 | admin/class-codematrix-b2b-admin.php:8440 |
| `enable_visibility_settings_add_category()` | public | 4759 | 4 | admin/class-codematrix-b2b-admin.php:111<br>admin/class-codematrix-b2b-admin.php:4759<br>admin/class-codematrix-b2b-admin.php:8447<br>admin/class-codematrix-b2b-admin.php:8450 |
| `b2bking_enable_visibility_settings_add_category()` (deprecated wrapper) | public | 8449 | 1 | admin/class-codematrix-b2b-admin.php:8449 |
| `enable_visibility_settings_edit_category()` | public | 4833 | 4 | admin/class-codematrix-b2b-admin.php:113<br>admin/class-codematrix-b2b-admin.php:4833<br>admin/class-codematrix-b2b-admin.php:8456<br>admin/class-codematrix-b2b-admin.php:8459 |
| `b2bking_enable_visibility_settings_edit_category()` (deprecated wrapper) | public | 8458 | 1 | admin/class-codematrix-b2b-admin.php:8458 |
| `save_category_visibility_meta_settings()` | public | 4931 | 5 | admin/class-codematrix-b2b-admin.php:115<br>admin/class-codematrix-b2b-admin.php:116<br>admin/class-codematrix-b2b-admin.php:4931<br>admin/class-codematrix-b2b-admin.php:8465<br>admin/class-codematrix-b2b-admin.php:8468 |
| `b2bking_save_category_visibility_meta_settings()` (deprecated wrapper) | public | 8467 | 1 | admin/class-codematrix-b2b-admin.php:8467 |
| `product_visibility_metabox()` | public | 4986 | 4 | admin/class-codematrix-b2b-admin.php:120<br>admin/class-codematrix-b2b-admin.php:4986<br>admin/class-codematrix-b2b-admin.php:8474<br>admin/class-codematrix-b2b-admin.php:8477 |
| `b2bking_product_visibility_metabox()` (deprecated wrapper) | public | 8476 | 2 | admin/class-codematrix-b2b-admin.php:4990<br>admin/class-codematrix-b2b-admin.php:8476 |
| `product_dynamic_rules_metabox_content()` | public | 5010 | 4 | admin/class-codematrix-b2b-admin.php:5001<br>admin/class-codematrix-b2b-admin.php:5010<br>admin/class-codematrix-b2b-admin.php:8483<br>admin/class-codematrix-b2b-admin.php:8486 |
| `b2bking_product_dynamic_rules_metabox_content()` (deprecated wrapper) | public | 8485 | 1 | admin/class-codematrix-b2b-admin.php:8485 |
| `product_visibility_metabox_content()` | public | 5209 | 4 | admin/class-codematrix-b2b-admin.php:4992<br>admin/class-codematrix-b2b-admin.php:5209<br>admin/class-codematrix-b2b-admin.php:8492<br>admin/class-codematrix-b2b-admin.php:8495 |
| `b2bking_product_visibility_metabox_content()` (deprecated wrapper) | public | 8494 | 1 | admin/class-codematrix-b2b-admin.php:8494 |
| `product_visibility_meta_update()` | public | 5224 | 4 | admin/class-codematrix-b2b-admin.php:122<br>admin/class-codematrix-b2b-admin.php:5224<br>admin/class-codematrix-b2b-admin.php:8501<br>admin/class-codematrix-b2b-admin.php:8504 |
| `b2bking_product_visibility_meta_update()` (deprecated wrapper) | public | 8503 | 1 | admin/class-codematrix-b2b-admin.php:8503 |
| `individual_product_pricing_data_save()` | public | 5290 | 4 | admin/class-codematrix-b2b-admin.php:137<br>admin/class-codematrix-b2b-admin.php:5290<br>admin/class-codematrix-b2b-admin.php:8510<br>admin/class-codematrix-b2b-admin.php:8513 |
| `b2bking_individual_product_pricing_data_save()` (deprecated wrapper) | public | 8512 | 1 | admin/class-codematrix-b2b-admin.php:8512 |
| `additional_panel_in_product_page()` | public | 5353 | 4 | admin/class-codematrix-b2b-admin.php:129<br>admin/class-codematrix-b2b-admin.php:5353<br>admin/class-codematrix-b2b-admin.php:8519<br>admin/class-codematrix-b2b-admin.php:8522 |
| `b2bking_additional_panel_in_product_page()` (deprecated wrapper) | public | 8521 | 1 | admin/class-codematrix-b2b-admin.php:8521 |
| `additional_panel_in_product_page_content()` | public | 5362 | 4 | admin/class-codematrix-b2b-admin.php:130<br>admin/class-codematrix-b2b-admin.php:5362<br>admin/class-codematrix-b2b-admin.php:8528<br>admin/class-codematrix-b2b-admin.php:8531 |
| `b2bking_additional_panel_in_product_page_content()` (deprecated wrapper) | public | 8530 | 1 | admin/class-codematrix-b2b-admin.php:8530 |
| `additional_panel_product_save()` | public | 5382 | 4 | admin/class-codematrix-b2b-admin.php:132<br>admin/class-codematrix-b2b-admin.php:5382<br>admin/class-codematrix-b2b-admin.php:8537<br>admin/class-codematrix-b2b-admin.php:8540 |
| `b2bking_additional_panel_product_save()` (deprecated wrapper) | public | 8539 | 1 | admin/class-codematrix-b2b-admin.php:8539 |
| `settings_page()` | public | 5588 | 4 | admin/class-codematrix-b2b-admin.php:160<br>admin/class-codematrix-b2b-admin.php:5588<br>admin/class-codematrix-b2b-admin.php:8636<br>admin/class-codematrix-b2b-admin.php:8639 |
| `b2bking_settings_page()` (deprecated wrapper) | public | 8638 | 1 | admin/class-codematrix-b2b-admin.php:8638 |
| `add_plugin_action_links()` | public | 5767 | 4 | admin/class-codematrix-b2b-admin.php:5741<br>admin/class-codematrix-b2b-admin.php:5767<br>admin/class-codematrix-b2b-admin.php:8834<br>admin/class-codematrix-b2b-admin.php:8837 |
| `b2bking_action_links()` (deprecated wrapper) | public | 8836 | 1 | admin/class-codematrix-b2b-admin.php:8836 |
| `register_settings()` | public | 5786 | 4 | admin/class-codematrix-b2b-admin.php:158<br>admin/class-codematrix-b2b-admin.php:5786<br>admin/class-codematrix-b2b-admin.php:8825<br>admin/class-codematrix-b2b-admin.php:8828 |
| `b2bking_settings_init()` (deprecated wrapper) | public | 8827 | 1 | admin/class-codematrix-b2b-admin.php:8827 |
| `settings_page_content()` | public | 5797 | 4 | admin/class-codematrix-b2b-admin.php:5594<br>admin/class-codematrix-b2b-admin.php:5797<br>admin/class-codematrix-b2b-admin.php:8645<br>admin/class-codematrix-b2b-admin.php:8648 |
| `b2bking_settings_page_content()` (deprecated wrapper) | public | 8647 | 1 | admin/class-codematrix-b2b-admin.php:8647 |
| `maybe_redirect_to_welcome_page()` | public | 5811 | 4 | admin/class-codematrix-b2b-admin.php:17<br>admin/class-codematrix-b2b-admin.php:5811<br>admin/class-codematrix-b2b-admin.php:8546<br>admin/class-codematrix-b2b-admin.php:8549 |
| `b2bking_maybe_redirect_to_welcome_page()` (deprecated wrapper) | public | 8548 | 1 | admin/class-codematrix-b2b-admin.php:8548 |
| `welcome_page_content()` | public | 5850 | 4 | admin/class-codematrix-b2b-admin.php:5685<br>admin/class-codematrix-b2b-admin.php:5850<br>admin/class-codematrix-b2b-admin.php:8708<br>admin/class-codematrix-b2b-admin.php:8711 |
| `b2bking_welcome_page_content()` (deprecated wrapper) | public | 8710 | 1 | admin/class-codematrix-b2b-admin.php:8710 |
| `b2bking_offers_page_content()` | public | 5854 | 1 | admin/class-codematrix-b2b-admin.php:5854 |
| `b2bking_fields_page_content()` | public | 5867 | 1 | admin/class-codematrix-b2b-admin.php:5867 |
| `b2bking_conversations_page_content()` | public | 5880 | 1 | admin/class-codematrix-b2b-admin.php:5880 |
| `b2bking_tools_page_content()` | public | 5893 | 2 | admin/class-codematrix-b2b-admin.php:5893<br>includes/class-codematrix-b2b.php:844 |
| `b2bking_display_modules_cards()` | public | 5906 | 2 | admin/class-codematrix-b2b-admin.php:5906<br>admin/class-codematrix-b2b-admin.php:6024 |
| `profeatures_page_content()` | public | 6006 | 5 | admin/class-codematrix-b2b-admin.php:5730<br>admin/class-codematrix-b2b-admin.php:6006<br>admin/class-codematrix-b2b-admin.php:8744<br>admin/class-codematrix-b2b-admin.php:8747<br>includes/class-codematrix-b2b.php:848 |
| `b2bking_profeatures_page_content()` (deprecated wrapper) | public | 8746 | 1 | admin/class-codematrix-b2b-admin.php:8746 |
| `reports_page_content()` | public | 6034 | 5 | admin/class-codematrix-b2b-admin.php:5651<br>admin/class-codematrix-b2b-admin.php:6034<br>admin/class-codematrix-b2b-admin.php:8681<br>admin/class-codematrix-b2b-admin.php:8684<br>includes/class-codematrix-b2b.php:846 |
| `b2bking_reports_page_content()` (deprecated wrapper) | public | 8683 | 1 | admin/class-codematrix-b2b-admin.php:8683 |
| `groups_page_content()` | public | 6378 | 5 | admin/class-codematrix-b2b-admin.php:5640<br>admin/class-codematrix-b2b-admin.php:6378<br>admin/class-codematrix-b2b-admin.php:8672<br>admin/class-codematrix-b2b-admin.php:8675<br>includes/class-codematrix-b2b.php:828 |
| `b2bking_groups_page_content()` (deprecated wrapper) | public | 8674 | 1 | admin/class-codematrix-b2b-admin.php:8674 |
| `b2c_users_page_content()` | public | 6441 | 5 | admin/class-codematrix-b2b-admin.php:5663<br>admin/class-codematrix-b2b-admin.php:6441<br>admin/class-codematrix-b2b-admin.php:8690<br>admin/class-codematrix-b2b-admin.php:8693<br>includes/class-codematrix-b2b.php:830 |
| `b2bking_b2c_users_page_content()` (deprecated wrapper) | public | 8692 | 1 | admin/class-codematrix-b2b-admin.php:8692 |
| `logged_out_users_page_content()` | public | 6595 | 5 | admin/class-codematrix-b2b-admin.php:5674<br>admin/class-codematrix-b2b-admin.php:6595<br>admin/class-codematrix-b2b-admin.php:8699<br>admin/class-codematrix-b2b-admin.php:8702<br>includes/class-codematrix-b2b.php:832 |
| `b2bking_logged_out_users_page_content()` (deprecated wrapper) | public | 8701 | 1 | admin/class-codematrix-b2b-admin.php:8701 |
| `show_plugin_post_type_header_bar()` | public | 6784 | 4 | admin/class-codematrix-b2b-admin.php:143<br>admin/class-codematrix-b2b-admin.php:6784<br>admin/class-codematrix-b2b-admin.php:8816<br>admin/class-codematrix-b2b-admin.php:8819 |
| `b2bking_show_header_bar_b2bking_posts()` (deprecated wrapper) | public | 8818 | 1 | admin/class-codematrix-b2b-admin.php:8818 |
| `orderform_page_content()` | public | 6817 | 5 | admin/class-codematrix-b2b-admin.php:5696<br>admin/class-codematrix-b2b-admin.php:6817<br>admin/class-codematrix-b2b-admin.php:8717<br>admin/class-codematrix-b2b-admin.php:8720<br>includes/class-codematrix-b2b.php:838 |
| `b2bking_orderform_page_content()` (deprecated wrapper) | public | 8719 | 1 | admin/class-codematrix-b2b-admin.php:8719 |
| `tieredpricing_page_content()` | public | 6838 | 5 | admin/class-codematrix-b2b-admin.php:5707<br>admin/class-codematrix-b2b-admin.php:6838<br>admin/class-codematrix-b2b-admin.php:8726<br>admin/class-codematrix-b2b-admin.php:8729<br>includes/class-codematrix-b2b.php:840 |
| `b2bking_tieredpricing_page_content()` (deprecated wrapper) | public | 8728 | 1 | admin/class-codematrix-b2b-admin.php:8728 |
| `businessregistration_page_content()` | public | 6858 | 5 | admin/class-codematrix-b2b-admin.php:5719<br>admin/class-codematrix-b2b-admin.php:6858<br>admin/class-codematrix-b2b-admin.php:8735<br>admin/class-codematrix-b2b-admin.php:8738<br>includes/class-codematrix-b2b.php:842 |
| `b2bking_businessregistration_page_content()` (deprecated wrapper) | public | 8737 | 1 | admin/class-codematrix-b2b-admin.php:8737 |
| `customers_page_content()` | public | 6878 | 5 | admin/class-codematrix-b2b-admin.php:5629<br>admin/class-codematrix-b2b-admin.php:6878<br>admin/class-codematrix-b2b-admin.php:8663<br>admin/class-codematrix-b2b-admin.php:8666<br>includes/class-codematrix-b2b.php:836 |
| `b2bking_customers_page_content()` (deprecated wrapper) | public | 8665 | 1 | admin/class-codematrix-b2b-admin.php:8665 |
| `b2bking_render_crm_panel()` | public | 7133 | 3 | admin/class-codematrix-b2b-admin.php:4369<br>admin/class-codematrix-b2b-admin.php:7133<br>includes/class-codematrix-b2b.php:1444 |
| `dashboard_page_content()` | public | 7425 | 5 | admin/class-codematrix-b2b-admin.php:5607<br>admin/class-codematrix-b2b-admin.php:7425<br>admin/class-codematrix-b2b-admin.php:8654<br>admin/class-codematrix-b2b-admin.php:8657<br>includes/class-codematrix-b2b.php:834 |
| `b2bking_dashboard_page_content()` (deprecated wrapper) | public | 8656 | 1 | admin/class-codematrix-b2b-admin.php:8656 |
| `b2bking_get_dashboard_data()` | public | 7698 | 3 | admin/class-codematrix-b2b-admin.php:7438<br>admin/class-codematrix-b2b-admin.php:7698<br>includes/class-codematrix-b2b.php:801 |
| `append_custom_fields_to_billing_address()` | public | 7703 | 4 | admin/class-codematrix-b2b-admin.php:126<br>admin/class-codematrix-b2b-admin.php:7703<br>admin/class-codematrix-b2b-admin.php:8807<br>admin/class-codematrix-b2b-admin.php:8810 |
| `b2bking_admin_order_meta_billing()` (deprecated wrapper) | public | 8809 | 1 | admin/class-codematrix-b2b-admin.php:8809 |
| `plugin_dependencies()` | public | 8176 | 4 | admin/class-codematrix-b2b-admin.php:20<br>admin/class-codematrix-b2b-admin.php:8176<br>admin/class-codematrix-b2b-admin.php:8555<br>admin/class-codematrix-b2b-admin.php:8558 |
| `b2bking_plugin_dependencies()` (deprecated wrapper) | public | 8557 | 1 | admin/class-codematrix-b2b-admin.php:8557 |
| `b2bking_onboarding_notification()` | public | 8189 | 1 | admin/class-codematrix-b2b-admin.php:8189 |
| `quotefields_howto()` | public | 8203 | 4 | admin/class-codematrix-b2b-admin.php:9<br>admin/class-codematrix-b2b-admin.php:8203<br>admin/class-codematrix-b2b-admin.php:8564<br>admin/class-codematrix-b2b-admin.php:8567 |
| `b2bking_quotefields_howto()` (deprecated wrapper) | public | 8566 | 1 | admin/class-codematrix-b2b-admin.php:8566 |
| `groups_howto()` | public | 8220 | 4 | admin/class-codematrix-b2b-admin.php:8<br>admin/class-codematrix-b2b-admin.php:8220<br>admin/class-codematrix-b2b-admin.php:8573<br>admin/class-codematrix-b2b-admin.php:8576 |
| `b2bking_groups_howto()` (deprecated wrapper) | public | 8575 | 1 | admin/class-codematrix-b2b-admin.php:8575 |
| `conversations_howto()` | public | 8236 | 4 | admin/class-codematrix-b2b-admin.php:10<br>admin/class-codematrix-b2b-admin.php:8236<br>admin/class-codematrix-b2b-admin.php:8582<br>admin/class-codematrix-b2b-admin.php:8585 |
| `b2bking_conversations_howto()` (deprecated wrapper) | public | 8584 | 1 | admin/class-codematrix-b2b-admin.php:8584 |
| `offers_howto()` | public | 8252 | 4 | admin/class-codematrix-b2b-admin.php:11<br>admin/class-codematrix-b2b-admin.php:8252<br>admin/class-codematrix-b2b-admin.php:8591<br>admin/class-codematrix-b2b-admin.php:8594 |
| `b2bking_offers_howto()` (deprecated wrapper) | public | 8593 | 1 | admin/class-codematrix-b2b-admin.php:8593 |
| `rules_howto()` | public | 8268 | 4 | admin/class-codematrix-b2b-admin.php:12<br>admin/class-codematrix-b2b-admin.php:8268<br>admin/class-codematrix-b2b-admin.php:8600<br>admin/class-codematrix-b2b-admin.php:8603 |
| `b2bking_rules_howto()` (deprecated wrapper) | public | 8602 | 1 | admin/class-codematrix-b2b-admin.php:8602 |
| `roles_howto()` | public | 8284 | 4 | admin/class-codematrix-b2b-admin.php:13<br>admin/class-codematrix-b2b-admin.php:8284<br>admin/class-codematrix-b2b-admin.php:8609<br>admin/class-codematrix-b2b-admin.php:8612 |
| `b2bking_roles_howto()` (deprecated wrapper) | public | 8611 | 1 | admin/class-codematrix-b2b-admin.php:8611 |
| `fields_howto()` | public | 8300 | 4 | admin/class-codematrix-b2b-admin.php:14<br>admin/class-codematrix-b2b-admin.php:8300<br>admin/class-codematrix-b2b-admin.php:8618<br>admin/class-codematrix-b2b-admin.php:8621 |
| `b2bking_fields_howto()` (deprecated wrapper) | public | 8620 | 1 | admin/class-codematrix-b2b-admin.php:8620 |
| `customers_howto()` | public | 8316 | 4 | admin/class-codematrix-b2b-admin.php:15<br>admin/class-codematrix-b2b-admin.php:8316<br>admin/class-codematrix-b2b-admin.php:8627<br>admin/class-codematrix-b2b-admin.php:8630 |
| `b2bking_customers_howto()` (deprecated wrapper) | public | 8629 | 1 | admin/class-codematrix-b2b-admin.php:8629 |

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

# PHP method cross-reference: legacy identifiers

**Дата:** 3 декабря 2026 года.  
**Ветка:** `main`.  
**Scope:** 12 собственных class files; 174 public legacy method names остаются доступными: 109 исходных legacy declarations и 65 deprecated compatibility wrappers. Шестьдесят пять новых CodeMatrix method names отражены отдельно. Глобальные функции `b2bking()` и `b2bking_limit_groups_number_text()` исключены.  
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
| `register_post_type_custom_role()` | public | 168 | 5 | admin/class-codematrix-b2b-admin.php:84<br>admin/class-codematrix-b2b-admin.php:168<br>admin/class-codematrix-b2b-admin.php:8384<br>admin/class-codematrix-b2b-admin.php:8387<br>includes/class-codematrix-b2b-activator.php:20 |
| `b2bking_register_post_type_custom_role()` (deprecated wrapper) | public | 8386 | 1 | admin/class-codematrix-b2b-admin.php:8386 |
| `custom_role_metaboxes()` | public | 221 | 4 | admin/class-codematrix-b2b-admin.php:86<br>admin/class-codematrix-b2b-admin.php:221<br>admin/class-codematrix-b2b-admin.php:8339<br>admin/class-codematrix-b2b-admin.php:8342 |
| `b2bking_custom_role_metaboxes()` (deprecated wrapper) | public | 8341 | 1 | admin/class-codematrix-b2b-admin.php:8341 |
| `custom_role_settings_metabox_content()` | public | 236 | 4 | admin/class-codematrix-b2b-admin.php:227<br>admin/class-codematrix-b2b-admin.php:236<br>admin/class-codematrix-b2b-admin.php:8348<br>admin/class-codematrix-b2b-admin.php:8351 |
| `b2bking_custom_role_settings_metabox_content()` (deprecated wrapper) | public | 8350 | 1 | admin/class-codematrix-b2b-admin.php:8350 |
| `save_custom_role_metaboxes()` | public | 337 | 4 | admin/class-codematrix-b2b-admin.php:88<br>admin/class-codematrix-b2b-admin.php:337<br>admin/class-codematrix-b2b-admin.php:8357<br>admin/class-codematrix-b2b-admin.php:8360 |
| `b2bking_save_custom_role_metaboxes()` (deprecated wrapper) | public | 8359 | 1 | admin/class-codematrix-b2b-admin.php:8359 |
| `add_columns_custom_role_menu()` | public | 381 | 4 | admin/class-codematrix-b2b-admin.php:90<br>admin/class-codematrix-b2b-admin.php:381<br>admin/class-codematrix-b2b-admin.php:8393<br>admin/class-codematrix-b2b-admin.php:8396 |
| `b2bking_add_columns_custom_role_menu()` (deprecated wrapper) | public | 8395 | 1 | admin/class-codematrix-b2b-admin.php:8395 |
| `columns_custom_role_data()` | public | 401 | 4 | admin/class-codematrix-b2b-admin.php:92<br>admin/class-codematrix-b2b-admin.php:401<br>admin/class-codematrix-b2b-admin.php:8402<br>admin/class-codematrix-b2b-admin.php:8405 |
| `b2bking_columns_custom_role_data()` (deprecated wrapper) | public | 8404 | 1 | admin/class-codematrix-b2b-admin.php:8404 |
| `b2bking_register_post_type_custom_field()` | public | 451 | 1 | admin/class-codematrix-b2b-admin.php:451 |
| `b2bking_custom_field_metaboxes()` | public | 504 | 1 | admin/class-codematrix-b2b-admin.php:504 |
| `b2bking_custom_field_settings_metabox_content()` | public | 526 | 2 | admin/class-codematrix-b2b-admin.php:510<br>admin/class-codematrix-b2b-admin.php:526 |
| `b2bking_custom_field_billing_connection_metabox_content()` | public | 706 | 2 | admin/class-codematrix-b2b-admin.php:518<br>admin/class-codematrix-b2b-admin.php:706 |
| `b2bking_save_custom_field_metaboxes()` | public | 876 | 1 | admin/class-codematrix-b2b-admin.php:876 |
| `b2bking_add_columns_custom_field_menu()` | public | 991 | 1 | admin/class-codematrix-b2b-admin.php:991 |
| `b2bking_columns_custom_field_data()` | public | 1012 | 1 | admin/class-codematrix-b2b-admin.php:1012 |
| `register_post_type_customer_groups()` | public | 1074 | 5 | admin/class-codematrix-b2b-admin.php:60<br>admin/class-codematrix-b2b-admin.php:1074<br>admin/class-codematrix-b2b-admin.php:8753<br>admin/class-codematrix-b2b-admin.php:8756<br>includes/class-codematrix-b2b-activator.php:18 |
| `b2bking_register_post_type_customer_groups()` (deprecated wrapper) | public | 8755 | 1 | admin/class-codematrix-b2b-admin.php:8755 |
| `groups_metaboxes()` | public | 1127 | 4 | admin/class-codematrix-b2b-admin.php:62<br>admin/class-codematrix-b2b-admin.php:1127<br>admin/class-codematrix-b2b-admin.php:1160<br>admin/class-codematrix-b2b-admin.php:1162 |
| `b2bking_groups_metaboxes()` (deprecated wrapper) | public | 1161 | 1 | admin/class-codematrix-b2b-admin.php:1161 |
| `group_payment_shipping_metabox_content()` | public | 1166 | 4 | admin/class-codematrix-b2b-admin.php:1133<br>admin/class-codematrix-b2b-admin.php:1166<br>admin/class-codematrix-b2b-admin.php:1305<br>admin/class-codematrix-b2b-admin.php:1307 |
| `b2bking_group_payment_shipping_metabox_content()` (deprecated wrapper) | public | 1306 | 1 | admin/class-codematrix-b2b-admin.php:1306 |
| `group_users_metabox_content()` | public | 1311 | 4 | admin/class-codematrix-b2b-admin.php:1143<br>admin/class-codematrix-b2b-admin.php:1311<br>admin/class-codematrix-b2b-admin.php:1348<br>admin/class-codematrix-b2b-admin.php:1350 |
| `b2bking_group_users_metabox_content()` (deprecated wrapper) | public | 1349 | 1 | admin/class-codematrix-b2b-admin.php:1349 |
| `group_rules_metabox_content()` | public | 1354 | 4 | admin/class-codematrix-b2b-admin.php:1151<br>admin/class-codematrix-b2b-admin.php:1354<br>admin/class-codematrix-b2b-admin.php:1536<br>admin/class-codematrix-b2b-admin.php:1538 |
| `b2bking_group_rules_metabox_content()` (deprecated wrapper) | public | 1537 | 1 | admin/class-codematrix-b2b-admin.php:1537 |
| `save_groups_metaboxes()` | public | 1542 | 4 | admin/class-codematrix-b2b-admin.php:64<br>admin/class-codematrix-b2b-admin.php:1542<br>admin/class-codematrix-b2b-admin.php:1673<br>admin/class-codematrix-b2b-admin.php:1675 |
| `b2bking_save_groups_metaboxes()` (deprecated wrapper) | public | 1674 | 1 | admin/class-codematrix-b2b-admin.php:1674 |
| `register_post_type_dynamic_rules()` | public | 1679 | 5 | admin/class-codematrix-b2b-admin.php:72<br>admin/class-codematrix-b2b-admin.php:1679<br>admin/class-codematrix-b2b-admin.php:8762<br>admin/class-codematrix-b2b-admin.php:8765<br>includes/class-codematrix-b2b-activator.php:19 |
| `b2bking_register_post_type_dynamic_rules()` (deprecated wrapper) | public | 8764 | 1 | admin/class-codematrix-b2b-admin.php:8764 |
| `rules_metaboxes()` | public | 1732 | 4 | admin/class-codematrix-b2b-admin.php:74<br>admin/class-codematrix-b2b-admin.php:1732<br>admin/class-codematrix-b2b-admin.php:8366<br>admin/class-codematrix-b2b-admin.php:8369 |
| `b2bking_rules_metaboxes()` (deprecated wrapper) | public | 8368 | 1 | admin/class-codematrix-b2b-admin.php:8368 |
| `rule_details_metabox_content()` | public | 1756 | 4 | admin/class-codematrix-b2b-admin.php:1738<br>admin/class-codematrix-b2b-admin.php:1749<br>admin/class-codematrix-b2b-admin.php:1752<br>admin/class-codematrix-b2b-admin.php:1756 |
| `b2bking_rule_details_metabox_content()` (deprecated wrapper) | public | 1751 | 1 | admin/class-codematrix-b2b-admin.php:1751 |
| `b2bking_calculate_rule_numbers_database()` | public | 2361 | 6 | admin/class-codematrix-b2b-admin.php:54<br>admin/class-codematrix-b2b-admin.php:2361<br>admin/class-codematrix-b2b-admin.php:3122<br>includes/class-codematrix-b2b-global-helper.php:2581<br>includes/class-codematrix-b2b.php:304<br>includes/class-codematrix-b2b.php:1993 |
| `save_rules_metaboxes()` | public | 2944 | 4 | admin/class-codematrix-b2b-admin.php:76<br>admin/class-codematrix-b2b-admin.php:2944<br>admin/class-codematrix-b2b-admin.php:8375<br>admin/class-codematrix-b2b-admin.php:8378 |
| `b2bking_save_rules_metaboxes()` (deprecated wrapper) | public | 8377 | 1 | admin/class-codematrix-b2b-admin.php:8377 |
| `b2bking_register_post_type_offer()` | public | 3127 | 1 | admin/class-codematrix-b2b-admin.php:3127 |
| `b2bking_offers_metaboxes()` | public | 3179 | 1 | admin/class-codematrix-b2b-admin.php:3179 |
| `offer_details_metabox_content()` | public | 3210 | 4 | admin/class-codematrix-b2b-admin.php:3193<br>admin/class-codematrix-b2b-admin.php:3210<br>admin/class-codematrix-b2b-admin.php:3315<br>admin/class-codematrix-b2b-admin.php:3318 |
| `b2bking_offer_details_metabox_content()` (deprecated wrapper) | public | 3317 | 1 | admin/class-codematrix-b2b-admin.php:3317 |
| `offer_customtext_metabox_content()` | public | 3321 | 4 | admin/class-codematrix-b2b-admin.php:3201<br>admin/class-codematrix-b2b-admin.php:3321<br>admin/class-codematrix-b2b-admin.php:3344<br>admin/class-codematrix-b2b-admin.php:3347 |
| `b2bking_offer_customtext_metabox_content()` (deprecated wrapper) | public | 3346 | 1 | admin/class-codematrix-b2b-admin.php:3346 |
| `b2bking_save_offers_metaboxes()` | public | 3351 | 1 | admin/class-codematrix-b2b-admin.php:3351 |
| `offer_access_metabox_content()` | public | 3408 | 4 | admin/class-codematrix-b2b-admin.php:3185<br>admin/class-codematrix-b2b-admin.php:3408<br>admin/class-codematrix-b2b-admin.php:3482<br>admin/class-codematrix-b2b-admin.php:3485 |
| `b2bking_offer_access_metabox_content()` (deprecated wrapper) | public | 3484 | 1 | admin/class-codematrix-b2b-admin.php:3484 |
| `b2bking_register_post_type_conversation()` | public | 3489 | 1 | admin/class-codematrix-b2b-admin.php:3489 |
| `b2bking_conversations_metaboxes()` | public | 3541 | 1 | admin/class-codematrix-b2b-admin.php:3541 |
| `b2bking_conversation_details_metabox_content()` | public | 3564 | 2 | admin/class-codematrix-b2b-admin.php:3547<br>admin/class-codematrix-b2b-admin.php:3564 |
| `b2bking_conversation_messaging_metabox_content()` | public | 3609 | 2 | admin/class-codematrix-b2b-admin.php:3555<br>admin/class-codematrix-b2b-admin.php:3609 |
| `b2bking_save_conversations_metaboxes()` | public | 3670 | 1 | admin/class-codematrix-b2b-admin.php:3670 |
| `b2bking_add_columns_offer_menu()` | public | 3727 | 1 | admin/class-codematrix-b2b-admin.php:3727 |
| `b2bking_columns_offer_data()` | public | 3745 | 1 | admin/class-codematrix-b2b-admin.php:3745 |
| `b2bking_hide_offer_post()` | public | 3773 | 1 | admin/class-codematrix-b2b-admin.php:3773 |
| `add_columns_group_menu()` | public | 3780 | 4 | admin/class-codematrix-b2b-admin.php:66<br>admin/class-codematrix-b2b-admin.php:3780<br>admin/class-codematrix-b2b-admin.php:8771<br>admin/class-codematrix-b2b-admin.php:8774 |
| `b2bking_add_columns_group_menu()` (deprecated wrapper) | public | 8773 | 1 | admin/class-codematrix-b2b-admin.php:8773 |
| `columns_group_data()` | public | 3797 | 4 | admin/class-codematrix-b2b-admin.php:68<br>admin/class-codematrix-b2b-admin.php:3797<br>admin/class-codematrix-b2b-admin.php:8780<br>admin/class-codematrix-b2b-admin.php:8783 |
| `b2bking_columns_group_data()` (deprecated wrapper) | public | 8782 | 1 | admin/class-codematrix-b2b-admin.php:8782 |
| `add_columns_rule_menu()` | public | 3815 | 4 | admin/class-codematrix-b2b-admin.php:78<br>admin/class-codematrix-b2b-admin.php:3815<br>admin/class-codematrix-b2b-admin.php:8789<br>admin/class-codematrix-b2b-admin.php:8792 |
| `b2bking_add_columns_rule_menu()` (deprecated wrapper) | public | 8791 | 1 | admin/class-codematrix-b2b-admin.php:8791 |
| `columns_rule_data()` | public | 3838 | 4 | admin/class-codematrix-b2b-admin.php:80<br>admin/class-codematrix-b2b-admin.php:3838<br>admin/class-codematrix-b2b-admin.php:8798<br>admin/class-codematrix-b2b-admin.php:8801 |
| `b2bking_columns_rule_data()` (deprecated wrapper) | public | 8800 | 1 | admin/class-codematrix-b2b-admin.php:8800 |
| `b2bking_add_columns_conversation_menu()` | public | 4046 | 1 | admin/class-codematrix-b2b-admin.php:4046 |
| `show_user_meta_profile()` | public | 4068 | 6 | admin/class-codematrix-b2b-admin.php:97<br>admin/class-codematrix-b2b-admin.php:98<br>admin/class-codematrix-b2b-admin.php:99<br>admin/class-codematrix-b2b-admin.php:4068<br>admin/class-codematrix-b2b-admin.php:8411<br>admin/class-codematrix-b2b-admin.php:8414 |
| `b2bking_show_user_meta_profile()` (deprecated wrapper) | public | 8413 | 1 | admin/class-codematrix-b2b-admin.php:8413 |
| `save_user_meta_customer_group()` | public | 4603 | 6 | admin/class-codematrix-b2b-admin.php:101<br>admin/class-codematrix-b2b-admin.php:102<br>admin/class-codematrix-b2b-admin.php:103<br>admin/class-codematrix-b2b-admin.php:4603<br>admin/class-codematrix-b2b-admin.php:8420<br>admin/class-codematrix-b2b-admin.php:8423 |
| `b2bking_save_user_meta_customer_group()` (deprecated wrapper) | public | 8422 | 1 | admin/class-codematrix-b2b-admin.php:8422 |
| `add_columns_user_table()` | public | 4704 | 4 | admin/class-codematrix-b2b-admin.php:105<br>admin/class-codematrix-b2b-admin.php:4704<br>admin/class-codematrix-b2b-admin.php:8429<br>admin/class-codematrix-b2b-admin.php:8432 |
| `b2bking_add_columns_user_table()` (deprecated wrapper) | public | 8431 | 1 | admin/class-codematrix-b2b-admin.php:8431 |
| `retrieve_group_column_contents_users_table()` | public | 4709 | 4 | admin/class-codematrix-b2b-admin.php:107<br>admin/class-codematrix-b2b-admin.php:4709<br>admin/class-codematrix-b2b-admin.php:8438<br>admin/class-codematrix-b2b-admin.php:8441 |
| `b2bking_retrieve_group_column_contents_users_table()` (deprecated wrapper) | public | 8440 | 1 | admin/class-codematrix-b2b-admin.php:8440 |
| `enable_visibility_settings_add_category()` | public | 4759 | 4 | admin/class-codematrix-b2b-admin.php:111<br>admin/class-codematrix-b2b-admin.php:4759<br>admin/class-codematrix-b2b-admin.php:8447<br>admin/class-codematrix-b2b-admin.php:8450 |
| `b2bking_enable_visibility_settings_add_category()` (deprecated wrapper) | public | 8449 | 1 | admin/class-codematrix-b2b-admin.php:8449 |
| `enable_visibility_settings_edit_category()` | public | 4833 | 4 | admin/class-codematrix-b2b-admin.php:113<br>admin/class-codematrix-b2b-admin.php:4833<br>admin/class-codematrix-b2b-admin.php:8456<br>admin/class-codematrix-b2b-admin.php:8459 |
| `b2bking_enable_visibility_settings_edit_category()` (deprecated wrapper) | public | 8458 | 1 | admin/class-codematrix-b2b-admin.php:8458 |
| `save_category_visibility_meta_settings()` | public | 4931 | 5 | admin/class-codematrix-b2b-admin.php:115<br>admin/class-codematrix-b2b-admin.php:116<br>admin/class-codematrix-b2b-admin.php:4931<br>admin/class-codematrix-b2b-admin.php:8465<br>admin/class-codematrix-b2b-admin.php:8468 |
| `b2bking_save_category_visibility_meta_settings()` (deprecated wrapper) | public | 8467 | 1 | admin/class-codematrix-b2b-admin.php:8467 |
| `product_visibility_metabox()` | public | 4986 | 4 | admin/class-codematrix-b2b-admin.php:120<br>admin/class-codematrix-b2b-admin.php:4986<br>admin/class-codematrix-b2b-admin.php:8474<br>admin/class-codematrix-b2b-admin.php:8477 |
| `b2bking_product_visibility_metabox()` (deprecated wrapper) | public | 8476 | 2 | admin/class-codematrix-b2b-admin.php:4990<br>admin/class-codematrix-b2b-admin.php:8476 |
| `product_dynamic_rules_metabox_content()` | public | 5010 | 4 | admin/class-codematrix-b2b-admin.php:5001<br>admin/class-codematrix-b2b-admin.php:5010<br>admin/class-codematrix-b2b-admin.php:8483<br>admin/class-codematrix-b2b-admin.php:8486 |
| `b2bking_product_dynamic_rules_metabox_content()` (deprecated wrapper) | public | 8485 | 1 | admin/class-codematrix-b2b-admin.php:8485 |
| `product_visibility_metabox_content()` | public | 5209 | 4 | admin/class-codematrix-b2b-admin.php:4992<br>admin/class-codematrix-b2b-admin.php:5209<br>admin/class-codematrix-b2b-admin.php:8492<br>admin/class-codematrix-b2b-admin.php:8495 |
| `b2bking_product_visibility_metabox_content()` (deprecated wrapper) | public | 8494 | 1 | admin/class-codematrix-b2b-admin.php:8494 |
| `product_visibility_meta_update()` | public | 5224 | 4 | admin/class-codematrix-b2b-admin.php:122<br>admin/class-codematrix-b2b-admin.php:5224<br>admin/class-codematrix-b2b-admin.php:8501<br>admin/class-codematrix-b2b-admin.php:8504 |
| `b2bking_product_visibility_meta_update()` (deprecated wrapper) | public | 8503 | 1 | admin/class-codematrix-b2b-admin.php:8503 |
| `individual_product_pricing_data_save()` | public | 5290 | 4 | admin/class-codematrix-b2b-admin.php:137<br>admin/class-codematrix-b2b-admin.php:5290<br>admin/class-codematrix-b2b-admin.php:8510<br>admin/class-codematrix-b2b-admin.php:8513 |
| `b2bking_individual_product_pricing_data_save()` (deprecated wrapper) | public | 8512 | 1 | admin/class-codematrix-b2b-admin.php:8512 |
| `additional_panel_in_product_page()` | public | 5353 | 4 | admin/class-codematrix-b2b-admin.php:129<br>admin/class-codematrix-b2b-admin.php:5353<br>admin/class-codematrix-b2b-admin.php:8519<br>admin/class-codematrix-b2b-admin.php:8522 |
| `b2bking_additional_panel_in_product_page()` (deprecated wrapper) | public | 8521 | 1 | admin/class-codematrix-b2b-admin.php:8521 |
| `additional_panel_in_product_page_content()` | public | 5362 | 4 | admin/class-codematrix-b2b-admin.php:130<br>admin/class-codematrix-b2b-admin.php:5362<br>admin/class-codematrix-b2b-admin.php:8528<br>admin/class-codematrix-b2b-admin.php:8531 |
| `b2bking_additional_panel_in_product_page_content()` (deprecated wrapper) | public | 8530 | 1 | admin/class-codematrix-b2b-admin.php:8530 |
| `additional_panel_product_save()` | public | 5382 | 4 | admin/class-codematrix-b2b-admin.php:132<br>admin/class-codematrix-b2b-admin.php:5382<br>admin/class-codematrix-b2b-admin.php:8537<br>admin/class-codematrix-b2b-admin.php:8540 |
| `b2bking_additional_panel_product_save()` (deprecated wrapper) | public | 8539 | 1 | admin/class-codematrix-b2b-admin.php:8539 |
| `settings_page()` | public | 5588 | 4 | admin/class-codematrix-b2b-admin.php:160<br>admin/class-codematrix-b2b-admin.php:5588<br>admin/class-codematrix-b2b-admin.php:8636<br>admin/class-codematrix-b2b-admin.php:8639 |
| `b2bking_settings_page()` (deprecated wrapper) | public | 8638 | 1 | admin/class-codematrix-b2b-admin.php:8638 |
| `add_plugin_action_links()` | public | 5767 | 4 | admin/class-codematrix-b2b-admin.php:5741<br>admin/class-codematrix-b2b-admin.php:5767<br>admin/class-codematrix-b2b-admin.php:8834<br>admin/class-codematrix-b2b-admin.php:8837 |
| `b2bking_action_links()` (deprecated wrapper) | public | 8836 | 1 | admin/class-codematrix-b2b-admin.php:8836 |
| `register_settings()` | public | 5786 | 4 | admin/class-codematrix-b2b-admin.php:158<br>admin/class-codematrix-b2b-admin.php:5786<br>admin/class-codematrix-b2b-admin.php:8825<br>admin/class-codematrix-b2b-admin.php:8828 |
| `b2bking_settings_init()` (deprecated wrapper) | public | 8827 | 1 | admin/class-codematrix-b2b-admin.php:8827 |
| `settings_page_content()` | public | 5797 | 4 | admin/class-codematrix-b2b-admin.php:5594<br>admin/class-codematrix-b2b-admin.php:5797<br>admin/class-codematrix-b2b-admin.php:8645<br>admin/class-codematrix-b2b-admin.php:8648 |
| `b2bking_settings_page_content()` (deprecated wrapper) | public | 8647 | 1 | admin/class-codematrix-b2b-admin.php:8647 |
| `maybe_redirect_to_welcome_page()` | public | 5811 | 4 | admin/class-codematrix-b2b-admin.php:17<br>admin/class-codematrix-b2b-admin.php:5811<br>admin/class-codematrix-b2b-admin.php:8546<br>admin/class-codematrix-b2b-admin.php:8549 |
| `b2bking_maybe_redirect_to_welcome_page()` (deprecated wrapper) | public | 8548 | 1 | admin/class-codematrix-b2b-admin.php:8548 |
| `welcome_page_content()` | public | 5850 | 4 | admin/class-codematrix-b2b-admin.php:5685<br>admin/class-codematrix-b2b-admin.php:5850<br>admin/class-codematrix-b2b-admin.php:8708<br>admin/class-codematrix-b2b-admin.php:8711 |
| `b2bking_welcome_page_content()` (deprecated wrapper) | public | 8710 | 1 | admin/class-codematrix-b2b-admin.php:8710 |
| `b2bking_offers_page_content()` | public | 5854 | 1 | admin/class-codematrix-b2b-admin.php:5854 |
| `b2bking_fields_page_content()` | public | 5867 | 1 | admin/class-codematrix-b2b-admin.php:5867 |
| `b2bking_conversations_page_content()` | public | 5880 | 1 | admin/class-codematrix-b2b-admin.php:5880 |
| `b2bking_tools_page_content()` | public | 5893 | 2 | admin/class-codematrix-b2b-admin.php:5893<br>includes/class-codematrix-b2b.php:844 |
| `b2bking_display_modules_cards()` | public | 5906 | 2 | admin/class-codematrix-b2b-admin.php:5906<br>admin/class-codematrix-b2b-admin.php:6024 |
| `profeatures_page_content()` | public | 6006 | 5 | admin/class-codematrix-b2b-admin.php:5730<br>admin/class-codematrix-b2b-admin.php:6006<br>admin/class-codematrix-b2b-admin.php:8744<br>admin/class-codematrix-b2b-admin.php:8747<br>includes/class-codematrix-b2b.php:848 |
| `b2bking_profeatures_page_content()` (deprecated wrapper) | public | 8746 | 1 | admin/class-codematrix-b2b-admin.php:8746 |
| `reports_page_content()` | public | 6034 | 5 | admin/class-codematrix-b2b-admin.php:5651<br>admin/class-codematrix-b2b-admin.php:6034<br>admin/class-codematrix-b2b-admin.php:8681<br>admin/class-codematrix-b2b-admin.php:8684<br>includes/class-codematrix-b2b.php:846 |
| `b2bking_reports_page_content()` (deprecated wrapper) | public | 8683 | 1 | admin/class-codematrix-b2b-admin.php:8683 |
| `groups_page_content()` | public | 6378 | 5 | admin/class-codematrix-b2b-admin.php:5640<br>admin/class-codematrix-b2b-admin.php:6378<br>admin/class-codematrix-b2b-admin.php:8672<br>admin/class-codematrix-b2b-admin.php:8675<br>includes/class-codematrix-b2b.php:828 |
| `b2bking_groups_page_content()` (deprecated wrapper) | public | 8674 | 1 | admin/class-codematrix-b2b-admin.php:8674 |
| `b2c_users_page_content()` | public | 6441 | 5 | admin/class-codematrix-b2b-admin.php:5663<br>admin/class-codematrix-b2b-admin.php:6441<br>admin/class-codematrix-b2b-admin.php:8690<br>admin/class-codematrix-b2b-admin.php:8693<br>includes/class-codematrix-b2b.php:830 |
| `b2bking_b2c_users_page_content()` (deprecated wrapper) | public | 8692 | 1 | admin/class-codematrix-b2b-admin.php:8692 |
| `logged_out_users_page_content()` | public | 6595 | 5 | admin/class-codematrix-b2b-admin.php:5674<br>admin/class-codematrix-b2b-admin.php:6595<br>admin/class-codematrix-b2b-admin.php:8699<br>admin/class-codematrix-b2b-admin.php:8702<br>includes/class-codematrix-b2b.php:832 |
| `b2bking_logged_out_users_page_content()` (deprecated wrapper) | public | 8701 | 1 | admin/class-codematrix-b2b-admin.php:8701 |
| `show_plugin_post_type_header_bar()` | public | 6784 | 4 | admin/class-codematrix-b2b-admin.php:143<br>admin/class-codematrix-b2b-admin.php:6784<br>admin/class-codematrix-b2b-admin.php:8816<br>admin/class-codematrix-b2b-admin.php:8819 |
| `b2bking_show_header_bar_b2bking_posts()` (deprecated wrapper) | public | 8818 | 1 | admin/class-codematrix-b2b-admin.php:8818 |
| `orderform_page_content()` | public | 6817 | 5 | admin/class-codematrix-b2b-admin.php:5696<br>admin/class-codematrix-b2b-admin.php:6817<br>admin/class-codematrix-b2b-admin.php:8717<br>admin/class-codematrix-b2b-admin.php:8720<br>includes/class-codematrix-b2b.php:838 |
| `b2bking_orderform_page_content()` (deprecated wrapper) | public | 8719 | 1 | admin/class-codematrix-b2b-admin.php:8719 |
| `tieredpricing_page_content()` | public | 6838 | 5 | admin/class-codematrix-b2b-admin.php:5707<br>admin/class-codematrix-b2b-admin.php:6838<br>admin/class-codematrix-b2b-admin.php:8726<br>admin/class-codematrix-b2b-admin.php:8729<br>includes/class-codematrix-b2b.php:840 |
| `b2bking_tieredpricing_page_content()` (deprecated wrapper) | public | 8728 | 1 | admin/class-codematrix-b2b-admin.php:8728 |
| `businessregistration_page_content()` | public | 6858 | 5 | admin/class-codematrix-b2b-admin.php:5719<br>admin/class-codematrix-b2b-admin.php:6858<br>admin/class-codematrix-b2b-admin.php:8735<br>admin/class-codematrix-b2b-admin.php:8738<br>includes/class-codematrix-b2b.php:842 |
| `b2bking_businessregistration_page_content()` (deprecated wrapper) | public | 8737 | 1 | admin/class-codematrix-b2b-admin.php:8737 |
| `customers_page_content()` | public | 6878 | 5 | admin/class-codematrix-b2b-admin.php:5629<br>admin/class-codematrix-b2b-admin.php:6878<br>admin/class-codematrix-b2b-admin.php:8663<br>admin/class-codematrix-b2b-admin.php:8666<br>includes/class-codematrix-b2b.php:836 |
| `b2bking_customers_page_content()` (deprecated wrapper) | public | 8665 | 1 | admin/class-codematrix-b2b-admin.php:8665 |
| `b2bking_render_crm_panel()` | public | 7133 | 3 | admin/class-codematrix-b2b-admin.php:4369<br>admin/class-codematrix-b2b-admin.php:7133<br>includes/class-codematrix-b2b.php:1444 |
| `dashboard_page_content()` | public | 7425 | 5 | admin/class-codematrix-b2b-admin.php:5607<br>admin/class-codematrix-b2b-admin.php:7425<br>admin/class-codematrix-b2b-admin.php:8654<br>admin/class-codematrix-b2b-admin.php:8657<br>includes/class-codematrix-b2b.php:834 |
| `b2bking_dashboard_page_content()` (deprecated wrapper) | public | 8656 | 1 | admin/class-codematrix-b2b-admin.php:8656 |
| `b2bking_get_dashboard_data()` | public | 7698 | 3 | admin/class-codematrix-b2b-admin.php:7438<br>admin/class-codematrix-b2b-admin.php:7698<br>includes/class-codematrix-b2b.php:801 |
| `append_custom_fields_to_billing_address()` | public | 7703 | 4 | admin/class-codematrix-b2b-admin.php:126<br>admin/class-codematrix-b2b-admin.php:7703<br>admin/class-codematrix-b2b-admin.php:8807<br>admin/class-codematrix-b2b-admin.php:8810 |
| `b2bking_admin_order_meta_billing()` (deprecated wrapper) | public | 8809 | 1 | admin/class-codematrix-b2b-admin.php:8809 |
| `plugin_dependencies()` | public | 8176 | 4 | admin/class-codematrix-b2b-admin.php:20<br>admin/class-codematrix-b2b-admin.php:8176<br>admin/class-codematrix-b2b-admin.php:8555<br>admin/class-codematrix-b2b-admin.php:8558 |
| `b2bking_plugin_dependencies()` (deprecated wrapper) | public | 8557 | 1 | admin/class-codematrix-b2b-admin.php:8557 |
| `b2bking_onboarding_notification()` | public | 8189 | 1 | admin/class-codematrix-b2b-admin.php:8189 |
| `quotefields_howto()` | public | 8203 | 4 | admin/class-codematrix-b2b-admin.php:9<br>admin/class-codematrix-b2b-admin.php:8203<br>admin/class-codematrix-b2b-admin.php:8564<br>admin/class-codematrix-b2b-admin.php:8567 |
| `b2bking_quotefields_howto()` (deprecated wrapper) | public | 8566 | 1 | admin/class-codematrix-b2b-admin.php:8566 |
| `groups_howto()` | public | 8220 | 4 | admin/class-codematrix-b2b-admin.php:8<br>admin/class-codematrix-b2b-admin.php:8220<br>admin/class-codematrix-b2b-admin.php:8573<br>admin/class-codematrix-b2b-admin.php:8576 |
| `b2bking_groups_howto()` (deprecated wrapper) | public | 8575 | 1 | admin/class-codematrix-b2b-admin.php:8575 |
| `conversations_howto()` | public | 8236 | 4 | admin/class-codematrix-b2b-admin.php:10<br>admin/class-codematrix-b2b-admin.php:8236<br>admin/class-codematrix-b2b-admin.php:8582<br>admin/class-codematrix-b2b-admin.php:8585 |
| `b2bking_conversations_howto()` (deprecated wrapper) | public | 8584 | 1 | admin/class-codematrix-b2b-admin.php:8584 |
| `offers_howto()` | public | 8252 | 4 | admin/class-codematrix-b2b-admin.php:11<br>admin/class-codematrix-b2b-admin.php:8252<br>admin/class-codematrix-b2b-admin.php:8591<br>admin/class-codematrix-b2b-admin.php:8594 |
| `b2bking_offers_howto()` (deprecated wrapper) | public | 8593 | 1 | admin/class-codematrix-b2b-admin.php:8593 |
| `rules_howto()` | public | 8268 | 4 | admin/class-codematrix-b2b-admin.php:12<br>admin/class-codematrix-b2b-admin.php:8268<br>admin/class-codematrix-b2b-admin.php:8600<br>admin/class-codematrix-b2b-admin.php:8603 |
| `b2bking_rules_howto()` (deprecated wrapper) | public | 8602 | 1 | admin/class-codematrix-b2b-admin.php:8602 |
| `roles_howto()` | public | 8284 | 4 | admin/class-codematrix-b2b-admin.php:13<br>admin/class-codematrix-b2b-admin.php:8284<br>admin/class-codematrix-b2b-admin.php:8609<br>admin/class-codematrix-b2b-admin.php:8612 |
| `b2bking_roles_howto()` (deprecated wrapper) | public | 8611 | 1 | admin/class-codematrix-b2b-admin.php:8611 |
| `fields_howto()` | public | 8300 | 4 | admin/class-codematrix-b2b-admin.php:14<br>admin/class-codematrix-b2b-admin.php:8300<br>admin/class-codematrix-b2b-admin.php:8618<br>admin/class-codematrix-b2b-admin.php:8621 |
| `b2bking_fields_howto()` (deprecated wrapper) | public | 8620 | 1 | admin/class-codematrix-b2b-admin.php:8620 |
| `customers_howto()` | public | 8316 | 4 | admin/class-codematrix-b2b-admin.php:15<br>admin/class-codematrix-b2b-admin.php:8316<br>admin/class-codematrix-b2b-admin.php:8627<br>admin/class-codematrix-b2b-admin.php:8630 |
| `b2bking_customers_howto()` (deprecated wrapper) | public | 8629 | 1 | admin/class-codematrix-b2b-admin.php:8629 |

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

# PHP method cross-reference: legacy identifiers

**Дата:** 3 декабря 2026 года.  
**Ветка:** `main`.  
**Scope:** 12 собственных class files; 174 public legacy method names остаются доступными: 87 исходных legacy declarations и 87 deprecated compatibility wrappers. Восемьдесят семь новых CodeMatrix method declarations отражены отдельно. Глобальные функции `b2bking()` и `b2bking_limit_groups_number_text()` исключены.  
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
| `register_post_type_custom_role()` | public | 168 | 5 | admin/class-codematrix-b2b-admin.php:84<br>admin/class-codematrix-b2b-admin.php:168<br>admin/class-codematrix-b2b-admin.php:8384<br>admin/class-codematrix-b2b-admin.php:8387<br>includes/class-codematrix-b2b-activator.php:20 |
| `b2bking_register_post_type_custom_role()` (deprecated wrapper) | public | 8386 | 1 | admin/class-codematrix-b2b-admin.php:8386 |
| `custom_role_metaboxes()` | public | 221 | 4 | admin/class-codematrix-b2b-admin.php:86<br>admin/class-codematrix-b2b-admin.php:221<br>admin/class-codematrix-b2b-admin.php:8339<br>admin/class-codematrix-b2b-admin.php:8342 |
| `b2bking_custom_role_metaboxes()` (deprecated wrapper) | public | 8341 | 1 | admin/class-codematrix-b2b-admin.php:8341 |
| `custom_role_settings_metabox_content()` | public | 236 | 4 | admin/class-codematrix-b2b-admin.php:227<br>admin/class-codematrix-b2b-admin.php:236<br>admin/class-codematrix-b2b-admin.php:8348<br>admin/class-codematrix-b2b-admin.php:8351 |
| `b2bking_custom_role_settings_metabox_content()` (deprecated wrapper) | public | 8350 | 1 | admin/class-codematrix-b2b-admin.php:8350 |
| `save_custom_role_metaboxes()` | public | 337 | 4 | admin/class-codematrix-b2b-admin.php:88<br>admin/class-codematrix-b2b-admin.php:337<br>admin/class-codematrix-b2b-admin.php:8357<br>admin/class-codematrix-b2b-admin.php:8360 |
| `b2bking_save_custom_role_metaboxes()` (deprecated wrapper) | public | 8359 | 1 | admin/class-codematrix-b2b-admin.php:8359 |
| `add_columns_custom_role_menu()` | public | 381 | 4 | admin/class-codematrix-b2b-admin.php:90<br>admin/class-codematrix-b2b-admin.php:381<br>admin/class-codematrix-b2b-admin.php:8393<br>admin/class-codematrix-b2b-admin.php:8396 |
| `b2bking_add_columns_custom_role_menu()` (deprecated wrapper) | public | 8395 | 1 | admin/class-codematrix-b2b-admin.php:8395 |
| `columns_custom_role_data()` | public | 401 | 4 | admin/class-codematrix-b2b-admin.php:92<br>admin/class-codematrix-b2b-admin.php:401<br>admin/class-codematrix-b2b-admin.php:8402<br>admin/class-codematrix-b2b-admin.php:8405 |
| `b2bking_columns_custom_role_data()` (deprecated wrapper) | public | 8404 | 1 | admin/class-codematrix-b2b-admin.php:8404 |
| `b2bking_register_post_type_custom_field()` | public | 451 | 1 | admin/class-codematrix-b2b-admin.php:451 |
| `b2bking_custom_field_metaboxes()` | public | 504 | 1 | admin/class-codematrix-b2b-admin.php:504 |
| `b2bking_custom_field_settings_metabox_content()` | public | 526 | 2 | admin/class-codematrix-b2b-admin.php:510<br>admin/class-codematrix-b2b-admin.php:526 |
| `b2bking_custom_field_billing_connection_metabox_content()` | public | 706 | 2 | admin/class-codematrix-b2b-admin.php:518<br>admin/class-codematrix-b2b-admin.php:706 |
| `b2bking_save_custom_field_metaboxes()` | public | 876 | 1 | admin/class-codematrix-b2b-admin.php:876 |
| `b2bking_add_columns_custom_field_menu()` | public | 991 | 1 | admin/class-codematrix-b2b-admin.php:991 |
| `b2bking_columns_custom_field_data()` | public | 1012 | 1 | admin/class-codematrix-b2b-admin.php:1012 |
| `register_post_type_customer_groups()` | public | 1074 | 5 | admin/class-codematrix-b2b-admin.php:60<br>admin/class-codematrix-b2b-admin.php:1074<br>admin/class-codematrix-b2b-admin.php:8753<br>admin/class-codematrix-b2b-admin.php:8756<br>includes/class-codematrix-b2b-activator.php:18 |
| `b2bking_register_post_type_customer_groups()` (deprecated wrapper) | public | 8755 | 1 | admin/class-codematrix-b2b-admin.php:8755 |
| `groups_metaboxes()` | public | 1127 | 4 | admin/class-codematrix-b2b-admin.php:62<br>admin/class-codematrix-b2b-admin.php:1127<br>admin/class-codematrix-b2b-admin.php:1160<br>admin/class-codematrix-b2b-admin.php:1162 |
| `b2bking_groups_metaboxes()` (deprecated wrapper) | public | 1161 | 1 | admin/class-codematrix-b2b-admin.php:1161 |
| `group_payment_shipping_metabox_content()` | public | 1166 | 4 | admin/class-codematrix-b2b-admin.php:1133<br>admin/class-codematrix-b2b-admin.php:1166<br>admin/class-codematrix-b2b-admin.php:1305<br>admin/class-codematrix-b2b-admin.php:1307 |
| `b2bking_group_payment_shipping_metabox_content()` (deprecated wrapper) | public | 1306 | 1 | admin/class-codematrix-b2b-admin.php:1306 |
| `group_users_metabox_content()` | public | 1311 | 4 | admin/class-codematrix-b2b-admin.php:1143<br>admin/class-codematrix-b2b-admin.php:1311<br>admin/class-codematrix-b2b-admin.php:1348<br>admin/class-codematrix-b2b-admin.php:1350 |
| `b2bking_group_users_metabox_content()` (deprecated wrapper) | public | 1349 | 1 | admin/class-codematrix-b2b-admin.php:1349 |
| `group_rules_metabox_content()` | public | 1354 | 4 | admin/class-codematrix-b2b-admin.php:1151<br>admin/class-codematrix-b2b-admin.php:1354<br>admin/class-codematrix-b2b-admin.php:1536<br>admin/class-codematrix-b2b-admin.php:1538 |
| `b2bking_group_rules_metabox_content()` (deprecated wrapper) | public | 1537 | 1 | admin/class-codematrix-b2b-admin.php:1537 |
| `save_groups_metaboxes()` | public | 1542 | 4 | admin/class-codematrix-b2b-admin.php:64<br>admin/class-codematrix-b2b-admin.php:1542<br>admin/class-codematrix-b2b-admin.php:1673<br>admin/class-codematrix-b2b-admin.php:1675 |
| `b2bking_save_groups_metaboxes()` (deprecated wrapper) | public | 1674 | 1 | admin/class-codematrix-b2b-admin.php:1674 |
| `register_post_type_dynamic_rules()` | public | 1679 | 5 | admin/class-codematrix-b2b-admin.php:72<br>admin/class-codematrix-b2b-admin.php:1679<br>admin/class-codematrix-b2b-admin.php:8762<br>admin/class-codematrix-b2b-admin.php:8765<br>includes/class-codematrix-b2b-activator.php:19 |
| `b2bking_register_post_type_dynamic_rules()` (deprecated wrapper) | public | 8764 | 1 | admin/class-codematrix-b2b-admin.php:8764 |
| `rules_metaboxes()` | public | 1732 | 4 | admin/class-codematrix-b2b-admin.php:74<br>admin/class-codematrix-b2b-admin.php:1732<br>admin/class-codematrix-b2b-admin.php:8366<br>admin/class-codematrix-b2b-admin.php:8369 |
| `b2bking_rules_metaboxes()` (deprecated wrapper) | public | 8368 | 1 | admin/class-codematrix-b2b-admin.php:8368 |
| `rule_details_metabox_content()` | public | 1756 | 4 | admin/class-codematrix-b2b-admin.php:1738<br>admin/class-codematrix-b2b-admin.php:1749<br>admin/class-codematrix-b2b-admin.php:1752<br>admin/class-codematrix-b2b-admin.php:1756 |
| `b2bking_rule_details_metabox_content()` (deprecated wrapper) | public | 1751 | 1 | admin/class-codematrix-b2b-admin.php:1751 |
| `b2bking_calculate_rule_numbers_database()` | public | 2361 | 6 | admin/class-codematrix-b2b-admin.php:54<br>admin/class-codematrix-b2b-admin.php:2361<br>admin/class-codematrix-b2b-admin.php:3122<br>includes/class-codematrix-b2b-global-helper.php:2581<br>includes/class-codematrix-b2b.php:304<br>includes/class-codematrix-b2b.php:1993 |
| `save_rules_metaboxes()` | public | 2944 | 4 | admin/class-codematrix-b2b-admin.php:76<br>admin/class-codematrix-b2b-admin.php:2944<br>admin/class-codematrix-b2b-admin.php:8375<br>admin/class-codematrix-b2b-admin.php:8378 |
| `b2bking_save_rules_metaboxes()` (deprecated wrapper) | public | 8377 | 1 | admin/class-codematrix-b2b-admin.php:8377 |
| `b2bking_register_post_type_offer()` | public | 3127 | 1 | admin/class-codematrix-b2b-admin.php:3127 |
| `b2bking_offers_metaboxes()` | public | 3179 | 1 | admin/class-codematrix-b2b-admin.php:3179 |
| `offer_details_metabox_content()` | public | 3210 | 4 | admin/class-codematrix-b2b-admin.php:3193<br>admin/class-codematrix-b2b-admin.php:3210<br>admin/class-codematrix-b2b-admin.php:3315<br>admin/class-codematrix-b2b-admin.php:3318 |
| `b2bking_offer_details_metabox_content()` (deprecated wrapper) | public | 3317 | 1 | admin/class-codematrix-b2b-admin.php:3317 |
| `offer_customtext_metabox_content()` | public | 3321 | 4 | admin/class-codematrix-b2b-admin.php:3201<br>admin/class-codematrix-b2b-admin.php:3321<br>admin/class-codematrix-b2b-admin.php:3344<br>admin/class-codematrix-b2b-admin.php:3347 |
| `b2bking_offer_customtext_metabox_content()` (deprecated wrapper) | public | 3346 | 1 | admin/class-codematrix-b2b-admin.php:3346 |
| `b2bking_save_offers_metaboxes()` | public | 3351 | 1 | admin/class-codematrix-b2b-admin.php:3351 |
| `offer_access_metabox_content()` | public | 3408 | 4 | admin/class-codematrix-b2b-admin.php:3185<br>admin/class-codematrix-b2b-admin.php:3408<br>admin/class-codematrix-b2b-admin.php:3482<br>admin/class-codematrix-b2b-admin.php:3485 |
| `b2bking_offer_access_metabox_content()` (deprecated wrapper) | public | 3484 | 1 | admin/class-codematrix-b2b-admin.php:3484 |
| `b2bking_register_post_type_conversation()` | public | 3489 | 1 | admin/class-codematrix-b2b-admin.php:3489 |
| `b2bking_conversations_metaboxes()` | public | 3541 | 1 | admin/class-codematrix-b2b-admin.php:3541 |
| `b2bking_conversation_details_metabox_content()` | public | 3564 | 2 | admin/class-codematrix-b2b-admin.php:3547<br>admin/class-codematrix-b2b-admin.php:3564 |
| `b2bking_conversation_messaging_metabox_content()` | public | 3609 | 2 | admin/class-codematrix-b2b-admin.php:3555<br>admin/class-codematrix-b2b-admin.php:3609 |
| `b2bking_save_conversations_metaboxes()` | public | 3670 | 1 | admin/class-codematrix-b2b-admin.php:3670 |
| `b2bking_add_columns_offer_menu()` | public | 3727 | 1 | admin/class-codematrix-b2b-admin.php:3727 |
| `b2bking_columns_offer_data()` | public | 3745 | 1 | admin/class-codematrix-b2b-admin.php:3745 |
| `b2bking_hide_offer_post()` | public | 3773 | 1 | admin/class-codematrix-b2b-admin.php:3773 |
| `add_columns_group_menu()` | public | 3780 | 4 | admin/class-codematrix-b2b-admin.php:66<br>admin/class-codematrix-b2b-admin.php:3780<br>admin/class-codematrix-b2b-admin.php:8771<br>admin/class-codematrix-b2b-admin.php:8774 |
| `b2bking_add_columns_group_menu()` (deprecated wrapper) | public | 8773 | 1 | admin/class-codematrix-b2b-admin.php:8773 |
| `columns_group_data()` | public | 3797 | 4 | admin/class-codematrix-b2b-admin.php:68<br>admin/class-codematrix-b2b-admin.php:3797<br>admin/class-codematrix-b2b-admin.php:8780<br>admin/class-codematrix-b2b-admin.php:8783 |
| `b2bking_columns_group_data()` (deprecated wrapper) | public | 8782 | 1 | admin/class-codematrix-b2b-admin.php:8782 |
| `add_columns_rule_menu()` | public | 3815 | 4 | admin/class-codematrix-b2b-admin.php:78<br>admin/class-codematrix-b2b-admin.php:3815<br>admin/class-codematrix-b2b-admin.php:8789<br>admin/class-codematrix-b2b-admin.php:8792 |
| `b2bking_add_columns_rule_menu()` (deprecated wrapper) | public | 8791 | 1 | admin/class-codematrix-b2b-admin.php:8791 |
| `columns_rule_data()` | public | 3838 | 4 | admin/class-codematrix-b2b-admin.php:80<br>admin/class-codematrix-b2b-admin.php:3838<br>admin/class-codematrix-b2b-admin.php:8798<br>admin/class-codematrix-b2b-admin.php:8801 |
| `b2bking_columns_rule_data()` (deprecated wrapper) | public | 8800 | 1 | admin/class-codematrix-b2b-admin.php:8800 |
| `b2bking_add_columns_conversation_menu()` | public | 4046 | 1 | admin/class-codematrix-b2b-admin.php:4046 |
| `show_user_meta_profile()` | public | 4068 | 6 | admin/class-codematrix-b2b-admin.php:97<br>admin/class-codematrix-b2b-admin.php:98<br>admin/class-codematrix-b2b-admin.php:99<br>admin/class-codematrix-b2b-admin.php:4068<br>admin/class-codematrix-b2b-admin.php:8411<br>admin/class-codematrix-b2b-admin.php:8414 |
| `b2bking_show_user_meta_profile()` (deprecated wrapper) | public | 8413 | 1 | admin/class-codematrix-b2b-admin.php:8413 |
| `save_user_meta_customer_group()` | public | 4603 | 6 | admin/class-codematrix-b2b-admin.php:101<br>admin/class-codematrix-b2b-admin.php:102<br>admin/class-codematrix-b2b-admin.php:103<br>admin/class-codematrix-b2b-admin.php:4603<br>admin/class-codematrix-b2b-admin.php:8420<br>admin/class-codematrix-b2b-admin.php:8423 |
| `b2bking_save_user_meta_customer_group()` (deprecated wrapper) | public | 8422 | 1 | admin/class-codematrix-b2b-admin.php:8422 |
| `add_columns_user_table()` | public | 4704 | 4 | admin/class-codematrix-b2b-admin.php:105<br>admin/class-codematrix-b2b-admin.php:4704<br>admin/class-codematrix-b2b-admin.php:8429<br>admin/class-codematrix-b2b-admin.php:8432 |
| `b2bking_add_columns_user_table()` (deprecated wrapper) | public | 8431 | 1 | admin/class-codematrix-b2b-admin.php:8431 |
| `retrieve_group_column_contents_users_table()` | public | 4709 | 4 | admin/class-codematrix-b2b-admin.php:107<br>admin/class-codematrix-b2b-admin.php:4709<br>admin/class-codematrix-b2b-admin.php:8438<br>admin/class-codematrix-b2b-admin.php:8441 |
| `b2bking_retrieve_group_column_contents_users_table()` (deprecated wrapper) | public | 8440 | 1 | admin/class-codematrix-b2b-admin.php:8440 |
| `enable_visibility_settings_add_category()` | public | 4759 | 4 | admin/class-codematrix-b2b-admin.php:111<br>admin/class-codematrix-b2b-admin.php:4759<br>admin/class-codematrix-b2b-admin.php:8447<br>admin/class-codematrix-b2b-admin.php:8450 |
| `b2bking_enable_visibility_settings_add_category()` (deprecated wrapper) | public | 8449 | 1 | admin/class-codematrix-b2b-admin.php:8449 |
| `enable_visibility_settings_edit_category()` | public | 4833 | 4 | admin/class-codematrix-b2b-admin.php:113<br>admin/class-codematrix-b2b-admin.php:4833<br>admin/class-codematrix-b2b-admin.php:8456<br>admin/class-codematrix-b2b-admin.php:8459 |
| `b2bking_enable_visibility_settings_edit_category()` (deprecated wrapper) | public | 8458 | 1 | admin/class-codematrix-b2b-admin.php:8458 |
| `save_category_visibility_meta_settings()` | public | 4931 | 5 | admin/class-codematrix-b2b-admin.php:115<br>admin/class-codematrix-b2b-admin.php:116<br>admin/class-codematrix-b2b-admin.php:4931<br>admin/class-codematrix-b2b-admin.php:8465<br>admin/class-codematrix-b2b-admin.php:8468 |
| `b2bking_save_category_visibility_meta_settings()` (deprecated wrapper) | public | 8467 | 1 | admin/class-codematrix-b2b-admin.php:8467 |
| `product_visibility_metabox()` | public | 4986 | 4 | admin/class-codematrix-b2b-admin.php:120<br>admin/class-codematrix-b2b-admin.php:4986<br>admin/class-codematrix-b2b-admin.php:8474<br>admin/class-codematrix-b2b-admin.php:8477 |
| `b2bking_product_visibility_metabox()` (deprecated wrapper) | public | 8476 | 2 | admin/class-codematrix-b2b-admin.php:4990<br>admin/class-codematrix-b2b-admin.php:8476 |
| `product_dynamic_rules_metabox_content()` | public | 5010 | 4 | admin/class-codematrix-b2b-admin.php:5001<br>admin/class-codematrix-b2b-admin.php:5010<br>admin/class-codematrix-b2b-admin.php:8483<br>admin/class-codematrix-b2b-admin.php:8486 |
| `b2bking_product_dynamic_rules_metabox_content()` (deprecated wrapper) | public | 8485 | 1 | admin/class-codematrix-b2b-admin.php:8485 |
| `product_visibility_metabox_content()` | public | 5209 | 4 | admin/class-codematrix-b2b-admin.php:4992<br>admin/class-codematrix-b2b-admin.php:5209<br>admin/class-codematrix-b2b-admin.php:8492<br>admin/class-codematrix-b2b-admin.php:8495 |
| `b2bking_product_visibility_metabox_content()` (deprecated wrapper) | public | 8494 | 1 | admin/class-codematrix-b2b-admin.php:8494 |
| `product_visibility_meta_update()` | public | 5224 | 4 | admin/class-codematrix-b2b-admin.php:122<br>admin/class-codematrix-b2b-admin.php:5224<br>admin/class-codematrix-b2b-admin.php:8501<br>admin/class-codematrix-b2b-admin.php:8504 |
| `b2bking_product_visibility_meta_update()` (deprecated wrapper) | public | 8503 | 1 | admin/class-codematrix-b2b-admin.php:8503 |
| `individual_product_pricing_data_save()` | public | 5290 | 4 | admin/class-codematrix-b2b-admin.php:137<br>admin/class-codematrix-b2b-admin.php:5290<br>admin/class-codematrix-b2b-admin.php:8510<br>admin/class-codematrix-b2b-admin.php:8513 |
| `b2bking_individual_product_pricing_data_save()` (deprecated wrapper) | public | 8512 | 1 | admin/class-codematrix-b2b-admin.php:8512 |
| `additional_panel_in_product_page()` | public | 5353 | 4 | admin/class-codematrix-b2b-admin.php:129<br>admin/class-codematrix-b2b-admin.php:5353<br>admin/class-codematrix-b2b-admin.php:8519<br>admin/class-codematrix-b2b-admin.php:8522 |
| `b2bking_additional_panel_in_product_page()` (deprecated wrapper) | public | 8521 | 1 | admin/class-codematrix-b2b-admin.php:8521 |
| `additional_panel_in_product_page_content()` | public | 5362 | 4 | admin/class-codematrix-b2b-admin.php:130<br>admin/class-codematrix-b2b-admin.php:5362<br>admin/class-codematrix-b2b-admin.php:8528<br>admin/class-codematrix-b2b-admin.php:8531 |
| `b2bking_additional_panel_in_product_page_content()` (deprecated wrapper) | public | 8530 | 1 | admin/class-codematrix-b2b-admin.php:8530 |
| `additional_panel_product_save()` | public | 5382 | 4 | admin/class-codematrix-b2b-admin.php:132<br>admin/class-codematrix-b2b-admin.php:5382<br>admin/class-codematrix-b2b-admin.php:8537<br>admin/class-codematrix-b2b-admin.php:8540 |
| `b2bking_additional_panel_product_save()` (deprecated wrapper) | public | 8539 | 1 | admin/class-codematrix-b2b-admin.php:8539 |
| `settings_page()` | public | 5588 | 4 | admin/class-codematrix-b2b-admin.php:160<br>admin/class-codematrix-b2b-admin.php:5588<br>admin/class-codematrix-b2b-admin.php:8636<br>admin/class-codematrix-b2b-admin.php:8639 |
| `b2bking_settings_page()` (deprecated wrapper) | public | 8638 | 1 | admin/class-codematrix-b2b-admin.php:8638 |
| `add_plugin_action_links()` | public | 5767 | 4 | admin/class-codematrix-b2b-admin.php:5741<br>admin/class-codematrix-b2b-admin.php:5767<br>admin/class-codematrix-b2b-admin.php:8834<br>admin/class-codematrix-b2b-admin.php:8837 |
| `b2bking_action_links()` (deprecated wrapper) | public | 8836 | 1 | admin/class-codematrix-b2b-admin.php:8836 |
| `register_settings()` | public | 5786 | 4 | admin/class-codematrix-b2b-admin.php:158<br>admin/class-codematrix-b2b-admin.php:5786<br>admin/class-codematrix-b2b-admin.php:8825<br>admin/class-codematrix-b2b-admin.php:8828 |
| `b2bking_settings_init()` (deprecated wrapper) | public | 8827 | 1 | admin/class-codematrix-b2b-admin.php:8827 |
| `settings_page_content()` | public | 5797 | 4 | admin/class-codematrix-b2b-admin.php:5594<br>admin/class-codematrix-b2b-admin.php:5797<br>admin/class-codematrix-b2b-admin.php:8645<br>admin/class-codematrix-b2b-admin.php:8648 |
| `b2bking_settings_page_content()` (deprecated wrapper) | public | 8647 | 1 | admin/class-codematrix-b2b-admin.php:8647 |
| `maybe_redirect_to_welcome_page()` | public | 5811 | 4 | admin/class-codematrix-b2b-admin.php:17<br>admin/class-codematrix-b2b-admin.php:5811<br>admin/class-codematrix-b2b-admin.php:8546<br>admin/class-codematrix-b2b-admin.php:8549 |
| `b2bking_maybe_redirect_to_welcome_page()` (deprecated wrapper) | public | 8548 | 1 | admin/class-codematrix-b2b-admin.php:8548 |
| `welcome_page_content()` | public | 5850 | 4 | admin/class-codematrix-b2b-admin.php:5685<br>admin/class-codematrix-b2b-admin.php:5850<br>admin/class-codematrix-b2b-admin.php:8708<br>admin/class-codematrix-b2b-admin.php:8711 |
| `b2bking_welcome_page_content()` (deprecated wrapper) | public | 8710 | 1 | admin/class-codematrix-b2b-admin.php:8710 |
| `b2bking_offers_page_content()` | public | 5854 | 1 | admin/class-codematrix-b2b-admin.php:5854 |
| `b2bking_fields_page_content()` | public | 5867 | 1 | admin/class-codematrix-b2b-admin.php:5867 |
| `b2bking_conversations_page_content()` | public | 5880 | 1 | admin/class-codematrix-b2b-admin.php:5880 |
| `b2bking_tools_page_content()` | public | 5893 | 2 | admin/class-codematrix-b2b-admin.php:5893<br>includes/class-codematrix-b2b.php:844 |
| `b2bking_display_modules_cards()` | public | 5906 | 2 | admin/class-codematrix-b2b-admin.php:5906<br>admin/class-codematrix-b2b-admin.php:6024 |
| `profeatures_page_content()` | public | 6006 | 5 | admin/class-codematrix-b2b-admin.php:5730<br>admin/class-codematrix-b2b-admin.php:6006<br>admin/class-codematrix-b2b-admin.php:8744<br>admin/class-codematrix-b2b-admin.php:8747<br>includes/class-codematrix-b2b.php:848 |
| `b2bking_profeatures_page_content()` (deprecated wrapper) | public | 8746 | 1 | admin/class-codematrix-b2b-admin.php:8746 |
| `reports_page_content()` | public | 6034 | 5 | admin/class-codematrix-b2b-admin.php:5651<br>admin/class-codematrix-b2b-admin.php:6034<br>admin/class-codematrix-b2b-admin.php:8681<br>admin/class-codematrix-b2b-admin.php:8684<br>includes/class-codematrix-b2b.php:846 |
| `b2bking_reports_page_content()` (deprecated wrapper) | public | 8683 | 1 | admin/class-codematrix-b2b-admin.php:8683 |
| `groups_page_content()` | public | 6378 | 5 | admin/class-codematrix-b2b-admin.php:5640<br>admin/class-codematrix-b2b-admin.php:6378<br>admin/class-codematrix-b2b-admin.php:8672<br>admin/class-codematrix-b2b-admin.php:8675<br>includes/class-codematrix-b2b.php:828 |
| `b2bking_groups_page_content()` (deprecated wrapper) | public | 8674 | 1 | admin/class-codematrix-b2b-admin.php:8674 |
| `b2c_users_page_content()` | public | 6441 | 5 | admin/class-codematrix-b2b-admin.php:5663<br>admin/class-codematrix-b2b-admin.php:6441<br>admin/class-codematrix-b2b-admin.php:8690<br>admin/class-codematrix-b2b-admin.php:8693<br>includes/class-codematrix-b2b.php:830 |
| `b2bking_b2c_users_page_content()` (deprecated wrapper) | public | 8692 | 1 | admin/class-codematrix-b2b-admin.php:8692 |
| `logged_out_users_page_content()` | public | 6595 | 5 | admin/class-codematrix-b2b-admin.php:5674<br>admin/class-codematrix-b2b-admin.php:6595<br>admin/class-codematrix-b2b-admin.php:8699<br>admin/class-codematrix-b2b-admin.php:8702<br>includes/class-codematrix-b2b.php:832 |
| `b2bking_logged_out_users_page_content()` (deprecated wrapper) | public | 8701 | 1 | admin/class-codematrix-b2b-admin.php:8701 |
| `show_plugin_post_type_header_bar()` | public | 6784 | 4 | admin/class-codematrix-b2b-admin.php:143<br>admin/class-codematrix-b2b-admin.php:6784<br>admin/class-codematrix-b2b-admin.php:8816<br>admin/class-codematrix-b2b-admin.php:8819 |
| `b2bking_show_header_bar_b2bking_posts()` (deprecated wrapper) | public | 8818 | 1 | admin/class-codematrix-b2b-admin.php:8818 |
| `orderform_page_content()` | public | 6817 | 5 | admin/class-codematrix-b2b-admin.php:5696<br>admin/class-codematrix-b2b-admin.php:6817<br>admin/class-codematrix-b2b-admin.php:8717<br>admin/class-codematrix-b2b-admin.php:8720<br>includes/class-codematrix-b2b.php:838 |
| `b2bking_orderform_page_content()` (deprecated wrapper) | public | 8719 | 1 | admin/class-codematrix-b2b-admin.php:8719 |
| `tieredpricing_page_content()` | public | 6838 | 5 | admin/class-codematrix-b2b-admin.php:5707<br>admin/class-codematrix-b2b-admin.php:6838<br>admin/class-codematrix-b2b-admin.php:8726<br>admin/class-codematrix-b2b-admin.php:8729<br>includes/class-codematrix-b2b.php:840 |
| `b2bking_tieredpricing_page_content()` (deprecated wrapper) | public | 8728 | 1 | admin/class-codematrix-b2b-admin.php:8728 |
| `businessregistration_page_content()` | public | 6858 | 5 | admin/class-codematrix-b2b-admin.php:5719<br>admin/class-codematrix-b2b-admin.php:6858<br>admin/class-codematrix-b2b-admin.php:8735<br>admin/class-codematrix-b2b-admin.php:8738<br>includes/class-codematrix-b2b.php:842 |
| `b2bking_businessregistration_page_content()` (deprecated wrapper) | public | 8737 | 1 | admin/class-codematrix-b2b-admin.php:8737 |
| `customers_page_content()` | public | 6878 | 5 | admin/class-codematrix-b2b-admin.php:5629<br>admin/class-codematrix-b2b-admin.php:6878<br>admin/class-codematrix-b2b-admin.php:8663<br>admin/class-codematrix-b2b-admin.php:8666<br>includes/class-codematrix-b2b.php:836 |
| `b2bking_customers_page_content()` (deprecated wrapper) | public | 8665 | 1 | admin/class-codematrix-b2b-admin.php:8665 |
| `b2bking_render_crm_panel()` | public | 7133 | 3 | admin/class-codematrix-b2b-admin.php:4369<br>admin/class-codematrix-b2b-admin.php:7133<br>includes/class-codematrix-b2b.php:1444 |
| `dashboard_page_content()` | public | 7425 | 5 | admin/class-codematrix-b2b-admin.php:5607<br>admin/class-codematrix-b2b-admin.php:7425<br>admin/class-codematrix-b2b-admin.php:8654<br>admin/class-codematrix-b2b-admin.php:8657<br>includes/class-codematrix-b2b.php:834 |
| `b2bking_dashboard_page_content()` (deprecated wrapper) | public | 8656 | 1 | admin/class-codematrix-b2b-admin.php:8656 |
| `b2bking_get_dashboard_data()` | public | 7698 | 3 | admin/class-codematrix-b2b-admin.php:7438<br>admin/class-codematrix-b2b-admin.php:7698<br>includes/class-codematrix-b2b.php:801 |
| `append_custom_fields_to_billing_address()` | public | 7703 | 4 | admin/class-codematrix-b2b-admin.php:126<br>admin/class-codematrix-b2b-admin.php:7703<br>admin/class-codematrix-b2b-admin.php:8807<br>admin/class-codematrix-b2b-admin.php:8810 |
| `b2bking_admin_order_meta_billing()` (deprecated wrapper) | public | 8809 | 1 | admin/class-codematrix-b2b-admin.php:8809 |
| `plugin_dependencies()` | public | 8176 | 4 | admin/class-codematrix-b2b-admin.php:20<br>admin/class-codematrix-b2b-admin.php:8176<br>admin/class-codematrix-b2b-admin.php:8555<br>admin/class-codematrix-b2b-admin.php:8558 |
| `b2bking_plugin_dependencies()` (deprecated wrapper) | public | 8557 | 1 | admin/class-codematrix-b2b-admin.php:8557 |
| `b2bking_onboarding_notification()` | public | 8189 | 1 | admin/class-codematrix-b2b-admin.php:8189 |
| `quotefields_howto()` | public | 8203 | 4 | admin/class-codematrix-b2b-admin.php:9<br>admin/class-codematrix-b2b-admin.php:8203<br>admin/class-codematrix-b2b-admin.php:8564<br>admin/class-codematrix-b2b-admin.php:8567 |
| `b2bking_quotefields_howto()` (deprecated wrapper) | public | 8566 | 1 | admin/class-codematrix-b2b-admin.php:8566 |
| `groups_howto()` | public | 8220 | 4 | admin/class-codematrix-b2b-admin.php:8<br>admin/class-codematrix-b2b-admin.php:8220<br>admin/class-codematrix-b2b-admin.php:8573<br>admin/class-codematrix-b2b-admin.php:8576 |
| `b2bking_groups_howto()` (deprecated wrapper) | public | 8575 | 1 | admin/class-codematrix-b2b-admin.php:8575 |
| `conversations_howto()` | public | 8236 | 4 | admin/class-codematrix-b2b-admin.php:10<br>admin/class-codematrix-b2b-admin.php:8236<br>admin/class-codematrix-b2b-admin.php:8582<br>admin/class-codematrix-b2b-admin.php:8585 |
| `b2bking_conversations_howto()` (deprecated wrapper) | public | 8584 | 1 | admin/class-codematrix-b2b-admin.php:8584 |
| `offers_howto()` | public | 8252 | 4 | admin/class-codematrix-b2b-admin.php:11<br>admin/class-codematrix-b2b-admin.php:8252<br>admin/class-codematrix-b2b-admin.php:8591<br>admin/class-codematrix-b2b-admin.php:8594 |
| `b2bking_offers_howto()` (deprecated wrapper) | public | 8593 | 1 | admin/class-codematrix-b2b-admin.php:8593 |
| `rules_howto()` | public | 8268 | 4 | admin/class-codematrix-b2b-admin.php:12<br>admin/class-codematrix-b2b-admin.php:8268<br>admin/class-codematrix-b2b-admin.php:8600<br>admin/class-codematrix-b2b-admin.php:8603 |
| `b2bking_rules_howto()` (deprecated wrapper) | public | 8602 | 1 | admin/class-codematrix-b2b-admin.php:8602 |
| `roles_howto()` | public | 8284 | 4 | admin/class-codematrix-b2b-admin.php:13<br>admin/class-codematrix-b2b-admin.php:8284<br>admin/class-codematrix-b2b-admin.php:8609<br>admin/class-codematrix-b2b-admin.php:8612 |
| `b2bking_roles_howto()` (deprecated wrapper) | public | 8611 | 1 | admin/class-codematrix-b2b-admin.php:8611 |
| `fields_howto()` | public | 8300 | 4 | admin/class-codematrix-b2b-admin.php:14<br>admin/class-codematrix-b2b-admin.php:8300<br>admin/class-codematrix-b2b-admin.php:8618<br>admin/class-codematrix-b2b-admin.php:8621 |
| `b2bking_fields_howto()` (deprecated wrapper) | public | 8620 | 1 | admin/class-codematrix-b2b-admin.php:8620 |
| `customers_howto()` | public | 8316 | 4 | admin/class-codematrix-b2b-admin.php:15<br>admin/class-codematrix-b2b-admin.php:8316<br>admin/class-codematrix-b2b-admin.php:8627<br>admin/class-codematrix-b2b-admin.php:8630 |
| `b2bking_customers_howto()` (deprecated wrapper) | public | 8629 | 1 | admin/class-codematrix-b2b-admin.php:8629 |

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

# PHP method cross-reference: legacy identifiers

**Дата:** 3 декабря 2026 года.  
**Ветка:** `main`.  
**Scope:** 12 собственных class files; 174 public legacy method names остаются доступными: 109 исходных legacy declarations и 65 deprecated compatibility wrappers. Шестьдесят пять новых CodeMatrix method names отражены отдельно. Глобальные функции `b2bking()` и `b2bking_limit_groups_number_text()` исключены.  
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
| `register_post_type_custom_role()` | public | 168 | 5 | admin/class-codematrix-b2b-admin.php:84<br>admin/class-codematrix-b2b-admin.php:168<br>admin/class-codematrix-b2b-admin.php:8384<br>admin/class-codematrix-b2b-admin.php:8387<br>includes/class-codematrix-b2b-activator.php:20 |
| `b2bking_register_post_type_custom_role()` (deprecated wrapper) | public | 8386 | 1 | admin/class-codematrix-b2b-admin.php:8386 |
| `custom_role_metaboxes()` | public | 221 | 4 | admin/class-codematrix-b2b-admin.php:86<br>admin/class-codematrix-b2b-admin.php:221<br>admin/class-codematrix-b2b-admin.php:8339<br>admin/class-codematrix-b2b-admin.php:8342 |
| `b2bking_custom_role_metaboxes()` (deprecated wrapper) | public | 8341 | 1 | admin/class-codematrix-b2b-admin.php:8341 |
| `custom_role_settings_metabox_content()` | public | 236 | 4 | admin/class-codematrix-b2b-admin.php:227<br>admin/class-codematrix-b2b-admin.php:236<br>admin/class-codematrix-b2b-admin.php:8348<br>admin/class-codematrix-b2b-admin.php:8351 |
| `b2bking_custom_role_settings_metabox_content()` (deprecated wrapper) | public | 8350 | 1 | admin/class-codematrix-b2b-admin.php:8350 |
| `save_custom_role_metaboxes()` | public | 337 | 4 | admin/class-codematrix-b2b-admin.php:88<br>admin/class-codematrix-b2b-admin.php:337<br>admin/class-codematrix-b2b-admin.php:8357<br>admin/class-codematrix-b2b-admin.php:8360 |
| `b2bking_save_custom_role_metaboxes()` (deprecated wrapper) | public | 8359 | 1 | admin/class-codematrix-b2b-admin.php:8359 |
| `add_columns_custom_role_menu()` | public | 381 | 4 | admin/class-codematrix-b2b-admin.php:90<br>admin/class-codematrix-b2b-admin.php:381<br>admin/class-codematrix-b2b-admin.php:8393<br>admin/class-codematrix-b2b-admin.php:8396 |
| `b2bking_add_columns_custom_role_menu()` (deprecated wrapper) | public | 8395 | 1 | admin/class-codematrix-b2b-admin.php:8395 |
| `columns_custom_role_data()` | public | 401 | 4 | admin/class-codematrix-b2b-admin.php:92<br>admin/class-codematrix-b2b-admin.php:401<br>admin/class-codematrix-b2b-admin.php:8402<br>admin/class-codematrix-b2b-admin.php:8405 |
| `b2bking_columns_custom_role_data()` (deprecated wrapper) | public | 8404 | 1 | admin/class-codematrix-b2b-admin.php:8404 |
| `b2bking_register_post_type_custom_field()` | public | 451 | 1 | admin/class-codematrix-b2b-admin.php:451 |
| `b2bking_custom_field_metaboxes()` | public | 504 | 1 | admin/class-codematrix-b2b-admin.php:504 |
| `b2bking_custom_field_settings_metabox_content()` | public | 526 | 2 | admin/class-codematrix-b2b-admin.php:510<br>admin/class-codematrix-b2b-admin.php:526 |
| `b2bking_custom_field_billing_connection_metabox_content()` | public | 706 | 2 | admin/class-codematrix-b2b-admin.php:518<br>admin/class-codematrix-b2b-admin.php:706 |
| `b2bking_save_custom_field_metaboxes()` | public | 876 | 1 | admin/class-codematrix-b2b-admin.php:876 |
| `b2bking_add_columns_custom_field_menu()` | public | 991 | 1 | admin/class-codematrix-b2b-admin.php:991 |
| `b2bking_columns_custom_field_data()` | public | 1012 | 1 | admin/class-codematrix-b2b-admin.php:1012 |
| `register_post_type_customer_groups()` | public | 1074 | 5 | admin/class-codematrix-b2b-admin.php:60<br>admin/class-codematrix-b2b-admin.php:1074<br>admin/class-codematrix-b2b-admin.php:8753<br>admin/class-codematrix-b2b-admin.php:8756<br>includes/class-codematrix-b2b-activator.php:18 |
| `b2bking_register_post_type_customer_groups()` (deprecated wrapper) | public | 8755 | 1 | admin/class-codematrix-b2b-admin.php:8755 |
| `groups_metaboxes()` | public | 1127 | 4 | admin/class-codematrix-b2b-admin.php:62<br>admin/class-codematrix-b2b-admin.php:1127<br>admin/class-codematrix-b2b-admin.php:1160<br>admin/class-codematrix-b2b-admin.php:1162 |
| `b2bking_groups_metaboxes()` (deprecated wrapper) | public | 1161 | 1 | admin/class-codematrix-b2b-admin.php:1161 |
| `group_payment_shipping_metabox_content()` | public | 1166 | 4 | admin/class-codematrix-b2b-admin.php:1133<br>admin/class-codematrix-b2b-admin.php:1166<br>admin/class-codematrix-b2b-admin.php:1305<br>admin/class-codematrix-b2b-admin.php:1307 |
| `b2bking_group_payment_shipping_metabox_content()` (deprecated wrapper) | public | 1306 | 1 | admin/class-codematrix-b2b-admin.php:1306 |
| `group_users_metabox_content()` | public | 1311 | 4 | admin/class-codematrix-b2b-admin.php:1143<br>admin/class-codematrix-b2b-admin.php:1311<br>admin/class-codematrix-b2b-admin.php:1348<br>admin/class-codematrix-b2b-admin.php:1350 |
| `b2bking_group_users_metabox_content()` (deprecated wrapper) | public | 1349 | 1 | admin/class-codematrix-b2b-admin.php:1349 |
| `group_rules_metabox_content()` | public | 1354 | 4 | admin/class-codematrix-b2b-admin.php:1151<br>admin/class-codematrix-b2b-admin.php:1354<br>admin/class-codematrix-b2b-admin.php:1536<br>admin/class-codematrix-b2b-admin.php:1538 |
| `b2bking_group_rules_metabox_content()` (deprecated wrapper) | public | 1537 | 1 | admin/class-codematrix-b2b-admin.php:1537 |
| `save_groups_metaboxes()` | public | 1542 | 4 | admin/class-codematrix-b2b-admin.php:64<br>admin/class-codematrix-b2b-admin.php:1542<br>admin/class-codematrix-b2b-admin.php:1673<br>admin/class-codematrix-b2b-admin.php:1675 |
| `b2bking_save_groups_metaboxes()` (deprecated wrapper) | public | 1674 | 1 | admin/class-codematrix-b2b-admin.php:1674 |
| `register_post_type_dynamic_rules()` | public | 1679 | 5 | admin/class-codematrix-b2b-admin.php:72<br>admin/class-codematrix-b2b-admin.php:1679<br>admin/class-codematrix-b2b-admin.php:8762<br>admin/class-codematrix-b2b-admin.php:8765<br>includes/class-codematrix-b2b-activator.php:19 |
| `b2bking_register_post_type_dynamic_rules()` (deprecated wrapper) | public | 8764 | 1 | admin/class-codematrix-b2b-admin.php:8764 |
| `rules_metaboxes()` | public | 1732 | 4 | admin/class-codematrix-b2b-admin.php:74<br>admin/class-codematrix-b2b-admin.php:1732<br>admin/class-codematrix-b2b-admin.php:8366<br>admin/class-codematrix-b2b-admin.php:8369 |
| `b2bking_rules_metaboxes()` (deprecated wrapper) | public | 8368 | 1 | admin/class-codematrix-b2b-admin.php:8368 |
| `rule_details_metabox_content()` | public | 1756 | 4 | admin/class-codematrix-b2b-admin.php:1738<br>admin/class-codematrix-b2b-admin.php:1749<br>admin/class-codematrix-b2b-admin.php:1752<br>admin/class-codematrix-b2b-admin.php:1756 |
| `b2bking_rule_details_metabox_content()` (deprecated wrapper) | public | 1751 | 1 | admin/class-codematrix-b2b-admin.php:1751 |
| `b2bking_calculate_rule_numbers_database()` | public | 2361 | 6 | admin/class-codematrix-b2b-admin.php:54<br>admin/class-codematrix-b2b-admin.php:2361<br>admin/class-codematrix-b2b-admin.php:3122<br>includes/class-codematrix-b2b-global-helper.php:2581<br>includes/class-codematrix-b2b.php:304<br>includes/class-codematrix-b2b.php:1993 |
| `save_rules_metaboxes()` | public | 2944 | 4 | admin/class-codematrix-b2b-admin.php:76<br>admin/class-codematrix-b2b-admin.php:2944<br>admin/class-codematrix-b2b-admin.php:8375<br>admin/class-codematrix-b2b-admin.php:8378 |
| `b2bking_save_rules_metaboxes()` (deprecated wrapper) | public | 8377 | 1 | admin/class-codematrix-b2b-admin.php:8377 |
| `b2bking_register_post_type_offer()` | public | 3127 | 1 | admin/class-codematrix-b2b-admin.php:3127 |
| `b2bking_offers_metaboxes()` | public | 3179 | 1 | admin/class-codematrix-b2b-admin.php:3179 |
| `offer_details_metabox_content()` | public | 3210 | 4 | admin/class-codematrix-b2b-admin.php:3193<br>admin/class-codematrix-b2b-admin.php:3210<br>admin/class-codematrix-b2b-admin.php:3315<br>admin/class-codematrix-b2b-admin.php:3318 |
| `b2bking_offer_details_metabox_content()` (deprecated wrapper) | public | 3317 | 1 | admin/class-codematrix-b2b-admin.php:3317 |
| `offer_customtext_metabox_content()` | public | 3321 | 4 | admin/class-codematrix-b2b-admin.php:3201<br>admin/class-codematrix-b2b-admin.php:3321<br>admin/class-codematrix-b2b-admin.php:3344<br>admin/class-codematrix-b2b-admin.php:3347 |
| `b2bking_offer_customtext_metabox_content()` (deprecated wrapper) | public | 3346 | 1 | admin/class-codematrix-b2b-admin.php:3346 |
| `b2bking_save_offers_metaboxes()` | public | 3351 | 1 | admin/class-codematrix-b2b-admin.php:3351 |
| `offer_access_metabox_content()` | public | 3408 | 4 | admin/class-codematrix-b2b-admin.php:3185<br>admin/class-codematrix-b2b-admin.php:3408<br>admin/class-codematrix-b2b-admin.php:3482<br>admin/class-codematrix-b2b-admin.php:3485 |
| `b2bking_offer_access_metabox_content()` (deprecated wrapper) | public | 3484 | 1 | admin/class-codematrix-b2b-admin.php:3484 |
| `b2bking_register_post_type_conversation()` | public | 3489 | 1 | admin/class-codematrix-b2b-admin.php:3489 |
| `b2bking_conversations_metaboxes()` | public | 3541 | 1 | admin/class-codematrix-b2b-admin.php:3541 |
| `b2bking_conversation_details_metabox_content()` | public | 3564 | 2 | admin/class-codematrix-b2b-admin.php:3547<br>admin/class-codematrix-b2b-admin.php:3564 |
| `b2bking_conversation_messaging_metabox_content()` | public | 3609 | 2 | admin/class-codematrix-b2b-admin.php:3555<br>admin/class-codematrix-b2b-admin.php:3609 |
| `b2bking_save_conversations_metaboxes()` | public | 3670 | 1 | admin/class-codematrix-b2b-admin.php:3670 |
| `b2bking_add_columns_offer_menu()` | public | 3727 | 1 | admin/class-codematrix-b2b-admin.php:3727 |
| `b2bking_columns_offer_data()` | public | 3745 | 1 | admin/class-codematrix-b2b-admin.php:3745 |
| `b2bking_hide_offer_post()` | public | 3773 | 1 | admin/class-codematrix-b2b-admin.php:3773 |
| `add_columns_group_menu()` | public | 3780 | 4 | admin/class-codematrix-b2b-admin.php:66<br>admin/class-codematrix-b2b-admin.php:3780<br>admin/class-codematrix-b2b-admin.php:8771<br>admin/class-codematrix-b2b-admin.php:8774 |
| `b2bking_add_columns_group_menu()` (deprecated wrapper) | public | 8773 | 1 | admin/class-codematrix-b2b-admin.php:8773 |
| `columns_group_data()` | public | 3797 | 4 | admin/class-codematrix-b2b-admin.php:68<br>admin/class-codematrix-b2b-admin.php:3797<br>admin/class-codematrix-b2b-admin.php:8780<br>admin/class-codematrix-b2b-admin.php:8783 |
| `b2bking_columns_group_data()` (deprecated wrapper) | public | 8782 | 1 | admin/class-codematrix-b2b-admin.php:8782 |
| `add_columns_rule_menu()` | public | 3815 | 4 | admin/class-codematrix-b2b-admin.php:78<br>admin/class-codematrix-b2b-admin.php:3815<br>admin/class-codematrix-b2b-admin.php:8789<br>admin/class-codematrix-b2b-admin.php:8792 |
| `b2bking_add_columns_rule_menu()` (deprecated wrapper) | public | 8791 | 1 | admin/class-codematrix-b2b-admin.php:8791 |
| `columns_rule_data()` | public | 3838 | 4 | admin/class-codematrix-b2b-admin.php:80<br>admin/class-codematrix-b2b-admin.php:3838<br>admin/class-codematrix-b2b-admin.php:8798<br>admin/class-codematrix-b2b-admin.php:8801 |
| `b2bking_columns_rule_data()` (deprecated wrapper) | public | 8800 | 1 | admin/class-codematrix-b2b-admin.php:8800 |
| `b2bking_add_columns_conversation_menu()` | public | 4046 | 1 | admin/class-codematrix-b2b-admin.php:4046 |
| `show_user_meta_profile()` | public | 4068 | 6 | admin/class-codematrix-b2b-admin.php:97<br>admin/class-codematrix-b2b-admin.php:98<br>admin/class-codematrix-b2b-admin.php:99<br>admin/class-codematrix-b2b-admin.php:4068<br>admin/class-codematrix-b2b-admin.php:8411<br>admin/class-codematrix-b2b-admin.php:8414 |
| `b2bking_show_user_meta_profile()` (deprecated wrapper) | public | 8413 | 1 | admin/class-codematrix-b2b-admin.php:8413 |
| `save_user_meta_customer_group()` | public | 4603 | 6 | admin/class-codematrix-b2b-admin.php:101<br>admin/class-codematrix-b2b-admin.php:102<br>admin/class-codematrix-b2b-admin.php:103<br>admin/class-codematrix-b2b-admin.php:4603<br>admin/class-codematrix-b2b-admin.php:8420<br>admin/class-codematrix-b2b-admin.php:8423 |
| `b2bking_save_user_meta_customer_group()` (deprecated wrapper) | public | 8422 | 1 | admin/class-codematrix-b2b-admin.php:8422 |
| `add_columns_user_table()` | public | 4704 | 4 | admin/class-codematrix-b2b-admin.php:105<br>admin/class-codematrix-b2b-admin.php:4704<br>admin/class-codematrix-b2b-admin.php:8429<br>admin/class-codematrix-b2b-admin.php:8432 |
| `b2bking_add_columns_user_table()` (deprecated wrapper) | public | 8431 | 1 | admin/class-codematrix-b2b-admin.php:8431 |
| `retrieve_group_column_contents_users_table()` | public | 4709 | 4 | admin/class-codematrix-b2b-admin.php:107<br>admin/class-codematrix-b2b-admin.php:4709<br>admin/class-codematrix-b2b-admin.php:8438<br>admin/class-codematrix-b2b-admin.php:8441 |
| `b2bking_retrieve_group_column_contents_users_table()` (deprecated wrapper) | public | 8440 | 1 | admin/class-codematrix-b2b-admin.php:8440 |
| `enable_visibility_settings_add_category()` | public | 4759 | 4 | admin/class-codematrix-b2b-admin.php:111<br>admin/class-codematrix-b2b-admin.php:4759<br>admin/class-codematrix-b2b-admin.php:8447<br>admin/class-codematrix-b2b-admin.php:8450 |
| `b2bking_enable_visibility_settings_add_category()` (deprecated wrapper) | public | 8449 | 1 | admin/class-codematrix-b2b-admin.php:8449 |
| `enable_visibility_settings_edit_category()` | public | 4833 | 4 | admin/class-codematrix-b2b-admin.php:113<br>admin/class-codematrix-b2b-admin.php:4833<br>admin/class-codematrix-b2b-admin.php:8456<br>admin/class-codematrix-b2b-admin.php:8459 |
| `b2bking_enable_visibility_settings_edit_category()` (deprecated wrapper) | public | 8458 | 1 | admin/class-codematrix-b2b-admin.php:8458 |
| `save_category_visibility_meta_settings()` | public | 4931 | 5 | admin/class-codematrix-b2b-admin.php:115<br>admin/class-codematrix-b2b-admin.php:116<br>admin/class-codematrix-b2b-admin.php:4931<br>admin/class-codematrix-b2b-admin.php:8465<br>admin/class-codematrix-b2b-admin.php:8468 |
| `b2bking_save_category_visibility_meta_settings()` (deprecated wrapper) | public | 8467 | 1 | admin/class-codematrix-b2b-admin.php:8467 |
| `product_visibility_metabox()` | public | 4986 | 4 | admin/class-codematrix-b2b-admin.php:120<br>admin/class-codematrix-b2b-admin.php:4986<br>admin/class-codematrix-b2b-admin.php:8474<br>admin/class-codematrix-b2b-admin.php:8477 |
| `b2bking_product_visibility_metabox()` (deprecated wrapper) | public | 8476 | 2 | admin/class-codematrix-b2b-admin.php:4990<br>admin/class-codematrix-b2b-admin.php:8476 |
| `product_dynamic_rules_metabox_content()` | public | 5010 | 4 | admin/class-codematrix-b2b-admin.php:5001<br>admin/class-codematrix-b2b-admin.php:5010<br>admin/class-codematrix-b2b-admin.php:8483<br>admin/class-codematrix-b2b-admin.php:8486 |
| `b2bking_product_dynamic_rules_metabox_content()` (deprecated wrapper) | public | 8485 | 1 | admin/class-codematrix-b2b-admin.php:8485 |
| `product_visibility_metabox_content()` | public | 5209 | 4 | admin/class-codematrix-b2b-admin.php:4992<br>admin/class-codematrix-b2b-admin.php:5209<br>admin/class-codematrix-b2b-admin.php:8492<br>admin/class-codematrix-b2b-admin.php:8495 |
| `b2bking_product_visibility_metabox_content()` (deprecated wrapper) | public | 8494 | 1 | admin/class-codematrix-b2b-admin.php:8494 |
| `product_visibility_meta_update()` | public | 5224 | 4 | admin/class-codematrix-b2b-admin.php:122<br>admin/class-codematrix-b2b-admin.php:5224<br>admin/class-codematrix-b2b-admin.php:8501<br>admin/class-codematrix-b2b-admin.php:8504 |
| `b2bking_product_visibility_meta_update()` (deprecated wrapper) | public | 8503 | 1 | admin/class-codematrix-b2b-admin.php:8503 |
| `individual_product_pricing_data_save()` | public | 5290 | 4 | admin/class-codematrix-b2b-admin.php:137<br>admin/class-codematrix-b2b-admin.php:5290<br>admin/class-codematrix-b2b-admin.php:8510<br>admin/class-codematrix-b2b-admin.php:8513 |
| `b2bking_individual_product_pricing_data_save()` (deprecated wrapper) | public | 8512 | 1 | admin/class-codematrix-b2b-admin.php:8512 |
| `additional_panel_in_product_page()` | public | 5353 | 4 | admin/class-codematrix-b2b-admin.php:129<br>admin/class-codematrix-b2b-admin.php:5353<br>admin/class-codematrix-b2b-admin.php:8519<br>admin/class-codematrix-b2b-admin.php:8522 |
| `b2bking_additional_panel_in_product_page()` (deprecated wrapper) | public | 8521 | 1 | admin/class-codematrix-b2b-admin.php:8521 |
| `additional_panel_in_product_page_content()` | public | 5362 | 4 | admin/class-codematrix-b2b-admin.php:130<br>admin/class-codematrix-b2b-admin.php:5362<br>admin/class-codematrix-b2b-admin.php:8528<br>admin/class-codematrix-b2b-admin.php:8531 |
| `b2bking_additional_panel_in_product_page_content()` (deprecated wrapper) | public | 8530 | 1 | admin/class-codematrix-b2b-admin.php:8530 |
| `additional_panel_product_save()` | public | 5382 | 4 | admin/class-codematrix-b2b-admin.php:132<br>admin/class-codematrix-b2b-admin.php:5382<br>admin/class-codematrix-b2b-admin.php:8537<br>admin/class-codematrix-b2b-admin.php:8540 |
| `b2bking_additional_panel_product_save()` (deprecated wrapper) | public | 8539 | 1 | admin/class-codematrix-b2b-admin.php:8539 |
| `settings_page()` | public | 5588 | 4 | admin/class-codematrix-b2b-admin.php:160<br>admin/class-codematrix-b2b-admin.php:5588<br>admin/class-codematrix-b2b-admin.php:8636<br>admin/class-codematrix-b2b-admin.php:8639 |
| `b2bking_settings_page()` (deprecated wrapper) | public | 8638 | 1 | admin/class-codematrix-b2b-admin.php:8638 |
| `add_plugin_action_links()` | public | 5767 | 4 | admin/class-codematrix-b2b-admin.php:5741<br>admin/class-codematrix-b2b-admin.php:5767<br>admin/class-codematrix-b2b-admin.php:8834<br>admin/class-codematrix-b2b-admin.php:8837 |
| `b2bking_action_links()` (deprecated wrapper) | public | 8836 | 1 | admin/class-codematrix-b2b-admin.php:8836 |
| `register_settings()` | public | 5786 | 4 | admin/class-codematrix-b2b-admin.php:158<br>admin/class-codematrix-b2b-admin.php:5786<br>admin/class-codematrix-b2b-admin.php:8825<br>admin/class-codematrix-b2b-admin.php:8828 |
| `b2bking_settings_init()` (deprecated wrapper) | public | 8827 | 1 | admin/class-codematrix-b2b-admin.php:8827 |
| `settings_page_content()` | public | 5797 | 4 | admin/class-codematrix-b2b-admin.php:5594<br>admin/class-codematrix-b2b-admin.php:5797<br>admin/class-codematrix-b2b-admin.php:8645<br>admin/class-codematrix-b2b-admin.php:8648 |
| `b2bking_settings_page_content()` (deprecated wrapper) | public | 8647 | 1 | admin/class-codematrix-b2b-admin.php:8647 |
| `maybe_redirect_to_welcome_page()` | public | 5811 | 4 | admin/class-codematrix-b2b-admin.php:17<br>admin/class-codematrix-b2b-admin.php:5811<br>admin/class-codematrix-b2b-admin.php:8546<br>admin/class-codematrix-b2b-admin.php:8549 |
| `b2bking_maybe_redirect_to_welcome_page()` (deprecated wrapper) | public | 8548 | 1 | admin/class-codematrix-b2b-admin.php:8548 |
| `welcome_page_content()` | public | 5850 | 4 | admin/class-codematrix-b2b-admin.php:5685<br>admin/class-codematrix-b2b-admin.php:5850<br>admin/class-codematrix-b2b-admin.php:8708<br>admin/class-codematrix-b2b-admin.php:8711 |
| `b2bking_welcome_page_content()` (deprecated wrapper) | public | 8710 | 1 | admin/class-codematrix-b2b-admin.php:8710 |
| `b2bking_offers_page_content()` | public | 5854 | 1 | admin/class-codematrix-b2b-admin.php:5854 |
| `b2bking_fields_page_content()` | public | 5867 | 1 | admin/class-codematrix-b2b-admin.php:5867 |
| `b2bking_conversations_page_content()` | public | 5880 | 1 | admin/class-codematrix-b2b-admin.php:5880 |
| `b2bking_tools_page_content()` | public | 5893 | 2 | admin/class-codematrix-b2b-admin.php:5893<br>includes/class-codematrix-b2b.php:844 |
| `b2bking_display_modules_cards()` | public | 5906 | 2 | admin/class-codematrix-b2b-admin.php:5906<br>admin/class-codematrix-b2b-admin.php:6024 |
| `profeatures_page_content()` | public | 6006 | 5 | admin/class-codematrix-b2b-admin.php:5730<br>admin/class-codematrix-b2b-admin.php:6006<br>admin/class-codematrix-b2b-admin.php:8744<br>admin/class-codematrix-b2b-admin.php:8747<br>includes/class-codematrix-b2b.php:848 |
| `b2bking_profeatures_page_content()` (deprecated wrapper) | public | 8746 | 1 | admin/class-codematrix-b2b-admin.php:8746 |
| `reports_page_content()` | public | 6034 | 5 | admin/class-codematrix-b2b-admin.php:5651<br>admin/class-codematrix-b2b-admin.php:6034<br>admin/class-codematrix-b2b-admin.php:8681<br>admin/class-codematrix-b2b-admin.php:8684<br>includes/class-codematrix-b2b.php:846 |
| `b2bking_reports_page_content()` (deprecated wrapper) | public | 8683 | 1 | admin/class-codematrix-b2b-admin.php:8683 |
| `groups_page_content()` | public | 6378 | 5 | admin/class-codematrix-b2b-admin.php:5640<br>admin/class-codematrix-b2b-admin.php:6378<br>admin/class-codematrix-b2b-admin.php:8672<br>admin/class-codematrix-b2b-admin.php:8675<br>includes/class-codematrix-b2b.php:828 |
| `b2bking_groups_page_content()` (deprecated wrapper) | public | 8674 | 1 | admin/class-codematrix-b2b-admin.php:8674 |
| `b2c_users_page_content()` | public | 6441 | 5 | admin/class-codematrix-b2b-admin.php:5663<br>admin/class-codematrix-b2b-admin.php:6441<br>admin/class-codematrix-b2b-admin.php:8690<br>admin/class-codematrix-b2b-admin.php:8693<br>includes/class-codematrix-b2b.php:830 |
| `b2bking_b2c_users_page_content()` (deprecated wrapper) | public | 8692 | 1 | admin/class-codematrix-b2b-admin.php:8692 |
| `logged_out_users_page_content()` | public | 6595 | 5 | admin/class-codematrix-b2b-admin.php:5674<br>admin/class-codematrix-b2b-admin.php:6595<br>admin/class-codematrix-b2b-admin.php:8699<br>admin/class-codematrix-b2b-admin.php:8702<br>includes/class-codematrix-b2b.php:832 |
| `b2bking_logged_out_users_page_content()` (deprecated wrapper) | public | 8701 | 1 | admin/class-codematrix-b2b-admin.php:8701 |
| `show_plugin_post_type_header_bar()` | public | 6784 | 4 | admin/class-codematrix-b2b-admin.php:143<br>admin/class-codematrix-b2b-admin.php:6784<br>admin/class-codematrix-b2b-admin.php:8816<br>admin/class-codematrix-b2b-admin.php:8819 |
| `b2bking_show_header_bar_b2bking_posts()` (deprecated wrapper) | public | 8818 | 1 | admin/class-codematrix-b2b-admin.php:8818 |
| `orderform_page_content()` | public | 6817 | 5 | admin/class-codematrix-b2b-admin.php:5696<br>admin/class-codematrix-b2b-admin.php:6817<br>admin/class-codematrix-b2b-admin.php:8717<br>admin/class-codematrix-b2b-admin.php:8720<br>includes/class-codematrix-b2b.php:838 |
| `b2bking_orderform_page_content()` (deprecated wrapper) | public | 8719 | 1 | admin/class-codematrix-b2b-admin.php:8719 |
| `tieredpricing_page_content()` | public | 6838 | 5 | admin/class-codematrix-b2b-admin.php:5707<br>admin/class-codematrix-b2b-admin.php:6838<br>admin/class-codematrix-b2b-admin.php:8726<br>admin/class-codematrix-b2b-admin.php:8729<br>includes/class-codematrix-b2b.php:840 |
| `b2bking_tieredpricing_page_content()` (deprecated wrapper) | public | 8728 | 1 | admin/class-codematrix-b2b-admin.php:8728 |
| `businessregistration_page_content()` | public | 6858 | 5 | admin/class-codematrix-b2b-admin.php:5719<br>admin/class-codematrix-b2b-admin.php:6858<br>admin/class-codematrix-b2b-admin.php:8735<br>admin/class-codematrix-b2b-admin.php:8738<br>includes/class-codematrix-b2b.php:842 |
| `b2bking_businessregistration_page_content()` (deprecated wrapper) | public | 8737 | 1 | admin/class-codematrix-b2b-admin.php:8737 |
| `customers_page_content()` | public | 6878 | 5 | admin/class-codematrix-b2b-admin.php:5629<br>admin/class-codematrix-b2b-admin.php:6878<br>admin/class-codematrix-b2b-admin.php:8663<br>admin/class-codematrix-b2b-admin.php:8666<br>includes/class-codematrix-b2b.php:836 |
| `b2bking_customers_page_content()` (deprecated wrapper) | public | 8665 | 1 | admin/class-codematrix-b2b-admin.php:8665 |
| `b2bking_render_crm_panel()` | public | 7133 | 3 | admin/class-codematrix-b2b-admin.php:4369<br>admin/class-codematrix-b2b-admin.php:7133<br>includes/class-codematrix-b2b.php:1444 |
| `dashboard_page_content()` | public | 7425 | 5 | admin/class-codematrix-b2b-admin.php:5607<br>admin/class-codematrix-b2b-admin.php:7425<br>admin/class-codematrix-b2b-admin.php:8654<br>admin/class-codematrix-b2b-admin.php:8657<br>includes/class-codematrix-b2b.php:834 |
| `b2bking_dashboard_page_content()` (deprecated wrapper) | public | 8656 | 1 | admin/class-codematrix-b2b-admin.php:8656 |
| `b2bking_get_dashboard_data()` | public | 7698 | 3 | admin/class-codematrix-b2b-admin.php:7438<br>admin/class-codematrix-b2b-admin.php:7698<br>includes/class-codematrix-b2b.php:801 |
| `append_custom_fields_to_billing_address()` | public | 7703 | 4 | admin/class-codematrix-b2b-admin.php:126<br>admin/class-codematrix-b2b-admin.php:7703<br>admin/class-codematrix-b2b-admin.php:8807<br>admin/class-codematrix-b2b-admin.php:8810 |
| `b2bking_admin_order_meta_billing()` (deprecated wrapper) | public | 8809 | 1 | admin/class-codematrix-b2b-admin.php:8809 |
| `plugin_dependencies()` | public | 8176 | 4 | admin/class-codematrix-b2b-admin.php:20<br>admin/class-codematrix-b2b-admin.php:8176<br>admin/class-codematrix-b2b-admin.php:8555<br>admin/class-codematrix-b2b-admin.php:8558 |
| `b2bking_plugin_dependencies()` (deprecated wrapper) | public | 8557 | 1 | admin/class-codematrix-b2b-admin.php:8557 |
| `b2bking_onboarding_notification()` | public | 8189 | 1 | admin/class-codematrix-b2b-admin.php:8189 |
| `quotefields_howto()` | public | 8203 | 4 | admin/class-codematrix-b2b-admin.php:9<br>admin/class-codematrix-b2b-admin.php:8203<br>admin/class-codematrix-b2b-admin.php:8564<br>admin/class-codematrix-b2b-admin.php:8567 |
| `b2bking_quotefields_howto()` (deprecated wrapper) | public | 8566 | 1 | admin/class-codematrix-b2b-admin.php:8566 |
| `groups_howto()` | public | 8220 | 4 | admin/class-codematrix-b2b-admin.php:8<br>admin/class-codematrix-b2b-admin.php:8220<br>admin/class-codematrix-b2b-admin.php:8573<br>admin/class-codematrix-b2b-admin.php:8576 |
| `b2bking_groups_howto()` (deprecated wrapper) | public | 8575 | 1 | admin/class-codematrix-b2b-admin.php:8575 |
| `conversations_howto()` | public | 8236 | 4 | admin/class-codematrix-b2b-admin.php:10<br>admin/class-codematrix-b2b-admin.php:8236<br>admin/class-codematrix-b2b-admin.php:8582<br>admin/class-codematrix-b2b-admin.php:8585 |
| `b2bking_conversations_howto()` (deprecated wrapper) | public | 8584 | 1 | admin/class-codematrix-b2b-admin.php:8584 |
| `offers_howto()` | public | 8252 | 4 | admin/class-codematrix-b2b-admin.php:11<br>admin/class-codematrix-b2b-admin.php:8252<br>admin/class-codematrix-b2b-admin.php:8591<br>admin/class-codematrix-b2b-admin.php:8594 |
| `b2bking_offers_howto()` (deprecated wrapper) | public | 8593 | 1 | admin/class-codematrix-b2b-admin.php:8593 |
| `rules_howto()` | public | 8268 | 4 | admin/class-codematrix-b2b-admin.php:12<br>admin/class-codematrix-b2b-admin.php:8268<br>admin/class-codematrix-b2b-admin.php:8600<br>admin/class-codematrix-b2b-admin.php:8603 |
| `b2bking_rules_howto()` (deprecated wrapper) | public | 8602 | 1 | admin/class-codematrix-b2b-admin.php:8602 |
| `roles_howto()` | public | 8284 | 4 | admin/class-codematrix-b2b-admin.php:13<br>admin/class-codematrix-b2b-admin.php:8284<br>admin/class-codematrix-b2b-admin.php:8609<br>admin/class-codematrix-b2b-admin.php:8612 |
| `b2bking_roles_howto()` (deprecated wrapper) | public | 8611 | 1 | admin/class-codematrix-b2b-admin.php:8611 |
| `fields_howto()` | public | 8300 | 4 | admin/class-codematrix-b2b-admin.php:14<br>admin/class-codematrix-b2b-admin.php:8300<br>admin/class-codematrix-b2b-admin.php:8618<br>admin/class-codematrix-b2b-admin.php:8621 |
| `b2bking_fields_howto()` (deprecated wrapper) | public | 8620 | 1 | admin/class-codematrix-b2b-admin.php:8620 |
| `customers_howto()` | public | 8316 | 4 | admin/class-codematrix-b2b-admin.php:15<br>admin/class-codematrix-b2b-admin.php:8316<br>admin/class-codematrix-b2b-admin.php:8627<br>admin/class-codematrix-b2b-admin.php:8630 |
| `b2bking_customers_howto()` (deprecated wrapper) | public | 8629 | 1 | admin/class-codematrix-b2b-admin.php:8629 |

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

# PHP method cross-reference: legacy identifiers

**Дата:** 3 декабря 2026 года.  
**Ветка:** `main`.  
**Scope:** 12 собственных class files; 174 public legacy method names остаются доступными: 85 исходных legacy declarations и 89 deprecated compatibility wrappers. Восемьдесят девять новых CodeMatrix method declarations отражены отдельно. Глобальные функции `b2bking()` и `b2bking_limit_groups_number_text()` исключены.  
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
| `register_post_type_custom_role()` | public | 168 | 5 | admin/class-codematrix-b2b-admin.php:84<br>admin/class-codematrix-b2b-admin.php:168<br>admin/class-codematrix-b2b-admin.php:8384<br>admin/class-codematrix-b2b-admin.php:8387<br>includes/class-codematrix-b2b-activator.php:20 |
| `b2bking_register_post_type_custom_role()` (deprecated wrapper) | public | 8386 | 1 | admin/class-codematrix-b2b-admin.php:8386 |
| `custom_role_metaboxes()` | public | 221 | 4 | admin/class-codematrix-b2b-admin.php:86<br>admin/class-codematrix-b2b-admin.php:221<br>admin/class-codematrix-b2b-admin.php:8339<br>admin/class-codematrix-b2b-admin.php:8342 |
| `b2bking_custom_role_metaboxes()` (deprecated wrapper) | public | 8341 | 1 | admin/class-codematrix-b2b-admin.php:8341 |
| `custom_role_settings_metabox_content()` | public | 236 | 4 | admin/class-codematrix-b2b-admin.php:227<br>admin/class-codematrix-b2b-admin.php:236<br>admin/class-codematrix-b2b-admin.php:8348<br>admin/class-codematrix-b2b-admin.php:8351 |
| `b2bking_custom_role_settings_metabox_content()` (deprecated wrapper) | public | 8350 | 1 | admin/class-codematrix-b2b-admin.php:8350 |
| `save_custom_role_metaboxes()` | public | 337 | 4 | admin/class-codematrix-b2b-admin.php:88<br>admin/class-codematrix-b2b-admin.php:337<br>admin/class-codematrix-b2b-admin.php:8357<br>admin/class-codematrix-b2b-admin.php:8360 |
| `b2bking_save_custom_role_metaboxes()` (deprecated wrapper) | public | 8359 | 1 | admin/class-codematrix-b2b-admin.php:8359 |
| `add_columns_custom_role_menu()` | public | 381 | 4 | admin/class-codematrix-b2b-admin.php:90<br>admin/class-codematrix-b2b-admin.php:381<br>admin/class-codematrix-b2b-admin.php:8393<br>admin/class-codematrix-b2b-admin.php:8396 |
| `b2bking_add_columns_custom_role_menu()` (deprecated wrapper) | public | 8395 | 1 | admin/class-codematrix-b2b-admin.php:8395 |
| `columns_custom_role_data()` | public | 401 | 4 | admin/class-codematrix-b2b-admin.php:92<br>admin/class-codematrix-b2b-admin.php:401<br>admin/class-codematrix-b2b-admin.php:8402<br>admin/class-codematrix-b2b-admin.php:8405 |
| `b2bking_columns_custom_role_data()` (deprecated wrapper) | public | 8404 | 1 | admin/class-codematrix-b2b-admin.php:8404 |
| `b2bking_register_post_type_custom_field()` | public | 451 | 1 | admin/class-codematrix-b2b-admin.php:451 |
| `b2bking_custom_field_metaboxes()` | public | 504 | 1 | admin/class-codematrix-b2b-admin.php:504 |
| `b2bking_custom_field_settings_metabox_content()` | public | 526 | 2 | admin/class-codematrix-b2b-admin.php:510<br>admin/class-codematrix-b2b-admin.php:526 |
| `b2bking_custom_field_billing_connection_metabox_content()` | public | 706 | 2 | admin/class-codematrix-b2b-admin.php:518<br>admin/class-codematrix-b2b-admin.php:706 |
| `b2bking_save_custom_field_metaboxes()` | public | 876 | 1 | admin/class-codematrix-b2b-admin.php:876 |
| `b2bking_add_columns_custom_field_menu()` | public | 991 | 1 | admin/class-codematrix-b2b-admin.php:991 |
| `b2bking_columns_custom_field_data()` | public | 1012 | 1 | admin/class-codematrix-b2b-admin.php:1012 |
| `register_post_type_customer_groups()` | public | 1074 | 5 | admin/class-codematrix-b2b-admin.php:60<br>admin/class-codematrix-b2b-admin.php:1074<br>admin/class-codematrix-b2b-admin.php:8753<br>admin/class-codematrix-b2b-admin.php:8756<br>includes/class-codematrix-b2b-activator.php:18 |
| `b2bking_register_post_type_customer_groups()` (deprecated wrapper) | public | 8755 | 1 | admin/class-codematrix-b2b-admin.php:8755 |
| `groups_metaboxes()` | public | 1127 | 4 | admin/class-codematrix-b2b-admin.php:62<br>admin/class-codematrix-b2b-admin.php:1127<br>admin/class-codematrix-b2b-admin.php:1160<br>admin/class-codematrix-b2b-admin.php:1162 |
| `b2bking_groups_metaboxes()` (deprecated wrapper) | public | 1161 | 1 | admin/class-codematrix-b2b-admin.php:1161 |
| `group_payment_shipping_metabox_content()` | public | 1166 | 4 | admin/class-codematrix-b2b-admin.php:1133<br>admin/class-codematrix-b2b-admin.php:1166<br>admin/class-codematrix-b2b-admin.php:1305<br>admin/class-codematrix-b2b-admin.php:1307 |
| `b2bking_group_payment_shipping_metabox_content()` (deprecated wrapper) | public | 1306 | 1 | admin/class-codematrix-b2b-admin.php:1306 |
| `group_users_metabox_content()` | public | 1311 | 4 | admin/class-codematrix-b2b-admin.php:1143<br>admin/class-codematrix-b2b-admin.php:1311<br>admin/class-codematrix-b2b-admin.php:1348<br>admin/class-codematrix-b2b-admin.php:1350 |
| `b2bking_group_users_metabox_content()` (deprecated wrapper) | public | 1349 | 1 | admin/class-codematrix-b2b-admin.php:1349 |
| `group_rules_metabox_content()` | public | 1354 | 4 | admin/class-codematrix-b2b-admin.php:1151<br>admin/class-codematrix-b2b-admin.php:1354<br>admin/class-codematrix-b2b-admin.php:1536<br>admin/class-codematrix-b2b-admin.php:1538 |
| `b2bking_group_rules_metabox_content()` (deprecated wrapper) | public | 1537 | 1 | admin/class-codematrix-b2b-admin.php:1537 |
| `save_groups_metaboxes()` | public | 1542 | 4 | admin/class-codematrix-b2b-admin.php:64<br>admin/class-codematrix-b2b-admin.php:1542<br>admin/class-codematrix-b2b-admin.php:1673<br>admin/class-codematrix-b2b-admin.php:1675 |
| `b2bking_save_groups_metaboxes()` (deprecated wrapper) | public | 1674 | 1 | admin/class-codematrix-b2b-admin.php:1674 |
| `register_post_type_dynamic_rules()` | public | 1679 | 5 | admin/class-codematrix-b2b-admin.php:72<br>admin/class-codematrix-b2b-admin.php:1679<br>admin/class-codematrix-b2b-admin.php:8762<br>admin/class-codematrix-b2b-admin.php:8765<br>includes/class-codematrix-b2b-activator.php:19 |
| `b2bking_register_post_type_dynamic_rules()` (deprecated wrapper) | public | 8764 | 1 | admin/class-codematrix-b2b-admin.php:8764 |
| `rules_metaboxes()` | public | 1732 | 4 | admin/class-codematrix-b2b-admin.php:74<br>admin/class-codematrix-b2b-admin.php:1732<br>admin/class-codematrix-b2b-admin.php:8366<br>admin/class-codematrix-b2b-admin.php:8369 |
| `b2bking_rules_metaboxes()` (deprecated wrapper) | public | 8368 | 1 | admin/class-codematrix-b2b-admin.php:8368 |
| `rule_details_metabox_content()` | public | 1756 | 4 | admin/class-codematrix-b2b-admin.php:1738<br>admin/class-codematrix-b2b-admin.php:1749<br>admin/class-codematrix-b2b-admin.php:1752<br>admin/class-codematrix-b2b-admin.php:1756 |
| `b2bking_rule_details_metabox_content()` (deprecated wrapper) | public | 1751 | 1 | admin/class-codematrix-b2b-admin.php:1751 |
| `b2bking_calculate_rule_numbers_database()` | public | 2361 | 6 | admin/class-codematrix-b2b-admin.php:54<br>admin/class-codematrix-b2b-admin.php:2361<br>admin/class-codematrix-b2b-admin.php:3122<br>includes/class-codematrix-b2b-global-helper.php:2581<br>includes/class-codematrix-b2b.php:304<br>includes/class-codematrix-b2b.php:1993 |
| `save_rules_metaboxes()` | public | 2944 | 4 | admin/class-codematrix-b2b-admin.php:76<br>admin/class-codematrix-b2b-admin.php:2944<br>admin/class-codematrix-b2b-admin.php:8375<br>admin/class-codematrix-b2b-admin.php:8378 |
| `b2bking_save_rules_metaboxes()` (deprecated wrapper) | public | 8377 | 1 | admin/class-codematrix-b2b-admin.php:8377 |
| `b2bking_register_post_type_offer()` | public | 3127 | 1 | admin/class-codematrix-b2b-admin.php:3127 |
| `b2bking_offers_metaboxes()` | public | 3179 | 1 | admin/class-codematrix-b2b-admin.php:3179 |
| `offer_details_metabox_content()` | public | 3210 | 4 | admin/class-codematrix-b2b-admin.php:3193<br>admin/class-codematrix-b2b-admin.php:3210<br>admin/class-codematrix-b2b-admin.php:3315<br>admin/class-codematrix-b2b-admin.php:3318 |
| `b2bking_offer_details_metabox_content()` (deprecated wrapper) | public | 3317 | 1 | admin/class-codematrix-b2b-admin.php:3317 |
| `offer_customtext_metabox_content()` | public | 3321 | 4 | admin/class-codematrix-b2b-admin.php:3201<br>admin/class-codematrix-b2b-admin.php:3321<br>admin/class-codematrix-b2b-admin.php:3344<br>admin/class-codematrix-b2b-admin.php:3347 |
| `b2bking_offer_customtext_metabox_content()` (deprecated wrapper) | public | 3346 | 1 | admin/class-codematrix-b2b-admin.php:3346 |
| `b2bking_save_offers_metaboxes()` | public | 3351 | 1 | admin/class-codematrix-b2b-admin.php:3351 |
| `offer_access_metabox_content()` | public | 3408 | 4 | admin/class-codematrix-b2b-admin.php:3185<br>admin/class-codematrix-b2b-admin.php:3408<br>admin/class-codematrix-b2b-admin.php:3482<br>admin/class-codematrix-b2b-admin.php:3485 |
| `b2bking_offer_access_metabox_content()` (deprecated wrapper) | public | 3484 | 1 | admin/class-codematrix-b2b-admin.php:3484 |
| `b2bking_register_post_type_conversation()` | public | 3489 | 1 | admin/class-codematrix-b2b-admin.php:3489 |
| `b2bking_conversations_metaboxes()` | public | 3541 | 1 | admin/class-codematrix-b2b-admin.php:3541 |
| `b2bking_conversation_details_metabox_content()` | public | 3564 | 2 | admin/class-codematrix-b2b-admin.php:3547<br>admin/class-codematrix-b2b-admin.php:3564 |
| `b2bking_conversation_messaging_metabox_content()` | public | 3609 | 2 | admin/class-codematrix-b2b-admin.php:3555<br>admin/class-codematrix-b2b-admin.php:3609 |
| `b2bking_save_conversations_metaboxes()` | public | 3670 | 1 | admin/class-codematrix-b2b-admin.php:3670 |
| `b2bking_add_columns_offer_menu()` | public | 3727 | 1 | admin/class-codematrix-b2b-admin.php:3727 |
| `b2bking_columns_offer_data()` | public | 3745 | 1 | admin/class-codematrix-b2b-admin.php:3745 |
| `b2bking_hide_offer_post()` | public | 3773 | 1 | admin/class-codematrix-b2b-admin.php:3773 |
| `add_columns_group_menu()` | public | 3780 | 4 | admin/class-codematrix-b2b-admin.php:66<br>admin/class-codematrix-b2b-admin.php:3780<br>admin/class-codematrix-b2b-admin.php:8771<br>admin/class-codematrix-b2b-admin.php:8774 |
| `b2bking_add_columns_group_menu()` (deprecated wrapper) | public | 8773 | 1 | admin/class-codematrix-b2b-admin.php:8773 |
| `columns_group_data()` | public | 3797 | 4 | admin/class-codematrix-b2b-admin.php:68<br>admin/class-codematrix-b2b-admin.php:3797<br>admin/class-codematrix-b2b-admin.php:8780<br>admin/class-codematrix-b2b-admin.php:8783 |
| `b2bking_columns_group_data()` (deprecated wrapper) | public | 8782 | 1 | admin/class-codematrix-b2b-admin.php:8782 |
| `add_columns_rule_menu()` | public | 3815 | 4 | admin/class-codematrix-b2b-admin.php:78<br>admin/class-codematrix-b2b-admin.php:3815<br>admin/class-codematrix-b2b-admin.php:8789<br>admin/class-codematrix-b2b-admin.php:8792 |
| `b2bking_add_columns_rule_menu()` (deprecated wrapper) | public | 8791 | 1 | admin/class-codematrix-b2b-admin.php:8791 |
| `columns_rule_data()` | public | 3838 | 4 | admin/class-codematrix-b2b-admin.php:80<br>admin/class-codematrix-b2b-admin.php:3838<br>admin/class-codematrix-b2b-admin.php:8798<br>admin/class-codematrix-b2b-admin.php:8801 |
| `b2bking_columns_rule_data()` (deprecated wrapper) | public | 8800 | 1 | admin/class-codematrix-b2b-admin.php:8800 |
| `b2bking_add_columns_conversation_menu()` | public | 4046 | 1 | admin/class-codematrix-b2b-admin.php:4046 |
| `show_user_meta_profile()` | public | 4068 | 6 | admin/class-codematrix-b2b-admin.php:97<br>admin/class-codematrix-b2b-admin.php:98<br>admin/class-codematrix-b2b-admin.php:99<br>admin/class-codematrix-b2b-admin.php:4068<br>admin/class-codematrix-b2b-admin.php:8411<br>admin/class-codematrix-b2b-admin.php:8414 |
| `b2bking_show_user_meta_profile()` (deprecated wrapper) | public | 8413 | 1 | admin/class-codematrix-b2b-admin.php:8413 |
| `save_user_meta_customer_group()` | public | 4603 | 6 | admin/class-codematrix-b2b-admin.php:101<br>admin/class-codematrix-b2b-admin.php:102<br>admin/class-codematrix-b2b-admin.php:103<br>admin/class-codematrix-b2b-admin.php:4603<br>admin/class-codematrix-b2b-admin.php:8420<br>admin/class-codematrix-b2b-admin.php:8423 |
| `b2bking_save_user_meta_customer_group()` (deprecated wrapper) | public | 8422 | 1 | admin/class-codematrix-b2b-admin.php:8422 |
| `add_columns_user_table()` | public | 4704 | 4 | admin/class-codematrix-b2b-admin.php:105<br>admin/class-codematrix-b2b-admin.php:4704<br>admin/class-codematrix-b2b-admin.php:8429<br>admin/class-codematrix-b2b-admin.php:8432 |
| `b2bking_add_columns_user_table()` (deprecated wrapper) | public | 8431 | 1 | admin/class-codematrix-b2b-admin.php:8431 |
| `retrieve_group_column_contents_users_table()` | public | 4709 | 4 | admin/class-codematrix-b2b-admin.php:107<br>admin/class-codematrix-b2b-admin.php:4709<br>admin/class-codematrix-b2b-admin.php:8438<br>admin/class-codematrix-b2b-admin.php:8441 |
| `b2bking_retrieve_group_column_contents_users_table()` (deprecated wrapper) | public | 8440 | 1 | admin/class-codematrix-b2b-admin.php:8440 |
| `enable_visibility_settings_add_category()` | public | 4759 | 4 | admin/class-codematrix-b2b-admin.php:111<br>admin/class-codematrix-b2b-admin.php:4759<br>admin/class-codematrix-b2b-admin.php:8447<br>admin/class-codematrix-b2b-admin.php:8450 |
| `b2bking_enable_visibility_settings_add_category()` (deprecated wrapper) | public | 8449 | 1 | admin/class-codematrix-b2b-admin.php:8449 |
| `enable_visibility_settings_edit_category()` | public | 4833 | 4 | admin/class-codematrix-b2b-admin.php:113<br>admin/class-codematrix-b2b-admin.php:4833<br>admin/class-codematrix-b2b-admin.php:8456<br>admin/class-codematrix-b2b-admin.php:8459 |
| `b2bking_enable_visibility_settings_edit_category()` (deprecated wrapper) | public | 8458 | 1 | admin/class-codematrix-b2b-admin.php:8458 |
| `save_category_visibility_meta_settings()` | public | 4931 | 5 | admin/class-codematrix-b2b-admin.php:115<br>admin/class-codematrix-b2b-admin.php:116<br>admin/class-codematrix-b2b-admin.php:4931<br>admin/class-codematrix-b2b-admin.php:8465<br>admin/class-codematrix-b2b-admin.php:8468 |
| `b2bking_save_category_visibility_meta_settings()` (deprecated wrapper) | public | 8467 | 1 | admin/class-codematrix-b2b-admin.php:8467 |
| `product_visibility_metabox()` | public | 4986 | 4 | admin/class-codematrix-b2b-admin.php:120<br>admin/class-codematrix-b2b-admin.php:4986<br>admin/class-codematrix-b2b-admin.php:8474<br>admin/class-codematrix-b2b-admin.php:8477 |
| `b2bking_product_visibility_metabox()` (deprecated wrapper) | public | 8476 | 2 | admin/class-codematrix-b2b-admin.php:4990<br>admin/class-codematrix-b2b-admin.php:8476 |
| `product_dynamic_rules_metabox_content()` | public | 5010 | 4 | admin/class-codematrix-b2b-admin.php:5001<br>admin/class-codematrix-b2b-admin.php:5010<br>admin/class-codematrix-b2b-admin.php:8483<br>admin/class-codematrix-b2b-admin.php:8486 |
| `b2bking_product_dynamic_rules_metabox_content()` (deprecated wrapper) | public | 8485 | 1 | admin/class-codematrix-b2b-admin.php:8485 |
| `product_visibility_metabox_content()` | public | 5209 | 4 | admin/class-codematrix-b2b-admin.php:4992<br>admin/class-codematrix-b2b-admin.php:5209<br>admin/class-codematrix-b2b-admin.php:8492<br>admin/class-codematrix-b2b-admin.php:8495 |
| `b2bking_product_visibility_metabox_content()` (deprecated wrapper) | public | 8494 | 1 | admin/class-codematrix-b2b-admin.php:8494 |
| `product_visibility_meta_update()` | public | 5224 | 4 | admin/class-codematrix-b2b-admin.php:122<br>admin/class-codematrix-b2b-admin.php:5224<br>admin/class-codematrix-b2b-admin.php:8501<br>admin/class-codematrix-b2b-admin.php:8504 |
| `b2bking_product_visibility_meta_update()` (deprecated wrapper) | public | 8503 | 1 | admin/class-codematrix-b2b-admin.php:8503 |
| `individual_product_pricing_data_save()` | public | 5290 | 4 | admin/class-codematrix-b2b-admin.php:137<br>admin/class-codematrix-b2b-admin.php:5290<br>admin/class-codematrix-b2b-admin.php:8510<br>admin/class-codematrix-b2b-admin.php:8513 |
| `b2bking_individual_product_pricing_data_save()` (deprecated wrapper) | public | 8512 | 1 | admin/class-codematrix-b2b-admin.php:8512 |
| `additional_panel_in_product_page()` | public | 5353 | 4 | admin/class-codematrix-b2b-admin.php:129<br>admin/class-codematrix-b2b-admin.php:5353<br>admin/class-codematrix-b2b-admin.php:8519<br>admin/class-codematrix-b2b-admin.php:8522 |
| `b2bking_additional_panel_in_product_page()` (deprecated wrapper) | public | 8521 | 1 | admin/class-codematrix-b2b-admin.php:8521 |
| `additional_panel_in_product_page_content()` | public | 5362 | 4 | admin/class-codematrix-b2b-admin.php:130<br>admin/class-codematrix-b2b-admin.php:5362<br>admin/class-codematrix-b2b-admin.php:8528<br>admin/class-codematrix-b2b-admin.php:8531 |
| `b2bking_additional_panel_in_product_page_content()` (deprecated wrapper) | public | 8530 | 1 | admin/class-codematrix-b2b-admin.php:8530 |
| `additional_panel_product_save()` | public | 5382 | 4 | admin/class-codematrix-b2b-admin.php:132<br>admin/class-codematrix-b2b-admin.php:5382<br>admin/class-codematrix-b2b-admin.php:8537<br>admin/class-codematrix-b2b-admin.php:8540 |
| `b2bking_additional_panel_product_save()` (deprecated wrapper) | public | 8539 | 1 | admin/class-codematrix-b2b-admin.php:8539 |
| `settings_page()` | public | 5588 | 4 | admin/class-codematrix-b2b-admin.php:160<br>admin/class-codematrix-b2b-admin.php:5588<br>admin/class-codematrix-b2b-admin.php:8636<br>admin/class-codematrix-b2b-admin.php:8639 |
| `b2bking_settings_page()` (deprecated wrapper) | public | 8638 | 1 | admin/class-codematrix-b2b-admin.php:8638 |
| `add_plugin_action_links()` | public | 5767 | 4 | admin/class-codematrix-b2b-admin.php:5741<br>admin/class-codematrix-b2b-admin.php:5767<br>admin/class-codematrix-b2b-admin.php:8834<br>admin/class-codematrix-b2b-admin.php:8837 |
| `b2bking_action_links()` (deprecated wrapper) | public | 8836 | 1 | admin/class-codematrix-b2b-admin.php:8836 |
| `register_settings()` | public | 5786 | 4 | admin/class-codematrix-b2b-admin.php:158<br>admin/class-codematrix-b2b-admin.php:5786<br>admin/class-codematrix-b2b-admin.php:8825<br>admin/class-codematrix-b2b-admin.php:8828 |
| `b2bking_settings_init()` (deprecated wrapper) | public | 8827 | 1 | admin/class-codematrix-b2b-admin.php:8827 |
| `settings_page_content()` | public | 5797 | 4 | admin/class-codematrix-b2b-admin.php:5594<br>admin/class-codematrix-b2b-admin.php:5797<br>admin/class-codematrix-b2b-admin.php:8645<br>admin/class-codematrix-b2b-admin.php:8648 |
| `b2bking_settings_page_content()` (deprecated wrapper) | public | 8647 | 1 | admin/class-codematrix-b2b-admin.php:8647 |
| `maybe_redirect_to_welcome_page()` | public | 5811 | 4 | admin/class-codematrix-b2b-admin.php:17<br>admin/class-codematrix-b2b-admin.php:5811<br>admin/class-codematrix-b2b-admin.php:8546<br>admin/class-codematrix-b2b-admin.php:8549 |
| `b2bking_maybe_redirect_to_welcome_page()` (deprecated wrapper) | public | 8548 | 1 | admin/class-codematrix-b2b-admin.php:8548 |
| `welcome_page_content()` | public | 5850 | 4 | admin/class-codematrix-b2b-admin.php:5685<br>admin/class-codematrix-b2b-admin.php:5850<br>admin/class-codematrix-b2b-admin.php:8708<br>admin/class-codematrix-b2b-admin.php:8711 |
| `b2bking_welcome_page_content()` (deprecated wrapper) | public | 8710 | 1 | admin/class-codematrix-b2b-admin.php:8710 |
| `b2bking_offers_page_content()` | public | 5854 | 1 | admin/class-codematrix-b2b-admin.php:5854 |
| `b2bking_fields_page_content()` | public | 5867 | 1 | admin/class-codematrix-b2b-admin.php:5867 |
| `b2bking_conversations_page_content()` | public | 5880 | 1 | admin/class-codematrix-b2b-admin.php:5880 |
| `b2bking_tools_page_content()` | public | 5893 | 2 | admin/class-codematrix-b2b-admin.php:5893<br>includes/class-codematrix-b2b.php:844 |
| `b2bking_display_modules_cards()` | public | 5906 | 2 | admin/class-codematrix-b2b-admin.php:5906<br>admin/class-codematrix-b2b-admin.php:6024 |
| `profeatures_page_content()` | public | 6006 | 5 | admin/class-codematrix-b2b-admin.php:5730<br>admin/class-codematrix-b2b-admin.php:6006<br>admin/class-codematrix-b2b-admin.php:8744<br>admin/class-codematrix-b2b-admin.php:8747<br>includes/class-codematrix-b2b.php:848 |
| `b2bking_profeatures_page_content()` (deprecated wrapper) | public | 8746 | 1 | admin/class-codematrix-b2b-admin.php:8746 |
| `reports_page_content()` | public | 6034 | 5 | admin/class-codematrix-b2b-admin.php:5651<br>admin/class-codematrix-b2b-admin.php:6034<br>admin/class-codematrix-b2b-admin.php:8681<br>admin/class-codematrix-b2b-admin.php:8684<br>includes/class-codematrix-b2b.php:846 |
| `b2bking_reports_page_content()` (deprecated wrapper) | public | 8683 | 1 | admin/class-codematrix-b2b-admin.php:8683 |
| `groups_page_content()` | public | 6378 | 5 | admin/class-codematrix-b2b-admin.php:5640<br>admin/class-codematrix-b2b-admin.php:6378<br>admin/class-codematrix-b2b-admin.php:8672<br>admin/class-codematrix-b2b-admin.php:8675<br>includes/class-codematrix-b2b.php:828 |
| `b2bking_groups_page_content()` (deprecated wrapper) | public | 8674 | 1 | admin/class-codematrix-b2b-admin.php:8674 |
| `b2c_users_page_content()` | public | 6441 | 5 | admin/class-codematrix-b2b-admin.php:5663<br>admin/class-codematrix-b2b-admin.php:6441<br>admin/class-codematrix-b2b-admin.php:8690<br>admin/class-codematrix-b2b-admin.php:8693<br>includes/class-codematrix-b2b.php:830 |
| `b2bking_b2c_users_page_content()` (deprecated wrapper) | public | 8692 | 1 | admin/class-codematrix-b2b-admin.php:8692 |
| `logged_out_users_page_content()` | public | 6595 | 5 | admin/class-codematrix-b2b-admin.php:5674<br>admin/class-codematrix-b2b-admin.php:6595<br>admin/class-codematrix-b2b-admin.php:8699<br>admin/class-codematrix-b2b-admin.php:8702<br>includes/class-codematrix-b2b.php:832 |
| `b2bking_logged_out_users_page_content()` (deprecated wrapper) | public | 8701 | 1 | admin/class-codematrix-b2b-admin.php:8701 |
| `show_plugin_post_type_header_bar()` | public | 6784 | 4 | admin/class-codematrix-b2b-admin.php:143<br>admin/class-codematrix-b2b-admin.php:6784<br>admin/class-codematrix-b2b-admin.php:8816<br>admin/class-codematrix-b2b-admin.php:8819 |
| `b2bking_show_header_bar_b2bking_posts()` (deprecated wrapper) | public | 8818 | 1 | admin/class-codematrix-b2b-admin.php:8818 |
| `orderform_page_content()` | public | 6817 | 5 | admin/class-codematrix-b2b-admin.php:5696<br>admin/class-codematrix-b2b-admin.php:6817<br>admin/class-codematrix-b2b-admin.php:8717<br>admin/class-codematrix-b2b-admin.php:8720<br>includes/class-codematrix-b2b.php:838 |
| `b2bking_orderform_page_content()` (deprecated wrapper) | public | 8719 | 1 | admin/class-codematrix-b2b-admin.php:8719 |
| `tieredpricing_page_content()` | public | 6838 | 5 | admin/class-codematrix-b2b-admin.php:5707<br>admin/class-codematrix-b2b-admin.php:6838<br>admin/class-codematrix-b2b-admin.php:8726<br>admin/class-codematrix-b2b-admin.php:8729<br>includes/class-codematrix-b2b.php:840 |
| `b2bking_tieredpricing_page_content()` (deprecated wrapper) | public | 8728 | 1 | admin/class-codematrix-b2b-admin.php:8728 |
| `businessregistration_page_content()` | public | 6858 | 5 | admin/class-codematrix-b2b-admin.php:5719<br>admin/class-codematrix-b2b-admin.php:6858<br>admin/class-codematrix-b2b-admin.php:8735<br>admin/class-codematrix-b2b-admin.php:8738<br>includes/class-codematrix-b2b.php:842 |
| `b2bking_businessregistration_page_content()` (deprecated wrapper) | public | 8737 | 1 | admin/class-codematrix-b2b-admin.php:8737 |
| `customers_page_content()` | public | 6878 | 5 | admin/class-codematrix-b2b-admin.php:5629<br>admin/class-codematrix-b2b-admin.php:6878<br>admin/class-codematrix-b2b-admin.php:8663<br>admin/class-codematrix-b2b-admin.php:8666<br>includes/class-codematrix-b2b.php:836 |
| `b2bking_customers_page_content()` (deprecated wrapper) | public | 8665 | 1 | admin/class-codematrix-b2b-admin.php:8665 |
| `b2bking_render_crm_panel()` | public | 7133 | 3 | admin/class-codematrix-b2b-admin.php:4369<br>admin/class-codematrix-b2b-admin.php:7133<br>includes/class-codematrix-b2b.php:1444 |
| `dashboard_page_content()` | public | 7425 | 5 | admin/class-codematrix-b2b-admin.php:5607<br>admin/class-codematrix-b2b-admin.php:7425<br>admin/class-codematrix-b2b-admin.php:8654<br>admin/class-codematrix-b2b-admin.php:8657<br>includes/class-codematrix-b2b.php:834 |
| `b2bking_dashboard_page_content()` (deprecated wrapper) | public | 8656 | 1 | admin/class-codematrix-b2b-admin.php:8656 |
| `b2bking_get_dashboard_data()` | public | 7698 | 3 | admin/class-codematrix-b2b-admin.php:7438<br>admin/class-codematrix-b2b-admin.php:7698<br>includes/class-codematrix-b2b.php:801 |
| `append_custom_fields_to_billing_address()` | public | 7703 | 4 | admin/class-codematrix-b2b-admin.php:126<br>admin/class-codematrix-b2b-admin.php:7703<br>admin/class-codematrix-b2b-admin.php:8807<br>admin/class-codematrix-b2b-admin.php:8810 |
| `b2bking_admin_order_meta_billing()` (deprecated wrapper) | public | 8809 | 1 | admin/class-codematrix-b2b-admin.php:8809 |
| `plugin_dependencies()` | public | 8176 | 4 | admin/class-codematrix-b2b-admin.php:20<br>admin/class-codematrix-b2b-admin.php:8176<br>admin/class-codematrix-b2b-admin.php:8555<br>admin/class-codematrix-b2b-admin.php:8558 |
| `b2bking_plugin_dependencies()` (deprecated wrapper) | public | 8557 | 1 | admin/class-codematrix-b2b-admin.php:8557 |
| `b2bking_onboarding_notification()` | public | 8189 | 1 | admin/class-codematrix-b2b-admin.php:8189 |
| `quotefields_howto()` | public | 8203 | 4 | admin/class-codematrix-b2b-admin.php:9<br>admin/class-codematrix-b2b-admin.php:8203<br>admin/class-codematrix-b2b-admin.php:8564<br>admin/class-codematrix-b2b-admin.php:8567 |
| `b2bking_quotefields_howto()` (deprecated wrapper) | public | 8566 | 1 | admin/class-codematrix-b2b-admin.php:8566 |
| `groups_howto()` | public | 8220 | 4 | admin/class-codematrix-b2b-admin.php:8<br>admin/class-codematrix-b2b-admin.php:8220<br>admin/class-codematrix-b2b-admin.php:8573<br>admin/class-codematrix-b2b-admin.php:8576 |
| `b2bking_groups_howto()` (deprecated wrapper) | public | 8575 | 1 | admin/class-codematrix-b2b-admin.php:8575 |
| `conversations_howto()` | public | 8236 | 4 | admin/class-codematrix-b2b-admin.php:10<br>admin/class-codematrix-b2b-admin.php:8236<br>admin/class-codematrix-b2b-admin.php:8582<br>admin/class-codematrix-b2b-admin.php:8585 |
| `b2bking_conversations_howto()` (deprecated wrapper) | public | 8584 | 1 | admin/class-codematrix-b2b-admin.php:8584 |
| `offers_howto()` | public | 8252 | 4 | admin/class-codematrix-b2b-admin.php:11<br>admin/class-codematrix-b2b-admin.php:8252<br>admin/class-codematrix-b2b-admin.php:8591<br>admin/class-codematrix-b2b-admin.php:8594 |
| `b2bking_offers_howto()` (deprecated wrapper) | public | 8593 | 1 | admin/class-codematrix-b2b-admin.php:8593 |
| `rules_howto()` | public | 8268 | 4 | admin/class-codematrix-b2b-admin.php:12<br>admin/class-codematrix-b2b-admin.php:8268<br>admin/class-codematrix-b2b-admin.php:8600<br>admin/class-codematrix-b2b-admin.php:8603 |
| `b2bking_rules_howto()` (deprecated wrapper) | public | 8602 | 1 | admin/class-codematrix-b2b-admin.php:8602 |
| `roles_howto()` | public | 8284 | 4 | admin/class-codematrix-b2b-admin.php:13<br>admin/class-codematrix-b2b-admin.php:8284<br>admin/class-codematrix-b2b-admin.php:8609<br>admin/class-codematrix-b2b-admin.php:8612 |
| `b2bking_roles_howto()` (deprecated wrapper) | public | 8611 | 1 | admin/class-codematrix-b2b-admin.php:8611 |
| `fields_howto()` | public | 8300 | 4 | admin/class-codematrix-b2b-admin.php:14<br>admin/class-codematrix-b2b-admin.php:8300<br>admin/class-codematrix-b2b-admin.php:8618<br>admin/class-codematrix-b2b-admin.php:8621 |
| `b2bking_fields_howto()` (deprecated wrapper) | public | 8620 | 1 | admin/class-codematrix-b2b-admin.php:8620 |
| `customers_howto()` | public | 8316 | 4 | admin/class-codematrix-b2b-admin.php:15<br>admin/class-codematrix-b2b-admin.php:8316<br>admin/class-codematrix-b2b-admin.php:8627<br>admin/class-codematrix-b2b-admin.php:8630 |
| `b2bking_customers_howto()` (deprecated wrapper) | public | 8629 | 1 | admin/class-codematrix-b2b-admin.php:8629 |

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

# PHP method cross-reference: legacy identifiers

**Дата:** 3 декабря 2026 года.  
**Ветка:** `main`.  
**Scope:** 12 собственных class files; 174 public legacy method names остаются доступными: 109 исходных legacy declarations и 65 deprecated compatibility wrappers. Шестьдесят пять новых CodeMatrix method names отражены отдельно. Глобальные функции `b2bking()` и `b2bking_limit_groups_number_text()` исключены.  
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
| `register_post_type_custom_role()` | public | 168 | 5 | admin/class-codematrix-b2b-admin.php:84<br>admin/class-codematrix-b2b-admin.php:168<br>admin/class-codematrix-b2b-admin.php:8384<br>admin/class-codematrix-b2b-admin.php:8387<br>includes/class-codematrix-b2b-activator.php:20 |
| `b2bking_register_post_type_custom_role()` (deprecated wrapper) | public | 8386 | 1 | admin/class-codematrix-b2b-admin.php:8386 |
| `custom_role_metaboxes()` | public | 221 | 4 | admin/class-codematrix-b2b-admin.php:86<br>admin/class-codematrix-b2b-admin.php:221<br>admin/class-codematrix-b2b-admin.php:8339<br>admin/class-codematrix-b2b-admin.php:8342 |
| `b2bking_custom_role_metaboxes()` (deprecated wrapper) | public | 8341 | 1 | admin/class-codematrix-b2b-admin.php:8341 |
| `custom_role_settings_metabox_content()` | public | 236 | 4 | admin/class-codematrix-b2b-admin.php:227<br>admin/class-codematrix-b2b-admin.php:236<br>admin/class-codematrix-b2b-admin.php:8348<br>admin/class-codematrix-b2b-admin.php:8351 |
| `b2bking_custom_role_settings_metabox_content()` (deprecated wrapper) | public | 8350 | 1 | admin/class-codematrix-b2b-admin.php:8350 |
| `save_custom_role_metaboxes()` | public | 337 | 4 | admin/class-codematrix-b2b-admin.php:88<br>admin/class-codematrix-b2b-admin.php:337<br>admin/class-codematrix-b2b-admin.php:8357<br>admin/class-codematrix-b2b-admin.php:8360 |
| `b2bking_save_custom_role_metaboxes()` (deprecated wrapper) | public | 8359 | 1 | admin/class-codematrix-b2b-admin.php:8359 |
| `add_columns_custom_role_menu()` | public | 381 | 4 | admin/class-codematrix-b2b-admin.php:90<br>admin/class-codematrix-b2b-admin.php:381<br>admin/class-codematrix-b2b-admin.php:8393<br>admin/class-codematrix-b2b-admin.php:8396 |
| `b2bking_add_columns_custom_role_menu()` (deprecated wrapper) | public | 8395 | 1 | admin/class-codematrix-b2b-admin.php:8395 |
| `columns_custom_role_data()` | public | 401 | 4 | admin/class-codematrix-b2b-admin.php:92<br>admin/class-codematrix-b2b-admin.php:401<br>admin/class-codematrix-b2b-admin.php:8402<br>admin/class-codematrix-b2b-admin.php:8405 |
| `b2bking_columns_custom_role_data()` (deprecated wrapper) | public | 8404 | 1 | admin/class-codematrix-b2b-admin.php:8404 |
| `b2bking_register_post_type_custom_field()` | public | 451 | 1 | admin/class-codematrix-b2b-admin.php:451 |
| `b2bking_custom_field_metaboxes()` | public | 504 | 1 | admin/class-codematrix-b2b-admin.php:504 |
| `b2bking_custom_field_settings_metabox_content()` | public | 526 | 2 | admin/class-codematrix-b2b-admin.php:510<br>admin/class-codematrix-b2b-admin.php:526 |
| `b2bking_custom_field_billing_connection_metabox_content()` | public | 706 | 2 | admin/class-codematrix-b2b-admin.php:518<br>admin/class-codematrix-b2b-admin.php:706 |
| `b2bking_save_custom_field_metaboxes()` | public | 876 | 1 | admin/class-codematrix-b2b-admin.php:876 |
| `b2bking_add_columns_custom_field_menu()` | public | 991 | 1 | admin/class-codematrix-b2b-admin.php:991 |
| `b2bking_columns_custom_field_data()` | public | 1012 | 1 | admin/class-codematrix-b2b-admin.php:1012 |
| `register_post_type_customer_groups()` | public | 1074 | 5 | admin/class-codematrix-b2b-admin.php:60<br>admin/class-codematrix-b2b-admin.php:1074<br>admin/class-codematrix-b2b-admin.php:8753<br>admin/class-codematrix-b2b-admin.php:8756<br>includes/class-codematrix-b2b-activator.php:18 |
| `b2bking_register_post_type_customer_groups()` (deprecated wrapper) | public | 8755 | 1 | admin/class-codematrix-b2b-admin.php:8755 |
| `groups_metaboxes()` | public | 1127 | 4 | admin/class-codematrix-b2b-admin.php:62<br>admin/class-codematrix-b2b-admin.php:1127<br>admin/class-codematrix-b2b-admin.php:1160<br>admin/class-codematrix-b2b-admin.php:1162 |
| `b2bking_groups_metaboxes()` (deprecated wrapper) | public | 1161 | 1 | admin/class-codematrix-b2b-admin.php:1161 |
| `group_payment_shipping_metabox_content()` | public | 1166 | 4 | admin/class-codematrix-b2b-admin.php:1133<br>admin/class-codematrix-b2b-admin.php:1166<br>admin/class-codematrix-b2b-admin.php:1305<br>admin/class-codematrix-b2b-admin.php:1307 |
| `b2bking_group_payment_shipping_metabox_content()` (deprecated wrapper) | public | 1306 | 1 | admin/class-codematrix-b2b-admin.php:1306 |
| `group_users_metabox_content()` | public | 1311 | 4 | admin/class-codematrix-b2b-admin.php:1143<br>admin/class-codematrix-b2b-admin.php:1311<br>admin/class-codematrix-b2b-admin.php:1348<br>admin/class-codematrix-b2b-admin.php:1350 |
| `b2bking_group_users_metabox_content()` (deprecated wrapper) | public | 1349 | 1 | admin/class-codematrix-b2b-admin.php:1349 |
| `group_rules_metabox_content()` | public | 1354 | 4 | admin/class-codematrix-b2b-admin.php:1151<br>admin/class-codematrix-b2b-admin.php:1354<br>admin/class-codematrix-b2b-admin.php:1536<br>admin/class-codematrix-b2b-admin.php:1538 |
| `b2bking_group_rules_metabox_content()` (deprecated wrapper) | public | 1537 | 1 | admin/class-codematrix-b2b-admin.php:1537 |
| `save_groups_metaboxes()` | public | 1542 | 4 | admin/class-codematrix-b2b-admin.php:64<br>admin/class-codematrix-b2b-admin.php:1542<br>admin/class-codematrix-b2b-admin.php:1673<br>admin/class-codematrix-b2b-admin.php:1675 |
| `b2bking_save_groups_metaboxes()` (deprecated wrapper) | public | 1674 | 1 | admin/class-codematrix-b2b-admin.php:1674 |
| `register_post_type_dynamic_rules()` | public | 1679 | 5 | admin/class-codematrix-b2b-admin.php:72<br>admin/class-codematrix-b2b-admin.php:1679<br>admin/class-codematrix-b2b-admin.php:8762<br>admin/class-codematrix-b2b-admin.php:8765<br>includes/class-codematrix-b2b-activator.php:19 |
| `b2bking_register_post_type_dynamic_rules()` (deprecated wrapper) | public | 8764 | 1 | admin/class-codematrix-b2b-admin.php:8764 |
| `rules_metaboxes()` | public | 1732 | 4 | admin/class-codematrix-b2b-admin.php:74<br>admin/class-codematrix-b2b-admin.php:1732<br>admin/class-codematrix-b2b-admin.php:8366<br>admin/class-codematrix-b2b-admin.php:8369 |
| `b2bking_rules_metaboxes()` (deprecated wrapper) | public | 8368 | 1 | admin/class-codematrix-b2b-admin.php:8368 |
| `rule_details_metabox_content()` | public | 1756 | 4 | admin/class-codematrix-b2b-admin.php:1738<br>admin/class-codematrix-b2b-admin.php:1749<br>admin/class-codematrix-b2b-admin.php:1752<br>admin/class-codematrix-b2b-admin.php:1756 |
| `b2bking_rule_details_metabox_content()` (deprecated wrapper) | public | 1751 | 1 | admin/class-codematrix-b2b-admin.php:1751 |
| `b2bking_calculate_rule_numbers_database()` | public | 2361 | 6 | admin/class-codematrix-b2b-admin.php:54<br>admin/class-codematrix-b2b-admin.php:2361<br>admin/class-codematrix-b2b-admin.php:3122<br>includes/class-codematrix-b2b-global-helper.php:2581<br>includes/class-codematrix-b2b.php:304<br>includes/class-codematrix-b2b.php:1993 |
| `save_rules_metaboxes()` | public | 2944 | 4 | admin/class-codematrix-b2b-admin.php:76<br>admin/class-codematrix-b2b-admin.php:2944<br>admin/class-codematrix-b2b-admin.php:8375<br>admin/class-codematrix-b2b-admin.php:8378 |
| `b2bking_save_rules_metaboxes()` (deprecated wrapper) | public | 8377 | 1 | admin/class-codematrix-b2b-admin.php:8377 |
| `b2bking_register_post_type_offer()` | public | 3127 | 1 | admin/class-codematrix-b2b-admin.php:3127 |
| `b2bking_offers_metaboxes()` | public | 3179 | 1 | admin/class-codematrix-b2b-admin.php:3179 |
| `offer_details_metabox_content()` | public | 3210 | 4 | admin/class-codematrix-b2b-admin.php:3193<br>admin/class-codematrix-b2b-admin.php:3210<br>admin/class-codematrix-b2b-admin.php:3315<br>admin/class-codematrix-b2b-admin.php:3318 |
| `b2bking_offer_details_metabox_content()` (deprecated wrapper) | public | 3317 | 1 | admin/class-codematrix-b2b-admin.php:3317 |
| `offer_customtext_metabox_content()` | public | 3321 | 4 | admin/class-codematrix-b2b-admin.php:3201<br>admin/class-codematrix-b2b-admin.php:3321<br>admin/class-codematrix-b2b-admin.php:3344<br>admin/class-codematrix-b2b-admin.php:3347 |
| `b2bking_offer_customtext_metabox_content()` (deprecated wrapper) | public | 3346 | 1 | admin/class-codematrix-b2b-admin.php:3346 |
| `b2bking_save_offers_metaboxes()` | public | 3351 | 1 | admin/class-codematrix-b2b-admin.php:3351 |
| `offer_access_metabox_content()` | public | 3408 | 4 | admin/class-codematrix-b2b-admin.php:3185<br>admin/class-codematrix-b2b-admin.php:3408<br>admin/class-codematrix-b2b-admin.php:3482<br>admin/class-codematrix-b2b-admin.php:3485 |
| `b2bking_offer_access_metabox_content()` (deprecated wrapper) | public | 3484 | 1 | admin/class-codematrix-b2b-admin.php:3484 |
| `b2bking_register_post_type_conversation()` | public | 3489 | 1 | admin/class-codematrix-b2b-admin.php:3489 |
| `b2bking_conversations_metaboxes()` | public | 3541 | 1 | admin/class-codematrix-b2b-admin.php:3541 |
| `b2bking_conversation_details_metabox_content()` | public | 3564 | 2 | admin/class-codematrix-b2b-admin.php:3547<br>admin/class-codematrix-b2b-admin.php:3564 |
| `b2bking_conversation_messaging_metabox_content()` | public | 3609 | 2 | admin/class-codematrix-b2b-admin.php:3555<br>admin/class-codematrix-b2b-admin.php:3609 |
| `b2bking_save_conversations_metaboxes()` | public | 3670 | 1 | admin/class-codematrix-b2b-admin.php:3670 |
| `b2bking_add_columns_offer_menu()` | public | 3727 | 1 | admin/class-codematrix-b2b-admin.php:3727 |
| `b2bking_columns_offer_data()` | public | 3745 | 1 | admin/class-codematrix-b2b-admin.php:3745 |
| `b2bking_hide_offer_post()` | public | 3773 | 1 | admin/class-codematrix-b2b-admin.php:3773 |
| `add_columns_group_menu()` | public | 3780 | 4 | admin/class-codematrix-b2b-admin.php:66<br>admin/class-codematrix-b2b-admin.php:3780<br>admin/class-codematrix-b2b-admin.php:8771<br>admin/class-codematrix-b2b-admin.php:8774 |
| `b2bking_add_columns_group_menu()` (deprecated wrapper) | public | 8773 | 1 | admin/class-codematrix-b2b-admin.php:8773 |
| `columns_group_data()` | public | 3797 | 4 | admin/class-codematrix-b2b-admin.php:68<br>admin/class-codematrix-b2b-admin.php:3797<br>admin/class-codematrix-b2b-admin.php:8780<br>admin/class-codematrix-b2b-admin.php:8783 |
| `b2bking_columns_group_data()` (deprecated wrapper) | public | 8782 | 1 | admin/class-codematrix-b2b-admin.php:8782 |
| `add_columns_rule_menu()` | public | 3815 | 4 | admin/class-codematrix-b2b-admin.php:78<br>admin/class-codematrix-b2b-admin.php:3815<br>admin/class-codematrix-b2b-admin.php:8789<br>admin/class-codematrix-b2b-admin.php:8792 |
| `b2bking_add_columns_rule_menu()` (deprecated wrapper) | public | 8791 | 1 | admin/class-codematrix-b2b-admin.php:8791 |
| `columns_rule_data()` | public | 3838 | 4 | admin/class-codematrix-b2b-admin.php:80<br>admin/class-codematrix-b2b-admin.php:3838<br>admin/class-codematrix-b2b-admin.php:8798<br>admin/class-codematrix-b2b-admin.php:8801 |
| `b2bking_columns_rule_data()` (deprecated wrapper) | public | 8800 | 1 | admin/class-codematrix-b2b-admin.php:8800 |
| `b2bking_add_columns_conversation_menu()` | public | 4046 | 1 | admin/class-codematrix-b2b-admin.php:4046 |
| `show_user_meta_profile()` | public | 4068 | 6 | admin/class-codematrix-b2b-admin.php:97<br>admin/class-codematrix-b2b-admin.php:98<br>admin/class-codematrix-b2b-admin.php:99<br>admin/class-codematrix-b2b-admin.php:4068<br>admin/class-codematrix-b2b-admin.php:8411<br>admin/class-codematrix-b2b-admin.php:8414 |
| `b2bking_show_user_meta_profile()` (deprecated wrapper) | public | 8413 | 1 | admin/class-codematrix-b2b-admin.php:8413 |
| `save_user_meta_customer_group()` | public | 4603 | 6 | admin/class-codematrix-b2b-admin.php:101<br>admin/class-codematrix-b2b-admin.php:102<br>admin/class-codematrix-b2b-admin.php:103<br>admin/class-codematrix-b2b-admin.php:4603<br>admin/class-codematrix-b2b-admin.php:8420<br>admin/class-codematrix-b2b-admin.php:8423 |
| `b2bking_save_user_meta_customer_group()` (deprecated wrapper) | public | 8422 | 1 | admin/class-codematrix-b2b-admin.php:8422 |
| `add_columns_user_table()` | public | 4704 | 4 | admin/class-codematrix-b2b-admin.php:105<br>admin/class-codematrix-b2b-admin.php:4704<br>admin/class-codematrix-b2b-admin.php:8429<br>admin/class-codematrix-b2b-admin.php:8432 |
| `b2bking_add_columns_user_table()` (deprecated wrapper) | public | 8431 | 1 | admin/class-codematrix-b2b-admin.php:8431 |
| `retrieve_group_column_contents_users_table()` | public | 4709 | 4 | admin/class-codematrix-b2b-admin.php:107<br>admin/class-codematrix-b2b-admin.php:4709<br>admin/class-codematrix-b2b-admin.php:8438<br>admin/class-codematrix-b2b-admin.php:8441 |
| `b2bking_retrieve_group_column_contents_users_table()` (deprecated wrapper) | public | 8440 | 1 | admin/class-codematrix-b2b-admin.php:8440 |
| `enable_visibility_settings_add_category()` | public | 4759 | 4 | admin/class-codematrix-b2b-admin.php:111<br>admin/class-codematrix-b2b-admin.php:4759<br>admin/class-codematrix-b2b-admin.php:8447<br>admin/class-codematrix-b2b-admin.php:8450 |
| `b2bking_enable_visibility_settings_add_category()` (deprecated wrapper) | public | 8449 | 1 | admin/class-codematrix-b2b-admin.php:8449 |
| `enable_visibility_settings_edit_category()` | public | 4833 | 4 | admin/class-codematrix-b2b-admin.php:113<br>admin/class-codematrix-b2b-admin.php:4833<br>admin/class-codematrix-b2b-admin.php:8456<br>admin/class-codematrix-b2b-admin.php:8459 |
| `b2bking_enable_visibility_settings_edit_category()` (deprecated wrapper) | public | 8458 | 1 | admin/class-codematrix-b2b-admin.php:8458 |
| `save_category_visibility_meta_settings()` | public | 4931 | 5 | admin/class-codematrix-b2b-admin.php:115<br>admin/class-codematrix-b2b-admin.php:116<br>admin/class-codematrix-b2b-admin.php:4931<br>admin/class-codematrix-b2b-admin.php:8465<br>admin/class-codematrix-b2b-admin.php:8468 |
| `b2bking_save_category_visibility_meta_settings()` (deprecated wrapper) | public | 8467 | 1 | admin/class-codematrix-b2b-admin.php:8467 |
| `product_visibility_metabox()` | public | 4986 | 4 | admin/class-codematrix-b2b-admin.php:120<br>admin/class-codematrix-b2b-admin.php:4986<br>admin/class-codematrix-b2b-admin.php:8474<br>admin/class-codematrix-b2b-admin.php:8477 |
| `b2bking_product_visibility_metabox()` (deprecated wrapper) | public | 8476 | 2 | admin/class-codematrix-b2b-admin.php:4990<br>admin/class-codematrix-b2b-admin.php:8476 |
| `product_dynamic_rules_metabox_content()` | public | 5010 | 4 | admin/class-codematrix-b2b-admin.php:5001<br>admin/class-codematrix-b2b-admin.php:5010<br>admin/class-codematrix-b2b-admin.php:8483<br>admin/class-codematrix-b2b-admin.php:8486 |
| `b2bking_product_dynamic_rules_metabox_content()` (deprecated wrapper) | public | 8485 | 1 | admin/class-codematrix-b2b-admin.php:8485 |
| `product_visibility_metabox_content()` | public | 5209 | 4 | admin/class-codematrix-b2b-admin.php:4992<br>admin/class-codematrix-b2b-admin.php:5209<br>admin/class-codematrix-b2b-admin.php:8492<br>admin/class-codematrix-b2b-admin.php:8495 |
| `b2bking_product_visibility_metabox_content()` (deprecated wrapper) | public | 8494 | 1 | admin/class-codematrix-b2b-admin.php:8494 |
| `product_visibility_meta_update()` | public | 5224 | 4 | admin/class-codematrix-b2b-admin.php:122<br>admin/class-codematrix-b2b-admin.php:5224<br>admin/class-codematrix-b2b-admin.php:8501<br>admin/class-codematrix-b2b-admin.php:8504 |
| `b2bking_product_visibility_meta_update()` (deprecated wrapper) | public | 8503 | 1 | admin/class-codematrix-b2b-admin.php:8503 |
| `individual_product_pricing_data_save()` | public | 5290 | 4 | admin/class-codematrix-b2b-admin.php:137<br>admin/class-codematrix-b2b-admin.php:5290<br>admin/class-codematrix-b2b-admin.php:8510<br>admin/class-codematrix-b2b-admin.php:8513 |
| `b2bking_individual_product_pricing_data_save()` (deprecated wrapper) | public | 8512 | 1 | admin/class-codematrix-b2b-admin.php:8512 |
| `additional_panel_in_product_page()` | public | 5353 | 4 | admin/class-codematrix-b2b-admin.php:129<br>admin/class-codematrix-b2b-admin.php:5353<br>admin/class-codematrix-b2b-admin.php:8519<br>admin/class-codematrix-b2b-admin.php:8522 |
| `b2bking_additional_panel_in_product_page()` (deprecated wrapper) | public | 8521 | 1 | admin/class-codematrix-b2b-admin.php:8521 |
| `additional_panel_in_product_page_content()` | public | 5362 | 4 | admin/class-codematrix-b2b-admin.php:130<br>admin/class-codematrix-b2b-admin.php:5362<br>admin/class-codematrix-b2b-admin.php:8528<br>admin/class-codematrix-b2b-admin.php:8531 |
| `b2bking_additional_panel_in_product_page_content()` (deprecated wrapper) | public | 8530 | 1 | admin/class-codematrix-b2b-admin.php:8530 |
| `additional_panel_product_save()` | public | 5382 | 4 | admin/class-codematrix-b2b-admin.php:132<br>admin/class-codematrix-b2b-admin.php:5382<br>admin/class-codematrix-b2b-admin.php:8537<br>admin/class-codematrix-b2b-admin.php:8540 |
| `b2bking_additional_panel_product_save()` (deprecated wrapper) | public | 8539 | 1 | admin/class-codematrix-b2b-admin.php:8539 |
| `settings_page()` | public | 5588 | 4 | admin/class-codematrix-b2b-admin.php:160<br>admin/class-codematrix-b2b-admin.php:5588<br>admin/class-codematrix-b2b-admin.php:8636<br>admin/class-codematrix-b2b-admin.php:8639 |
| `b2bking_settings_page()` (deprecated wrapper) | public | 8638 | 1 | admin/class-codematrix-b2b-admin.php:8638 |
| `add_plugin_action_links()` | public | 5767 | 4 | admin/class-codematrix-b2b-admin.php:5741<br>admin/class-codematrix-b2b-admin.php:5767<br>admin/class-codematrix-b2b-admin.php:8834<br>admin/class-codematrix-b2b-admin.php:8837 |
| `b2bking_action_links()` (deprecated wrapper) | public | 8836 | 1 | admin/class-codematrix-b2b-admin.php:8836 |
| `register_settings()` | public | 5786 | 4 | admin/class-codematrix-b2b-admin.php:158<br>admin/class-codematrix-b2b-admin.php:5786<br>admin/class-codematrix-b2b-admin.php:8825<br>admin/class-codematrix-b2b-admin.php:8828 |
| `b2bking_settings_init()` (deprecated wrapper) | public | 8827 | 1 | admin/class-codematrix-b2b-admin.php:8827 |
| `settings_page_content()` | public | 5797 | 4 | admin/class-codematrix-b2b-admin.php:5594<br>admin/class-codematrix-b2b-admin.php:5797<br>admin/class-codematrix-b2b-admin.php:8645<br>admin/class-codematrix-b2b-admin.php:8648 |
| `b2bking_settings_page_content()` (deprecated wrapper) | public | 8647 | 1 | admin/class-codematrix-b2b-admin.php:8647 |
| `maybe_redirect_to_welcome_page()` | public | 5811 | 4 | admin/class-codematrix-b2b-admin.php:17<br>admin/class-codematrix-b2b-admin.php:5811<br>admin/class-codematrix-b2b-admin.php:8546<br>admin/class-codematrix-b2b-admin.php:8549 |
| `b2bking_maybe_redirect_to_welcome_page()` (deprecated wrapper) | public | 8548 | 1 | admin/class-codematrix-b2b-admin.php:8548 |
| `welcome_page_content()` | public | 5850 | 4 | admin/class-codematrix-b2b-admin.php:5685<br>admin/class-codematrix-b2b-admin.php:5850<br>admin/class-codematrix-b2b-admin.php:8708<br>admin/class-codematrix-b2b-admin.php:8711 |
| `b2bking_welcome_page_content()` (deprecated wrapper) | public | 8710 | 1 | admin/class-codematrix-b2b-admin.php:8710 |
| `b2bking_offers_page_content()` | public | 5854 | 1 | admin/class-codematrix-b2b-admin.php:5854 |
| `b2bking_fields_page_content()` | public | 5867 | 1 | admin/class-codematrix-b2b-admin.php:5867 |
| `b2bking_conversations_page_content()` | public | 5880 | 1 | admin/class-codematrix-b2b-admin.php:5880 |
| `b2bking_tools_page_content()` | public | 5893 | 2 | admin/class-codematrix-b2b-admin.php:5893<br>includes/class-codematrix-b2b.php:844 |
| `b2bking_display_modules_cards()` | public | 5906 | 2 | admin/class-codematrix-b2b-admin.php:5906<br>admin/class-codematrix-b2b-admin.php:6024 |
| `profeatures_page_content()` | public | 6006 | 5 | admin/class-codematrix-b2b-admin.php:5730<br>admin/class-codematrix-b2b-admin.php:6006<br>admin/class-codematrix-b2b-admin.php:8744<br>admin/class-codematrix-b2b-admin.php:8747<br>includes/class-codematrix-b2b.php:848 |
| `b2bking_profeatures_page_content()` (deprecated wrapper) | public | 8746 | 1 | admin/class-codematrix-b2b-admin.php:8746 |
| `reports_page_content()` | public | 6034 | 5 | admin/class-codematrix-b2b-admin.php:5651<br>admin/class-codematrix-b2b-admin.php:6034<br>admin/class-codematrix-b2b-admin.php:8681<br>admin/class-codematrix-b2b-admin.php:8684<br>includes/class-codematrix-b2b.php:846 |
| `b2bking_reports_page_content()` (deprecated wrapper) | public | 8683 | 1 | admin/class-codematrix-b2b-admin.php:8683 |
| `groups_page_content()` | public | 6378 | 5 | admin/class-codematrix-b2b-admin.php:5640<br>admin/class-codematrix-b2b-admin.php:6378<br>admin/class-codematrix-b2b-admin.php:8672<br>admin/class-codematrix-b2b-admin.php:8675<br>includes/class-codematrix-b2b.php:828 |
| `b2bking_groups_page_content()` (deprecated wrapper) | public | 8674 | 1 | admin/class-codematrix-b2b-admin.php:8674 |
| `b2c_users_page_content()` | public | 6441 | 5 | admin/class-codematrix-b2b-admin.php:5663<br>admin/class-codematrix-b2b-admin.php:6441<br>admin/class-codematrix-b2b-admin.php:8690<br>admin/class-codematrix-b2b-admin.php:8693<br>includes/class-codematrix-b2b.php:830 |
| `b2bking_b2c_users_page_content()` (deprecated wrapper) | public | 8692 | 1 | admin/class-codematrix-b2b-admin.php:8692 |
| `logged_out_users_page_content()` | public | 6595 | 5 | admin/class-codematrix-b2b-admin.php:5674<br>admin/class-codematrix-b2b-admin.php:6595<br>admin/class-codematrix-b2b-admin.php:8699<br>admin/class-codematrix-b2b-admin.php:8702<br>includes/class-codematrix-b2b.php:832 |
| `b2bking_logged_out_users_page_content()` (deprecated wrapper) | public | 8701 | 1 | admin/class-codematrix-b2b-admin.php:8701 |
| `show_plugin_post_type_header_bar()` | public | 6784 | 4 | admin/class-codematrix-b2b-admin.php:143<br>admin/class-codematrix-b2b-admin.php:6784<br>admin/class-codematrix-b2b-admin.php:8816<br>admin/class-codematrix-b2b-admin.php:8819 |
| `b2bking_show_header_bar_b2bking_posts()` (deprecated wrapper) | public | 8818 | 1 | admin/class-codematrix-b2b-admin.php:8818 |
| `orderform_page_content()` | public | 6817 | 5 | admin/class-codematrix-b2b-admin.php:5696<br>admin/class-codematrix-b2b-admin.php:6817<br>admin/class-codematrix-b2b-admin.php:8717<br>admin/class-codematrix-b2b-admin.php:8720<br>includes/class-codematrix-b2b.php:838 |
| `b2bking_orderform_page_content()` (deprecated wrapper) | public | 8719 | 1 | admin/class-codematrix-b2b-admin.php:8719 |
| `tieredpricing_page_content()` | public | 6838 | 5 | admin/class-codematrix-b2b-admin.php:5707<br>admin/class-codematrix-b2b-admin.php:6838<br>admin/class-codematrix-b2b-admin.php:8726<br>admin/class-codematrix-b2b-admin.php:8729<br>includes/class-codematrix-b2b.php:840 |
| `b2bking_tieredpricing_page_content()` (deprecated wrapper) | public | 8728 | 1 | admin/class-codematrix-b2b-admin.php:8728 |
| `businessregistration_page_content()` | public | 6858 | 5 | admin/class-codematrix-b2b-admin.php:5719<br>admin/class-codematrix-b2b-admin.php:6858<br>admin/class-codematrix-b2b-admin.php:8735<br>admin/class-codematrix-b2b-admin.php:8738<br>includes/class-codematrix-b2b.php:842 |
| `b2bking_businessregistration_page_content()` (deprecated wrapper) | public | 8737 | 1 | admin/class-codematrix-b2b-admin.php:8737 |
| `customers_page_content()` | public | 6878 | 5 | admin/class-codematrix-b2b-admin.php:5629<br>admin/class-codematrix-b2b-admin.php:6878<br>admin/class-codematrix-b2b-admin.php:8663<br>admin/class-codematrix-b2b-admin.php:8666<br>includes/class-codematrix-b2b.php:836 |
| `b2bking_customers_page_content()` (deprecated wrapper) | public | 8665 | 1 | admin/class-codematrix-b2b-admin.php:8665 |
| `b2bking_render_crm_panel()` | public | 7133 | 3 | admin/class-codematrix-b2b-admin.php:4369<br>admin/class-codematrix-b2b-admin.php:7133<br>includes/class-codematrix-b2b.php:1444 |
| `dashboard_page_content()` | public | 7425 | 5 | admin/class-codematrix-b2b-admin.php:5607<br>admin/class-codematrix-b2b-admin.php:7425<br>admin/class-codematrix-b2b-admin.php:8654<br>admin/class-codematrix-b2b-admin.php:8657<br>includes/class-codematrix-b2b.php:834 |
| `b2bking_dashboard_page_content()` (deprecated wrapper) | public | 8656 | 1 | admin/class-codematrix-b2b-admin.php:8656 |
| `b2bking_get_dashboard_data()` | public | 7698 | 3 | admin/class-codematrix-b2b-admin.php:7438<br>admin/class-codematrix-b2b-admin.php:7698<br>includes/class-codematrix-b2b.php:801 |
| `append_custom_fields_to_billing_address()` | public | 7703 | 4 | admin/class-codematrix-b2b-admin.php:126<br>admin/class-codematrix-b2b-admin.php:7703<br>admin/class-codematrix-b2b-admin.php:8807<br>admin/class-codematrix-b2b-admin.php:8810 |
| `b2bking_admin_order_meta_billing()` (deprecated wrapper) | public | 8809 | 1 | admin/class-codematrix-b2b-admin.php:8809 |
| `plugin_dependencies()` | public | 8176 | 4 | admin/class-codematrix-b2b-admin.php:20<br>admin/class-codematrix-b2b-admin.php:8176<br>admin/class-codematrix-b2b-admin.php:8555<br>admin/class-codematrix-b2b-admin.php:8558 |
| `b2bking_plugin_dependencies()` (deprecated wrapper) | public | 8557 | 1 | admin/class-codematrix-b2b-admin.php:8557 |
| `b2bking_onboarding_notification()` | public | 8189 | 1 | admin/class-codematrix-b2b-admin.php:8189 |
| `quotefields_howto()` | public | 8203 | 4 | admin/class-codematrix-b2b-admin.php:9<br>admin/class-codematrix-b2b-admin.php:8203<br>admin/class-codematrix-b2b-admin.php:8564<br>admin/class-codematrix-b2b-admin.php:8567 |
| `b2bking_quotefields_howto()` (deprecated wrapper) | public | 8566 | 1 | admin/class-codematrix-b2b-admin.php:8566 |
| `groups_howto()` | public | 8220 | 4 | admin/class-codematrix-b2b-admin.php:8<br>admin/class-codematrix-b2b-admin.php:8220<br>admin/class-codematrix-b2b-admin.php:8573<br>admin/class-codematrix-b2b-admin.php:8576 |
| `b2bking_groups_howto()` (deprecated wrapper) | public | 8575 | 1 | admin/class-codematrix-b2b-admin.php:8575 |
| `conversations_howto()` | public | 8236 | 4 | admin/class-codematrix-b2b-admin.php:10<br>admin/class-codematrix-b2b-admin.php:8236<br>admin/class-codematrix-b2b-admin.php:8582<br>admin/class-codematrix-b2b-admin.php:8585 |
| `b2bking_conversations_howto()` (deprecated wrapper) | public | 8584 | 1 | admin/class-codematrix-b2b-admin.php:8584 |
| `offers_howto()` | public | 8252 | 4 | admin/class-codematrix-b2b-admin.php:11<br>admin/class-codematrix-b2b-admin.php:8252<br>admin/class-codematrix-b2b-admin.php:8591<br>admin/class-codematrix-b2b-admin.php:8594 |
| `b2bking_offers_howto()` (deprecated wrapper) | public | 8593 | 1 | admin/class-codematrix-b2b-admin.php:8593 |
| `rules_howto()` | public | 8268 | 4 | admin/class-codematrix-b2b-admin.php:12<br>admin/class-codematrix-b2b-admin.php:8268<br>admin/class-codematrix-b2b-admin.php:8600<br>admin/class-codematrix-b2b-admin.php:8603 |
| `b2bking_rules_howto()` (deprecated wrapper) | public | 8602 | 1 | admin/class-codematrix-b2b-admin.php:8602 |
| `roles_howto()` | public | 8284 | 4 | admin/class-codematrix-b2b-admin.php:13<br>admin/class-codematrix-b2b-admin.php:8284<br>admin/class-codematrix-b2b-admin.php:8609<br>admin/class-codematrix-b2b-admin.php:8612 |
| `b2bking_roles_howto()` (deprecated wrapper) | public | 8611 | 1 | admin/class-codematrix-b2b-admin.php:8611 |
| `fields_howto()` | public | 8300 | 4 | admin/class-codematrix-b2b-admin.php:14<br>admin/class-codematrix-b2b-admin.php:8300<br>admin/class-codematrix-b2b-admin.php:8618<br>admin/class-codematrix-b2b-admin.php:8621 |
| `b2bking_fields_howto()` (deprecated wrapper) | public | 8620 | 1 | admin/class-codematrix-b2b-admin.php:8620 |
| `customers_howto()` | public | 8316 | 4 | admin/class-codematrix-b2b-admin.php:15<br>admin/class-codematrix-b2b-admin.php:8316<br>admin/class-codematrix-b2b-admin.php:8627<br>admin/class-codematrix-b2b-admin.php:8630 |
| `b2bking_customers_howto()` (deprecated wrapper) | public | 8629 | 1 | admin/class-codematrix-b2b-admin.php:8629 |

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

# PHP method cross-reference: legacy identifiers

**Дата:** 3 декабря 2026 года.  
**Ветка:** `main`.  
**Scope:** 12 собственных class files; 174 public legacy method names остаются доступными: 87 исходных legacy declarations и 87 deprecated compatibility wrappers. Восемьдесят семь новых CodeMatrix method declarations отражены отдельно. Глобальные функции `b2bking()` и `b2bking_limit_groups_number_text()` исключены.  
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
| `register_post_type_custom_role()` | public | 168 | 5 | admin/class-codematrix-b2b-admin.php:84<br>admin/class-codematrix-b2b-admin.php:168<br>admin/class-codematrix-b2b-admin.php:8384<br>admin/class-codematrix-b2b-admin.php:8387<br>includes/class-codematrix-b2b-activator.php:20 |
| `b2bking_register_post_type_custom_role()` (deprecated wrapper) | public | 8386 | 1 | admin/class-codematrix-b2b-admin.php:8386 |
| `custom_role_metaboxes()` | public | 221 | 4 | admin/class-codematrix-b2b-admin.php:86<br>admin/class-codematrix-b2b-admin.php:221<br>admin/class-codematrix-b2b-admin.php:8339<br>admin/class-codematrix-b2b-admin.php:8342 |
| `b2bking_custom_role_metaboxes()` (deprecated wrapper) | public | 8341 | 1 | admin/class-codematrix-b2b-admin.php:8341 |
| `custom_role_settings_metabox_content()` | public | 236 | 4 | admin/class-codematrix-b2b-admin.php:227<br>admin/class-codematrix-b2b-admin.php:236<br>admin/class-codematrix-b2b-admin.php:8348<br>admin/class-codematrix-b2b-admin.php:8351 |
| `b2bking_custom_role_settings_metabox_content()` (deprecated wrapper) | public | 8350 | 1 | admin/class-codematrix-b2b-admin.php:8350 |
| `save_custom_role_metaboxes()` | public | 337 | 4 | admin/class-codematrix-b2b-admin.php:88<br>admin/class-codematrix-b2b-admin.php:337<br>admin/class-codematrix-b2b-admin.php:8357<br>admin/class-codematrix-b2b-admin.php:8360 |
| `b2bking_save_custom_role_metaboxes()` (deprecated wrapper) | public | 8359 | 1 | admin/class-codematrix-b2b-admin.php:8359 |
| `add_columns_custom_role_menu()` | public | 381 | 4 | admin/class-codematrix-b2b-admin.php:90<br>admin/class-codematrix-b2b-admin.php:381<br>admin/class-codematrix-b2b-admin.php:8393<br>admin/class-codematrix-b2b-admin.php:8396 |
| `b2bking_add_columns_custom_role_menu()` (deprecated wrapper) | public | 8395 | 1 | admin/class-codematrix-b2b-admin.php:8395 |
| `columns_custom_role_data()` | public | 401 | 4 | admin/class-codematrix-b2b-admin.php:92<br>admin/class-codematrix-b2b-admin.php:401<br>admin/class-codematrix-b2b-admin.php:8402<br>admin/class-codematrix-b2b-admin.php:8405 |
| `b2bking_columns_custom_role_data()` (deprecated wrapper) | public | 8404 | 1 | admin/class-codematrix-b2b-admin.php:8404 |
| `b2bking_register_post_type_custom_field()` | public | 451 | 1 | admin/class-codematrix-b2b-admin.php:451 |
| `b2bking_custom_field_metaboxes()` | public | 504 | 1 | admin/class-codematrix-b2b-admin.php:504 |
| `b2bking_custom_field_settings_metabox_content()` | public | 526 | 2 | admin/class-codematrix-b2b-admin.php:510<br>admin/class-codematrix-b2b-admin.php:526 |
| `b2bking_custom_field_billing_connection_metabox_content()` | public | 706 | 2 | admin/class-codematrix-b2b-admin.php:518<br>admin/class-codematrix-b2b-admin.php:706 |
| `b2bking_save_custom_field_metaboxes()` | public | 876 | 1 | admin/class-codematrix-b2b-admin.php:876 |
| `b2bking_add_columns_custom_field_menu()` | public | 991 | 1 | admin/class-codematrix-b2b-admin.php:991 |
| `b2bking_columns_custom_field_data()` | public | 1012 | 1 | admin/class-codematrix-b2b-admin.php:1012 |
| `register_post_type_customer_groups()` | public | 1074 | 5 | admin/class-codematrix-b2b-admin.php:60<br>admin/class-codematrix-b2b-admin.php:1074<br>admin/class-codematrix-b2b-admin.php:8753<br>admin/class-codematrix-b2b-admin.php:8756<br>includes/class-codematrix-b2b-activator.php:18 |
| `b2bking_register_post_type_customer_groups()` (deprecated wrapper) | public | 8755 | 1 | admin/class-codematrix-b2b-admin.php:8755 |
| `groups_metaboxes()` | public | 1127 | 4 | admin/class-codematrix-b2b-admin.php:62<br>admin/class-codematrix-b2b-admin.php:1127<br>admin/class-codematrix-b2b-admin.php:1160<br>admin/class-codematrix-b2b-admin.php:1162 |
| `b2bking_groups_metaboxes()` (deprecated wrapper) | public | 1161 | 1 | admin/class-codematrix-b2b-admin.php:1161 |
| `group_payment_shipping_metabox_content()` | public | 1166 | 4 | admin/class-codematrix-b2b-admin.php:1133<br>admin/class-codematrix-b2b-admin.php:1166<br>admin/class-codematrix-b2b-admin.php:1305<br>admin/class-codematrix-b2b-admin.php:1307 |
| `b2bking_group_payment_shipping_metabox_content()` (deprecated wrapper) | public | 1306 | 1 | admin/class-codematrix-b2b-admin.php:1306 |
| `group_users_metabox_content()` | public | 1311 | 4 | admin/class-codematrix-b2b-admin.php:1143<br>admin/class-codematrix-b2b-admin.php:1311<br>admin/class-codematrix-b2b-admin.php:1348<br>admin/class-codematrix-b2b-admin.php:1350 |
| `b2bking_group_users_metabox_content()` (deprecated wrapper) | public | 1349 | 1 | admin/class-codematrix-b2b-admin.php:1349 |
| `group_rules_metabox_content()` | public | 1354 | 4 | admin/class-codematrix-b2b-admin.php:1151<br>admin/class-codematrix-b2b-admin.php:1354<br>admin/class-codematrix-b2b-admin.php:1536<br>admin/class-codematrix-b2b-admin.php:1538 |
| `b2bking_group_rules_metabox_content()` (deprecated wrapper) | public | 1537 | 1 | admin/class-codematrix-b2b-admin.php:1537 |
| `save_groups_metaboxes()` | public | 1542 | 4 | admin/class-codematrix-b2b-admin.php:64<br>admin/class-codematrix-b2b-admin.php:1542<br>admin/class-codematrix-b2b-admin.php:1673<br>admin/class-codematrix-b2b-admin.php:1675 |
| `b2bking_save_groups_metaboxes()` (deprecated wrapper) | public | 1674 | 1 | admin/class-codematrix-b2b-admin.php:1674 |
| `register_post_type_dynamic_rules()` | public | 1679 | 5 | admin/class-codematrix-b2b-admin.php:72<br>admin/class-codematrix-b2b-admin.php:1679<br>admin/class-codematrix-b2b-admin.php:8762<br>admin/class-codematrix-b2b-admin.php:8765<br>includes/class-codematrix-b2b-activator.php:19 |
| `b2bking_register_post_type_dynamic_rules()` (deprecated wrapper) | public | 8764 | 1 | admin/class-codematrix-b2b-admin.php:8764 |
| `rules_metaboxes()` | public | 1732 | 4 | admin/class-codematrix-b2b-admin.php:74<br>admin/class-codematrix-b2b-admin.php:1732<br>admin/class-codematrix-b2b-admin.php:8366<br>admin/class-codematrix-b2b-admin.php:8369 |
| `b2bking_rules_metaboxes()` (deprecated wrapper) | public | 8368 | 1 | admin/class-codematrix-b2b-admin.php:8368 |
| `rule_details_metabox_content()` | public | 1756 | 4 | admin/class-codematrix-b2b-admin.php:1738<br>admin/class-codematrix-b2b-admin.php:1749<br>admin/class-codematrix-b2b-admin.php:1752<br>admin/class-codematrix-b2b-admin.php:1756 |
| `b2bking_rule_details_metabox_content()` (deprecated wrapper) | public | 1751 | 1 | admin/class-codematrix-b2b-admin.php:1751 |
| `b2bking_calculate_rule_numbers_database()` | public | 2361 | 6 | admin/class-codematrix-b2b-admin.php:54<br>admin/class-codematrix-b2b-admin.php:2361<br>admin/class-codematrix-b2b-admin.php:3122<br>includes/class-codematrix-b2b-global-helper.php:2581<br>includes/class-codematrix-b2b.php:304<br>includes/class-codematrix-b2b.php:1993 |
| `save_rules_metaboxes()` | public | 2944 | 4 | admin/class-codematrix-b2b-admin.php:76<br>admin/class-codematrix-b2b-admin.php:2944<br>admin/class-codematrix-b2b-admin.php:8375<br>admin/class-codematrix-b2b-admin.php:8378 |
| `b2bking_save_rules_metaboxes()` (deprecated wrapper) | public | 8377 | 1 | admin/class-codematrix-b2b-admin.php:8377 |
| `b2bking_register_post_type_offer()` | public | 3127 | 1 | admin/class-codematrix-b2b-admin.php:3127 |
| `b2bking_offers_metaboxes()` | public | 3179 | 1 | admin/class-codematrix-b2b-admin.php:3179 |
| `offer_details_metabox_content()` | public | 3210 | 4 | admin/class-codematrix-b2b-admin.php:3193<br>admin/class-codematrix-b2b-admin.php:3210<br>admin/class-codematrix-b2b-admin.php:3315<br>admin/class-codematrix-b2b-admin.php:3318 |
| `b2bking_offer_details_metabox_content()` (deprecated wrapper) | public | 3317 | 1 | admin/class-codematrix-b2b-admin.php:3317 |
| `offer_customtext_metabox_content()` | public | 3321 | 4 | admin/class-codematrix-b2b-admin.php:3201<br>admin/class-codematrix-b2b-admin.php:3321<br>admin/class-codematrix-b2b-admin.php:3344<br>admin/class-codematrix-b2b-admin.php:3347 |
| `b2bking_offer_customtext_metabox_content()` (deprecated wrapper) | public | 3346 | 1 | admin/class-codematrix-b2b-admin.php:3346 |
| `b2bking_save_offers_metaboxes()` | public | 3351 | 1 | admin/class-codematrix-b2b-admin.php:3351 |
| `offer_access_metabox_content()` | public | 3408 | 4 | admin/class-codematrix-b2b-admin.php:3185<br>admin/class-codematrix-b2b-admin.php:3408<br>admin/class-codematrix-b2b-admin.php:3482<br>admin/class-codematrix-b2b-admin.php:3485 |
| `b2bking_offer_access_metabox_content()` (deprecated wrapper) | public | 3484 | 1 | admin/class-codematrix-b2b-admin.php:3484 |
| `b2bking_register_post_type_conversation()` | public | 3489 | 1 | admin/class-codematrix-b2b-admin.php:3489 |
| `b2bking_conversations_metaboxes()` | public | 3541 | 1 | admin/class-codematrix-b2b-admin.php:3541 |
| `b2bking_conversation_details_metabox_content()` | public | 3564 | 2 | admin/class-codematrix-b2b-admin.php:3547<br>admin/class-codematrix-b2b-admin.php:3564 |
| `b2bking_conversation_messaging_metabox_content()` | public | 3609 | 2 | admin/class-codematrix-b2b-admin.php:3555<br>admin/class-codematrix-b2b-admin.php:3609 |
| `b2bking_save_conversations_metaboxes()` | public | 3670 | 1 | admin/class-codematrix-b2b-admin.php:3670 |
| `b2bking_add_columns_offer_menu()` | public | 3727 | 1 | admin/class-codematrix-b2b-admin.php:3727 |
| `b2bking_columns_offer_data()` | public | 3745 | 1 | admin/class-codematrix-b2b-admin.php:3745 |
| `b2bking_hide_offer_post()` | public | 3773 | 1 | admin/class-codematrix-b2b-admin.php:3773 |
| `add_columns_group_menu()` | public | 3780 | 4 | admin/class-codematrix-b2b-admin.php:66<br>admin/class-codematrix-b2b-admin.php:3780<br>admin/class-codematrix-b2b-admin.php:8771<br>admin/class-codematrix-b2b-admin.php:8774 |
| `b2bking_add_columns_group_menu()` (deprecated wrapper) | public | 8773 | 1 | admin/class-codematrix-b2b-admin.php:8773 |
| `columns_group_data()` | public | 3797 | 4 | admin/class-codematrix-b2b-admin.php:68<br>admin/class-codematrix-b2b-admin.php:3797<br>admin/class-codematrix-b2b-admin.php:8780<br>admin/class-codematrix-b2b-admin.php:8783 |
| `b2bking_columns_group_data()` (deprecated wrapper) | public | 8782 | 1 | admin/class-codematrix-b2b-admin.php:8782 |
| `add_columns_rule_menu()` | public | 3815 | 4 | admin/class-codematrix-b2b-admin.php:78<br>admin/class-codematrix-b2b-admin.php:3815<br>admin/class-codematrix-b2b-admin.php:8789<br>admin/class-codematrix-b2b-admin.php:8792 |
| `b2bking_add_columns_rule_menu()` (deprecated wrapper) | public | 8791 | 1 | admin/class-codematrix-b2b-admin.php:8791 |
| `columns_rule_data()` | public | 3838 | 4 | admin/class-codematrix-b2b-admin.php:80<br>admin/class-codematrix-b2b-admin.php:3838<br>admin/class-codematrix-b2b-admin.php:8798<br>admin/class-codematrix-b2b-admin.php:8801 |
| `b2bking_columns_rule_data()` (deprecated wrapper) | public | 8800 | 1 | admin/class-codematrix-b2b-admin.php:8800 |
| `b2bking_add_columns_conversation_menu()` | public | 4046 | 1 | admin/class-codematrix-b2b-admin.php:4046 |
| `show_user_meta_profile()` | public | 4068 | 6 | admin/class-codematrix-b2b-admin.php:97<br>admin/class-codematrix-b2b-admin.php:98<br>admin/class-codematrix-b2b-admin.php:99<br>admin/class-codematrix-b2b-admin.php:4068<br>admin/class-codematrix-b2b-admin.php:8411<br>admin/class-codematrix-b2b-admin.php:8414 |
| `b2bking_show_user_meta_profile()` (deprecated wrapper) | public | 8413 | 1 | admin/class-codematrix-b2b-admin.php:8413 |
| `save_user_meta_customer_group()` | public | 4603 | 6 | admin/class-codematrix-b2b-admin.php:101<br>admin/class-codematrix-b2b-admin.php:102<br>admin/class-codematrix-b2b-admin.php:103<br>admin/class-codematrix-b2b-admin.php:4603<br>admin/class-codematrix-b2b-admin.php:8420<br>admin/class-codematrix-b2b-admin.php:8423 |
| `b2bking_save_user_meta_customer_group()` (deprecated wrapper) | public | 8422 | 1 | admin/class-codematrix-b2b-admin.php:8422 |
| `add_columns_user_table()` | public | 4704 | 4 | admin/class-codematrix-b2b-admin.php:105<br>admin/class-codematrix-b2b-admin.php:4704<br>admin/class-codematrix-b2b-admin.php:8429<br>admin/class-codematrix-b2b-admin.php:8432 |
| `b2bking_add_columns_user_table()` (deprecated wrapper) | public | 8431 | 1 | admin/class-codematrix-b2b-admin.php:8431 |
| `retrieve_group_column_contents_users_table()` | public | 4709 | 4 | admin/class-codematrix-b2b-admin.php:107<br>admin/class-codematrix-b2b-admin.php:4709<br>admin/class-codematrix-b2b-admin.php:8438<br>admin/class-codematrix-b2b-admin.php:8441 |
| `b2bking_retrieve_group_column_contents_users_table()` (deprecated wrapper) | public | 8440 | 1 | admin/class-codematrix-b2b-admin.php:8440 |
| `enable_visibility_settings_add_category()` | public | 4759 | 4 | admin/class-codematrix-b2b-admin.php:111<br>admin/class-codematrix-b2b-admin.php:4759<br>admin/class-codematrix-b2b-admin.php:8447<br>admin/class-codematrix-b2b-admin.php:8450 |
| `b2bking_enable_visibility_settings_add_category()` (deprecated wrapper) | public | 8449 | 1 | admin/class-codematrix-b2b-admin.php:8449 |
| `enable_visibility_settings_edit_category()` | public | 4833 | 4 | admin/class-codematrix-b2b-admin.php:113<br>admin/class-codematrix-b2b-admin.php:4833<br>admin/class-codematrix-b2b-admin.php:8456<br>admin/class-codematrix-b2b-admin.php:8459 |
| `b2bking_enable_visibility_settings_edit_category()` (deprecated wrapper) | public | 8458 | 1 | admin/class-codematrix-b2b-admin.php:8458 |
| `save_category_visibility_meta_settings()` | public | 4931 | 5 | admin/class-codematrix-b2b-admin.php:115<br>admin/class-codematrix-b2b-admin.php:116<br>admin/class-codematrix-b2b-admin.php:4931<br>admin/class-codematrix-b2b-admin.php:8465<br>admin/class-codematrix-b2b-admin.php:8468 |
| `b2bking_save_category_visibility_meta_settings()` (deprecated wrapper) | public | 8467 | 1 | admin/class-codematrix-b2b-admin.php:8467 |
| `product_visibility_metabox()` | public | 4986 | 4 | admin/class-codematrix-b2b-admin.php:120<br>admin/class-codematrix-b2b-admin.php:4986<br>admin/class-codematrix-b2b-admin.php:8474<br>admin/class-codematrix-b2b-admin.php:8477 |
| `b2bking_product_visibility_metabox()` (deprecated wrapper) | public | 8476 | 2 | admin/class-codematrix-b2b-admin.php:4990<br>admin/class-codematrix-b2b-admin.php:8476 |
| `product_dynamic_rules_metabox_content()` | public | 5010 | 4 | admin/class-codematrix-b2b-admin.php:5001<br>admin/class-codematrix-b2b-admin.php:5010<br>admin/class-codematrix-b2b-admin.php:8483<br>admin/class-codematrix-b2b-admin.php:8486 |
| `b2bking_product_dynamic_rules_metabox_content()` (deprecated wrapper) | public | 8485 | 1 | admin/class-codematrix-b2b-admin.php:8485 |
| `product_visibility_metabox_content()` | public | 5209 | 4 | admin/class-codematrix-b2b-admin.php:4992<br>admin/class-codematrix-b2b-admin.php:5209<br>admin/class-codematrix-b2b-admin.php:8492<br>admin/class-codematrix-b2b-admin.php:8495 |
| `b2bking_product_visibility_metabox_content()` (deprecated wrapper) | public | 8494 | 1 | admin/class-codematrix-b2b-admin.php:8494 |
| `product_visibility_meta_update()` | public | 5224 | 4 | admin/class-codematrix-b2b-admin.php:122<br>admin/class-codematrix-b2b-admin.php:5224<br>admin/class-codematrix-b2b-admin.php:8501<br>admin/class-codematrix-b2b-admin.php:8504 |
| `b2bking_product_visibility_meta_update()` (deprecated wrapper) | public | 8503 | 1 | admin/class-codematrix-b2b-admin.php:8503 |
| `individual_product_pricing_data_save()` | public | 5290 | 4 | admin/class-codematrix-b2b-admin.php:137<br>admin/class-codematrix-b2b-admin.php:5290<br>admin/class-codematrix-b2b-admin.php:8510<br>admin/class-codematrix-b2b-admin.php:8513 |
| `b2bking_individual_product_pricing_data_save()` (deprecated wrapper) | public | 8512 | 1 | admin/class-codematrix-b2b-admin.php:8512 |
| `additional_panel_in_product_page()` | public | 5353 | 4 | admin/class-codematrix-b2b-admin.php:129<br>admin/class-codematrix-b2b-admin.php:5353<br>admin/class-codematrix-b2b-admin.php:8519<br>admin/class-codematrix-b2b-admin.php:8522 |
| `b2bking_additional_panel_in_product_page()` (deprecated wrapper) | public | 8521 | 1 | admin/class-codematrix-b2b-admin.php:8521 |
| `additional_panel_in_product_page_content()` | public | 5362 | 4 | admin/class-codematrix-b2b-admin.php:130<br>admin/class-codematrix-b2b-admin.php:5362<br>admin/class-codematrix-b2b-admin.php:8528<br>admin/class-codematrix-b2b-admin.php:8531 |
| `b2bking_additional_panel_in_product_page_content()` (deprecated wrapper) | public | 8530 | 1 | admin/class-codematrix-b2b-admin.php:8530 |
| `additional_panel_product_save()` | public | 5382 | 4 | admin/class-codematrix-b2b-admin.php:132<br>admin/class-codematrix-b2b-admin.php:5382<br>admin/class-codematrix-b2b-admin.php:8537<br>admin/class-codematrix-b2b-admin.php:8540 |
| `b2bking_additional_panel_product_save()` (deprecated wrapper) | public | 8539 | 1 | admin/class-codematrix-b2b-admin.php:8539 |
| `settings_page()` | public | 5588 | 4 | admin/class-codematrix-b2b-admin.php:160<br>admin/class-codematrix-b2b-admin.php:5588<br>admin/class-codematrix-b2b-admin.php:8636<br>admin/class-codematrix-b2b-admin.php:8639 |
| `b2bking_settings_page()` (deprecated wrapper) | public | 8638 | 1 | admin/class-codematrix-b2b-admin.php:8638 |
| `add_plugin_action_links()` | public | 5767 | 4 | admin/class-codematrix-b2b-admin.php:5741<br>admin/class-codematrix-b2b-admin.php:5767<br>admin/class-codematrix-b2b-admin.php:8834<br>admin/class-codematrix-b2b-admin.php:8837 |
| `b2bking_action_links()` (deprecated wrapper) | public | 8836 | 1 | admin/class-codematrix-b2b-admin.php:8836 |
| `register_settings()` | public | 5786 | 4 | admin/class-codematrix-b2b-admin.php:158<br>admin/class-codematrix-b2b-admin.php:5786<br>admin/class-codematrix-b2b-admin.php:8825<br>admin/class-codematrix-b2b-admin.php:8828 |
| `b2bking_settings_init()` (deprecated wrapper) | public | 8827 | 1 | admin/class-codematrix-b2b-admin.php:8827 |
| `settings_page_content()` | public | 5797 | 4 | admin/class-codematrix-b2b-admin.php:5594<br>admin/class-codematrix-b2b-admin.php:5797<br>admin/class-codematrix-b2b-admin.php:8645<br>admin/class-codematrix-b2b-admin.php:8648 |
| `b2bking_settings_page_content()` (deprecated wrapper) | public | 8647 | 1 | admin/class-codematrix-b2b-admin.php:8647 |
| `maybe_redirect_to_welcome_page()` | public | 5811 | 4 | admin/class-codematrix-b2b-admin.php:17<br>admin/class-codematrix-b2b-admin.php:5811<br>admin/class-codematrix-b2b-admin.php:8546<br>admin/class-codematrix-b2b-admin.php:8549 |
| `b2bking_maybe_redirect_to_welcome_page()` (deprecated wrapper) | public | 8548 | 1 | admin/class-codematrix-b2b-admin.php:8548 |
| `welcome_page_content()` | public | 5850 | 4 | admin/class-codematrix-b2b-admin.php:5685<br>admin/class-codematrix-b2b-admin.php:5850<br>admin/class-codematrix-b2b-admin.php:8708<br>admin/class-codematrix-b2b-admin.php:8711 |
| `b2bking_welcome_page_content()` (deprecated wrapper) | public | 8710 | 1 | admin/class-codematrix-b2b-admin.php:8710 |
| `b2bking_offers_page_content()` | public | 5854 | 1 | admin/class-codematrix-b2b-admin.php:5854 |
| `b2bking_fields_page_content()` | public | 5867 | 1 | admin/class-codematrix-b2b-admin.php:5867 |
| `b2bking_conversations_page_content()` | public | 5880 | 1 | admin/class-codematrix-b2b-admin.php:5880 |
| `b2bking_tools_page_content()` | public | 5893 | 2 | admin/class-codematrix-b2b-admin.php:5893<br>includes/class-codematrix-b2b.php:844 |
| `b2bking_display_modules_cards()` | public | 5906 | 2 | admin/class-codematrix-b2b-admin.php:5906<br>admin/class-codematrix-b2b-admin.php:6024 |
| `profeatures_page_content()` | public | 6006 | 5 | admin/class-codematrix-b2b-admin.php:5730<br>admin/class-codematrix-b2b-admin.php:6006<br>admin/class-codematrix-b2b-admin.php:8744<br>admin/class-codematrix-b2b-admin.php:8747<br>includes/class-codematrix-b2b.php:848 |
| `b2bking_profeatures_page_content()` (deprecated wrapper) | public | 8746 | 1 | admin/class-codematrix-b2b-admin.php:8746 |
| `reports_page_content()` | public | 6034 | 5 | admin/class-codematrix-b2b-admin.php:5651<br>admin/class-codematrix-b2b-admin.php:6034<br>admin/class-codematrix-b2b-admin.php:8681<br>admin/class-codematrix-b2b-admin.php:8684<br>includes/class-codematrix-b2b.php:846 |
| `b2bking_reports_page_content()` (deprecated wrapper) | public | 8683 | 1 | admin/class-codematrix-b2b-admin.php:8683 |
| `groups_page_content()` | public | 6378 | 5 | admin/class-codematrix-b2b-admin.php:5640<br>admin/class-codematrix-b2b-admin.php:6378<br>admin/class-codematrix-b2b-admin.php:8672<br>admin/class-codematrix-b2b-admin.php:8675<br>includes/class-codematrix-b2b.php:828 |
| `b2bking_groups_page_content()` (deprecated wrapper) | public | 8674 | 1 | admin/class-codematrix-b2b-admin.php:8674 |
| `b2c_users_page_content()` | public | 6441 | 5 | admin/class-codematrix-b2b-admin.php:5663<br>admin/class-codematrix-b2b-admin.php:6441<br>admin/class-codematrix-b2b-admin.php:8690<br>admin/class-codematrix-b2b-admin.php:8693<br>includes/class-codematrix-b2b.php:830 |
| `b2bking_b2c_users_page_content()` (deprecated wrapper) | public | 8692 | 1 | admin/class-codematrix-b2b-admin.php:8692 |
| `logged_out_users_page_content()` | public | 6595 | 5 | admin/class-codematrix-b2b-admin.php:5674<br>admin/class-codematrix-b2b-admin.php:6595<br>admin/class-codematrix-b2b-admin.php:8699<br>admin/class-codematrix-b2b-admin.php:8702<br>includes/class-codematrix-b2b.php:832 |
| `b2bking_logged_out_users_page_content()` (deprecated wrapper) | public | 8701 | 1 | admin/class-codematrix-b2b-admin.php:8701 |
| `show_plugin_post_type_header_bar()` | public | 6784 | 4 | admin/class-codematrix-b2b-admin.php:143<br>admin/class-codematrix-b2b-admin.php:6784<br>admin/class-codematrix-b2b-admin.php:8816<br>admin/class-codematrix-b2b-admin.php:8819 |
| `b2bking_show_header_bar_b2bking_posts()` (deprecated wrapper) | public | 8818 | 1 | admin/class-codematrix-b2b-admin.php:8818 |
| `orderform_page_content()` | public | 6817 | 5 | admin/class-codematrix-b2b-admin.php:5696<br>admin/class-codematrix-b2b-admin.php:6817<br>admin/class-codematrix-b2b-admin.php:8717<br>admin/class-codematrix-b2b-admin.php:8720<br>includes/class-codematrix-b2b.php:838 |
| `b2bking_orderform_page_content()` (deprecated wrapper) | public | 8719 | 1 | admin/class-codematrix-b2b-admin.php:8719 |
| `tieredpricing_page_content()` | public | 6838 | 5 | admin/class-codematrix-b2b-admin.php:5707<br>admin/class-codematrix-b2b-admin.php:6838<br>admin/class-codematrix-b2b-admin.php:8726<br>admin/class-codematrix-b2b-admin.php:8729<br>includes/class-codematrix-b2b.php:840 |
| `b2bking_tieredpricing_page_content()` (deprecated wrapper) | public | 8728 | 1 | admin/class-codematrix-b2b-admin.php:8728 |
| `businessregistration_page_content()` | public | 6858 | 5 | admin/class-codematrix-b2b-admin.php:5719<br>admin/class-codematrix-b2b-admin.php:6858<br>admin/class-codematrix-b2b-admin.php:8735<br>admin/class-codematrix-b2b-admin.php:8738<br>includes/class-codematrix-b2b.php:842 |
| `b2bking_businessregistration_page_content()` (deprecated wrapper) | public | 8737 | 1 | admin/class-codematrix-b2b-admin.php:8737 |
| `customers_page_content()` | public | 6878 | 5 | admin/class-codematrix-b2b-admin.php:5629<br>admin/class-codematrix-b2b-admin.php:6878<br>admin/class-codematrix-b2b-admin.php:8663<br>admin/class-codematrix-b2b-admin.php:8666<br>includes/class-codematrix-b2b.php:836 |
| `b2bking_customers_page_content()` (deprecated wrapper) | public | 8665 | 1 | admin/class-codematrix-b2b-admin.php:8665 |
| `b2bking_render_crm_panel()` | public | 7133 | 3 | admin/class-codematrix-b2b-admin.php:4369<br>admin/class-codematrix-b2b-admin.php:7133<br>includes/class-codematrix-b2b.php:1444 |
| `dashboard_page_content()` | public | 7425 | 5 | admin/class-codematrix-b2b-admin.php:5607<br>admin/class-codematrix-b2b-admin.php:7425<br>admin/class-codematrix-b2b-admin.php:8654<br>admin/class-codematrix-b2b-admin.php:8657<br>includes/class-codematrix-b2b.php:834 |
| `b2bking_dashboard_page_content()` (deprecated wrapper) | public | 8656 | 1 | admin/class-codematrix-b2b-admin.php:8656 |
| `b2bking_get_dashboard_data()` | public | 7698 | 3 | admin/class-codematrix-b2b-admin.php:7438<br>admin/class-codematrix-b2b-admin.php:7698<br>includes/class-codematrix-b2b.php:801 |
| `append_custom_fields_to_billing_address()` | public | 7703 | 4 | admin/class-codematrix-b2b-admin.php:126<br>admin/class-codematrix-b2b-admin.php:7703<br>admin/class-codematrix-b2b-admin.php:8807<br>admin/class-codematrix-b2b-admin.php:8810 |
| `b2bking_admin_order_meta_billing()` (deprecated wrapper) | public | 8809 | 1 | admin/class-codematrix-b2b-admin.php:8809 |
| `plugin_dependencies()` | public | 8176 | 4 | admin/class-codematrix-b2b-admin.php:20<br>admin/class-codematrix-b2b-admin.php:8176<br>admin/class-codematrix-b2b-admin.php:8555<br>admin/class-codematrix-b2b-admin.php:8558 |
| `b2bking_plugin_dependencies()` (deprecated wrapper) | public | 8557 | 1 | admin/class-codematrix-b2b-admin.php:8557 |
| `b2bking_onboarding_notification()` | public | 8189 | 1 | admin/class-codematrix-b2b-admin.php:8189 |
| `quotefields_howto()` | public | 8203 | 4 | admin/class-codematrix-b2b-admin.php:9<br>admin/class-codematrix-b2b-admin.php:8203<br>admin/class-codematrix-b2b-admin.php:8564<br>admin/class-codematrix-b2b-admin.php:8567 |
| `b2bking_quotefields_howto()` (deprecated wrapper) | public | 8566 | 1 | admin/class-codematrix-b2b-admin.php:8566 |
| `groups_howto()` | public | 8220 | 4 | admin/class-codematrix-b2b-admin.php:8<br>admin/class-codematrix-b2b-admin.php:8220<br>admin/class-codematrix-b2b-admin.php:8573<br>admin/class-codematrix-b2b-admin.php:8576 |
| `b2bking_groups_howto()` (deprecated wrapper) | public | 8575 | 1 | admin/class-codematrix-b2b-admin.php:8575 |
| `conversations_howto()` | public | 8236 | 4 | admin/class-codematrix-b2b-admin.php:10<br>admin/class-codematrix-b2b-admin.php:8236<br>admin/class-codematrix-b2b-admin.php:8582<br>admin/class-codematrix-b2b-admin.php:8585 |
| `b2bking_conversations_howto()` (deprecated wrapper) | public | 8584 | 1 | admin/class-codematrix-b2b-admin.php:8584 |
| `offers_howto()` | public | 8252 | 4 | admin/class-codematrix-b2b-admin.php:11<br>admin/class-codematrix-b2b-admin.php:8252<br>admin/class-codematrix-b2b-admin.php:8591<br>admin/class-codematrix-b2b-admin.php:8594 |
| `b2bking_offers_howto()` (deprecated wrapper) | public | 8593 | 1 | admin/class-codematrix-b2b-admin.php:8593 |
| `rules_howto()` | public | 8268 | 4 | admin/class-codematrix-b2b-admin.php:12<br>admin/class-codematrix-b2b-admin.php:8268<br>admin/class-codematrix-b2b-admin.php:8600<br>admin/class-codematrix-b2b-admin.php:8603 |
| `b2bking_rules_howto()` (deprecated wrapper) | public | 8602 | 1 | admin/class-codematrix-b2b-admin.php:8602 |
| `roles_howto()` | public | 8284 | 4 | admin/class-codematrix-b2b-admin.php:13<br>admin/class-codematrix-b2b-admin.php:8284<br>admin/class-codematrix-b2b-admin.php:8609<br>admin/class-codematrix-b2b-admin.php:8612 |
| `b2bking_roles_howto()` (deprecated wrapper) | public | 8611 | 1 | admin/class-codematrix-b2b-admin.php:8611 |
| `fields_howto()` | public | 8300 | 4 | admin/class-codematrix-b2b-admin.php:14<br>admin/class-codematrix-b2b-admin.php:8300<br>admin/class-codematrix-b2b-admin.php:8618<br>admin/class-codematrix-b2b-admin.php:8621 |
| `b2bking_fields_howto()` (deprecated wrapper) | public | 8620 | 1 | admin/class-codematrix-b2b-admin.php:8620 |
| `customers_howto()` | public | 8316 | 4 | admin/class-codematrix-b2b-admin.php:15<br>admin/class-codematrix-b2b-admin.php:8316<br>admin/class-codematrix-b2b-admin.php:8627<br>admin/class-codematrix-b2b-admin.php:8630 |
| `b2bking_customers_howto()` (deprecated wrapper) | public | 8629 | 1 | admin/class-codematrix-b2b-admin.php:8629 |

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

# PHP method cross-reference: legacy identifiers

**Дата:** 3 декабря 2026 года.  
**Ветка:** `main`.  
**Scope:** 12 собственных class files; 174 public legacy method names остаются доступными: 109 исходных legacy declarations и 65 deprecated compatibility wrappers. Шестьдесят пять новых CodeMatrix method names отражены отдельно. Глобальные функции `b2bking()` и `b2bking_limit_groups_number_text()` исключены.  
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
| `register_post_type_custom_role()` | public | 168 | 5 | admin/class-codematrix-b2b-admin.php:84<br>admin/class-codematrix-b2b-admin.php:168<br>admin/class-codematrix-b2b-admin.php:8384<br>admin/class-codematrix-b2b-admin.php:8387<br>includes/class-codematrix-b2b-activator.php:20 |
| `b2bking_register_post_type_custom_role()` (deprecated wrapper) | public | 8386 | 1 | admin/class-codematrix-b2b-admin.php:8386 |
| `custom_role_metaboxes()` | public | 221 | 4 | admin/class-codematrix-b2b-admin.php:86<br>admin/class-codematrix-b2b-admin.php:221<br>admin/class-codematrix-b2b-admin.php:8339<br>admin/class-codematrix-b2b-admin.php:8342 |
| `b2bking_custom_role_metaboxes()` (deprecated wrapper) | public | 8341 | 1 | admin/class-codematrix-b2b-admin.php:8341 |
| `custom_role_settings_metabox_content()` | public | 236 | 4 | admin/class-codematrix-b2b-admin.php:227<br>admin/class-codematrix-b2b-admin.php:236<br>admin/class-codematrix-b2b-admin.php:8348<br>admin/class-codematrix-b2b-admin.php:8351 |
| `b2bking_custom_role_settings_metabox_content()` (deprecated wrapper) | public | 8350 | 1 | admin/class-codematrix-b2b-admin.php:8350 |
| `save_custom_role_metaboxes()` | public | 337 | 4 | admin/class-codematrix-b2b-admin.php:88<br>admin/class-codematrix-b2b-admin.php:337<br>admin/class-codematrix-b2b-admin.php:8357<br>admin/class-codematrix-b2b-admin.php:8360 |
| `b2bking_save_custom_role_metaboxes()` (deprecated wrapper) | public | 8359 | 1 | admin/class-codematrix-b2b-admin.php:8359 |
| `add_columns_custom_role_menu()` | public | 381 | 4 | admin/class-codematrix-b2b-admin.php:90<br>admin/class-codematrix-b2b-admin.php:381<br>admin/class-codematrix-b2b-admin.php:8393<br>admin/class-codematrix-b2b-admin.php:8396 |
| `b2bking_add_columns_custom_role_menu()` (deprecated wrapper) | public | 8395 | 1 | admin/class-codematrix-b2b-admin.php:8395 |
| `columns_custom_role_data()` | public | 401 | 4 | admin/class-codematrix-b2b-admin.php:92<br>admin/class-codematrix-b2b-admin.php:401<br>admin/class-codematrix-b2b-admin.php:8402<br>admin/class-codematrix-b2b-admin.php:8405 |
| `b2bking_columns_custom_role_data()` (deprecated wrapper) | public | 8404 | 1 | admin/class-codematrix-b2b-admin.php:8404 |
| `b2bking_register_post_type_custom_field()` | public | 451 | 1 | admin/class-codematrix-b2b-admin.php:451 |
| `b2bking_custom_field_metaboxes()` | public | 504 | 1 | admin/class-codematrix-b2b-admin.php:504 |
| `b2bking_custom_field_settings_metabox_content()` | public | 526 | 2 | admin/class-codematrix-b2b-admin.php:510<br>admin/class-codematrix-b2b-admin.php:526 |
| `b2bking_custom_field_billing_connection_metabox_content()` | public | 706 | 2 | admin/class-codematrix-b2b-admin.php:518<br>admin/class-codematrix-b2b-admin.php:706 |
| `b2bking_save_custom_field_metaboxes()` | public | 876 | 1 | admin/class-codematrix-b2b-admin.php:876 |
| `b2bking_add_columns_custom_field_menu()` | public | 991 | 1 | admin/class-codematrix-b2b-admin.php:991 |
| `b2bking_columns_custom_field_data()` | public | 1012 | 1 | admin/class-codematrix-b2b-admin.php:1012 |
| `register_post_type_customer_groups()` | public | 1074 | 5 | admin/class-codematrix-b2b-admin.php:60<br>admin/class-codematrix-b2b-admin.php:1074<br>admin/class-codematrix-b2b-admin.php:8753<br>admin/class-codematrix-b2b-admin.php:8756<br>includes/class-codematrix-b2b-activator.php:18 |
| `b2bking_register_post_type_customer_groups()` (deprecated wrapper) | public | 8755 | 1 | admin/class-codematrix-b2b-admin.php:8755 |
| `groups_metaboxes()` | public | 1127 | 4 | admin/class-codematrix-b2b-admin.php:62<br>admin/class-codematrix-b2b-admin.php:1127<br>admin/class-codematrix-b2b-admin.php:1160<br>admin/class-codematrix-b2b-admin.php:1162 |
| `b2bking_groups_metaboxes()` (deprecated wrapper) | public | 1161 | 1 | admin/class-codematrix-b2b-admin.php:1161 |
| `group_payment_shipping_metabox_content()` | public | 1166 | 4 | admin/class-codematrix-b2b-admin.php:1133<br>admin/class-codematrix-b2b-admin.php:1166<br>admin/class-codematrix-b2b-admin.php:1305<br>admin/class-codematrix-b2b-admin.php:1307 |
| `b2bking_group_payment_shipping_metabox_content()` (deprecated wrapper) | public | 1306 | 1 | admin/class-codematrix-b2b-admin.php:1306 |
| `group_users_metabox_content()` | public | 1311 | 4 | admin/class-codematrix-b2b-admin.php:1143<br>admin/class-codematrix-b2b-admin.php:1311<br>admin/class-codematrix-b2b-admin.php:1348<br>admin/class-codematrix-b2b-admin.php:1350 |
| `b2bking_group_users_metabox_content()` (deprecated wrapper) | public | 1349 | 1 | admin/class-codematrix-b2b-admin.php:1349 |
| `group_rules_metabox_content()` | public | 1354 | 4 | admin/class-codematrix-b2b-admin.php:1151<br>admin/class-codematrix-b2b-admin.php:1354<br>admin/class-codematrix-b2b-admin.php:1536<br>admin/class-codematrix-b2b-admin.php:1538 |
| `b2bking_group_rules_metabox_content()` (deprecated wrapper) | public | 1537 | 1 | admin/class-codematrix-b2b-admin.php:1537 |
| `save_groups_metaboxes()` | public | 1542 | 4 | admin/class-codematrix-b2b-admin.php:64<br>admin/class-codematrix-b2b-admin.php:1542<br>admin/class-codematrix-b2b-admin.php:1673<br>admin/class-codematrix-b2b-admin.php:1675 |
| `b2bking_save_groups_metaboxes()` (deprecated wrapper) | public | 1674 | 1 | admin/class-codematrix-b2b-admin.php:1674 |
| `register_post_type_dynamic_rules()` | public | 1679 | 5 | admin/class-codematrix-b2b-admin.php:72<br>admin/class-codematrix-b2b-admin.php:1679<br>admin/class-codematrix-b2b-admin.php:8762<br>admin/class-codematrix-b2b-admin.php:8765<br>includes/class-codematrix-b2b-activator.php:19 |
| `b2bking_register_post_type_dynamic_rules()` (deprecated wrapper) | public | 8764 | 1 | admin/class-codematrix-b2b-admin.php:8764 |
| `rules_metaboxes()` | public | 1732 | 4 | admin/class-codematrix-b2b-admin.php:74<br>admin/class-codematrix-b2b-admin.php:1732<br>admin/class-codematrix-b2b-admin.php:8366<br>admin/class-codematrix-b2b-admin.php:8369 |
| `b2bking_rules_metaboxes()` (deprecated wrapper) | public | 8368 | 1 | admin/class-codematrix-b2b-admin.php:8368 |
| `rule_details_metabox_content()` | public | 1756 | 4 | admin/class-codematrix-b2b-admin.php:1738<br>admin/class-codematrix-b2b-admin.php:1749<br>admin/class-codematrix-b2b-admin.php:1752<br>admin/class-codematrix-b2b-admin.php:1756 |
| `b2bking_rule_details_metabox_content()` (deprecated wrapper) | public | 1751 | 1 | admin/class-codematrix-b2b-admin.php:1751 |
| `b2bking_calculate_rule_numbers_database()` | public | 2361 | 6 | admin/class-codematrix-b2b-admin.php:54<br>admin/class-codematrix-b2b-admin.php:2361<br>admin/class-codematrix-b2b-admin.php:3122<br>includes/class-codematrix-b2b-global-helper.php:2581<br>includes/class-codematrix-b2b.php:304<br>includes/class-codematrix-b2b.php:1993 |
| `save_rules_metaboxes()` | public | 2944 | 4 | admin/class-codematrix-b2b-admin.php:76<br>admin/class-codematrix-b2b-admin.php:2944<br>admin/class-codematrix-b2b-admin.php:8375<br>admin/class-codematrix-b2b-admin.php:8378 |
| `b2bking_save_rules_metaboxes()` (deprecated wrapper) | public | 8377 | 1 | admin/class-codematrix-b2b-admin.php:8377 |
| `b2bking_register_post_type_offer()` | public | 3127 | 1 | admin/class-codematrix-b2b-admin.php:3127 |
| `b2bking_offers_metaboxes()` | public | 3179 | 1 | admin/class-codematrix-b2b-admin.php:3179 |
| `offer_details_metabox_content()` | public | 3210 | 4 | admin/class-codematrix-b2b-admin.php:3193<br>admin/class-codematrix-b2b-admin.php:3210<br>admin/class-codematrix-b2b-admin.php:3315<br>admin/class-codematrix-b2b-admin.php:3318 |
| `b2bking_offer_details_metabox_content()` (deprecated wrapper) | public | 3317 | 1 | admin/class-codematrix-b2b-admin.php:3317 |
| `offer_customtext_metabox_content()` | public | 3321 | 4 | admin/class-codematrix-b2b-admin.php:3201<br>admin/class-codematrix-b2b-admin.php:3321<br>admin/class-codematrix-b2b-admin.php:3344<br>admin/class-codematrix-b2b-admin.php:3347 |
| `b2bking_offer_customtext_metabox_content()` (deprecated wrapper) | public | 3346 | 1 | admin/class-codematrix-b2b-admin.php:3346 |
| `b2bking_save_offers_metaboxes()` | public | 3351 | 1 | admin/class-codematrix-b2b-admin.php:3351 |
| `offer_access_metabox_content()` | public | 3408 | 4 | admin/class-codematrix-b2b-admin.php:3185<br>admin/class-codematrix-b2b-admin.php:3408<br>admin/class-codematrix-b2b-admin.php:3482<br>admin/class-codematrix-b2b-admin.php:3485 |
| `b2bking_offer_access_metabox_content()` (deprecated wrapper) | public | 3484 | 1 | admin/class-codematrix-b2b-admin.php:3484 |
| `b2bking_register_post_type_conversation()` | public | 3489 | 1 | admin/class-codematrix-b2b-admin.php:3489 |
| `b2bking_conversations_metaboxes()` | public | 3541 | 1 | admin/class-codematrix-b2b-admin.php:3541 |
| `b2bking_conversation_details_metabox_content()` | public | 3564 | 2 | admin/class-codematrix-b2b-admin.php:3547<br>admin/class-codematrix-b2b-admin.php:3564 |
| `b2bking_conversation_messaging_metabox_content()` | public | 3609 | 2 | admin/class-codematrix-b2b-admin.php:3555<br>admin/class-codematrix-b2b-admin.php:3609 |
| `b2bking_save_conversations_metaboxes()` | public | 3670 | 1 | admin/class-codematrix-b2b-admin.php:3670 |
| `b2bking_add_columns_offer_menu()` | public | 3727 | 1 | admin/class-codematrix-b2b-admin.php:3727 |
| `b2bking_columns_offer_data()` | public | 3745 | 1 | admin/class-codematrix-b2b-admin.php:3745 |
| `b2bking_hide_offer_post()` | public | 3773 | 1 | admin/class-codematrix-b2b-admin.php:3773 |
| `add_columns_group_menu()` | public | 3780 | 4 | admin/class-codematrix-b2b-admin.php:66<br>admin/class-codematrix-b2b-admin.php:3780<br>admin/class-codematrix-b2b-admin.php:8771<br>admin/class-codematrix-b2b-admin.php:8774 |
| `b2bking_add_columns_group_menu()` (deprecated wrapper) | public | 8773 | 1 | admin/class-codematrix-b2b-admin.php:8773 |
| `columns_group_data()` | public | 3797 | 4 | admin/class-codematrix-b2b-admin.php:68<br>admin/class-codematrix-b2b-admin.php:3797<br>admin/class-codematrix-b2b-admin.php:8780<br>admin/class-codematrix-b2b-admin.php:8783 |
| `b2bking_columns_group_data()` (deprecated wrapper) | public | 8782 | 1 | admin/class-codematrix-b2b-admin.php:8782 |
| `add_columns_rule_menu()` | public | 3815 | 4 | admin/class-codematrix-b2b-admin.php:78<br>admin/class-codematrix-b2b-admin.php:3815<br>admin/class-codematrix-b2b-admin.php:8789<br>admin/class-codematrix-b2b-admin.php:8792 |
| `b2bking_add_columns_rule_menu()` (deprecated wrapper) | public | 8791 | 1 | admin/class-codematrix-b2b-admin.php:8791 |
| `columns_rule_data()` | public | 3838 | 4 | admin/class-codematrix-b2b-admin.php:80<br>admin/class-codematrix-b2b-admin.php:3838<br>admin/class-codematrix-b2b-admin.php:8798<br>admin/class-codematrix-b2b-admin.php:8801 |
| `b2bking_columns_rule_data()` (deprecated wrapper) | public | 8800 | 1 | admin/class-codematrix-b2b-admin.php:8800 |
| `b2bking_add_columns_conversation_menu()` | public | 4046 | 1 | admin/class-codematrix-b2b-admin.php:4046 |
| `show_user_meta_profile()` | public | 4068 | 6 | admin/class-codematrix-b2b-admin.php:97<br>admin/class-codematrix-b2b-admin.php:98<br>admin/class-codematrix-b2b-admin.php:99<br>admin/class-codematrix-b2b-admin.php:4068<br>admin/class-codematrix-b2b-admin.php:8411<br>admin/class-codematrix-b2b-admin.php:8414 |
| `b2bking_show_user_meta_profile()` (deprecated wrapper) | public | 8413 | 1 | admin/class-codematrix-b2b-admin.php:8413 |
| `save_user_meta_customer_group()` | public | 4603 | 6 | admin/class-codematrix-b2b-admin.php:101<br>admin/class-codematrix-b2b-admin.php:102<br>admin/class-codematrix-b2b-admin.php:103<br>admin/class-codematrix-b2b-admin.php:4603<br>admin/class-codematrix-b2b-admin.php:8420<br>admin/class-codematrix-b2b-admin.php:8423 |
| `b2bking_save_user_meta_customer_group()` (deprecated wrapper) | public | 8422 | 1 | admin/class-codematrix-b2b-admin.php:8422 |
| `add_columns_user_table()` | public | 4704 | 4 | admin/class-codematrix-b2b-admin.php:105<br>admin/class-codematrix-b2b-admin.php:4704<br>admin/class-codematrix-b2b-admin.php:8429<br>admin/class-codematrix-b2b-admin.php:8432 |
| `b2bking_add_columns_user_table()` (deprecated wrapper) | public | 8431 | 1 | admin/class-codematrix-b2b-admin.php:8431 |
| `retrieve_group_column_contents_users_table()` | public | 4709 | 4 | admin/class-codematrix-b2b-admin.php:107<br>admin/class-codematrix-b2b-admin.php:4709<br>admin/class-codematrix-b2b-admin.php:8438<br>admin/class-codematrix-b2b-admin.php:8441 |
| `b2bking_retrieve_group_column_contents_users_table()` (deprecated wrapper) | public | 8440 | 1 | admin/class-codematrix-b2b-admin.php:8440 |
| `enable_visibility_settings_add_category()` | public | 4759 | 4 | admin/class-codematrix-b2b-admin.php:111<br>admin/class-codematrix-b2b-admin.php:4759<br>admin/class-codematrix-b2b-admin.php:8447<br>admin/class-codematrix-b2b-admin.php:8450 |
| `b2bking_enable_visibility_settings_add_category()` (deprecated wrapper) | public | 8449 | 1 | admin/class-codematrix-b2b-admin.php:8449 |
| `enable_visibility_settings_edit_category()` | public | 4833 | 4 | admin/class-codematrix-b2b-admin.php:113<br>admin/class-codematrix-b2b-admin.php:4833<br>admin/class-codematrix-b2b-admin.php:8456<br>admin/class-codematrix-b2b-admin.php:8459 |
| `b2bking_enable_visibility_settings_edit_category()` (deprecated wrapper) | public | 8458 | 1 | admin/class-codematrix-b2b-admin.php:8458 |
| `save_category_visibility_meta_settings()` | public | 4931 | 5 | admin/class-codematrix-b2b-admin.php:115<br>admin/class-codematrix-b2b-admin.php:116<br>admin/class-codematrix-b2b-admin.php:4931<br>admin/class-codematrix-b2b-admin.php:8465<br>admin/class-codematrix-b2b-admin.php:8468 |
| `b2bking_save_category_visibility_meta_settings()` (deprecated wrapper) | public | 8467 | 1 | admin/class-codematrix-b2b-admin.php:8467 |
| `product_visibility_metabox()` | public | 4986 | 4 | admin/class-codematrix-b2b-admin.php:120<br>admin/class-codematrix-b2b-admin.php:4986<br>admin/class-codematrix-b2b-admin.php:8474<br>admin/class-codematrix-b2b-admin.php:8477 |
| `b2bking_product_visibility_metabox()` (deprecated wrapper) | public | 8476 | 2 | admin/class-codematrix-b2b-admin.php:4990<br>admin/class-codematrix-b2b-admin.php:8476 |
| `product_dynamic_rules_metabox_content()` | public | 5010 | 4 | admin/class-codematrix-b2b-admin.php:5001<br>admin/class-codematrix-b2b-admin.php:5010<br>admin/class-codematrix-b2b-admin.php:8483<br>admin/class-codematrix-b2b-admin.php:8486 |
| `b2bking_product_dynamic_rules_metabox_content()` (deprecated wrapper) | public | 8485 | 1 | admin/class-codematrix-b2b-admin.php:8485 |
| `product_visibility_metabox_content()` | public | 5209 | 4 | admin/class-codematrix-b2b-admin.php:4992<br>admin/class-codematrix-b2b-admin.php:5209<br>admin/class-codematrix-b2b-admin.php:8492<br>admin/class-codematrix-b2b-admin.php:8495 |
| `b2bking_product_visibility_metabox_content()` (deprecated wrapper) | public | 8494 | 1 | admin/class-codematrix-b2b-admin.php:8494 |
| `product_visibility_meta_update()` | public | 5224 | 4 | admin/class-codematrix-b2b-admin.php:122<br>admin/class-codematrix-b2b-admin.php:5224<br>admin/class-codematrix-b2b-admin.php:8501<br>admin/class-codematrix-b2b-admin.php:8504 |
| `b2bking_product_visibility_meta_update()` (deprecated wrapper) | public | 8503 | 1 | admin/class-codematrix-b2b-admin.php:8503 |
| `individual_product_pricing_data_save()` | public | 5290 | 4 | admin/class-codematrix-b2b-admin.php:137<br>admin/class-codematrix-b2b-admin.php:5290<br>admin/class-codematrix-b2b-admin.php:8510<br>admin/class-codematrix-b2b-admin.php:8513 |
| `b2bking_individual_product_pricing_data_save()` (deprecated wrapper) | public | 8512 | 1 | admin/class-codematrix-b2b-admin.php:8512 |
| `additional_panel_in_product_page()` | public | 5353 | 4 | admin/class-codematrix-b2b-admin.php:129<br>admin/class-codematrix-b2b-admin.php:5353<br>admin/class-codematrix-b2b-admin.php:8519<br>admin/class-codematrix-b2b-admin.php:8522 |
| `b2bking_additional_panel_in_product_page()` (deprecated wrapper) | public | 8521 | 1 | admin/class-codematrix-b2b-admin.php:8521 |
| `additional_panel_in_product_page_content()` | public | 5362 | 4 | admin/class-codematrix-b2b-admin.php:130<br>admin/class-codematrix-b2b-admin.php:5362<br>admin/class-codematrix-b2b-admin.php:8528<br>admin/class-codematrix-b2b-admin.php:8531 |
| `b2bking_additional_panel_in_product_page_content()` (deprecated wrapper) | public | 8530 | 1 | admin/class-codematrix-b2b-admin.php:8530 |
| `additional_panel_product_save()` | public | 5382 | 4 | admin/class-codematrix-b2b-admin.php:132<br>admin/class-codematrix-b2b-admin.php:5382<br>admin/class-codematrix-b2b-admin.php:8537<br>admin/class-codematrix-b2b-admin.php:8540 |
| `b2bking_additional_panel_product_save()` (deprecated wrapper) | public | 8539 | 1 | admin/class-codematrix-b2b-admin.php:8539 |
| `settings_page()` | public | 5588 | 4 | admin/class-codematrix-b2b-admin.php:160<br>admin/class-codematrix-b2b-admin.php:5588<br>admin/class-codematrix-b2b-admin.php:8636<br>admin/class-codematrix-b2b-admin.php:8639 |
| `b2bking_settings_page()` (deprecated wrapper) | public | 8638 | 1 | admin/class-codematrix-b2b-admin.php:8638 |
| `add_plugin_action_links()` | public | 5767 | 4 | admin/class-codematrix-b2b-admin.php:5741<br>admin/class-codematrix-b2b-admin.php:5767<br>admin/class-codematrix-b2b-admin.php:8834<br>admin/class-codematrix-b2b-admin.php:8837 |
| `b2bking_action_links()` (deprecated wrapper) | public | 8836 | 1 | admin/class-codematrix-b2b-admin.php:8836 |
| `register_settings()` | public | 5786 | 4 | admin/class-codematrix-b2b-admin.php:158<br>admin/class-codematrix-b2b-admin.php:5786<br>admin/class-codematrix-b2b-admin.php:8825<br>admin/class-codematrix-b2b-admin.php:8828 |
| `b2bking_settings_init()` (deprecated wrapper) | public | 8827 | 1 | admin/class-codematrix-b2b-admin.php:8827 |
| `settings_page_content()` | public | 5797 | 4 | admin/class-codematrix-b2b-admin.php:5594<br>admin/class-codematrix-b2b-admin.php:5797<br>admin/class-codematrix-b2b-admin.php:8645<br>admin/class-codematrix-b2b-admin.php:8648 |
| `b2bking_settings_page_content()` (deprecated wrapper) | public | 8647 | 1 | admin/class-codematrix-b2b-admin.php:8647 |
| `maybe_redirect_to_welcome_page()` | public | 5811 | 4 | admin/class-codematrix-b2b-admin.php:17<br>admin/class-codematrix-b2b-admin.php:5811<br>admin/class-codematrix-b2b-admin.php:8546<br>admin/class-codematrix-b2b-admin.php:8549 |
| `b2bking_maybe_redirect_to_welcome_page()` (deprecated wrapper) | public | 8548 | 1 | admin/class-codematrix-b2b-admin.php:8548 |
| `welcome_page_content()` | public | 5850 | 4 | admin/class-codematrix-b2b-admin.php:5685<br>admin/class-codematrix-b2b-admin.php:5850<br>admin/class-codematrix-b2b-admin.php:8708<br>admin/class-codematrix-b2b-admin.php:8711 |
| `b2bking_welcome_page_content()` (deprecated wrapper) | public | 8710 | 1 | admin/class-codematrix-b2b-admin.php:8710 |
| `b2bking_offers_page_content()` | public | 5854 | 1 | admin/class-codematrix-b2b-admin.php:5854 |
| `b2bking_fields_page_content()` | public | 5867 | 1 | admin/class-codematrix-b2b-admin.php:5867 |
| `b2bking_conversations_page_content()` | public | 5880 | 1 | admin/class-codematrix-b2b-admin.php:5880 |
| `b2bking_tools_page_content()` | public | 5893 | 2 | admin/class-codematrix-b2b-admin.php:5893<br>includes/class-codematrix-b2b.php:844 |
| `b2bking_display_modules_cards()` | public | 5906 | 2 | admin/class-codematrix-b2b-admin.php:5906<br>admin/class-codematrix-b2b-admin.php:6024 |
| `profeatures_page_content()` | public | 6006 | 5 | admin/class-codematrix-b2b-admin.php:5730<br>admin/class-codematrix-b2b-admin.php:6006<br>admin/class-codematrix-b2b-admin.php:8744<br>admin/class-codematrix-b2b-admin.php:8747<br>includes/class-codematrix-b2b.php:848 |
| `b2bking_profeatures_page_content()` (deprecated wrapper) | public | 8746 | 1 | admin/class-codematrix-b2b-admin.php:8746 |
| `reports_page_content()` | public | 6034 | 5 | admin/class-codematrix-b2b-admin.php:5651<br>admin/class-codematrix-b2b-admin.php:6034<br>admin/class-codematrix-b2b-admin.php:8681<br>admin/class-codematrix-b2b-admin.php:8684<br>includes/class-codematrix-b2b.php:846 |
| `b2bking_reports_page_content()` (deprecated wrapper) | public | 8683 | 1 | admin/class-codematrix-b2b-admin.php:8683 |
| `groups_page_content()` | public | 6378 | 5 | admin/class-codematrix-b2b-admin.php:5640<br>admin/class-codematrix-b2b-admin.php:6378<br>admin/class-codematrix-b2b-admin.php:8672<br>admin/class-codematrix-b2b-admin.php:8675<br>includes/class-codematrix-b2b.php:828 |
| `b2bking_groups_page_content()` (deprecated wrapper) | public | 8674 | 1 | admin/class-codematrix-b2b-admin.php:8674 |
| `b2c_users_page_content()` | public | 6441 | 5 | admin/class-codematrix-b2b-admin.php:5663<br>admin/class-codematrix-b2b-admin.php:6441<br>admin/class-codematrix-b2b-admin.php:8690<br>admin/class-codematrix-b2b-admin.php:8693<br>includes/class-codematrix-b2b.php:830 |
| `b2bking_b2c_users_page_content()` (deprecated wrapper) | public | 8692 | 1 | admin/class-codematrix-b2b-admin.php:8692 |
| `logged_out_users_page_content()` | public | 6595 | 5 | admin/class-codematrix-b2b-admin.php:5674<br>admin/class-codematrix-b2b-admin.php:6595<br>admin/class-codematrix-b2b-admin.php:8699<br>admin/class-codematrix-b2b-admin.php:8702<br>includes/class-codematrix-b2b.php:832 |
| `b2bking_logged_out_users_page_content()` (deprecated wrapper) | public | 8701 | 1 | admin/class-codematrix-b2b-admin.php:8701 |
| `show_plugin_post_type_header_bar()` | public | 6784 | 4 | admin/class-codematrix-b2b-admin.php:143<br>admin/class-codematrix-b2b-admin.php:6784<br>admin/class-codematrix-b2b-admin.php:8816<br>admin/class-codematrix-b2b-admin.php:8819 |
| `b2bking_show_header_bar_b2bking_posts()` (deprecated wrapper) | public | 8818 | 1 | admin/class-codematrix-b2b-admin.php:8818 |
| `orderform_page_content()` | public | 6817 | 5 | admin/class-codematrix-b2b-admin.php:5696<br>admin/class-codematrix-b2b-admin.php:6817<br>admin/class-codematrix-b2b-admin.php:8717<br>admin/class-codematrix-b2b-admin.php:8720<br>includes/class-codematrix-b2b.php:838 |
| `b2bking_orderform_page_content()` (deprecated wrapper) | public | 8719 | 1 | admin/class-codematrix-b2b-admin.php:8719 |
| `tieredpricing_page_content()` | public | 6838 | 5 | admin/class-codematrix-b2b-admin.php:5707<br>admin/class-codematrix-b2b-admin.php:6838<br>admin/class-codematrix-b2b-admin.php:8726<br>admin/class-codematrix-b2b-admin.php:8729<br>includes/class-codematrix-b2b.php:840 |
| `b2bking_tieredpricing_page_content()` (deprecated wrapper) | public | 8728 | 1 | admin/class-codematrix-b2b-admin.php:8728 |
| `businessregistration_page_content()` | public | 6858 | 5 | admin/class-codematrix-b2b-admin.php:5719<br>admin/class-codematrix-b2b-admin.php:6858<br>admin/class-codematrix-b2b-admin.php:8735<br>admin/class-codematrix-b2b-admin.php:8738<br>includes/class-codematrix-b2b.php:842 |
| `b2bking_businessregistration_page_content()` (deprecated wrapper) | public | 8737 | 1 | admin/class-codematrix-b2b-admin.php:8737 |
| `customers_page_content()` | public | 6878 | 5 | admin/class-codematrix-b2b-admin.php:5629<br>admin/class-codematrix-b2b-admin.php:6878<br>admin/class-codematrix-b2b-admin.php:8663<br>admin/class-codematrix-b2b-admin.php:8666<br>includes/class-codematrix-b2b.php:836 |
| `b2bking_customers_page_content()` (deprecated wrapper) | public | 8665 | 1 | admin/class-codematrix-b2b-admin.php:8665 |
| `b2bking_render_crm_panel()` | public | 7133 | 3 | admin/class-codematrix-b2b-admin.php:4369<br>admin/class-codematrix-b2b-admin.php:7133<br>includes/class-codematrix-b2b.php:1444 |
| `dashboard_page_content()` | public | 7425 | 5 | admin/class-codematrix-b2b-admin.php:5607<br>admin/class-codematrix-b2b-admin.php:7425<br>admin/class-codematrix-b2b-admin.php:8654<br>admin/class-codematrix-b2b-admin.php:8657<br>includes/class-codematrix-b2b.php:834 |
| `b2bking_dashboard_page_content()` (deprecated wrapper) | public | 8656 | 1 | admin/class-codematrix-b2b-admin.php:8656 |
| `b2bking_get_dashboard_data()` | public | 7698 | 3 | admin/class-codematrix-b2b-admin.php:7438<br>admin/class-codematrix-b2b-admin.php:7698<br>includes/class-codematrix-b2b.php:801 |
| `append_custom_fields_to_billing_address()` | public | 7703 | 4 | admin/class-codematrix-b2b-admin.php:126<br>admin/class-codematrix-b2b-admin.php:7703<br>admin/class-codematrix-b2b-admin.php:8807<br>admin/class-codematrix-b2b-admin.php:8810 |
| `b2bking_admin_order_meta_billing()` (deprecated wrapper) | public | 8809 | 1 | admin/class-codematrix-b2b-admin.php:8809 |
| `plugin_dependencies()` | public | 8176 | 4 | admin/class-codematrix-b2b-admin.php:20<br>admin/class-codematrix-b2b-admin.php:8176<br>admin/class-codematrix-b2b-admin.php:8555<br>admin/class-codematrix-b2b-admin.php:8558 |
| `b2bking_plugin_dependencies()` (deprecated wrapper) | public | 8557 | 1 | admin/class-codematrix-b2b-admin.php:8557 |
| `b2bking_onboarding_notification()` | public | 8189 | 1 | admin/class-codematrix-b2b-admin.php:8189 |
| `quotefields_howto()` | public | 8203 | 4 | admin/class-codematrix-b2b-admin.php:9<br>admin/class-codematrix-b2b-admin.php:8203<br>admin/class-codematrix-b2b-admin.php:8564<br>admin/class-codematrix-b2b-admin.php:8567 |
| `b2bking_quotefields_howto()` (deprecated wrapper) | public | 8566 | 1 | admin/class-codematrix-b2b-admin.php:8566 |
| `groups_howto()` | public | 8220 | 4 | admin/class-codematrix-b2b-admin.php:8<br>admin/class-codematrix-b2b-admin.php:8220<br>admin/class-codematrix-b2b-admin.php:8573<br>admin/class-codematrix-b2b-admin.php:8576 |
| `b2bking_groups_howto()` (deprecated wrapper) | public | 8575 | 1 | admin/class-codematrix-b2b-admin.php:8575 |
| `conversations_howto()` | public | 8236 | 4 | admin/class-codematrix-b2b-admin.php:10<br>admin/class-codematrix-b2b-admin.php:8236<br>admin/class-codematrix-b2b-admin.php:8582<br>admin/class-codematrix-b2b-admin.php:8585 |
| `b2bking_conversations_howto()` (deprecated wrapper) | public | 8584 | 1 | admin/class-codematrix-b2b-admin.php:8584 |
| `offers_howto()` | public | 8252 | 4 | admin/class-codematrix-b2b-admin.php:11<br>admin/class-codematrix-b2b-admin.php:8252<br>admin/class-codematrix-b2b-admin.php:8591<br>admin/class-codematrix-b2b-admin.php:8594 |
| `b2bking_offers_howto()` (deprecated wrapper) | public | 8593 | 1 | admin/class-codematrix-b2b-admin.php:8593 |
| `rules_howto()` | public | 8268 | 4 | admin/class-codematrix-b2b-admin.php:12<br>admin/class-codematrix-b2b-admin.php:8268<br>admin/class-codematrix-b2b-admin.php:8600<br>admin/class-codematrix-b2b-admin.php:8603 |
| `b2bking_rules_howto()` (deprecated wrapper) | public | 8602 | 1 | admin/class-codematrix-b2b-admin.php:8602 |
| `roles_howto()` | public | 8284 | 4 | admin/class-codematrix-b2b-admin.php:13<br>admin/class-codematrix-b2b-admin.php:8284<br>admin/class-codematrix-b2b-admin.php:8609<br>admin/class-codematrix-b2b-admin.php:8612 |
| `b2bking_roles_howto()` (deprecated wrapper) | public | 8611 | 1 | admin/class-codematrix-b2b-admin.php:8611 |
| `fields_howto()` | public | 8300 | 4 | admin/class-codematrix-b2b-admin.php:14<br>admin/class-codematrix-b2b-admin.php:8300<br>admin/class-codematrix-b2b-admin.php:8618<br>admin/class-codematrix-b2b-admin.php:8621 |
| `b2bking_fields_howto()` (deprecated wrapper) | public | 8620 | 1 | admin/class-codematrix-b2b-admin.php:8620 |
| `customers_howto()` | public | 8316 | 4 | admin/class-codematrix-b2b-admin.php:15<br>admin/class-codematrix-b2b-admin.php:8316<br>admin/class-codematrix-b2b-admin.php:8627<br>admin/class-codematrix-b2b-admin.php:8630 |
| `b2bking_customers_howto()` (deprecated wrapper) | public | 8629 | 1 | admin/class-codematrix-b2b-admin.php:8629 |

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
| `save_posts_per_page()` | public | 222 | 4 | includes/class-codematrix-b2b.php:179<br>includes/class-codematrix-b2b.php:222<br>includes/class-codematrix-b2b.php:2512<br>includes/class-codematrix-b2b.php:2515 |
| `b2bking_save_posts_per_page()` (deprecated wrapper) | public | 2514 | 1 | includes/class-codematrix-b2b.php:2514 |
| `b2bkingsavefieldlabel()` | public | 251 | 2 | includes/class-codematrix-b2b.php:177<br>includes/class-codematrix-b2b.php:251 |
| `b2bkingsavefieldplaceholder()` | public | 276 | 2 | includes/class-codematrix-b2b.php:175<br>includes/class-codematrix-b2b.php:276 |
| `clear_rules_caches()` | public | 299 | 4 | includes/class-codematrix-b2b.php:171<br>includes/class-codematrix-b2b.php:299<br>includes/class-codematrix-b2b.php:2503<br>includes/class-codematrix-b2b.php:2506 |
| `b2bking_clear_rules_caches()` (deprecated wrapper) | public | 2505 | 1 | includes/class-codematrix-b2b.php:2505 |
| `update_sort_menu_order()` | public | 321 | 4 | includes/class-codematrix-b2b.php:181<br>includes/class-codematrix-b2b.php:321<br>includes/class-codematrix-b2b.php:2521<br>includes/class-codematrix-b2b.php:2524 |
| `b2bking_update_sort_menu_order()` (deprecated wrapper) | public | 2523 | 1 | includes/class-codematrix-b2b.php:2523 |
| `get_reports_data()` | public | 386 | 4 | includes/class-codematrix-b2b.php:166<br>includes/class-codematrix-b2b.php:386<br>includes/class-codematrix-b2b.php:2494<br>includes/class-codematrix-b2b.php:2497 |
| `b2bking_reports_get_data()` (deprecated wrapper) | public | 2496 | 1 | includes/class-codematrix-b2b.php:2496 |
| `refresh_dashboard_data()` | public | 799 | 4 | includes/class-codematrix-b2b.php:163<br>includes/class-codematrix-b2b.php:799<br>includes/class-codematrix-b2b.php:2485<br>includes/class-codematrix-b2b.php:2488 |
| `b2bking_refresh_dashboard_data()` (deprecated wrapper) | public | 2487 | 1 | includes/class-codematrix-b2b.php:2487 |
| `get_page_content()` | public | 818 | 4 | includes/class-codematrix-b2b.php:157<br>includes/class-codematrix-b2b.php:818<br>includes/class-codematrix-b2b.php:2467<br>includes/class-codematrix-b2b.php:2470 |
| `b2bking_get_page_content()` (deprecated wrapper) | public | 2469 | 1 | includes/class-codematrix-b2b.php:2469 |
| `disable_ajax_loading()` | public | 878 | 4 | includes/class-codematrix-b2b.php:160<br>includes/class-codematrix-b2b.php:878<br>includes/class-codematrix-b2b.php:2476<br>includes/class-codematrix-b2b.php:2479 |
| `b2bking_disable_ajax_loading()` (deprecated wrapper) | public | 2478 | 1 | includes/class-codematrix-b2b.php:2478 |
| `b2bking_get_edit_post_type_page()` | public | 898 | 2 | includes/class-codematrix-b2b.php:865<br>includes/class-codematrix-b2b.php:898 |
| `b2bking_user_is_in_list()` | public | 1126 | 3 | includes/class-codematrix-b2b.php:70<br>includes/class-codematrix-b2b.php:77<br>includes/class-codematrix-b2b.php:1126 |
| `add_email_classes()` | public | 1172 | 4 | includes/class-codematrix-b2b.php:186<br>includes/class-codematrix-b2b.php:1172<br>includes/class-codematrix-b2b.php:2530<br>includes/class-codematrix-b2b.php:2533 |
| `b2bking_add_email_classes()` (deprecated wrapper) | public | 2532 | 1 | includes/class-codematrix-b2b.php:2532 |
| `add_email_actions()` | public | 1186 | 4 | includes/class-codematrix-b2b.php:188<br>includes/class-codematrix-b2b.php:1186<br>includes/class-codematrix-b2b.php:2539<br>includes/class-codematrix-b2b.php:2542 |
| `b2bking_add_email_actions()` (deprecated wrapper) | public | 2541 | 1 | includes/class-codematrix-b2b.php:2541 |
| `b2bking_is_login_page()` | public | 1193 | 2 | includes/class-codematrix-b2b.php:207<br>includes/class-codematrix-b2b.php:1193 |
| `handle_admin_customers_ajax()` | public | 1199 | 4 | includes/class-codematrix-b2b.php:146<br>includes/class-codematrix-b2b.php:1199<br>includes/class-codematrix-b2b.php:2413<br>includes/class-codematrix-b2b.php:2416 |
| `b2bking_admin_customers_ajax()` (deprecated wrapper) | public | 2415 | 1 | includes/class-codematrix-b2b.php:2415 |
| `handle_crm_panel_ajax()` | public | 1444 | 4 | includes/class-codematrix-b2b.php:147<br>includes/class-codematrix-b2b.php:1444<br>includes/class-codematrix-b2b.php:2422<br>includes/class-codematrix-b2b.php:2425 |
| `b2bking_crm_panel_ajax()` (deprecated wrapper) | public | 2424 | 1 | includes/class-codematrix-b2b.php:2424 |
| `download_crm_file_ajax()` | public | 1460 | 4 | includes/class-codematrix-b2b.php:149<br>includes/class-codematrix-b2b.php:1460<br>includes/class-codematrix-b2b.php:2440<br>includes/class-codematrix-b2b.php:2443 |
| `b2bking_crm_download_file_ajax()` (deprecated wrapper) | public | 2442 | 1 | includes/class-codematrix-b2b.php:2442 |
| `upload_crm_file_ajax()` | public | 1477 | 4 | includes/class-codematrix-b2b.php:150<br>includes/class-codematrix-b2b.php:1477<br>includes/class-codematrix-b2b.php:2449<br>includes/class-codematrix-b2b.php:2452 |
| `b2bking_crm_upload_file_ajax()` (deprecated wrapper) | public | 2451 | 1 | includes/class-codematrix-b2b.php:2451 |
| `remove_crm_file_ajax()` | public | 1494 | 4 | includes/class-codematrix-b2b.php:151<br>includes/class-codematrix-b2b.php:1494<br>includes/class-codematrix-b2b.php:2458<br>includes/class-codematrix-b2b.php:2461 |
| `b2bking_crm_remove_file_ajax()` (deprecated wrapper) | public | 2460 | 1 | includes/class-codematrix-b2b.php:2460 |
| `save_crm_notes_ajax()` | public | 1507 | 4 | includes/class-codematrix-b2b.php:148<br>includes/class-codematrix-b2b.php:1507<br>includes/class-codematrix-b2b.php:2431<br>includes/class-codematrix-b2b.php:2434 |
| `b2bking_crm_save_notes_ajax()` (deprecated wrapper) | public | 2433 | 1 | includes/class-codematrix-b2b.php:2433 |
| `b2bkingapproveuser()` | public | 1522 | 2 | includes/class-codematrix-b2b.php:106<br>includes/class-codematrix-b2b.php:1522 |
| `b2bkingrejectuser()` | public | 1592 | 2 | includes/class-codematrix-b2b.php:107<br>includes/class-codematrix-b2b.php:1592 |
| `b2bkingupdateuserdata()` | public | 1641 | 2 | includes/class-codematrix-b2b.php:154<br>includes/class-codematrix-b2b.php:1641 |
| `dismiss_activate_woocommerce_admin_notice()` | public | 1668 | 5 | includes/class-codematrix-b2b.php:110<br>includes/class-codematrix-b2b.php:111<br>includes/class-codematrix-b2b.php:1668<br>includes/class-codematrix-b2b.php:2242<br>includes/class-codematrix-b2b.php:2245 |
| `b2bking_dismiss_activate_woocommerce_admin_notice()` (deprecated wrapper) | public | 2244 | 1 | includes/class-codematrix-b2b.php:2244 |
| `save_b2c_special_group_settings()` | public | 1681 | 4 | includes/class-codematrix-b2b.php:142<br>includes/class-codematrix-b2b.php:1681<br>includes/class-codematrix-b2b.php:2395<br>includes/class-codematrix-b2b.php:2398 |
| `b2bking_b2c_special_group_save_settings()` (deprecated wrapper) | public | 2397 | 1 | includes/class-codematrix-b2b.php:2397 |
| `save_logged_out_special_group_settings()` | public | 1748 | 4 | includes/class-codematrix-b2b.php:143<br>includes/class-codematrix-b2b.php:1748<br>includes/class-codematrix-b2b.php:2404<br>includes/class-codematrix-b2b.php:2407 |
| `b2bking_logged_out_special_group_save_settings()` (deprecated wrapper) | public | 2406 | 1 | includes/class-codematrix-b2b.php:2406 |
| `individual_pricing_fixed_price()` | public | 1813 | 9 | includes/class-codematrix-b2b.php:42<br>includes/class-codematrix-b2b.php:43<br>includes/class-codematrix-b2b.php:45<br>includes/class-codematrix-b2b.php:46<br>includes/class-codematrix-b2b.php:47<br>includes/class-codematrix-b2b.php:48<br>includes/class-codematrix-b2b.php:1813<br>includes/class-codematrix-b2b.php:2350<br>includes/class-codematrix-b2b.php:2353 |
| `b2bking_individual_pricing_fixed_price()` (deprecated wrapper) | public | 2352 | 1 | includes/class-codematrix-b2b.php:2352 |
| `dismiss_groups_howto_admin_notice()` | public | 1858 | 5 | includes/class-codematrix-b2b.php:114<br>includes/class-codematrix-b2b.php:115<br>includes/class-codematrix-b2b.php:1858<br>includes/class-codematrix-b2b.php:2251<br>includes/class-codematrix-b2b.php:2254 |
| `b2bking_dismiss_groups_howto_admin_notice()` (deprecated wrapper) | public | 2253 | 1 | includes/class-codematrix-b2b.php:2253 |
| `dismiss_groupsrules_howto_admin_notice()` | public | 1871 | 5 | includes/class-codematrix-b2b.php:116<br>includes/class-codematrix-b2b.php:117<br>includes/class-codematrix-b2b.php:1871<br>includes/class-codematrix-b2b.php:2260<br>includes/class-codematrix-b2b.php:2263 |
| `b2bking_dismiss_groupsrules_howto_admin_notice()` (deprecated wrapper) | public | 2262 | 1 | includes/class-codematrix-b2b.php:2262 |
| `dismiss_quotefields_howto_admin_notice()` | public | 1884 | 5 | includes/class-codematrix-b2b.php:119<br>includes/class-codematrix-b2b.php:120<br>includes/class-codematrix-b2b.php:1884<br>includes/class-codematrix-b2b.php:2269<br>includes/class-codematrix-b2b.php:2272 |
| `b2bking_dismiss_quotefields_howto_admin_notice()` (deprecated wrapper) | public | 2271 | 1 | includes/class-codematrix-b2b.php:2271 |
| `dismiss_customers_howto_admin_notice()` | public | 1897 | 5 | includes/class-codematrix-b2b.php:123<br>includes/class-codematrix-b2b.php:124<br>includes/class-codematrix-b2b.php:1897<br>includes/class-codematrix-b2b.php:2278<br>includes/class-codematrix-b2b.php:2281 |
| `b2bking_dismiss_customers_howto_admin_notice()` (deprecated wrapper) | public | 2280 | 1 | includes/class-codematrix-b2b.php:2280 |
| `dismiss_conversations_howto_admin_notice()` | public | 1910 | 5 | includes/class-codematrix-b2b.php:125<br>includes/class-codematrix-b2b.php:126<br>includes/class-codematrix-b2b.php:1910<br>includes/class-codematrix-b2b.php:2287<br>includes/class-codematrix-b2b.php:2290 |
| `b2bking_dismiss_conversations_howto_admin_notice()` (deprecated wrapper) | public | 2289 | 1 | includes/class-codematrix-b2b.php:2289 |
| `dismiss_rules_howto_admin_notice()` | public | 1923 | 5 | includes/class-codematrix-b2b.php:127<br>includes/class-codematrix-b2b.php:128<br>includes/class-codematrix-b2b.php:1923<br>includes/class-codematrix-b2b.php:2296<br>includes/class-codematrix-b2b.php:2299 |
| `b2bking_dismiss_rules_howto_admin_notice()` (deprecated wrapper) | public | 2298 | 1 | includes/class-codematrix-b2b.php:2298 |
| `dismiss_roles_howto_admin_notice()` | public | 1936 | 5 | includes/class-codematrix-b2b.php:129<br>includes/class-codematrix-b2b.php:130<br>includes/class-codematrix-b2b.php:1936<br>includes/class-codematrix-b2b.php:2305<br>includes/class-codematrix-b2b.php:2308 |
| `b2bking_dismiss_roles_howto_admin_notice()` (deprecated wrapper) | public | 2307 | 1 | includes/class-codematrix-b2b.php:2307 |
| `dismiss_fields_howto_admin_notice()` | public | 1949 | 5 | includes/class-codematrix-b2b.php:131<br>includes/class-codematrix-b2b.php:132<br>includes/class-codematrix-b2b.php:1949<br>includes/class-codematrix-b2b.php:2314<br>includes/class-codematrix-b2b.php:2317 |
| `b2bking_dismiss_fields_howto_admin_notice()` (deprecated wrapper) | public | 2316 | 1 | includes/class-codematrix-b2b.php:2316 |
| `dismiss_offers_howto_admin_notice()` | public | 1962 | 5 | includes/class-codematrix-b2b.php:133<br>includes/class-codematrix-b2b.php:134<br>includes/class-codematrix-b2b.php:1962<br>includes/class-codematrix-b2b.php:2323<br>includes/class-codematrix-b2b.php:2326 |
| `b2bking_dismiss_offers_howto_admin_notice()` (deprecated wrapper) | public | 2325 | 1 | includes/class-codematrix-b2b.php:2325 |
| `b2bkingchangefield()` | public | 1975 | 2 | includes/class-codematrix-b2b.php:169<br>includes/class-codematrix-b2b.php:1975 |
| `b2bkingchangefieldrequired()` | public | 2022 | 2 | includes/class-codematrix-b2b.php:173<br>includes/class-codematrix-b2b.php:2022 |
| `dismiss_review_admin_notice()` | public | 2048 | 5 | includes/class-codematrix-b2b.php:137<br>includes/class-codematrix-b2b.php:138<br>includes/class-codematrix-b2b.php:2048<br>includes/class-codematrix-b2b.php:2332<br>includes/class-codematrix-b2b.php:2335 |
| `b2bking_dismiss_review_admin_notice()` (deprecated wrapper) | public | 2334 | 1 | includes/class-codematrix-b2b.php:2334 |
| `dismiss_review_admin_notice_temporary()` | public | 2064 | 4 | includes/class-codematrix-b2b.php:139<br>includes/class-codematrix-b2b.php:2064<br>includes/class-codematrix-b2b.php:2341<br>includes/class-codematrix-b2b.php:2344 |
| `b2bking_dismiss_review_admin_notice_temporary()` (deprecated wrapper) | public | 2343 | 1 | includes/class-codematrix-b2b.php:2343 |
| `individual_pricing_discount_sale_price()` | public | 2078 | 7 | includes/class-codematrix-b2b.php:50<br>includes/class-codematrix-b2b.php:51<br>includes/class-codematrix-b2b.php:52<br>includes/class-codematrix-b2b.php:53<br>includes/class-codematrix-b2b.php:2078<br>includes/class-codematrix-b2b.php:2359<br>includes/class-codematrix-b2b.php:2362 |
| `b2bking_individual_pricing_discount_sale_price()` (deprecated wrapper) | public | 2361 | 1 | includes/class-codematrix-b2b.php:2361 |
| `individual_pricing_discount_display_dynamic_price()` | public | 2118 | 4 | includes/class-codematrix-b2b.php:56<br>includes/class-codematrix-b2b.php:2118<br>includes/class-codematrix-b2b.php:2368<br>includes/class-codematrix-b2b.php:2371 |
| `b2bking_individual_pricing_discount_display_dynamic_price()` (deprecated wrapper) | public | 2370 | 1 | includes/class-codematrix-b2b.php:2370 |
| `individual_pricing_discount_display_dynamic_price_in_cart()` | public | 2165 | 4 | includes/class-codematrix-b2b.php:58<br>includes/class-codematrix-b2b.php:2165<br>includes/class-codematrix-b2b.php:2377<br>includes/class-codematrix-b2b.php:2380 |
| `b2bking_individual_pricing_discount_display_dynamic_price_in_cart()` (deprecated wrapper) | public | 2379 | 1 | includes/class-codematrix-b2b.php:2379 |
| `individual_pricing_discount_display_dynamic_price_in_cart_item()` | public | 2206 | 4 | includes/class-codematrix-b2b.php:60<br>includes/class-codematrix-b2b.php:2206<br>includes/class-codematrix-b2b.php:2386<br>includes/class-codematrix-b2b.php:2389 |
| `b2bking_individual_pricing_discount_display_dynamic_price_in_cart_item()` (deprecated wrapper) | public | 2388 | 1 | includes/class-codematrix-b2b.php:2388 |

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
| `individual_pricing_fixed_price()` | public | 150 | 18 | includes/class-codematrix-b2b.php:42<br>includes/class-codematrix-b2b.php:43<br>includes/class-codematrix-b2b.php:45<br>includes/class-codematrix-b2b.php:46<br>includes/class-codematrix-b2b.php:47<br>includes/class-codematrix-b2b.php:48<br>includes/class-codematrix-b2b.php:1813<br>includes/class-codematrix-b2b.php:2350<br>includes/class-codematrix-b2b.php:2353<br>public/class-codematrix-b2b-public.php:95<br>public/class-codematrix-b2b-public.php:96<br>public/class-codematrix-b2b-public.php:98<br>public/class-codematrix-b2b-public.php:99<br>public/class-codematrix-b2b-public.php:100<br>public/class-codematrix-b2b-public.php:101<br>public/class-codematrix-b2b-public.php:150<br>public/class-codematrix-b2b-public.php:1041<br>public/class-codematrix-b2b-public.php:1044 |
| `b2bking_individual_pricing_fixed_price()` (deprecated wrapper) | public | 1043 | 2 | includes/class-codematrix-b2b.php:2352<br>public/class-codematrix-b2b-public.php:1043 |
| `individual_pricing_discount_sale_price()` | public | 232 | 14 | includes/class-codematrix-b2b.php:50<br>includes/class-codematrix-b2b.php:51<br>includes/class-codematrix-b2b.php:52<br>includes/class-codematrix-b2b.php:53<br>includes/class-codematrix-b2b.php:2078<br>includes/class-codematrix-b2b.php:2359<br>includes/class-codematrix-b2b.php:2362<br>public/class-codematrix-b2b-public.php:103<br>public/class-codematrix-b2b-public.php:104<br>public/class-codematrix-b2b-public.php:105<br>public/class-codematrix-b2b-public.php:106<br>public/class-codematrix-b2b-public.php:232<br>public/class-codematrix-b2b-public.php:1050<br>public/class-codematrix-b2b-public.php:1053 |
| `b2bking_individual_pricing_discount_sale_price()` (deprecated wrapper) | public | 1052 | 2 | includes/class-codematrix-b2b.php:2361<br>public/class-codematrix-b2b-public.php:1052 |
| `individual_pricing_discount_display_dynamic_price()` | public | 269 | 8 | includes/class-codematrix-b2b.php:56<br>includes/class-codematrix-b2b.php:2118<br>includes/class-codematrix-b2b.php:2368<br>includes/class-codematrix-b2b.php:2371<br>public/class-codematrix-b2b-public.php:109<br>public/class-codematrix-b2b-public.php:269<br>public/class-codematrix-b2b-public.php:1059<br>public/class-codematrix-b2b-public.php:1062 |
| `b2bking_individual_pricing_discount_display_dynamic_price()` (deprecated wrapper) | public | 1061 | 2 | includes/class-codematrix-b2b.php:2370<br>public/class-codematrix-b2b-public.php:1061 |
| `individual_pricing_discount_display_dynamic_price_in_cart()` | public | 315 | 8 | includes/class-codematrix-b2b.php:58<br>includes/class-codematrix-b2b.php:2165<br>includes/class-codematrix-b2b.php:2377<br>includes/class-codematrix-b2b.php:2380<br>public/class-codematrix-b2b-public.php:111<br>public/class-codematrix-b2b-public.php:315<br>public/class-codematrix-b2b-public.php:1068<br>public/class-codematrix-b2b-public.php:1071 |
| `b2bking_individual_pricing_discount_display_dynamic_price_in_cart()` (deprecated wrapper) | public | 1070 | 2 | includes/class-codematrix-b2b.php:2379<br>public/class-codematrix-b2b-public.php:1070 |
| `individual_pricing_discount_display_dynamic_price_in_cart_item()` | public | 379 | 8 | includes/class-codematrix-b2b.php:60<br>includes/class-codematrix-b2b.php:2206<br>includes/class-codematrix-b2b.php:2386<br>includes/class-codematrix-b2b.php:2389<br>public/class-codematrix-b2b-public.php:113<br>public/class-codematrix-b2b-public.php:379<br>public/class-codematrix-b2b-public.php:1077<br>public/class-codematrix-b2b-public.php:1080 |
| `b2bking_individual_pricing_discount_display_dynamic_price_in_cart_item()` (deprecated wrapper) | public | 1079 | 2 | includes/class-codematrix-b2b.php:2388<br>public/class-codematrix-b2b-public.php:1079 |
| `b2bking_check_user_approval_on_login()` | public | 428 | 2 | public/class-codematrix-b2b-public.php:42<br>public/class-codematrix-b2b-public.php:428 |
| `b2bking_modify_new_account_email()` | public | 451 | 2 | public/class-codematrix-b2b-public.php:47<br>public/class-codematrix-b2b-public.php:451 |
| `b2bking_custom_registration_fields()` | public | 472 | 2 | public/class-codematrix-b2b-public.php:27<br>public/class-codematrix-b2b-public.php:472 |
| `b2bking_custom_registration_fields_checkout()` | public | 545 | 2 | public/class-codematrix-b2b-public.php:32<br>public/class-codematrix-b2b-public.php:545 |
| `b2bking_save_custom_registration_fields()` | public | 592 | 3 | public/class-codematrix-b2b-public.php:37<br>public/class-codematrix-b2b-public.php:38<br>public/class-codematrix-b2b-public.php:592 |
| `b2bking_check_user_approval_on_registration()` | public | 672 | 2 | public/class-codematrix-b2b-public.php:40<br>public/class-codematrix-b2b-public.php:672 |
| `b2bking_check_user_approval_on_registration_checkout()` | public | 689 | 2 | public/class-codematrix-b2b-public.php:44<br>public/class-codematrix-b2b-public.php:689 |
| `b2bking_user_is_in_list()` | public | 1126 | 6 | includes/class-codematrix-b2b.php:70<br>includes/class-codematrix-b2b.php:77<br>includes/class-codematrix-b2b.php:1115<br>public/class-codematrix-b2b-public.php:58<br>public/class-codematrix-b2b-public.php:66<br>public/class-codematrix-b2b-public.php:705 |
| `b2bking_disable_shipping_methods()` | public | 742 | 2 | public/class-codematrix-b2b-public.php:124<br>public/class-codematrix-b2b-public.php:742 |
| `b2bking_disable_payment_methods()` | public | 935 | 2 | public/class-codematrix-b2b-public.php:131<br>public/class-codematrix-b2b-public.php:935 |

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

## Обновление: Dynamic Rules metabox callbacks

**Дата:** 3 декабря 2026 года.
**Статус:** Core references синхронизированы; оба старых публичных имени сохранены как deprecated wrappers.

- b2bking_rules_metaboxes() → rules_metaboxes(); add_meta_boxes registration обновлена.
- b2bking_save_rules_metaboxes() → save_rules_metaboxes(); save_post registration обновлена.
- Старые методы доступны как public wrappers и вызывают новые реализации.
- Вложенный callback rule_details_metabox_content() и его legacy wrapper не менялись в этом пакете.
- CPT slug, metabox ID, POST/meta/storage keys и WordPress hook names не менялись.

Поиск исходных имён охватил все 23 собственных PHP-файла: обе исходные пары registration/declaration находились только в административном классе. Runtime-проверка не выполнялась.

## Обновление: Custom Role registrar и list-table callbacks

**Дата:** 3 декабря 2026 года.
**Статус:** три legacy public methods переведены на новые имена; old names сохранены wrappers.

- b2bking_register_post_type_custom_role() → register_post_type_custom_role(); обновлены init registration и прямой вызов из Activator.
- b2bking_add_columns_custom_role_menu() → add_columns_custom_role_menu(); обновлён filter callback.
- b2bking_columns_custom_role_data() → columns_custom_role_data(); обновлён action callback.
- Wrapper старого filter callback возвращает результат нового метода; остальные wrappers делегируют вызов.
- CPT slug, list-table hooks, column keys и storage identifiers не менялись.

Полный поиск охватил 23 собственных PHP-файла. Внутренний вызов Activator был единственным cross-file consumer регистратора и переведён на новое имя. Runtime-проверка не выполнялась.

## Обновление: User profile и Users table callbacks

**Дата:** 3 декабря 2026 года.
**Статус:** четыре legacy public methods переведены на новые имена; прежние имена сохранены как deprecated wrappers.

- b2bking_show_user_meta_profile() → show_user_meta_profile(); обновлены три user profile hooks.
- b2bking_save_user_meta_customer_group() → save_user_meta_customer_group(); обновлены три save/register hooks; wrapper пробрасывает return value.
- b2bking_add_columns_user_table() → add_columns_user_table(); manage_users_columns filter обновлён; wrapper возвращает массив колонок.
- b2bking_retrieve_group_column_contents_users_table() → retrieve_group_column_contents_users_table(); manage_users_custom_column filter обновлён; wrapper пробрасывает результат.
- User meta keys, POST names, Users table column keys и WordPress hook names не менялись.

Поиск охватил все 23 собственных PHP-файла: четыре исходных имени и их registrations обнаружены только в административном классе. Runtime-проверка не выполнялась.

## Обновление: Product и Category visibility callbacks

**Дата:** 3 декабря 2026 года.
**Статус:** семь legacy public methods переведены на новые имена; прежние имена сохранены как deprecated wrappers.

- b2bking_enable_visibility_settings_add_category() → enable_visibility_settings_add_category().
- b2bking_enable_visibility_settings_edit_category() → enable_visibility_settings_edit_category().
- b2bking_save_category_visibility_meta_settings() → save_category_visibility_meta_settings().
- b2bking_product_visibility_metabox() → product_visibility_metabox(); внутренний add_meta_box callback также обновлён.
- b2bking_product_visibility_metabox_content() → product_visibility_metabox_content().
- b2bking_product_dynamic_rules_metabox_content() → product_dynamic_rules_metabox_content().
- b2bking_product_visibility_meta_update() → product_visibility_meta_update().

Metabox ID b2bking_product_visibility_metabox сохранён намеренно; это экранный identifier, а не callback method. CPT, hooks, storage keys и POST contracts не менялись.

Поиск исходных имён охватил все 23 собственных PHP-файла; ссылки найдены только в административном классе. Runtime-проверка не выполнялась.

## Обновление: Product pricing и additional data panel callbacks

**Дата:** 3 декабря 2026 года.
**Статус:** четыре legacy public methods переведены на новые имена; прежние имена сохранены как deprecated wrappers.

- b2bking_individual_product_pricing_data_save() → individual_product_pricing_data_save(); woocommerce_process_product_meta registration обновлена.
- b2bking_additional_panel_in_product_page() → additional_panel_in_product_page(); woocommerce_product_data_tabs filter обновлён.
- b2bking_additional_panel_in_product_page_content() → additional_panel_in_product_page_content(); woocommerce_product_data_panels action обновлён.
- b2bking_additional_panel_product_save() → additional_panel_product_save(); save_post registration обновлена.
- Старые методы остаются доступными через public wrappers; filter result пробрасывается.

Поиск исходных имён охватил все 23 собственных PHP-файла; declarations и registrations найдены только в административном классе. Runtime-проверка не выполнялась.

## Обновление: Admin notices и welcome redirect callbacks

**Дата:** 3 декабря 2026 года.
**Статус:** десять legacy public methods переведены на новые имена; прежние имена сохранены как deprecated wrappers.

- b2bking_maybe_redirect_to_welcome_page() → maybe_redirect_to_welcome_page(); admin_init callback обновлён.
- b2bking_plugin_dependencies() → plugin_dependencies(); admin_notices callback обновлён.
- b2bking_quotefields_howto(), b2bking_groups_howto(), b2bking_conversations_howto(), b2bking_offers_howto(), b2bking_rules_howto(), b2bking_roles_howto(), b2bking_fields_howto() и b2bking_customers_howto() переведены на *_howto() без префикса; все admin_notices callbacks обновлены.
- Старые public names сохранены как wrappers; WordPress hooks и логика уведомлений не менялись.

Поиск исходных имён охватил все 23 собственных PHP-файла; declarations и registrations найдены только в административном классе. Runtime-проверка не выполнялась.

## Обновление: Admin menu и page renderer callbacks

**Дата:** 3 декабря 2026 года.
**Статус:** тринадцать legacy public methods переведены на новые имена; старые имена сохранены wrappers.

- b2bking_settings_page() → settings_page(); admin_menu registration обновлена.
- b2bking_settings_page_content() → settings_page_content(); add_menu_page callback variable обновлена.
- Одиннадцать submenu page callbacks (Dashboard, Customers, Groups, Reports, B2C Users, Logged-out Users, Welcome, Order Form, Tiered Pricing, Business Registration, Pro Features) переведены на имена без b2bking_.
- Десять page renderers сохранили static visibility; соответствующие legacy wrappers также static. Три instance methods остались instance methods.
- Десять прямых CodeMatrixB2B_Admin::...() вызовов в Core AJAX page dispatcher обновлены на новые static method names.
- Старые public names доступны через wrappers; menu slugs, capabilities, page IDs, AJAX page values и hierarchy не менялись.

Поиск охватил все 23 собственных PHP-файла. Помимо Admin registrations, обнаружены десять Core direct calls; все они обновлены. Runtime-проверка не выполнялась.

## Обновление: Customer Groups и Dynamic Rules CPT registrar callbacks

**Дата:** 3 декабря 2026 года.
**Статус:** два legacy public methods переведены на новые имена; старые имена сохранены wrappers.

- b2bking_register_post_type_customer_groups() → register_post_type_customer_groups(); init registration обновлена.
- b2bking_register_post_type_dynamic_rules() → register_post_type_dynamic_rules(); init registration обновлена.
- Activator direct calls переведены на новые имена.
- Старые public names сохранены как wrappers; CPT slugs, registration arguments и hook init не менялись.

Поиск охватил все 23 собственных PHP-файла. Кроме Admin registrations/declarations, найдены два Activator calls; оба обновлены. Runtime-проверка не выполнялась.

## Обновление: Group и Rule list-table callbacks

**Дата:** 3 декабря 2026 года.
**Статус:** четыре legacy public methods переведены на новые имена; старые имена сохранены wrappers.

- b2bking_add_columns_group_menu() → add_columns_group_menu(); обновлён manage_b2bking_group_posts_columns filter.
- b2bking_columns_group_data() → columns_group_data(); обновлён manage_b2bking_group_posts_custom_column action.
- b2bking_add_columns_rule_menu() → add_columns_rule_menu(); обновлён manage_b2bking_rule_posts_columns filter.
- b2bking_columns_rule_data() → columns_rule_data(); обновлён manage_b2bking_rule_posts_custom_column action.
- Все старые public names сохранены wrappers с исходными аргументами; filter return values пробрасываются.
- CPT slugs, hooks, column keys и storage keys не менялись.

Поиск охватил все 23 собственных PHP-файла; declarations и registrations обнаружены только в административном классе. Runtime-проверка не выполнялась.

## Обновление: Settings и admin integration callbacks

**Дата:** 3 декабря 2026 года.
**Статус:** четыре legacy public methods переведены на новые имена; старые имена сохранены wrappers.

- b2bking_admin_order_meta_billing() → append_custom_fields_to_billing_address(); WooCommerce billing address filter обновлён.
- b2bking_show_header_bar_b2bking_posts() → show_plugin_post_type_header_bar(); in_admin_header action обновлён.
- b2bking_settings_init() → register_settings(); admin_init callback обновлён.
- b2bking_action_links() → add_plugin_action_links(); plugin_action_links filter обновлён.
- Старые public names сохранены wrappers; filter return values пробрасываются.
- Hook names, capability checks, Settings page slug, plugin file path и storage keys не менялись.

Поиск охватил все 23 собственных PHP-файла; declarations и registrations найдены только в административном классе. Runtime-проверка не выполнялась.

## Обновление: Core AJAX admin notice dismissal callbacks

**Дата:** 3 декабря 2026 года.
**Статус:** двенадцать существующих legacy public methods переведены на новые имена; старые имена сохранены wrappers.

- Десять handlers уведомлений активации/how-to (activate, groups, groupsrules, quotefields, customers, conversations, rules, roles, fields, offers) переименованы в dismiss_*_admin_notice().
- b2bking_dismiss_review_admin_notice() → dismiss_review_admin_notice().
- b2bking_dismiss_review_admin_notice_temporary() → dismiss_review_admin_notice_temporary().
- Старые public names сохранены wrappers. Legacy wp_ajax_b2bking_dismiss_* и новые wp_ajax_codematrix_b2b_dismiss_* action strings не менялись; registrations используют новые callback method names.

**Неустранённая находка:** wp_ajax_b2bking_dismiss_onboarding_admin_notice зарегистрирован с callback b2bking_dismiss_onboarding_admin_notice, но method declaration не обнаружена среди 23 собственных PHP-файлов. Не добавлять реализацию по аналогии без отдельного выяснения ожидаемого поведения.

Поиск всех 12 существующих handler names охватил 23 собственных PHP-файла; declarations и registrations найдены только в Core. Runtime AJAX tests не выполнялись.

## Обновление: Individual pricing callbacks в Core и Public

**Дата:** 3 декабря 2026 года.
**Статус:** пять callback methods переименованы синхронно в Core и Public; прежние public names сохранены wrappers в обоих классах.

- b2bking_individual_pricing_fixed_price() → individual_pricing_fixed_price().
- b2bking_individual_pricing_discount_sale_price() → individual_pricing_discount_sale_price().
- b2bking_individual_pricing_discount_display_dynamic_price() → individual_pricing_discount_display_dynamic_price().
- b2bking_individual_pricing_discount_display_dynamic_price_in_cart() → individual_pricing_discount_display_dynamic_price_in_cart().
- b2bking_individual_pricing_discount_display_dynamic_price_in_cart_item() → individual_pricing_discount_display_dynamic_price_in_cart_item().

В обоих классах обновлены hook registrations и declarations; старые методы доступны как wrappers с исходными signatures и return behavior. WooCommerce hooks, priorities, accepted_args и price calculation logic не менялись.

Поиск охватил все 23 собственных PHP-файла; references обнаружены только в Core и Public. Runtime WooCommerce pricing tests не выполнялись.

## Обновление: Special group settings AJAX callbacks

**Дата:** 3 декабря 2026 года.
**Статус:** два legacy public methods переведены на новые имена; прежние имена сохранены wrappers.

- b2bking_b2c_special_group_save_settings() → save_b2c_special_group_settings().
- b2bking_logged_out_special_group_save_settings() → save_logged_out_special_group_settings().
- Callback registrations обновлены; legacy AJAX action names, nonce, POST fields, option keys и обработка данных не менялись.
- Старые public methods доступны через wrappers.

Поиск охватил все 23 собственных PHP-файла; declarations и registrations обнаружены только в Core. Runtime AJAX tests не выполнялись.

## Обновление: Admin Customers и CRM AJAX handlers

**Дата:** 3 декабря 2026 года.
**Статус:** шесть legacy public methods переведены на новые имена; прежние имена сохранены wrappers.

- b2bking_admin_customers_ajax() → handle_admin_customers_ajax().
- b2bking_crm_panel_ajax() → handle_crm_panel_ajax().
- b2bking_crm_save_notes_ajax() → save_crm_notes_ajax().
- b2bking_crm_download_file_ajax() → download_crm_file_ajax().
- b2bking_crm_upload_file_ajax() → upload_crm_file_ajax().
- b2bking_crm_remove_file_ajax() → remove_crm_file_ajax().
- Старые public names сохранены wrappers; AJAX action names, nonce, CRM payloads и upload/download contracts не менялись.

Поиск охватил все 23 собственных PHP-файла; declarations и registrations найдены только в Core. Runtime AJAX/CRM tests не выполнялись.

## Обновление: Core AJAX, dashboard, reports и email callbacks

**Дата:** 3 декабря 2026 года.
**Статус:** девять legacy public methods переведены на новые имена; старые имена сохранены wrappers.

- b2bking_get_page_content() → get_page_content().
- b2bking_disable_ajax_loading() → disable_ajax_loading().
- b2bking_refresh_dashboard_data() → refresh_dashboard_data().
- b2bking_reports_get_data() → get_reports_data().
- b2bking_clear_rules_caches() → clear_rules_caches().
- b2bking_save_posts_per_page() → save_posts_per_page().
- b2bking_update_sort_menu_order() → update_sort_menu_order().
- b2bking_add_email_classes() → add_email_classes().
- b2bking_add_email_actions() → add_email_actions().
- Старые public names сохранены wrappers; AJAX actions и WooCommerce email filters не менялись.

Одноимённый static method b2bking_clear_rules_caches() в CodeMatrixB2B_GlobalHelper — отдельный метод и не входит в это переименование. Runtime tests не выполнялись.
