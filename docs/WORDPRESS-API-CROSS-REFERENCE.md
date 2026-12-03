# WordPress API cross-reference

**Дата:** 3 декабря 2026 года.  
**Ветка:** `main`.  
**Scope:** все 23 собственных PHP-файла.  
**Назначение:** инвентаризация WordPress/WooCommerce integration identifiers, которые нельзя переименовывать как внутренние PHP/JS имена.

## Сводка

| Категория | Уникальных имён |
|---|---:|
| `apply_filters()` с legacy/product prefix | 68 |
| `do_action()` с legacy/product prefix | 6 |
| `add_action()` registrations с legacy/product prefix | 40 |
| `add_filter()` registrations с legacy/product prefix | 3 |
| CPT registrations | 6 |
| Custom taxonomy registrations | 0 |
| Shortcode registrations | 0 |
| REST route registrations | 0 |

Кроме перечисленных в таблицах hooks, отдельно проверены WordPress menu slugs, PHP-generated screen IDs и list-table integration hooks.

## 1. Public filters: apply_filters()

Эти имена доступны внешнему коду через WordPress Filters API. Считать их публичными integration contracts; не менять без карты consumers и compatibility plan.

| Identifier | Source |
|---|---|
| `b2bking_admin_customers_page_role` | `includes/class-codematrix-b2b.php:1288` |
| `b2bking_ajax_pages_load` | `admin/class-codematrix-b2b-admin.php:7867` |
| `b2bking_allow_multiple_subaccount_levels` | `includes/class-codematrix-b2b-global-helper.php:1198` |
| `b2bking_allow_registration_fields_checkout` | `public/class-codematrix-b2b-public.php:489` |
| `b2bking_applicable_rules_products` | `includes/class-codematrix-b2b-global-helper.php:3707` |
| `b2bking_applied_rules` | `includes/class-codematrix-b2b-global-helper.php:1762` |
| `b2bking_apply_rules_to_direct_categories_only` | `includes/class-codematrix-b2b-global-helper.php:2537` |
| `b2bking_apply_wcml_currency` | `includes/class-codematrix-b2b-global-helper.php:2343` |
| `b2bking_b2b_group_for_pricing` | `includes/class-codematrix-b2b-global-helper.php:1884` |
| `b2bking_b2bcustomers_row_content` | `includes/class-codematrix-b2b.php:1426` |
| `b2bking_backend_capability_needed` | `includes/class-codematrix-b2b.php:2019` |
| `b2bking_backend_registration_data_allow` | `admin/class-codematrix-b2b-admin.php:4312` |
| `b2bking_cart_subtotal` | `public/class-codematrix-b2b-dynamic-rules.php:671` |
| `b2bking_cart_subtotal_discount_basis` | `public/class-codematrix-b2b-dynamic-rules.php:1136` |
| `b2bking_currency_converted_price` | `includes/class-codematrix-b2b-global-helper.php:2371` |
| `b2bking_custom_icon` | `includes/class-codematrix-b2b-global-helper.php:1118` |
| `b2bking_dashboard_customer_nr` | `admin/class-codematrix-b2b-admin.php:7499` |
| `b2bking_dashboard_days_sales_b2b` | `admin/class-codematrix-b2b-admin.php:7381` |
| `b2bking_dashboard_days_sales_b2c` | `admin/class-codematrix-b2b-admin.php:7382` |
| `b2bking_dashboard_gross_sales` | `admin/class-codematrix-b2b-admin.php:7487` |
| `b2bking_dashboard_net_earnings` | `admin/class-codematrix-b2b-admin.php:7511` |
| `b2bking_dashboard_stats_cache_time` | `includes/class-codematrix-b2b-dashboard-stats.php:42` |
| `b2bking_dashboard_total_sales_today` | `admin/class-codematrix-b2b-admin.php:7470` |
| `b2bking_dashboard_user_icon_img` | `admin/class-codematrix-b2b-admin.php:7570` |
| `b2bking_disable_make_clickable` | `includes/class-codematrix-b2b-global-helper.php:635` |
| `b2bking_disallow_b2b_cart_bundle_pricing` | `public/class-codematrix-b2b-public.php:352` |
| `b2bking_download_file_go_to` | `admin/class-codematrix-b2b-admin.php:7862` |
| `b2bking_dynamic_rules_show_tags` | `includes/class-codematrix-b2b-global-helper.php:3686` |
| `b2bking_dynamic_rules_taxonomy_option` | `includes/class-codematrix-b2b-global-helper.php:3694` |
| `b2bking_enable_dashboard_data` | `includes/class-codematrix-b2b-dashboard-stats.php:17` |
| `b2bking_final_price_text` | `admin/class-codematrix-b2b-admin.php:5441` |
| `b2bking_flush_cache_wp` | `includes/class-codematrix-b2b-global-helper.php:2622` |
| `b2bking_flush_permalinks` | `includes/class-codematrix-b2b-activator.php:23` |
| `b2bking_force_cancel_cron_requests` | `includes/class-codematrix-b2b-global-helper.php:2376` |
| `b2bking_get_offer_product_id` | `public/class-codematrix-b2b-dynamic-rules.php:4302` |
| `b2bking_group_key_name` | `includes/class-codematrix-b2b-global-helper.php:2219` |
| `b2bking_group_price_currency_symbol` | `admin/class-codematrix-b2b-admin.php:5502` |
| `b2bking_group_rules_total_spent_incl_tax` | `includes/class-codematrix-b2b.php:1360` |
| `b2bking_is_b2b_user` | `includes/class-codematrix-b2b-global-helper.php:2047` |
| `b2bking_is_dashboard_demo` | `admin/class-codematrix-b2b-admin.php:8047` |
| `b2bking_is_side_cart` | `includes/class-codematrix-b2b-global-helper.php:2576` |
| `b2bking_keepdata_uninstall` | `uninstall.php:13` |
| `b2bking_new_customer_email_only_b2b` | `includes/emails/class-codematrix-b2b-new-customer-email.php:55` |
| `b2bking_offers_link` | `admin/class-codematrix-b2b-admin.php:7703` |
| `b2bking_pdf_downloads_font` | `admin/class-codematrix-b2b-admin.php:7834` |
| `b2bking_pdf_downloads_language` | `admin/class-codematrix-b2b-admin.php:7863` |
| `b2bking_product_does_not_have_quote` | `includes/class-codematrix-b2b-global-helper.php:3055` |
| `b2bking_product_has_quote` | `includes/class-codematrix-b2b-global-helper.php:3052` |
| `b2bking_product_max_value` | `includes/class-codematrix-b2b-global-helper.php:1418` |
| `b2bking_product_min_value` | `includes/class-codematrix-b2b-global-helper.php:1468` |
| `b2bking_product_step_value` | `includes/class-codematrix-b2b-global-helper.php:1537` |
| `b2bking_raise_price_final` | `includes/class-codematrix-b2b-global-helper.php:281` |
| `b2bking_reject_user_delete` | `includes/class-codematrix-b2b.php:1604` |
| `b2bking_reports_customer_display_name_filter` | `admin/class-codematrix-b2b-admin.php:6060` |
| `b2bking_reports_statuses` | `includes/class-codematrix-b2b.php:404` |
| `b2bking_rounding_precision` | `includes/class-codematrix-b2b-global-helper.php:1995` |
| `b2bking_rules_override_product_price_tiers` | `includes/class-codematrix-b2b-global-helper.php:1837` |
| `b2bking_tiered_price_percentage_substracts_flat_value` | `includes/class-codematrix-b2b-global-helper.php:1923` |
| `b2bking_tiered_prices_modify` | `includes/class-codematrix-b2b-global-helper.php:1940` |
| `b2bking_use_customer_pricing_backend_orders` | `includes/class-codematrix-b2b-global-helper.php:1243` |
| `b2bking_use_wp_roles` | `public/class-codematrix-b2b-public.php:657` |
| `b2bking_use_wp_roles_only_b2b` | `public/class-codematrix-b2b-public.php:661` |
| `b2bking_use_zone_shipping_control` | `public/class-codematrix-b2b-public.php:744` |
| `b2bking_user_applicable_rules_threshold` | `includes/class-codematrix-b2b-global-helper.php:3117` |
| `b2bking_vies_client_options` | `includes/class-codematrix-b2b-global-helper.php:479` |
| `b2bking_vies_use_curl` | `includes/class-codematrix-b2b-global-helper.php:338` |
| `b2bking_vies_use_https` | `includes/class-codematrix-b2b-global-helper.php:469` |
| `b2bking_visibility_taxonomy` | `includes/class-codematrix-b2b-global-helper.php:1636` |

## 2. Public actions: do_action()

Эти имена могут использоваться темами, Premium и расширениями для подписки на события. Сохранять до проверки внешних consumers.

| Identifier | Source |
|---|---|
| `b2bking_account_approved_finish` | `includes/class-codematrix-b2b.php:1574` |
| `b2bking_after_register_salesking_agent` | `public/class-codematrix-b2b-public.php:643` |
| `b2bking_b2bcustomers_column_header` | `admin/class-codematrix-b2b-admin.php:6954` |
| `b2bking_dashboard_after_sales_summary` | `admin/class-codematrix-b2b-admin.php:7403` |
| `b2bking_new_message` | `admin/class-codematrix-b2b-admin.php:3659` |
| `b2bking_user_group_updated` | `includes/class-codematrix-b2b-global-helper.php:2242` |

## 3. Hook registrations: add_action()

Включает AJAX handlers, WooCommerce email notifications и WordPress list-table callbacks. Регистрация hook и имя PHP callback — разные уровни: при переименовании метода нельзя менять hook string автоматически.

| Identifier | Source |
|---|---|
| `b2bking_account_approved_finish_notification` | `includes/emails/class-codematrix-b2b-your-account-approved-email.php:34` |
| `b2bking_new_message_notification` | `includes/emails/class-codematrix-b2b-new-message-email.php:31` |
| `manage_b2bking_custom_role_posts_custom_column` | `admin/class-codematrix-b2b-admin.php:92` |
| `manage_b2bking_group_posts_custom_column` | `admin/class-codematrix-b2b-admin.php:68` |
| `manage_b2bking_rule_posts_custom_column` | `admin/class-codematrix-b2b-admin.php:80` |
| `wp_ajax_b2bking_admin_customers_ajax` | `includes/class-codematrix-b2b.php:135` |
| `wp_ajax_b2bking_b2c_special_group_save_settings` | `includes/class-codematrix-b2b.php:131` |
| `wp_ajax_b2bking_clear_rules_caches` | `includes/class-codematrix-b2b.php:160` |
| `wp_ajax_b2bking_crm_download_file` | `includes/class-codematrix-b2b.php:138` |
| `wp_ajax_b2bking_crm_panel` | `includes/class-codematrix-b2b.php:136` |
| `wp_ajax_b2bking_crm_remove_file` | `includes/class-codematrix-b2b.php:140` |
| `wp_ajax_b2bking_crm_save_notes` | `includes/class-codematrix-b2b.php:137` |
| `wp_ajax_b2bking_crm_upload_file` | `includes/class-codematrix-b2b.php:139` |
| `wp_ajax_b2bking_disable_ajax_loading` | `includes/class-codematrix-b2b.php:149` |
| `wp_ajax_b2bking_dismiss_activate_woocommerce_admin_notice` | `includes/class-codematrix-b2b.php:110` |
| `wp_ajax_b2bking_dismiss_conversations_howto_admin_notice` | `includes/class-codematrix-b2b.php:120` |
| `wp_ajax_b2bking_dismiss_customers_howto_admin_notice` | `includes/class-codematrix-b2b.php:119` |
| `wp_ajax_b2bking_dismiss_fields_howto_admin_notice` | `includes/class-codematrix-b2b.php:123` |
| `wp_ajax_b2bking_dismiss_groups_howto_admin_notice` | `includes/class-codematrix-b2b.php:113` |
| `wp_ajax_b2bking_dismiss_groupsrules_howto_admin_notice` | `includes/class-codematrix-b2b.php:114` |
| `wp_ajax_b2bking_dismiss_offers_howto_admin_notice` | `includes/class-codematrix-b2b.php:124` |
| `wp_ajax_b2bking_dismiss_onboarding_admin_notice` | `includes/class-codematrix-b2b.php:126` |
| `wp_ajax_b2bking_dismiss_quotefields_howto_admin_notice` | `includes/class-codematrix-b2b.php:116` |
| `wp_ajax_b2bking_dismiss_review_admin_notice` | `includes/class-codematrix-b2b.php:127` |
| `wp_ajax_b2bking_dismiss_review_admin_notice_temporary` | `includes/class-codematrix-b2b.php:128` |
| `wp_ajax_b2bking_dismiss_roles_howto_admin_notice` | `includes/class-codematrix-b2b.php:122` |
| `wp_ajax_b2bking_dismiss_rules_howto_admin_notice` | `includes/class-codematrix-b2b.php:121` |
| `wp_ajax_b2bking_get_page_content` | `includes/class-codematrix-b2b.php:146` |
| `wp_ajax_b2bking_logged_out_special_group_save_settings` | `includes/class-codematrix-b2b.php:132` |
| `wp_ajax_b2bking_refresh_dashboard_data` | `includes/class-codematrix-b2b.php:152` |
| `wp_ajax_b2bking_reports_get_data` | `includes/class-codematrix-b2b.php:155` |
| `wp_ajax_b2bking_save_posts_per_page` | `includes/class-codematrix-b2b.php:168` |
| `wp_ajax_b2bking_update_sort_menu_order` | `includes/class-codematrix-b2b.php:170` |
| `wp_ajax_b2bkingapproveuser` | `includes/class-codematrix-b2b.php:106` |
| `wp_ajax_b2bkingchangefield` | `includes/class-codematrix-b2b.php:158` |
| `wp_ajax_b2bkingchangefieldrequired` | `includes/class-codematrix-b2b.php:162` |
| `wp_ajax_b2bkingrejectuser` | `includes/class-codematrix-b2b.php:107` |
| `wp_ajax_b2bkingsavefieldlabel` | `includes/class-codematrix-b2b.php:166` |
| `wp_ajax_b2bkingsavefieldplaceholder` | `includes/class-codematrix-b2b.php:164` |
| `wp_ajax_b2bkingupdateuserdata` | `includes/class-codematrix-b2b.php:143` |

## 4. Hook registrations: add_filter()

| Identifier | Source |
|---|---|
| `manage_b2bking_custom_role_posts_columns` | `admin/class-codematrix-b2b-admin.php:90` |
| `manage_b2bking_group_posts_columns` | `admin/class-codematrix-b2b-admin.php:66` |
| `manage_b2bking_rule_posts_columns` | `admin/class-codematrix-b2b-admin.php:78` |

Дополнительно Admin регистрирует динамический WordPress filter `plugin_action_links_{$relativepath}/codematrix-b2b.php`. Имя формируется с относительным путём плагина, поэтому не попадает в literal inventory выше. Текущий entrypoint и filter name уже синхронизированы; сохранять WordPress filter contract.

## 5. Custom Post Types

В Core зарегистрированы шесть CPT:

| Identifier | Source |
|---|---|
| `b2bking_conversation` | `admin/class-codematrix-b2b-admin.php:3476` |
| `b2bking_custom_field` | `admin/class-codematrix-b2b-admin.php:500` |
| `b2bking_custom_role` | `admin/class-codematrix-b2b-admin.php:217` |
| `b2bking_group` | `admin/class-codematrix-b2b-admin.php:1123` |
| `b2bking_offer` | `admin/class-codematrix-b2b-admin.php:3141` |
| `b2bking_rule` | `admin/class-codematrix-b2b-admin.php:1703` |

Текущие имена сохраняются как WordPress content identifiers. Их переименование требует миграции записей, проверки queries, capabilities, REST exposure, admin URLs, list-table hooks, rewrite rules и старых данных. Стандартный компактный префикс для будущих CPT — `cdmx_b2b_`; конкретная миграция не входит в этот аудит.

## 6. Admin menu and page slugs

Главный menu slug и submenu slugs:

| Slug | Назначение |
|---|---|
| `b2bkingcore` | Главное меню и Settings |
| `b2bking_dashboard` | Admin page slug |
| `b2bking_customers` | Admin page slug |
| `b2bking_groups` | Admin page slug |
| `b2bking_reports` | Admin page slug |
| `b2bking_b2c_users` | Admin page slug |
| `b2bking_logged_out_users` | Admin page slug |
| `b2bking_welcome` | Admin page slug |
| `b2bking_orderform` | Admin page slug |
| `b2bking_tieredpricing` | Admin page slug |
| `b2bking_businessregistration` | Admin page slug |
| `b2bking_profeatures` | Admin page slug |

Они формируют URL страницы, WordPress screen IDs/body classes и используются в JS/CSS. Не менять отдельно от регистрации страниц, ссылок, capabilities, JS selectors и внешних интеграций.

## 7. Отсутствующие механизмы

В проверенных 23 PHP-файлах не найдено прямых регистраций `register_taxonomy()`, `add_shortcode()` и `register_rest_route()` с собственными identifiers. В логике категорий/тегов используются стандартные WooCommerce taxonomies `product_cat` и `product_tag`; плагин не регистрирует их сам. Фильтр `b2bking_dynamic_rules_taxonomy_option` позволяет внешнему коду изменить taxonomy для tag rules. Это результат статического поиска буквальных регистраций; динамические вызовы и внешние регистрации не исключаются.

## 8. Связь с предыдущими аудитами

- AJAX action ↔ PHP handler ↔ JS caller: `docs/FRONTEND-NAMING-AUDIT.md`, раздел 89.
- Localized JS globals, script/style handles и compatibility aliases: `docs/FRONTEND-NAMING-AUDIT.md`, разделы 86 и 88; `docs/NAMING-AUDIT.md`, раздел 50.
- Storage keys and migration constraints: `docs/STORAGE-KEY-CROSS-REFERENCE.md`.
- Public PHP method declarations and callback references: `docs/PHP-METHOD-CROSS-REFERENCE.md`.

## 9. Ограничения и решение

Статическая инвентаризация показывает identifiers, объявленные и используемые в Core, но не доказывает отсутствие Premium/third-party consumers. Все найденные legacy hooks, CPT names и page slugs сохраняются. Переименование допускается только после проверки внешних consumers и подготовки совместимой миграции. В этом проходе код не изменялся.
