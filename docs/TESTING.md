# Автоматические проверки и тестовое покрытие

Документ описывает фактически настроенные проверки репозитория. Актуальный сводный статус технической подготовки Core / PRO и перечень незакрытых приёмочных сценариев ведутся в [CORE-PRO-PROGRESS.md](CORE-PRO-PROGRESS.md). Подробные результаты отдельных проверок — в [CORE-PRO-MERGE-AUDIT.md](CORE-PRO-MERGE-AUDIT.md) и [CORE-PRO-RUNTIME-CHECKLIST.md](CORE-PRO-RUNTIME-CHECKLIST.md).

## CI workflows

- Static checks: `.github/workflows/php-lint.yml`
- WordPress/WooCommerce runtime smoke: `.github/workflows/wp-runtime-smoke.yml`

Проверки запускаются при push в `main`, для pull request и вручную. Runtime workflow использует одноразовое окружение GitHub Actions с MySQL; он не требует Docker или локального Herd.

### Static checks

Workflow проверяет:

1. Синтаксис всех отслеживаемых PHP-файлов командой `php -l` на PHP 8.2.
2. Автономные PHP validation tests: `php tests/php/validation-tests.php`.
3. JavaScript helper tests: `node --test tests/js/tiered-pricing-utils.test.js`.
4. Синтаксис отслеживаемых `.js`, `.mjs` и `.cjs` через esbuild (с поддержкой JSX).
5. Синтаксис отслеживаемых JSON-файлов.

Последний подтверждённый результат на 2026-12-06:

- Static CI #978 — [SUCCESS](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47627884758).
- 95 PHP validation tests и 4 JavaScript helper tests прошли; все проверяемые JavaScript-файлы прошли syntax checks.
- Проверенный code/test commit: `8b003aafa316a6f67386ce3fc47712a12e05a4f2`.
- Последующие коммиты `df4019c`, `462b81c` и `c7ac9db` обновляли документацию и также прошли Static CI.

PHP validation harness работает автономно с WordPress stubs: он не загружает полноценный WordPress или WooCommerce. Он покрывает выбранные валидаторы, capability callbacks и отдельные helpers сохранения данных, включая проверки MCP/Shopify REST, customer pricing, category visibility и синхронизации ролей. Точный состав тестов определяется текущим файлом `tests/php/validation-tests.php`, а не историческими числами из старых записей.

JavaScript tests покрывают общий helper ступенчатых цен: разбор дробных количеств, суммирование, диапазоны, min/step alignment и согласованность исходного и поставляемого minified storefront script.

### WordPress/WooCommerce runtime smoke

Workflow `wp-runtime-smoke.yml` устанавливает одноразовые WordPress и WooCommerce в CI и выполняет интеграционные сценарии из `tests/runtime/`.

Основные области покрытия:

- активация плагина рядом с WooCommerce, bootstrap и регистрация REST routes;
- доступ к REST/MCP endpoints и отказ анонимным пользователям или пользователям без нужных capabilities;
- работа B2B groups, group prices, customer-specific prices и propagation на subaccounts;
- Dynamic Rules: создание, включение, отключение, удаление и проверки quantity validators;
- WooCommerce cart, payment gateways и shipping filters в тестовых сценариях;
- дробные min/max/step и Required Multiple значения, duplicate cart lines и variation scopes;
- Customer Pricing, CSV handlers и Price Storage bridge, включая native WooCommerce CSV importer;
- деактивация и повторная активация плагина.

Последний подтверждённый runtime результат на 2026-12-06:

- Runtime CI #358 — [SUCCESS](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47627283458), 469 PASS / 0 FAIL.
- Static CI #978 — [SUCCESS](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47627884758).
- Runtime #358 покрывает конкретные интеграционные assertions, перечисленные в журнале; это не полная браузерная приёмка продукта.

## Что CI не подтверждает

Зелёный CI не доказывает полную готовность плагина к релизу. В частности, автоматические проверки не заменяют:

- установку и проверку текущего архива на локальном WordPress + WooCommerce;
- ручную проверку административных экранов, storefront, checkout и платёжных сценариев в браузере;
- проверку hover, таблиц цен, переключения вариаций и динамического пересчёта корзины;
- полный browser flow CRM/modal Save, Save All, delete и CSV upload/download;
- нагрузочные и конкурентные проверки больших CSV, SKU conflicts и длительной фоновой миграции Price Storage;
- матрицу совместимости HPOS/classic, persistent object cache, WPML и сторонних плагинов;
- реальные внешние сетевые интеграции, credentials и production database.

Для каждого ручного сценария в [runtime checklist](CORE-PRO-RUNTIME-CHECKLIST.md) необходимо фиксировать `PASS`, `FAIL` или `NOT TESTED`, commit и конфигурацию среды. Не отмечать сценарий пройденным только на основании похожего CI smoke test.

## Правило актуализации

При изменении workflow, тестового harness или состава assertions обновлять этот документ вместе с кодом. Текущие CI run IDs, количество assertions и открытые приёмочные сценарии должны совпадать с последними подтверждёнными запусками и сводкой [CORE-PRO-PROGRESS.md](CORE-PRO-PROGRESS.md). Исторические результаты не выдавать за текущую базовую линию.
