# Storage key cross-reference: WordPress options, metadata and transients

**Дата:** 3 декабря 2026 года.  
**Ветка:** `main`.  
**Scope:** 23 собственных PHP-файла; 20 WordPress storage API forms.  
**Статус:** read/write/delete cross-reference и контекстная трассировка динамических ключей выполнены; полная сверка lifecycle и uninstall cleanup остаётся открытой. Код и database keys не менялись.

## Методика и результат

Проверены `get_option/update_option/add_option/delete_option/register_setting`, CRUD API для post/user/term meta и `get_transient/set_transient/delete_transient`.

- Обнаружено 1 284 вызова перечисленных API во всех 23 собственных PHP-файлах.
- В 12 основных class files разобрано 1 271 вызов; 269 аргументов ключей являются выражениями, а не одиночными строковыми литералами.
- В остальных 11 PHP-файлах — 13 вызовов; дополнительно найден динамический ключ `$option->option_name` в uninstall cleanup.
- Итого: 270 динамических key arguments в этом проходе. Это число call sites, а не количество уникальных ключей.
- Предыдущая оценка 263 dynamic expressions использовала более общий literal scan; разница объясняется точным учётом позиции key argument и expressions, которые не начинаются с legacy prefix. Эти показатели нельзя напрямую считать одинаковой метрикой.

## Карта динамических ключей

| Key prefix / expression family | Calls | Read | Write | Delete | Файлы |
|---|---:|---:|---:|---:|---|
| `b2bking_discount_everywhere_` | 25 | 15 | 10 | 0 | Dynamic Rules |
| `b2bking_discount_everywhere_parent_` | 20 | 10 | 10 | 0 | Dynamic Rules |
| `b2bking_sale_product_price_group_` | 16 | 14 | 2 | 0 | Admin, GlobalHelper, Core, Public |
| `b2bking_` (rule-type transient family) | 13 | 8 | 5 | 0 | GlobalHelper |
| `b2bking_b2c_users_shipping_method_` | 12 | 6 | 6 | 0 | Admin, Core, Public |
| `b2bking_logged_out_users_shipping_method_` | 12 | 6 | 6 | 0 | Admin, Core, Public |
| `b2bking_hidden_price_` | 10 | 6 | 4 | 0 | Dynamic Rules |
| `b2bking_discount_everywhere_rules_apply_` | 10 | 5 | 5 | 0 | Dynamic Rules |
| `b2bking_discount_everywhere_parent_rules_apply_` | 10 | 5 | 5 | 0 | Dynamic Rules |
| `b2bking_custom_field_` | 9 | 7 | 2 | 0 | Admin, GlobalHelper, Core |
| `b2bking_hidden_price_parent_` | 8 | 4 | 4 | 0 | Dynamic Rules |
| `b2bking_group_shipping_method_` | 7 | 4 | 3 | 0 | Admin, Activator, Public |
| `b2bking_group_` | 7 | 4 | 2 | 1 | Admin, GlobalHelper |
| `b2bking_user_shipping_method_` | 7 | 5 | 2 | 0 | Admin, Public |
| `b2bking_regular_product_price_group_` | 7 | 5 | 2 | 0 | Admin, GlobalHelper, Core, Public |
| `b2bking_b2c_users_payment_method_` | 6 | 3 | 3 | 0 | Admin, Core, Public |
| `b2bking_logged_out_users_payment_method_` | 6 | 3 | 3 | 0 | Admin, Core, Public |
| `b2bking_user_` | 5 | 0 | 2 | 3 | Admin, GlobalHelper |
| `b2bking_user_payment_method_` | 5 | 4 | 1 | 0 | Admin, Public |
| `b2bking_product_pricetiers_user_` | 5 | 2 | 1 | 2 | GlobalHelper |
| `b2bking_group_payment_method_` | 4 | 2 | 2 | 0 | Admin, Activator, Public |
| `b2bking_hidden_price_rules_apply_` | 4 | 2 | 2 | 0 | Dynamic Rules |
| `b2bking_hidden_price_parent_rules_apply_` | 4 | 2 | 2 | 0 | Dynamic Rules |
| `b2bking_regular_price_user_` | 3 | 2 | 0 | 1 | GlobalHelper |
| `b2bking_sale_price_user_` | 3 | 2 | 0 | 1 | GlobalHelper |
| `b2bking_cache_integrity_log` | 3 | 2 | 1 | 0 | GlobalHelper |
| `b2bking_conversation_message_` | 2 | 1 | 1 | 0 | Admin |
| `b2bking_quantity_product_max_` | 2 | 2 | 0 | 0 | GlobalHelper |
| `b2bking_quantity_product_min_` | 2 | 2 | 0 | 0 | GlobalHelper |
| `b2bking_quantity_product_step_` | 2 | 2 | 0 | 0 | GlobalHelper |
| `b2bking_total_cart_rules_` | 2 | 1 | 1 | 0 | Dynamic Rules |
| `b2bking_category_discount_rules_` | 2 | 1 | 1 | 0 | Dynamic Rules |
| `b2bking_product_discount_rules_` | 2 | 1 | 1 | 0 | Dynamic Rules |
| `b2bking_multiselect_discount_rules_` | 2 | 1 | 1 | 0 | Dynamic Rules |
| `b2bking_product_customrows_group_` | 1 | 0 | 1 | 0 | Admin |
| `b2bking_product_pricetiers_group_` | 1 | 1 | 0 | 0 | GlobalHelper |
| `b2bking_tax_exemption_user_` | 1 | 0 | 0 | 1 | GlobalHelper |
| `b2bking_cached_categories_taxonomies` | 1 | 1 | 0 | 0 | GlobalHelper |
| `wc_var_prices_` | 1 | 0 | 0 | 1 | Public (WooCommerce cache key) |
| `$meta_key / $key / $regular_key / $sale_key` and related variables | 25 | 10 | 9 | 6 | Admin, GlobalHelper |
| `self::OPTION_NAME` | 2 | 1 | 1 | 0 | Dashboard Stats |
| `$option->option_name` | 7 | 0 | 0 | 7 | Admin and uninstall |

**Примечание:** counts above classify API operation by its function name. In a few variable-key families the concrete prefix is resolved earlier in the method; these require tracing assignments before the map can be considered closed.

## Выводы по связям

1. Shipping/payment method keys are shared across Admin, Activator, Core and Public. They must be treated as one connected family; changing only the writer or reader would break saved settings.
2. Product/group pricing keys are read in GlobalHelper/Core/Public and written or cleared in Admin/GlobalHelper. They require a single migration map if ever renamed.
3. Discount and hidden-price transient families have paired get/set calls in Dynamic Rules. Their invalidation/cleanup must be checked alongside the producer/consumer paths.
4. Custom field keys are shared between Admin, GlobalHelper and Core; user meta and post meta use similarly named prefixes but different storage domains.
5. `wc_var_prices_` belongs to WooCommerce cache naming, not CodeMatrix-owned storage. Preserve it.
6. `$option->option_name` is a WordPress options-table row value discovered during cleanup, not a CodeMatrix key literal. Do not rewrite it to a new prefix.

## Что осталось до закрытия storage-аудита

- Trace assignments and method parameters for the 25 variable key arguments; map each to its concrete literal family and all consumers.
- Verify every dynamic key family has matching read/write/delete behavior and identify intentionally write-only/read-only keys.
- Compare all keys cleared by `uninstall.php` with keys created by activation/runtime; current cleanup includes dynamic option-row deletion, but full key-family parity is not yet proven.
- Keep all current database keys unchanged. No migration, dual-write, or cleanup behavior changes are authorized by this inventory.


## Контекстная трассировка переменных ключей

Выполнена проверка мест, где API принимает переменную вместо строкового литерала.

| Переменная / источник | Фактическое значение или назначение | Вывод |
|---|---|---|
| `$regular_key`, `$sale_key` | `b2bking_regular_price_user_{user_id}`, `b2bking_sale_price_user_{user_id}` | Внутренние ключи post meta; set/read paths используют те же форматы, дополнительно удаляются legacy keys по user_login |
| `$meta_key` в `get_user_group()`, `get_user_group_name()`, `update_user_group()` | `apply_filters('b2bking_group_key_name', 'b2bking_customergroup')` | Внешне фильтруемый storage contract. Нельзя менять default или filter name без compatibility plan |
| `$meta_key` в `filter_check_rules_apply_meta_value()` | Аргумент метода, передаваемый в `get_post_meta()` | Generic helper; в собственных PHP-файлах вызовов метода не найдено. Это не установленный plugin-owned key |
| `$meta_key` в `get_stock_val_new()` | Аргумент метода; используется также legacy fallback `{meta_key}_{variation_id}` | Generic WooCommerce variation-meta helper; собственных call sites в проверенных class files не найдено. Не переименовывать без внешнего consumer audit |
| `$key` в копировании post meta | Ключ, полученный из `get_post_custom($post_id)` | Копирует произвольные meta keys исходной записи, а не формирует CodeMatrix key |
| `$prefix . 'user_roles'` | WordPress database prefix + core `user_roles` option | WordPress core storage. Не относится к CodeMatrix naming |
| `$option->option_name` | Реальное имя строки из options table, выбранной SQL-запросом | Динамическое удаление найденных options/transients. Значение нельзя заменять шаблоном |

### Проверка call sites для generic helpers

В собственных PHP-файлах не обнаружены вызовы `filter_check_rules_apply_meta_value()` и `get_stock_val_new()` кроме declarations. Следовательно, их фактические key arguments могут приходить только из не включённых в этот поиск внешних consumers или динамических вызовов; отсутствие локального call site не доказывает отсутствие использования.

### Read/write/delete связность по traced variables

- `$regular_key` и `$sale_key`: каждый имеет read counterpart через прямую сборку ключа, write и delete в `set_user_product_prices()`; legacy user_login keys читаются/удаляются, но новые значения сохраняются по user ID.
- `b2bking_customergroup`: read/write идут через общий filter `b2bking_group_key_name` в трёх методах; filter name и default key — публичная интеграционная точка.
- `$meta_key` и `$key` generic helpers не являются самостоятельными именованными CodeMatrix key families.
- `$prefix . 'user_roles'` — WordPress role storage, не плагинный ключ.

## Uninstall cleanup: обнаруженные границы

`uninstall.php` при отключённом Keep Data:
- удаляет option rows по `option_name LIKE '%b2bking%'`;
- удаляет записи собственных post types через `wp_delete_post()`;
- удаляет usermeta и postmeta по `meta_key LIKE '%b2bking%'`;
- **не содержит явного удаления строк из termmeta**.

По всем 23 собственным PHP-файлам найдено 16 обращений к term meta: 12 чтений через `get_term_meta()` и 4 записи через `update_term_meta()`. Используются две семьи ключей: `b2bking_group_{group_id}` (включая специальные суффиксы `0` и `b2c`) и `b2bking_category_users_textarea`. В этих 23 файлах не найдено ни одного `delete_term_meta()` или отдельного SQL-удаления из termmeta. `uninstall.php` также не содержит удаления из `$wpdb->termmeta`. Значит, при uninstall с отключённым Keep Data обе семьи plugin-owned termmeta могут остаться в базе. Это отдельное поведенческое замечание, не нейминг-изменение. Код не исправлялся в рамках аудита.

Дополнительно админские обработчики удаляют option rows, выбранные по `option_name LIKE '%transient_b2bking%'`, через `delete_option()`. SQL выборка охватывает transient и timeout option names; текущая реализация не менялась.

## Статус storage-аудита после контекстной трассировки

Контекстно объяснены переменные, связанные с plugin-owned keys, generic helpers и WordPress core option. Однако полная сверка всех ключевых семейств по всем веткам создания/чтения/удаления, включая termmeta cleanup и внешние consumers, ещё не завершена. Database keys оставлены без изменений.
## Uninstall cleanup review (03.12.2026)

Проверены текущие `uninstall.php` и `includes/class-codematrix-b2b-activator.php`.

- При отключённой настройке сохранения данных `uninstall.php` удаляет option rows по шаблону `%b2bking%`, включая совпадающие option/transient rows; удаляет записи шести CPT (`b2bking_custom_role`, `b2bking_custom_field`, `b2bking_group`, `b2bking_rule`, `b2bking_offer`, `b2bking_conversation`); удаляет usermeta и postmeta по шаблону `%b2bking%`.
- Activator создаёт WordPress roles с префиксом `b2bking_role_` при включённом фильтре `b2bking_use_wp_roles`. В `uninstall.php` явного `remove_role()` для этих ролей нет. Это подтверждённый пробел uninstall cleanup; не исправлять в рамках нейминга без отдельного решения о поведении удаления.
- Отдельные cleanup-вызовы для term meta и custom database tables в `uninstall.php` не обнаружены. Перед закрытием lifecycle review требуется подтвердить, создаёт ли текущий Core такие данные и должны ли они удаляться.
- Удаление по широкому шаблону `%b2bking%` сохраняет текущие legacy storage identifiers; переименовывать их или менять cleanup на новый префикс нельзя без отдельной миграции и решения о совместимости.

**Статус:** lifecycle/uninstall parity review остаётся открытым. Код не менялся.