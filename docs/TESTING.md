# Автоматические проверки и тестовое покрытие

**Актуально на:** 2026-12-12  
**Ветка:** `main`  
**Назначение:** описание реально существующих CI workflow и границ их доказательности.

## CI workflow

**Актуальные успешные CI и tested commit:** ведутся централизованно в [CORE-PRO-PROGRESS.md](CORE-PRO-PROGRESS.md). Не фиксировать здесь отдельные run IDs: они быстро устаревают, а Runtime и Static workflows могут проверять разные commits.

- Static checks: `.github/workflows/php-lint.yml`.
- WordPress/WooCommerce runtime smoke and browser acceptance: `.github/workflows/wp-runtime-smoke.yml`.

Оба workflow запускаются на соответствующих изменениях в `main`, pull request и вручную (с учётом фильтров конкретного workflow).

### Матрица версий CI

Проверенные версии необходимо отличать от нижней границы совместимости:

| Проверка | Версии | Что подтверждает |
|---|---|---|
| Static CI | PHP 8.2, 8.3, 8.4, 8.5 | PHP syntax, PHP validation harness, JS regression tests, JS/JSX syntax, JSON syntax и bundle parity |
| Runtime smoke + Browser Acceptance | PHP 8.2 и 8.5 | Полная установка WordPress/WooCommerce, активация плагина, runtime tests, Browser Acceptance, admin-ajax, Price Storage/MyISAM, MCP Adapter и deactivation/reactivation |
| Последний подтверждённый runtime stack до расширения матрицы | WordPress 7.2, WooCommerce 11.3.2, PHP 8.2.36 | Полный Runtime #810 прошёл на этой комбинации |

Static matrix не означает, что каждый PHP release поддерживается как production minimum; она подтверждает прохождение проверок в указанных средах. Runtime matrix проверяет только PHP 8.2 и 8.5. PHP 8.3/8.4 пока входят в static matrix, а не в полный runtime.

Заголовок плагина сообщает `WC tested up to: 11.3.2`. Поле `WC requires at least: 5.0.0` пока оставлено как унаследованное значение; минимальная совместимая версия WooCommerce не подтверждена отдельным runtime-тестом. В заголовке также пока нет `Requires PHP` или `Requires at least`: минимальные версии WordPress и PHP не объявляются без тестовой матрицы для нижней границы.

### Static checks

Для каждой версии PHP в Static CI выполняются:

1. PHP syntax через `php -l` для всех отслеживаемых PHP-файлов.
2. Standalone PHP validation: `php tests/php/validation-tests.php`.
3. Все standalone JS regression tests: `node --test tests/js/*.test.js`.
4. Синтаксис отслеживаемых `.js`, `.mjs`, `.cjs` через esbuild, с поддержкой JSX.
5. JSON syntax для отслеживаемых JSON-файлов.
6. Сверка production `public.min.js` с результатом esbuild, если текущий commit не меняет исходный `public.js`; после generated-bundle commit parity проверяется обязательно.

Точный состав тестов и число assertions со временем меняются. Для числа успешных проверок использовать вывод соответствующего workflow, а не переносить число из старого запуска.

Standalone PHP harness не загружает WordPress или WooCommerce. Он использует заглушки и проверяет только изолированные валидаторы и выбранные callback/helper сценарии. Он не доказывает корректность реальной БД, REST authentication, WooCommerce hooks или storefront.

### WordPress/WooCommerce Runtime smoke

Workflow создаёт временное окружение WordPress + WooCommerce с MySQL в GitHub Actions и запускает полный сценарий на PHP 8.2 и PHP 8.5 параллельно. WordPress и WooCommerce устанавливаются как актуальные стабильные версии на момент запуска; при Runtime #810 это были WordPress 7.2 и WooCommerce 11.3.2. Локальный Docker и локальный сайт разработчика не используются. Browser acceptance запускает Playwright по всему каталогу `tests/browser/`; playwright.config.cjs ограничивает запуск одним worker, чтобы изолировать тесты от конкурирующих запросов к однопоточному PHP server в CI.

Основные сценарии, уже присутствующие в runtime suite (покрытие конкретных сценариев фиксируется в [TEST-COVERAGE-AUDIT.md](TEST-COVERAGE-AUDIT.md)):

- активация плагина рядом с WooCommerce без отдельного Core;
- активация интегрированного плагина при деактивированном/отсутствующем WooCommerce: проверка отсутствия fatal error, раннего bootstrap без WooCommerce-зависимых модулей и административного предупреждения о необходимости WooCommerce (Runtime CI #616);
- регистрация и разрешения Shopify REST routes;
- WordPress Abilities API и MCP Adapter: discovery, session и вызовы abilities;
- операции с B2B-группами, клиентами, ценами, категориями и настройками с проверкой прав и read-back;
- распространение группы на дочерние аккаунты;
- реальные WooCommerce payment/shipping filters;
- Admin Dashboard и Reports: browser checks для HTTP status, Chartist и tooltip asset responses, `window.Chartist` и отсутствия uncaught JS errors;
- WordPress profile.php и user-edit.php: проверка B2BKing global admin script/localization, SweetAlert2, Media Library и отсутствия Chartist/DataTables;
- CRM Hub на user-edit.php: переключение вкладок, сохранение заметок, загрузка файла из Media Library, сохранение связи после перезагрузки, скачивание/удаление файла и подтверждение регистрации клиента (browser acceptance в Runtime CI #638);
- Legacy WooCommerce orders и HPOS wc-orders: проверка HTTP status и отсутствия B2BKing global admin JS, Chartist и DataTables;
- Dynamic Rules: add-to-cart, classic cart update, Store API quantity callbacks, quantity metadata, Required Multiple и отдельные условия/области применения; `WC_AJAX::add_to_cart()` для variable variation проверяет оба режима Required Multiple parent minimum и JSON fragments/cart hash;
- Customer Pricing, tier quantities, duplicate cart lines, variations, CSV import/export и взаимодействие с Price Storage; Runtime CI проверяет individual tier на duplicate variation lines с Sum Up Variations включённым и выключенным (цена 100.00 против 42.50 при достижении порога);
- Price Storage migration/restore и отдельный MyISAM сценарий;
- деактивация и повторная активация плагина.

Отдельный сценарий без WooCommerce подтверждает только bootstrap/dependency guard и вывод admin notice в disposable CI. Browser acceptance проверяет Dashboard/Reports, WordPress profile/user-edit и legacy/HPOS order screens. Это подтверждает только перечисленные экраны и их asset scope, а также конкретные CRM Hub сценарии, перечисленные выше; это не является полной ручной приёмкой административного интерфейса или локального Herd.

Список выше — обзор существующих областей, а не утверждение, что каждый возможный сценарий каждой функции уже покрыт.

## Где смотреть результаты CI

Текущие успешные workflow, точные run IDs, tested commit и ограничения последнего прогона указаны в [CORE-PRO-PROGRESS.md](CORE-PRO-PROGRESS.md). Проверки по отдельным сценариям и исторические assertion counts приведены в [TEST-COVERAGE-AUDIT.md](TEST-COVERAGE-AUDIT.md). Этот документ описывает состав workflow и не дублирует меняющиеся CI-статусы.

## Что CI не доказывает

Успешный workflow подтверждает только выполненные в нём проверки. Он не означает автоматически, что:

- весь административный интерфейс прошёл ручную проверку;
- storefront корректно работает во всех браузерах и разрешениях;
- пользовательские формы и редакторы проверены end-to-end;
- внешний Shopify store подключался и обменивался реальными данными;
- все MCP сценарии проверены сторонним MCP SDK/client;
- все Store API сценарии проверены полноценным внешним HTTP-клиентом;
- WPML и любые сторонние плагины совместимы;
- checkout и платёжная операция прошли полную пользовательскую приёмку;
- миграция Price Storage проверена на production-данных;
- локальный Herd стенд проверен.

Непроверенные сценарии отмечать **NOT TESTED**, а не выводить их статус из PHP lint, статического чтения или соседнего теста.

## Связанные документы

- [Сводный технический статус](CORE-PRO-PROGRESS.md)
- [Runtime checklist](CORE-PRO-RUNTIME-CHECKLIST.md)
- [Подробный аудит покрытия](TEST-COVERAGE-AUDIT.md)
- [Подробный журнал объединения и исправлений](CORE-PRO-MERGE-AUDIT.md)
