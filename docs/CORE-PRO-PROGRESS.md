# CodeMatrix B2B — сводный статус технической подготовки Core / PRO

Дата актуализации: 2026-12-06  
Рабочая ветка: `main`  
Последний проверенный main commit: `da3440327c6f68350457f6de26723fb0bbe9091a`  
Последний подтверждённый code/test commit в сводке: `8b003aafa316a6f67386ce3fc47712a12e05a4f2`  
Основной журнал: [CORE-PRO-MERGE-AUDIT.md](CORE-PRO-MERGE-AUDIT.md)  
Индекс документации: [DOCS-INDEX.md](DOCS-INDEX.md)

## Текущий статус

Точный общий счётчик закрытых пунктов и остаточных работ не публикуется: аудит и runtime-проверки ведутся разными сериями, а полный конечный перечень приёмочных сценариев ещё не зафиксирован. Исторические записи ниже сохранены как журнал, а не как текущая оценка готовности.

Последние доступные CI:
- Static CI run [47629620223](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47629620223) — SUCCESS на текущем main commit.
- Runtime CI run [47627778748](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47627778748) — SUCCESS на code/test commit `9757ff744cb1f8793661de3a9c7e74a25c8c680f`; число assertions для этого запуска не подтверждено.
- Последний runtime run с документированным числом: #358, [47627283458](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47627283458), 469 PASS / 0 FAIL.

## Области и границы покрытия

# CodeMatrix B2B — сводный статус технической подготовки Core / PRO

Дата актуализации: 2026-12-06  
Рабочая ветка: `main`  
Последний подтверждённый code/test commit: `8b003aafa316a6f67386ce3fc47712a12e05a4f2`  
Основной журнал: `docs/CORE-PRO-MERGE-AUDIT.md`

## Текущий статус

Точный общий счётчик закрытых пунктов и остаточных работ не публикуется: аудит и runtime-проверки ведутся разными сериями, а полный конечный перечень приёмочных сценариев ещё не зафиксирован. Старое значение «90» не является актуальным итогом и удалено из текущей сводки. Исторические записи ниже сохранены как журнал, а не как текущая оценка готовности.

| Блок | Подтверждено | Остаётся |
|---|---|---|
| **Customer Pricing** | Расчёт индивидуальных цен и tiers, duplicate cart lines, Sum Up Variations, frontend quantity map, active-price-under-range, regular-only/sale-only/regular+sale ветви, Dynamic Rules precedence/conditions; Price Storage read/write/delete/restore; variation tax context; дробные диапазоны; CRM/modal AJAX save/clear и capability denial; custom CSV import/export; native WooCommerce CSV importer по product ID/SKU, очистка пустыми ячейками, active Price Storage и variation ID/SKU, discount reference в tier table, стабильный контракт quantity filter для duplicate simple lines и Sum Up Variations (variation + parent cart lines), native importer variation ID/SKU при активном Price Storage с reverse restore — Runtime CI #307, #315–#321, #323–#327, #331, #334, #339–#343, #346–#358 | Browser storefront hover/table/cart display and variation switching; browser CRM/modal Save/Save All/delete and CSV upload/download; Save All concurrency; SKU conflict, large and multi-batch CSV; full real-browser acceptance |
| **Group Rules** | Evaluator, order-status hook, periodic batch/daily throttle, parent + subaccount order aggregation — Runtime CI #308–#309 | Browser editor flow; полная HPOS/classic matrix; persistent object cache и дополнительные lifecycle-сценарии |
| **Bulk-order** | Аддитивный расчёт количества в обоих JS-проходах; fractional-safe form/cart/variation summation, decimal tier thresholds и stock-limit quantity — Static CI #978 (95 PHP validations + 4 JS tests) | Реальное browser interaction и пересчёт tier price на странице |
| **Price Storage** | Статический аудит и disposable runtime проверки migration/restore, MyISAM, Customer Pricing bridge и изменений при STATE_ACTIVE | Production migration не выполнялась; не проверены длительная фоновая обработка и конкурентная нагрузка на реальной БД |
| **Registration Files** | Статическая проверка защищённой загрузки, доступа, CRM, shared URL и миграции | Runtime upload/download/migration; отдельное решение по общему legacy attachment ID |
| **Early Access / Core-PRO bootstrap** | Статический аудит feature toggles, feedback endpoint, nonce/capability, bootstrap и регистрации Shopify REST routes | Runtime toggle/feedback, duplicate-plugin, WooCommerce-off и полный REST/browser smoke |
| **Общая приёмка** | Автоматические Static/Runtime CI на disposable WordPress/WooCommerce fixtures | Локальный Herd и ручная браузерная приёмка не заменяются CI; WPML, сторонние плагины, checkout/admin UI и внешние сетевые сценарии требуют отдельных проверок |

## Последняя подтверждённая проверка

- **Static CI #978** — [run 47627884758](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47627884758), SUCCESS: 95 PHP validation tests passed, 4 JS helper tests passed, all tracked JS syntax checks passed.
- **WordPress/WooCommerce Runtime CI #358** — [run 47627283458](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47627283458), SUCCESS; 469 PASS / 0 FAIL.
- Commits `fa7666113c9b36407e232eabcbbc31d784494710` through `8b003aafa316a6f67386ce3fc47712a12e05a4f2` added shared `sumQuantities()` and replaced integer truncation in bulk-order form/cart/sum-up quantity calculations and decimal tier thresholds. Both source and minified storefront scripts were updated; JS tests cover fractional summation and verify both shipped scripts use the helper.
- Runtime CI #358/#355/#351 continue to cover PHP quantity-filter, Price Storage importer and cart aggregation scenarios. Browser storefront/admin acceptance remains separate.

## Активные приёмочные блоки

1. **Customer Pricing storefront:** реальный hover, таблица ступенчатых цен, переключение вариаций, активная цена под таблицей, корзина и изменение количества.
2. **Customer Pricing admin:** браузерные CRM/modal Save, Save All, удаление, CSV upload/download и конкурентные запросы.
3. **CSV edge cases:** конфликт SKU, большие файлы, многоэтапная загрузка; native importer variation ID/SKU уже покрыт #348.
4. **Group Rules:** browser editor, HPOS/classic, persistent object cache.
5. **Общая приёмка:** checkout/payment gateways, registration persistence, WPML, admin assets, внешние Store API/MCP запросы и локальный Herd.

Успешный smoke test закрывает только конкретные assertions, перечисленные в журнале. Он не означает полную готовность блока или продукта к релизу.

## Правила ведения счётчика

- Закрытый пункт увеличивает «Закрытые» только после проверки изменения и синхронизации документации.
- Подтверждённая проблема, требующая исправления, получает отдельную запись и учитывается как открытая.
- Новая находка не маскируется внутри старого пункта: добавляется отдельной строкой/подпунктом с собственным статусом.
- Runtime-проверка отмечается отдельно от статического аудита. Статически закрытый пункт не считается runtime-проверенным автоматически.
- После завершения текущего блока составляется следующий конечный список работ. До этого «сколько осталось всего» не заявляется как точное число.
- Нейминг и массовое переименование не входят в текущий технический счётчик: они остаются отложенными до завершения технической подготовки.

## История счётчика

| Дата | Закрыто | Активно | Открытые подтверждённые дефекты | Примечание |
|---|---:|---:|---:|---|
| 2026-12-04 | 15 | 1 | 0 | Добавлен §17.15: выровнен учёт дочерних заказов между HPOS/classic и индексом |
| 2026-12-04 | 16 | 1 | 0 | Добавлен §17.16: календарные периоды и расчёты дат переведены на timezone WordPress |
| 2026-12-04 | 17 | 1 | 0 | Добавлен §17.17: окно построения дневного индекса ограничено ровно 800 календарными датами |
| 2026-12-04 | 18 | 1 | 0 | Добавлен §17.18: исправлены нулевые пороги, between и семантика legacy total-spent |
| 2026-12-04 | 19 | 1 | 0 | Добавлен §17.19: legacy fallback ограничен точно представимыми операторами |
| 2026-12-04 | 20 | 1 | 0 | Добавлен §17.20: legacy-фильтры списка синхронизированы с evaluator |
| 2026-12-04 | 21 | 1 | 0 | Добавлен §17.21: проверены даты первой/последней покупки и null guard |
| 2026-12-04 | 22 | 1 | 0 | Добавлен §17.22: исправлен previous year и timezone в legacy monthly/yearly fallback |
| 2026-12-04 | 23 | 1 | 0 | Добавлен §17.23: предпросмотр сумм использует валюту магазина |
| 2026-12-04 | 24 | 1 | 0 | Добавлен §17.24: количество заказов и дни требуют целочисленных порогов |
| 2026-12-04 | 25 | 1 | 0 | Добавлен §17.25: подтверждён порядок загрузки PRO и снятия legacy status hooks |
| 2026-12-04 | 26 | 1 | 0 | Добавлен §17.26: удалён повторно вставленный хвост Group Rules класса |
| 2026-12-04 | 27 | 1 | 0 | Добавлен §17.27: all-time Total Spent выровнен с WooCommerce paid statuses и legacy filters |
| 2026-12-04 | 28 | 1 | 0 | Добавлен §17.28: после прямого изменения menu_order очищается WordPress post/query cache |
| 2026-12-04 | 29 | 1 | 0 | Добавлен §17.29: multiple_options сохраняется в legacy-совместимом формате и читается как массив/строка |
| 2026-12-04 | 30 | 1 | 0 | Добавлен §17.30: индекс Group Rules инвалидируется по lifecycle hooks WooCommerce |
| 2026-12-04 | 31 | 1 | 0 | Добавлен §17.31: legacy monthly/yearly fallback использует общий source-group resolver |
| 2026-12-04 | 32 | 1 | 0 | Добавлен §17.32: версия order index и cache keys принудительно мигрируют прежние данные |
| 2026-12-04 | 33 | 1 | 0 | Добавлен §17.33: список правил распознаёт числовые legacy target group ID |
| 2026-12-04 | 34 | 1 | 0 | Добавлен §17.34: версия и transient keys учитывают parent-account equivalence scope |
| 2026-12-04 | 35 | 1 | 0 | Добавлен §17.35: построение дневного индекса выполняется пакетами по 200 заказов |
| 2026-12-04 | 36 | 1 | 0 | Добавлен §17.36: lifecycle hooks совместимы с WooCommerce 5–7 и HPOS/CPT |
| 2026-12-04 | 37 | 1 | 0 | §17.37: завершена сверка legacy condition/operator compatibility; начат Registration Files (§17.38) |
| 2026-12-04 | 38 | 1 | 0 | §17.39: завершён статический аудит Registration Files; один пограничный сценарий остаётся открытым |
| 2026-12-04 | 39 | 1 | 0 | §17.40: добавлен полный schema preflight Price Storage |
| 2026-12-04 | 40 | 1 | 0 | §17.41: исправлен lifecycle Action Scheduler watchdog |
| 2026-12-04 | 41 | 1 | 0 | §17.42: preflight прекращается при SQL-ошибке проверки таблицы |
| 2026-12-04 | 42 | 1 | 0 | §17.43: согласованы сохранение job и переключение storage state |
| 2026-12-04 | 43 | 1 | 0 | §17.44: watchdog восстанавливает terminal state после неудачного CAS |
| 2026-12-04 | 44 | 1 | 0 | §17.45: пустой legacy meta больше не очищает непустое optimized значение при гонке |
| 2026-12-04 | 45 | 1 | 0 | §17.46: WP-CLI проверяет фактический результат pause/resume/recheck |
| 2026-12-04 | 46 | 1 | 0 | §17.47: поиск по ID срабатывает только для полностью числового запроса |
| 2026-12-04 | 47 | 1 | 0 | §17.48: terminal job больше не вызывает бесконечный цикл WP-CLI |
| 2026-12-04 | 48 | 1 | 0 | §17.49: malformed lock option может быть безопасно перехвачен |
| 2026-12-04 | 49 | 1 | 0 | §17.50: background mode подтверждается реальными scheduled actions |
| 2026-12-04 | 50 | 1 | 0 | §17.51: статический аудит Price Storage закрыт; следующий блок Customer Pricing |
| 2026-12-04 | 51 | 1 | 0 | §17.52: исправлен ID-поиск в legacy Customer Pricing mode |
| 2026-12-04 | 52 | 1 | 0 | §17.53: canonical customer price write подтверждается до удаления legacy key |
| 2026-12-04 | 53 | 1 | 0 | §17.54: bulk-save ждёт завершения всех AJAX запросов |
| 2026-12-04 | 54 | 1 | 0 | §17.55: запрещены дублирующиеся tier quantities |
| 2026-12-04 | 55 | 1 | 0 | §17.56: tier validation синхронизирована с percentage/flat mode |
| 2026-12-04 | 56 | 1 | 0 | §17.57: tier labels, positive min и SQL null guards синхронизированы |
| 2026-12-04 | 57 | 1 | 0 | §17.58: локализованная tier label нормализована |
| 2026-12-04 | 58 | 1 | 0 | §17.59: обработаны ошибки и устаревшие ответы CRM search |
| 2026-12-04 | 59 | 1 | 0 | §17.60: частично заполненные tiers доходят до server validation |
| 2026-12-04 | 60 | 1 | 0 | §17.61: caches очищаются и после частично неудачного save |
| 2026-12-04 | 61 | 1 | 0 | §17.62: tier parser фильтрует malformed/imported значения |
| 2026-12-04 | 62 | 1 | 0 | §17.63: некорректные tiers больше не блокируют dynamic tier fallback |
| 2026-12-04 | 63 | 1 | 0 | §17.64: product lists безопасно обрабатывают SQL null results |
| 2026-12-04 | 64 | 1 | 0 | §17.65: numeric legacy login suffix теперь имеет fallback к login lookup; collision отмечена как edge case |
| 2026-12-04 | 65 | 1 | 0 | §17.66: product pricing modal показывает ошибку вместо бесконечного Loading |
| 2026-12-04 | 66 | 1 | 0 | §17.67: save/clear callbacks защищены от malformed response |
| 2026-12-04 | 67 | 1 | 0 | §17.68: статический аудит Customer Pricing закрыт; следующий блок Early Access |
| 2026-12-04 | 68 | 1 | 0 | §17.69: Early Access feature toggle ограничен whitelist и проверяет сохранение option |
| 2026-12-04 | 69 | 1 | 0 | §17.70: feedback validation/capability и privacy disclosure исправлены |
| 2026-12-04 | 70 | 1 | 0 | §17.71: toggle lock держится до AJAX complete, response guards добавлены |
| 2026-12-04 | 71 | 1 | 0 | §17.72: Early Access статический аудит закрыт; следующий Core/PRO bootstrap |
| 2026-12-04 | 72 | 1 | 0 | §17.73: duplicate activation handler стал per-file closure |
| 2026-12-04 | 73 | 1 | 0 | §17.74: Shopify REST routes gated by WooCommerce and backend capability filter |
| 2026-12-04 | 74 | 1 | 0 | §17.75: Core/PRO bootstrap static audit closed; next MCP/REST integrations |

### MCP / Shopify REST — уточнение статуса

- В `resolve_user()` исправлена строгая проверка ровно одного customer identifier, переполнения ID и email, который менялся бы при sanitization (§17.77).
- В Customer Pricing/MCP устранена коллизия числового `user_login` с canonical user-ID storage: ambiguous legacy keys больше не читаются/удаляются, SQL listing не ищет по такому suffix (§17.83).
- MCP `update_group()` теперь проверяет сохранение названия и явно сообщает уже выполненные изменения, если последующий credit_limit save завершается ошибкой (§17.84).
- Добавлены standalone tests для customer resolution. Реальный MCP Abilities API, capability matrix и REST runtime остаются непроверенными; A-06 остаётся активным.

- Добавлены изолированные тесты MCP permission callbacks: базовые права чтения/записи, глобальный запрет записи, права на конкретного пользователя, редактирование товаров для customer-specific pricing и list_users.


- Исправлены object-level permissions в MCP dynamic rules: целевые товары/категории проверяются на edit capability, изменение статуса правила — на право редактировать само правило (§17.80).
- Статически просмотрен Shopify REST: только GET, WooCommerce/backend capability gate, валидация параметров и bounded pagination; runtime REST ещё не тестировался.
- CI run 47358674953 успешно прошёл на commit e53ab19fda774acd67110ef44d4fa8563a803d1e: PHP, 60 standalone assertions, JS/JSX, JSON.


- MCP configuration CPT capabilities выровнены с WordPress/WooCommerce: создание требует publish_products, обновление существующих групп/ролей/полей — edit_post; добавлены 6 assertions, всего 66 (§17.81).
- set-payment-shipping-methods теперь проверяет edit_post целевой группы при изменении её payment/shipping meta; CI для этого последнего изменения ожидается.


- create-group теперь заранее проверяет edit_terms taxonomy, если при включённом visibility control автоматически выдаёт группе доступ ко всем категориям; добавлены 2 assertions, всего 68 (§17.82).
- CI run 47364753485 успешно прошёл на commit 8c22f2e731ad9fdbec572a0ae7b622365dc4cf31: 74 standalone assertions (0 failures), 110 PHP, 35 JavaScript/JSX и 88 JSON files.

| 2026-12-04 | 82 | 1 | 0 | §17.83: устранена коллизия numeric user_login с canonical user-ID customer pricing keys; добавлены regression tests |

| 2026-12-04 | 83 | 1 | 0 | §17.84: update_group подтверждает сохранение названия и возвращает partial_changes при сбое credit_limit |
| 2026-12-04 | 84 | 1 | 0 | §17.85: assign_customer_group проверяет фактическую группу subaccounts двух уровней; CI success |
| 2026-12-04 | 85 | 1 | 0 | §17.86: MCP проверяет сохранение visibility meta в WPML-переводах; CI success, runtime WPML не проверен |
| 2026-12-04 | 86 | 1 | 0 | §17.87: create_group проверяет выдачу видимости всем категориям; добавлены 4 regression assertions, CI success |
| 2026-12-04 | 87 | 1 | 0 | §17.88: create_pricing_rule проверяет CPT record перед публикацией; CI success |
| 2026-12-04 | 88 | 1 | 0 | §17.89: set_group_prices подтверждает фактическое удаление пустых meta keys; CI success |
| 2026-12-04 | 89 | 1 | 0 | §17.90: синхронизация WordPress role при создании/переименовании группы подтверждается; добавлены 3 assertions, CI success |
| 2026-12-04 | 90 | 1 | 0 | §17.91: update_store_configuration проверяет создание visibility meta для всех категорий; добавлены 4 assertions, CI success |

| 2026-12-04 | 91 | 1 | 0 | §17.92: статически проверены MCP payment/shipping, visibility, customer/group pricing write paths; runtime проверки остаются открытыми |
| 2026-12-04 | 92 | 1 | 0 | §17.93: первый WordPress/WooCommerce runtime smoke прошёл; 30 assertions, activation/reactivation и Shopify REST checks |
| 2026-12-04 | 93 | 1 | 0 | §17.94: WordPress Abilities API зарегистрировал B2BKing abilities; guide execution и read/write permissions прошли runtime |
| 2026-12-04 | 94 | 1 | 0 | §17.95: MCP Adapter HTTP transport, discovery, admin read/write и Subscriber write denial прошли runtime; 62 assertions всего |
| 2026-12-04 | 95 | 1 | 0 | §17.96: MCP customer-price write по email, read-back и отказ для неизвестного user_id прошли runtime; 65 assertions всего |
| 2026-12-04 | 96 | 1 | 0 | §17.97: set-visibility записал category term meta через MCP; 68 runtime assertions всего |
| 2026-12-04 | 97 | 1 | 0 | §17.98: update-store-configuration меняет allowlisted option через MCP и восстанавливает исходное значение; 72 runtime assertions всего |
| 2026-12-04 | 98 | 1 | 0 | §17.99: guest payment-method restriction меняется и восстанавливается через MCP; 77 runtime assertions всего |
| 2026-12-04 | 99 | 1 | 0 | §17.100: assign-customer-group, create-pricing-rule и set-rule-status прошли MCP runtime; 86 assertions всего |
| 2026-12-04 | 100 | 1 | 0 | §17.101: group assignment/removal через MCP подтверждены для parent → child → grandchild; 91 runtime assertions всего |
| 2026-12-04 | 101 | 1 | 0 | §17.102: прямое изменение группы subaccount отклоняется через MCP; 93 runtime assertions всего |
| 2026-12-04 | 102 | 1 | 0 | §17.103: guest flat-rate shipping restriction переключается и восстанавливается через MCP; 99 runtime assertions всего |
| 2026-12-04 | 103 | 1 | 0 | §17.104: group-specific payment и shipping restrictions меняются и восстанавливаются через MCP; 109 runtime assertions всего |
| 2026-12-04 | 104 | 1 | 0 | §17.105: WooCommerce checkout filters удаляют запрещённые group payment/shipping methods; 111 runtime assertions всего |
| 2026-12-04 | 105 | 1 | 0 | §17.106: individual/group price precedence и 10% dynamic cart discount подтверждены через WooCommerce runtime; 116 assertions всего |
| 2026-12-04 | 106 | 1 | 0 | §17.107: Shopify REST filters/pagination, MCP network HTTP с Application Password и общий runtime 116 assertions подтверждены; static checks success |

## Последнее подтверждённое изменение

- Последний подтверждённый code/test commit на 2026-12-06: `eecf671b3e95107047582bc7446108d706e2f557`; Runtime CI #347 (47625014250) — SUCCESS, 459 PASS / 0 FAIL; Static CI #946 (47625014215) — SUCCESS. Customer Pricing: #339 — custom CSV import/export handler; #340 — CRM/modal AJAX save/delete, duplicate-tier rejection и invalid nonce; #342 — AJAX writes/deletes при active optimized Price Storage; #343 — capability denial; #346 — native importer ID/SKU/blank-cell; #347 — native importer writes while optimized Price Storage is active, bridge flush и reverse restore. Остаются browser upload/mapping wizard, variation import и storefront UI.


## Текущая работа вне закрытого счётчика

- Dynamic Rules metadata persistence (§17.108): реализация внесена в commit `049cece`; Static checks и WordPress/WooCommerce runtime smoke test прошли. В commit `b27c339` добавлены standalone regression tests на успешную запись и rollback при отказе; Static checks run 47414543000 прошёл успешно (PHP syntax, standalone validation tests, JS/JSX и JSON). Пункт не добавлен к закрытым до прохождения тестов и последующей проверки сценариев на стенде. Best-effort восстановление не является транзакцией БД.

- Price Storage batch/bridge/lock/restore/job error handling (§17.109–§17.121): `move_rows()` fail-closed при duplicate lookup; `move_identity()` проверяет оба SELECT; forward/reverse batch не трактуют не-массивный SELECT как пустую выборку; heartbeat подтверждает владение lock и останавливает runner при его потере; restore отклоняет SQL-ошибку, пустой и неподдерживаемый движок `wp_postmeta`; batch runner фиксирует ошибки по актуальной revision и не перезаписывает паузу/завершение задания; `save_job()` прекращает запись при SQL-ошибках чтения/обновления option; `get_job(true)` больше не превращает SQL-ошибку или повреждённый option в ложный `idle`, а возвращает временное fail-closed состояние `error` (§17.116); `table_exists()` прекращает выполнение при SQL-ошибке `SHOW TABLES`, чтобы restore не принял её за отсутствие optimized table (§17.117); `get_table_value()` не кеширует пустую цену при SQL-ошибке чтения optimized table (§17.118); `get_config()` не подменяет SQL-ошибку/повреждённый или неизвестный state на `standard` (§17.119). В runtime smoke добавлены SQL fault injection чтения job, проверки существования таблицы, чтения optimized price и чтения storage config через query filter. Коммиты `2bcb1cb`, `f3d829b`, `cffa94a`, `144876f`, `e1237e4`, `b7a4c91`, `947fed9`, `b5505b9`, `212d459`, `3e1da88`, `f7a7b2f`, `7037b28`, `425b9c9`, `152a288`, `f530965`, `d4bd370`, `0e1034f`, `a31b836`, `f48c273`, `2d1a909`. Первый runtime запуск выявил повторное подключение уже загруженного класса; тест исправлен в `152a288`. Для §17.116 Static checks run 47425433286 и runtime smoke run 47425433281 прошли успешно; §17.117: Static runs 47425587020/47425610279 и runtime runs 47425587098/47425609890 — success; §17.118: Static runs 47425735013/47425757331 и runtime runs 47425734809/47425757235 — success; §17.119: Static runs 47426051117/47426076979 и runtime runs 47426051183/47426076981 — success; ранее Static checks run 47422237867 и WordPress/WooCommerce runtime smoke test run 47422237754 прошли. Runtime smoke не выполняет сам Price Storage migration; искусственные SQL/lock failures, конкурентные runner, stale-revision fault injection, `save_job()` SQL fault injection, реальный MyISAM restore и DB migration/restore runtime пока не проверены. §17.120: подтверждено окно между commit reverse batch и save_job(): при сбое сохранения курсора уже обработанные строки не повторяются, но moved/progress остаются заниженными; обычные WordPress meta writes/deletes в STATE_RESTORING статически прослежены без подтверждённой потери обновления. Fault injection save_job после committed batch и повторный запуск проверены в §17.121; конкурентные runtime-сценарии и MyISAM restore остаются открытыми.


- §17.120: reverse batch может зафиксировать восстановление строк до сохранения курсора и счётчика. При последующем отказе save_job() данные не должны дублироваться/теряться при повторе, но moved/progress становятся неточными. Подтверждённый открытый дефект точности; требуется fault-injection test и решение по восстановлению счётчика. Общий WordPress metadata API во время restore статически проверен; прямые SQL writers и конкурентные interleavings не проверены.


- §17.121: reverse restore сверяет moved с target минус фактический остаток значений в optimized table до следующего batch. Runtime fault injection на MySQL 8.0 подтвердил committed restore + отказ UPDATE job option + восстановление moved=2 на следующем запуске без повторного переноса. Duplicate include MyISAM adapter устранён. Финальные Static checks run 47484982826 и WordPress/WooCommerce runtime smoke run 47484982782 — success. Полный цикл миграции, MyISAM postmeta restore, конкурентные interleavings и пользовательский стенд остаются непроверенными.


## Что означает текущий статус

Плагин **не объявляется полностью исправленным или готовым к релизу**. Static CI и WordPress/WooCommerce runtime smoke подтверждают только покрытые workflow сценарии. Price Storage fault-injection на MySQL 8.0 прошёл, но полный цикл миграции/восстановления, MyISAM restore и конкурентные изменения цен остаются вне полного покрытия. Для Group Rules подтверждены evaluator, status hook, cron batch и parent/subaccount aggregation, но browser editor и HPOS/classic matrix не проверены. Для Customer Pricing подтверждены cart-tier, active-price-under-range, CRM/modal AJAX save/delete в standard и optimized Price Storage, invalid nonce/capability rejection, custom CSV handlers и native WooCommerce importer engine ID/SKU/blank-cell plus optimized Price Storage write/restore; остаются browser upload/mapping wizard, variation import, sale-reference/percentage tiers и browser storefront. Registration Files upload/download и другие пункты runtime checklist также не закрыты. Проверки не повторять без причины: выполнять только сценарии, которые закрывают конкретный незакрытый пункт.


- §17.122: runtime smoke расширен сценарием обновления цены через `update_post_meta()` во время `STATE_RESTORING`, до обработки optimized row. Проверяется немедленное чтение нового значения, отсутствие перезаписи старым optimized snapshot и удаление обработанной optimized row. Commit `1e784a92779e477aa1b85ea12e74a53b5f301885`; CI result ожидается. Прямые SQL writers и конкурентные interleavings остаются вне покрытия.

- §17.123: добавлен сквозной runtime smoke полного `start_optimize()` → `forward_batch()` → `STATE_ACTIVE` → `start_restore()` → `reverse_batch()` → `STATE_STANDARD` на тестовом WooCommerce product. Проверяются перенос regular/sale/tiers и второй customer identity, точные значения после восстановления и удаление optimized table. Commit `2175792a6ef036e510399745f213d4ea25f6c93a`; CI ожидается. Фактический движок `wp_postmeta` определяется окружением CI; InnoDB прогон не заменяет MyISAM restore. Прямые SQL writers и длительная фоновая обработка остаются открытыми.


- §17.124: runtime CI `47485862374` выявил ошибку проверки tier prices в сквозном тесте. Причина — двойная сериализация тестового массива (`maybe_serialize()` до `add_post_meta()`, который сериализует сам), из-за чего ожидание не совпадало с raw value. Fixture исправлен в commit `42380a98e28238c2b9b6bd4e8fe135e598afb984`: передаётся массив, expected raw value сериализуется один раз. Код миграции не менялся; повторный runtime CI ожидается.


- §17.125: добавлен второй runtime-прогон в CI на отдельной одноразовой MySQL базе после `ALTER TABLE wp_postmeta ENGINE=MyISAM`. Он повторно выполняет весь `tests/runtime/wp-smoke.php`, включая полный Price Storage optimize/restore через MyISAM adapter. Изменение workflow: `5c5e9ede935b746a30dbaa9e972a4d9f1ade70da`. Ожидается CI; пользовательская БД не затрагивается.


- §17.126: первый MyISAM прогон выполнил и прошёл все Price Storage проверки, включая полный цикл, но общий smoke завершился позже на несвязанном Shopify REST тесте создания пользователя. Добавлен режим `B2BKING_PRICE_STORAGE_ONLY=1` и отдельный focused повтор MyISAM сценария. Коммиты `85a1316` и `1fb5f1e`; ожидается CI.


- §17.127: добавлен runtime-сценарий изменения цены через `update_post_meta()` во время `STATE_OPTIMIZING`, с принудительным flush bridge queue, последующим завершением forward migration и restore. Проверяется, что новая цена не перезаписывается старым snapshot. Commit `2e51eee`; ожидается CI.


- §17.127: runtime-сценарий изменения цены через `update_post_meta()` во время `STATE_OPTIMIZING` прошёл полный optimize/restore на WordPress/WooCommerce runtime CI. Проверены bridge queue, сохранение нового значения после forward batch и после restore. Commit `2e51eee`; runtime run `47486744537` и static run `47486744678` — success.
- §17.128: добавлен runtime-сценарий удаления цены через `delete_post_meta()` во время `STATE_OPTIMIZING`, с проверкой отсутствия повторного появления после forward batch и restore. Commit `dd26a15`; CI ожидается.


- §17.128: сценарий удаления customer-specific price через `delete_post_meta()` во время `STATE_OPTIMIZING` прошёл полный optimize/restore на WordPress/WooCommerce runtime CI. Проверены отсутствие значения в optimized storage сразу после удаления, отсутствие его повторного появления после forward batch и сохранение удаления после restore. Commit `dd26a150f7d2ef47bab11d501f4a4f9e61a5edf6`; Static run `47487834962` и runtime run `47487835011` — success. Runtime job `145573496649` также завершил отдельный MyISAM Price Storage прогон, MCP Adapter HTTP transport и deactivate/reactivate.


## Последнее подтверждение — Dynamic Rules fixed price

- Runtime CI подтвердил фактическое применение `fixed_price` callback: B2B-покупатель из целевой группы получает `42.50` вместо базовой `100.00`; B2C-покупатель вне группы остаётся на `100.00`.
- Тестовый commit: `b1384140eab872d717b720658f78628b51a14575`; Static run `47489335045`, WordPress/WooCommerce runtime run `47489335056`, job `145578225496` — success.
- В том же runtime job успешно завершились Price Storage InnoDB/MyISAM, MCP Adapter HTTP transport и deactivate/reactivate.
- Подробности и границы покрытия внесены в `docs/CORE-PRO-MERGE-AUDIT.md`, §17.130 (документационный commit `eae9844d909ee6b2719e2655660e579c93aaa840`).
- Это не означает, что все Dynamic Rules проверены: пока подтверждён только fixed price для конкретного товара и B2B-группы. Следующий функциональный сценарий — проверка другого реального правила с отличающимся поведением, без повторения уже пройденного fixed-price теста.


## Последнее подтверждение — Dynamic Rules unpurchasable

- Runtime CI подтвердил фактическую работу запрета покупки через WooCommerce `is_purchasable()`: B2B-покупатель целевой группы не может купить товар; B2C-покупатель вне группы может.
- Тестовый commit: `c632080f489cf2819e0e9856582a251b498d658e`; Static run `47490009089` и Runtime run `47490009094` (job `145580350760`) — success.
- В том же runtime job успешно прошли Price Storage InnoDB/MyISAM, MCP Adapter HTTP transport и deactivate/reactivate.
- Подробности и границы покрытия внесены в `docs/CORE-PRO-MERGE-AUDIT.md`, §17.131 (commit `da1e46c9d87d3c3a6f0622f8873ca33d27da7098`).
- Dynamic Rules теперь имеют два подтверждённых функциональных сценария: fixed price и запрет покупки. Остальные правила не считаются проверенными. Следующий разумный сценарий — скидка в корзине, проверяющая не только цену товара, но и расчёт итогов WooCommerce.


## Последнее подтверждение — Dynamic Rules cart discount

- Runtime CI подтвердил применение процентной скидки на корзину: B2B-корзина с subtotal 200.00 получила fee `CI B2B cart discount` в размере `-20.00` (10%); B2C-корзина вне целевой группы не получила эту скидку.
- Тестовый commit: `b1c5f00dd78a1464a32547c87bf44e8f7616c6da`; Static run `47490222332` (job `145581016353`) и WordPress/WooCommerce runtime run `47490222380` (job `145581016505`) — success.
- В runtime job также успешно прошли Price Storage InnoDB/MyISAM, MCP Adapter HTTP transport и deactivate/reactivate.
- Dynamic Rules имеют три подтверждённых сценария: fixed price (§17.130), запрет покупки (§17.131), процентная скидка на корзину (§17.132). Это не означает, что остальные типы правил проверены; checkout в браузере и совместимость со сторонними fee/discount plugins остаются вне покрытия.

- 2026-12-05: Customer Pricing CRM search now searches the full product catalog when a search term is entered, including with optimized Price Storage enabled. The unfiltered list remains limited to products that already have customer-specific prices. Code commit: `7b4a23f0697955d0abb1f5591da62c36339addb3`. No additional automated tests were added per the user's decision to pause test expansion; local stand verification remains pending.

- 2026-12-05: Customer Pricing "Remove prices" now clears quantity tiers as well as regular and sale prices, using the shared save handler for CRM and product pricing modal. Code commit: `04b67f5a44d37d0103d22a9839ebdc9309251bd0`. No automated tests added; stand acceptance remains pending.

- 2026-12-05: Customer Pricing product lists no longer include ambiguous numeric legacy login suffixes that can collide with another customer's canonical user ID. Fixed in standard and Price Storage query paths. Commits: `009bc862a35d30cfc8cb486904773e4215de2273`, `fbf645c2ea2714e925d918b20d33ffa48f838875`. No new tests added; stand acceptance pending.

- 2026-12-05: Customer Pricing import link now passes WooCommerce's `update_existing=1` parameter instead of the ignored `b2bking_update_existing`, preselecting the built-in importer's update mode. Code commit: `13e9abd8bc6868b1a142ef171446c620608bf518`. CSV import was not run; round-trip stand verification remains pending.

- 2026-12-05: Source audit of Customer Pricing CSV round-trip found no confirmed defect in tier serialization or empty-cell deletion. Tier values are plain text (quantity:price;), not PHP-serialized data; WooCommerce importer maps blank custom-meta cells and its product data store deletes empty-string meta, while the Price Storage bridge handles meta changes. Full regular/sale/tier update and clear scenarios still require stand verification; no import was run and no tests were added. Details: docs/CORE-PRO-MERGE-AUDIT.md §11.16.17.

- 2026-12-05: Percentage tier conversion now gets the customer's individual sale/regular base price through the shared get_user_product_prices() lookup instead of duplicating raw meta reads and legacy-login fallback. This preserves the canonical user-ID collision guard and Price Storage compatibility. Code commit: 02cb5a57b38657156142ea43cc480133317b49dc. Runtime verification with individual percentage tiers and active Price Storage remains pending; no tests added. Details: docs/CORE-PRO-MERGE-AUDIT.md §11.16.18.

- 2026-12-05: Storefront and cart pricing paths in public/class-b2bking-public.php now use the shared get_user_product_prices() lookup instead of direct per-user meta reads and duplicated user_login fallback. Covered tier-table suppression/display (including variations), bundle pricing, regular/sale price filters, price HTML, and cart item recalculation. Storefront code commit: 8aedf34024040c1b799c900072f00987fd4ec623; related percentage-tier base-price fix: 02cb5a57b38657156142ea43cc480133317b49dc. Runtime validation of customer prices, tiers, variations, cart recalculation and active Price Storage remains pending; no tests added. Details: docs/CORE-PRO-MERGE-AUDIT.md §§11.16.18–11.16.19.

- 2026-12-05: Fixed individual customer tier source selection in the primary storefront/cart price filter and both simple-product/variation tier tables. The code had detected customer tiers but still read group tiers (or B2C fallback); it now uses the customer-specific tier table and the individual regular/sale base as the percentage-discount reference. Existing lowest-price comparison and group/B2C fallback are preserved. Code commit: bb1d1729fedb0962d2bed67b393f606c86b2b056. Dynamic Rules fixed-price override runs later by design and remains a separate precedence question; stand validation remains pending. No tests added. Details: docs/CORE-PRO-MERGE-AUDIT.md §11.16.20.


- 2026-12-05: Проверен приоритет Customer Pricing и Dynamic Rules. Individual fixed price выполняется на priority 999, tier pricing — 1001, Dynamic Rules fixed price — 9999; применимое правило Fixed Price намеренно заменяет ранее рассчитанную цену, выбирая минимум среди самих применимых fixed-price rules. Это ожидаемый override, код не менялся. Отдельный тип discount_everywhere может формировать динамическую sale price поверх уже изменённой regular price; cart percentage fee — отдельный механизм. Runtime smoke Customer Pricing commit bb1d1729fedb0962d2bed67b393f606c86b2b056, run 47491716912 — success. Ручная проверка сочетаний на стенде остаётся открытой. Подробности: docs/CORE-PRO-MERGE-AUDIT.md §11.16.21.


- 2026-12-05: Углублён source audit Discount Everywhere. На витрине скидка рассчитывается от `$product->get_regular_price()` после regular-price filters (individual/group/tier/fixed-price), а не от individual Sale Price; среди нескольких правил выбирается минимальный результат, без последовательного сложения скидок. В корзине Dynamic Rules после Customer Pricing получает вычисленный `$product->get_sale_price()` и устанавливает его через `set_price()`, поэтому применимое правило может заменить individual sale/tier price. Это override, а не двойное арифметическое применение скидок. Условия product_value/cart_total_value оцениваются по cart price/subtotal после Customer Pricing. Дефект не подтверждён: приоритет индивидуальной договорной цены относительно Discount Everywhere требует продуктового решения. Код не менялся, тесты не добавлялись, стендовая матрица остаётся открытой. Подробности: docs/CORE-PRO-MERGE-AUDIT.md §11.16.22.


- 2026-12-05: Исправлено сравнение Dynamic Rules Discount Everywhere с существующей Sale Price при включённом фильтре b2bking_discount_rules_only_larger_than_sale_price. Раньше fixed amount сравнивался напрямую с процентом существующей скидки. Теперь сравниваются денежные величины: amount остаётся суммой, percentage рассчитывается от Regular Price; учтены raise-price rules, пользовательский фильтр howmuch, WCCS currency conversion, пустая/нулевая Sale Price и защита от деления на ноль. Code commit: 2f69564c8cea06ff110f0b703cd765787e452691. Новые тесты не добавлялись; runtime проверка с включённым фильтром остаётся pending. Подробности: docs/CORE-PRO-MERGE-AUDIT.md §11.16.23.

- 2026-12-05: В `public/class-b2bking-public.php` исправлены два дополнительных storefront callbacks `b2bking_active_price_under_range()` и `b2bking_active_price_under_range_variation()`: теперь активная цена под диапазоном использует индивидуальные tiers и индивидуальную базовую цену покупателя; при индивидуальной фиксированной цене без индивидуальных tiers не показывает group/B2C tier context. Без индивидуальных данных сохранён group/B2C fallback. Code commit: `5f406427e661f7ad0c7ac4ff2276474e314e6dd7`. Dedicated simple/variation runtime assertions added later and passed in Runtime CI #315 (417 PASS / 0 FAIL); browser product-page verification remains pending. Подробности: audit §11.16.24.

- 2026-12-05: Исправлен cart recalculation path для individual regular-only + quantity tiers. Проверка individual tiers раньше выполнялась только при наличии individual Sale Price; при regular-only прайс-листе ветка пропускала tiers и отключала group/tier fallback. Теперь individual tiers проверяются независимо от наличия Sale Price, сохраняя прежнюю обработку fixed Sale Price и regular-only. Code commit: `4041904759db1ad1d5ec0dd2b046b932430c7d43`. Runtime CI / стендовая проверка ожидаются; новые тесты не добавлялись. Подробности: audit §11.16.25.


- 2026-12-05: Исправлено суммирование индивидуальных cart quantity tiers при включённой настройке `Sum Up Variations`. Раньше individual cart path складывал количество только одинаковой вариации; теперь учитываются все вариации одного родительского variable product и строка самого родителя. При выключенной настройке сохраняется расчёт по конкретному product/variation; ID нормализуются перед сравнением. Code commit: `c78d0f4bb2ace42467ba5be9d7cef3624757b447`. Изменён только individual cart tiers path; group-tier path не менялся. CI и ручная проверка стенда ожидаются, новые тесты не добавлялись. Подробности: audit §11.16.26.

- 2026-12-05: Исправлена защита от повторного пересчёта корзины в `b2bking_individual_pricing_discount_display_dynamic_price_in_cart()`. Раньше она сравнивала только количества строк; теперь учитывает cart item key, product ID, variation ID и quantity, поэтому замена товара/вариации при прежнем количестве не блокирует новый pricing pass. Code commit: `49fb8abdbfa0ea207a8093997428f461c746eb5c`. CI и ручная проверка стенда ожидаются; новые тесты не добавлялись. Подробности: audit §11.16.27.

- 2026-12-05: Исправлен group/B2C cart tier path: внутренний цикл больше не перезаписывает $cart_item внешнего цикла, поэтому set_price() и subscription compatibility используют исходную текущую строку корзины. При Sum Up Variations количество теперь суммируется по всем вариациям одного variable product и строкам родительского товара, ID нормализуются. Code commit: 9b9556c2018f5a5554bb2541cb146fce41ad322e. CI и ручная проверка стенда ожидаются; новые тесты не добавлялись. Подробности: audit §11.16.28.

- 2026-12-05: Исправлены вспомогательные cart tier quantity paths: отображение цены позиции в корзине и frontend hover data теперь учитывают все sibling variations при включённом `Sum Up Variations`, а также строку родительского товара. В display path убрано повторное использование `$cart_item` и небезопасная зависимость от последней найденной строки; ID нормализуются. Фильтр `b2bking_cart_item_quantity_tiers` сохранён. Итоговая цена не менялась — исправлены отображение и передача количества в интерфейс. Code commit: `058a54ccf74c4cda603e443438ba54ee5c3c3924`. Static/runtime CI запущены; ручная проверка стенда pending, новые тесты не добавлялись. Подробности: audit §11.16.29.

- 2026-12-05: Исправлена обработка duplicate cart lines в quantity tiers. Group/B2C cart recalculation и cart-item tier display теперь складывают количества всех совпадающих строк вместо использования только первой; frontend hover data больше не перезаписывает количество предыдущей строки. Фильтр `b2bking_cart_item_quantity_tiers` применяется в этих путях. Code commit: `2afe03de4f9c25b0a23cbf508cb8a7b5b3391d74`. Static/runtime CI запущены; ручная проверка стенда pending, новые тесты не добавлялись. Подробности: audit §11.16.30.

- 2026-12-05: Dynamic Rules cart discount: исправлен конфликт переменной во вложенном обходе корзины — внутренний цикл больше не перезаписывает `$cart_item` внешней позиции, поэтому sale price не должен назначаться другой строке. Для `product_quantity` в обычном и multiple product rule суммируются все совпадающие cart lines. Commit: `7a03e9bc0660e9e9abccc721cbeb288df8548fbd`. CI запущен; runtime smoke pending, ручная проверка стенда pending. Новые тесты не добавлялись. Подробности: audit §11.16.31.

- 2026-12-05: Dynamic Rules fixed-price multiple product: исправлено использование только первой cart line при условии `product_quantity`; теперь суммируются все строки с тем же product ID. Commit: `4bde1170f944556bf77f64d2423346b9cb028d5b`. CI запущен, ручная проверка стенда pending. Подробности: audit §11.16.32.


### Dynamic Rules — multiple Fixed Price: variation matching

Исправлен source-дефект: multiple Fixed Price rule теперь учитывает cart line конкретной вариации через `variation_id`, а не только родительский `product_id`. Code commit: `cf68b13cd9ca55b8993ac93b0ba5df5dbf188e21`. Runtime-проверка на стенде не выполнена; сценарии внесены в `CORE-PRO-RUNTIME-CHECKLIST.md`.


## Параллельная модернизация JavaScript — 2026-12-05

- `modules/price-storage/price-storage.js` переведён с jQuery на нативные DOM API, `fetch`, `URLSearchParams` и Promise. Удалены jQuery-обёртка, `$.post`, `$.Deferred` и jQuery DOM-ready.
- Для `b2bking-price-storage` снята зависимость enqueue от `jquery`: этот файл больше не использует jQuery.
- Это первый точечный участок параллельной модернизации; сторонние библиотеки и остальные модули не затрагивались. Для коммитов `cf6bc978` (нативный JS) и `3e2c3cbd` (снятие jQuery enqueue dependency) Static checks и WordPress/WooCommerce runtime smoke test завершились успешно. Документационный коммит `997f73ca` прошёл Static checks. Runtime на пользовательском стенде отдельно не заявляется.


- 2026-12-05: Dynamic Rules multiple-product conditions: исправлено неполное количество при duplicate cart lines в пяти обработчиках — BOGO, Discount Sale Price, dynamic price display, cart-item price display и sale badge. Теперь `product_quantity` суммирует все строки, совпадающие по product ID или variation ID. Уже корректный cart recalculation path не менялся. Code commit: `7d400e1d8b89f5edf4c0b4da340f625429acae0f`. CI и ручная проверка стенда pending; новые тесты не добавлялись. Подробности: audit §11.16.33.


- 2026-12-05: Dynamic Rules Required Multiple / Minimum Order: в шести обработчиках исправлено неполное `product_quantity` при duplicate cart lines. Обновлены три обычных Required Multiple пути, два variation-фильтра и общий quantity-number путь (включая Minimum Order). Теперь суммируются все строки с совпадающим `product_id`; критерии сопоставления и пороговые условия сохранены. Code commit: `f35a69aab4b24a68d1648efa7d0d88ed8e706f24`. CI ожидается, стенд не проверялся. Подробности: audit §11.16.34.


- 2026-12-05: Dynamic Rules min/max quantity fields: исправлено перезаписывание уже добавленного в корзину количества в четырёх местах двух обработчиков — обычные товары и вариации, min и max. Теперь остаток min/max рассчитывается от суммы совпадающих cart lines; критерии сопоставления ID, фильтр и step-логика сохранены. Code commit: `91fda51264e46eb471afcae26dd8ca93a8f6d828`. CI ожидается, стенд не проверялся. Подробности: audit §11.16.35.


- 2026-12-05: Dynamic Rules single-product conditions: в четырёх путях (Discount Sale Price, dynamic price display, cart-item display, sale badge) исправлено использование только первой cart line для `product_quantity`. Теперь quantity суммируется по всем совпавшим строкам; `item_price` сохраняет значение первой строки для совместимости с `product_value`. Code commit: `5596d9bafa0ad7cf212576e1a0959abbe777768b`. CI ожидается, стенд не проверялся. Подробности: audit §11.16.36.


- 2026-12-05: Dynamic Rules Required Multiple variation matching: в variation-specific обработчике исправлены три сравнения cart line с ID товара правила. Теперь учитываются как `product_id`, так и `variation_id`, поэтому правило на конкретную вариацию видит её количество в корзине; parent-product режим сохранён. Code commit: `eb8084e6e44ae32eaedf63585db63fba5e7badbb`; runtime-проверка на стенде не проводилась. Подробности: audit §11.16.37.


- 2026-12-05: Dynamic Rules AJAX Required Multiple quantity: в `b2bking_dynamic_rule_required_multiple_quantity_number()` два product-specific cart matching условия теперь проверяют `variation_id` наряду с `product_id`. Исправляет подсчёт существующего количества для конкретной вариации в AJAX quantity/minimum-order path; правила родительского variable product и существующий filter behavior не менялись. Code commit: `e618731acd4651e06a964ddcc8539baa41bb7f6c`; runtime AJAX проверка на стенде не проводилась. Подробности: audit §11.16.38.


- 2026-12-05: Продолжен bounded audit variation matching в Dynamic Rules после commit `e618731a`. Проверены обычный и variation-specific Required Multiple, AJAX quantity-number, parent fallback и оба min/max quantity обработчика. Оставшиеся `product_id`-only сравнения в parent-product ветках сохранены намеренно; variation-specific ветки уже учитывают `variation_id`. Дополнительный подтверждённый дефект не найден, код не менялся. CI для `e618731a`: Static checks и WordPress/WooCommerce runtime smoke test — success. Ручная проверка стенда по-прежнему NOT TESTED. Подробности: audit §11.16.39.


- 2026-12-05: Дополнительно проверены прямые присваивания cart quantity по всему `public/class-b2king-dynamic-rules.php`. В найденных aggregation paths локальный `$item_qty` добавляется в соответствующие аккумуляторы; отдельное присваивание `$product_quantity` в начале файла относится к текущей внешней cart line и не должно суммироваться. Новых подтверждённых duplicate-line дефектов этим статическим проходом не найдено; код не менялся. Подробности: audit §11.16.40.

- 2026-12-05: Registration Files: исправлена повторная проверка записей со статусом `missing`. Ранее запрос каждый раз выбирал первые 500 записей без сортировки/курсора, поэтому постоянно недоступные первые записи могли блокировать повторную проверку всех следующих. Добавлен сохраняемый курсор по `post_id`: каждая проверка обрабатывает следующую порцию до конца очереди, затем начинает цикл заново. Проверка ограничена 500 записями за вызов; логика обработки и снятия статуса `missing` для появившихся файлов не менялась. Code commit: `4e5d537d0cfc92bd7b16ccbb844d368c074501bd`. Runtime-проверка на стенде не проводилась.

- 2026-12-05: Checkout Blocks guest checkout: добавлено сохранение включённых billing custom fields с `billing_connection = none` в user meta созданного покупателя. Валидация Blocks выполняется до создания/привязки гостевого аккаунта, поэтому прежняя запись через `get_current_user_id()` не сохраняла значения для гостя. Новый Store API callback с priority 21 переносит только присутствующие в заказе значения после штатного обработчика order meta и только при наличии customer ID. Custom mapping и classic checkout не менялись. Code commit: `315c5ce6a1b5d8e52d6d9e9598b53ad2ac2d1acc`. Runtime-проверка гостевого и авторизованного checkout не проводилась.


- 2026-12-05: Checkout Blocks guest checkout: расширено исправление сохранения полей профиля — теперь callback после Store API переносит не только поля с `billing_connection = none`, но и VAT-поля. Значение VAT нормализуется; дополнительно копируются канонический `vat_number` и `bis`-метаданные, если они присутствуют в заказе. Статус VAT validation искусственно не выставляется. Code commit: `46a29a02b4ffd1444f32848c2910ab90b0967947`. Static checks и WordPress/WooCommerce runtime smoke CI — success. Smoke workflow не создаёт реальные checkout-заказы; отдельная проверка гостевого checkout/VAT/VIES на стенде не проводилась.


- 2026-12-05: Follow-up audit обнаружил, что предыдущая правка Guest Checkout Blocks фактически не включила VAT в выборку полей: callback содержал VAT-copy ветку, но meta_query выбирал только billing_connection = none. Исправлен запрос: теперь он выбирает none ИЛИ billing_vat, сохраняя фильтры enabled/published/add_to_billing. Это делает ранее добавленную VAT-ветку достижимой. Code commit: e999ae0b0a1f7a55f2bfd21883c969310af0b243; audit commit: 7da813fabf71b4256020c7a65668568973eb49ac. Реальный guest checkout/VIES на стенде не проверялся.


- 2026-12-05: Guest Checkout Blocks VAT follow-up: VIES validation выполняется до создания гостевого аккаунта, поэтому успешная ветка не могла записать `b2bking_user_vat_status` в профиль. Добавлен session marker только для принятого результата существующей VAT validation; callback после создания заказа потребляет и очищает marker и переносит `validated_vat` в профиль только вместе с реально сохранённым VAT-полем. Marker сбрасывается перед новой guest VAT validation и очищается при обработке заказа даже без customer ID. Существующая семантика accepted VIES timeout сохранена. Code commit: 950d736c7b3750425986e2fce8941818b8c2aa23; audit commit: 12ab2c1e1f251132d88b3bbd204918f2cd8e8af4. CI и реальная Store API проверка ожидаются.


- 2026-12-05: Session marker для guest VAT validation уточнён: статус хранится по ID custom field, чтобы несколько VAT-полей не перезаписывали результат друг друга. Order callback потребляет map целиком и переносит статус только для соответствующего VAT-поля. Refinement code commit: 8c05cb905785838b5eb7a725f926a25e800fe0ab; audit commit: 0a8d55896191ae7a88a4c953785c1b8dfeb67e7e.


- 2026-12-05: CI для guest Checkout Blocks VAT session-marker refinement (`8c05cb905785838b5eb7a725f926a25e800fe0ab`) завершился успешно: Static checks run 421 и WordPress/WooCommerce runtime smoke test run 115. Smoke workflow не выполняет реальный Store API checkout; гостевой сценарий с созданием аккаунта, несколькими VAT-полями и VIES требует отдельной стендовой проверки.


- 2026-12-05: Source audit admin customer-registration panel: confirmed that its editable list includes only published/enabled fields and supported billing connections; pending-approval accounts omit fields with empty values. Field title falls back to configured label; checkbox options use per-option meta; file fields depend on `b2bking_custom_fields_string`. Disabled/unpublished fields with historical user meta are not shown in the panel. Recorded as current behavior, not changed as a defect pending a product decision. Runtime/admin-browser verification was not run.


- 2026-12-05: Исправлено сохранение второго VAT/BIS значения в классическом checkout: `b2bking_save_checkout_entered_billing_fields()` записывал POST-поле `...{ID}bis` в основной user-meta ключ, перезаписывая основной VAT. Теперь используется отдельный ключ `...{ID}bis`. Коммит: `c565e6af7282309d078ddb38900548ab05988b45`. CI и реальный classic checkout ещё не проверены.


- 2026-12-05: Checkout Blocks custom-field default lookup: в callback `woocommerce_get_default_value_for_b2bking/b2bking_custom_field_{ID}` найден посторонний ранний `return 4567`, из-за которого чтение сохранённого значения через `get_user_meta()` было недостижимо. Удалён только этот ранний возврат; callback снова может вернуть сохранённое значение текущего пользователя. Code commit: `5a0447b03d7c2e295b2c798f6e91ed1b9cba1c9d`. Static checks (run 431) и WordPress/WooCommerce runtime smoke test (run 117) — success; smoke test не выполняет реальный Checkout Blocks заказ, стендовая проверка остаётся pending. Подробности: `docs/REGISTRATION-FIELDS-CHECKOUT-AUDIT.md`.


- 2026-12-05: Checkout Blocks subaccount defaults: обнаружено расхождение между resolved `$user_id` (top-level account при `b2bking_subaccounts_use_same_fields`) и callback default-value, который повторно читал `get_current_user_id()`. Из-за этого редактируемые поля могли подставлять значения subaccount вместо родительского аккаунта. Active Blocks callback и legacy fallback теперь используют захваченный resolved `$user_id`; логика записи отправленных значений не менялась. Code commits: `6ae624a4938ebbbed0cdfc700aa55b50e04e1dd0`, `992042849aa1c76214703063ff248521f4206f85`. Static checks (runs 434 и 435) и WordPress/WooCommerce runtime smoke tests (runs 118 и 119) — success. Стендовая проверка subaccount checkout остаётся pending. Подробности: `docs/REGISTRATION-FIELDS-CHECKOUT-AUDIT.md`.


- 2026-12-05: Checkout Blocks subaccount persistence: validation callback previously loaded fields using the resolved parent `$user_id` but saved submitted custom field and successful VIES VAT metadata to `get_current_user_id()`. Updated callback to capture/use the resolved ID for field value, VAT base/BIS values, `vat_number`, and validated status. Guest ID 0 behavior and post-order transfer unchanged. Code commit: `42b832ce5dc8609948e587ddd2ea91b54e1944be`. CI and real subaccount Blocks checkout remain pending. Details: `docs/REGISTRATION-FIELDS-CHECKOUT-AUDIT.md`.


- 2026-12-05: Active Checkout Blocks path received the same resolved-account persistence fix as the legacy fallback. Its validation callback previously wrote custom field and VIES VAT data to the current subaccount despite loading defaults from the parent account. It now captures and uses the resolved `$user_id` for field value, VAT base/BIS values, `vat_number`, and validated status. Code commit: `346e04f43e6599e6cf2f2abffd157ae43a14eae6`. CI and real subaccount Checkout Blocks validation remain pending. Details: `docs/REGISTRATION-FIELDS-CHECKOUT-AUDIT.md`.


## Checkout audit update — multiple VAT fields

- Corrected VIES success persistence in active Blocks, legacy Blocks fallback, and classic checkout: write to the VAT field currently being validated (and its bis key), not the first configured VAT field.
- Retained the existing shared vat_number and b2bking_user_vat_status compatibility updates.
- Live checkout verification with multiple VAT fields remains pending; CI smoke tests are not treated as a substitute.


## Checkout audit update — shared subaccount persistence

- Aligned Blocks order-to-profile transfer and classic checkout profile persistence with the existing shared-fields policy: resolve subaccounts to the top-level account when b2bking_subaccounts_use_same_fields is enabled.
- Classic custom-field and BIS writes now use the resolved profile ID. Order metadata is unchanged.
- Live checkout verification for a logged-in subaccount remains pending.


## Checkout audit update — VAT field lookup isolation

- The shared VAT helper now returns only the requested field's value when a field ID is supplied. With multiple configured VAT fields, an empty field no longer falls through to another VAT field or shared legacy VAT metadata.
- Legacy generic fallback remains for configurations with zero or one VAT field.
- Live UI verification remains pending.


## Checkout audit update — classic subaccount VAT writes

- Classic checkout billing-field population and VIES validation now persist to the resolved parent account when shared subaccount fields are enabled, matching field defaults and the classic profile-save callback.
- Live classic checkout verification with a logged-in subaccount remains pending.


- 2026-12-05: Dynamic Rules cart-update maximum validation: classic woocommerce_update_cart_validation now requests the full computed maximum explicitly before comparing it with the aggregate quantity across duplicate cart lines. This removes dependence on is_cart()/is_checkout() request detection and keeps the calculation consistent with the Store API validator; simple and variation paths both pass force_full_max=true. Runtime smoke coverage now verifies exact-limit acceptance and over-limit rejection for both callbacks, while including an unrelated product line. Static checks and the full WordPress/WooCommerce runtime workflow passed (Static run 47543399378; runtime run 47543399462, 258 PASS log assertions). Source commit: 875163bfad2caa28f7ecdb8bac1e82ce5e4af29e; runtime fixture and test commits: 5e969b2eb4a6b00f530de7f369c47a3d3699259b, e393642f7b42010c58387a4eb6a42a80a8fbc478, 5519145456929a17106664e320504f2093f3eba2. The original reference-pro quantity calculation methods were not changed. Real browser/HTTP cart-update and variation-specific runtime scenarios remain untested.


- 2026-12-05: Expanded automated regression coverage for already-completed Dynamic Rules quantity hardening. Added runtime assertions for add-to-cart maximum boundaries and explicit zero maximum, product-level fractional min/max/step metadata helpers, malformed/negative/non-finite metadata rejection, quantity-input fractional values, and Required Multiple modulo safety for fractional, zero, infinite and non-scalar inputs. Together with the existing duplicate-line classic cart and Store API tests, the runtime workflow now records 277 PASS assertions. Static run: 47544060180; WordPress/WooCommerce runtime run: 47544060189; code/test commit: 258db348acb9e7be0d4d945027f51791ec148e88. A broader completed-work coverage audit is recorded in docs/TEST-COVERAGE-AUDIT.md. Important remaining gaps include duplicate-cart-line Required Multiple/Minimum Order and other Dynamic Rules conditions, variation end-to-end flows, Customer Pricing tiers, Group Rules lifecycle/cache/HPOS, payment checkout, WPML and admin/browser runtime behavior. These remain NOT TESTED until dedicated workflows pass.


- 2026-12-05: Added runtime regression coverage for the shared Dynamic Rules Applicable Products Total Quantity condition evaluator. Tests cover multi-product Applies To scope, duplicate cart lines, unrelated/free line exclusion, exact threshold pass and changed-cart fail, cache invalidation, malformed/non-string condition metadata, invalid selectors, disabled evaluator and missing cart. Full WordPress/WooCommerce runtime workflow passed with 287 PASS assertions (run 47544385577); static checks passed (run 47544385541). Code/test commit: fd8bdffac77ac41769876d8ee50ad491743b2bfa. Broader coverage audit: docs/TEST-COVERAGE-AUDIT.md. Remaining duplicate-cart-line Dynamic Rules consumers, variation end-to-end behavior, Customer Pricing, Group Rules, gateways, WPML and browser/admin workflows remain NOT TESTED.


- 2026-12-06: Added runtime regression tests for shared Dynamic Rules Applicable Products Total Quantity parent/variation scopes. The parent selector includes simple parent and child variation cart lines; a variation selector aggregates duplicate lines for that variation and excludes sibling variations/unrelated products. The first runtime run exposed a real cache-key defect: Applies To metadata was absent from the request-local quantity cache fingerprint. Fixed by including both Applies To and multi-select selector metadata in the cache key. Static CI run 47590119649 and WordPress/WooCommerce runtime run 47590119699 passed; runtime recorded 292 PASS assertions and zero FAIL assertions. Test commit: 5c71082cacd1f70328d70789e4a27f358ceb9498; cache fix commit: abdc4686fb1660a823173bdc50261c25b080ef46. Required Multiple/Minimum Order variation flows, AJAX variation add-to-cart and browser cart behavior remain NOT TESTED.


- 2026-12-06: Added runtime coverage for product-specific Dynamic Rules discounts across duplicate cart lines. A target product's quantities 2 + 3 satisfy the exact threshold 5; the percentage fee is calculated from the target product subtotal only and excludes an unrelated product line. A threshold of 6 correctly prevents the discount. The initial test exposed a test-isolation issue: it left the B2B user active, changing the existing BOGO cart's price calculation context. Corrected by restoring the pre-test user and cart; BOGO regression then passed unchanged. Static CI run 47590470118 and WordPress/WooCommerce runtime run 47590470169 passed; runtime recorded 297 PASS assertions and zero FAIL assertions. Test commit: c492dfc8144fbbc2e227d3c86721deec18aee4c4; test-isolation correction: b1c4bf6808c94f18854d9141c26697754f98298c. Category/tag and multiple-product discount conditions, Multiple Fixed Price, Required Multiple and Minimum Order duplicate-line consumers remain NOT TESTED.


- 2026-12-06: Added default-path runtime coverage for simple-product Dynamic Rules fixed-price conditions across duplicate cart lines. Two target lines (2 + 3) meet the exact quantity threshold 5; an unrelated simple product with quantity 10 must not be counted. The test exposed a source defect: a zero WPML original-product ID matched every simple cart line's zero variation_id. Guarded WPML fallback matching with a positive-ID check in public/class-b2bking-dynamic-rules.php. Re-ran the normal price-filter path without disabling the request cache. Static CI 47591532793 and runtime CI 47591532813 passed; runtime recorded 301 PASS assertions and zero FAIL assertions. Source fix: 42ab4caf953c44795bd8533a93e33ae217a8c3a1; final test commit: 4f81b31a3219a31ba809f88f0da38f6fe77479ae. Multi-product fixed-price rules and variation-specific fixed-price matching remain NOT TESTED.


- 2026-12-06: Added Required Multiple runtime coverage for a multi-product Applies To rule with duplicate lines for one selected simple product (2 + 3) and an unrelated product line (10). The exact product_quantity threshold 5 returns the configured step 4. The test exposed that both multiple-product code paths used only the first matching cart line and broke out of the loop. Updated both paths to aggregate all matching line quantities. Static CI 47591882642 and runtime CI 47591882606 passed; runtime recorded 305 PASS assertions and zero FAIL assertions. Commit: bc6309ec34e811b0de9cdeed9da327bf14b1c172. Required Multiple category/tag and variation matching, Minimum Order conditions, AJAX variation add-to-cart and browser cart updates remain NOT TESTED.


- 2026-12-06: Added Required Multiple variation-specific runtime coverage. The rule targets variation A; two duplicate lines (2 + 3) satisfy the exact threshold 5, while sibling variation B (4) and an unrelated simple product are excluded. A threshold 9 negative check confirms sibling exclusion. Source fix updates all three Required Multiple multi-product product-quantity loops to match both cart product_id and variation_id and to aggregate every matching line. The first full run confirmed both variation assertions but exposed that a synthetic WC_Cart fixture leaked incomplete cart rows into WooCommerce session processing; replaced it with an isolated cart adapter. Static CI 47592453585 and runtime CI 47592453525 passed; runtime recorded 309 PASS assertions and zero FAIL assertions. Source fix: b310627206f09424d5d71909aaa3a72c7a0f6e85; final test commit: 8cbc8cbcb8d441c2791664e30c3928045255207a. AJAX variation add-to-cart, parent-variable inheritance, category/tag scopes, Minimum Order conditions and browser cart updates remain NOT TESTED.


- 2026-12-06: Added fixed-price variable-parent and variation-specific runtime regressions. A parent rule aggregates all child variation lines (2 + 3 + 4 = 9) and excludes an unrelated simple product. A variation-A rule aggregates only its duplicate lines (2 + 3 = 5), excludes sibling variation B, and rejects a threshold of 9. Tests use an isolated cart adapter and disable the request cache only for this matching-specific test. Static CI 47592680721 and runtime CI 47592680715 passed; runtime recorded 314 PASS assertions and zero FAIL assertions. Commit: 18c6b2c5f26d0860d31f431a3852c907b893e07a. Multi-product Applies To fixed-price rules remain NOT TESTED.


- 2026-12-06: Added multiple-options fixed-price per-product quantity regression. The rule selects products A and B; duplicate lines for A (2 + 3) satisfy the exact threshold 5 and receive the fixed price, while selected product B (quantity 4) and an unrelated product (quantity 100) do not. Static CI 47592881721 and runtime CI 47592881766 passed; runtime recorded 319 PASS assertions and zero FAIL assertions. Commit: 37e9ea50967cb4df275541ea455a5fba5add4274. Category/tag fixed-price scopes and additional operator boundaries remain NOT TESTED.


- 2026-12-06: Added multi-select cart-discount runtime coverage for a rule selecting products A and B. Product A's duplicate cart lines (2 + 3) reach the exact threshold 5 and receive the 10% discount; selected product B at quantity 4 and an unrelated product at quantity 100 do not. The fixture indexes the rule in the group-specific discount rule map and restores both rule-list options. Static CI 47593413829 and runtime CI 47593413941 passed; runtime recorded 323 PASS assertions and zero FAIL assertions. Commit: 825e7276f5a6b529f51145fd9d7679d2ae3e4226. Category/tag discount scopes and greater/smaller operator boundaries remain NOT TESTED.


- 2026-12-06: Added category/tag multi-select cart-discount runtime coverage. The category rule aggregates duplicate product A lines (2 + 3) and product B quantity 4 to scoped quantity 9, excludes an unrelated product, and applies 10%; the tag rule applies 5% to the same scoped subtotal. The regression exposed that the category/tag loop marked a product as discounted after its first cart line, skipping later duplicate lines. Updated the implementation to aggregate duplicate cart lines per product within the current taxonomy scope before marking the product as discounted for later selected taxonomy elements. Static CI 47593933108 and runtime CI 47593933055 passed; runtime recorded 327 PASS assertions and zero FAIL assertions. Source fix: 65b45a0b5e91adb66de94b0155137ca206751979; final test commit: ed06d78ecd09eb9f3c478f1c886bf785bd1fd209. Greater/smaller operator boundary matrices remain NOT TESTED.


- 2026-12-06: Added Required Multiple strict greater/smaller boundary assertions using duplicate selected-product lines totaling 5 and an unrelated product line. greater 4 passes; greater 5 fails at equality; smaller 6 passes; smaller 5 fails at equality. Request cache is disabled only during repeated condition-metadata mutations. Static CI 47594107596 and runtime CI 47594107612 passed; runtime recorded 331 PASS assertions and zero FAIL assertions. Commit: 1ed574676b03b7be023ac6f5d85f5939815b3aba. Required Multiple category/tag scopes and Minimum Order conditions remain NOT TESTED.


- 2026-12-06: Added an isolated Required Multiple multi-product runtime fixture. Two selected-product cart lines (2 + 3) meet the exact product_quantity threshold 5 and return step 4; an unrelated product line (quantity 10) is excluded. The same fixture checks strict greater/smaller boundaries at and around 5. The complete runtime suite also revalidated variation-specific Required Multiple aggregation and sibling-variation exclusion. Static CI 47596744466 and runtime CI 47596744437 passed; runtime recorded 331 PASS assertions and zero FAIL assertions. Test commit: 3484a4a789d1797cf1155bf7f668ffa0277f6188. Required Multiple category/tag scopes, Minimum Order conditions, AJAX variation add-to-cart and browser-driven cart updates remain NOT TESTED.
- 2026-12-06: Added a focused Group Rules PRO runtime scenario to `tests/runtime/wp-smoke.php`: a real completed WooCommerce order with lifetime spend above a published rule threshold must move an isolated B2B customer into the target group. The checklist explicitly limits the claim to this order-triggered transition; status-change recalculation, cron batches, subaccount aggregation and browser editor flow remain unverified. First CI execution pending.
- Group Rules runtime-test commit `2da740f` initially failed static PHP parsing due to a stray generated token adjacent to the new fixture. Removed the token before runtime execution; no production file was affected. Static and runtime validation rerun pending.


- 2026-12-06: Group Rules runtime run 47605183401 completed successfully. The original focused scenario proves that the public order evaluator moves an isolated B2B customer to the target group for a qualifying completed order. Source audit then confirmed separate registered order-status and periodic-batch handlers. Expanded the runtime fixture to exercise the actual `woocommerce_order_status_changed` hook and the periodic batch callback with a controlled one-customer batch, including the daily throttle marker. These new assertions await CI; no production Group Rules code was changed.

- 2026-12-06: Stabilized the custom Invoice Payment and Purchase Order payment-method integrations for WooCommerce Checkout Blocks. Both block adapters now read supported features from their initialized gateway instance rather than indexing the global gateway registry during block initialization, avoiding an undefined-key failure when registration order differs. Invoice Block translations now explicitly use the plugin text domain, and its checkout script uses the same domain. Invoice integration commit: `a21be1196b5df00a602a893373e5a5e8b9098df9` (static run 47606222709 SUCCESS; runtime run 47606222822 SUCCESS). Purchase Order registry fix: `a932308e8e458b83e7e4252b6bd0181aa86337fc`; CI pending. This validates CI smoke coverage, not a full browser checkout or payment settlement.
- 2026-12-06: Corrected script translation registration for Purchase Order, Company Approval and Company Credit Checkout Blocks adapters. All three now explicitly use the plugin's `b2bking` text domain, matching their JavaScript translation calls and the Invoice Payment adapter. This fixes missing text-domain association for localized checkout labels/messages; CI pending.


- 2026-12-06: Hardened Purchase Order Checkout Blocks document uploads against asynchronous response races. Selecting a replacement file or removing the current file invalidates older upload requests, so a late AJAX response cannot attach a stale document ID to the order. Upload network failures leave the required-document validation unsatisfied. Static/runtime CI results are pending; this is a targeted client-side reliability fix, not a claim of full browser checkout verification.


- 2026-12-06: Purchase Order Checkout Blocks now prevents checkout submission while a selected document is still uploading, including optional-document uploads. Failed HTTP/AJAX responses and invalid attachment IDs are surfaced as a localized error; the selected file must upload successfully before it can be submitted. Removing/replacing a file clears the state and stale responses remain ignored. Static/runtime CI pending; full browser checkout remains unverified.

- 2026-12-06: Company Approval gateway hardening: the method is now available only to logged-in subaccounts with a valid, distinct parent account. Payment processing revalidates the parent before changing order status or emptying the cart, and fails with a localized checkout notice if the relationship is missing/invalid. This closes the mismatch between the gateway's documented subaccount-only purpose and the inherited COD availability behavior. Static/runtime CI pending; no full browser checkout claim.

- 2026-12-06: Fixed the Invoice Payment Checkout Blocks registration key: the JavaScript payment method name now matches the gateway ID and Blocks adapter name, `b2bking-invoice-gateway`. Previously the script registered as `b2bking`, so WooCommerce Blocks could not associate it with the configured gateway. Static/runtime CI pending; real browser checkout remains unverified.


- 2026-12-06: Expanded Customer Pricing individual-tier runtime coverage for duplicate cart lines of the same variation. The fixture now has two lines of variation A (2 + 3) and a sibling variation B (2). With `Sum Up Variations` disabled, both A lines reach the individual tier at quantity 5 while B retains its group price; with the setting enabled, all three lines receive the variable-product tier at combined quantity 7. Assertions verify per-line price assignment in both modes. Test-only change; no production pricing code changed. Static CI #876 passed; Runtime CI #306 exposed a test-fixture setup issue (the sum-up option was still enabled for the first assertion). The fixture now explicitly disables it before checking the isolated-variation quantities. At the time of this entry, remaining Customer Pricing gaps included cart-composition recalculation, tier labels/hover data, active-price-under-range behavior and Dynamic Rules precedence; cart composition was subsequently covered by #307 and basic active-price-under-range by #315.

- 2026-12-06: Expanded Customer Pricing runtime coverage for cart-line identity invalidation. A single cart line keeps the same key and quantity (5), but its variation changes from A to B; the two variations have different individual tier prices (42.50 vs 41.25). Runtime CI #302 and Static CI #872 passed, verifying that the second pricing pass detects the changed variation identity and recalculates the price. Test-only change.

- 2026-12-06: Added a second Customer Pricing cart-state regression: remove variation A and add variation B under a new cart-line key while keeping the cart quantity at 5. The variations use different individual tier prices, so the assertion proves that a changed cart composition triggers a fresh calculation. Static/runtime CI pending; test-only change.

- 2026-12-06: Runtime CI #304 passed the Customer Pricing cart replacement regression: variation A was removed and variation B added under a new cart-line key while total quantity remained 5; the distinct individual tier price was recalculated. Added a further unchanged-cart regression that places a sentinel in the current-request custom-price marker and verifies a second callback for identical cart identities/quantities leaves it untouched. Static/runtime CI for the new unchanged-cart assertion pending.


- 2026-12-06: Added runtime coverage for the localized frontend tier quantity map consumed by the product-page tier table and quantity/hover scripts. The test captures `b2bking_frontend_data` during `enqueue_public_resources()`: duplicate lines of variation A aggregate to 5 while sibling B remains 2 with Sum Up Variations disabled; enabling it exposes the combined parent quantity 7 for both variations. Also corrected the replacement-regression run reference to Runtime CI #304. Static/runtime CI pending.


- 2026-12-06 follow-up: Corrected the frontend quantity test setup to explicitly disable Sum Up Variations before asserting separate variation quantities. Added a cart-item display regression ensuring the display callback does not override a price already calculated from an individual customer tier. Runtime CI rerun pending.


- 2026-12-06: Исправлен второй проход пересчёта итогового количества в bulk-order форме: общий объём корзины теперь прибавляется к уже рассчитанному количеству конкретного товара, а не перезаписывает его. Первый проход уже использовал аддитивную формулу; оба прохода приведены к одинаковому поведению. Это устраняет расхождение при одновременном наличии товара в корзине и общего количества корзины. Static/runtime CI для изменения ожидаются; браузерный пересчёт и реальное отображение tier price остаются непроверенными.


- 2026-12-06 follow-up: Добавлены standalone regression assertions для двух проходов bulk-order tier calculation: оба обязаны прибавлять общее количество корзины к уже рассчитанному количеству товара; перезаписывающая формула запрещена. Static CI для тестового guard ожидается.


## Актуализация статусов CI — 2026-12-06

- Customer Pricing: Runtime CI #307 (47615967842) — SUCCESS, 407 PASS / 0 FAIL. Проверены duplicate variation lines, режимы Sum Up Variations, frontend quantity map, сохранение уже рассчитанной цены в display callback, смена variation при неизменном cart key/quantity, замена cart line и unchanged-cart guard. Browser hover/table rendering не проверялись; active-price-under-range проверен отдельно в Runtime CI #315.
- Bulk-order tier quantity: исправлен второй проход в public/assets/js/public.js: общее количество корзины прибавляется к уже накопленному количеству товара. Static CI #879 (47616316107) и Runtime CI #308 (47616245691) — SUCCESS. Standalone guard проверяет обе формулы; реальное browser interaction не запускалось.
- Group Rules: Runtime CI #308 проверил evaluator, зарегистрированный order-status handler, periodic batch и daily throttle. Runtime CI #309 (47616559457) добавил parent + subaccount: общий all-time и daily index включает два completed orders на сумму 225; при отключённой parent-account equivalence subaccount исключается. Static CI #880 (47616559433) и Runtime CI #309 — SUCCESS; 412 PASS / 0 FAIL.
- Предыдущие записи с пометкой pending для этих конкретных сценариев являются историей до завершения CI и заменяются результатами этого раздела. Не распространять эти результаты на браузерную проверку или полную приёмку соответствующих модулей.


- 2026-12-06: Добавлены пять runtime assertions для active price under range. Для simple product проверены индивидуальная tier price 42.50 вместо group tier, подавление group tiers при индивидуальной фиксированной цене без tiers и возврат к group tier 35.00 без индивидуальных данных. Для variation проверены индивидуальная tier price 42.50, подавление group tiers при индивидуальной фиксированной цене и сохранение исходного availability_html. Static CI #888 (47617731570) и Runtime CI #314 (47617731633) прошли; runtime suite — 417 PASS / 0 FAIL. Browser rendering остаётся NOT TESTED.

- 2026-12-06: После удаления диагностических массивов из runtime assertions повторно выполнены Static CI #889 (47617906288) и Runtime CI #315 (47617906329): оба SUCCESS; runtime — 417 PASS / 0 FAIL. Пять проверок active-price-under-range simple/variation повторно прошли.

- 2026-12-06: Для исправления regular-only Customer Pricing cart tiers (commit 4041904759db1ad1d5ec0dd2b046b932430c7d43) добавлены runtime assertions: simple product при quantity 5 применяет individual tier 42.50 и сбрасывает stale custom-price marker; при quantity 4 сохраняет individual regular 50.00 и не переходит на group sale; variation при quantity 5 применяет individual tier 42.50. Static CI #891 (47618210835) и Runtime CI #316 (47618210861) прошли; 420 PASS / 0 FAIL. Sale-only и regular+sale combinations остаются непроверенными.

- 2026-12-06: Расширена проверка режимов individual customer price list. Sale-only simple product: при quantity 5 применяется tier 42.50, при quantity 4 устанавливается individual Sale Price 45.00. Regular+Sale variation: при quantity 5 применяется tier 42.50. Static CI #893 (47618546763) и Runtime CI #318 (47618546780) прошли; 423 PASS / 0 FAIL. В совокупности с #316 подтверждены regular-only, sale-only и regular+sale ветви.

- 2026-12-06: Runtime CI #319 (47618955706) проверил приоритет Dynamic Rules Fixed Price: individual regular/tier filters сначала рассчитывают 42.50, затем применимое Fixed Price rule заменяет результат на 30.00. Static CI #895 (47618955671) и Runtime CI #319 прошли; 424 PASS / 0 FAIL. Приоритеты фильтров не менялись. Комбинация Fixed Price + Discount Everywhere остаётся непроверенной.


## Последняя синхронизация CI — 2026-12-06

Последний code/test commit: `bc62ea203e678ffd5b3f2f3b8ddc5b99bc8d021e`; Runtime CI #321 (47619624571) — SUCCESS, 429 PASS / 0 FAIL; Static CI #905 (47619624504) — SUCCESS. Текущий documentation HEAD `cbecf25da033fb352e0c16fae2a3a9e327139b9f` прошёл Static CI #906 (47619812103) — SUCCESS. Runtime не запускался повторно после документационных изменений.

Исторические записи со статусом pending выше сохраняются как журнал хода работ; если последующий раздел явно сообщает успешный прогон, именно последующий результат является текущим статусом. Исторические пробелы по optimized Price Storage write/delete superseded: #324–#327 проверили запись, удаление Sale Price и удаление tier metadata при active state. Следующие пробелы — admin save/delete/import/export и browser-проверка hover/table/cart display.


- 2026-12-06: Runtime CI #323 (47620005786) подтвердил Customer Pricing read/cart-tier/restore в optimized Price Storage. Runtime CI #325 (47620461036) дополнил сценарий: при active state helper записал regular 55.00, sale 45.00 и tiers 3:40.00 в optimized table; bridge flush удалил raw postmeta, cart recalculation применил 40.00, затем helper удалил sale price из optimized table, сохранив regular 55.00. Reverse restore вернул regular 55.00, sale empty и tiers 3:40.00 в postmeta. Static CI #913 (47620461086) и Runtime CI #325 прошли; 439 PASS / 0 FAIL.


- 2026-12-06: Runtime CI #324 (47620306771) подтвердил Customer Pricing writes while optimized: setters записывают regular 55.00, sale 45.00 и tier 3:40.00; write queue переносит значения в optimized table и удаляет bridge postmeta; cart recalculation использует новую tier price 40.00. 438 PASS / 0 FAIL.
- 2026-12-06: Runtime CI #325 (47620461036) подтвердил удаление individual sale price из optimized Price Storage при сохранении regular price 55.00. 439 PASS / 0 FAIL.
- 2026-12-06: Runtime CI #326 (47620568084) подтвердил variation tax context в tier table и active-price B2C fallback; оба пути используют WC_Product_Variation, а не родительский variable product. Static CI #914 (47620568145) и Runtime CI #326 прошли; 441 PASS / 0 FAIL.


- 2026-12-06: Runtime CI #327 (47620818322) подтвердил удаление individual quantity tiers из optimized Price Storage без потери Regular Price 55.00; 442 PASS / 0 FAIL. Static CI #918 (47620818310) — SUCCESS.
- 2026-12-06: Runtime CI #331 (47621540489) подтвердил variation tier-table диапазон `1 - 4.5` при WooCommerce quantity step `0.5`, вместе с ранее добавленной variation tax-context проверкой; 442 PASS / 0 FAIL. Static CI #922 (47621540451) — SUCCESS; четыре Node tests проверили дробные количества, диапазоны, шаг и использование helper в обоих storefront scripts.

- 2026-12-06: Runtime CI #334 (47622080567) подтвердил regular+sale simple и sale-only variation tier combinations ниже/на пороге; Dynamic Rules fixed-price filter был временно снят в тесте, чтобы не маскировать Customer Pricing. 444 PASS / 0 FAIL. Static CI #927 (47622080583) — SUCCESS.

- 2026-12-06: Runtime CI #339 (47622869912) проверил custom Customer Pricing CSV import/export на disposable product/group fixture: handler импортирует Regular 77.00, Sale 66.00, B2C tiers `1:55.00;5:50.00;`, group Regular 60.00, Sale 55.00 и group tiers `1:50.00;5:45.00;`; export action возвращает те же значения в CSV строке продукта. Runtime #339 — SUCCESS, 449 PASS / 0 FAIL; Static CI #933 (47622869924) — SUCCESS. Это не покрывает browser upload/download, стандартный WooCommerce importer end-to-end, очистку пустыми ячейками, SKU/variation matching или Price Storage optimized state.

- 2026-12-06: Runtime CI #340 (47623312545) добавил прямой вызов Customer Pricing AJAX save handler через оба endpoint action: CRM save записывает regular 77.50, sale 66.25 и tiers `2:70.00;5:65.00;`; повторяющиеся minimum quantities отклоняются без частичной записи; product-modal endpoint очищает все три поля; неверный nonce отклоняется без записи. Disposable meta fixture восстановлен после теста. Runtime #340 — SUCCESS, 453 PASS / 0 FAIL; Static CI #935 (47623312524) — SUCCESS. Capability-denial path, browser Save/Save All/delete interaction и Price Storage optimized-state AJAX path остаются отдельными сценариями.

- 2026-12-06: Runtime CI #342 (47623689137) повторно прошёл после исправления fixture context: Customer Pricing AJAX CRM save пишет regular 55.00, sale 45.00 и tiers 3:40.00 при STATE_ACTIVE; bridge flush переносит данные в optimized table и удаляет managed postmeta; customer-context cart recalculation применяет 40.00; product-modal AJAX endpoint удаляет Sale Price, сохраняя Regular Price, и очищает tiers без удаления regular. #341 падал только потому, что cart recalculation выполнялся от имени admin; в #342 тест вернул customer context перед расчётом. Runtime #342 — SUCCESS, 453 PASS / 0 FAIL; Static CI #938 (47623689123) — SUCCESS.

- 2026-12-06: Runtime CI #343 (47623932098) добавил проверку permission boundary: запрос с корректным `b2bking_security_nonce`, но от B2B customer с ролью `customer` и без `manage_woocommerce`, отклоняется; regular/sale/tiers не создаются. Runtime #343 — SUCCESS, 454 PASS / 0 FAIL; Static CI #940 (47623932078) — SUCCESS.

- 2026-12-06: Runtime CI #346 (47624700716) проверил стандартный `WC_Product_CSV_Importer` с custom `Meta:` columns, соответствующими CSV export B2BKing. Импорт обновил product Regular/Sale Price и B2C tiers по существующему product ID; повторный импорт с пустым ID обновил тот же товар по SKU; третья строка с пустыми Regular/Sale/tiers ячейками очистила effective individual values. Runtime #346 — SUCCESS, 457 PASS / 0 FAIL; Static CI #944 (47624700718) — SUCCESS. Importer test расположен в конце runtime suite, поскольку WooCommerce hook устанавливает `B2BKING_WOO_IMPORT_RUNNING` на остаток запроса и блокирует обычный product-admin save callback.

- 2026-12-06: Runtime CI #347 (47625014250) расширил native WooCommerce importer test: после перевода Price Storage в STATE_ACTIVE importer обновил Regular 99.00, Sale 88.00 и tiers `3:77.00;` через `WC_Product_CSV_Importer`; bridge flush записал значения в optimized table без managed postmeta rows; reverse restore вернул те же значения в standard storage. Runtime #347 — SUCCESS, 459 PASS / 0 FAIL; Static CI #946 (47625014215) — SUCCESS.


- 2026-12-06: Runtime CI #348 (47625295754) добавил native WooCommerce CSV importer проверки для Customer Pricing на variation. На disposable variable product importer обновляет Regular/Sale/tier metadata по variation ID (71.00 / 61.00 / `1:55.00;4:50.00;`) и повторно по SKU (72.00 / 62.00 / `2:56.00;5:51.00;`). Static CI #948 (47625295753) и Runtime CI #348 завершились SUCCESS. Это не покрывает browser upload/mapping wizard, SKU conflict handling или большие/multi-batch CSV.


- 2026-12-06: Runtime CI #349 (47625955463) подтвердил discount percentage в Customer Pricing tier table: при sale-reference enabled скидка считается от индивидуальной Sale Price 80.00 (50% для tier 40.00); при sale-reference disabled — от Regular Price 100.00 (60%). Static CI #952 (47625955480) и Runtime CI #349 завершились SUCCESS; 463 PASS / 0 FAIL. Browser hover/table interaction по-прежнему не проверялись.


- 2026-12-06: Runtime CI #351 (47626219380) подтвердил исправление аргументов фильтра `b2bking_cart_item_quantity_tiers` при суммировании duplicate simple-product cart lines: фильтр получает `variation_id = 0` и исходный `product_id` как в первичном, так и в агрегирующем проходе; итоговая individual tier price остаётся 42.50. Static CI #957 (47626219417) и Runtime CI #351 завершились SUCCESS; 464 PASS / 0 FAIL.


- 2026-12-06: Runtime CI #355 (47626857476) подтвердил native WooCommerce importer для variation при активном optimized Price Storage: обновление Regular/Sale/tiers по variation ID и SKU, отсутствие этих meta keys в обычном `postmeta` во время ACTIVE и корректный reverse restore в standard state. Static CI #964 (47626857496) и Runtime CI #355 завершились SUCCESS; 467 PASS / 0 FAIL.


- 2026-12-06: Runtime CI #358 (47627283458) подтвердил quantity filter contract для Sum Up Variations при корзине из двух вариаций и parent product line: 7 вызовов фильтра содержат исходные variation/product IDs, а итоговая индивидуальная ступень — 42.50 при суммарном количестве 6. Static CI #970 (47627283430) и Runtime CI #358 завершились SUCCESS; 469 PASS / 0 FAIL.


- 2026-12-06: Static CI #978 (47627884758) verifies fractional-safe bulk-order quantity calculation. Shared `sumQuantities()` is used for form, cart and Sum Up Variations quantities; tier thresholds and stock limits use `parseQuantity()`; both source and minified storefront scripts are updated. Result: 95 PHP validation tests passed, 4 JS helper tests passed, all tracked JS syntax checks passed. Browser interaction remains NOT TESTED.
