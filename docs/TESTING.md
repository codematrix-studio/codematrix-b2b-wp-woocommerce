# Автоматические проверки и тестовое покрытие

**Актуально на:** 2026-12-06  
**Ветка:** `main`  
**Назначение:** описание реально существующих CI workflow и границ их доказательности.

## CI workflow

**Последняя общая проверка:** Runtime CI #368 ([47639912556](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47639912556)) и Static CI #1022 ([47639912499](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47639912499)) — оба SUCCESS на commit `c94dc83fa76ecc39ab787bc0734f0c807adfe8`.

- Static checks: `.github/workflows/php-lint.yml`.
- WordPress/WooCommerce runtime smoke: `.github/workflows/wp-runtime-smoke.yml`.

Оба workflow запускаются на соответствующих изменениях в `main`, pull request и вручную (с учётом фильтров конкретного workflow).

### Static checks

Workflow проверяет:

1. PHP syntax через `php -l` для отслеживаемых PHP-файлов на PHP 8.2.
2. Standalone PHP validation: `php tests/php/validation-tests.php`.
3. JS helper tests: `node --test tests/js/tiered-pricing-utils.test.js`.
4. Синтаксис отслеживаемых `.js`, `.mjs`, `.cjs` через esbuild, с поддержкой JSX.
5. JSON syntax для отслеживаемых JSON-файлов.

Точный состав тестов и число assertions со временем меняются. Для числа успешных проверок использовать вывод соответствующего workflow, а не переносить число из старого запуска.

Standalone PHP harness не загружает WordPress или WooCommerce. Он использует заглушки и проверяет только изолированные валидаторы и выбранные callback/helper сценарии. Он не доказывает корректность реальной БД, REST authentication, WooCommerce hooks или storefront.

### WordPress/WooCommerce Runtime smoke

Workflow создаёт временное окружение WordPress + WooCommerce с MySQL в GitHub Actions. Локальный Docker и локальный сайт разработчика не используются.

Основные сценарии, уже присутствующие в runtime suite (покрытие конкретных сценариев фиксируется в [TEST-COVERAGE-AUDIT.md](TEST-COVERAGE-AUDIT.md)):

- активация плагина рядом с WooCommerce без отдельного Core;
- регистрация и разрешения Shopify REST routes;
- WordPress Abilities API и MCP Adapter: discovery, session и вызовы abilities;
- операции с B2B-группами, клиентами, ценами, категориями и настройками с проверкой прав и read-back;
- распространение группы на дочерние аккаунты;
- реальные WooCommerce payment/shipping filters;
- Dynamic Rules: add-to-cart, classic cart update, Store API quantity callbacks, quantity metadata, Required Multiple и отдельные условия/области применения; WooCommerce cart API для variable variation проверяет оба режима Required Multiple parent minimum;
- Customer Pricing, tier quantities, duplicate cart lines, variations, CSV import/export и взаимодействие с Price Storage;
- Price Storage migration/restore и отдельный MyISAM сценарий;
- деактивация и повторная активация плагина.

Список выше — обзор существующих областей, а не утверждение, что каждый возможный сценарий каждой функции уже покрыт.

## Последние проверенные запуски

- **Static CI #1022:** [run 47639912499](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47639912499) — SUCCESS, commit `c94dc83fa76ecc39ab787bc0734f0c807adfe8`. PHP syntax, standalone validation, tiered-pricing Node tests, tracked JavaScript/JSX syntax and tracked JSON validation completed successfully.
- **Runtime CI #368:** [run 47639912556](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47639912556) — SUCCESS, same commit `c94dc83fa76ecc39ab787bc0734f0c807adfe8`. All workflow steps passed: WordPress/WooCommerce/plugin installation, runtime smoke, Price Storage with MyISAM postmeta, MCP Adapter HTTP transport and plugin deactivation/reactivation. Runtime smoke exercises the B2BKing quantity callback through `WC_Cart::add_to_cart()` for a variable variation with the variation-specific setting enabled and disabled; the fractional modulo tolerance boundary tests remain covered by Runtime #366.
- Assertion count for Runtime #368 is not stated because the available completed job result did not expose a final count. Runtime CI #358 ([47627283458](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47627283458)) remains the last run with a documented count: 469 PASS / 0 FAIL. Do not transfer that count to #368.

These results apply to the tested commit only. Browser acceptance and local Herd testing remain separate. Subsequent documentation-only commits trigger their own static checks; runtime is not automatically re-run for documentation-only changes.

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
