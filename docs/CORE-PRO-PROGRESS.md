# CodeMatrix B2B — счётчик технического аудита Core / PRO

Дата актуализации: 2026-12-05  
Рабочая ветка: `main`  
Основной журнал: `docs/CORE-PRO-MERGE-AUDIT.md`

## Текущий счётчик

| Показатель | Количество | Пояснение |
|---|---:|---|
| Закрытые пункты журнала §17 | **Не пересчитано** | Значение 90 устарело: после него появились §17.92–§17.121 и дополнительные runtime-проверки. Не использовать старое число как итоговый счётчик |
| Активные блоки | **Несколько** | Приёмка оставшихся сценариев Core/PRO, Price Storage, Group Rules, Customer Pricing, Dynamic Rules, Registration Files и внешних интеграций; точный объём ещё не инвентаризирован |
| Открытые дефекты, уже подтверждённые и ожидающие исправления | **0** | Дефект точности moved после committed reverse batch исправлен и проверен в §17.121 |
| Незакрытые пограничные сценарии / решения | **Не пересчитано** | Помимо Registration Files остаются непроверенные runtime-сценарии, перечисленные в `CORE-PRO-RUNTIME-CHECKLIST.md` и в разделах Price Storage ниже |
| Ещё не инвентаризированный объём | **Не определён** | Полный перечень всех оставшихся проверок Core/PRO ещё не составлен, поэтому общее число оставшихся пунктов пока неизвестно |

**Важно:** 90 — это число закрытых записей аудита, а не процент готовности всего плагина. Нельзя вычислять процент завершения, пока не составлен полный конечный перечень работ.

## Завершённые статические блоки

- **Group Rules:** сверены сохранённые/legacy значения, редактор, операторы, пороги, периоды, фильтрация и evaluator. Runtime-переход группы не проверен: нет подходящего тестового B2B-покупателя.
- **Registration Files:** завершена статическая проверка защищённой загрузки, доступа, CRM, shared URL и миграции. Один пограничный сценарий с общим legacy attachment ID остаётся на отдельное решение (§17.38–§17.39). Runtime upload/download/migration не запускались.
- **Price Storage:** завершён статический аудит таблицы, bridge, миграции/restore, InnoDB/MyISAM, WPML, browser runner, Action Scheduler, admin AJAX и WP-CLI (§17.40–§17.51). Runtime migration/restore не запускались; не включать на production до тестов.
- **Customer Pricing / Customer Price Lists:** завершён статический аудит CRM, AJAX, save/clear, CSV, tiers, WPML и storefront conversion (§17.52–§17.68). Runtime save/delete/import/export не запускались.
- **Early Access:** завершён статический аудит feature toggles, feedback endpoint, nonce/capability, option verification, JS concurrency и bootstrap integration (§17.69–§17.72). Runtime toggles/feedback не запускались.
- **Core/PRO bootstrap:** проверены главный файл плагина, init order, WooCommerce gates, module self-init, Admin/Public constructors, master Early Access switch и Shopify REST route registration (§17.73–§17.75). Runtime duplicate-plugin/WooCommerce-off/REST сценарии не запускались.

## Активная работа

### Текущие приёмочные блоки

MCP abilities и Shopify REST уже имеют успешные отдельные runtime-проверки (§17.93–§17.107), но это не означает полной совместимости со сторонними MCP-клиентами или реальным Shopify-магазином. Остаточные сценарии сверять по runtime checklist. Отдельно остаются непроверенными реальные пользовательские потоки модулей и Price Storage migration/restore.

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

- §17.107: latest run 47387311340 — 116 runtime assertions, success; static run 47387311270 — success. Дополнительно подтверждены Shopify REST shop isolation/variation filtering/opaque product ID/pagination, а также MCP HTTP transport через curl и одноразовый WordPress Application Password: anonymous initialize denied, authenticated session, tools/list, ability discovery и отзыв пароля. Shopify live account, сторонний MCP SDK, browser checkout/payment capture и WPML translation runtime остаются вне покрытия.


## Текущая работа вне закрытого счётчика

- Dynamic Rules metadata persistence (§17.108): реализация внесена в commit `049cece`; Static checks и WordPress/WooCommerce runtime smoke test прошли. В commit `b27c339` добавлены standalone regression tests на успешную запись и rollback при отказе; Static checks run 47414543000 прошёл успешно (PHP syntax, standalone validation tests, JS/JSX и JSON). Пункт не добавлен к закрытым до прохождения тестов и последующей проверки сценариев на стенде. Best-effort восстановление не является транзакцией БД.

- Price Storage batch/bridge/lock/restore/job error handling (§17.109–§17.121): `move_rows()` fail-closed при duplicate lookup; `move_identity()` проверяет оба SELECT; forward/reverse batch не трактуют не-массивный SELECT как пустую выборку; heartbeat подтверждает владение lock и останавливает runner при его потере; restore отклоняет SQL-ошибку, пустой и неподдерживаемый движок `wp_postmeta`; batch runner фиксирует ошибки по актуальной revision и не перезаписывает паузу/завершение задания; `save_job()` прекращает запись при SQL-ошибках чтения/обновления option; `get_job(true)` больше не превращает SQL-ошибку или повреждённый option в ложный `idle`, а возвращает временное fail-closed состояние `error` (§17.116); `table_exists()` прекращает выполнение при SQL-ошибке `SHOW TABLES`, чтобы restore не принял её за отсутствие optimized table (§17.117); `get_table_value()` не кеширует пустую цену при SQL-ошибке чтения optimized table (§17.118); `get_config()` не подменяет SQL-ошибку/повреждённый или неизвестный state на `standard` (§17.119). В runtime smoke добавлены SQL fault injection чтения job, проверки существования таблицы, чтения optimized price и чтения storage config через query filter. Коммиты `2bcb1cb`, `f3d829b`, `cffa94a`, `144876f`, `e1237e4`, `b7a4c91`, `947fed9`, `b5505b9`, `212d459`, `3e1da88`, `f7a7b2f`, `7037b28`, `425b9c9`, `152a288`, `f530965`, `d4bd370`, `0e1034f`, `a31b836`, `f48c273`, `2d1a909`. Первый runtime запуск выявил повторное подключение уже загруженного класса; тест исправлен в `152a288`. Для §17.116 Static checks run 47425433286 и runtime smoke run 47425433281 прошли успешно; §17.117: Static runs 47425587020/47425610279 и runtime runs 47425587098/47425609890 — success; §17.118: Static runs 47425735013/47425757331 и runtime runs 47425734809/47425757235 — success; §17.119: Static runs 47426051117/47426076979 и runtime runs 47426051183/47426076981 — success; ранее Static checks run 47422237867 и WordPress/WooCommerce runtime smoke test run 47422237754 прошли. Runtime smoke не выполняет сам Price Storage migration; искусственные SQL/lock failures, конкурентные runner, stale-revision fault injection, `save_job()` SQL fault injection, реальный MyISAM restore и DB migration/restore runtime пока не проверены. §17.120: подтверждено окно между commit reverse batch и save_job(): при сбое сохранения курсора уже обработанные строки не повторяются, но moved/progress остаются заниженными; обычные WordPress meta writes/deletes в STATE_RESTORING статически прослежены без подтверждённой потери обновления. Fault injection save_job после committed batch и повторный запуск проверены в §17.121; конкурентные runtime-сценарии и MyISAM restore остаются открытыми.


- §17.120: reverse batch может зафиксировать восстановление строк до сохранения курсора и счётчика. При последующем отказе save_job() данные не должны дублироваться/теряться при повторе, но moved/progress становятся неточными. Подтверждённый открытый дефект точности; требуется fault-injection test и решение по восстановлению счётчика. Общий WordPress metadata API во время restore статически проверен; прямые SQL writers и конкурентные interleavings не проверены.


- §17.121: reverse restore сверяет moved с target минус фактический остаток значений в optimized table до следующего batch. Runtime fault injection на MySQL 8.0 подтвердил committed restore + отказ UPDATE job option + восстановление moved=2 на следующем запуске без повторного переноса. Duplicate include MyISAM adapter устранён. Финальные Static checks run 47484982826 и WordPress/WooCommerce runtime smoke run 47484982782 — success. Полный цикл миграции, MyISAM postmeta restore, конкурентные interleavings и пользовательский стенд остаются непроверенными.


## Что означает текущий статус

Плагин **не объявляется полностью исправленным или готовым к релизу**. Успешные Static CI и WordPress/WooCommerce runtime smoke подтверждают только те проверки, которые реально входят в workflow. В частности, Price Storage fault-injection на MySQL 8.0 прошёл, но полный цикл миграции/восстановления, MyISAM restore и конкурентные изменения цен не проверены. Также не закрыты пользовательские сценарии Group Rules, фактическое применение Dynamic Rules, Customer Pricing save/import/export/storefront, Registration Files upload/download и другие пункты раздела 11 runtime checklist. Проверки не повторять без причины: выполнять только сценарии, которые закрывают конкретный незакрытый пункт.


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

- 2026-12-05: В `public/class-b2bking-public.php` исправлены два дополнительных storefront callbacks `b2bking_active_price_under_range()` и `b2bking_active_price_under_range_variation()`: теперь активная цена под диапазоном использует индивидуальные tiers и индивидуальную базовую цену покупателя; при индивидуальной фиксированной цене без индивидуальных tiers не показывает group/B2C tier context. Без индивидуальных данных сохранён group/B2C fallback. Code commit: `5f406427e661f7ad0c7ac4ff2276474e314e6dd7`. Runtime на стенде pending, новые тесты не добавлялись. Подробности: audit §11.16.24.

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


## Checkout audit update — custom mapping persistence

- The shared order-meta callback now resolves the order customer to the parent account when shared subaccount fields are enabled. Custom-mapping field-group visibility and user-meta writes use the same resolved account ID.
- Guest orders without a customer account remain unchanged. Live subaccount custom-mapping checkout verification remains pending.


## Checkout audit update — custom mapping persistence

- The shared order-meta callback now resolves the order customer to the parent account when shared subaccount fields are enabled. Custom-mapping field-group visibility and user-meta writes use the same resolved account ID.
- Guest orders without a customer account remain unchanged. Live subaccount custom-mapping checkout verification remains pending.


- 2026-12-05: Price Storage admin UI: исправлен недоступный recovery path для paused/error jobs. Resume теперь доступен для forward и reverse migration через уже существующий AJAX endpoint; UI показывает Paused/Needs attention и не маскирует recovery как активную миграцию. Code commit: `291816da6fb3c6b8fe80210afcd245aee2551802`; runtime проверка Resume на локальном WordPress не проводилась. Подробности: audit §17.122.

- 2026-12-05: Price Storage bridge queue: исключение в `move_identity()` ранее только записывалось в `last_error`, после чего `flush_write_queue()` очищал всю очередь без постановки повторного сканирования. Исправлено: в catch выставляется pending для текущего blog context и планируется tick, чтобы оставшиеся legacy rows были повторно подобраны forward scan. Code commit: `5a4fe892cb991df1d56e4b8048322beb4df0fd2f`. Стендовое воспроизведение сбоя и повторного переноса не проводилось. Подробности: audit §17.123.

- 2026-12-05: Price Storage pending marker: `mark_pending()` ранее выполнял один optimistic CAS save и игнорировал отказ при конкурентном обновлении job revision. Добавлены до пяти попыток с повторным чтением revision; watchdog планируется только после успешной записи. Code commit: `2d0263f708fb552cf258ea370dbfa479aa5b47af`. Конкурентный runtime сценарий не воспроизводился. Подробности: audit §17.124.

- 2026-12-05: Price Storage Multisite bridge queue: при overflow в switched blog pending marker ранее выставлялся после `restore_current_blog()`, то есть не тому сайту; внешний цикл также прекращался и мог очищать очереди следующих сайтов без retry marker. Pending/tick теперь ставятся в контексте каждого затронутого сайта, внешний цикл продолжает обход оставшихся blog queues без выполнения новых элементов после исчерпания общего бюджета. Code commit: `7f199ebcc7a925a1ce04a2048437d3d81c204161`. Multisite runtime сценарий не запускался. Подробности: audit §17.125.

- 2026-12-05: Price Storage WP-CLI resume: команда `wp b2bking price-storage resume` ранее только планировала Action Scheduler tick и возвращала success, не вызывая CLI runner. При выключенном/недоступном Action Scheduler миграция оставалась на месте. После проверки resumable state команда теперь вызывает существующий `$this->run()`, как optimize и move-back. Code commit: `b9d1337c93dc06aa81dd56ddbcfc6b24631d1e9a`. Реальный WP-CLI запуск не проводился. Подробности: audit §17.126.

- 2026-12-05: Price Storage failure state: `record_failure()` ранее выполнял один CAS save; конкурентное изменение revision могло потерять ошибку/backoff/tick и оставить job в running до watchdog. Добавлены до пяти повторов при обычном batch exception path; вызов watchdog с expected revision сохраняет отказ от записи устаревшего состояния. Code commit: `c07372d9b17c4c3f573c9c51c035651c6ff35f34`. Конкурентный runtime race не воспроизводился. Подробности: audit §17.127.

- 2026-12-05: Исправлено несоответствие параметра CSV import: CRM link передавал WooCommerce `update_existing=1`, а Customer Pricing JS проверял только устаревший `b2bking_update_existing=1`. Теперь JS принимает оба параметра и отмечает штатный checkbox обновления существующих товаров. Commit: `bdea927ff06b7f85055fc828e30bc01e9096231b`. Runtime-проверка checkbox на экране импортера и сам CSV импорт не выполнялись.

- 2026-12-05: Customer Pricing JS labels: динамические подписи `Tiers`, `Save`, `Min. Quantity` и `Add Tier` переведены на PHP gettext-конфигурацию вместо английских литералов в JS. Охвачены создание tiers panel, добавление клиента в модальном окне и обновление счётчика tiers; AJAX/save flow не менялся. Commits: `f4cc5daa0a2dde4f0e1627bcb367a7931484025c`, `533deb11123153e7f3fb57b7031d78152672b70`, `a8042a70dab60d5e80931cbf36595515cb18269e`. Static checks run 492 и WordPress/WooCommerce runtime smoke test run 140 завершились успешно; фактическое отображение русского перевода требует соответствующих переводов text domain `b2bking`. Подробности: audit §11.16.42.

- 2026-12-05: Customer Pricing loading state: удалена жёстко заданная английская строка `Loading...` из JS; перевод теперь передаётся через PHP gettext config и экранируется перед выводом. AJAX flow не менялся. Commits: `439016d0bd57c5f58fe3e2ca394eb121381c250b`, `3d0296eb9f34be96768525b8c52743c50b0249f1`. Static checks run 496 и WordPress/WooCommerce runtime smoke test run 142 завершились успешно. Подробности: audit §11.16.43.

- 2026-12-05: Dynamic Rules bulk actions: серверная проверка ID добавлена для массового включения, отключения и удаления. Ранее AJAX endpoints принимали произвольные post ID и могли затронуть записи WordPress вне `b2bking_rule`; теперь принимаются только уникальные ID существующих Dynamic Rules. Code commit: `2fe3897622e8a66e831e670fd62e9b3414f73f58`. Static checks run 501 и WordPress/WooCommerce runtime smoke test run 143 — success. Runtime-проверка с подставным ID обычной записи не проводилась. Подробности: audit §11.16.44.

- 2026-12-05: Dynamic Rules editor: шаблон страницы редактирования теперь проверяет, что переданный через URL ID существует и относится к `b2bking_rule`, прежде чем читать заголовок и метаданные. Некорректный ID больше не вызывает обращение к свойству несуществующего объекта; чужая запись не подставляется в форму. Commit: `4f9c467db9763c3aab38dad1f3d601b54f764296`. Runtime-проверка некорректных URL ещё не проводилась. Подробности: audit §11.16.45.

- 2026-12-05: Dynamic Rules save: добавлена серверная allowlist-проверка `rule_what`, соответствующая 25 типам в редакторе. Произвольное значение отклоняется до публикации правила; раньше сервер проверял только непустое значение. Commit: `a77466b4272656fad4df727a9b0a761e0edbc9dd`. CI ещё не проверен. Подробности: audit §11.16.46.

- 2026-12-05: Dynamic Rules conditions: AJAX save теперь проверяет сериализованную структуру условий `name;operator;number|...`, допустимые типы, операторы и конечные неотрицательные числовые пороги; некорректный формат отклоняется до сохранения. Пустое поле остаётся допустимым. Commit: `7f52ca545fb21b547e74fc1051bf76123353cfe2`. CI пока не получен. Подробности: audit §11.16.47.

- 2026-12-05: Dynamic Rules audience validation: AJAX save теперь проверяет значение `rule_who`, существование опубликованных B2B-групп и пользователей, допустимые значения комбинированной аудитории, формат `user_<ID>` и отсутствие дубликатов. Некорректные массивы вместо строк также отклоняются. Commit: `149e3b31c2b606e6c687b497d2ac384cd1eb3815`. CI ожидает запуска; runtime-сценарий с подставными ID не выполнялся. Подробности: audit §11.16.48.

- 2026-12-05: Dynamic Rules numeric settings: приоритет теперь принимается только пустым либо целым неотрицательным числом в диапазоне PHP integer; режим количества ограничен значениями редактора `quantity/value`. Ранее `intval()` молча преобразовывал некорректные строки и отрицательные приоритеты. Commit: `b4c5112dcb71277ac2a22e0c7d6c7de8eb9b4e07`. CI ожидает запуска; отдельные некорректные POST-сценарии не выполнялись. Подробности: audit §11.16.49.

- 2026-12-05: Dynamic Rules target validation: сервер ограничивает `rule_applies` четырьмя вариантами редактора; для выбранных товаров/категорий/тегов проверяет формат, существование WooCommerce product или term в `product_cat`/настроенной taxonomy тегов и отсутствие дубликатов. Массивы вместо строк и неожиданные item IDs для режимов без выбора отклоняются. Commit: `11b4797b5eeb03ae6962537d7e6de68ab0783fb5`. CI ожидает запуска; отдельные некорректные POST-сценарии не выполнялись. Подробности: audit §11.16.50.

- 2026-12-05: Dynamic Rules payload hardening: scalar-only validation для стандартных полей AJAX save, nonce и ID правила; вложенные массивы/объекты в массивах ценовых уровней и строках информационной таблицы отклоняются. Корректные массивы tier/table остаются поддержаны. Commits: `33e2b6c07baa59e3017e40c3ec95e9988c55bb2b`, `596b552346b6c106c3e79884ab8adde9de50d231`. CI ожидает запуска; отдельные malformed POST сценарии не выполнялись. Подробности: audit §11.16.51.

- 2026-12-05: Во всех AJAX-обработчиках Dynamic Rules проверка nonce теперь предварительно проверяет скалярный тип, исключая TypeError при передаче массива/объекта в `wp_verify_nonce()`. Commit: `b47afc6abe64f755620856abc172371b40656500`. CI запущен; malformed nonce POST отдельно не тестировался. Подробности: audit §11.16.52.

- 2026-12-05: Dynamic Rules bulk actions: формат ID теперь проверяется строго до преобразования. Отклоняются отрицательные числа, числовые префиксы с суффиксами, дробные значения и строки с переполнением PHP integer; поддерживаются положительные integer и десятичные строки, которые передаёт редактор из `data-rule-id`. Проверка типа записи `b2bking_rule` сохранена. Commit: `df0cdbe8cdeddb28ce534e2e7e7e5c3efee63993`. Отдельные malformed POST runtime-сценарии не запускались. Подробности: audit §11.16.53.

- 2026-12-05: Dynamic Rules reorder: endpoint сортировки теперь валидирует каждый элемент payload до записи: обязательный массив с ID, строгий положительный integer/десятичная строка, отсутствие дубликатов и принадлежность записи к `b2bking_rule`. Неверный элемент отклоняет весь запрос до изменения `menu_order`; исключена ошибка при обращении к offset скалярного элемента и частичное обновление. Commit: `28cc7665452c11391e1732964d01ce023ef5a6a4`. Отдельные malformed POST runtime-сценарии не запускались. Подробности: audit §11.16.54.

- 2026-12-05: Dynamic Rules individual actions: переключение статуса и удаление больше не преобразуют произвольный `rule_id` через `intval()`; используется строгий parser положительного ID с проверкой переполнения и последующей проверкой post type. Toggle принимает только явные `true/false`, неизвестный статус не превращается в отключение правила. Commit: `728e2c4b8f6e00e807aca31588d8af62e3708b69`. Отдельные malformed POST runtime-сценарии не запускались. Подробности: audit §11.16.55.

- 2026-12-05: Dynamic Rules list AJAX: строковые поля поиска/фильтров проверяются на scalar перед санитизацией; page/per_page — строгие положительные целые, per_page ограничен 100. Некорректные массивы/объекты и невалидная пагинация отклоняются, а не преобразуются молча. Commit: `e151577b22bb09a90e778a1787d952e6ec1e0f29`. Отдельные malformed POST runtime-сценарии не запускались. Подробности: audit §11.16.56.

- 2026-12-05: Group Rules: все восемь AJAX nonce checks теперь проверяют scalar-тип до вызова `wp_verify_nonce()`; массивы/объекты отклоняются без PHP 8 TypeError. Commit: `a230fcd2a7618fe3edd3ef3237efeefe867d8332`. Отдельные malformed nonce POST-сценарии не запускались. Подробности: audit §11.16.57.

- 2026-12-05: Group Rules list AJAX: пять строковых фильтров проверяются на scalar до санитизации; page/per_page принимают только положительные целые, per_page ограничен 100. Невалидные массивы/объекты и параметры пагинации отклоняются до выборки. Commit: `b868aa0c0f9b4d7851c1223dab2a13b77712c3d5`. Отдельные malformed POST runtime-сценарии не запускались. Подробности: audit §11.16.58.

- 2026-12-05: Group Rules individual/bulk/reorder endpoints: добавлен строгий parser положительных ID; toggle принимает только `1/0`; bulk actions ограничены существующими `b2bking_grule`; reorder валидирует весь payload, структуру и уникальность ID до любых изменений порядка. Commit: `a46eb1f26cf00b2d068ce10cfc051f8675cd0850`. Отдельные malformed POST runtime-сценарии не запускались. Подробности: audit §11.16.59.

- 2026-12-05: Group Rules save AJAX: ID правила проверяется строго (0 для создания, положительный существующий формат для редактирования); scalar-проверка полей формы выполняется до санитизации и преобразования; пороги INF/не конечные числа отклоняются наряду с отрицательными/нечисловыми значениями. Commits: `c0af76a5db82e86f42cfcee51a447d969e3c6be1`, `e4619df1141d18bdf0c5e11617f1f7ef742024e4`. Отдельные malformed POST runtime-сценарии не запускались. Подробности: audit §11.16.60.

- 2026-12-05: Group Rules rolling period: устранено молчаливое усечение дробного `rule_rolling_days` при сохранении. Значение теперь проверяется как целое в диапазоне 0–800; rolling-условия дополнительно требуют минимум 1 день. Дроби, экспоненциальная запись и переполнение отклоняются. Code commit: `d299ddb57fdea741e713cee7ba6d1a71bdb41172`. Отдельные malformed POST runtime-сценарии не запускались. Подробности: audit §11.16.61.

- 2026-12-05: Registration Files AJAX: общий авторизатор и CRM-удаление больше не передают непроверенные nonce в WordPress nonce API. Значения проверяются на scalar до `wp_verify_nonce()`; некорректный nonce даёт контролируемый JSON 403 вместо PHP 8 TypeError. Commit: `048f93307aafa3f99464ecbb3e6cecf2a889bb7d`. Отдельные malformed nonce POST-сценарии не запускались. Подробности: audit §11.16.62.

- 2026-12-05: Registration Files upload: оптимизированный защищённый путь теперь принимает только стандартные типы полей PHP `$_FILES` (integer error/size, string tmp_name/name), успешный upload status, положительный размер и реальный временный upload-файл. Нестандартная структура передаётся штатному WordPress upload handler. Commit: `db69d8c145dc265006e69662647da42e32039a8a`. Отдельные malformed `$_FILES` runtime-сценарии не запускались. Подробности: audit §11.16.63.

- 2026-12-05: Early Access AJAX: три обработчика используют общий nonce validator, который проверяет scalar-тип обоих поддерживаемых nonce полей до вызова `wp_verify_nonce()`. Сохранена совместимость с существующими action names; массивы/объекты больше не приводят к PHP 8 TypeError. Commit: `35bac110b59371897955092ac378dfe3e06075b4`. Отдельные malformed nonce POST-сценарии не запускались. Подробности: audit §11.16.64.


- 2026-12-05: Early Access AJAX POST hardening: toggle, get-feature-info и submit-feedback теперь проверяют scalar-типы всех входных полей до wp_unslash()/санитизации. Добавлен общий `get_post_scalar()`; массивы/объекты отклоняются контролируемым JSON error, корректные строковые значения и существующий JS payload сохранены. Commit: `43a527f923e993c47de81c02e56a489c07a4b49c`. Отдельные malformed POST runtime-сценарии не запускались. Подробности: audit §11.16.65.


- 2026-12-05: Price Storage AJAX hardening: общий authorizer проверяет POST nonce на scalar до WordPress nonce API; malformed nonce получает JSON 403 вместо возможного PHP 8 TypeError. Подтверждения backup/paused/downgrade и move-back принимают только точное значение `1`, а не любое truthy-значение. Текущий JS уже отправляет именно `1`, контракт сохранён. Commit: `40bbcf6dfc31d2a21e5cc44223268ac5df1ec345`. Отдельные malformed POST runtime-сценарии и миграция на стенде не запускались. Подробности: audit §17.128.


- 2026-12-05: Price Storage persisted job-state validation: `normalize_job()` validates every numeric cursor/counter/timestamp/revision field, allowed direction/status values and string fields. Invalid persisted data is normalized to safe defaults and forces job status `error` rather than entering batch processing or causing PHP 8 type errors. Valid integer values and canonical integer strings remain supported. Commit: `ed9a96597e5f9319888ec1095e735cf9e54915a1`. CI pending; no corrupted-option runtime fixture or real migration executed. Audit §17.129.
