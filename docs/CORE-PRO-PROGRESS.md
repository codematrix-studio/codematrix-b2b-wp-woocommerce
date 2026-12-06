# CodeMatrix B2B — сводный статус технической подготовки Core / PRO

**Актуально на:** 2026-12-06  
**Рабочая ветка:** `main`  
**Текущий main:** HEAD ветки `main` (проверяемый commit всегда указывается рядом с конкретным CI run).  
**Последний успешный Runtime CI:** [47638685223](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47638685223) (#366), SUCCESS на commit `4b7e220744ad8815876510c44edef9d70c38b783`; runtime smoke (включая fractional modulo tolerance), Price Storage/MyISAM, MCP Adapter HTTP и deactivate/reactivate завершились успешно.  
**Последний Runtime CI с документированным числом:** #358, [47627283458](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47627283458), 469 PASS / 0 FAIL  
**Последний Static CI:** [47638685341](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47638685341) (#1014), SUCCESS на том же commit `4b7e220744ad8815876510c44edef9d70c38b783`.

## Текущий статус

Объединение Core и PRO в один самостоятельный плагин выполнено. Текущий этап — исправление ошибок, проверка интегрированных функций и устранение технических рисков. Общий числовой счётчик готовности не используется: конечный набор приёмочных сценариев ещё не зафиксирован, а статические, runtime и browser-проверки имеют разные границы.

Runtime CI #366 завершился успешно на `4b7e220744ad8815876510c44edef9d70c38b783`. Число assertions для этого запуска не фиксируется: доступный job result подтверждает успешное завершение всех шагов, но не содержит итогового счётчика. 469 PASS / 0 FAIL относится только к Runtime CI #358.

## Состояние по областям

| Область | Подтверждено | Остаётся |
|---|---|---|
| **Dynamic Rules / quantity** | Runtime assertions для add-to-cart, classic cart update, Store API quantity callbacks, fractional metadata, Required Multiple, product/category/tag scopes, multi-product и variation-specific aggregation, duplicate cart lines и границ условий; подробности — в coverage audit. | AJAX variation add-to-cart; end-to-end AJAX variation add-to-cart; floating-point min/max/step alignment boundaries; end-to-end variation quantity flow через classic cart и Store API; браузерная проверка. |
| **Customer Pricing** | Индивидуальные цены и tiers, Sum Up Variations, duplicate lines, regular/sale modes, Dynamic Rules precedence, Price Storage, CRM AJAX, CSV handlers и native WooCommerce importer — конкретные CI runs перечислены в coverage audit. | Реальный browser storefront/admin acceptance; Save All concurrency; большие и многоэтапные CSV; SKU conflicts; внешние интеграции. |
| **Group Rules** | Evaluator, order lifecycle, periodic batch, daily throttle и parent/subaccount order aggregation покрыты runtime CI. | Browser editor; полная HPOS/classic matrix; persistent object cache и дополнительные lifecycle-сценарии. |
| **Bulk-order** | Fractional-safe quantity aggregation и decimal tier thresholds в source и minified JS; Static CI #978. | Browser interaction и реальный storefront пересчёт tier price. |
| **Price Storage** | Disposable runtime migration/restore, MyISAM, Customer Pricing bridge и обновления при активном storage покрыты указанными CI. | Production migration, длительная фоновая обработка и конкурентная нагрузка на реальной БД. |
| **Registration Files / checkout** | Статический аудит хранения, доступа, migration и checkout persistence; отдельные исправления документированы в профильных аудитах. | Runtime upload/download/migration, live checkout, Blocks и subaccount browser acceptance. |
| **Core/PRO bootstrap, admin** | Удалена отдельная Core dependency; runtime activation/reactivation и ряд административных интеграций проверены в CI. | Полный browser admin acceptance, WooCommerce-off/third-party plugin matrix и локальный Herd. |
| **MCP / Shopify** | Избранные REST permissions, Abilities API, MCP Adapter transport и WooCommerce operations покрыты runtime. | Живой Shopify account; сторонний MCP SDK/client compatibility; полный набор mutating abilities и внешние интеграции. |

## Ближайшая последовательность

1. Закрыть оставшиеся Dynamic Rules variation/AJAX и floating-point сценарии.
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
