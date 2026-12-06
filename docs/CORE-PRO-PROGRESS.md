# CodeMatrix B2B — сводный статус технической подготовки Core / PRO

**Актуально на:** 2026-12-06  
**Рабочая ветка:** `main`. Последние успешные CI ниже относятся к указанному тестированному commit, а не автоматически к текущему HEAD.  
**Последний успешный Runtime CI:** [47678263605](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47678263605) (#448), SUCCESS на commit `10d28d946058e1f0f75e94939ec7163951e5a369`. Все runtime steps прошли: WordPress/WooCommerce smoke, Dynamic Rules bootstrap assertions, Price Storage на MyISAM, MCP Adapter HTTP transport и deactivate/reactivate. Runtime #447 на предыдущем тестовом commit завершился ошибкой только потому, что новый Dynamic Rules bootstrap test выполнялся в специальном `B2BKING_PRICE_STORAGE_ONLY=1` режиме, где helper намеренно не загружается; тест ограничен обычным bootstrap-прогоном, после чего #448 прошёл полностью.  
**Последний Runtime CI с подсчётом логов:** #406, [47661897250](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47661897250), 500 PASS / 0 FAIL по строкам workflow log (runtime smoke, Offer Details stock boundary, MyISAM, MCP transport и reactivation; не отдельный счётчик одного сценария)  
**Static CI на runtime source commit:** [47678263620](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47678263620) (#1205), SUCCESS на commit `10d28d946058e1f0f75e94939ec7163951e5a369`.

Legacy-path shim-файлы временно удалялись коммитами `dd410b2` и `b287763`; на этом промежуточном состоянии пользователь сообщил о поверхностном переключении по стенду без замеченных визуальных поломок. Старые пути восстановлены корректными shim-файлами в коммитах `f715442` и `63acebe`; они подключают актуальные канонические реализации. После восстановления выполнены Runtime CI #446 и Static CI #1191 на commit `652af6995c37f2da0ac07f21d5281df7a6d5783e` — оба SUCCESS. Повторная ручная browser-проверка после восстановления не проводилась.

## Текущий статус

Объединение Core и PRO в один самостоятельный плагин выполнено. Текущий этап — исправление ошибок, проверка интегрированных функций и устранение технических рисков. Общий числовой счётчик готовности не используется: конечный набор приёмочных сценариев ещё не зафиксирован, а статические, runtime и browser-проверки имеют разные границы.

## Приоритет текущей работы

Сначала выполняется разбор существующего исходного кода и исправление подтверждённых дефектов продукта. Не расширять тестовую матрицу ради количества; добавлять только точечные regression checks для подтверждённых исправлений. После исправлений — необходимые проверки изменённых сценариев.

В рамках текущего прохода:
- добавлена проверка фактической регистрации Dynamic Rules quantity callbacks при обычном WordPress/WooCommerce bootstrap: проверяются `woocommerce_add_to_cart_validation`, `woocommerce_update_cart_validation`, Store API quantity validation, quantity input, variation и Required Multiple normalization. Это regression assertion на hooks, не исправление подтверждённого дефекта production callback. Runtime #448 и Static #1205 прошли на commit `10d28d946058e1f0f75e94939ec7163951e5a369`; real admin-ajax HTTP/network flow и browser interaction остаются NOT TESTED;
- восстановлены compatibility-shim файлы `admin/class-b2king-admin.php` и `public/class-b2king-dynamic-rules.php`; каждый старый путь подключает соответствующий канонический файл `class-b2bking-*.php` через `require_once`. Внешние потребители старых путей в доступном репозитории не обнаружены, но сторонние установки недоступны для проверки. Точечная проверка содержимого и путей выполнена; Runtime CI #446 и Static CI #1191 после восстановления прошли на commit `652af6995c37f2da0ac07f21d5281df7a6d5783e`; ручная browser-проверка остаётся NOT TESTED;
- исправлен расчёт максимальных значений трёх Chartist-графиков и закреплён порядок загрузки Chartist/tooltip;
- исправлена очистка legacy activation options при uninstall: общий префикс `pluginactivation_` больше не удаляется без привязки к email и ключу B2BKing.
- uninstall теперь удаляет записи собственных CPT во всех стандартных статусах, а не только опубликованные.

- исправлено удаление Registration Files из CRM: общий attachment ID не удаляется, пока на него остаются ссылки из других профилей или Purchase Order.
- закрыт legacy migration edge case, когда один attachment ID одновременно используется регистрационным полем и Purchase Order: миграция сохраняет оба назначения и shared-доступ для PO.
- добавлена и успешно выполнена runtime-проверка variation-specific min/max: две строки одной вариации суммируются, sibling variation, parent line и unrelated product исключаются; дробные min/max `2.25` / `10.75` при step `0.25` подтверждены Runtime CI #386. Browser-проверка поля количества остаётся NOT TESTED.
- в той же вариационной ветке проверены decimal floating-point границы: `0.30000000000000004` и `0.8999999999999999` при step `0.1` корректно нормализуются к математическим границам `0.3` / `0.9`; невыравненные `0.31` / `0.89` округляются внутрь допустимого диапазона до `0.4` / `0.8`. Runtime CI #387 и Static CI #1067 прошли.
- исправлен дефект variation-specific min/max: при выравнивании максимума обработчик больше не перезаписывает `input_value` максимальным количеством. При наличии minimum начальное значение остаётся на выровненном minimum; при одном maximum сохраняется исходное значение WooCommerce. Регрессии подтверждены Runtime CI #389 и Static CI #1072.
- исправлена потеря дробной части порогов Dynamic Rules Minimum/Maximum Order: десять сравнений больше не приводят `$howmuch` через `intval()`. Добавлены проверки дробного количества `5.2` против min/max `5.5` и `5.1` для cart total и product/category/tag scopes. Runtime CI #393: 494 PASS / 0 FAIL; Static CI #1084 прошёл.
- исправлена потеря дробных порогов в условиях Dynamic Rules: 405 сравнений quantity-агрегатов (`cart_contents_count`, item/product/category quantity и суммарные количества) больше не усекают threshold через `intval()`. Required Multiple runtime fixture с двумя строками 2.1 + 3.1 проверяет equal 5.2, greater 5.1/5.2 и smaller 5.3/5.2. Runtime CI #396: 494 PASS / 0 FAIL; Static CI #1091 прошёл.
- исправлено усечение дробных денежных порогов Dynamic Rules: 39 сравнений сумм/стоимостей переведены с `intval()` на `floatval()`, ещё три сравнения отфильтрованного количества также сохраняют дробную часть. Runtime-проверка Discount Everywhere: корзина 100.00 проходит `cart_total_value smaller 100.50`. Runtime CI #398: 494 PASS / 0 FAIL; Static CI #1096 прошёл. Оставшиеся 14 `intval($condition_details[2])` — проверки значения на ноль, не сравнительные пороги.
- исправлена потеря дробного количества в public quantity inputs: theme Riode stepper, bulk-order min/max enforcement, проверка нулевого количества перед add-to-cart, cream multiselect и суммирование выбранных количеств теперь используют `parseFloat()`; изменены исходный `public.js` и production `public.min.js`. Настройка `force_step_1` намеренно оставлена целочисленной. Static CI #1106 прошёл; browser-проверка реальных тем и bulk-order form остаётся NOT TESTED.
- исправлена потеря дробного количества при загрузке CSV Quick Order: проверка нулевого количества и аргумент `WC()->cart->add_to_cart()` используют `floatval()`. Runtime fixture загружает CSV с SKU и количеством `2.5`, вызывает `B2bking_Public::b2bking_handle_file_upload()` и подтверждает `2.5` в корзине. Runtime CI #404: 497 PASS / 0 FAIL; Static CI #1114 прошёл. Это in-process runtime-проверка обработчика, не браузерная проверка загрузки файла.
- исправлена проверка складских остатков в Offer Details: количество из `b2bking_offer_details` теперь приводится через `floatval()`, поэтому предложение на 2.5 единицы при остатке 2 корректно помечается как `Insufficient stock`. Runtime fixture создаёт товар с управляемым остатком 2 и предложение 2.5, затем вызывает реальный shortcode рендеринга и проверяет предупреждение. Runtime CI #406: 500 PASS / 0 FAIL; Static CI #1119 прошёл. Проверка рендеринга выполнена в WordPress runtime, не в браузере.
- Registration Files migration cleanup дополнена проверкой animated video/poster companions; shared thumbnail теперь исключается из ручной очистки, если на него ссылается другое вложение. Это сохраняет файлы, которые WordPress сам намеренно не удаляет. Runtime CI #429 и Static CI #1170 прошли.
- исправлен Price Storage migration edge case: пустое legacy meta-значение теперь очищает соответствующую непустую ячейку оптимизированной таблицы до удаления legacy meta. Ранее условие пропускало очистку, после чего stale price мог снова стать видимым. Добавлен runtime regression с существующим table value `33.00` и пустым legacy meta; Runtime CI #427 и Static CI #1168 прошли.
- уточнена семантика MCP `get-payment-shipping-methods`: поле `allowed` сообщает только ограничение B2BKing для аудитории; фактическая доступность shipping method дополнительно зависит от зоны конкретного покупателя и проверяется на checkout. Сам API перечисляет настроенные экземпляры зон и без адреса не может определить зону покупателя. Static CI #1178 прошёл; Runtime CI для этого commit ещё выполняется.
- исправлен fail-open при удалении Registration Files: SQL-ошибки в проверках ссылок пользовательских полей, customer meta, classic PO и HPOS теперь запрещают физическое удаление файла; migration batch/shared-attachment SQL errors также останавливают текущий проход, не завершая миграцию преждевременно. Fault-injection подтверждён Runtime CI #437/#440, Static #1182/#1185; interrupted staging + write failure сохраняет исходный файл, Runtime #445 / Static #1190.
- проверены MCP write failure paths: injected failure в обновлении registration field и registration role восстанавливает предыдущие значения; failure credit-limit после создания group возвращает `group_id` и явную partial-persistence ошибку. Custom `b2bking_backend_capability_needed` проверен для Shopify REST. Runtime #441/#444/#446 и Static #1186/#1189/#1191 прошли.
- исправлен текст ошибки Price Storage: при уже начавшейся/активной миграции интерфейс больше не утверждает, что ничего не изменилось; сообщение объясняет, что часть цен могла быть перемещена и остаётся доступной через compatibility layer. Runtime CI #432 и Static CI #1173 прошли; browser visual acceptance остаётся NOT TESTED.
- исправлен сценарий анонимной защищённой загрузки: если browser-session cookie не удалось установить, защищённый файл удаляется и возвращается `WP_Error`, вместо создания файла, который пользователь не сможет забрать при следующем запросе; `setcookie()` теперь проверяется по результату;
- исправлена ошибка checkout UI: при JSON-ошибке, некорректном ID или сетевом сбое загрузки кнопка Place order снова разблокируется; удалён недостижимый `wp_die()` после `wp_send_json_error()` в checkout upload handler. Runtime CI #420/#423 и Static CI #1159/#1162 прошли на соответствующих commits; browser acceptance остаётся NOT TESTED.
- удалён недостижимый `exit()` после `wp_send_json_error()` в quote upload handler: JSON error sender уже завершает AJAX request; Runtime CI #419 и Static CI #1152 прошли на одном текущем HEAD `f3addcf109cc6d28fad70f07fb6eb6b4eeead399`.
- закрыт fail-open fallback в Registration Files: при включённой защите недоступность storage/key/backend, недостаток места, лимит pure-PHP backend, нестандартные overrides или ошибка создания защищённой копии теперь приводят к `WP_Error`, а не к публичному Media Library attachment. Checkout AJAX больше не обходит защищённое хранилище при отсутствии контекста загрузки. Явный opt-out через `b2bking_protect_registration_files = false` сохранён. Изменения: `7ec895a`, `418175e`. Автоматизированный runtime regression для malformed upload и opt-out прошёл в CI #418; реальные HTTP upload/download, fault injection backend/storage/encryption и browser acceptance ещё не выполнены; см. §64 runtime checklist. Дополнительно исправлена передача ошибок в quote и checkout frontend: JSON/network failures не принимаются за file URL/ID, quote request не отправляется после неудачной загрузки, checkout cookie создаётся только при положительном ID. Дополнительно регистрационная форма проверяет готовность защищённого хранилища до создания пользователя; непредвиденный post-registration upload failure выводится через WooCommerce error notice. Browser acceptance остаётся NOT TESTED.

Нейминг и массовое переименование остаются отложенными до завершения технической подготовки.

## Состояние по областям

| Область | Подтверждено | Остаётся |
|---|---|---|
| **Dynamic Rules / quantity** | Runtime bootstrap подтвердил регистрацию production quantity callbacks для add-to-cart, classic cart update, Store API, quantity input, variation и Required Multiple; `WC_AJAX::add_to_cart()` handler проверен для variable variation в обоих режимах parent minimum с проверкой JSON fragments/cart hash и количества в корзине; fractional min/max thresholds проверены для cart total и product/category/tag scopes; simple-product и variation min/max/step decimal alignment проверены. | Реальный HTTP admin-ajax/network request; browser interaction; end-to-end variation quantity flow через classic cart и Store API. |
| **Customer Pricing** | Индивидуальные цены и tiers, Sum Up Variations, duplicate lines, regular/sale modes, Dynamic Rules precedence, Price Storage, CRM AJAX, CSV handlers и native WooCommerce importer — конкретные CI runs перечислены в coverage audit. | Реальный browser storefront/admin acceptance; Save All concurrency; большие и многоэтапные CSV; SKU conflicts; внешние интеграции. |
| **Group Rules** | Evaluator, order lifecycle, periodic batch, daily throttle и parent/subaccount order aggregation покрыты runtime CI. | Browser editor; полная HPOS/classic matrix; persistent object cache и дополнительные lifecycle-сценарии. |
| **Bulk-order** | Fractional-safe quantity aggregation и decimal tier thresholds в source и minified JS; Static CI #978. | Browser interaction и реальный storefront пересчёт tier price. |
| **Price Storage** | Disposable runtime migration/restore, MyISAM, Customer Pricing bridge и обновления при активном storage покрыты указанными CI. | Production migration, длительная фоновая обработка и конкурентная нагрузка на реальной БД. |
| **Registration Files / checkout** | Fail-closed storage; quote/checkout error propagation; registration preflight and user notice; runtime regression for malformed upload (no Media Library fallback) and explicit opt-out. | Successful real upload/download, encryption/write failure injection, migration, live checkout/quote/registration, Blocks and subaccount browser acceptance. |
| **Core/PRO bootstrap, admin** | Удалена отдельная Core dependency; runtime activation/reactivation и ряд административных интеграций проверены в CI. Историческое поверхностное наблюдение было сделано только на промежуточном состоянии без legacy-path shim и не считается проверкой текущего `main`; после восстановления shim ручная browser-проверка остаётся NOT TESTED. | Полный browser admin acceptance, WooCommerce-off/third-party plugin matrix и воспроизводимая локальная приёмка с зафиксированными версиями/commit. |
| **MCP / Shopify** | Избранные REST permissions, Abilities API, MCP Adapter transport и WooCommerce operations покрыты runtime. | Живой Shopify account; сторонний MCP SDK/client compatibility; полный набор mutating abilities и внешние интеграции. |

## Ближайшая последовательность

1. Проверить Dynamic Rules admin-ajax через реальный HTTP/network request; затем выполнить browser variation сценарии. Bootstrap-time callback registration теперь подтверждена Runtime #448.
2. Выполнить отдельную browser-приёмку Dynamic Rules editor, product page, cart и checkout.
3. Продолжить закрытие Customer Pricing, Group Rules, checkout и admin UI пробелов.
4. Провести локальную проверку на Herd и совместимость на согласованных версиях WordPress/WooCommerce.
5. После завершения технических блоков — очистка зависимостей, JavaScript modernization, стабилизация.
6. Только затем возвращаться к неймингу и подготовке релиза.

## Правила статуса

- PASS ставится только после успешного соответствующего workflow/assertion.
- Static analysis, runtime integration, network test, browser test и local acceptance учитываются раздельно.
- Не проверенный сценарий обозначается **NOT TESTED**.
- Успех соседнего сценария не закрывает непроверенный путь.
- Документированные подробности CI и assertions находятся в [TEST-COVERAGE-AUDIT.md](TEST-COVERAGE-AUDIT.md) и [TESTING.md](TESTING.md).
- Подробная история исправлений — в [CORE-PRO-MERGE-AUDIT.md](CORE-PRO-MERGE-AUDIT.md). Этот файл является текущей сводкой и не дублирует хронологический журнал.

## Связанные документы

- [Индекс документации](DOCS-INDEX.md)
- [Runtime checklist](CORE-PRO-RUNTIME-CHECKLIST.md)
- [Coverage audit](TEST-COVERAGE-AUDIT.md)
- [Testing guide](TESTING.md)
- [Merge audit](CORE-PRO-MERGE-AUDIT.md)
