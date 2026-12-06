# Аудит объединения B2BKing Core и PRO в CodeMatrix B2B

**Цель:** получить один самостоятельный плагин CodeMatrix B2B на основе PRO 5.7.00 с необходимой функциональностью Core 5.2.80, без установки отдельного Core.

**Назначение журнала:** история сравнения исходных Core/PRO, архитектурных выводов, найденных дефектов и внесённых исправлений. Это хронологический технический журнал, а не текущая сводка состояния. Последний CI, текущий этап и открытые приёмочные блоки ведутся в [CORE-PRO-PROGRESS.md](CORE-PRO-PROGRESS.md); сценарии и доказательства проверок — в [CORE-PRO-RUNTIME-CHECKLIST.md](CORE-PRO-RUNTIME-CHECKLIST.md) и [TEST-COVERAGE-AUDIT.md](TEST-COVERAGE-AUDIT.md). Исторические результаты ниже относятся только к указанным в соответствующих записях commit и workflow run.

## 1. Контрольные источники

| Ветка | Зафиксированный commit | Назначение |
|---|---|---|
| `reference-core` | `35f2db04432b9645b8524f6cb4b7426775c759da` | Оригинальный Core 5.2.80 |
| `reference-pro` | `66e369ce626f72ea2613c05095ef89b64d742ba6` | Оригинальный PRO 5.7.00 |
| `reference-codematrixb2b` | `c7b2007b6a3337da70360d0812ff073fb5d8fb8a` | Предыдущая работа CodeMatrix на базе более раннего Core |
| `main` | `12d80752ea0da0aba0d7926698948a0f1e62ac5b` | Исторический baseline на момент начала сравнительного аудита; актуальное состояние ветки см. в текущем HEAD репозитория |

Все четыре ветки и контрольная ветка восстановления на момент начала аудита присутствуют. Исходные reference-ветки не изменяются.

## 2. Первичное сравнение структуры

По рекурсивным Git trees:

- Core: 205 файлов.
- PRO: 427 файлов.
- Текущий `main`: 428 файлов.
- В Core и PRO совпадает содержимое 131 файла.
- Ещё 30 файлов имеют одинаковые пути, но различаются по содержимому.
- В Core есть 44 пути, отсутствующие в PRO. Большая часть — изображения/материалы Core, `.distignore`, `readme.txt`, отдельный JS-файл и библиотека уведомлений.
- Единственный функциональный PHP-файл Core, отсутствующий по тому же пути в PRO, — `includes/class-b2bking-dashboard-stats.php`. В PRO соответствующий файл находится по пути `admin/class-b2bking-dashboard-stats.php` и имеет тот же blob SHA: `c919c5c2927362d32f8c3ecb7a5bb1c55244a81b`.

Предварительный вывод: PRO уже содержит практически весь PHP-код Core в собственной структуре. Поэтому переносить весь Core в PRO или копировать его поверх PRO не следует. Нужно установить, какие части PRO уже реализуют Core-функциональность, какие элементы были перемещены/изменены, и что именно сейчас требует активного Core.

## 3. Как устроена текущая зависимость от Core

### 3.1. Bootstrap двух плагинов

В оригинальном Core:

- объявляется константа `B2BKINGCORE_DIR`;
- загружается класс `B2bkingcore`;
- если уже определена `B2BKING_DIR`, Core не запускает собственный экземпляр `B2bkingcore`, а только проверяет наличие класса `B2bking` и обновляет option `b2bking_main_active`.

В PRO:

- объявляется `B2BKING_DIR`;
- запускается собственный класс `B2bking`;
- класс `B2bking` не наследуется от `B2bkingcore`;
- код PRO при этом проверяет наличие `B2BKINGCORE_DIR` в нескольких местах.

Таким образом, при совместной установке Core выступает не просто как набор файлов, а также как маркер активированной зависимости, от которого PRO включает отдельные участки функциональности и административного интерфейса.

### 3.2. Найденные зависимости в PRO

В `includes/class-b2bking.php` обнаружены:

- проверка Core при регистрации account endpoints;
- проверка Core при подключении платёжных gateway;
- проверка Core перед загрузкой модулей;
- регистрация AJAX action `b2bking_core_install`;
- метод `install_b2bking_core()`, который обращается к WordPress.org API по slug `b2bking-wholesale-for-woocommerce`, устанавливает архив и активирует отдельный Core.

В `admin/class-b2bking-admin.php` обнаружены:

- проверки Core при запуске отдельных административных сценариев и уведомлений;
- отдельная страница/экран требования Core;
- сообщение об установке или активации Core;
- условная загрузка административных ресурсов;
- AJAX-интерфейс установки Core.

Точные места зафиксированы в исходниках веток `reference-pro` и `main`; перед изменением каждый участок нужно рассмотреть вместе с окружающим кодом и вызываемыми функциями.

### 3.3. Что это означает для объединения

Недостаточно удалить кнопку установки Core и метод `install_b2bking_core()`. Нужно последовательно устранить все проверки, которые выключают функциональность при отсутствии `B2BKINGCORE_DIR`, и убедиться, что соответствующая реализация действительно находится в самом CodeMatrix B2B.

Не следует просто объявлять `B2BKINGCORE_DIR` фиктивной константой ради прохождения проверок. После объединения единый плагин должен использовать собственный bootstrap и собственные пути, а не имитировать наличие второго плагина.

### 3.4. Точный список найденных точек в текущем main

В `includes/class-b2bking.php`:

| Строка | Назначение |
|---:|---|
| 18 | Account endpoints не регистрируются без WooCommerce и `B2BKINGCORE_DIR`. |
| 788 | Регистрируется AJAX action `b2bking_core_install`. |
| 885 | Платёжные gateway подключаются только при наличии WooCommerce и Core. |
| 1004 | Без `B2BKINGCORE_DIR` прекращается загрузка модулей customer pricing, early access, dynamic rules и group rules. |
| 5159 | Метод `install_b2bking_core()` устанавливает отдельный Core. |

В `admin/class-b2bking-admin.php`:

| Строка | Назначение |
|---:|---|
| 79 | Часть административной и order-логики запускается только при наличии WooCommerce и Core. |
| 1006 | Onboarding notification ограничено наличием Core. |
| 1048 | Review notification ограничено наличием Core. |
| 1097 | Welcome redirect прекращается, если Core не активен. |
| 12673 | При отсутствии Core создаётся отдельная страница меню-заглушка. |
| 12695 | Рендерится экран установки/активации Core. |
| 12751 | JS-запрос вызывает AJAX action `b2bking_core_install`. |
| 15569 | Глобальные admin resources загружаются только при наличии Core. |
| 16314 | В административном notice проверяется наличие Core. |
| 16371 | Второй JS-сценарий также вызывает `b2bking_core_install`. |

Обе точки установки Core в административном классе используют один AJAX action. Удалять нужно всю связку: регистрацию action, метод установки, экран-заглушку, notice и оба JS-вызова. Но сначала проверить, какие ресурсы и функции должны загружаться без внешнего Core.

### 3.5. Предварительное разделение зависимостей

Не все проверки Core имеют одинаковый смысл:

- **Функциональные gates:** account endpoints, gateways, modules и административная логика. После объединения должны работать внутри одного плагина при наличии необходимых зависимостей WordPress/WooCommerce.
- **Интерфейс установки Core:** меню-заглушка, notice, AJAX installer и JS-кнопки. После объединения должны быть удалены.
- **Onboarding/review/welcome:** уведомления и редирект должны быть привязаны к активации CodeMatrix B2B, а не к наличию второго плагина.
- **Admin resources:** требуется отдельно определить, какие скрипты/стили должны загружаться на экранах CodeMatrix B2B; нельзя без проверки просто снять условие.
- **WooCommerce guards:** проверки `WC_PLUGIN_FILE` сохраняют смысл и не должны удаляться вместе с проверками Core.

## 4. Первичная проверка пересечения классов

Сопоставление объявлений методов в основных PHP-классах показывает значительное пересечение Core и PRO:

| Область | Методы Core | Совпадающие имена в соответствующем классе PRO |
|---|---:|---:|
| Центральный класс | 48 | 47 |
| Global Helper | 101 | 101 |
| Admin | 105 | 95 |
| Settings | 10 | 10 |
| Public | 19 | 18 |
| Dynamic Rules | 10 | 10 |
| Activator | 2 | 2 |

Эти числа являются навигационной статистикой по объявлениям методов, а не окончательным доказательством функционального соответствия: часть методов в PRO перемещена между классами и файлами. Например, метод индивидуальной цены, отсутствующий в центральном классе PRO, присутствует в PRO public-классе. Проверку нужно выполнять по всему коду, а не только по одноимённым файлам.

Отдельно проверить:
- методы Core, которые не найдены в соответствующем классе PRO;
- функции, перенесённые в другие классы;
- отличия реализаций одноимённых методов;
- callbacks, hooks и условия, из-за которых часть логики может не запускаться;
- изменения в activator и uninstall lifecycle.

## 5. Состояние текущего main

Сравнение дерева `main` с `reference-pro` показывает, что текущий `main` сохраняет структуру PRO: совпадают все основные пути, а различия сосредоточены в десяти файлах и двух документах.

Важные изменения `main`, которые необходимо сохранить при дальнейшей работе:

- удалён старый механизм лицензирования и автоматических обновлений PRO;
- библиотека Plugin Update Checker сохранена в `includes/assets/lib/plugin-update-checker/`;
- PUC не подключается как активный updater;
- сохранена документация `docs/LICENSE-MECHANISM-AUDIT.md`;
- действует `docs/NAMING-STANDARD.md`.

Нельзя заменять `main` целиком содержимым `reference-pro`: это вернёт уже удалённые части старого механизма и потеряет текущие изменения CodeMatrix.

В текущем `main` главный файл объявляет `B2BKING_DIR`, но не объявляет `B2BKINGCORE_DIR`. При этом проверки `B2BKINGCORE_DIR` и Core installer всё ещё присутствуют в центральном и административном классах. Это подтверждает, что устранение внешней зависимости — отдельная необходимая задача.

## 6. Как использовать предыдущую работу CodeMatrix

Ветка `reference-codematrixb2b` и её документы содержат предыдущую работу по:

- переименованию PHP-классов и методов;
- сохранению старых имён через compatibility aliases/wrappers;
- анализу WordPress hooks и других интеграционных точек;
- анализу options, user meta, post meta и transients;
- связям CSS, DOM и JavaScript;
- сохранению vendor-кода и публичных контрактов.

Эта ветка основана на более раннем Core 5.2.80, а не на PRO 5.7.00. Поэтому её нельзя переносить поверх `main` целиком. Её аудитные документы используются как источник уже проделанной аналитики и правил совместимости. Каждое соответствие нужно перепроверять на текущем PRO-коде: в PRO есть дополнительные классы, методы, модули и frontend/admin-сценарии.

Текущий `docs/NAMING-STANDARD.md` в `main` остаётся обязательным стандартом. Более ранние правила из reference-ветки не должны автоматически подменять действующий стандарт.

## 7. Следующие шаги аудита

1. Составить полный список всех проверок `B2BKINGCORE_DIR`, Core installer hooks, методов и административных экранов в текущем `main`.
2. Для каждой проверки определить, какую функциональность она включает/выключает и чем заменить условие в самостоятельном плагине.
3. Сопоставить все Core PHP-компоненты с PRO не только по путям, но и по классам, методам, callbacks и фактическим вызовам.
4. Отдельно проверить Core-only методы, перемещённые методы, изменения activator, административных экранов, gateway, dynamic rules и email classes.
5. Сопоставить предыдущие CodeMatrix-изменения с PRO 5.7.00: определить, какие переименования/исправления можно перенести, а какие требуют повторной адаптации.
6. Подготовить окончательную карту объединения: «уже есть в PRO», «есть в PRO, но gated by Core», «перенесено/изменено», «действительно отсутствует», «не переносить».
7. Только после завершения карты подготовить согласованный набор изменений для `main`.

## 8. Ограничения текущего этапа

- Исходные ветки `reference-core`, `reference-pro` и `reference-codematrixb2b` не изменять.
- Не заменять весь `main` содержимым PRO или Core.
- Не переносить Core целиком без подтверждённой необходимости.
- Не возвращать старое лицензирование и старый PRO updater.
- Не удалять и не переименовывать PUC.
- Не переименовывать storage keys, публичные hooks, AJAX actions, CPT и другие внешние/сохранённые идентификаторы автоматически.
- Не проводить runtime-проверки на стенде без отдельного согласования.
- Все изменения в `main` выполнять небольшими проверяемыми этапами, сверяясь с действующей документацией.

**Текущий результат:** подтверждено, что PRO уже содержит почти весь функциональный PHP-код Core, а отдельный Core в первую очередь обеспечивает bootstrap-маркер, административный сценарий установки и несколько условий включения функциональности. Следующий этап — полный аудит этих условий и проверка оставшихся различий, а не механическое копирование файлов Core.


## 9. Сверка методов Core и PRO между файлами

Для семи основных PHP-файлов проведён дополнительный поиск объявлений методов и функций по всему набору этих файлов, а не только внутри одноимённых файлов.

| Показатель | Core 5.2.80 | PRO 5.7.00 |
|---|---:|---:|
| Уникальные имена методов/функций в семи файлах | 285 | 929 |
| Методы/функции Core, для которых имя не найдено ни в одном из семи файлов PRO | 10 | — |

**Результат:** все остальные методы Core имеют одноимённую реализацию где-либо в этих классах PRO. Это подтверждает, что переносить Core-классы целиком не требуется. Однако совпадение имени не доказывает совпадение поведения: реализации многих методов в PRO изменены и должны оцениваться по назначению и call chain.

### 9.1. Два подтверждённых перемещения методов

| Метод | Расположение в Core | Расположение в PRO | Решение |
|---|---|---|---|
| `b2bking_individual_pricing_fixed_price()` | `includes/class-b2bking.php` и `public/class-b2bking-public.php` | `public/class-b2bking-public.php` | Использовать PRO public implementation |
| `b2bking_disable_payment_methods()` | `public/class-b2bking-public.php` | `includes/class-b2bking.php` | Использовать PRO central implementation |

### 9.2. Десять Core-методов, которые не нужно переносить

| Метод | Что делает в Core | Решение для единого плагина |
|---|---|---|
| `b2bking_limit_groups_number_text()` | Ограничивает Core двумя группами | Не переносить: это ограничение бесплатной версии, которого нет в PRO |
| `b2bking_offers_page_content()` | Показывает заглушку с предложением купить Premium | Не переносить |
| `b2bking_fields_page_content()` | Показывает Premium-заглушку | Не переносить |
| `b2bking_conversations_page_content()` | Показывает Premium-заглушку | Не переносить |
| `b2bking_display_modules_cards()` | Рендерит карточки платных модулей | Не переносить как Core upsell UI |
| `b2bking_profeatures_page_content()` | Страница рекламных Premium-функций | Не переносить |
| `b2bking_orderform_page_content()` | Рекламная страница Premium order form | Не переносить |
| `b2bking_tieredpricing_page_content()` | Рекламная страница Premium tiered pricing | Не переносить |
| `b2bking_businessregistration_page_content()` | Рекламная страница Premium business registration | Не переносить |
| `load_dashboard_resources()` | Core-specific загрузчик ресурсов dashboard | Не переносить: PRO использует `load_global_admin_resources()`, а построение графиков находится в `admin/assets/js/adminglobal.js` |

**Уточнение по onboarding:** `b2bking_onboarding_notification()` существует и в PRO. Она не относится к Core-only методам. В текущем `main` её содержимое сохранено, но запуск ограничен проверкой `B2BKINGCORE_DIR`; после объединения нужно снять именно это ограничение, сохранив сам сценарий уведомления.

### 9.3. Dashboard statistics

Core-файл `includes/class-b2bking-dashboard-stats.php` отсутствует в PRO по прежнему пути. В PRO он находится в `admin/class-b2bking-dashboard-stats.php`. Blob SHA обоих файлов совпадает: `c919c5c2927362d32f8c3ecb7a5bb1c55244a81b`.

Это перенос файла по структуре, а не отсутствующая функциональность. Использовать PRO-путь.

## 10. Core-only файлы и ресурсы

Сравнение деревьев выявило 44 файла Core, для которых нет такого же пути в PRO. Важные группы:

- `.distignore` и `readme.txt` — пакетирование и документация WordPress.org Core;
- `admin/assets/dashboard/cssjs/dashboard.js` — отдельный Core dashboard script; в PRO соответствующие функции отрисовки графиков находятся в `admin/assets/js/adminglobal.js`;
- `includes/assets/lib/notify/notify.min.js` — библиотека, отсутствующая в PRO; переносить только при обнаружении реального consumer;
- `includes/class-b2bking-dashboard-stats.php` — класс статистики, перенесённый в PRO в каталог `admin/` и имеющий идентичное содержимое;
- `upgrade-pro-optimized.png` и изображения `module-*.png` — материалы Core upsell/Pro Features UI, который не является частью функциональной основы PRO.

**Вывод:** среди Core-only путей не обнаружен отдельный функциональный PHP-компонент, который нужно просто скопировать в PRO. Ресурсы оцениваются по их реальным consumers; одинаковые по назначению файлы PRO остаются приоритетным источником.

## 11. Предыдущие наработки CodeMatrix из reference-codematrixb2b

Эта ветка содержит предыдущую переработку Core 5.2.80, а не готовую версию PRO. Её нельзя целиком копировать в `main`: PRO 5.7.00 содержит значительно больше методов, классов и пользовательских сценариев. Детальная область повторного применения naming migration зафиксирована в `docs/PRO-NAMING-MIGRATION-AUDIT.md`.

Сопоставление файлов по соответствующим путям (с учётом переименования `class-codematrix-b2b` → `class-b2bking`) дало 199 пар файлов: 169 имеют одинаковые blob SHA, 30 отличаются. Отличающиеся файлы включают не только PHP-классы, но и CSS/JS, переводы, email-классы и шаблоны. Поэтому прежнюю работу нужно переносить по конкретным решениям, а не по принципу «заменить файл».

### 11.1. Что обязательно сохранить как подход и совместимость

В предыдущем CodeMatrix Core были выполнены:

- переименование собственных PHP-классов и внутренних имён с сохранением старых class aliases;
- переименование внутренних реализаций 174 public methods с сохранением прежних public names через deprecated wrappers;
- переименование двух private methods;
- переход внутренних вызовов accessor на `codematrix_b2b_get_instance()` при сохранении `b2bking()` как legacy wrapper;
- перевод внутренних обращений на CodeMatrix-константы с сохранением legacy aliases;
- перевод 1 116 gettext-вызовов на text domain `codematrix-b2b` с сохранением legacy domain/catalog fallback;
- синхронная работа PHP, CSS, DOM и JavaScript при переименовании локальных идентификаторов;
- сохранение публичных WordPress/WooCommerce hooks, AJAX action names, nonce, CPT, roles, storage keys, asset handles и других внешних контрактов.

Для PRO нужно повторно применить согласованный naming standard к расширенному коду. Старую карту методов использовать как базу соответствий, но заново проверить каждый метод и consumer на PRO 5.7.00. Новые методы PRO в старой карте отсутствуют.

### 11.2. Предыдущие функциональные и интерфейсные изменения

| Предыдущая работа CodeMatrix | Что установлено для PRO | Решение |
|---|---|---|
| Снятие UI-блокировок с подтверждённых Dynamic Rule типов | В PRO варианты `raise_price`, `bogo_discount`, `fixed_price`, `hidden_price`, `tiered_price`, `free_shipping`, `minimum_order`, `maximum_order`, `required_multiple`, `tax_exemption_user`, `tax_exemption`, `add_tax_percentage`, `add_tax_amount` доступны без атрибута `disabled`; реализации PRO присутствуют | Отдельный перенос не нужен |
| Удаление PRO purchase modal из Core | В PRO и текущем `main` проверенные PHP/JS/CSS/POT-файлы уже не содержат удалённый modal flow | Повторно не удалять; решение уже соблюдено |
| Исправление CSS-селекторов сообщений Conversations после CodeMatrix DOM rename | В PRO исходная разметка использует B2BKing selectors; прежний фикс с CodeMatrix hyphenated selectors нельзя переносить буквально | Повторить проверку после применения нового naming layer к PRO |
| Перевод admin menu labels в gettext | PRO использует собственные menu registration и text domain `b2bking`; проверить все строки меню и перевести при CodeMatrix i18n-этапе | Перепроверить на PRO, не копировать старый Core patch вслепую |
| Аудит Premium-функций Core | В Core часть экранов и функций была закрыта заглушками/атрибутом `disabled`; PRO содержит расширенную реализацию | Не переносить Core заглушки и не считать наличие Core callback доказательством готовности функции |

Отдельные документы старой ветки — `PHP-METHOD-CROSS-REFERENCE.md`, `STORAGE-KEY-CROSS-REFERENCE.md`, `WORDPRESS-API-CROSS-REFERENCE.md`, `FRONTEND-NAMING-AUDIT.md`, `ASSET-AUDIT.md` и `PREMIUM-FEATURE-AUDIT.md` — сохраняются как аналитическая база. Их line references и выводы относятся к Core 5.2.80 и должны быть обновлены после сопоставления с PRO.

## 12. Полная карта найденных Core-зависимостей в main

Дополнительно просмотрены основные runtime PHP-файлы PRO-derived `main`, включая bootstrap, центральный класс, Admin, Public, Activator, MCP, gateway/block classes, email classes и основные модули.

### 12.1. Условия, блокирующие функциональность

| Файл и строки | Текущая роль Core-проверки | Что должно произойти после объединения |
|---|---|---|
| `includes/class-b2bking.php:18` | Не регистрирует account endpoints без WooCommerce и Core | Сохранить WooCommerce guard, убрать Core guard |
| `includes/class-b2bking.php:885` | Не подключает payment gateways без WooCommerce и Core | Сохранить WooCommerce guard, убрать Core guard |
| `includes/class-b2bking.php:1004` | Прекращает загрузку customer pricing, early access, dynamic rules и group rules | Загрузку определять настройками и контекстом, а не наличием второго плагина |
| `public/class-b2bking-public.php:27` | Блокирует практически всю регистрацию frontend hooks при отсутствии Core | Сохранить проверку WooCommerce, убрать проверку Core |
| `admin/class-b2bking-admin.php:79` | Ограничивает часть Admin/order logic | Разделить реальную WooCommerce dependency и искусственную Core dependency |
| `admin/class-b2bking-admin.php:1006` | Ограничивает onboarding notification | Сохранить уведомление при активном едином плагине и WooCommerce |
| `admin/class-b2bking-admin.php:1048` | Ограничивает review notification | Сохранить только необходимые продуктовые условия, без Core |
| `admin/class-b2bking-admin.php:1097` | Блокирует welcome redirect без Core | Welcome flow должен принадлежать единому плагину |
| `admin/class-b2bking-admin.php:15569` | Ограничивает глобальные Admin resources | Загружать ресурсы на соответствующих экранах CodeMatrix B2B без Core |
| `includes/class-b2bking-activator.php:685` | Отключает welcome redirect state без Core | Убрать Core gate, сохранив лимит показов и user state |
| `includes/components/class-b2bking-mcp.php:1443–1444` | MCP сообщает ошибку `core_plugin_inactive` | Удалить ложную ошибку внешней зависимости; заменить проверкой готовности единого плагина |

### 12.2. Установщик и административные заглушки

| Файл и строки | Что удалить после проверки call graph |
|---|---|
| `includes/class-b2bking.php:788` | AJAX registration `b2bking_core_install` |
| `includes/class-b2bking.php:5159–5188` | `install_b2bking_core()` и скачивание/активацию отдельного Core |
| `admin/class-b2bking-admin.php:37` | Регистрацию Core requirement page |
| `admin/class-b2bking-admin.php:12671–127xx` | Core requirement page, install/activate UI и JS |
| `admin/class-b2bking-admin.php:16313–163xx` | Admin notice об установке/активации Core и второй JS installer call |

### 12.3. MCP compatibility contract

MCP status сейчас возвращает поле `core_plugin_active`, основанное на `defined('B2BKINGCORE_DIR')`. После объединения оно перестанет отражать реальное состояние продукта.

Нельзя без отдельного решения просто удалить поле из MCP response: у него могут быть внешние consumers. Перед реализацией нужно зафиксировать совместимый ответ. Предпочтительный вариант для переходного периода — сохранить legacy field как compatibility alias, отражающий встроенную доступность Core-функций, и добавить ясный новый статус интеграции; setup check `core_plugin_inactive` при этом убрать.

### 12.4. Что не найдено

В просмотренных runtime PHP-файлах не обнаружены рабочие зависимости от `B2BKINGCORE_VERSION`, классов `B2bkingcore*`, префикса функций `b2bkingcore_*` или option `b2bking_main_active`. Это указывает, что основная техническая зависимость PRO в текущем `main` завязана на Core marker `B2BKINGCORE_DIR`, а не на вызовы Core-классов. После implementation pass выполнен повторный поиск по всем 62 first-party PHP-файлам продукта (без vendor PUC и generated language catalogs): ссылок на Core marker, Core version constant, Core classes/prefixes и installer action не осталось.

## 13. Архитектурный вывод

Для единого CodeMatrix B2B не требуется физически объединять два одинаковых набора классов:

1. Оставить PRO 5.7.00 функциональной основой.
2. Не копировать Core PHP-классы, методы и dashboard stats: их реализация уже присутствует в PRO, иногда в другом файле.
3. Убрать внешнюю зависимость на Core: installer, Core requirement UI, искусственные gates и Core-specific MCP health check.
4. Перенести CodeMatrix naming/compatibility work на расширенный PRO-код по актуальному `docs/NAMING-STANDARD.md`.
5. Повторно применить только те интерфейсные и функциональные исправления из reference-codematrixb2b, которые подтверждены на PRO и не дублируются его текущей реализацией.
6. Сохранить storage keys, CPT, WordPress/WooCommerce hooks, AJAX contracts, nonce, внешние callbacks и vendor assets до отдельного compatibility decision.
7. Не возвращать старый PRO licensing/updater; сохранить библиотеку Plugin Update Checker в текущем состоянии.

**Текущий статус:** сравнительный аудит методов, Core-only файлов и прежней CodeMatrix работы выполнен. Первый этап устранения внешней зависимости Core уже внесён в `main` коммитом `93352d0e0b949b69b6549639b671de681d5b5e54`. Статическая проверка подтверждена; runtime-проверки не выполнялись.


## 14. Порядок первого implementation pass

После статического аудита безопаснее разделить устранение зависимости на небольшие последовательные изменения. Не снимать все Core gates одной глобальной заменой.

### Pass A — удалить отдельную установку Core

1. Удалить регистрацию AJAX action `b2bking_core_install` из центрального класса.
2. Удалить метод `install_b2bking_core()` целиком.
3. Удалить Core requirement menu registration и экран-заглушку.
4. Удалить Core install/activate notice из `b2bking_plugin_dependencies()`, сохранив предупреждение об отсутствии WooCommerce.
5. Удалить второй installer notice и его JS-вызов.
6. Проверить, что ни один оставшийся UI consumer не вызывает удалённый AJAX action.

### Pass B — включить функциональность внутри одного плагина

1. В центральном классе убрать только проверки `B2BKINGCORE_DIR` из account endpoints, gateways и module loader; проверки WooCommerce сохранить.
2. В Public убрать только Core dependency из frontend bootstrap; WooCommerce guard оставить.
3. В Admin снять Core gates с callbacks, onboarding/review notices и welcome redirect; ограничения прав и WooCommerce оставить.
4. В `load_global_admin_resources()` сохранить условную загрузку ресурсов по экрану. Удаление внешнего Core condition должно быть отдельной правкой структуры `if/else`, чтобы не потерять media loading для `user-edit.php` и `profile.php`.
5. В Activator разрешить welcome redirect state без Core; сохранить ограничение количества показов и существующие user meta.
6. Для MCP убрать ошибку отсутствующего Core и сохранить переходную совместимость status response.

### Pass C — проверка независимости

Статически повторно искать:

- `B2BKINGCORE_DIR`, `B2BKINGCORE_VERSION`;
- `B2bkingcore*` и `b2bkingcore_*`;
- `b2bking_core_install`, `install_b2bking_core`;
- Core requirement menu callbacks, notices и тексты;
- `core_plugin_inactive` и другие сообщения о необходимости отдельного Core.

Затем вручную проверить, что каждый снятый gate не скрывал отдельную функциональность, а только блокировал уже присутствующий код PRO. Runtime-проверки выполняются отдельным согласованным этапом на тестовом WordPress/WooCommerce сайте.

**Важно:** Pass A и Pass B выполнены в первом implementation pass. Все правила из `docs/NAMING-STANDARD.md` и `docs/LICENSE-MECHANISM-AUDIT.md` сохранены.


## 15. Первый implementation pass — Core dependency removal

**Ветка:** `main`  
**Commits:** `93352d0e0b949b69b6549639b671de681d5b5e54` (удаление внешней зависимости) и `02c36848311f0572fe7ed94b4ead47f4de2acfad` (WooCommerce guard для модульного загрузчика).  
**Сообщение первого commit:** `refactor: remove standalone Core dependency`

Изменены пять first-party PHP-файлов:

1. `includes/class-b2bking.php`
   - удалена регистрация AJAX action `b2bking_core_install`;
   - удалён метод `install_b2bking_core()`, который скачивал и активировал отдельный Core;
   - снята Core-проверка с account endpoints и payment gateways, WooCommerce checks сохранены; module loader теперь отдельно требует активный WooCommerce;
   - снят Core gate перед загрузкой customer pricing, early access, dynamic rules и group rules; добавлена явная проверка WooCommerce, чтобы не загружать эти модули без их основной платформы.

2. `admin/class-b2bking-admin.php`
   - удалена регистрация и реализация Core requirement menu page;
   - удалён экран установки/активации отдельного Core и его inline installer JS;
   - удалён Core installer notice из `b2bking_plugin_dependencies()`, предупреждение об отсутствии WooCommerce сохранено;
   - onboarding/review notices и welcome redirect больше не требуют `B2BKINGCORE_DIR`;
   - глобальные Admin resources больше не блокируются наличием отдельного Core;
   - сохранена отдельная загрузка media на `user-edit.php` и `profile.php`.

3. `public/class-b2bking-public.php`
   - frontend bootstrap теперь зависит от WooCommerce, а не от отдельного Core.

4. `includes/class-b2bking-activator.php`
   - welcome redirect state больше не отключается при отсутствии Core;
   - ограничение показа welcome page и user meta сохранены.

5. `includes/components/class-b2bking-mcp.php`
   - MCP status сохраняет legacy поле `core_plugin_active` как compatibility alias со значением `true`;
   - добавлено поле `core_integrated: true`;
   - ложная ошибка `core_plugin_inactive` удалена из setup checks.

### Статическая проверка после commit

- Во всех пяти изменённых файлах нет `B2BKINGCORE_DIR`, `B2BKINGCORE_VERSION`, installer action/method, Core requirement screen references и `core_plugin_inactive`.
- Повторный поиск по всем 62 first-party PHP-файлам продукта не выявил оставшихся ссылок на отдельный Core.
- WooCommerce dependency checks сохранены.
- Старый licensing/updater механизм не восстанавливался.
- PUC library не изменялась и остаётся в репозитории.
- Reference branches не изменялись.

**Не выполнялось:** PHP lint и runtime-проверка WordPress/WooCommerce. Поэтому этот commit подтверждает статическое удаление внешней зависимости, но ещё не подтверждает runtime-работу всех включённых модулей и frontend/admin сценариев.

### Актуализация дальнейших действий

Перечень проверок из первоначального implementation pass больше не является актуальным планом в исходной формулировке: часть сценариев уже проверена на локальном стенде, часть исследована статически, часть остаётся непроверенной. Точное разделение `PASS` / `NOT TESTED` ведётся в `docs/CORE-PRO-RUNTIME-CHECKLIST.md`; при продолжении работы использовать его, а не повторять весь первоначальный список.

Массовая CodeMatrix naming/compatibility migration **отложена**. Не начинать переименование и не использовать этот этап как следующий шаг до отдельного решения пользователя.

## 16. Group Rules module — source parity and AJAX scope hardening (2026-12-04)

The Group Rules PRO module and its log class were compared with `reference-pro`. Before the targeted fix, both files were identical by blob SHA. The module's normal integration path is already present in the unified bootstrap: it loads only when WooCommerce and the relevant Early Access / Group Rules switches are enabled, registers its order-status and periodic handlers, and removes the legacy order-status callbacks while the PRO engine is active.

### 16.1. AJAX mutation scope issue

The inherited `ajax_save_rule()` and `ajax_delete_rule()` handlers checked the nonce and `manage_woocommerce` capability but accepted a supplied post ID without verifying its post type. A crafted request from an authorized Group Rules screen could therefore pass an unrelated WordPress post ID into `wp_update_post()` or `wp_delete_post()`.

### 16.2. Fix in main

Commit: `5ee6ff442e8429556a7aa41c882a11538ad87fd2`.

- `ajax_save_rule()` now verifies that an existing ID resolves to a `b2bking_grule` post before updating it.
- `ajax_delete_rule()` now verifies that the ID resolves to a `b2bking_grule` post before permanent deletion.
- The existing nonce and capability checks remain in place.
- Other Group Rules AJAX mutation handlers were inspected and already validate the target post type.
- No post meta keys, CPT slugs, AJAX action names, nonce names or storage contracts were changed.
- `reference-pro` remains read-only and unchanged.

Static verification confirms both type checks execute before the respective mutation calls. Runtime rejection-path and normal CRUD checks remain pending.

### 16.3. Parent/subaccount order aggregation

A second inherited Group Rules issue was found during order-index review. The order-status callback normalizes subaccount orders to the top parent account, but the initial recent-history rebuild and all-time totals previously queried only that parent customer ID. This made historical totals inconsistent with subsequent status-change deltas for subaccount orders.

In `main`, the order index now resolves the parent plus descendant subaccount IDs when parent-account equivalence is enabled, with cycle protection. The same ID set is used by recent-order rebuilds, HPOS SQL totals, classic post-based SQL totals and the WOOCS batched fallback. When parent-account equivalence is disabled, only the current customer ID is counted.

Implementation commits: `bd7ed6a`, `dd97ce6`. Static checks confirm all query paths use the same account ID set and the classic SQL placeholders align with their arguments. Runtime order-history and group-transition tests remain pending.

### 16.4. Order-index initialization and first/last-order conditions

Further review of the same Group Rules order-index path found:

- An initialized index with no recent order days was rebuilt repeatedly because the fast-path also required a non-empty `days` map. The fast-path now relies on the explicit `init` marker, so an initialized empty map is retained.
- First/last-order date conditions queried only the parent customer ID. They now select the earliest/latest order across the same parent and descendant-subaccount ID set used by spend/count calculations.
- Status changes now invalidate first/last-order-date transients as well as spend/count transients. The first-time index rebuild path also invalidates cached dates.

Code commit: `c73ad5957785486ae0204be587bb4b7b06430234`. Static checks confirmed the intended query and invalidation paths. No runtime test or PHP lint is claimed.

### 16.5. Persistent Object Cache invalidation

The inherited Group Rules cache invalidator deleted transient rows directly from `wp_options`. That did not guarantee eviction from an external persistent Object Cache. The module now tracks per-user spend/count/date transient keys in user meta and calls `delete_transient()` for each tracked key, while retaining SQL cleanup for legacy database rows. Cache key prefixes were versioned so pre-fix values in an external cache are not reused after upgrade.

Implementation commits: `3ac17ff`, `22364e9`. Static checks confirm all per-user spend/count/date cache writes use the tracking helper. Persistent Object Cache runtime testing remains pending.

### 16.6. Group Rules cron lifecycle

The module previously registered deactivation cleanup only when the optional Group Rules module was loaded. If its switches were disabled or WooCommerce was unavailable, an existing recurring event could be left in WP-Cron.

The unified plugin now:
- registers deactivation cleanup unconditionally in the main plugin bootstrap, with a fallback when the optional class is not loaded;
- clears the Group Rules recurring event and batch state on `init` whenever WooCommerce or the Early Access / Group Rules switches are disabled;
- registers the module's recurring schedule later on `init` when the module is enabled;
- removes the duplicate conditional deactivation-hook registration from the module file.

Implementation commits: `801b42b`, `6745375`, `40023ff`. Static review only; plugin deactivation and WP-Cron runtime behavior remain to be tested.


## 17. Customer Pricing / Customer Price Lists (2026-12-04)

Изучение вкладки **B2BKing → Клиенты → тестовый покупатель → Pricing** завершено на уровне отображения интерфейса и статического анализа исходников.

Подтверждено пользователем на локальном стенде:
- вкладка Pricing открывается;
- поиск существующего товара и отображение найденной строки работают;
- поля Regular/Sale Price и действия строки отображаются;
- редактор tiers раскрывается и отображает поля количества/значения.

Не запускались: сохранение/удаление цен и tiers, CSV export/import, применение индивидуальных цен на витрине. Данные тестового покупателя и настройки не изменялись. Подробный журнал — `docs/CORE-PRO-RUNTIME-CHECKLIST.md`, §11.16.

Статический анализ выявил дефект обратной связи: Save All сообщал Saved независимо от результата отдельных AJAX-запросов, а сетевая ошибка сохранения одной строки оставалась без статуса. Исправлено в `modules/customer-pricing/customer-pricing.js`, commit `a5361aabde4b1ccd43f87f0dde6f3e15ec942148`. Ошибка теперь отображается при неуспешном ответе или сетевом сбое; runtime-проверка исправления не проводилась.

Дополнительно в AJAX-обработчиках обнаружено отсутствие проверки целевых ID: после nonce/capability проверки обработчики могли передать в мета-операции несуществующий user ID или ID записи, не являющейся товаром WooCommerce. Исправлено в `modules/customer-pricing/class-customer-pricing.php`, commit `78cd52d30b4923d88e32977625bc0f43e7f2dcb1`: загрузка списка проверяет пользователя, модальное окно товара — WooCommerce product/variation, сохранение цен и tiers — обе сущности. Проверки выполняются до чтения/изменения соответствующих метаданных. Runtime-проверка некорректных ID не проводилась.

Связанные точки интерфейса:
- B2BKing → Клиенты → профиль покупателя → Pricing;
- карточка товара → Individual prices → Manage;
- профиль пользователя WordPress — административные средства работы с индивидуальными ценами.

Дальнейшие действия на стенде не нужны без конкретной причины. Не создавать тестовые записи, не менять цены/tiers и не нажимать Save/Save All/× без отдельного разрешения. Нейминг и массовое переименование остаются отложенными.


### 17.1. Customer Pricing — проверка числовых значений

В modules/customer-pricing/class-customer-pricing.php обработчик save_price() дополнен предварительной валидацией числовых значений до любых записей (commit 1dcc1e7c8721238f3a31ef6834e0dbe0527d3af2).

Проверяются:
- Regular/Sale Price: пустое значение либо неотрицательное десятичное число; произвольные символы и нечисловые значения отклоняются;
- tiers: ожидаемая структура массива, положительное минимальное количество, неотрицательное значение цены/скидки;
- процентный режим tiers: скидка ограничена диапазоном 0–100%;
- полностью пустые строки редактора tiers пропускаются, частично заполненные строки отклоняются.

Валидация всех полей выполняется до set_user_product_prices() и set_user_product_tiers(), чтобы не допустить частичного сохранения при ошибке одного из уровней. Поддерживаются десятичный разделитель WooCommerce и точка. Порядок tiers и отношение Sale Price к Regular Price не нормализуются и не ограничиваются без подтверждённого требования совместимости.

Статическая проверка исходника; runtime-проверка не выполнялась. Данные стенда не изменялись.


### 17.2. Customer Pricing — совместимость поиска с Price Storage

Найден дефект пути поиска в альтернативном хранилище индивидуальных цен. При пустом поиске список строился через `B2bking_Price_Storage::query_customer_products()` и объединял строки `wp_postmeta` с таблицей `b2bking_customer_prices`. При непустом поиске CRM переходил на прямой SQL-запрос к `wp_postmeta`, из-за чего цены, уже перенесённые в таблицу, могли исчезать из результатов поиска.

Исправлено двумя коммитами:
- `aee98a012273961c9898222665c7bd2e05938588` — Customer Pricing вызывает storage query независимо от наличия поискового запроса;
- `b2761685254bb780a05be7204a0b3883659b37ce` — `query_customer_products()` поддерживает фильтр по названию, SKU и ID поверх объединённого источника.

Standard storage path оставлен без изменений. Статическая проверка; runtime-проверка Standard/Optimized и CSV import/export не выполнялась.


### 17.3. Customer Pricing — CSV export/import и Price Storage

Статически проверены оба направления обмена.

Экспорт защищён nonce и capability `manage_woocommerce`, валидирует пользователя и формирует WooCommerce CSV с колонками `Meta: b2bking_regular_price_user_<user_id>`, `Meta: b2bking_sale_price_user_<user_id>` и `Meta: b2bking_product_pricetiers_user_<user_id>`. Значения извлекаются через helper-методы. Это важно для Optimized Price Storage: его `default_post_metadata` возвращает виртуальные значения из таблицы, поэтому экспорт не привязан напрямую к физическому наличию мета-строк.

Импорт открывает штатный WooCommerce importer, включает режим обновления существующих товаров через параметр `b2bking_update_existing=1`, а колонки `Meta:` предназначены для записи соответствующих пользовательских метаданных. Price Storage bridge отслеживает `added_post_meta` / `updated_post_meta`, распознаёт все три пользовательских ключа и переносит их в альтернативную таблицу через очередь на `shutdown`.

Отдельный дефект поиска в Optimized mode исправлен в коммитах `aee98a012273961c9898222665c7bd2e05938588` и `b2761685254bb780a05be7204a0b3883659b37ce` (см. §17.2).

CSV import/export и фактический перенос импортированных метаданных не запускались. Вывод о совместимости основан на статическом анализе путей Woo importer и Price Storage bridge; проверка на стенде остаётся NOT TESTED.


### 17.4. Customer Pricing — корректная обработка нулевой индивидуальной цены

Валидация Customer Pricing разрешает неотрицательные значения, включая `0` (см. §17.1). В PHP `empty('0')` возвращает `true`, поэтому отдельные участки расчёта ошибочно воспринимали сохранённую нулевую Regular/Sale Price как отсутствие индивидуальной цены. В результате в зависимости от точки вызова могла подставляться групповая/обычная цена или включаться групповое tiered pricing.

Исправлено в трёх файлах:

- `includes/class-b2bking.php` — AJAX/административный путь индивидуальных Regular/Sale Price, проверки tiers, расчёт и отображение в корзине;
- `public/class-b2bking-public.php` — витрина, карточка товара и вариации, таблицы tiers, bundle/cart pricing и отображение цены;
- `public/class-b2bking-dynamic-rules.php` — защита индивидуально установленной цены от последующего fixed-price Dynamic Rule.

Проверки наличия индивидуальных метаданных заменены на сравнение с пустой строкой: fallback с ID пользователя на legacy user_login выполняется только при отсутствии значения `''`, а `'0'` считается заданной ценой. В AJAX-пути добавлен отдельный признак наличия индивидуальной цены, чтобы ноль не терялся при финальном выборе между индивидуальной и групповой ценой.

Проверки `custom_set_price` теперь отличают отсутствующее значение `false` от явно установленного `0`. Это сохраняет нулевую цену при последующих фильтрах группового tiered pricing и Dynamic Rules.

Коммиты:
- `66813896e71e3ddd98aa4365c6c7e944755a942a` — административный/AJAX путь;
- `53c4ec8898c2ec4425b59f0b180355e03353edeb` — витрина, вариации и корзина;
- `023f9591f34f474eda8c26539556d93b86831ab5` — защита в Dynamic Rules.

Статическая проверка после изменения подтвердила, что в трёх затронутых файлах не осталось `empty($individual_meta_price)`, `empty($individual_meta_regular_price)` и аналогичных проверок sale-поля. Runtime-проверка нулевых цен на стенде не проводилась; цены, товары, корзина и настройки стенда не изменялись.


### 17.5. Customer Pricing — приоритет групповых цен и Dynamic Rules

Статически прослежены фильтры цены товара/вариации, Sale Price, tiered pricing и пересчёт корзины. Текущая последовательность в публичной части:

1. Индивидуальная Regular Price применяется к `woocommerce_product_get_price` / `get_regular_price` с приоритетом `999`.
2. Групповая и сохранённая tiered pricing обрабатывается с приоритетом `1001`. Если у покупателя есть индивидуальная цена без собственной таблицы tiers, групповая таблица не должна её подменять. При наличии индивидуальных tiers используется индивидуальная таблица.
3. Fixed Price Dynamic Rule применяется позже, с приоритетом `9999`. Если правило подходит пользователю и товару, метод возвращает рассчитанную фиксированную сумму, а не сравнивает её с входящей индивидуальной/групповой ценой. Исключение — совпадение с уже сохранённым `custom_set_price`.
4. Для таблиц tiers индивидуальные tiers выбираются раньше групповой таблицы. Dynamic Tiered Price Rule рассматривается, когда сохранённая таблица отсутствует, либо когда явно включён фильтр `b2bking_rules_override_product_price_tiers`.

**Discount Everywhere:**

- Индивидуальный Sale Price фильтруется с приоритетом `9999`.
- Dynamic Rule `discount_everywhere` формирует Sale Price позже, с приоритетом `99999`. Расчёт начинается с `$product->get_regular_price()`, то есть с Regular Price после предыдущих ценовых фильтров (индивидуального, группового/tiered и Fixed Price Rule).
- Если динамическое правило проходит условия, код рассчитывает цену после скидки и выбирает минимальную из цен подходящих правил. В корзине обработчик Customer Pricing зарегистрирован на `woocommerce_before_calculate_totals` с приоритетом `999`, а Dynamic Rules — `99999`; последний читает итоговый Sale Price и устанавливает цену позиции корзины.
- Автоматическое сравнение скидки с уже заданной Sale Price по умолчанию выключено: `b2bking_discount_rules_only_larger_than_sale_price` по умолчанию возвращает `false`. При включении существующая проверка сравнивает только стандартные WooCommerce `_regular_price` / `_sale_price`, не customer-specific и не group sale meta.
- Фильтр `b2bking_discount_rules_start_with_sale_price` также по умолчанию выключен и при включении использует стандартный WooCommerce `_sale_price`; он не подставляет индивидуальную или групповую Sale Price.

Это описание фактического порядка хуков и текущего поведения унаследованной логики, а не изменение ценовой политики CodeMatrix B2B. Само по себе более позднее выполнение Dynamic Rule не считается дефектом: Fixed Price и Discount Everywhere являются отдельными правилами, способными задавать цену/скидку для выбранных пользователей или групп. Решение о том, должны ли индивидуальные договорные цены защищаться от этих правил или участвовать в их расчёте, нельзя менять неявно; оно должно быть задано отдельно как продуктовая политика.

В этом разделе код не изменялся. Статический анализ; runtime-матрица пересечения индивидуальной цены, group price, fixed-price rule и Discount Everywhere не запускалась. Цены и правила на стенде не менялись.

### 17.6. AJAX pricing — выравнивание приоритета group tiers и Fixed Price Rule

В отдельном AJAX-пути основной класс `B2bking` регистрирует ценовые фильтры внутри `wp_doing_ajax()`. Этот путь используется отдельно от `B2bking_Public`, который создаётся для frontend-запросов. До исправления AJAX-регистрация имела следующую последовательность:

- индивидуальная цена: приоритет `999`;
- `B2bking::b2bking_tiered_pricing_fixed_price`: приоритет `9999`;
- `B2bking_Dynamic_Rules::b2bking_dynamic_rule_fixed_price`: также `9999`, но регистрировался раньше group-tiered callback.

При одинаковом приоритете group-tiered callback исполнялся после fixed-price callback. Если для группы существовала таблица tiers, этот обработчик в определённой ветке мог вернуть цену из таблицы без сравнения с уже рассчитанной Dynamic Fixed Price. Поэтому AJAX-путь мог дать другой результат, чем storefront, где group tiers работают на `1001`, а Fixed Price Rule — на `9999`.

Исправлено: шесть регистраций `B2bking::b2bking_tiered_pricing_fixed_price` для простых товаров, вариаций и variation price arrays перенесены с `9999` на `1001`. Теперь оба пути используют одну последовательность: индивидуальная цена `999` → group tiers `1001` → Fixed Price Rule `9999`. В код добавлен комментарий с этим порядком.

Коммит: `15acc07fa49199d352381688615833334c7cb853` — изменение приоритетов; `5b5edfb830f76c0362f8597d132df085fd0bca57` — поясняющий комментарий.

Смысл Fixed Price Rule согласуется с документацией B2BKing: правило задаёт конкретную цену при выполнении условий. Документация не описывает отдельный порядок разрешения конфликта с групповой таблицей tiers: https://b2bkingplugin.com/docs/dynamic-rules-discount-free-shipping-fixed-price-hidden-price-minimum-order-maximum-order-tax-exemption-required-multiple-add-tax-fee/.

Статическая проверка подтверждает, что все шесть AJAX-регистраций теперь имеют приоритет `1001`, а Dynamic Fixed Price остаётся на `9999`. Runtime-сценарий с одновременным group tier и Fixed Price Rule не запускался; цены/правила на стенде не менялись.

### 17.7. Discount Everywhere — request scope для custom_set_price и cart/storefront precedence

В ходе проверки Discount Everywhere прослежен маркер `custom_set_price`. Он используется ценовыми фильтрами как признак того, что другой обработчик уже установил цену для пары product/user; при совпадении значения фильтр возвращает входящую цену без повторного применения групповой, tiered или Dynamic Rule цены.

Найден дефект жизненного цикла: `set_global_data_update()` сохранял весь массив `b2bking_global_data` в транзиент на 30 дней. В него попадал и `custom_set_price`, хотя это не долговременная настройка или кэш результата, а координационное состояние ценовых обработчиков. В следующем запросе старая отметка могла загружаться и случайно совпадать с новой входящей ценой, блокируя последующее применение фильтра.

Исправлено в `includes/class-b2bking-global-helper.php`, commit `f6606864a470d56583882a16ab3ee6fbe2d88005`:
- при загрузке общего transient устаревший `custom_set_price` удаляется из локального массива;
- в split-transient mode ключ `custom_set_price` не загружается из отдельного transient, а инициализируется как request-local массив;
- `set_global_data_update()` исключает этот ключ из записи как в общем transient, так и в split-transient mode;
- запись и чтение маркера между функциями в пределах одного PHP-запроса сохраняются.

Статически проверены оба режима хранения и все ветви чтения/записи маркера в Global Helper. Старый persisted marker больше не участвует в вычислениях; остальные ключи `global_data` продолжают храниться 30 дней.

**Отдельное расхождение Discount Everywhere, пока без изменения продуктовой политики:**

- На витрине `b2bking_dynamic_rule_discount_sale_price()` получает уже отфильтрованный Sale Price, но при совпавшем правиле рассчитывает новый Sale Price от текущего filtered Regular Price. Само наличие ранее заданной individual/group Sale Price не прекращает расчёт.
- В корзине Customer Pricing сначала может выполнить `set_price()` и выставить `custom_set_price` для индивидуальной или групповой Sale Price (приоритет `woocommerce_before_calculate_totals` — `999`). Dynamic Rules выполняется позже (`99999`), но при совпадении маркера с Sale Price возвращает прежнюю цену без динамической скидки.
- Следовательно, при наличии individual/group Sale Price поведение storefront и cart может различаться. Это связано не только с порядком хуков, но и с тем, какую цену система считает договорной/приоритетной. Не меняем это поведение до фиксации продуктовой политики: защищать индивидуальную/групповую Sale Price от Discount Everywhere либо разрешать Dynamic Rule заменять её.

Статус: request-scope исправление внесено и проверено статически; runtime-проверка не проводилась. Никакие цены, товары, корзины и правила на стенде не изменялись.

### 17.8. Discount Everywhere — актуальная сумма корзины в cart-value условиях

В условиях `cart_total_value` в Discount Everywhere обнаружено использование `$cart->cart_contents_total` внутри обработчиков, работающих на `woocommerce_before_calculate_totals` (включая callback с приоритетом `99999`). Это значение нельзя считать актуальной суммой на этой стадии WooCommerce: `WC_Cart::calculate_totals()` сначала вызывает `reset_totals()`, затем запускает `woocommerce_before_calculate_totals`, и только после этого создаёт `WC_Cart_Totals`, который рассчитывает суммы позиций. Поэтому при проверке условия в price/cart callbacks `cart_contents_total` ещё не рассчитан и может быть равен нулю. Источник: https://github.com/woocommerce/woocommerce/blob/trunk/plugins/woocommerce/includes/class-wc-cart.php.

Исправлено в `public/class-b2bking-dynamic-rules.php`: добавлен единый helper `b2bking_dynamic_rule_get_cart_total_value()`.

Helper:
- проходит текущие позиции корзины и использует цену объекта товара, уже прошедшую ценовые фильтры (в том числе Customer Pricing);
- рассчитывает сумму каждой позиции через `wc_get_price_excluding_tax()` с актуальным количеством;
- сохраняет расширяемость через существующий фильтр `b2bking_line_total_rules` и добавляет фильтр `b2bking_dynamic_rule_cart_total_value` для итоговой суммы;
- кэширует один снимок суммы на объект корзины в пределах запроса; обработчик `woocommerce_before_calculate_totals` обновляет снимок после Customer Pricing и до применения Discount Everywhere.

Все cart-value проверки Discount Everywhere переведены на этот helper: вычисление Sale Price, HTML цены товара, обработчик пересчёта корзины, отображение цены строки корзины и sale badge. Поэтому условие использует один и тот же снимок во всех этих путях и не меняется во время последовательной обработки товаров.

База условия теперь явно определена как сумма текущих цен позиций без налогов, доставки, сборов и купонных скидок. Это предрасчётная сумма после Customer Pricing и до применения Discount Everywhere; она не зависит от ещё не рассчитанных WooCommerce totals и не создаёт циклической зависимости от самой скидки.

Коммиты: `f11f671d0319ac60bc13a781f6b13de9e7840020` — helper и замена cart-total чтений в расчёте/корзине; `32b24dc28595f131abe5e34bcd5776d7cd9a3cd9` — request-local snapshot с обновлением перед применением скидки; `d9c1f972ccb837e708d479a8d0864f92c5a4d448` — единая база для HTML цены и sale badge.

Статическая проверка подтвердила, что в пяти целевых Discount Everywhere методах больше нет чтения `cart_contents_total`; все используют helper. Runtime-проверка cart-value условий не запускалась. Корзина, товары, купоны, цены и правила тестового стенда не изменялись.

### 17.9. Dynamic Rules — валидация ценовых значений и нижняя граница скидки

В `B2BKing_Dynamic_Rules_Pro::ajax_save_rule()` значение `rule_howmuch` ранее приводилось через `floatval()` и сохранялось без серверной проверки диапазона. Числовое поле редактора имело `step=0.01`, но не задавало `min` / `max`; JS проверял только заполненность. Поэтому запрос мог сохранить отрицательную сумму/процент, а процентную скидку — больше 100%.

Исправлено в `modules/dynamic-rules/class-dynamic-rules-pro.php`, commit `c1097e16506353e16f1641859dba79d51c97f054`:
- для `discount_amount`, `discount_percentage`, `raise_price` и `fixed_price` исходное значение должно быть scalar, непустым и числовым;
- отрицательные и нечисловые значения отклоняются на сервере до создания/обновления опубликованного правила;
- `discount_percentage` ограничен диапазоном 0–100%;
- `raise_price` не ограничивается сверху 100%, поскольку это процент увеличения цены, но отрицательные значения запрещены;
- нулевая скидка/фиксированная цена допустимы.

Дополнительно защищён расчёт в `public/class-b2bking-dynamic-rules.php`, commit `015886cf99fee83d0f2e89978a2d85dc2c8f4af8`: суммы после скидки по фиксированной сумме и проценту ограничены снизу нулём в обоих повторяющихся расчётных путях (Sale Price getter и sale badge). После внешнего фильтра `b2bking_final_discounted_price` итоговая Sale Price также нормализуется до значения не ниже нуля.

Это не устанавливает минимальную коммерческую цену выше нуля: 100% скидка и бесплатный товар по-прежнему допустимы. Проверка относится к ценовым типам правил; другие типы `howmuch` не переинтерпретированы.

Статическая проверка кода выполнена. Runtime-сохранение отклонённых значений и применение скидок не запускались; существующие правила, цены и данные тестового магазина не изменялись.

### 17.10. Discount Everywhere — единый howmuch для цены, корзины и sale badge

В пяти связанных путях Discount Everywhere используется фильтр `b2bking_discount_everywhere_howmuch`, позволяющий изменить сумму/процент конкретного правила до расчёта. Основной Sale Price getter применял этот фильтр и затем выполнял валютную конвертацию, но четыре дублирующих обработчика после проверки условий повторно читали `b2bking_rule_howmuch` напрямую из post meta и повторяли только WCCS-конвертацию.

Из-за этого обработчики формирования HTML цены, пересчёта корзины, отображения цены строки корзины и sale badge могли использовать исходное значение правила, игнорируя модифицированное значение из `b2bking_discount_everywhere_howmuch`. Основная Sale Price при этом рассчитывалась с учётом фильтра. Следовательно, при подключённом расширении/интеграции, меняющем howmuch через этот фильтр, расчёт и вспомогательное отображение могли расходиться.

Исправлено в `public/class-b2bking-dynamic-rules.php`, commit `43ecc40411d8134c0b447579afd5df1c5339e231`: повторные чтения `b2bking_rule_howmuch` и повторная WCCS-конвертация удалены из четырёх дублирующих путей. Они используют уже подготовленное в начале обработки значение — результат `b2bking_discount_everywhere_howmuch` с выполненной валютной конвертацией.

Статическая проверка пяти методов подтвердила: каждый содержит ровно одно применение фильтра `b2bking_discount_everywhere_howmuch`, ровно одну WCCS-конвертацию суммы, а повторных прямых чтений `b2bking_rule_howmuch` внутри этих методов нет.

Runtime-проверка кастомного фильтра и различающихся валют не проводилась. Правила и настройки тестового магазина не изменялись.

### 17.11. Group Rules — проверка загрузки и редактирования сохранённых правил

Проверены шаблон редактора `modules/group-rules/includes/templates/group-rule-pro-editor.php`, обработчик сохранения `ajax_save_rule()`, нормализация условий и чтение правил движком в `modules/group-rules/class-group-rules-pro.php`.

**Совместимость условий и значений:**
- Старые значения `order_value_*` преобразуются редактором в новые ключи условий; оператор восстанавливается из суффиксов `_higher` / `_lower`, если отдельное meta-поле оператора отсутствует.
- Порог читается из нового `b2bking_rule_threshold` с fallback на старое `b2bking_rule_howmuch`.
- Границы `between` и rolling-период читаются из соответствующих новых meta-полей.
- Целевая группа читается из нового `b2bking_rule_target_group` с fallback на `b2bking_rule_who`.
- Сохранение записывает новые ключи и совместимые старые ключи. Старые amount-условия продолжают нормализоваться движком.
- Дополнительной проблемы в этих одиночных полях по статическому анализу не обнаружено.

**Подтверждённое ограничение старого формата исходных групп:**

Старый B2BKing мог хранить несколько исходных групп как:
- `b2bking_rule_agents_who = multiple_options`;
- фактический список — отдельно в `b2bking_rule_agents_who_multiple_options`.

Движок PRO и список правил умеют раскрывать этот формат. Шаблон редактора, однако, восстанавливает только значение `b2bking_rule_agents_who` и строит одиночные radio controls. При значении `multiple_options` ни одна radio option не соответствует сохранённому значению; JS также отправляет только одну выбранную radio option. Поэтому старое правило с несколькими исходными группами нельзя безопасно открыть и пересохранить через текущий редактор: исходный список не восстанавливается в интерфейсе, а серверная проверка обязательного `rule_source_groups` отклоняет пустое значение. Нельзя заменять такое правило одной группой — это изменило бы область применения.

Ограничение подтверждено и исправлено в пункте 17.12. Дополнительно при следующем проходе отдельно проверить обработку некорректного `rule_id` до вызова `get_post($rule_id)->post_title`.

Первоначальный вывод был сделан статически; runtime-проверка редактирования не выполнялась.


### 17.12. Group Rules — восстановление и сохранение нескольких исходных групп

Исправлено в редакторе и обработчике сохранения:
- редактор восстанавливает список из `b2bking_rule_agents_who_multiple_options`, если основное значение равно `multiple_options`;
- выбор исходных групп переведён на множественный выбор; «Все группы» остаётся взаимоисключающим вариантом;
- для одной выбранной группы сохраняется прежний формат `group_ID`;
- для нескольких групп сохраняется маркер `multiple_options` и отдельный массив ID в legacy meta `b2bking_rule_agents_who_multiple_options`, который уже читает движок PRO;
- сервер проверяет каждый ID и требует, чтобы исходные группы существовали, имели тип `b2bking_group` и статус `publish`;
- при сохранении одиночного выбора или «Все группы» устаревший массив множественного выбора удаляется, чтобы он не влиял на последующие чтения;
- JS синхронизирует переключатели, сводку, предпросмотр и данные AJAX; пустой выбор не проходит проверку формы и серверную валидацию.

Изменены:
- `modules/group-rules/includes/templates/group-rule-pro-editor.php`;
- `modules/group-rules/admin/assets/js/group-rule-pro-editor.js`;
- `modules/group-rules/class-group-rules-pro.php`.

Формат хранения совместим с уже существующим `parse_group_ids()`, списком правил и runtime evaluator. Существующие правила и данные магазина не изменялись. Статическая проверка согласованности полей/мета выполнена; runtime-проверка сохранения нескольких групп не выполнялась.


### 17.13. Group Rules — защита страницы редактора от некорректного ID

В шаблоне редактора `group-rule-pro-editor.php` загруженный `rule_id` теперь проверяется через `get_post()` до чтения метаданных. Если запись отсутствует или относится не к типу `b2bking_grule`, редактор завершает запрос ответом 404 вместо обращения к `post_title` у `null` или редактирования чужой записи. Заголовок существующего правила берётся из уже проверенного объекта записи.

Дополнительно загрузчик одиночной исходной группы принимает как новый формат `group_ID`, так и числовой legacy ID.

CSS выровнен для radio- и checkbox-контролов множественного выбора. Изменены шаблон и `group-rule-pro-editor.css`. Статическая проверка; runtime-проверка некорректного URL не выполнялась.


### 17.14. Group Rules — точное количество дней в rolling-периоде

При сверке 18 условий редактора с нормализацией и evaluator проверена функция `date_range_for_type()`. Для `spent_rolling` и `order_count_rolling` начало диапазона ранее вычислялось как текущая дата минус `N` дней, а конец включал текущий день. Поскольку `sum_days_between()` включает обе границы (`>= start` и `<= end`), условие «последние N дней» фактически охватывало **N+1 календарных дней**.

Исправлено в `modules/group-rules/class-group-rules-pro.php`, commit `01129ab0d860ca8034c0d8076bdc226a52b99434`: начало rolling-диапазона теперь рассчитывается как текущая дата минус `N-1` дней. Например, период 1 день включает только сегодняшний день, а период 90 дней — сегодняшний и предыдущие 89 календарных дней. Верхняя граница и включительная семантика сравнения не менялись.

В рамках этого же прохода сопоставлены все 18 значений, доступных в редакторе, с `compute_condition_value()`: восемь денежных условий, восемь условий количества заказов и два условия давности первого/последнего заказа поддерживаются evaluator; legacy `order_value_*` ключи нормализуются в движке. Для старых суффиксов `_higher` / `_lower` редактор восстанавливает оператор, если отдельное meta-поле оператора отсутствует.

Статическая проверка выполнена по коду. Runtime-проверка rolling-периодов не проводилась; данные магазина, правила, заказы и пользователи не изменялись.


### 17.15. Group Rules — единая обработка дочерних заказов в HPOS и classic storage

Сверка источников данных выявила расхождение в подсчёте заказов:
- HPOS-запрос all-time totals уже исключал дочерние заказы условием `parent_order_id = 0`.
- Classic SQL-запрос учитывал все записи `shop_order`, в том числе дочерние (`post_parent != 0`).
- Построение дневного индекса, WOOCS-обход для all-time totals и поиск первой/последней покупки также не задавали единое ограничение на родительский заказ.
- Обработчик смены статуса мог применить delta дочернего заказа к индексу, хотя HPOS all-time totals такой заказ исключал.

Исправлено в `modules/group-rules/class-group-rules-pro.php`, commit `13e9c0b6e8d306eab23b21bfb44ef3d110a4961d`:
- Classic SQL теперь использует `p.post_parent = 0`, как HPOS — `parent_order_id = 0`.
- Все соответствующие `wc_get_orders()` запросы ограничены `parent => 0`: дневной индекс, WOOCS all-time totals, первая и последняя покупка.
- Обработчик изменения статуса игнорирует заказ с `get_parent_id() > 0`, чтобы дочерний заказ не попадал в delta-индекс.

Таким образом, все расчёты Group Rules используют одну политику: учитываются только заказы верхнего уровня. Это устраняет различия между HPOS, classic storage, WOOCS и инкрементальным обновлением индекса.

Статическая проверка выполнена. Runtime-сравнение HPOS/classic и сценарии с дочерними заказами не проводились; записи магазина не изменялись.


### 17.16. Group Rules — календарные периоды в часовом поясе WordPress

Сверены подписи условий в редакторе с границами, которые использует evaluator:
- Previous year / quarter / month — предыдущий завершённый календарный период.
- Year to date / Quarter to date / Month to date — от начала текущего календарного периода до текущей даты.
- Rolling — последние N календарных дней; включительная граница уже исправлена в §17.14.

Смысл и границы завершённых периодов соответствовали подписям редактора, включая переходы года для предыдущего квартала и месяца. Однако реализация использовала current_time('timestamp') вместе с PHP date() / strtotime(). Эти функции не гарантируют работу в часовом поясе WordPress: PHP timezone сервера может отличаться от timezone магазина. При этом ключи дневного индекса формируются через WC_DateTime::date('Ymd') в часовом поясе магазина. Аналогично, строки локального времени первого/последнего заказа передавались в DateTime без явного часового пояса. Это создавало риск рассинхронизации на границах суток, месяцев, кварталов и при переходах DST.

Исправлено в modules/group-rules/class-group-rules-pro.php, commit f39e5f0e7ac55738c089184b2a3a4af14be2ec1a:
- Расчёт предыдущего и текущего года, месяца, квартала и rolling-диапазона переведён на current_datetime() и календарные операции DateTimeImmutable::modify(), работающие в timezone WordPress.
- Формирование начала и конца дневного индекса использует тот же объект текущей даты WordPress.
- Сравнение ключей Ymd в sum_days_between() больше не преобразует строки дат через системные strtotime() / date(); разделители удаляются, после чего сравниваются календарные ключи.
- Расчёт количества дней от первой/последней покупки явно использует wp_timezone().
- Дневные маркеры периодического пересчёта также формируются в часовом поясе WordPress.

Статическая сверка подтвердила, что в календарных вычислениях модуля больше не используются current_time('timestamp'), PHP date() и strtotime(); вызовы WC_DateTime::date() оставлены для получения локальной даты самого заказа. Условия Previous period, YTD/QTD/MTD и rolling сохраняют прежнюю семантику.

Runtime-проверки на сайте с отличающимся PHP timezone, на границах DST и на реальных заказах не проводились. Данные магазина, правила, заказы и пользователи не изменялись.

### 17.17. Group Rules — точная длина окна первоначального построения дневного индекса

При сверке rolling-периодов с глубиной дневного индекса обнаружено расхождение на одну календарную дату. `ORDER_INDEX_MAX_DAYS` установлен в 800, а запрос первоначального построения индекса начинался с даты «сегодня минус 800 дней» и включал конечную дату «сегодня». Поскольку диапазон `date_created => YYYY-MM-DD...YYYY-MM-DD` в WooCommerce включает обе даты в часовом поясе сайта, первоначальный запрос мог охватывать 801 календарный день. Это расходилось с лимитом в 800 дней и с `prune_days()`, который ограничивает количество сохранённых дневных ключей значением 800.

Исправлено в `modules/group-rules/class-group-rules-pro.php`, commit `88e516699bf0fbd36a0b0e37f38fcdd26c4dd16e`: начало диапазона теперь вычисляется как «сегодня минус `ORDER_INDEX_MAX_DAYS - 1` дней». При включительных границах это даёт ровно 800 календарных дат. Семантика самих rolling-условий не меняется: их границы уже рассчитываются отдельно и включают ровно N дней.

Основание для включительности границ `date_created`: официальная документация WooCommerce, раздел `wc_get_orders()` / Date — https://developer.woocommerce.com/docs/features/orders/wc-get-orders/.

Статически проверены значение лимита, начало и конец диапазона, включительная семантика запроса и согласованность с `prune_days()`. Runtime-перестроение индекса на магазине не выполнялось; данные пользователей и заказы не изменялись.


### 17.18. Group Rules — согласованность операторов, порогов и отображения

Проверена цепочка редактор → AJAX-сохранение → meta → evaluator → список правил для всех операторов:
- greater — строгое `>`;
- greater_equal — включительное `>=`;
- less — строгое `<`;
- less_equal — включительное `<=`;
- between — включительный диапазон `[min, max]`.

Семантика evaluator совпадает с подписями в редакторе. В ходе проверки обнаружены и исправлены следующие дефекты:
- PHP-оператор `?:` воспринимал сохранённый порог `0` как отсутствие нового значения и мог подставлять устаревший `b2bking_rule_howmuch`. В списке правил, редакторе и evaluator fallback теперь выполняется только для пустой строки или `null`; нулевой порог сохраняется как допустимое значение.
- Для `between` скрытое поле одиночного порога оставалось HTML-required, а сервер требовал его, хотя оператор использует только min/max. JS снимает required с одиночного поля при выборе диапазона; сервер допускает пустое одиночное значение только для `between`, а нижнюю/верхнюю границы проверяет на числовое значение, неотрицательность и min ≤ max.
- Проверка и отображение границ диапазона через truthy-проверку скрывали допустимые нулевые значения. Используется явная проверка пустоты и числового формата.
- Пороги условий «дней с первой/последней покупки» отображались как денежные суммы. Теперь они выводятся с единицей «days»; диапазоны выводятся как диапазон дней.
- Старое условие `order_value_total` исторически использовало включительную проверку `>=`. Если у старого правила нет meta оператора, редактор, список и evaluator теперь восстанавливают `greater_equal`, сохраняя прежнюю граничную семантику.

Изменения:
- `modules/group-rules/class-group-rules-pro.php`: commits `3b0998e4ecef2331a2b00625e535e4aefcb284cc` и `b128b023be1a91874768b94aea126e86a9555cf6`;
- `modules/group-rules/includes/templates/group-rule-pro-editor.php`: commits `bc8285366c5dedd3fe6992928e2e96524f1b6199` и `b20c89775a5e1189578f66be97a5564ff51f5430`;
- `modules/group-rules/admin/assets/js/group-rule-pro-editor.js`: commit `3cd4e39f7d358340cc636f922bb3f165cce3e53c`.

Статическая проверка всех пяти операторов, нулевых порогов, нулевых границ between, fallback meta и отображения единиц прошла. Runtime-сохранение через браузер и фактическое применение к покупателям не проверялись; данные магазина не изменялись.


### 17.19. Group Rules — безопасное поведение при отключённом PRO-движке

Проверена совместимость `convert_new_condition_to_old()` с fallback-обработчиками Core и Public, которые продолжают работать, когда ранний доступ к PRO Group Rules отключён. Обнаружено, что прежнее преобразование кодировало любой оператор, кроме `less`, как legacy `higher`. Из-за этого `less_equal` и `between` могли превращаться в строгое `>` в старом обработчике. Кроме того, не все новые периоды и типы условий имеют эквивалент в legacy-движке.

Исправлена политика преобразования и fallback:
- `total_spent` преобразуется в `order_value_total` только для `greater_equal`, что точно совпадает с legacy-проверкой `>=`.
- `spent_monthly` и `spent_yearly` преобразуются в legacy `higher/lower` только для строгих `greater/less` соответственно.
- Остальные периоды и операторы сохраняются в нормализованном PRO-формате; несуществующий legacy-эквивалент им больше не создаётся.
- Legacy checkout и order-status обработчики применяют `order_value_total` с явно записанным оператором только при `greater_equal`; старые записи без поля оператора сохраняют прежнее legacy-поведение.
- Legacy monthly/yearly обработчики допускают явно записанные только `greater/less`; `greater_equal`, `less_equal` и `between` пропускаются, поскольку старый движок не способен точно воспроизвести их семантику.

Изменены:
- `modules/group-rules/class-group-rules-pro.php`, commit `8ad16bca603275aeb96c5f373384c20963606e1d`;
- `public/class-b2bking-public.php`, commit `530a7aaa612fac4ae791c7f9cf524d986e1e2e70`;
- `includes/class-b2bking.php`, commit `d1cf9c27aa74b87f1b0e654a94c8cc91d834780a`.

Результат: выключение PRO больше не должно превращать новый оператор в противоположное legacy-условие. При выключенном PRO новые условия/операторы, которым старый движок не соответствует, не исполняются — это ограничение legacy-режима, а не попытка приблизительно применить другое правило. При включённом PRO они продолжают обрабатываться PRO evaluator с исходной семантикой.

Статическая проверка преобразования и трёх legacy-путей прошла. Runtime-переключение флага и выполнение правил в обоих режимах не проводились; реальные группы пользователей, заказы и правила не изменялись.


### 17.20. Group Rules — согласованность legacy-нормализации фильтра списка

Сверены 18 условий, доступных в редакторе и фильтре списка, с 18 условиями, разрешёнными обработчиком сохранения, и с нормализацией evaluator. Обнаружено, что `normalize_condition_key_for_filter()` переводил в canonical format только пять legacy-ключей: all-time, предыдущий год и предыдущий месяц. Остальные десять legacy-алиасов (предыдущий квартал, текущие год/квартал/месяц и rolling для денежных условий) оставались в старом формате. Поэтому существующее legacy-правило могло корректно загружаться и вычисляться evaluator, но исчезать из списка при выборе соответствующего фильтра в новом интерфейсе.

Исправлено в `modules/group-rules/class-group-rules-pro.php`, commit `7b1846530a9b05fa1ca6b2fb63b99d053910b6ec`: `normalize_condition_key_for_filter()` теперь содержит все 15 legacy-алиасов и отображает их в те же canonical keys, что и `normalize_condition()`. Новые order-count и days-условия остаются в canonical format и не требуют преобразования.

Статическая сверка подтвердила:
- в фильтре UI перечислены 18 уникальных условий;
- AJAX save handler принимает те же 18 условий;
- все 15 legacy mapping evaluator присутствуют в editor mapping;
- 15 legacy mapping фильтра списка полностью совпадают с mapping evaluator.

Runtime-проверка интерфейса фильтра на установленном WooCommerce не проводилась. Существующие правила и данные магазина не изменялись.


### 17.21. Group Rules — даты первой/последней покупки и null-состояние

Проверена цепочка `days_since_first_order` / `days_since_last_order` от выборки заказов до сравнения порога:
- Используется тот же фильтр статусов, что и для остальных Group Rules order totals (`b2bking_group_rules_statuses`).
- Выборка выполняется отдельно по каждому ID аккаунта, участвующему в эквивалентности parent/subaccounts; для каждого ID берётся один крайний заказ, после чего первый/последний timestamp выбирается глобально по всем ID.
- В выборке явно исключены дочерние заказы (`parent => 0`), чтобы совпадать с политикой учёта заказов в индексах и all-time totals.
- Даты `WC_DateTime` преобразуются в локальную дату/время магазина; обе стороны расчёта передаются в `DateTime` с `wp_timezone()`.
- Если заказов нет (или фильтр статусов пуст), helper возвращает `null`; `apply_group_rules_pro_for_user()` проверяет `value === null` и пропускает правило до вызова comparator. Отсутствие покупок не превращается в числовой ноль.
- При изменении статуса заказа `apply_order_delta_to_index()` вызывает `invalidate_user_totals_cache()`, который сбрасывает versioned transient для первой и последней покупки. При первичном построении индекса путь status-change также вызывает инвалидацию.

Отдельно проверена календарная разница в timezone `Europe/Zurich` на границах весеннего и осеннего перехода DST: `DateTime::diff('%a')` возвращает один полный день для соответствующих локальных суток. Пересечение полуночи на несколько секунд даёт 0 полных дней — расчёт отражает полные прошедшие дни, а не просто смену календарной даты.

Статическая проверка выборки, parent/subaccount aggregation, null guard и cache invalidation завершена; изолированная проверка PHP DateTime на DST выполнена. Runtime-проверка с реальными заказами и изменением их статусов не проводилась; данные магазина не изменялись. Исправления кода не потребовались.

### 17.22. Group Rules — границы legacy monthly/yearly fallback

В legacy-ветке `monthly_yearly_group_rules()`, которая используется при отключённом PRO Group Rules, обнаружены две ошибки в годовом диапазоне и зависимость периодических маркеров от timezone PHP-сервера:

- Годовой диапазон определялся через год предыдущего месяца. Это давало предыдущий календарный год только в январе; в остальные месяцы выбирался текущий год, хотя legacy-условия в интерфейсе обозначены как previous year.
- Конец годового диапазона формировался как `12-{days_in_month предыдущего месяца}`. Поэтому годовой запрос мог завершаться 28, 29 или 30 декабря и исключать заказы последних дней декабря.
- Маркеры однократного расчёта месяца/года и вычисление предыдущего месяца использовали PHP `date()` / `strtotime()`, а не timezone сайта WordPress.

Исправлено в `public/class-b2bking-public.php`, commit `fc4a378c2527d66d197090dd99db770dd0990417`:

- Текущие месяц и год для маркеров рассчитываются через `current_datetime()`.
- Предыдущий месяц рассчитывается от первого дня текущего месяца в timezone WordPress; его фактическая длина определяется объектом даты.
- Годовой fallback всегда выбирает полный предыдущий календарный год: с 1 января по 31 декабря года `current_year - 1`.
- Внутри legacy-периодического обработчика больше не используются PHP `date()` и `strtotime()`.

Статическая проверка подтвердила соответствие периода подписи Previous year, полный диапазон до 31 декабря и согласованность месячных границ с timezone WordPress. PRO-ветка не изменялась. Runtime-проверка при отключённом PRO, выполнение legacy-правил и реальные заказы не проверялись; данные магазина не изменялись.


### 17.23. Group Rules — валюта магазина в предпросмотре редактора

При проверке UI-предпросмотра обнаружено, что JS использовал жёстко заданный символ `$` для денежных условий, хотя WooCommerce уже предоставляет символ активной валюты магазина. Из-за этого сумма в предпросмотре, включая диапазон `between`, могла отображаться в долларах при другой валюте магазина. Такая же жёсткая долларовая подпись использовалась как начальное содержимое сводки до обновления JS.

Исправлено:

- `modules/group-rules/class-group-rules-pro.php`, итоговый commit `0efdd948b763754f887d9d1f880bbba64f7d14aa`: в локализацию объекта `b2bking_group_rule_pro_editor` добавлен `currency_symbol`, полученный через `get_woocommerce_currency_symbol()` и декодированный для безопасного текстового вывода.
- `modules/group-rules/admin/assets/js/group-rule-pro-editor.js`, итоговый commit `ad1314cb83b337496b7f1d415847610757265c39`: символ валюты берётся из локализованного объекта и используется в префиксах денежных полей и предпросмотре одиночного порога/диапазона. Для количества заказов сохраняется `#`, для количества дней — отсутствие валютного префикса.
- `modules/group-rules/includes/templates/group-rule-pro-editor.php`, commit `4560be8618cf824919bfb16676c0f83866cb8a02`: исходная подпись сводки вместо `$5,000` формируется через `wc_price(5000)`, с безопасным HTML-выводом.

Статическая проверка подтвердила наличие локализованного символа валюты, использование его в обоих JS-путях, отсутствие жёстко заданного долларового префикса в JS и форматирование начальной суммы через WooCommerce. Синтаксическая компиляция JS прошла. Runtime-проверка в магазине с разными валютами и визуальная проверка браузера не выполнялись.


### 17.24. Group Rules — целочисленные пороги для количества заказов и дней

Evaluator возвращает целочисленные значения для `order_count_*` (подсчёт заказов) и `days_since_first_order` / `days_since_last_order` (разница календарных дней). Редактор при этом выставлял для всех порогов `step="0.01"`, а серверная валидация принимала любые неотрицательные `is_numeric` значения. Поэтому можно было сохранить, например, 1.5 заказа или 2.5 дня — значения, которые evaluator не может вернуть.

Исправлено:

- `modules/group-rules/class-group-rules-pro.php`, commit `0efdd948b763754f887d9d1f880bbba64f7d14aa`: тип метрики определяется по ключу условия; для количества заказов и дней сервер проверяет целочисленность порога. Проверка применяется к одиночному значению и обеим границам `between`. Денежные условия сохраняют дробные пороги.
- `modules/group-rules/includes/templates/group-rule-pro-editor.php`, commit `efaca43995cfa9caba92381dd9ac60dd5e571360`: начальный `step` трёх полей порога рассчитывается по выбранному условию — `1` для целочисленных метрик, `0.01` для денежных.
- `modules/group-rules/admin/assets/js/group-rule-pro-editor.js`, commit `d09ebf7668e83e9c006439d9f02ae61d9610e4e5`: при смене условия шаг полей обновляется динамически для одиночного порога и диапазона.

Статически проверено соответствие типов значений evaluator и клиентской/серверной валидации. JS прошёл синтаксическую компиляцию. Runtime-попытки сохранить дробные значения не выполнялись; реальные правила и данные магазина не изменялись.

### 17.25. Group Rules — порядок загрузки PRO и отключение legacy hooks

Проверена последовательность создания ядра, регистрации старых обработчиков и загрузки PRO-модуля:

- `b2bking.php` вызывает `b2bking_run()` сразу при загрузке основного файла плагина. Внутри него создаётся глобальный экземпляр `$b2bking_plugin = new B2bking()`.
- Конструктор `B2bking` регистрирует legacy-обработчики `b2bking_group_rules_apply_order_status` на `woocommerce_order_status_processing` и `woocommerce_order_status_completed` до наступления `plugins_loaded`.
- Тот же конструктор добавляет загрузчик PRO-модулей на `plugins_loaded` с приоритетом 20. Поэтому к моменту подключения `class-group-rules-pro.php` глобальный объект уже существует, а legacy status hooks уже зарегистрированы.
- Конструктор `B2BKing_Group_Rules_Pro` снимает оба legacy status hooks с приоритетом 10 и вместо них регистрирует единый обработчик `woocommerce_order_status_changed`.
- Публичные checkout hooks и периодический `init`-обработчик подключаются публичным классом на стандартном приоритете `plugins_loaded` раньше PRO-загрузчика. Но их методы проверяют включение Group Rules PRO и наличие класса: checkout передаёт заказ в `apply_group_rules_pro_on_order()`, а периодический метод вызывает PRO evaluator и завершает выполнение до legacy-ветки.

Статическая сверка порядка загрузки и всех трёх точек входа (смена статуса, checkout, периодический расчёт) не выявила гонки между legacy и PRO-движками при включённом PRO. Исправление кода не потребовалось. Runtime-проверка реального перехода статуса заказа и checkout не проводилась; заказы и данные магазина не изменялись.

### 17.26. Group Rules — удаление повторно вставленного хвоста класса

При статической проверке исходника обнаружено, что после закрытия B2BKing_Group_Rules_Pro и первого вызова get_instance() в файле оставалась повторная копия фрагмента класса: от group_rules_pro_page_content() до on_plugin_deactivation(). В повторном хвосте находились 47 уже объявленных методов и второй вызов инициализации; фрагмент продолжался за пределами закрытого класса и содержал orphaned-закрытие вызова add_submenu_page. Такая структура не является корректной структурой одного PHP-класса.

Лишний фрагмент удалён, при этом сохранена первая, более актуальная копия ajax_save_rule() с проверкой целочисленных порогов для метрик заказов и дней. Изменение зафиксировано commit 63b79580865587ee52cd50de1b1fdcfcf81eaf6e; последующая параллельная правка 0efdd948b763754f887d9d1f880bbba64f7d14aa сохранила чистую структуру класса и добавила локализацию валюты/целочисленную валидацию.

После восстановления в актуальном файле статически подтверждены:
- одна декларация B2BKing_Group_Rules_Pro;
- один вызов B2BKing_Group_Rules_Pro::get_instance();
- 54 уникальных метода, повторных объявлений нет;
- единственный актуальный блок сохранения правил включает целочисленную проверку порогов.

Полный PHP lint/runtime и загрузка модуля на рабочем WooCommerce-сайте не выполнялись. Поэтому пункт закрыт как структурная статическая проверка, но не как runtime-подтверждение. Пользовательские данные не менялись.


### 17.27. Group Rules — семантика all-time Total Spent и paid-status кэш

Сравнены PRO evaluator и legacy checkout/Core для условия Total Spent (All-Time). Обнаружено, что PRO использовал сумму из Group Rules order index, построенного по фильтру b2bking_group_rules_statuses (по умолчанию wc-completed), тогда как legacy использовал WooCommerce customer lifetime spend по оплачиваемым статусам. Также PRO не учитывал фильтры суммы с/без налога, пользовательскую корректировку суммы и флаг включения текущего checkout-заказа.

Исправлено в modules/group-rules/class-group-rules-pro.php, commit 927c9693a638343cdcc9aeef6f5b91f2537fd4a2:
- Условие total_spent отделено от периодических денежных условий и использует wc_get_is_paid_statuses(), как WooCommerce lifetime spend. Периодические/rolling суммы и условия количества заказов по-прежнему используют конфигурируемый фильтр статусов Group Rules.
- Добавлен расчёт обеих величин: с налогом и без налога. Для HPOS используется wc_orders.total_amount/tax_amount; для classic — _order_total - _order_tax. В обоих случаях выбираются только shop_order верхнего уровня, для parent/subaccount customer IDs.
- В режиме WOOCS заказы загружаются пакетами и конвертируются в валюту магазина до суммирования; вычет налога выполняется до конвертации.
- Сохранены фильтры b2bking_group_rules_total_spent_incl_tax, b2bking_total_order_amount_used_group_rules и стандартный WooCommerce woocommerce_customer_get_total_spent.
- b2bking_group_rules_count_last_order применяется к order context checkout-пути. При включённом фильтре текущий order ID исключается из базового агрегата во всех трёх путях хранения (HPOS, classic, WOOCS), после применения b2bking_total_order_amount_used_group_rules сумма текущего заказа добавляется ровно один раз в выбранном режиме налога и валюте магазина — независимо от текущего статуса заказа и наличия старого lifetime cache. Checkout-агрегат кешируется отдельно с суффиксом exclude order ID, чтобы не смешивать его с обычным lifetime cache.
- Обработчик изменения статуса теперь отдельно сравнивает старый/новый статус с оплачиваемыми статусами WooCommerce. Если paid membership изменилась, но membership в b2bking_group_rules_statuses осталась прежней, кэш lifetime spend инвалидируется и Group Rules немедленно переоцениваются без изменения дневного/счётного индекса.
- Кэш двух lifetime-сумм использует зарегистрированный механизм set_user_totals_transient(), поэтому инвалидируется общим cache invalidation пользователя.

Статическая проверка подтвердила наличие веток HPOS/classic/WOOCS, обоих налоговых режимов, legacy-фильтров, parent/subaccount aggregation, top-level-only policy и paid-status invalidation. Повторных методов и инициализаторов в текущем файле нет. GitHub Actions/status checks для этого коммита не предоставили результатов. Runtime-проверка с заказами, переходами статусов, WOOCS и HPOS на работающем магазине не проводилась; данные магазина не изменялись.

### 17.28. Group Rules — инвалидация object/query cache после ручной сортировки

В `ajax_update_order()` порядок записей `b2bking_grule` менялся прямым вызовом `$wpdb->update()` по таблице `wp_posts`. Такой SQL-запрос обходит API `wp_update_post()` и сам по себе не очищает объектный кэш записи и кэш запросов WordPress. Удаление только transient `b2bking_grpro_rules_all` не гарантировало, что следующий `get_posts()` и PRO evaluator увидят новое значение `menu_order`, особенно при persistent object cache.

Исправлено в `modules/group-rules/class-group-rules-pro.php`, commit `a1f8cf0163f834ece9930e8314e90a188ba0849b`: сразу после каждого прямого обновления `menu_order` вызывается `clean_post_cache($rule_id)`. Это инвалидирует кэш конкретной записи и связанные кэши запросов WordPress. Существующий сброс transient `RULES_CACHE_KEY` сохранён.

Дополнительно сверены семь административных операций Group Rules: toggle status, delete, update order, save, bulk enable, bulk disable, bulk delete. Каждая сбрасывает PRO rules transient после изменения; обычные meta/post API продолжают использовать штатную инвалидацию WordPress, а ручной SQL update теперь явно очищает post cache.

Статическая проверка подтвердила, что единственный прямой `$wpdb->update()` по `wp_posts` в классе относится к сортировке и за ним следует `clean_post_cache()`. Runtime-перетаскивание при включённом persistent object cache не выполнялось; данные правил и магазина не изменялись.

### 17.29. Group Rules — совместимость multiple_options с legacy Core при PHP 8

PRO сохранял `b2bking_rule_agents_who_multiple_options` как PHP-массив числовых ID. Legacy Core и старый админ-экран при чтении того же meta вызывали `explode(',', $value)`, предполагая строку вида `group_12,group_18`. На PHP 8 передача массива в `explode()` приводит к `TypeError`, поэтому существующее правило с несколькими исходными группами могло ломать legacy-обработчик и старый экран редактирования после отключения PRO.

Исправлено в трёх местах:

- `modules/group-rules/class-group-rules-pro.php`, commit `3f02b1ccfc726760d0ee68c368fbbd77bd00267a`: новые/пересохранённые PRO-правила записывают legacy meta как строку `group_ID,group_ID`, а не как массив. PRO parser продолжает принимать оба формата.
- `includes/class-b2bking-global-helper.php`, commit `dc0571dfc69713b48fc98bc0160e3cf8b7b9573a`: `get_group_rules()` безопасно обрабатывает массив и строку; числовые элементы нормализуются к `group_ID`, затем выполняется строгое сравнение.
- `admin/class-b2bking-admin.php`, commit `b4c7a051c15817165539b28c180344de33a3849b`: старый экран редактирования также принимает массив и строку, восстанавливая выбор групп без вызова `explode()` на массиве.

Новый PRO-редактор уже поддерживал массив и строку при загрузке, а PRO evaluator использует `parse_group_ids()`, который также принимает оба формата. Поэтому существующие массивы не требуют миграции: Core helper и оба редактора умеют их читать; при следующем сохранении PRO переводит значение в строковый legacy-формат, совместимый с прежним Core.

Статически проверены все найденные места чтения/записи `b2bking_rule_agents_who_multiple_options` в PRO, Core helper, старом и новом редакторах. Других ссылок в проверенных основных PHP-классах не обнаружено. Runtime-проверка отключения PRO, legacy-обработчика и открытия старого экрана на записи с массивным meta не выполнялась; правила и данные магазина не изменялись.

### 17.30. Group Rules — инвалидация индекса при изменении жизненного цикла заказа

До этой проверки индекс и кэш Group Rules обновлялись прежде всего обработчиком woocommerce_order_status_changed. Это покрывало переходы между статусами, но не гарантировало актуальность при создании заказа сразу в целевом статусе, изменении суммы/налога/валюты/даты/владельца без смены статуса, удалении заказа или операции trash/untrash. ensure_order_index_recent_days() возвращает уже инициализированный индекс без сверки с базой; поэтому такие изменения могли оставлять в нём прежние значения.

Исправлено в modules/group-rules/class-group-rules-pro.php, commit 3841a94aa1e8b55b85caa44531422cb5dfbb40b3:
- Добавлены hooks woocommerce_new_order и woocommerce_update_order: после создания/обновления верхнеуровневого shop_order сбрасываются индекс b2bking_user_order_info и все отслеживаемые transient totals пользователя. Следующий расчёт Group Rules перестраивает индекс по актуальному состоянию хранилища.
- Добавлен woocommerce_before_order_object_save: перед изменением существующего заказа фиксируется прежний customer_id из текущего источника данных (wc_orders для HPOS или _customer_user для classic). При обновлении инвалидация выполняется и для прежнего владельца, и для нового — это закрывает случай переноса заказа между аккаунтами.
- Добавлены woocommerce_before_delete_order и woocommerce_before_trash_order: данные владельца читаются до удаления/перемещения в корзину, затем индекс и кэш сбрасываются.
- Добавлен woocommerce_untrash_order: индекс сбрасывается перед восстановлением заказа; последующий status transition обработчик применяет актуальный статус.
- Все lifecycle callbacks проверяют тип shop_order и игнорируют дочерние заказы. shop_order_refund не включается как самостоятельный заказ.
- Смена статуса по-прежнему обслуживается on_order_status_changed; этот новый слой дополняет её событиями создания/изменения/удаления, а не заменяет.

Статическая проверка подтвердила наличие всех hooks и callback-методов, единственную декларацию класса, единственный initializer и отсутствие повторных методов. Проверены обе ветки чтения прежнего customer_id (HPOS/classic), инвалидация old/new customer, удаление order index и tracked totals, а также фильтры по типу и parent_id.

Ограничение: callbacks инвалидируют индекс и кэш, но сами по себе не запускают немедленный пересчёт правил после ручного редактирования/удаления. Перестроение выполняется при следующем запуске evaluator; обычные смены статуса продолжают немедленно переоцениваться существующим обработчиком. Runtime-проверка lifecycle hooks на работающем WooCommerce, HPOS/classic и редактирование реальных заказов не проводились; данные магазина не изменялись.

### 17.31. Group Rules — legacy monthly/yearly fallback учитывает multiple_options и all_groups

При отключённом PRO legacy-обработчик `monthly_yearly_group_rules()` вручную извлекал исходную группу через `explode('_', b2bking_rule_agents_who)[1]` и сравнивал её с текущей группой пользователя. Такая проверка работала только для одиночного значения `group_ID`; правила с источником `multiple_options` или `all_groups` не попадали в месячный/годовой fallback, хотя их legacy-формат и тип условия поддерживаются этим обработчиком.

Исправлено в двух местах:

- `includes/class-b2bking-global-helper.php`, commit `4ae68bebeb7d33bba3000a6926635514be36b2b3`: общий `get_group_rules($group_id)` теперь принимает `all_groups`, одиночную группу и множественный список. Множественное значение безопасно читается и как массив, и как CSV-строка; числовые элементы нормализуются к `group_ID`, результат сравнивается строго.
- `public/class-b2bking-public.php`, commit `9f733d7a4a3b9e1226cacaac516e371a8827e02f`: месячный и годовой legacy-обработчики один раз получают `get_group_rules($user_group)` для текущей группы пользователя и проверяют принадлежность правила через `in_array($grule_id, $group_rules_applicable, true)`. Локальные `explode('_', ...agents_who)` и сравнения с одной группой удалены. Разбор целевой группы и прежняя семантика денежных условий `higher/lower` не менялись.

PRO evaluator не затронут. Legacy fallback продолжает выбирать только поддерживаемые monthly/yearly условия и строгие операторы greater/less; изменение касается только определения исходной группы. Это сохраняет прежнюю совместимость одиночных правил и добавляет поддержку уже хранимых вариантов multiple/all groups.

Статически проверено: в обоих legacy-циклах присутствует общий source-group resolver; старые одиночные `explode('_', agents_who)` и сравнения `$user_group === $group1` отсутствуют; Core helper поддерживает all_groups, массив и строку; `b2bking()` возвращает `B2bking_Globalhelper::init()`. Runtime-проверка при отключённом PRO на реальном пользователе/заказах не выполнялась; данные магазина не изменялись.

### 17.32. Group Rules — версия индекса и миграция старого кэша

В load_order_index() ранее не проверялось поле v: любая сохранённая структура с init=1 принималась как актуальная. После изменений состава заказа и агрегации аккаунтов (в частности, parent/subaccount и исключение дочерних заказов) старые user_meta b2bking_user_order_info могли продолжать использовать прежние суммы/счётчики. Простой lifecycle invalidation решает будущие изменения, но не мигрирует уже существующие индексы у пользователей, у которых после обновления не было нового заказа или статусного события.

Исправлено в modules/group-rules/class-group-rules-pro.php:
- Добавлена константа ORDER_INDEX_VERSION = 3; новые и перестроенные индексы записываются с v=3. Версия 3 включает не только структуру данных, но и scope parent-account equivalence.
- load_order_index() принимает только массив/JSON с точно совпадающей версией; v=1, отсутствующая версия, повреждённый JSON и неизвестные версии возвращают пустой index без init. Следующий вызов ensure_order_index_recent_days() полностью перестраивает дневную карту и all-time totals.
- Fallback в apply_order_delta_to_index() и создание rebuilt index используют текущую константу версии, а не литерал v=1.
- В cache keys spent, order_count и first/last-order-date добавлен суффикс _idx с ORDER_INDEX_VERSION; в §17.34 дополнительно включён scope parent-account equivalence. Старые transient значения не могут быть прочитаны до проверки версии/области индекса; новые значения отдельно отслеживаются set_user_totals_transient() и сбрасываются lifecycle invalidation.
- Уточнён комментарий all-time totals: полный исторический расчёт не ограничен rolling-index окном.

Кодовые commits: 2ab0aba7ee9deb8f083d6e40e45b7a5289f0eb4a (index schema/version и проверка при чтении), 5545f39091e0e78c66faed62b5e7c58b72b7facf (версионирование transient cache keys), e99178e1fff4d8adea07600624f42d8c4131151b (актуализация комментария).

Статическая проверка подтвердила, что все новые индексы записываются с ORDER_INDEX_VERSION, несовпадающие версии отвергаются, cache keys spent/count/first-last включают индексную версию, а старые литералы v=1 отсутствуют. После §17.34 версия 3 также проверяется вместе со scope parent-account equivalence. PHP lint и runtime-перестроение старых пользовательских индексов на сайте не проводились; пользовательские метаданные напрямую не изменялись.

### 17.33. Group Rules — отображение legacy ID целевой группы

При сверке форматирования списка правил с редактором и evaluator обнаружено расхождение: редактор и `parse_group_id()` принимают целевую группу как в формате `group_ID`, так и как обычный числовой ID. Загрузчик списка `ajax_load_rules()` распознавал только `group_ID`. Поэтому старые записи с числовым значением `b2bking_rule_who` могли применяться движком, но в списке отображали `Unknown Group`, а фильтр по целевой группе не находил их.

Исправлено в `modules/group-rules/class-group-rules-pro.php`, commit `2e6dc09bdec93e03303c590b216bb9bed0ea0cc5`: список теперь принимает оба формата, нормализует числовой ID и использует его для имени группы и фильтрации. Невалидные/пустые значения по-прежнему не считаются корректной целевой группой.

Проверка выполнена статически по загрузчику списка, редактору и evaluator. Runtime-проверка legacy-правила с числовым target ID не выполнялась; данные магазина не изменялись.

### 17.34. Group Rules — scope кэша при переключении parent-account equivalence

Сопоставлены get_top_parent_account() в Core и get_account_customer_ids() в PRO. Оба используют одну и ту же опцию b2bking_enable_parent_account_equivalence с default=yes: при значении no расчёт остаётся в границах конкретного пользователя; при включённом режиме вызовы PRO нормализуют пользователя к родительскому аккаунту, а агрегаты включают список его субаккаунтов. Для поддерживаемой Core глубины дерева нормализация к top parent и обход дочерних аккаунтов дают одну и ту же область расчёта. Неограниченная глубина вложенных subaccounts в Core отдельно не включена (соответствующая ветка helper закомментирована), поэтому расширять её в PRO отдельно нельзя.

Найден риск переключения настройки при уже сохранённых данных: option меняет набор customer IDs, однако старая версия индекса и transient keys не зависела от режима эквивалентности. После переключения ON/OFF старые агрегаты могли продолжать возвращать данные прежнего состава аккаунтов.

Исправлено в modules/group-rules/class-group-rules-pro.php, commit c7d0dc61dd919a66d737069b8b8494a1f142b133:
- ORDER_INDEX_VERSION повышен до 3.
- Добавлен get_order_index_scope_key(): возвращает parent_equivalence или individual по той же option/default, что и Core helper.
- Индекс хранит scope; load_order_index() отклоняет индекс, если версия или scope не совпадает с текущей конфигурацией. Следующий вызов evaluator rebuild выполняет полный пересчёт в новой области аккаунтов.
- Scope включён в transient keys period spent, order count, first/last order date и all-time Total Spent. После смены option старые cache values не будут использованы, даже без отдельного массового удаления transients.
- Создание нового индекса и запись status delta сохраняют актуальную версию и scope.

Статически подтверждено: default и условие option совпадают с Core helper; старый scope отклоняется; rebuilt/delta index сохраняют новый scope; все четыре группы transient keys включают его; все публичные входы evaluator нормализуют user ID через Core helper; структура класса остаётся корректной (одна декларация/инициализатор, уникальные методы). Runtime-переключение option и фактическое перестроение индексов на магазине не выполнялись; пользовательские данные не менялись.
### 17.35. Group Rules — ограничение памяти при построении 800-дневного индекса

В ensure_order_index_recent_days() выборка заказов за последние ORDER_INDEX_MAX_DAYS ранее выполнялась одним вызовом wc_get_orders(limit=-1) на каждый аккаунт. Затем все найденные WC_Order объекты копировались в общий массив через array_merge(), и только после этого проходили агрегацию. При большом B2B-аккаунте это создавало неограниченный по объёму пик памяти, хотя для индекса нужны только дата, количество и сумма заказа.

Исправлено в modules/group-rules/class-group-rules-pro.php, commit 092743c61ee1aefefe820d8d395a3f4b46b33adf:
- Постраничная выборка по 200 заказов (`limit=200`, `paged=1..N`) выполняется отдельно для каждого customer ID, полученного parent/subaccount resolver.
- Каждый WC_Order агрегируется сразу в `$rebuilt['days']`; список страниц не складывается в общий массив и после обработки партии освобождается.
- Запрос ограничен прежним 800-дневным интервалом, теми же статусами, типом shop_order и parent=0.
- Обход продолжается, пока полученная партия содержит 200 записей; следующая страница запрашивается только после обработки текущей.
- Поле `last` сохраняет максимальную календарную дату среди заказов всех аккаунтов, а не зависит от порядка обхода отдельных customer ID.
- All-time totals не изменены: без WOOCS они рассчитываются SQL-агрегацией; с WOOCS используют отдельный уже пакетный цикл.

Пагинация `wc_get_orders()` с `limit` и `paged` соответствует официальной документации WooCommerce: https://developer.woocommerce.com/docs/features/orders/wc-get-orders/ .

Статическая проверка подтвердила отсутствие `limit=-1` и `array_merge()` в построении недавнего индекса, наличие page loop, обработку сумм/счётчиков внутри цикла и сохранение отдельного all-time расчёта. Runtime-набор с более чем 200 заказами, память PHP и HPOS/classic не тестировались; данные магазина не затрагивались.

### 17.36. Group Rules — lifecycle hooks совместимы с WooCommerce 5.0+ и обоими хранилищами

Плагин заявляет `WC requires at least: 5.0.0`, однако обработчики `woocommerce_before_delete_order` и `woocommerce_before_trash_order` относятся к более новым order-data-store hooks (WooCommerce 8.0+). Без fallback на старых версиях удаление заказа или перемещение в корзину не инвалидировало бы Group Rules index. Дополнительно классическое CPT-хранилище восстанавливает заказ через WordPress `wp_untrash_post()` / `untrashed_post`, тогда как `woocommerce_untrash_order` относится к HPOS data store; регистрация только WooCommerce hook не покрывала CPT restoration.

Исправлено в `modules/group-rules/class-group-rules-pro.php`, commit `635887ecd24b7a451c54d5eca108768f8a86d23a` (исправление полного имени класса OrderUtil — commit `39386534a281e8abf2116d52b4c47e7d0d0b9e63`):

- При WooCommerce 8.0+ используются `woocommerce_before_delete_order` и `woocommerce_before_trash_order`.
- При WooCommerce ниже 8.0 используются WordPress `before_delete_post` и `wp_trash_post`. Fallback callback получает/запрашивает `WP_Post`, пропускает всё кроме `shop_order` и передаёт ID существующему обработчику, который дополнительно проверяет тип WC_Order и исключает дочерние заказы.
- Для HPOS восстановление отслеживается через `woocommerce_untrash_order`; для классического CPT-хранилища — через `untrashed_post`. Активный storage path определяется через `OrderUtil::custom_orders_table_usage_is_enabled()` с проверками доступности класса и метода.
- Callback восстановления только инвалидирует индекс и cache; следующий запуск evaluator перестраивает индекс по актуальным данным.

Статически проверены ветвление по `WC_VERSION`, обе пары delete/trash hooks, выбор untrash hook по HPOS/CPT, наличие callback-методов и сохранение фильтров `shop_order` / top-level-only. Одна декларация класса, один initializer и уникальные методы сохранены. PHP lint и runtime-сценарии WooCommerce 5–7 / 8+, HPOS/CPT, delete/trash/untrash на работающем магазине не выполнялись; заказы и данные магазина не изменялись.

Ссылки на API: WooCommerce hooks — https://woocommerce.github.io/code-reference/hooks/hooks.html ; WordPress `before_delete_post` — https://developer.wordpress.org/reference/hooks/before_delete_post/ ; `wp_trash_post` — https://developer.wordpress.org/reference/hooks/wp_trash_post/ ; `untrashed_post` — https://developer.wordpress.org/reference/hooks/untrashed_post/.


### 17.37. Group Rules — совместимость старых условий и операторов

Проверены полный путь отображения списка, фильтрация, редактор и runtime evaluator для старых ключей условий и операторов.

- Карты legacy amount keys в `normalize_condition_key_for_filter()` и runtime `normalize_condition()` совпадают: `order_value_total`, yearly/monthly/quarterly, current year/month/quarter и rolling aliases приводятся к соответствующим `total_spent` / `spent_*`.
- Редактор преобразует те же legacy keys в значения существующих option элементов. Для `order_value_total` восстанавливает `greater_equal`; суффиксы `_higher` и `_lower` — `greater` и `less` соответственно. Сохранённый явный оператор имеет приоритет.
- Список правил использует ту же нормализацию для фильтрации; форматирование legacy spend thresholds остаётся денежным, а новые order-count и days conditions отображаются как количество/дни.
- `get_operator_symbol()` получает уже восстановленный оператор из `ajax_load_rules()`; runtime evaluator сравнивает вычисленное значение с сохранённым оператором. Несовпадения операторов для проверенных legacy aliases не обнаружено.
- Операторы `greater_equal`, `less_equal` и `between` не сводятся к legacy strict higher/lower при отключённом PRO: ранее зафиксированная политика совместимости оставляет неподдерживаемые старым движком семантики в PRO-формате.

**Результат:** подтверждённого дефекта в отображении/редактировании/нормализации проверенных legacy conditions не найдено; код не менялся. Это статический аудит. Редактирование реальной старой записи, сохранение через AJAX и фактическое срабатывание на заказе не тестировались; данные магазина не изменялись.


### 17.38. Registration Files — статический аудит хранения, доступа и миграции

Проверен `modules/registration-files/class-b2bking-registration-files.php` вместе с точками интеграции в `includes/class-b2bking.php` и клиентским runner `registration-files.js`.

- Новые файлы при штатном защищённом upload проходят WordPress prefilter/override hooks и `wp_check_filetype_and_ext()`. При недоступности защищённого backend или ошибке записи сохраняется прежний `media_handle_upload()` fallback; такие файлы остаются видимыми инструменту миграции.
- Защищённые файлы хранятся вне Media Library как private CPT records. Путь проверяется строгим шаблоном `b2bking-protected/{32 hex}.bin`; данные шифруются потоково по чанкам ChaCha20-Poly1305, ключ выводится через HKDF-SHA256. Backend проверяется тестом encrypt/decrypt и tamper detection; OpenSSL используется только при побайтном совпадении с sodium_compat.
- Отсутствующий ключ при наличии protected records не заменяется автоматически: загрузки переходят на обычное хранение, администратору показывается предупреждение о восстановлении ключа. Создание нового ключа требует `manage_options` и nonce.
- Обычная загрузка/выдача защищённых registration files ограничена существующим download handler с nonce и capability `manage_woocommerce`. Shared PO/quote files выдаются через HMAC-подписанный URL; endpoint проверяет запись, признак shared и ключ через `hash_equals()`. CRM upload/remove и миграционные AJAX endpoints имеют nonce и capability checks; migration tool дополнительно ограничен `manage_options`.
- Миграция старых вложений выполняет copy → decrypt/hash verification → переключение записи на protected CPT → удаление исходного файла и миниатюр. При прерывании предусмотрен staged cleanup; файлы с внешним storage, отсутствующие файлы и неподходящие/разделяемые вложения пропускаются, а не удаляются.
- Runner использует блокировку в options table, heartbeat/watchdog и Action Scheduler; при его отсутствии открытая admin-страница может продолжать обработку небольшими шагами.

**Обнаружен edge case для отдельного решения:** `step()` сначала выбирает кандидатов из registration user meta (`candidate_sql()`), и только когда они закончились — PO attachments (`order_sql()`). Если один и тот же legacy attachment ID одновременно указан в registration file field и в `po_document_attachment_id`, он будет мигрирован с context `registration` и `_b2bking_rf_shared` останется пустым. Для такого ID последующий PO `file_url()` не сформирует signed customer link, а вернёт manager-only download URL. В обычном upload flow registration и PO создают разные записи, поэтому это не подтверждено как частый сценарий; до изменения порядка миграции необходимо решить, должен ли общий файл наследовать shared-доступ PO или разделяться на две защищённые записи.

**Текущий статус:** дефект закрыт в §17.84. Историческое описание сохранено как состояние на момент аудита.

**Результат:** иных подтверждённых дефектов в проверенных access-control, key handling, encryption и migration paths не найдено; код не менялся. Аудит статический: фактическая загрузка/скачивание, миграция вложений, Action Scheduler и восстановление после прерывания на локальном WordPress не запускались. Данные магазина не затрагивались.


### 17.39. Registration Files — завершение дополнительной проверки интеграционных путей

Дополнительно прослежены оставшиеся методы класса и клиентский runner: claim/ownership binding для anonymous uploads, удаление регистрационных файлов из CRM, генерация и проверка shared URL, построение списка file-field meta keys, поиск старых вложений в classic postmeta и HPOS wc_orders_meta, retry/cleanup после прерванной миграции, потоковая выдача и обработка ошибок целостности.

Подтверждено статически:
- Anonymous upload привязывается к browser token, сроку и авторству; после claim uploader token удаляется, а guest-order claim исключает файл из cleanup.
- CRM remove проверяет nonce, capability и наличие ID в file-полях конкретного пользователя до удаления; индексированные значения уплотняются с учётом коллизий ID полей.
- Shared URL доступен только для protected record с признаком shared и корректным HMAC; обычные protected records остаются за capability-gated download handler.
- Миграционные SQL-пути охватывают classic order postmeta и существующую HPOS orders meta table; внешние, отсутствующие и совместно используемые физические файлы не удаляются автоматически.
- Повторный запуск и staged cleanup сохраняют исходник до проверки зашифрованной копии; runner использует compare-and-swap lock, heartbeat и watchdog.
- Клиентский runner корректно переключается между Action Scheduler и выполнением небольших шагов из открытой admin-страницы; текстовые данные выводятся через textContent.

На момент этой проверки новых подтверждённых дефектов не выявлено, код не менялся. Тогда оставался открытым edge case из §17.38; его актуальное решение описано в §17.84.

Статический аудит Registration Files завершён. Runtime-проверки upload/download, CRM delete, миграции и фонового runner на WordPress не выполнялись.

### 17.40. Price Storage — проверка фактической схемы таблицы перед миграцией

В `create_and_test_table()` обнаружено, что существующая пустая таблица `b2bking_customer_prices` принималась к использованию после проверки только наличия пяти колонок и простого read/write self-test. При этом `CREATE TABLE IF NOT EXISTS` не исправляет уже существующую таблицу. Пустая таблица с неправильным движком, несовместимым типом/сопоставлением колонок или отсутствующим составным PRIMARY KEY могла пройти старую проверку, хотя runtime и миграция предполагают InnoDB, заданные типы и уникальность пары product/customer.

Исправлено в `modules/price-storage/class-b2bking-price-storage-job.php`:
- Перед миграцией проверяется, что фактический движок таблицы — InnoDB.
- Проверяются определения всех пяти колонок, включая типы, NULLability и collations; customer_key должен использовать collation, согласованный с `wp_postmeta.meta_key`.
- Проверяется составной PRIMARY KEY в точном порядке `(product_id, customer_key)` и отдельный индекс по `customer_key`. Для `BIGINT UNSIGNED` допускаются варианты отображения MySQL/MariaDB с шириной `(20)`.
- Read/write self-test теперь проверяет ошибки записи/чтения, обязательное удаление sentinel row и отсутствие остаточной тестовой записи. Если очистка не подтверждена, миграция не запускается.

Коммиты: `4996d68b37c70a5dfdde8d9d47c34f2683548677`, `b7e44723cd36480ecfc806279239f807706e51fc`, `336c52b3a223a7bb95908429830e38abdf9f1ad5` и `41483b843109ced8e259f1ecdfbf47e1860293fc` и `291c67a68c5dd4436d70f42ec68a1fd814ad54d8`.

Статически проверены SQL-запросы и условия отказа; PHP lint и запуск на MySQL/MariaDB с корректной и намеренно несовместимой схемой не выполнялись. Таблица и цены магазина не изменялись.

### 17.41. Price Storage — завершение фоновой миграции и Action Scheduler watchdog

В `B2bking_Price_Storage_Job` watchdog регистрировался как recurring Action Scheduler action при старте forward/reverse migration. Метод `unschedule()` существовал, но не вызывался ни в одном пути завершения. Поэтому после успешной оптимизации или возврата к standard storage периодическая задача оставалась в очереди и продолжала запускаться.

Исправлено в `modules/price-storage/class-b2king-price-storage-job.php`, commit `79f75ca19a2b2ce110e853a09b93ffb29a600eac`: watchdog и tick actions снимаются после успешного перехода в `high-performance` или `standard`; `watchdog()` также очищает расписание, если видит terminal state. В reverse finalization переход в `standard` теперь выполняется только после успешного сохранения terminal job status, чтобы не оставлять состояние job несогласованным при конфликте revision.

Статически проверены все пути завершения forward/reverse и вызовы `unschedule()`. Action Scheduler runtime не запускался; наличие/удаление реальных scheduled actions на сайте не проверялось.

### 17.42. Price Storage — fail-safe проверка существующей таблицы

`table_has_rows()` ранее трактовал SQL-ошибку при проверке существующей таблицы так же, как отсутствие строк (`get_var()` возвращает `null`). При ошибке чтения `start_optimize()` мог ошибочно продолжить preflight и принять решение об использовании уже существующей таблицы, не подтвердив, что она пуста.

Исправлено в `modules/price-storage/class-b2bking-price-storage-job.php`, commit `21f8ab597b22588abdd4e1f8ebbd2e1de36c0ef9`: `table_has_rows()` теперь выбрасывает исключение при SQL-ошибке, а `start_optimize()` преобразует её в явный `WP_Error` и прекращает запуск миграции. Проверка существующей таблицы работает по принципу fail closed.

Статическая проверка выполнена; искусственная SQL-ошибка и runtime preflight не запускались. Данные таблицы не изменялись.

### 17.43. Price Storage — согласованность состояния и job при старте миграции

`start_optimize()` и `start_restore()` ранее переключали storage state и запускали планировщик, не проверяя результат сохранения job. При ошибке записи option можно было получить состояние `optimizing`/`moving-back` без соответствующего рабочего задания; интерфейс показывал бы зависшую миграцию.

Исправлено в `modules/price-storage/class-b2king-price-storage-job.php`, commit `bc35c5e5dddad622e5c69b6d44a072deabad4e1b`: после переключения state проверяется его фактическое значение через refresh; если job не сохранён, планировщик не запускается, а state условно возвращается к предыдущему безопасному режиму. Для forward и reverse старта возвращается явная ошибка.

Статическая проверка выполнена; отказ записи options и конкурентный запуск на WordPress не моделировались. Таблица и цены не изменялись.

### 17.44. Price Storage — восстановление terminal state при неудачном CAS

После успешной обработки всех строк job сохраняется как `complete`, а storage state переводится отдельным compare-and-set запросом. Если этот второй запрос завершается конфликтом или SQL-ошибкой, система могла остаться в `optimizing`/`moving-back` при уже завершённом job; обычный runner не обрабатывает `complete` как исполняемое задание, и watchdog повторял бы бесполезный запуск.

Исправлено в `modules/price-storage/class-b2king-price-storage-job.php`, commit `fd025ecabed7ce0d2be855c489ac42bcdbd7c948`: watchdog распознаёт согласованные terminal job/state пары и повторяет условное переключение `optimizing → high-performance` либо `moving-back → standard`; при успешном reverse transition сбрасываются runtime caches и recommendation transient, затем снимаются scheduled actions.

Статическая проверка выполнена; отказ CAS и восстановление через Action Scheduler runtime не моделировались. Таблица и цены не изменялись.

### 17.45. Price Storage — защита нового значения при миграции пустого meta

В `bulk_clear_empty()` перенос пустого legacy meta (`meta_value = ''`) в таблицу сбрасывал соответствующую колонку optimized row в `NULL` без проверки её текущего значения. При конкурентной записи нового значения в optimized table между выборкой batch и UPDATE это могло стереть более новое значение, хотя исходная meta-строка оставалась пустой.

Исправлено в `modules/price-storage/class-b2bking-price-storage-job.php`, commit `bf2b964379b1ae9fd0fbb7691142fe74788b4164`: колонка сбрасывается только если её текущее значение уже `NULL` или пустая строка. Непустое значение из optimized storage сохраняется; пустая legacy meta при этом может быть удалена, после чего новое значение становится доступным через fallback.

Статически проверено условие UPDATE и последующее удаление legacy meta. Конкурентный runtime-сценарий не моделировался; цены не изменялись.

### 17.46. Price Storage — достоверные результаты WP-CLI controls

WP-CLI `pause`, `resume` и `recheck` ранее сообщали об успехе без проверки результата сохранения job. В частности, `recheck` мог не записать новый job, после чего цикл run видел старое состояние `complete` и завершался как успешный; `pause`/`resume` также могли выводить success при фактическом отсутствии перехода.

Исправлено в `modules/price-storage/class-b2bking-price-storage-cli.php`, commit `c5a237cf8c2c0f3c63d3576f756271dcd70130b6`: команды проверяют итоговый статус и завершаются с ошибкой, если переход не состоялся; `recheck` проверяет сохранение job и регистрирует watchdog перед синхронным запуском.

Статически проверены условия завершения CLI-команд; WP-CLI команды на реальном сайте не запускались.

### 17.47. Price Storage — точное сопоставление ID в поиске Customer Pricing

`query_customer_products()` добавлял условие `p.ID = absint($search)` при любом непустом поисковом запросе. Поэтому текстовый SKU или название, содержащие цифры (например, `abc123`), могли дополнительно вернуть товар с ID `123`, хотя запрос не был поиском по ID.

Исправлено в `modules/price-storage/class-b2bking-price-storage.php`, commit `e6d94b86078b82a07faa63092221a64cd3b64cac`: сравнение с product ID выполняется только если вся строка поиска состоит из цифр; поиск по названию и SKU остаётся прежним.

Статически проверен SQL-фрагмент; runtime-поиск в CRM не запускался.

### 17.48. Price Storage — защита WP-CLI runner от бесконечного цикла terminal job

После перехода job в `complete` при неудачном переключении storage state `run()` в WP-CLI продолжал вызывать `run_slice()`. Runner не исполняет job со статусом `complete`, поэтому без доступного Action Scheduler процесс мог бесконечно повторять пустой цикл.

Исправлено в `modules/price-storage/class-b2bking-price-storage-cli.php`, commit `58f61763a665f45513107d4c3314b449086e4cd7`: CLI вызывает terminal-state recovery через watchdog; если состояние после повторной попытки всё ещё не согласовано, команда завершается явной ошибкой вместо бесконечного цикла.

Статически проверен контрольный путь; WP-CLI runtime не запускался.

### 17.49. Price Storage — восстановление блокировки при повреждённом lock option

`acquire_lock()` восстанавливал блокировку только если в option присутствовал второй сегмент с просроченным timestamp. Повреждённое значение без разделителя или без корректного timestamp не могло быть перехвачено, из-за чего runner мог навсегда оставаться заблокированным.

Исправлено в `modules/price-storage/class-b2bking-price-storage-job.php`, commit `f28736fb8d9219f0131a013825d2e4b3315b6f84`: malformed lock value считается просроченным и заменяется compare-and-swap обновлением; SQL-ошибка чтения блокировки не трактуется как разрешение перехватить lock; если запись отсутствует, выполняется повторная атомарная вставка.

Статически проверены ветви malformed/expired/missing lock; конкурентные запросы и Action Scheduler runtime не моделировались.

### 17.50. Price Storage — корректное определение доступности background runner

`status()['background']` ранее сообщал о фоновой обработке только по наличию Action Scheduler функций и включённому filter. Это не подтверждало, что tick или watchdog действительно поставлен в очередь. При ошибке enqueue UI мог отключить browser runner и оставить миграцию без исполняемой задачи.

Исправлено в `modules/price-storage/class-b2bking-price-storage-job.php`, commit `249dcbaa9886196968588545d65022c4f4f98aab`: background mode считается доступным только при наличии Action Scheduler и подтверждённого scheduled tick/watchdog. Иначе UI включает browser runner.

Дополнительно terminal job/state recovery вызывается из `run_slice()`; commit `d5e3d67d3046eced9974ecb32e027f2a8b0ccba1`. Browser runner может инициировать восстановление terminal state, если фоновые действия отсутствуют; JS допускает этот recovery-путь, commit `adc0974b2b43612079fd11448af3e3b10d199b82`.

Статически проверены ветви background/inline runner и terminal recovery; Action Scheduler enqueue failure и browser runner на сайте не моделировались.

### 17.51. Price Storage — завершение статического аудита модуля

Завершён статический проход по `class-b2bking-price-storage.php`, `class-b2bking-price-storage-job.php`, `class-b2bking-price-storage-admin.php`, `class-b2bking-price-storage-cli.php`, `class-b2bking-price-storage-myisam.php`, `price-storage.js` и связанным вызовам Customer Pricing / WPML в Global Helper.

Проверены: режимы standard/optimizing/high-performance/moving-back; default metadata fallback; bridge для обычных meta writes и WP All Import; empty/zero values; удаление meta и product rows; duplicate product и WPML translation mirror; forward/reverse batch; InnoDB/MyISAM restore; schema preflight; locks, revision/CAS, retry, watchdog и Action Scheduler; browser runner; admin AJAX capability/nonce; WP-CLI controls; поиск товаров Customer Pricing.

В ходе прохода исправлены найденные дефекты и обновлена документация в §17.40–§17.50. Дополнительных подтверждённых статических дефектов в просмотренных путях не осталось. Цена и таблица магазина не изменялись.

Статический аудит Price Storage закрыт. Runtime-проверки миграции/restore, Action Scheduler, browser runner, MyISAM и WPML остаются NOT TESTED на локальном WordPress/MySQL/MariaDB. До их проведения не включать оптимизацию на production.

### 17.52. Customer Pricing — ID-поиск в legacy storage mode

В `get_customer_product_ids()` product ID сравнивался с `absint($search)` для любого непустого текста. Запрос по SKU или названию с цифрами мог дополнительно вернуть посторонний товар с совпавшим числовым ID. Аналогичная ошибка в Price Storage query исправлена ранее в §17.47.

Исправлено в `modules/customer-pricing/class-customer-pricing.php`, commit `6be5d10d6f895a42fccad75bce60085380433cd5`: ID-условие добавляется только при полностью числовом поисковом запросе.

### 17.53. Customer Pricing — сохранение legacy цены до подтверждения canonical write

`set_user_product_prices()` и `set_user_product_tiers()` удаляли старые meta keys с user_login до записи canonical keys с user_id. Если canonical update завершался ошибкой, единственная legacy цена/tiers уже были удалены. Save AJAX при этом не проверял результат helper и мог вернуть success без подтверждённого сохранения.

Исправлено:
- В `includes/class-b2bking-global-helper.php`, commit `d1e5c13b4dd03e73deef1b6d00aaf39ebe673bc8`: сначала записывается canonical user_id key и проверяется фактическое значение; legacy user_login key удаляется только после подтверждения записи/очистки. Если login key совпадает с ID key, повторное удаление не выполняется. Setters возвращают bool по фактическому getter result.
- В `modules/customer-pricing/class-customer-pricing.php`, commit `2ed88f7d8ad0e4792a3c912beeac2c82799485ea`: AJAX save проверяет результаты сохранения fixed prices и tiers и возвращает ошибку при несовпадении.

Статически проверены порядок операций и fallback getter; запись/удаление реальных цен не запускались.

### 17.54. Customer Pricing — корректное ожидание bulk-save запросов

`saveAllPrices()` использовал `$.when(...).always()`. jQuery `$.when` завершается при первом rejected request, поэтому общий статус мог показать Error и разблокировать кнопку, пока остальные сохранения ещё выполнялись. Это создавало впечатление, что вся операция завершилась, хотя часть запросов продолжала менять данные.

Исправлено в `modules/customer-pricing/customer-pricing.js`, commit `119dfde90e59ca593704c83bf5191e44d9d8d26d`: общий результат и разблокировка кнопки выполняются только после `always()` каждого запроса.

Статически проверен агрегатор; массовое сохранение на тестовом покупателе не запускалось.

### 17.55. Customer Pricing — уникальность минимального количества в tiers

Server-side validation разрешала несколько индивидуальных tiers с одинаковым minimum quantity. В расчёте tiers значения индексируются по количеству, поэтому повторный ключ перезаписывал предыдущую цену; результат зависел от порядка строк и был неоднозначным.

Исправлено в `modules/customer-pricing/class-customer-pricing.php`, commit `87e36caa179a4324b7abc3b5596a2c942861c698`: AJAX save отклоняет повторяющиеся числовые minimum quantities, включая эквивалентные записи вроде `5` и `5.0`.

Статически проверена серверная валидация; сохранение tiers в интерфейсе не запускалось.

### 17.56. Customer Pricing — согласование validation с режимом percentage tiers

Проверка лимита `100%` использовала строгое сравнение option с строкой `'1'`, тогда как расчёт tiered pricing использует `intval(option) === 1` и filter `b2bking_use_percentage_tiered_pricing`. При integer option или product/customer-specific filter серверная валидация могла не распознать percentage mode и принять скидку больше 100%, что при расчёте давало отрицательную цену.

Исправлено в `modules/customer-pricing/class-customer-pricing.php`, commit `96eace5150769007a4fe6edef7980d14edadbdfc`: validation использует тот же filter, integer-normalized option, product ID и customer user ID, что и runtime pricing.

Статически сверены сигнатура filter и условие расчёта; runtime percentage tiers не проверялись.

### 17.57. Customer Pricing — согласованность tier editor с runtime режимом

Tier editor показывал `% Discount` только при option со строковым значением `'1'`, хотя runtime использует integer-normalized option и filters. При integer option или product/customer-specific filter интерфейс мог показывать неверный тип значения. Дополнительно UI разрешал minimum quantity `0`, хотя сервер отклоняет нулевые количества; SQL-ошибки при чтении списка customer rows могли приводить к `foreach(null)`/`array_map(null)` warnings.

Исправлено:
- `modules/customer-pricing/class-customer-pricing.php`, commit `1f9b018edab3c4a2551053cc38a0b5f30a97212c`: label использует тот же percentage filter и учитывает flat-discount mode; результаты SQL приводятся к массиву перед итерацией/array_map.
- PHP/JS tier inputs получили положительный min, commits `f6d87180e744ddbb68cea67ef0a04f52b261474e` и `ff5031d0817b723e1297d728654654a6496776c7`.

Статически проверена согласованность UI/server validation; runtime tiers editor не запускался.

### 17.58. Customer Pricing — нормализация tier label для динамической строки

Локализованная подпись для динамически добавляемой строки tier также использовала строгое сравнение option с `'1'`. При integer option она могла отличаться от server-rendered tier panel.

Исправлено в `modules/customer-pricing/class-customer-pricing.php`, commit `cc6bd3ae0c2389c709d0be33139ccb0c66bb5bec`: подпись использует integer-normalized option. Product/customer-specific filters учитываются в server-rendered заголовке существующих tier panels; для только что добавленной строки в модальном окне пока используется глобальная локализованная подпись.

Статически проверено; динамическое добавление tier не запускалось.

### 17.59. Customer Pricing — обработка ошибок и устаревших поисковых ответов

`loadCrmPricing()` не обрабатывал rejected AJAX request, поэтому при сетевой/серверной ошибке интерфейс навсегда оставался в состоянии Loading. Кроме того, несколько быстрых поисков могли завершаться не по порядку: старый ответ перезаписывал результаты более нового запроса.

Исправлено в `modules/customer-pricing/customer-pricing.js`:
- commit `741858b3b68e617b32b88994c1ace9065ec1ba11` — rejected request и некорректный response показывают Error вместо бесконечной загрузки;
- commit `ee32f975a8753f73354ecdd3806a06a75b4b03b7` — request sequence ID игнорирует ответы устаревших запросов.

Статически проверены success/fail и out-of-order ветви; поиск в браузере не запускался.

### 17.60. Customer Pricing — не скрывать частично заполненный tier от server validation

`getTiers()` отправлял на сервер только строки, где заполнены и quantity, и price. Если пользователь случайно очищал одно поле существующего tier, строка молча исключалась, а `tiers_present=1` приводил к сохранению оставшихся tiers — неполный tier фактически удалялся без ошибки.

Исправлено в `modules/customer-pricing/customer-pricing.js`, commit `ece8fe11ccaebb1fae56308f32f40509d3ff77d0`: отправляются все строки, где заполнено хотя бы одно поле; серверная validation отклоняет частичную строку до любых записей. Полностью пустые строки по-прежнему игнорируются.

### 17.61. Customer Pricing — сброс cache после частично неудачного save

После добавления проверки persistence AJAX мог вернуть ошибку, когда один из setters сохранил часть данных, а второй — нет. Cache/transients очищались только при полном успехе, поэтому частично изменённые цены могли временно отображаться из старого cache.

Исправлено в `modules/customer-pricing/class-customer-pricing.php`, commit `415013a68242c0f52030728c8c832a1fe165530a`: WooCommerce product transients и общие caches сбрасываются после попыток записи независимо от итогового success/error; затем AJAX сообщает фактический результат.

Статически проверены error path и порядок cache invalidation; частичный отказ БД не моделировался.

### 17.62. Customer Pricing — защита tier parser от некорректного импортированного meta

CSV/WP All Import может записать tier meta напрямую, обходя AJAX validation. `convert_price_tiers()` ранее пропускал строки с неполным `quantity:price`, а `wc_format_decimal()` мог нормализовать произвольный текст в `0`; последующий pricing loop ожидал числовые значения и мог получить undefined offset или неожиданную нулевую цену.

Исправлено в `includes/class-b2king-global-helper.php`: parser пропускает строки без ровно двух частей, проверяет исходные quantity/price по числовому формату до `wc_format_decimal`, исключает quantity <= 0, отрицательную цену и percentage выше 100 (кроме flat-discount mode), нормализует эквивалентные quantity и сохраняет последнее значение для дублирующегося ключа. Commits `ce7b1578e6aaa179edcd8a1cacd860c2e93b06f1` и `795c9fe300ddbb90d23553307800e33448e21951`.

Статически проверены malformed, decimal, zero, duplicate и percentage branches; импорт tier meta и расчёт цены на витрине не запускались.

### 17.63. Customer Pricing — dynamic rules после отбрасывания некорректных tiers

После добавления tier sanitizer обнаружился порядок условий: если product/customer tier string был непустым, но полностью некорректным, он очищался уже после проверки dynamic rules. В результате malformed tiers блокировали fallback к действующему dynamic tier rule, а затем превращались в пустой список.

Исправлено в `includes/class-b2bking-global-helper.php`, commit `cee458bd7c4e36ca31b9e6778ff867abb4a245d5`: tier string нормализуется до выбора dynamic rule; некорректные customer tiers считаются отсутствующими, поэтому при необходимости применяется dynamic rule. Результат dynamic rule повторно проходит sanitizer.

Статически проверены valid/invalid user tiers, product tiers и dynamic-rule fallback; storefront runtime не запускался.

### 17.64. Customer Pricing — защита product list от пустого результата SQL

При SQL-ошибке `wpdb->get_col()` возвращает `null`. Customer Pricing передавал этот результат в `array_map()`/`foreach`, что могло вызвать TypeError или warning вместо контролируемого пустого списка.

Исправлено:
- `modules/price-storage/class-b2bking-price-storage.php`, commit `51c66b7918312b11dcb3a33d5230d4febb581940`: query_customer_products приводит результат к массиву перед `array_map`.
- `modules/customer-pricing/class-customer-pricing.php`, commit `23840d386144fcdcc49e09285e8b6178eda1ed5c`: product list/export loops безопасно обрабатывают пустой/неуспешный результат.

Статически проверены null/array paths; SQL failure на сайте не моделировался.

### 17.65. Customer Pricing — fallback для числового legacy user_login

При отображении legacy customer price rows suffix определялся как user ID, если `is_numeric($suffix)`. Для WordPress username, состоящего только из цифр, но не совпадающего с существующим user ID, поиск по ID возвращал false и fallback к login не выполнялся — строка цены не отображалась и не учитывалась в счётчике.

Исправлено в `modules/customer-pricing/class-customer-pricing.php`, commit `cfa64d41cf43e53428b063786a7e9b9d81f8ec48`: при неудачном разрешении numeric suffix как ID выполняется fallback `get_user_by('login', $suffix)`. Если существует ID с таким номером, сохраняется прежний приоритет ID; потенциальные коллизии numeric login/ID остаются неоднозначными legacy-данными.

Статически проверены обе точки разрешения suffix; тестовый пользователь с числовым login не создавался.

### 17.66. Customer Pricing — обработка ошибки загрузки product pricing modal

AJAX-запрос `b2bking_product_customer_prices` использовал только success callback. При сетевой/серверной ошибке SweetAlert modal оставался на вечном Loading; malformed response мог вызвать JS exception при чтении `response.success`.

Исправлено в `modules/customer-pricing/customer-pricing.js`, commit `037b6a27b23fb7ead30db71419cea2ed74cbf082`: success response проверяется на наличие ожидаемой структуры; fail path показывает Error и снимает loading.

Статически проверены success/fail ветви; modal в браузере не запускался.

### 17.67. Customer Pricing — защита save callbacks от malformed JSON

Индивидуальный save и clear callbacks обращались к `response.success` без проверки, что response существует и имеет ожидаемую структуру. Некорректный JSON `null` мог вызвать JS exception и прервать UI callback.

Исправлено в `modules/customer-pricing/customer-pricing.js`, commit `20f1ff31b093ba9da21579a52d576a16b5be78a3`: save/clear callbacks проверяют response перед чтением success.

Статически проверены callbacks; malformed AJAX response в браузере не моделировался.

### 17.68. Customer Pricing / Customer Price Lists — завершение статического аудита

Завершён статический проход по `modules/customer-pricing/class-customer-pricing.php`, `modules/customer-pricing/customer-pricing.js`, `includes/class-b2bking-global-helper.php`, связанным user search/cart/storefront pricing paths в `includes/class-b2bking.php` и `public/class-b2bking-public.php`, а также интеграции с Price Storage.

Проверены: CRM tab и product editor entry points; nonce/capability checks; AJAX product/user search; customer-specific regular/sale prices и tiers; legacy user_login fallback; canonical user_id writes; persistence verification; duplicate/partial/percentage/flat tiers validation; CSV export/import format; Price Storage bridge; WPML sync; storefront tier conversion; bulk-save aggregation; stale search responses; modal/load/save error handling; SQL null paths.

Исправления и ограничения отражены в §17.52–§17.67. Дополнительных подтверждённых статических дефектов в просмотренных путях не осталось. Цены тестового покупателя не менялись; сохранение и удаление не запускались.

Статический аудит Customer Pricing закрыт. Runtime-проверки CRM search, save/clear, CSV import/export и storefront tier calculation остаются NOT TESTED. Два условных legacy edge cases остаются на отдельное решение: общий attachment ID в Registration Files (§17.38–§17.39) и коллизия numeric user_login с существующим user ID (§17.65).

### 17.69. Early Access — whitelist feature toggle и проверка сохранения option

`toggle_feature()` строил option name напрямую из `feature_id`, не проверяя, что ID соответствует реально объявленной Early Access функции. Пользователь с разрешённой capability мог менять произвольные options с префиксом `b2bking_early_access_`. Любое значение `enabled`, кроме строки `true`, трактовалось как отключение; результат `update_option()` не проверялся.

Исправлено в `modules/early-access/access.php`, commit `d412abfde132061ce62d90ad3f561f5267262c06`: ID ограничен списком `get_early_access_features()`, enabled принимает только `true`/`false`, входные значения unslash/sanitize, capability/nonce failures возвращаются JSON, а сохранённое option перечитывается и сверяется с ожидаемым значением.

### 17.70. Early Access — валидация feedback и раскрытие отправляемых данных

Feedback endpoint принимал произвольный feedback type и feature ID, не ограничивал размер сообщения, не проверял email и требовал `manage_options`, хотя сама страница доступна по общей backend capability. Reply-To включал ещё и site name.

Исправлено в том же PHP commit `d412abfde132061ce62d90ad3f561f5267262c06`: разрешены только `bug/suggestion/improvement/praise/other`, сообщение ограничено 5000 символами, email проверяется, feature ID сверяется со списком, capability согласована с меню, Reply-To содержит только валидный email. В UI добавлено явное сообщение о передаче feedback, site URL, версий WordPress/B2BKing, роли и optional reply email на `contact@webwizards.dev`, commit `cae7abe4bba25520981e767f2f8272b3e228d99f`.

### 17.71. Early Access — блокировка повторного переключения до завершения AJAX

JS снимал toggle lock через 700 ms независимо от завершения запроса. При медленном ответе можно было отправить повторный запрос по той же функции и получить несогласованный итоговый state/link mapping.

Исправлено в `modules/early-access/access.js`: checkbox disabled до `complete`, lock снимается по завершении запроса, добавлен 15-секундный timeout; commit `c288ab8e3e16ec503ae8133fad0198eb673dce79`. Дополнительно обработка malformed AJAX responses и fallback network/error messages защищены, commit `7c737b961ece694a938d9410a5578c3f12bbc347`.

Статически проверены whitelist, nonce/capability, option verification, feedback validation, toggle concurrency и JS response paths; AJAX runtime не запускался.

### 17.72. Early Access — завершение статического аудита

Завершён статический проход по `modules/early-access/access.php`, `modules/early-access/access.js`, feature option consumers в `admin/class-b2bking-admin.php` и bootstrap/master-switch logic в `includes/class-b2bking.php`.

Подтверждено: Early Access — это admin feature switcher для Group Rules и Dynamic Rules плюс feedback form; регистрационные формы/approvals не реализуются этим модулем и остаются вне его scope. Group Rules module загружается на frontend и admin при включённом option; Dynamic Rules PRO UI загружается в admin; master option `b2bking_enable_early_access` служит внутренним kill switch и force-disables sub-options. Feature toggles изменяют только whitelist options.

Исправления и ограничения отражены в §17.69–§17.71. Дополнительных подтверждённых статических дефектов в просмотренных путях не осталось. Feature toggles и feedback email runtime не запускались, options и настройки магазина не менялись.

Статический аудит Early Access закрыт. Следующий блок — общий Core/PRO bootstrap и порядок загрузки модулей.

### 17.73. Core bootstrap — duplicate activation handler scope

`b2bking.php` correctly stopped duplicate plugin copies from running the main bootstrap, but the duplicate-activation error handler was a global named function. With three or more copies loaded, the second copy defined it and a later copy could either redeclare it or reuse a callback whose `__FILE__` pointed at the wrong plugin directory.

Исправлено в `b2bking.php`, commits `2f092b00f86d7e626ad43b08c7e2809073fdb92f` and `fcaf7487a36e5ea53f83c82b1b19ffb41f94091d`: activation callback is now a per-file closure, so each duplicate copy deactivates its own plugin path without global function redeclaration.

### 17.74. Core bootstrap — Shopify REST WooCommerce dependency

`B2bking_Shopify_Rest` registered routes in the `wc/v3` namespace even when WooCommerce was inactive, although these routes are WooCommerce integration endpoints. Its permission callback also bypassed the shared backend-capability filter.

Исправлено в `includes/components/class-b2bking-shopify-rest.php`, commit `cac69444187d48ab6583cf127e91a2b1a4db8a8d`: route registration now requires both `WC_PLUGIN_FILE` and `WC()`, and permission uses `b2bking_backend_capability_needed`.

### 17.75. Core/PRO bootstrap — завершение статического аудита

Проверены `b2bking.php`, `includes/class-b2bking.php`, Admin/Public constructors, module includes and init calls for Price Storage, Registration Files, Dynamic Rule Conditions, Email Controls, MCP, Shopify REST, Early Access, Dynamic Rules PRO and Group Rules PRO.

Подтверждён порядок: foundational classes load first; Admin/Public objects register their hooks during bootstrap; Woo-dependent PRO modules load on `plugins_loaded` after WooCommerce is available; Group Rules loads on frontend and admin; Dynamic Rules PRO and Customer Pricing load only in admin; Early Access master switch force-disables its sub-options; Price Storage and Registration Files register their own hooks once at include time. No immediate call to `b2bking()` occurs before the global helper function is declared.

Исправления отражены в §17.73–§17.74. Дополнительных подтверждённых bootstrap defects в просмотренных путях не найдено. WooCommerce-off, duplicate-plugin and REST runtime scenarios не запускались.

Статический аудит Core/PRO bootstrap закрыт. Следующий блок — MCP abilities и REST integrations; их бизнес-операции и permissions требуют отдельного аудита.


### 17.76. Registration Files — завершение статического аудита

Завершён дополнительный проход по оставшимся путям `modules/registration-files/class-b2bking-registration-files.php`, `registration-files.js` и точкам интеграции в `includes/class-b2bking.php` / `public/class-b2bking-public.php`.

Проверены:
- привязка анонимных загрузок к браузеру через случайный cookie token и последующий claim к аккаунту; проверка контекста registration/PO/quote, автора и срока загрузки;
- single/multiple custom registration uploads, cookie-based claim и сохранение ID в user meta;
- CRM upload/remove: nonce, capability, принадлежность ID файлу-полю указанного пользователя, обработка multiple-file индексов и удаление защищённых записей/старых attachments;
- shared PO/quote links: HMAC от ID и защищённого пути, проверка shared flag и hash_equals(); публичный endpoint не отдаёт произвольные protected IDs;
- legacy attachment candidate SQL, фильтрация по реальным file fields, ownership, prefix, unattached state и duplicate attachment path; PO meta проверяется в postmeta и HPOS wc_orders_meta;
- staging/copy/verify/switch/cleanup, проверка изменения исходного файла, повторные попытки, блокировка runner, heartbeat/watchdog и восстановление после прерывания;
- защита путей от traversal через строгий формат relative path; проверка заголовка/версии/размера chunk, key ID, AEAD integrity и ограничения inline MIME;
- JS progress polling, ручной runner при отсутствии/остановке Action Scheduler, ошибки AJAX и безопасный вывод статуса.

Дополнительных подтверждённых дефектов в этих путях на момент проверки не найдено. Тогда известный edge case с одним legacy attachment ID, одновременно используемым registration field и PO document, оставался открытым (§17.38); текущее решение и границы доступа описаны в §17.84.

Статический аудит Registration Files закрыт. Реальные загрузки/скачивания, shared links, миграция на тестовой копии и восстановление фоновой задачи runtime не запускались; данные магазина не изменялись. Следующий блок — MCP abilities и REST integrations, как указано в §17.75.

### 17.77. MCP — строгая проверка идентификатора покупателя

В `resolve_user()` обнаружены три пограничных случая:
- пустой второй ключ `email` мог игнорироваться при одновременно переданном `user_id`, хотя контракт требует ровно один идентификатор;
- числовая строка за пределами `PHP_INT_MAX` проходила предварительную проверку и приводилась к целому до поиска пользователя;
- `sanitize_email()` мог молча удалить недопустимые символы и превратить исходное значение в другой, действительный email.

Исправлено в `includes/components/class-b2bking-mcp.php`, commit `464b4b64333ea4ab54e041edc96cc8706c757360`: проверяется наличие ровно одного ключа через `array_key_exists()`; user ID проходит общий строгий `positive_id()`; email должен быть строкой без внешних пробелов и совпадать со значением после sanitization, а затем проходить `is_email()`.

Добавлены standalone assertions на оба корректных способа поиска и на conflicting/blank/null/overflow ID, внешние пробелы и email, требующий sanitization. Последний CI run прошёл: PHP syntax, 55 standalone validation assertions, JavaScript/JSX parsing и JSON parsing. Runtime-вызовы через реальный WordPress Abilities API, проверка ролей/capabilities и интеграция с MCP-клиентом остаются NOT TESTED.


### 17.78. MCP — capability checks

Added standalone tests for the permission callbacks used by MCP abilities: base `manage_woocommerce` read/write access, the global write kill switch, per-customer `edit_user` checks, `edit_products` for customer-specific pricing, and `list_users` for customer enumeration. The tests exercise the actual callback methods with isolated WordPress capability stubs; they do not emulate WordPress's role/capability mapping or the Abilities API dispatcher. No permission policy was broadened or weakened.

### 17.79. MCP / Shopify — permission callback coverage

Расширены standalone tests: для режима WordPress roles проверено дополнительное требование `promote_user` при изменении группы, при этом customer-specific pricing не требует повышения роли; для Shopify REST отдельно проверено ограничение маршрута capability `manage_woocommerce`. Это тесты самих permission callbacks с заглушками capabilities, не end-to-end REST/MCP authentication.


### 17.80. MCP — object-level permissions for dynamic rules

В статическом проходе по write handlers обнаружено, что create_pricing_rule() проверял существование целевых товаров/категорий, но не проверял право текущего пользователя редактировать каждый целевой объект. Также set_rule_status() полагался только на общую capability MCP write и не проверял право редактировать конкретное правило.

Исправлено в includes/components/class-b2bking-mcp.php, commit e53ab19fda774acd67110ef44d4fa8563a803d1e:
- для product/products scope дополнительно требуется current_user_can( 'edit_post', $object_id );
- для category/categories scope дополнительно требуется current_user_can( 'edit_term', $object_id );
- изменение статуса правила требует current_user_can( 'edit_post', $rule_id ).

Проверка согласована с уже существующей моделью в priceable_product() и set_visibility(); dynamic rule CPT зарегистрирован с capability_type => product, поэтому object-level edit_post использует WooCommerce product capabilities.

CI run 47358674953 на commit e53ab19fda774acd67110ef44d4fa8563a803d1e завершился успешно: PHP syntax, 60 standalone assertions, JS/JSX syntax и JSON parsing. Новые object-level ветки пока проверены статическим анализом и общим CI; изолированные unit assertions для этих конкретных веток и runtime-проверка с реальными WordPress ролями ещё не добавлены.

В этом проходе также просмотрен class-b2bking-shopify-rest.php: маршруты только GET, закрыты WooCommerce/backend capability check; аргументы shop/product_id/page валидируются; запросы ограничены 100 товарами на страницу и упорядочены по ID. Дополнительных подтверждённых дефектов в этом файле при статическом просмотре не найдено. End-to-end REST authentication и ответы на реальном WooCommerce не запускались.

MCP audit продолжается: object-level checks других write handlers, persistence/rollback semantics и runtime integration остаются открытыми.


### 17.81. MCP — WooCommerce capabilities for configuration posts

В write handlers для групп, registration roles, registration fields и dynamic rules обнаружено расхождение между общей MCP capability manage_woocommerce и capability map их CPT: эти post types используют capability_type product. Общая проверка сама по себе не гарантировала право публиковать или редактировать конкретную запись. Аналогичный пробел был в set-payment-shipping-methods для аудитории group: менялись post meta группы без проверки edit_post.

Исправлено в commits 6404981ccea565cd5a19972eb1169c8dbfebaca8 и a6cac7c31c9c598ddecaff03340566f6374ae953:
- создание group / registration role / registration field / pricing rule требует publish_products;
- обновление group / registration role / registration field требует edit_post для соответствующего ID;
- set-payment-shipping-methods при audience=group требует edit_post целевой группы;
- добавлены общие helpers can_create_config_post() и can_edit_config_post().

Добавлены 6 standalone assertions для publish_products, edit_post и строгой проверки ID. CI run 47361475372 успешно прошёл на тестовом commit d98200802b895757fc5cdc85685ac34b6cd460fc: PHP lint, 66 standalone assertions, JS/JSX и JSON. Этот run включает helpers и tests; последний дополнительный guard для set-payment-shipping-methods находится в commit a6cac7c31c9c598ddecaff03340566f6374ae953 и ожидает отдельного CI run.

Тесты используют capability stubs и не заменяют проверку ролей в реальном WordPress. Требуется runtime verification с Administrator, Shop Manager и ограниченной custom role.


### 17.82. MCP — category capability before automatic group visibility grant

Дополнительно проверен побочный эффект create_group(): когда B2BKing visibility control включён и category_visibility не равен none, создание группы автоматически добавляет ей доступ ко всем существующим product categories через term meta. Ранее handler не проверял право редактировать эти terms; пользователь мог получить созданную группу без фактического доступа к категориям.

Добавлен can_edit_visibility_terms(), который проверяет capability edit_terms текущей taxonomy (обычно manage_product_terms). create_group() теперь выполняет эту проверку до создания записи и возвращает понятную ошибку, если не может выполнить автоматическую выдачу доступа. При category_visibility=none или выключенном visibility control дополнительное право не требуется.

Добавлены 2 standalone assertions. CI run 47361837091 успешно прошёл на commit e252946eb9272a24da29e790bd3107d45cd09f7e: PHP lint, 68 validation tests (0 failures), JS/JSX и JSON. Runtime с реальными WooCommerce taxonomy capabilities ещё не запускался.


### 17.83. Customer Pricing / MCP — защита от коллизии числового user_login

При сравнении MCP write handlers с реальными реализациями B2bking_Globalhelper::set_user_product_prices() и B2bking_Globalhelper::set_user_product_tiers() обнаружена неоднозначность legacy storage key. Для пользователя с числовым user_login, отличающимся от его user ID, suffix legacy meta совпадает с canonical suffix другого пользователя. Старый код мог прочитать чужие цены как цены текущего пользователя, а при сохранении/очистке — удалить canonical meta другого пользователя.

Исправлено:
- в includes/class-b2bking-global-helper.php добавлен guard для неоднозначного числового login; такие legacy keys больше не читаются и не удаляются, canonical user-ID storage продолжает работать;
- в includes/components/class-b2bking-mcp.php список customer prices больше не включает неоднозначный числовой login suffix в SQL lookup;
- в tests/php/validation-tests.php добавлены регрессионные проверки чтения цен/tiers, сохранения и сохранности чужих canonical meta.

Commits: b96bcc519b51089a05a3270f20e98d8ce17133e0, 141dc39702b051ae1fd49d724cd547a509f38d7e, 8c22f2e731ad9fdbec572a0ae7b622365dc4cf31.

CI run 47364753485 завершился успешно: 110 PHP files, 74 standalone assertions (0 failures), 35 JavaScript/JSX files и 88 JSON files. Это изолированный тест с WordPress stubs, а не runtime-проверка на живой базе WooCommerce. Старые числовые login legacy records намеренно не используются автоматически, если suffix неоднозначен: безопаснее не показывать потенциально чужую цену, чем ошибочно привязать её к покупателю.


### 17.84. MCP — partial update reporting for customer groups

В update_group() можно было сначала успешно изменить название группы (и синхронизировать WordPress role, если включён соответствующий режим), а затем получить ошибку при сохранении credit_limit. Возвращавшаяся ошибка сообщала только о credit limit и не показывала уже выполненное изменение названия; кроме того, результат wp_update_post() не подтверждался повторным чтением записи.

Исправлено в includes/components/class-b2bking-mcp.php, commit b527118a259b3b542e45403141f9072279a5b3a5:
- после wp_update_post() очищается post cache и повторно читается группа;
- изменение названия проверяется по фактическому post_title;
- при ошибке возвращаются current_name и partial_changes;
- если последующая запись credit_limit не подтверждается, ошибка также содержит уже выполненные изменения названия.

Rollback здесь не выполняется: если второй шаг не прошёл, handler честно сообщает частичный результат, чтобы вызывающая сторона не повторяла всю операцию вслепую. CI run 47365063002 завершился успешно на commit b527118a259b3b542e45403141f9072279a5b3a. Полноценный отказ БД и runtime rollback не моделировались.


### 17.85. MCP — verification of customer group propagation to subaccounts

В `assign_customer_group()` результат `B2bking_Globalhelper::update_user_group()` ранее проверялся только на основном аккаунте. При включённой parent-account equivalence helper дополнительно обновляет прямые subaccounts и subaccounts второго уровня, поэтому сбой записи у дочернего аккаунта мог остаться незамеченным.

Исправлено в `includes/components/class-b2bking-mcp.php`, commit `fe7fff33992a195677a851e58e2c08f313da9c4e`:
- до изменения собирается та же двухуровневая иерархия, которую обрабатывает helper;
- после изменения перечитывается фактическая группа основного аккаунта и каждого найденного subaccount;
- при расхождении MCP возвращает `WP_Error` с `partial_changes` и ID аккаунтов, где ожидаемая группа не подтверждена.

CI run 47365601816 завершился успешно на этом commit. Он подтверждает PHP syntax и существующие 74 standalone assertions, но не моделирует реальную WordPress user-meta persistence, дерево subaccounts и отказ БД. Для этого изменения отдельные regression assertions и runtime-проверка на тестовом магазине пока отсутствуют.

### 17.86. MCP — WPML visibility translation persistence (verification pending)

В `set_visibility()` исходные product/category meta перечитывались после записи, однако изменения, копируемые в переводы WPML, не проверялись. При сбое записи в translated object MCP мог вернуть успешный результат, хотя переводы сохранили старую видимость.

В commit `e8967c96cfeb7511635b3e86091d1cf0d9197b59`:
- `sync_wpml_term_visibility()` и `sync_wpml_product_visibility()` теперь возвращают ошибки проверки метаданных переводов;
- `set_visibility()` объединяет эти ошибки с ошибками записи исходного объекта и возвращает их через существующий `partial_results` response;
- проверка выполняется для каждой изменяемой meta key на каждом найденном переводе.

**Статус:** CI run 47366158809 завершился успешно на commit `e8967c96cfeb7511635b3e86091d1cf0d9197b59`. PHP/JS/JSON checks прошли. WPML runtime, реальные translation groups и отказ записи не тестировались; пункт закрыт как статическая проверка с подтверждённым CI, но не как runtime-проверка.


### 17.87. MCP — verify automatic category visibility grants on group creation

При создании группы с включённым visibility control helper `grant_category_visibility()` пытался добавить метаданные категориям, но считал только успешные `add_term_meta()`. Неудачная запись оставалась незамеченной: ответ мог выглядеть успешным, хотя часть категорий не получила доступ. Кроме того, ранее существующее значение `0` пропускалось, хотя новой группе требовалось выдать доступ.

Исправлено:
- для каждой категории выполняется установка значения `1` через `update_term_meta()`, затем значение перечитывается;
- helper возвращает общее число категорий, число подтверждённых записей и ошибки;
- при неполном результате `create_group()` возвращает `WP_Error` с `group_id`, количеством подтверждённых категорий и ошибками, не скрывая уже созданную группу;
- добавлены standalone regression tests для успешной записи и имитации сбоя на одной категории.

Commits: `d2f99d9d3b4ae5ead2222daf6ff1553310e02675` (implementation), `4de3a6c80bbd48cddb0dde0eee150576446287f5` (tests).

CI run 47369522541 подтвердил PHP/JS/JSON checks на implementation commit. CI run 47369632425 завершился успешно на test commit: 78 standalone assertions, 110 PHP files, 35 JavaScript/JSX files и 88 JSON files. Тест использует WordPress stubs; реальная termmeta database persistence и массовое создание группы в WooCommerce runtime не проверялись.


### 17.88. MCP — verify pricing rule post before publication

`create_pricing_rule()` проверял запись всех rule meta и затем результат публикации, но между этими шагами не перечитывал сам CPT object. Поэтому некорректный или неполный post record мог быть опубликован при успешной записи метаполей.

Исправлено в commit `acc5da9386c83b03e4183a60b2dfea88641cac01`:
- перед публикацией очищается post cache и перечитывается запись;
- проверяются post type `b2bking_rule`, ожидаемый заголовок и draft status;
- при несоответствии правило остаётся неопубликованным, MCP возвращает его ID и фактические post fields.

CI run 47369989600 завершился успешно. Это подтверждает PHP syntax и текущие standalone tests; искусственный сбой `wp_insert_post()`/реальная БД не моделировались.

### 17.89. MCP — verify deletion of group price metadata

В `set_group_prices()` очистка цены удаляла post meta, но результат проверялся только сравнением `get_post_meta()` с пустой строкой. Если ключ с пустым значением оставался в базе, операция могла быть ошибочно отмечена успешной.

Исправлено в commit `586e7d07ab322954b3b35e5f0713900d4a716ba8`:
- после очистки дополнительно проверяется `metadata_exists()`;
- пустое значение считается подтверждённым только при фактическом отсутствии meta key;
- непустое значение считается подтверждённым только при наличии ключа и совпадении сохранённого значения.

CI run 47370056552 завершился успешно. Проверка не является runtime-тестом реальной БД; standalone suite остаётся на 78 assertions.


### 17.90. MCP — verify WordPress role synchronization for customer groups

При включённом `b2bking_use_wp_roles` изменение названия группы вызывало `rename_wp_role()`, но вызывающий handler игнорировал результат. Сам helper не проверял сохранение option `wp_user_roles`. Аналогично, создание группы вызывало `add_role()` без проверки, что роль действительно появилась.

Исправлено в commit `f51d37aae85033ac71674f1a1380297fa02e481b`:
- `rename_wp_role()` возвращает подтверждённый boolean result;
- после изменения проверяется сохранённая запись роли в option, а не только изменённый объект в памяти;
- при сбое синхронизации `update_group()` возвращает `WP_Error` с `partial_changes`, поскольку имя самой группы уже могло сохраниться;
- при создании группы ошибка синхронизации возвращается вместе с ID уже созданной группы;
- добавлены три standalone assertions: успешное сохранение, фактическое изменение display name и имитация отказа option update.

CI run 47370385488 прошёл для implementation commit; run 47370484115 прошёл для test commit `4539a3f5fdd8cfcc0b9ac627b4dea5afe0c5e74e`: 81 validation tests, 0 failures, 110 PHP, 35 JavaScript/JSX и 88 JSON files. Проверка использует stub WP_Roles/option store; реальная WordPress roles API и database runtime не запускались.


### 17.91. MCP — verify category initialization when enabling visibility control

При переключении `all_products_visible` в режим контроля видимости `B2bking_Settings::b2bking_check_visibility_setting_change()` создавал default visibility meta только для отсутствующих ключей, но не проверял результат записи. `update_store_configuration()` подтверждал сохранение option и мог не сообщить, что часть категорий осталась без начальных значений.

Исправлено в commits:
- `6eff6f1a68ac90041ed554bc47598c5d53f2e809`: helper возвращает ошибки, проверяет каждую созданную term meta и сохраняет существующие явные значения (включая hidden = 0);
- `da53ff52e74cf74a2417579b74565b50950f256f`: `update_store_configuration()` включает ошибки инициализации категорий в свой partial persistence response;
- `06c188ae6030820857c48c087a31212fec3486c5`: добавлены 4 standalone assertions на успешную инициализацию, сохранение существующего скрытого значения, default visibility для гостей и ошибки массовой записи.

CI run 47370961690 завершился успешно: 85 validation tests, 0 failures, 110 PHP files, 35 JavaScript/JSX files и 88 JSON files. Тесты используют WordPress stubs; массовая инициализация на реальной БД и WPML runtime не выполнялись.


### 17.92. MCP — static review of payment/shipping, visibility and price write handlers

Проведена повторная сверка write paths с их схемами, read helpers и фактическими storage keys:

- `set_payment_shipping_methods()`: проверяет существование gateway/shipping instance, конфликт allow/block, право редактирования целевой группы; использует те же storage-key helpers, что и read path, перечитывает итоговое разрешение каждого метода и возвращает partial results при ошибках. Изменения shipping transient version инвалидируются после записи.
- `set_visibility()`: до записи проверяет все целевые товары/категории и object-level edit capabilities; проверяет существование групп и конфликт show/hide; при первом manual override переносит эффективные category visibility flags для неуказанных аудиторий; проверяет сохранённые meta и WPML sync errors, затем очищает B2BKing caches.
- `set_customer_prices()`: отклоняет subaccounts и повторяющиеся товары, валидирует все items до начала записи, использует canonical customer-ID helpers с read-back verification и очищает кэши затронутых parent products.
- `set_group_prices()`: валидирует опубликованные группы и товары, отклоняет повторяющиеся product/group targets, проверяет наличие/значение meta после записи и фактическое отсутствие ключа после очистки.

В этих четырёх write paths дополнительный подтверждённый дефект не найден; PHP-код не менялся. Это source review, не fault-injection test: реальные отказы WordPress DB/meta API, shipping gateway runtime, WPML translations и применение цен на витрине остаются в runtime checklist. Для visibility result отдельно сохраняется текущий контракт: подробный ответ возвращает первые 50 объектов, хотя обработка принимает batch до MAX_BATCH; это ограничение ответа не меняет фактически обработанные записи.


### 17.93. WordPress/WooCommerce runtime smoke — plugin activation and Shopify REST

Добавлен отдельный GitHub Actions runtime workflow `.github/workflows/wp-runtime-smoke.yml`: на чистом WordPress с WooCommerce и MySQL проверяются plugin bootstrap, activation/deactivation/reactivation и REST endpoints Shopify.

Run 47377862124 завершился успешно на commit `9fefa7c331c75f0e5cd23e759e4314348f4bec62`. Среда: WordPress 7.1.5, WooCommerce 11.3.1, PHP 8.2.36, MySQL 8.0.46. Пройдены 30 runtime assertions:
- плагин активируется без отдельного Core, загружает bootstrap и регистрирует оба Shopify REST route;
- анонимный запрос и пользователь Subscriber без `manage_woocommerce` получают отказ;
- администратор читает status;
- mappings ограничены указанным shop, opaque product ID фильтруется, чужой shop не проходит фильтр;
- возвращаются только вариации с Shopify variant ID; проверены корректная пагинация и отклонение malformed page;
- после деактивации и повторной активации bootstrap, route и status request работают.

Тесты выполняются на временной БД и синтетических товарах/вариациях. Реальный Shopify app/authentication, WPML, WooCommerce inactive guard, draft/private product contract, MCP Abilities API runtime, checkout и storefront pricing не проверялись. Исправлений production PHP в этом пункте не потребовалось.


### 17.94. WordPress Abilities API — MCP registry and permission runtime

Расширен runtime smoke test: после загрузки WordPress 7.1.5 вызов `wp_get_abilities()` инициализирует реальные registries и проверяет интеграцию B2BKing с WordPress Abilities API.

Run 47378562268 прошёл успешно на commit `aad6036d79bc70d0461067945363af2c88a30381`; всего 37 runtime assertions. Дополнительно подтверждено:
- зарегистрирована категория `b2bking`;
- зарегистрированы `b2bking/get-guide` и `b2bking/set-group-prices`;
- read-only `get-guide` успешно исполняется через `WP_Ability::execute()`;
- administrator проходит read/write permission callbacks;
- Subscriber без `manage_woocommerce` отклоняется для read/write abilities.

Это runtime-проверка WordPress Abilities API и permission callbacks с реальными WordPress users. Внешний MCP adapter/transport и end-to-end выполнение изменяющей ability пока не проверялись; production PHP не менялся.


### 17.95. MCP Adapter HTTP transport — discovery, read/write execution and authorization

Добавлен runtime тест официального WordPress MCP Adapter 0.7.2 как временного CI fixture (не production dependency). Проверяется default MCP HTTP endpoint и полный session lifecycle через WordPress REST dispatcher.

Run 47380112050 прошёл успешно на commit `6db94514bafc58e4471980662f902a42228c1c7f`; суммарно 62 runtime assertions. Дополнительно проверено:
- anonymous initialize запрещён; administrator и Subscriber проходят session handshake;
- `tools/list` возвращает три default meta-tools, discovery показывает публичные B2BKing abilities;
- administrator выполняет `b2bking/get-guide` через MCP;
- administrator создаёт B2B group и выполняет `set-group-prices` через MCP; сохранённая post meta проверена;
- Subscriber с валидным input получает отказ по permission callback, а сохранённая цена не меняется;
- обе MCP sessions закрываются штатно.

Это end-to-end проверка MCP Adapter внутри WordPress REST dispatch, но не отдельный сетевой клиент с Application Password. Не проверялись реальный Shopify, WPML, customer-specific identifier writes и остальные mutating abilities. PHP production-код не менялся.


### 17.96. Customer-specific price write and user resolution over MCP

Расширен MCP Adapter runtime сценарий для `b2bking/set-customer-prices`.

Run 47380542442 прошёл успешно на commit `9a675d168bddd9e0dbd6f0557984113b4ec32c26`; 65 runtime assertions. Administrator:
- разрешил существующего WordPress customer по email;
- записал индивидуальную regular price для тестового WooCommerce product через MCP;
- подтвердил сохранённое значение через `b2bking()->get_user_product_prices()`;
- отправил запрос с несуществующим положительным `user_id` и получил отказ до записи.

Проверен один обычный customer, не subaccount. Parent-account inheritance, customer tiers и остальные mutating abilities остаются в runtime backlog. Production PHP не менялся.


### 17.97. Category visibility write through MCP Adapter

Добавлен runtime сценарий для `b2bking/set-visibility`: в disposable WooCommerce site создаётся product category, через MCP для неё включается видимость выбранной B2B-группе, затем проверяется фактическое значение term meta `b2bking_group_{group_id}`. Тестовая категория удаляется после проверки.

Run 47380902390 прошёл успешно на commit `7529310e524dd3b719103b24253f4dd443cae37e`; всего 68 runtime assertions. Подтверждена запись visibility через MCP при отключённом WPML. Синхронизация перевода term с WPML остаётся отдельной runtime проверкой. Production PHP не менялся.


### 17.98. Store configuration write and restoration through MCP

Добавлен runtime тест `b2bking/update-store-configuration`: administrator временно меняет allowlisted `tiered_table_discount_column`, тест проверяет option в `wp_options`, затем отдельным MCP вызовом восстанавливает исходное значение и проверяет восстановление.

Run 47381210774 прошёл успешно на commit `1f0006258365a7ffd31d882123cc92e60ff6a50b`; суммарно 72 runtime assertions. Проверка не оставляет постоянных изменений в disposable CI database. Production PHP не менялся.


### 17.99. Guest payment-method restriction write through MCP

Добавлен runtime тест для `b2bking/set-payment-shipping-methods`: через read ability выбирается реальный WooCommerce gateway для audience `guests`; затем MCP write ability переключает allowed/blocked state, read-back подтверждает изменение, второй MCP вызов восстанавливает исходный option, который также проверяется.

Run 47381586191 прошёл успешно на commit `94646e33ff21478bcea200b6ce361ebf236a1244`; всего 77 runtime assertions. Проверен guest payment-method path. Shipping methods и group-specific payment/shipping rules остаются отдельными runtime cases. Production PHP не менялся.


### 17.100. Customer group assignment and dynamic pricing rule lifecycle through MCP

Расширен runtime сценарий MCP Adapter:
- `b2bking/assign-customer-group` переводит существующего Subscriber в созданную B2B-группу; проверяются `b2bking_b2buser` и group ID. Затем `group_id: 0` возвращает пользователя в B2C, состояние повторно проверяется;
- `b2bking/create-pricing-rule` создаёт процентное правило 10% для all B2B;
- `b2bking/set-rule-status` переводит правило в draft, повторно публикует и отправляет в trash; каждый post status проверяется.

Run 47382111872 прошёл успешно на commit `42546e3de4f8ec64e54a06733f3d8f0837c56390`; всего 86 runtime assertions. Проверен один обычный customer без subaccounts и одно общее discount rule. Subaccount propagation, cart/storefront discount calculation, overlapping rules и остальные rule types остаются открытыми. Production PHP не менялся.


### 17.101. Two-level subaccount group propagation through MCP

Добавлен runtime тест иерархии parent → child → grandchild. Созданы три реальных WordPress user, настроены B2BKing account metadata и связи. Через MCP родитель назначен в тестовую группу; read-back подтвердил одинаковую группу у parent, child и grandchild. Затем parent переведён в B2C через `group_id: 0`; все три group значения проверены как `no`.

Run 47382733241 прошёл успешно на commit `08562096da6559d13b2f3782ee3e5faba40dc07b`; всего 91 runtime assertions. Проверены два уровня вложенности. Более глубокие иерархии и прямой запрет изменения группы для subaccount остаются отдельными cases. Production PHP не менялся.


### 17.102. Direct subaccount group-change guard through MCP

Расширен двухуровневый runtime сценарий: после успешного назначения группы parent → child → grandchild отправляется отдельная MCP команда, пытающаяся назначить child `group_id: 0` напрямую. Проверяется protocol error с указанием subaccount и отсутствие изменения унаследованной группы child. Затем parent переводится в B2C, и group value всех трёх пользователей проверяется как `no`.

Run 47383095330 прошёл успешно на commit `6c8242e0648f7576afee1fbaf7eefcfca141c34a`; всего 93 runtime assertions. Подтверждён запрет самостоятельного изменения группы для subaccount. Production PHP не менялся.


### 17.103. Guest shipping-method restriction write through MCP

Добавлен runtime сценарий shipping restrictions: создаётся временная WooCommerce shipping zone и flat-rate instance; read ability возвращает реальный key `flat_rate:{instance_id}`; MCP write ability переключает guest-audience allowed/blocked state; read-back подтверждает изменение; второй MCP вызов восстанавливает исходное значение; временная zone удаляется.

Run 47383578236 прошёл успешно на commit `9fa504192ea8f547987986983570f767a2a57789`; всего 99 runtime assertions. Проверен guest flat-rate path. Group/customer-specific shipping rules остаются отдельными runtime cases. Production PHP не менялся.


### 17.104. Group-specific payment and shipping restrictions through MCP

Расширен runtime сценарий с конкретной опубликованной B2B-группой. Для неё через MCP отдельно переключаются payment gateway и flat-rate shipping instance; `get-payment-shipping-methods` подтверждает новые значения; затем исходные group options восстанавливаются и проверяются.

Run 47384019149 прошёл успешно на commit `c20c68d9cd31741f43484293007fe735d7ba2419`; всего 109 runtime assertions. Подтверждена запись и read-back group-specific payment/shipping restrictions. Фактическое применение этих ограничений в cart/checkout ещё не проверялось. Production PHP не менялся.


### 17.105. WooCommerce payment and shipping filter enforcement for B2B groups

Расширен runtime сценарий group-specific restrictions. Пока group payment и shipping methods находятся в blocked state, тест временно назначает существующего Subscriber в B2B-группу и вызывает настоящие WooCommerce filters:
- `woocommerce_available_payment_gateways` с gateway probe — заблокированный payment gateway удаляется;
- `woocommerce_package_rates` с реальным `WC_Shipping_Rate` для временного flat-rate instance — заблокированный shipping rate удаляется.

После проверок исходные user metadata и group restrictions восстанавливаются. Run 47384642540 прошёл успешно на commit `c5acb5888e1f3db774140ea27c3fae756ccee461`; всего 111 runtime assertions. Это проверка WooCommerce filter enforcement, не полноценный browser checkout/session. Production PHP не менялся.


### 17.106. B2B group price, individual price precedence and dynamic cart discount

Добавлены runtime проверки реального WooCommerce pricing path:
- individual customer regular price 88.75 сохраняет приоритет над group regular price 125.50;
- B2B parent account без individual price получает group price 125.50;
- group price попадает в cart subtotal;
- созданное через MCP опубликованное all-B2B percentage rule на 10% добавляет отрицательный cart fee 12.55 при subtotal 125.50.

Run 47386385562 прошёл успешно на commit `851b1bd24eef44d7a80f8731cbe7b1c7b343bfd3`; всего 116 runtime assertions. После проверки правило отключено, включено повторно и отправлено в trash. Это реальный `WC_Cart` расчёт в CI, но не browser checkout/payment capture. Production PHP не менялся.


### 17.107. Consolidated MCP, WooCommerce and Shopify REST runtime verification

Latest GitHub Actions runtime run 47387311340 passed on commit `e9f81d7451b47891ebf35de6508d94e3764b311f`; matching static checks run 47387311270 also passed. The WordPress/WooCommerce runtime suite reports 116 passing assertions.

Coverage includes MCP write/read-back paths for customer/group pricing, category visibility, store configuration, payment/shipping restrictions, customer group assignment and dynamic pricing rule lifecycle; parent → child → grandchild propagation; checkout filter enforcement for group payment/shipping restrictions; individual-vs-group price precedence and a real cart subtotal/10% discount calculation. Shopify REST route tests cover shop isolation, variation mapping, opaque product ID filtering, pagination and malformed page rejection. Plugin deactivation/reactivation checks pass.

The separate `tests/runtime/mcp-network-smoke.sh` test uses curl over a real HTTP socket and a temporary WordPress Application Password. It verifies authenticated REST access, anonymous MCP initialization denial, MCP initialize/session lifecycle, tool listing, ability discovery and credential revocation. This is an HTTP transport smoke test, not a third-party MCP SDK compatibility test. Shopify tests use controlled local fixtures, not a live Shopify account. Browser checkout/payment capture and WPML translation runtime remain unverified.



### 17.108. Dynamic Rules metadata persistence — implementation awaiting runtime validation

Commit: `049ceceeb47111c52cb5e76cb2b25311d79da12f`.

В `modules/dynamic-rules/class-dynamic-rules-pro.php` обработчик `ajax_save_rule()` переведён с 39 разрозненных вызовов `update_post_meta()` на сбор единого набора изменений и последовательную проверку фактически сохранённых значений. Перед записью helper `persist_rule_meta()` снимает snapshot затрагиваемых ключей; при несовпадении выполняет best-effort восстановление исходных значений.

Если запись метаданных нового правила не удалась, созданный post удаляется. Для существующего правила обработчик пытается восстановить прежние `post_title` и `post_status`. Логика вычисления per-product, WPML, price tiers и info-table сохранена; ключи, которые ранее записывались повторно, сохраняют последнее вычисленное значение.

Static checks run 47414325317 и WordPress/WooCommerce runtime smoke test run 47414325310 прошли успешно на commit `049cece`. В commit `b27c339` добавлены standalone regression tests для успешной записи, отказа записи, восстановления ранее изменённого ключа и удаления новых ключей; Static checks run 47414543000 прошёл успешно, включая выполнение standalone validation tests, PHP syntax, JS/JSX и JSON checks. Это не транзакция БД: восстановление best-effort, его успешность не гарантируется при повторном отказе записи или конкурентном изменении. Стендовые сценарии создания, обновления и искусственного отказа сохранения ещё не выполнены.


### 17.109. Price Storage — fail-closed обработка ошибки поиска дубликатов

В `B2bking_Price_Storage_Job::move_rows()` запрос, определяющий дублирующиеся пары `post_id/meta_key`, ранее использовался непосредственно в `foreach` без проверки результата. Если SQL-запрос завершался ошибкой, миграция могла продолжить обработку batch без достоверной информации о дубликатах; несколько legacy meta с одним ключом могли быть сведены к одной строке optimized table через upsert.

В commit `2bcb1cbe1ef9bf05cf73c883cb0c60afdc0978e0` результат `get_results()` проверяется до построения списка дубликатов. Если результат не является массивом, batch прекращается исключением; существующие legacy meta не удаляются этим путём. При нормальном результате без совпадений возвращается пустой массив и миграция продолжается штатно.

Дополнительно в commit `f3d829b4d3c22180e376acae3147ad8257e698f9` добавлена fail-closed проверка обоих SQL-чтений в `move_identity()`. Ошибка первого SELECT больше не может восприниматься как отсутствие legacy meta и запускать fallback-вставку; ошибка повторного SELECT после fallback также останавливает синхронизацию исключением, а не передаёт `null` в `count()`.

Static checks и runtime smoke test для commit `2bcb1cb` прошли успешно; для `f3d829b` оба CI-набора также прошли успешно. Прямой runtime тест с искусственной SQL-ошибкой duplicate lookup и проверка поведения на InnoDB/MariaDB ещё не выполнялись. Цены и таблица магазина не изменялись.


### 17.110. Price Storage — fail-closed чтение forward/reverse batch

В `forward_batch()` и `reverse_batch()` результат `$wpdb->get_results()` ранее проверялся только на сочетание `null` и непустого `last_error`. Любой неожиданный не-массивный результат без заполненного `last_error` мог трактоваться как пустой batch. Для reverse это особенно опасно: пустой batch запускает финализацию restore и потенциальное удаление optimized table.

В commit `cffa94a16af9418f6feeaa666e63906de0ac3365` оба batch runner требуют массивный результат SELECT. Любой другой тип прекращает обработку исключением; пустой массив остаётся штатным признаком отсутствия строк. SQL error message сохраняется, при отсутствии сообщения используется явная диагностическая ошибка.

Static checks и runtime smoke test для commit `cffa94a` прошли успешно. Искусственное моделирование не-массивного результата SELECT и DB migration/restore runtime ещё не выполнялись.


### 17.111. Price Storage — проверка владения lock при heartbeat

В `run_slice()` результат `heartbeat_lock()` ранее игнорировался. Если lock был удалён, заменён другим runner или SQL UPDATE завершился ошибкой, текущий процесс мог продолжить цикл и запустить следующий batch без подтверждённого владения блокировкой.

В commits `144876f5c4fde8fca77ef82fb0befe1a992770fb` и `e1237e45deae4c9545dc1b1bc42479fa98162a51` heartbeat проверяет ошибку UPDATE; проверка timestamp использует `preg_match`, не добавляя зависимости от расширения ctype. Если затронуто 0 строк, выполняется read-back: нулевое число изменений допускается только когда lock всё ещё принадлежит текущему token и срок действия не истёк. При потере lock или ошибке проверки выбрасывается исключение, после чего текущий runner прекращает обработку.

Для commit `e1237e4` Static checks run 47415361427 и WordPress/WooCommerce runtime smoke test run 47415361413 прошли успешно. Runtime smoke подтверждает активацию плагина, базовые WordPress/WooCommerce и MCP/Shopify REST сценарии, но не исполняет сам Price Storage migration. Сценарий двух конкурентных runner, принудительной потери lock во время долгого batch и реальная миграция/восстановление Price Storage остаются непроверенными.

### 17.112. Price Storage — fail-closed определение движка postmeta при restore

В `B2bking_Price_Storage_MyISAM::applies()` результат запроса к `information_schema.TABLES` ранее без проверки ошибки приводился к строке и кешировался. При SQL-ошибке это могло ошибочно выбрать InnoDB restore path для MyISAM `wp_postmeta`, хотя транзакция не обеспечивает rollback операций над MyISAM.

В commit `b7a4c91f36b71ee83dffd7295824f7b108b21591` ошибка определения движка теперь приводит к исключению до выбора restore path; ошибочный результат не кешируется. Commit `947fed91e3bb9c6232c622a88e733b01fc8f31ec` добавляет runtime smoke assertion, который сверяет определение движка с фактическим значением из `information_schema`.

Static checks run 47419536653 и WordPress/WooCommerce runtime smoke test run 47419536634 прошли успешно. Runtime test подтвердил определение текущего движка `wp_postmeta` и соответствующий выбор restore path. Искусственная SQL-ошибка определения движка, реальный MyISAM restore и частичный сбой внутри restore batch остаются непроверенными.

### 17.113. Price Storage — fail-closed проверка поддерживаемого движка postmeta

В §17.112 проверялась ошибка SQL при определении движка, но успешный запрос с пустым или неизвестным значением всё ещё мог выбрать InnoDB restore path. Это также небезопасно: preflight допускает только InnoDB и MyISAM.

В commit `b5505b9465b2764f9e8914765073a8a1851caf51` `B2bking_Price_Storage_MyISAM::applies()` принимает только `innodb` и `myisam`; пустой или неизвестный движок приводит к исключению и не кешируется. Commit `212d4594837cdb1793614742c16ef66a2d5e7845` расширяет runtime smoke: проверяется, что движок `wp_postmeta` входит в поддерживаемый список и выбран соответствующий restore path.

### 17.114. Price Storage — актуальная ревизия при записи ошибки batch runner

`run_slice()` перед началом обработки сохраняет задание, увеличивая его revision. Затем `forward_batch()` или `reverse_batch()` могут сохранить задание ещё раз. При исключении внешний `$job` содержал устаревшую revision; `record_failure()` отбрасывал ошибку по optimistic revision check, и сбой batch не фиксировался.

В commit `3e1da88e79c080a588aacb2050701bec60ff3c95` внешний catch вызывает `record_failure()` без устаревшей revision. Сам `record_failure()` перечитывает актуальное задание и сохраняет ошибку с его текущей revision, но не переводит в waiting/error задания в состояниях `paused`, `complete`, `error` или `idle`. Это сохраняет optimistic concurrency на самой записи и не перезаписывает паузу/завершение.

Static checks run 47421921549 и WordPress/WooCommerce runtime smoke test run 47421921452 прошли успешно на commit `3e1da88`. Runtime smoke включает проверку поддерживаемого движка `wp_postmeta`; прямое fault-injection тестирование stale-revision race и SQL-ошибок определения движка пока не добавлено.

### 17.115. Price Storage — fail-closed сохранение состояния задания

`save_job()` ранее не проверял `$wpdb->last_error` после SELECT текущего option. Ошибка чтения могла быть ошибочно воспринята как отсутствие задания и запускала попытку `add_option()` вместо безопасного отказа от сохранения.

В commit `f7a7b2fe7c04866bdf25c24fe41fb0d6883ef4c6` добавлен немедленный отказ при SQL-ошибке чтения. После UPDATE также проверяется сочетание `false` и `$wpdb->last_error`, чтобы не продолжать optimistic retry после реальной ошибки БД.

Static checks run 47422237867 и WordPress/WooCommerce runtime smoke test run 47422237754 прошли успешно. Runtime smoke подтвердил активацию/деактивацию плагина и существующие WordPress/WooCommerce + MCP/Shopify REST сценарии; прямое fault-injection тестирование ошибки SELECT/UPDATE в `save_job()` не добавлено.


### 17.116. Price Storage — fail-closed чтение сохранённого задания

`get_job(true)` ранее трактовал SQL-ошибку SELECT так же, как отсутствие option: `get_var()` возвращал `null`, после чего метод формировал стандартное задание со статусом `idle`. Аналогично повреждённое или не-массивное сериализованное значение могло превращаться в пустое задание. При состоянии хранилища `optimizing` или `moving-back` это создавало ложное представление об отсутствии активной миграции.

В commit `7037b28d844b44b8406131f44f07a3138a2da6dd` SQL-ошибка чтения теперь возвращает fail-closed состояние `error` с диагностическим сообщением; повреждённое значение option также переводит чтение в `error`, а не в `idle`. Такое временное состояние не сохраняется в БД: после восстановления SQL-доступа следующий refresh повторно прочитает исходное задание. Runner не должен продолжать обработку на основании ложного `idle`.

В commit `425b9c97591501b02acdde7dd432039b270b1a03` в WordPress/WooCommerce runtime smoke добавлена fault-injection проверка. Первая попытка runtime test выявила повторное подключение уже загруженного класса; в commit `152a288c9a1cebc4a9982885629932054b119f6f` тест скорректирован: он использует класс, загруженный bootstrap плагина, и отдельно проверяет его наличие. Fault-injection проверка: фильтр `query` подменяет только SELECT задания на обращение к отсутствующей таблице; тест подтверждает, что `get_job(true)` возвращает `error` и диагностическое сообщение. Проверка не меняет сохранённое задание или таблицы магазина.

Static checks run `47425433286` и WordPress/WooCommerce runtime smoke test run `47425433281` прошли успешно на commit `152a288`. Проверка повреждённого сериализованного option и полноценный Price Storage migration/restore остаются отдельными сценариями; пункт не закрывает общий аудит Price Storage.


### 17.117. Price Storage — fail-closed проверка существования optimized table

`B2bking_Price_Storage::table_exists()` ранее сравнивал результат `SHOW TABLES LIKE` с именем таблицы, не проверяя `$wpdb->last_error`. SQL-ошибка поэтому кешировалась как `false`, то есть как отсутствие таблицы. В reverse restore это опасно: `reverse_batch()` мог принять ошибку проверки за уже отсутствующую optimized table, пометить задание завершённым и переключить storage state в `standard`, оставив данные в таблице, которую runtime после этого переставал читать.

В commit `f53096582a2aedb2aa95497ed63d43c0458cbc09` после `SHOW TABLES LIKE` проверяется `$wpdb->last_error`; при ошибке выбрасывается исключение до записи результата в cache. Реальное отсутствие таблицы по-прежнему возвращает `false` и не смешивается с ошибкой SQL.

В commit `d4bd370390fbbb23c8d9e59f4164eaf85fdc63b9` в WordPress/WooCommerce runtime smoke добавлена fault-injection проверка: запрос проверки таблицы подменяется запросом к отсутствующей таблице; тест подтверждает исключение, а не кеширование ложного `false`. Проверка не создаёт, не удаляет и не изменяет таблицы магазина.

Static checks run `47425587020` и `47425610279`, а также WordPress/WooCommerce runtime smoke runs `47425587098` и `47425609890` прошли успешно. Полный restore и проверка поведения на реальной MyISAM таблице остаются открытыми.


### 17.118. Price Storage — fail-closed чтение optimized price

`B2bking_Price_Storage::get_table_value()` ранее приводил любой пустой результат `get_row()` к пустому массиву и кешировал его. При SQL-ошибке это было неотличимо от отсутствия строки: `read_default_metadata()` мог вернуть fallback без индивидуальной цены, а последующие чтения в рамках запроса использовали бы закешированное отсутствие данных.

В commit `0e1034faa1a90ffbb00042cf054d10c5fbe3b66b` после SELECT проверяется `$wpdb->last_error`; при ошибке выбрасывается исключение до заполнения read cache. Пустая выборка при успешном запросе по-прежнему означает, что записи для этой пары товар/клиент нет.

В commit `a31b836918a330376d6578973338b4082ed49242` runtime smoke дополнен fault-injection проверкой: SELECT optimized price подменяется запросом к отсутствующей таблице; тест подтверждает исключение вместо кеширования отсутствующей цены. Проверка не изменяет данные магазина.

Static checks runs `47425735013` и `47425757331`, а также WordPress/WooCommerce runtime smoke runs `47425734809` и `47425757235` прошли успешно. Реальное чтение цен при временной недоступности БД и полный migration/restore остаются вне завершённой проверки.


### 17.119. Price Storage — fail-closed чтение конфигурации storage state

`B2bking_Price_Storage::get_config(true)` ранее не проверял SQL-ошибку SELECT option и трактовал `null` как отсутствие конфигурации, после чего подставлял `STATE_STANDARD`. При активном optimized storage это могло скрыть реальное состояние миграции от runtime hooks; повреждённый или неизвестный state также не проходил отдельную проверку допустимых значений.

В commit `f48c27347efa6ae01b3222b779421c3053e12afb` SQL-ошибка чтения конфигурации, не-массивное значение и неизвестный state теперь приводят к `RuntimeException`, а не к подстановке стандартного режима. Ошибка не кешируется как конфигурация. Отсутствующая option при успешном запросе по-прежнему означает штатный `standard`.

В commit `2d1a9093dc56f526aed4bf7071f43e02e47f5bf6` добавлен runtime smoke fault injection SQL-ошибки чтения storage config; тест проверяет, что `get_state(true)` выбрасывает исключение, а не сообщает `standard`.

Static checks runs `47426051117` и `47426076979`, а также WordPress/WooCommerce runtime smoke runs `47426051183` и `47426076981` прошли успешно. Проверка повреждённой сериализованной конфигурации и реальные переходы состояний в процессе migration/restore остаются открытыми.


### 17.120. Price Storage — сохранение счётчика после reverse batch

Статическая проверка reverse_batch() выявила окно между фиксацией восстановления данных и сохранением курсора задания. Для InnoDB batch сначала выполняет COMMIT, для MyISAM restore_row() отдельно вставляет legacy meta и удаляет соответствующую optimized row. После обработки строк метод обновляет в job поля reverse_id, reverse_key и moved через save_job().

Если save_job() возвращает false после того, как данные batch уже зафиксированы, курсор и счётчик остаются прежними, хотя обработанные optimized rows уже удалены. Повторный runner не восстанавливает эти строки повторно: он продолжает выборку по прежнему курсору, а уже удалённых записей в таблице нет. При штатном продолжении это не приводит к повторной вставке или потере уже восстановленных строк, однако moved становится заниженным, а отображаемый процент restore может быть неточным. Это подтверждённый дефект точности прогресса/счётчика, не подтверждённая потеря данных.

Отдельно прослежен обычный WordPress metadata API во время STATE_RESTORING. Хотя is_bridge_active() не включает restore state, write/delete guards и hooks продолжают работать для любого non-standard state: обновление существующего legacy meta меняет его в postmeta, удаление очищает соответствующее значение optimized storage, а вставка при восстановлении использует NOT EXISTS, чтобы не перезаписать уже появившееся legacy значение. По статическому чтению общего API write path отдельная потеря обновления не подтверждена. Прямые SQL writers, сторонние импортеры и реальные конкурентные interleavings требуют runtime проверки; менять is_bridge_active() без этих тестов нельзя.

§17.120 закрыт исправлением в §17.121: перед продолжением reverse restore счётчик moved сверяется с исходным target и фактическим количеством оставшихся значений. Fault-injection тест подтвердил, что после успешно зафиксированного batch и искусственного отказа UPDATE задания следующий запуск восстанавливает счётчик без повторного переноса уже удалённых строк. Полноценная миграция всего набора данных и MyISAM restore остаются отдельными непроверенными сценариями.


### 17.121. Price Storage — восстановление moved после сбоя сохранения reverse batch

После §17.120 подтверждено, что reverse batch может завершить запись legacy meta и удалить обработанные строки, но не сохранить новый cursor/moved в job. Повторный запуск продолжал restore безопасно, однако счётчик оставался заниженным.

В commit `0c0143364c3e8cacf245e36ef328a47777423e0b` перед обработкой каждого reverse batch добавлена сверка: `remaining_values` вычисляется по сумме COUNT для `regular_price`, `sale_price` и `tiers`; восстановленное количество выводится как `target - remaining_values` и ограничивается диапазоном от 0 до target. Если расчётное значение выше сохранённого `moved`, job сначала сохраняется с актуальным счётчиком; при неудаче сохранения batch не начинается. Это позволяет следующему запуску восстановить прогресс после уже зафиксированного предыдущего batch, не повторяя перенос данных.

В commit `5fe543058a973493b8252b1c44d5b311a8bdd5c4` добавлен runtime fault-injection сценарий на отдельной временной InnoDB optimized table: два значения восстанавливаются в `postmeta`, затем UPDATE job option искусственно завершается SQL-ошибкой. Тест проверяет, что optimized rows уже удалены, legacy meta сохранена, исходный `moved` ещё не обновлён; следующий reverse pass сверяет остаток, сохраняет `moved = 2` и завершает restore без повторной вставки. Первый прогон выявил повторное подключение MyISAM adapter; в commit `3a9f0b50d694e1841de0a3b1a4eb28c6bc33d5e5` загрузка адаптера защищена проверкой `class_exists(..., false)`.

На финальном commit `3a9f0b50d694e1841de0a3b1a4eb28c6bc33d5e5` Static checks run `47484982826` и WordPress/WooCommerce runtime smoke test run `47484982782` завершились успешно. Подтверждён InnoDB reverse batch и отказ сохранения job option в MySQL 8.0 CI. Реальный MyISAM postmeta restore, конкурентные удаления/изменения цен, полный start_optimize → active → start_restore цикл и восстановление на пользовательском стенде остаются непроверенными. Текущий пункт закрывает только обнаруженную потерю точности moved после committed reverse batch.


### 17.122. Price Storage — сохранение обновлений WordPress во время restore

Дополнен runtime smoke сценарий восстановления. После перевода storage в `STATE_RESTORING`, но до обработки соответствующего optimized row, тест изменяет цену через `update_post_meta()`. Проверяется, что WordPress API сразу возвращает новое значение, reverse batch не перезаписывает его старым снимком из optimized table и после завершения batch optimized row удалён. Это проверяет приоритет уже существующей legacy meta и безопасное продолжение restore при штатном изменении цены через WordPress metadata API.

Изменение теста внесено в commit `1e784a92779e477aa1b85ea12e74a53b5f301885`. Результат CI для этого commit пока не получен. Тестовый optimized table создаётся как InnoDB; MyISAM путь выбирается по фактическому движку `wp_postmeta` в CI и на стенде. Проверка не покрывает прямые SQL writers и конкурентные interleavings.


### 17.123. Price Storage — полный runtime цикл optimize/restore

В commit `2175792a6ef036e510399745f213d4ea25f6c93a` runtime smoke дополнен сквозным сценарием на временном WooCommerce product: четыре legacy значения (regular, sale, tiers и отдельная customer identity) создаются через WordPress metadata API; `start_optimize()` запускает штатный preflight и migration job; `forward_batch()` обрабатывает batch до `STATE_ACTIVE`; optimized values сверяются с исходными; `start_restore()` запускает штатный reverse job; `reverse_batch()` выполняется до `STATE_STANDARD`; проверяются точные восстановленные значения и удаление optimized table. Это первый автоматизированный end-to-end тест штатного цикла, а не только искусственно подготовленного состояния. Тест использует фактический движок `wp_postmeta` окружения CI; если это InnoDB, он не доказывает MyISAM restore. CI для commit ожидается. Проверка конкурентных прямых SQL writers и длительной фоновой обработки остается отдельной.


## §17.124 — корректность fixture для tier prices

- CI runtime run `47485862374` на commit `2175792a6ef036e510399745f213d4ea25f6c93a` выявил FAIL только на проверке переноса tier prices; перенос regular/sale и второй customer identity до этой проверки прошёл.
- Причина находилась в тестовом fixture: `maybe_serialize()` передавался в `add_post_meta()`, который сериализует значение повторно. Тест сравнивал optimized raw metadata с однократно сериализованным ожиданием, поэтому проверял некорректно подготовленные данные.
- Исправлено в commit `42380a98e28238c2b9b6bd4e8fe135e598afb984`: fixture передаёт PHP-массив в `add_post_meta()`, а при сравнении raw optimized value применяется `maybe_serialize()` один раз. Код миграции не менялся.
- Ожидается повторный runtime CI. До его результата исправление теста не считается подтверждённым. MyISAM restore и пользовательский стенд остаются отдельными проверками.


## §17.125 — отдельный runtime-прогон MyISAM

- CI workflow расширен в commit `5c5e9ede935b746a30dbaa9e972a4d9f1ade70da`: после полного smoke-прогона на штатном InnoDB workflow переводит `wp_postmeta` одноразовой CI-базы в MyISAM и повторно запускает `tests/runtime/wp-smoke.php`.
- Повторный прогон проверяет определение движка, выбор `B2bking_Price_Storage_MyISAM`, fault-injection сценарии и полный optimize/restore cycle с MyISAM restore path.
- DDL выполняется только в изолированной одноразовой GitHub Actions MySQL базе; пользовательский стенд не затрагивается.
- Результат MyISAM CI ожидается. До завершения workflow MyISAM path не считается подтверждённым.


## §17.126 — изоляция MyISAM Price Storage runtime suite

- Первый MyISAM runtime-прогон (`47486531894`, job `145569379542`) подтвердил прохождение всех Price Storage проверок, включая определение MyISAM, fault-injection restore и полный optimize/restore cycle. После них общий smoke script упал на независимой проверке создания пользователя для Shopify REST (`insufficient-capability test account is created`); последующие Shopify transport/reactivation шаги были пропущены.
- Чтобы результат MyISAM не зависел от несвязанных Shopify REST сценариев, в `tests/runtime/wp-smoke.php` добавлен режим `B2BKING_PRICE_STORAGE_ONLY=1`, завершающий focused suite после Price Storage полного цикла. Workflow повторно запускает MyISAM сценарий в этом режиме.
- Изменения: `85a13169b4b047e32f7ee9bb4747bc79e57d7f12` (runtime suite), `1fb5f1e2b3f2e98901383847807da6088985e6db` (workflow). Ожидается повторный CI. MyISAM технически прошёл все Price Storage assertions в первом прогоне, но окончательное зелёное состояние отдельного focused job ещё ожидается.


## §17.127 — обновление цены через WordPress API во время оптимизации

- В `tests/runtime/wp-smoke.php` добавлен сценарий: создать legacy цену, запустить optimize, изменить цену через `update_post_meta()` до обработки forward batch, принудительно выполнить bridge queue, завершить миграцию, затем restore.
- Проверяются актуальное значение в optimized storage до и после forward batch, а также сохранение нового значения после полного restore. Этот сценарий проверяет штатный WordPress metadata API и bridge queue; он не моделирует произвольные прямые SQL-записи и многопоточные гонки.
- Изменение теста: `2e51eee4800b91c65dd3c321760dc2da4c0feabe`. Результат Static checks (run 496) и WordPress/WooCommerce runtime smoke test (run 142) завершились успешно.


## §17.128 — удаление цены через WordPress API во время оптимизации

- В `tests/runtime/wp-smoke.php` добавлен сценарий: создать legacy customer price, запустить optimize, удалить цену через `delete_post_meta()` до forward batch, завершить optimize и restore.
- Проверяются отсутствие значения в optimized storage сразу после удаления, отсутствие его повторного появления после forward batch и сохранение удаления после полного restore. Это штатный WordPress metadata API сценарий; прямые SQL writers и реальные параллельные процессы не моделируются.
- Изменение теста: `dd26a150f7d2ef47bab11d501f4a4f9e61a5edf6`. Результат CI ожидается.


## §17.129 — Price Storage: удаление цены во время оптимизации

Runtime smoke сценарий из commit `dd26a150f7d2ef47bab11d501f4a4f9e61a5edf6` успешно прошёл на WordPress/WooCommerce CI. Проверено удаление customer-specific price через `delete_post_meta()` после запуска `start_optimize()` и до обработки соответствующего forward batch: значение отсутствует в optimized storage сразу после удаления, не появляется повторно после завершения forward migration и остаётся удалённым после полного restore. Это подтверждает поведение штатного WordPress metadata API в данном сценарии; прямые SQL writers и реальные параллельные interleavings не моделируются.

Static checks run `47487834962` и WordPress/WooCommerce runtime smoke run `47487835011` завершились успешно. Runtime job `145573496649` выполнил все шаги, включая InnoDB Price Storage suite, отдельный MyISAM Price Storage прогон, MCP Adapter HTTP transport и deactivate/reactivate. Пользовательский стенд не проверен.


## §17.130 — Dynamic Rules: применение fixed price для B2B-группы

В `tests/runtime/wp-smoke.php` добавлен runtime-сценарий реального callback `B2bking_Dynamic_Rules::b2bking_dynamic_rule_fixed_price` на WooCommerce product. Тест создаёт B2B customer с назначенной группой и опубликованное правило `fixed_price`, ограниченное конкретным товаром и группой. Затем вызывает штатный `$product->get_price()` под контекстом каждого пользователя.

Проверено: eligible B2B customer получает фиксированную цену `42.50` вместо базовой `100.00`; B2C control customer вне выбранной группы сохраняет базовую цену `100.00`. Это проверяет фактическое применение fixed-price callback, а не только создание/сохранение metadata правила.

Изменение теста: commit `b1384140eab872d717b720658f78628b51a14575`. Static CI run `47489335045` и WordPress/WooCommerce runtime run `47489335056` (job `145578225496`) завершились успешно. В том же runtime job успешно прошли InnoDB Price Storage suite, отдельный MyISAM Price Storage suite, MCP Adapter HTTP transport и deactivate/reactivate. Проверка охватывает только fixed-price rule для конкретной группы и товара; остальные типы Dynamic Rules и пользовательский стенд остаются отдельными сценариями.


## §17.131 — Dynamic Rules: запрет покупки для выбранной B2B-группы

В `tests/runtime/wp-smoke.php` добавлен runtime-сценарий callback `B2bking_Dynamic_Rules::b2bking_dynamic_rule_unpurchasable_disable_purchasable`. Создаётся опубликованное правило `unpurchasable`, ограниченное конкретным товаром и B2B-группой. Проверка выполняется через штатный WooCommerce `WC_Product::is_purchasable()` под контекстом двух пользователей.

Подтверждено: B2B-покупатель из целевой группы получает `false` (товар нельзя купить); B2C-контрольный покупатель получает `true` (товар остаётся доступным). Тест также удаляет созданные rule/product/users и очищает options.

Тестовый commit: `c632080f489cf2819e0e9856582a251b498d658e`. Runtime CI run `47490009094`, job `145580350760` — success; Static CI run `47490009089` — success. В runtime job также успешно завершились Price Storage InnoDB/MyISAM, MCP Adapter HTTP transport и deactivate/reactivate. Покрытие пока относится только к правилу запрета покупки для конкретного товара и группы; другие типы Dynamic Rules и пользовательский стенд требуют отдельной проверки.


## §17.132 — Dynamic Rules: процентная скидка на корзину

В `tests/runtime/wp-smoke.php` добавлен runtime-сценарий реального callback `B2bking_Dynamic_Rules::b2bking_dynamic_rule_cart_discount`. Тест создаёт опубликованное правило `discount_percentage` для `cart_total`, ограниченное конкретной B2B-группой, формирует корзину из двух единиц товара с базовой ценой 100.00 и вызывает callback под контекстом B2B- и B2C-пользователей.

Подтверждено: для B2B-корзины callback добавляет fee `CI B2B cart discount` в размере `-20.00` (10% от subtotal 200.00); для B2C-контрольной корзины такая скидка не добавляется. Это подтверждает применение процентного cart-total правила и ограничение по группе на уровне WooCommerce cart fee. Тест вызывает callback напрямую и проверяет созданный fee; он не является полным браузерным checkout-тестом и не подтверждает совместимость со всеми сторонними fee/discount plugins.

Тестовый commit: `b1c5f00dd78a1464a32547c87bf44e8f7616c6da`. Static CI run `47490222332`, job `145581016353` — success; WordPress/WooCommerce runtime run `47490222380`, job `145581016505` — success. В runtime job также успешно завершились Price Storage InnoDB/MyISAM, MCP Adapter HTTP transport и deactivate/reactivate. Пользовательский стенд не проверен.


### 11.16.13. Customer Pricing — поиск товаров при включённом Price Storage (2026-12-05)

В CRM-прайсинге обнаружено расхождение между стандартным и оптимизированным хранением цен. При стандартном хранении поиск по названию/SKU/ID выполняет поиск по каталогу товаров и позволяет открыть товар без ранее заданной индивидуальной цены. При включённом Price Storage метод `query_customer_products()` всегда присоединял выборку уже оценённых товаров, поэтому поиск ограничивался товарами с существующей ценой и не позволял назначить новую индивидуальную цену через CRM.

Исправлено в `modules/price-storage/class-b2bking-price-storage.php`, commit `7b4a23f0697955d0abb1f5591da62c36339addb3`:
- при непустом поисковом запросе выполняется поиск по всему каталогу (название, SKU, точный числовой ID), без обязательного наличия прежней цены;
- при пустом запросе сохраняется прежнее поведение: список содержит только товары с индивидуальными ценами в legacy meta или Price Storage;
- фильтр по типу и статусу товара, сортировка и пагинация сохранены.

Изменение устраняет несовместимость CRM-поиска между стандартным и оптимизированным хранением. Данные стенда не менялись. Автоматические тесты для этого исправления не добавлялись в соответствии с решением пользователя приостановить расширение тестового покрытия; локальная проверка поиска на стенде остаётся частью целевой приёмки.


### 11.16.14. Customer Pricing — полное удаление индивидуальной цены (2026-12-05)

В обработчике кнопки `Remove prices` в `modules/customer-pricing/customer-pricing.js` очищались regular и sale, но сохранённые quantity tiers повторно отправлялись в AJAX через `getTiers()`. В результате tiers оставались активными, а строка клиента не удалялась. Это противоречило назначению кнопки полного удаления индивидуальных цен.

Исправлено, commit `04b67f5a44d37d0103d22a9839ebdc9309251bd0`:
- перед сохранением очищаются поля regular и sale;
- список quantity tiers очищается в соседней панели строки;
- обновляется подпись переключателя tiers;
- существующий AJAX save-процесс сохраняет пустые regular/sale и пустой набор tiers; после успешного ответа строка удаляется.

Изменение применяется и в CRM карточке клиента, и в модальном окне индивидуальных цен товара, поскольку используется общий обработчик. Стендовые данные не затрагивались. Автоматические тесты не добавлялись согласно решению пользователя приостановить расширение тестового покрытия; ручная проверка кнопки удаления остаётся в целевой приёмке.


### 11.16.15. Customer Pricing — неоднозначные числовые логины в выборке (2026-12-05)

В двух реализациях списка товаров с индивидуальными ценами логин пользователя добавлялся как legacy suffix без проверки коллизии с canonical user ID:
- стандартный путь: `modules/customer-pricing/class-customer-pricing.php`;
- Price Storage: `modules/price-storage/class-b2bking-price-storage.php`.

Если у пользователя числовой `user_login`, отличный от его ID, такой suffix может совпасть с canonical ID другого пользователя. Из-за этого выборка могла включить товары, относящиеся к другому ключу. Это нарушало ранее установленное правило §17.83: неоднозначный числовой legacy login не использовать как ключ пользователя.

Исправлено:
- canonical suffix из `user_id` сохраняется всегда;
- legacy login добавляется только если он не числовой либо совпадает с собственным ID пользователя;
- одинаковое правило применяется в стандартном режиме и при Price Storage.

Коммиты: `009bc862a35d30cfc8cb486904773e4215de2273` и `fbf645c2ea2714e925d918b20d33ffa48f838875`. Стендовые данные не менялись. Автоматические тесты не добавлялись по решению пользователя; ручная проверка legacy-коллизии остаётся частью приёмки.


### 11.16.16. Customer Pricing — параметр перехода в WooCommerce CSV importer (2026-12-05)

Ссылка импорта в CRM передавала query-параметр `b2bking_update_existing=1`. Контроллер стандартного WooCommerce Product CSV Importer читает `$_REQUEST['update_existing']` и передаёт это значение в форму/следующие шаги импорта. Пользовательский параметр B2BKing игнорировался WooCommerce, поэтому опция «Update existing products» не предвыбиралась при переходе из CRM.

Исправлено в `modules/customer-pricing/class-customer-pricing.php`, commit `13e9abd8bc6868b1a142ef171446c620608bf518`: ссылка теперь передаёт `update_existing=1`, который понимает штатный WooCommerce importer.

Источник контракта WooCommerce: https://woocommerce.github.io/code-reference/files/woocommerce-includes-admin-importers-class-wc-product-csv-importer-controller.html (конструктор контроллера читает `update_existing` из request; метод `get_next_step_link()` сохраняет этот же параметр между шагами).

Это исправляет предвыбор режима обновления, но не заменяет ручную проверку полного CSV round-trip на стенде. Импорт не запускался, товары и цены не менялись; автоматические тесты не добавлялись по решению пользователя.


### 11.16.17. Customer Pricing — CSV-формат ступенчатых цен и пустые значения (2026-12-05)

Проверен source-level путь экспорта и штатного WooCommerce CSV import для трёх индивидуальных полей: regular price, sale price и quantity tiers.

Экспорт использует get_user_product_prices() и get_user_product_tiers(). Ступенчатые цены в B2BKing хранятся не PHP-сериализованным массивом, а plain-text строкой вида 10:95;20:85;, поэтому соответствуют ограничению штатного WooCommerce CSV importer на текстовые custom meta.

При разборе CSV WooCommerce формирует meta_data entry и для пустого значения. При сохранении товара WooCommerce удаляет custom meta, если новое значение — пустая строка. Для Price Storage предусмотрен woocommerce_product_import_pre_insert_product_object hook: он удаляет из объекта только no-op значения, уже совпадающие с оптимизированным хранилищем; изменённые и пустые значения остаются для штатного сохранения/удаления, а мост Price Storage обрабатывает изменения meta.

По результатам чтения исходного кода отдельный дефект сериализации tiers или обработки пустой ячейки не подтверждён; дополнительное изменение кода не вносилось. Это source-level вывод, не подтверждение полного runtime round-trip. На стенде остаётся проверить три случая: обновление regular/sale, обновление tiers и очистку всех трёх полей пустыми ячейками при включённом Price Storage. Импорт не запускался, данные товаров не менялись, новые тесты не добавлялись.


### 11.16.18. Customer Pricing — источник базовой цены для процентных tiers (2026-12-05)

При процентном режиме ступенчатых цен, если у покупателя заданы индивидуальные tiers, код определял базовую цену для пересчёта процентов отдельными прямыми чтениями индивидуальных regular/sale meta. Этот участок повторял legacy fallback по user_login самостоятельно и не применял защиту от неоднозначного числового логина, уже реализованную в общем методе чтения индивидуальных цен.

Исправлено в includes/class-b2bking-global-helper.php: пересчёт tiers теперь получает regular/sale через b2bking()->get_user_product_prices(). Используется единый путь чтения canonical user ID, безопасного legacy fallback и Price Storage compatibility; приоритет sale над regular сохранён.

Статическая проверка: в этом участке больше нет прямого чтения индивидуальных price meta и самостоятельного legacy fallback. Приоритет sale → regular не изменён. Runtime-проверка процентных tiers с индивидуальной ценой и активным Price Storage остаётся обязательной на стенде; цены и правила магазина не меняли. Автоматические тесты не добавлялись по решению пользователя.


### 11.16.19. Customer Pricing — единый lookup в storefront и cart pricing (2026-12-05)

Продолжение проверки выявило повторяющиеся прямые чтения individual regular/sale price в public/class-b2bking-public.php. Они использовались в нескольких связанных сценариях: решение о применении group tiers на странице товара, вывод таблицы tiers для simple product и variation, fixed-price bundle, regular/sale price filters, price HTML, а также применение индивидуальной цены и проверка regular price при пересчёте cart items.

Во всех найденных местах код самостоятельно собирал meta keys с canonical user ID и затем без проверки переходил к user_login. Это дублировало legacy fallback, обходило защиту от неоднозначного числового логина и создавало риск, что разные части storefront будут по-разному определять индивидуальную цену одного покупателя.

Исправлено в public/class-b2bking-public.php: все найденные чтения индивидуальных regular/sale prices переведены на общий b2bking()->get_user_product_prices(). Сохранены исходные правила выбора sale/regular в каждом сценарии, валютные преобразования, tax display, проверки наличия individual tiers и приоритет индивидуальной цены над групповой. Совместный участок percentage-tier conversion в includes/class-b2bking-global-helper.php исправлен отдельно в §11.16.18.

Статическая повторная проверка файла public/class-b2bking-public.php не обнаруживает прямых ссылок на b2bking_regular_price_user_* или b2bking_sale_price_user_* вне общего lookup; изменения охватили 3 парных блока, 1 bundle block, 1 regular-only block и 4 sale-only блока, а затем ещё 3 парных и 4 regular-only блока. Это изменение теперь покрыто отдельными runtime-сценариями, но не полным storefront acceptance. Runtime CI #307/#315/#316/#318/#319/#320/#321/#323 подтвердили cart-tier и active-price-under-range callbacks, regular-only/sale-only/regular+sale price modes, Dynamic Rules override/Discount Everywhere conditions и Customer Pricing read/cart-tier/restore в Price Storage optimized state. Последний полный прогон: Static #908 (47620005766) — SUCCESS; Runtime #323 (47620005786) — SUCCESS, 436 PASS / 0 FAIL. Browser product page, реальный variation selection, hover/table interaction, Customer Pricing save/delete/import/export и Price Storage writes while already optimized остаются NOT TESTED. Данные реального магазина не менялись.


### 11.16.20. Customer Pricing — применение индивидуальных ступенчатых цен (2026-12-05)

В основном WooCommerce price filter `b2bking_tiered_pricing_fixed_price()` код уже загружал индивидуальные tiers через `get_user_product_tiers()` и учитывал их наличие при выборе ветки расчёта, но фактический источник `$price_tiers` оставался групповым `b2bking_product_pricetiers_group_*`; при отсутствии групповых ступеней подставлялась B2C-таблица. В результате наличие индивидуальных tiers не означало, что именно они применяются. Аналогичная ошибка была в таблицах ступенчатых цен на странице simple product и variation: проверялось наличие индивидуальных tiers, но отображалась групповая/B2C таблица.

Исправлено в `public/class-b2bking-public.php`:

- в расчёте цены корзины/товара индивидуальная таблица tiers теперь подставляется после группового/B2C fallback и до `convert_price_tiers()`, то есть имеет приоритет как источник ступенчатых условий;
- таблица tiers для simple product и variation также использует индивидуальную таблицу, если она задана;
- при индивидуальных tiers базовая цена для отображения процентной скидки берётся из индивидуальной sale price, когда это соответствует настройке sale-reference, иначе из индивидуальной regular price; при отсутствии выбранной базы используется доступная индивидуальная цена.

Сохранена существующая проверка, которая не ухудшает уже более низкую цену: tier price применяется по прежнему сравнению с текущей ценой. Групповые и B2C tiers продолжают использоваться как fallback при отсутствии индивидуальной таблицы. Статический анализ подтвердил три обновлённых участка: основной price filter, таблица simple product и таблица variation.

Отдельно зафиксировано поведение Dynamic Rules: fixed-price rule регистрируется позднее обычной individual/group tier pricing (priority 9999 против 999/1001) и может заменить рассчитанную цену, если правило применимо. Это отдельный явный механизм Dynamic Rules, а не групповая таблица tiers; его приоритет не менялся, поскольку продуктовая семантика намеренного fixed-price override требует отдельного решения. Runtime-проверка сочетания individual tiers, group tiers и Dynamic Rules остаётся на стенде.

Никакие цены, правила или товары магазина не менялись. Автоматические тесты не добавлялись. Код: commit `bb1d1729fedb0962d2bed67b393f606c86b2b056`.


### 11.16.21. Customer Pricing и Dynamic Rules — подтверждение приоритета fixed price (2026-12-05)

Повторно проверена цепочка WooCommerce price filters в includes/class-b2bking.php, public/class-b2bking-public.php и public/class-b2bking-dynamic-rules.php.

Порядок для основных price/regular-price filters:
1. Индивидуальная fixed price — priority 999.
2. Групповая/индивидуальная tier pricing — priority 1001.
3. Dynamic Rules fixed price — priority 9999.

Dynamic Rules fixed-price callback не выбирает минимум между полученной ценой и ценой индивидуального прайс-листа. Если найдено применимое правило, он выбирает наименьшую цену среди самих применимых fixed-price rules и присваивает её итоговому price. Следовательно, правило является явным override и может заменить individual fixed price или tier price. Это соответствует отдельному смыслу правила Fixed Price и существующему порядку регистрации; дефект приоритета не подтверждён, порядок фильтров не менялся.

Отдельно обнаружено, что discount_everywhere — другой тип правила: он формирует динамическую sale price на основе regular price. Его callback зарегистрирован позднее fixed-price callback (priority 9999/99999 в зависимости от hook path), поэтому скидка этого типа может рассчитываться поверх цены, уже изменённой fixed-price rule. Cart-level percentage discount, ранее проверенный в §17.132, применяется отдельным fee-механизмом и не является тем же самым, что скидка на карточке товара.

Вывод: подтверждённая семантика fixed-price rule — override; автоматическое изменение приоритета было бы рискованным и могло бы сломать явно заданные правила. Совместное применение individual tiers + Dynamic Rules Fixed Price теперь проверено runtime CI #319 (47618955706): индивидуальная tier price 42.50 рассчитана первой, затем fixed-price rule заменяет её на 30.00. Static CI #895 (47618955671) и Runtime CI #319 прошли; 424 PASS / 0 FAIL. Сочетание Fixed Price + Discount Everywhere проверено в Runtime CI #320 (47619348514): regular-price chain 30.00, скидка 20% даёт 24.00. Условия product_value/cart_total_value и browser storefront display остаются NOT TESTED. Данные реального магазина не менялись; тесты используют изолированную CI fixture.


### 11.16.22. Customer Pricing и Dynamic Rules — база расчёта Discount Everywhere (2026-12-05)

Дополнительно прослежен полный storefront/cart путь `discount_everywhere` после Customer Pricing:

- Storefront callback `b2bking_dynamic_rule_discount_sale_price()` получает базу через `$product->get_regular_price()`. Это значение проходит WooCommerce regular-price filters, включая individual fixed price, tier pricing и Dynamic Rules Fixed Price, с их текущими приоритетами. Индивидуальный Sale Price не используется как база для процентной/фиксированной скидки.
- Для нескольких подходящих Discount Everywhere rules рассчитываются кандидатные цены от текущей regular-price базы и выбирается наименьшая. Код не применяет процентные скидки последовательно одна поверх другой.
- В корзине Customer Pricing сначала устанавливает индивидуальную/ступенчатую цену (priority 999). Dynamic Rules выполняется позже (priority 99999), проверяет условия, получает `$cart_item['data']->get_sale_price()` и устанавливает эту сумму через `set_price()`. Поэтому при применимом правиле Dynamic Rules итоговая цена корзины может заменить individual sale price или individual tier price результатом скидки, рассчитанной от regular-price цепочки. Это override, а не арифметическое двойное применение двух скидок.
- Условие `product_value` в cart callback проверяется по текущей цене cart item до применения Discount Everywhere; cart-total value для этого callback предварительно пересчитывается после Customer Pricing. Значит, условия оценивают цену/сумму после базового customer pricing, а итоговая скидка может быть рассчитана от regular price filter chain. Эти две базы различаются намеренно по текущей реализации.

Source audit не подтвердил последовательного double-discount между несколькими Discount Everywhere rules. Runtime CI #320 подтвердил комбинацию Fixed Price + Discount Everywhere: regular-price chain 30.00, скидка 20% возвращает 24.00. Runtime CI #321 (47619624571) дополнительно подтвердил post-Customer-Pricing evaluation: product_value видит 50.00 вместо исходных 100.00 и проходит <60; cart_total_value видит 100.00 для двух единиц по 50.00 и проходит <150; обе скидки 20% возвращают 40.00. Static CI #905 (47619624504) и Runtime CI #321 прошли; 429 PASS / 0 FAIL. Customer Pricing + Price Storage optimized-mode read/cart-tier/restore integration теперь покрыта Runtime CI #323; Price Storage writes while already optimized и дополнительные condition operators остаются NOT TESTED. Никакие данные реального магазина не менялись.


### 11.16.23. Dynamic Rules — сравнение Discount Everywhere с существующей Sale Price (2026-12-05)

Включаемый фильтром `b2bking_discount_rules_only_larger_than_sale_price` modifier отбрасывает Discount Everywhere rules, если скидка правила меньше уже заданной стандартной WooCommerce Sale Price. До исправления код сравнивал `b2bking_rule_howmuch` напрямую с процентом существующей скидки независимо от типа правила. Для `discount_amount` это сравнивало денежную сумму с процентом и давало неверный результат, зависящий от номинала товара.

Исправлено в `includes/class-b2bking.php`, commit `2f69564c8cea06ff110f0b703cd765787e452691`:

- сравнение переведено в денежные величины: существующая скидка = regular price − sale price; процентное правило переводится в сумму от regular price; правило фиксированной суммы остаётся денежной суммой;
- для `discount_percentage` учтён режим `b2bking_rule_raise_price`: повышение цены не считается скидкой и не проходит фильтр «скидка больше существующей»;
- сохраняется `b2bking_discount_everywhere_howmuch` filter, чтобы сравнение использовало то же итоговое значение правила, что и расчёт динамической цены;
- валютное преобразование WCCS применяется к сопоставляемым значениям в той же ветке, где оно используется расчётом Discount Everywhere;
- пустая Sale Price по-прежнему означает отсутствие существующей скидки; нулевая Sale Price распознаётся как заданная. Деление на ноль исключено: сравнение выполняется только при положительной Regular Price.

Примеры статической логики: при regular 100 и sale 80 существующая скидка равна 20; правило fixed amount 15 и percentage 15% отбрасываются, amount 25 и percentage 25% остаются. При regular 1000 и sale 800 amount 150 отбрасывается, amount 250 остаётся. Это исправляет сравнение типов, не меняя базовую политику приоритета individual Sale Price относительно Discount Everywhere. Новые автотесты не добавлялись по решению пользователя; runtime-проверка с включённым фильтром остаётся NOT TESTED. Данные магазина не менялись.

### 11.16.24. Индивидуальные tiers в active price under range (2026-12-05)

Обнаружено расхождение в двух дополнительных storefront callbacks: `b2bking_active_price_under_range()` для simple product и `b2bking_active_price_under_range_variation()` для variation. Они формировали активную цену под диапазоном, проверяя только group/B2C tiers, и не учитывали индивидуальные цены/таблицу ступеней покупателя. В результате при индивидуальных tiers на странице могла отображаться активная цена, рассчитанная по другой таблице; при индивидуальной фиксированной цене без индивидуальных tiers мог показываться групповой/B2C tier context.

Исправлено в `public/class-b2bking-public.php`, commit `5f406427e661f7ad0c7ac4ff2276474e314e6dd7`: оба callbacks читают индивидуальные regular/sale prices и tiers через `get_user_product_prices()` / `get_user_product_tiers()`. При наличии индивидуальных tiers используется таблица покупателя и соответствующая индивидуальная базовая цена согласно `b2bking_tiered_table_discount_uses_sale_price`; если индивидуальная фиксированная цена есть, но индивидуальных tiers нет, group/B2C tiers для этого вывода не используются. При отсутствии индивидуальных данных сохраняется прежний group/B2C fallback.

Изменение ограничено выводом active price under range; основной расчёт цены и другие таблицы не менялись. Исходный commit 5f406427 прошёл Static CI #331 (47493102987) и общий Runtime CI #91 (47493102991), но тогда dedicated assertions ещё отсутствовали. Они добавлены в tests/runtime/wp-smoke.php и прошли Static CI #889 (47617906288) и Runtime CI #315 (47617906329): 417 PASS / 0 FAIL во всём runtime workflow. Повторный Runtime CI #315 выполнен после удаления диагностических массивов из успешных assertions. Проверены simple product и variation: individual tier price, suppression group tiers при individual fixed price без tiers, group-tier fallback, сохранение availability_html. Дополнительные sale-only/regular+sale, percentage-tier и sale-reference filter сочетания, browser product-page rendering, реальный variation selection и hover/table interaction остаются NOT TESTED.

### 11.16.25. Customer Pricing — cart quantity tiers при individual regular-only (2026-12-05)

В `b2bking_individual_pricing_discount_display_dynamic_price_in_cart()` проверка индивидуальных quantity tiers находилась внутри ветки `if ($individual_meta_price !== '')`, где `$individual_meta_price` — только индивидуальная Sale Price. Поэтому если покупателю задана индивидуальная Regular Price и tiers, но Sale Price отсутствует, обработчик пропускал проверку индивидуальных порогов; затем ветка regular-only просто прекращала применение group/tier pricing, не обрабатывая individual tiers в этом cart recalculation path.

Исправлено в `public/class-b2bking-public.php`, commit `4041904759db1ad1d5ec0dd2b046b932430c7d43`: чтение и проверка индивидуальных tiers вынесены перед веткой наличия индивидуальной Sale Price. Порог количества теперь оценивается для regular-only и sale-based индивидуальных прайс-листов. Если индивидуальный tier применим, обработчик сохраняет существующий путь `custom_set_price = false` и не перезаписывает цену фиксированной Sale Price; если tier не применим, прежняя обработка individual Sale Price / regular-only сохраняется.

Исправление ограничено cart quantity-tier branch. Dedicated runtime tests добавлены в tests/runtime/wp-smoke.php: simple product при quantity 5 применяет individual tier 42.50; при quantity 4 сохраняет individual regular 50.00 без group-sale fallback и сохраняет прежний custom-price marker; variation при quantity 5 применяет individual tier 42.50. Static CI #891 (47618210835) и Runtime CI #316 (47618210861) — SUCCESS, 420 PASS / 0 FAIL. Individual sale-only и regular+sale tier combinations, variation ниже порога и Price Storage integration остаются NOT TESTED.



Follow-up runtime coverage (2026-12-06): Runtime CI #316 (47618210861) additionally verified regular-only individual tiers on simple product and variation, including the below-threshold regular-price fallback. Runtime CI #318 (47618546780) verified sale-only simple product tiers at and below threshold, plus regular+sale tiers on a variation. Static CI #893 (47618546763) and Runtime CI #318 passed; 423 PASS / 0 FAIL. Sale-only variation and regular+sale simple product remain NOT TESTED; Customer Pricing + Price Storage optimized-mode read/cart-tier/restore integration passed in Runtime CI #323. Price Storage writes while already optimized remain NOT TESTED.
### 11.16.26. Customer Pricing — суммирование индивидуальных tiers по всем вариациям (2026-12-05)

Проверка настройки товара `Sum Up Variations` подтвердила её точную семантику в описании админки: ступенчатая цена применяется к variable product целиком, а количество должно быть суммой всех вариаций в корзине. В новом individual cart tiers path обнаружено несоответствие: при включённой настройке цикл суммировал только строки с тем же `variation_id` (плюс родительский товар), то есть соседние вариации не попадали в общий порог. Кроме того, сравнение ID выполнялось строго, без нормализации типов.

Исправлено в `public/class-b2bking-public.php`, commit `c78d0f4bb2ace42467ba5be9d7cef3624757b447`: при включённом `b2bking_tiered_sum_up_variations` количество индивидуальных tiers теперь суммируется по всем cart items, чьи variation parent совпадает с текущим variable product; также учитывается строка самого родительского товара. При выключенной настройке количество суммируется только для соответствующего product/variation. ID приводятся к целым числам до сравнения. Фильтр `b2bking_cart_item_quantity_tiers` сохранён.

Изменён только индивидуальный cart tiers path; существующий group-tier path не менялся. Static/runtime CI и ручная проверка стенда для этого коммита ожидаются. Новые тесты не добавлялись, данные магазина не менялись.

### 11.16.27. Customer Pricing — повторный пересчёт при изменении состава корзины (2026-12-05)

В начале `b2bking_individual_pricing_discount_display_dynamic_price_in_cart()` есть защита от повторного расчёта в одном PHP request. Она сравнивала только массив количеств cart items. Поэтому замена товара/вариации или изменение состава корзины при сохранении тех же количеств могла ошибочно считаться отсутствием изменений, и новый набор cart lines не проходил повторный pricing calculation.

Исправлено в `public/class-b2bking-public.php`, commit `49fb8abdbfa0ea207a8093997428f461c746eb5c`: fingerprint состояния корзины теперь включает cart item key, product ID, variation ID и quantity. Повторный вызов пропускается только при полном совпадении состава строк и количеств. Никакие правила ценообразования и приоритеты не менялись.

Static/runtime CI ожидаются; ручная проверка на стенде не проводилась. Новые тесты не добавлялись, данные магазина не менялись.

### 11.16.28. Customer Pricing — group cart tiers и переменная текущей строки (2026-12-05)

В group/B2C cart tier path внутренний поиск количества повторно использовал имя $cart_item, занятое внешним циклом по текущей строке корзины. Это могло заменить ссылку на текущую строку найденной строкой того же товара; при нескольких cart lines одной вариации дальнейший set_price() мог примениться не к той строке. Дополнительно group path при Sum Up Variations суммировал только ту же вариацию и строки родительского товара, не включая соседние вариации, хотя настройка описана как общий объём variable product.

Исправлено в public/class-b2bking-public.php, commit 9b9556c2018f5a5554bb2541cb146fce41ad322e: внутренний поиск использует отдельную переменную $cart_item_for_quantity, поэтому внешняя текущая строка остаётся неизменной для subscription compatibility и set_price(). При включённом Sum Up Variations количество теперь суммируется по всем вариациям одного родительского товара и строкам самого родителя; ID нормализуются. При выключенной настройке сохраняется поиск конкретного товара/вариации.

Изменение ограничено group/B2C cart tier calculation. Static/runtime CI ожидаются; ручная проверка на стенде не проводилась. Новые тесты не добавлялись, данные магазина не менялись.

### 11.16.29. Cart tier quantity display — Sum Up Variations (2026-12-05)

Проверены два вспомогательных пути, которые не меняют цену напрямую, но показывают цену/количество tiers в корзине и передают cart quantities в frontend hover script. В обоих местах обнаружено старое суммирование только той же variation и строк родительского товара; соседние variations не учитывались, а ID сравнивались со строгим совпадением типов. В cart-item price display поиск также повторно использовал `$cart_item` и без найденной variation обращался к `$cart_item['variation_id']`.

Исправлено в `public/class-b2bking-public.php`, commit `058a54ccf74c4cda603e443438ba54ee5c3c3924`: display path сохраняет найденный variation ID в отдельной переменной, нормализует ID и при включённом `Sum Up Variations` суммирует все variations общего parent плюс строку самого parent. Frontend hover data использует ту же семантику и выставляет общий объём для каждой дочерней variation. Фильтр `b2bking_cart_item_quantity_tiers` сохранён. Алгоритм расчёта итоговой цены не менялся; исправлено отображение и передача количества для интерфейса.

Static/runtime CI запущены для code commit; ручная проверка на стенде не проводилась. Новые тесты не добавлялись, товары и цены магазина не менялись.

### 11.16.30. Cart quantity tiers — duplicate cart lines (2026-12-05)

Проверены обычные (без `Sum Up Variations`) quantity paths. В group/B2C cart recalculation и cart-item price display поиск останавливался на первой совпавшей строке корзины (`break`), поэтому несколько cart lines одного товара/вариации не складывались и могли не достигать quantity tier threshold. Frontend hover data также перезаписывал quantity предыдущей строки тем, что пришло из следующей.

Исправлено в `public/class-b2bking-public.php`, commit `2afe03de4f9c25b0a23cbf508cb8a7b5b3391d74`: обычный group/B2C cart path и cart-item display суммируют все совпадающие строки; к количеству применяется сохранённый фильтр `b2bking_cart_item_quantity_tiers`. Hover data накапливает количества duplicate lines как для variations, так и для simple products. Для `Sum Up Variations` остаётся отдельное суммирование по всем sibling variations, исправленное в §11.16.29. Приоритеты цен и сами tier thresholds не менялись.

Static/runtime CI запущены; ручная проверка на стенде не проводилась. Новые тесты не добавлялись, данные магазина не менялись.

### 11.16.31. Dynamic Rules — cart discount nested item collision and duplicate quantities (2026-12-05)

В `public/class-b2bking-dynamic-rules.php`, в обработчике `b2bking_dynamic_rule_discount_display_dynamic_price_in_cart()`, найден дефект во вложенном обходе корзины: внутренний цикл повторно использовал `$cart_item`, переменную внешнего цикла. После внутреннего обхода внешний обработчик мог работать уже с другой строкой корзины и применить dynamic-rule sale price не к той позиции. В этом же поиске `product_quantity` учитывалась только первая совпавшая cart line. Аналогичный first-match дефект был в проверке `product_quantity` для product entries внутри multiple rule.

Исправлено commit `7a03e9bc0660e9e9abccc721cbeb288df8548fbd`: внутренний цикл использует `$matching_cart_item`, не затрагивая внешнюю `$cart_item`; количество суммируется по всем совпавшим строкам. В multiple rule product quantity также накапливается по всем совпадениям. Unit price для product-value условия сохраняется с первой найденной строки, так как проверка сравнивает цену товара, а не сумму цен строк. Типы правил, приоритеты и алгоритм выбора скидки не менялись.

Static/runtime CI запущены; runtime smoke pending. Ручная проверка стенда не проводилась. Новые тесты не добавлялись, реальные правила и цены не менялись.

### 11.16.32. Dynamic Rules — fixed price multiple-product quantity (2026-12-05)

В `b2bking_dynamic_rule_fixed_price()` в ветке multiple rule для product element количество в корзине определялось по первой совпавшей строке (`break`), в отличие от category и обычной product ветки, которые суммируют все строки. При нескольких cart lines одного товара условие `product_quantity` могло оцениваться по неполному количеству.

Исправлено commit `4bde1170f944556bf77f64d2423346b9cb028d5b`: внутренний цикл использует отдельную переменную `$fixed_price_cart_item`, суммирует количество всех строк с тем же `product_id`; существующий критерий сопоставления product ID сохранён. Пороговые условия и приоритет fixed-price rules не менялись.

CI запущен; ручная проверка стенда не проводилась. Новые тесты не добавлялись.


### Dynamic Rules — multiple Fixed Price: variation cart matching

Source audit обнаружил дополнительный дефект в multiple Fixed Price rule. Количество для элемента `product_ID` суммировалось по `cart_item['product_id']`, но не учитывало `cart_item['variation_id']`. Поэтому правило, нацеленное на конкретную вариацию, могло видеть нулевое количество, хотя вариация находилась в корзине. Исправлено в `public/class-b2bking-dynamic-rules.php`, commit `cf68b13cd9ca55b8993ac93b0ba5df5dbf188e21`: quantity aggregation сопоставляет ID элемента правила как с ID родительского товара, так и с ID вариации. Для обычного товара поведение не меняется.

Runtime — NOT TESTED: проверить multiple Fixed Price rule для конкретной variation: количество ниже/равно/выше порога, две cart lines одной variation и соседняя variation того же variable product, которая не должна ошибочно увеличивать quantity вариации-цели. Также повторить для правила, нацеленного на родительский variable product.


### 11.16.33. Dynamic Rules — multiple product conditions and duplicate cart lines (2026-12-05)

В пяти обработчиках multiple Dynamic Rules для BOGO, Discount Sale Price, отображения dynamic price на странице товара, отображения цены строки корзины и sale badge условие `product_quantity` брало количество только из первой совпавшей cart line. При нескольких строках одного товара/вариации условие могло оцениваться по неполному количеству.

Исправлено в `public/class-b2bking-dynamic-rules.php`, commit `7d400e1d8b89f5edf4c0b4da340f625429acae0f`: во всех пяти путях количество суммируется по всем совпавшим строкам корзины. Сопоставление product ID и variation ID сохранено. Cart recalculation path, который уже суммировал совпадения, не менялся. Другие типы условий, правила приоритета и алгоритмы расчёта скидок не затрагивались.

Static/runtime CI и ручная проверка стенда ожидаются. Новые тесты не добавлялись; реальные правила и цены магазина не менялись.


### 11.16.34. Dynamic Rules — Required Multiple и Minimum Order: duplicate cart lines (2026-12-05)

В шести ветках проверки условий `product_quantity` для Required Multiple и Minimum Order количество определялось по первой совпавшей cart line: три обработчика `required_multiple_quantity`, два обработчика `required_multiple_quantity_variation` и обработчик `required_multiple_quantity_number`, который обрабатывает в том числе `minimum_order`. При разбиении одного товара на несколько строк корзины условие могло видеть только часть количества.

Исправлено в `public/class-b2bking-dynamic-rules.php`, commit `f35a69aab4b24a68d1648efa7d0d88ed8e706f24`: во всех шести ветках количество суммируется по всем cart lines с совпадающим `product_id`; ранний выход из цикла удалён. Существующая модель сопоставления product ID, фильтрация правил, приоритеты и пороговые сравнения не менялись. Ветка quantity-number охватывает Required Multiple и Minimum Order.

Static checks и WordPress/WooCommerce runtime smoke test запущены; результат ожидается. Ручная проверка стенда не проводилась. Новые тесты не добавлялись, реальные настройки правил и корзины магазина не менялись.


### 11.16.35. Dynamic Rules — min/max quantity field and duplicate cart lines (2026-12-05)

В `b2bking_dynamic_minmax_order_amount_quantity()` и `b2bking_dynamic_minmax_order_amount_quantity_variation()` уже добавлен учёт количества товара, находящегося в корзине, при расчёте остатка `min_value/min_qty` и `max_value/max_qty` на странице товара. Однако при нескольких совпадающих cart lines переменная `$itemqty` перезаписывалась количеством очередной строки. В результате оставшийся минимум/максимум зависел от одной строки, а не от фактического количества в корзине.

Исправлено в `public/class-b2king-dynamic-rules.php`, commit `91fda51264e46eb471afcae26dd8ca93a8f6d828`: четыре присваивания заменены на суммирование. Для обычного товара сохранено сопоставление по `product_id`; для вариаций сохранено сопоставление по `product_id` или `variation_id`. Фильтр `b2bking_adjust_minmaxstep_qty_already_in_cart`, min/max расчёты и step-округление не менялись.

Static checks и WordPress/WooCommerce runtime smoke test запущены; результат ожидается. Ручная проверка стенда не проводилась. Новые тесты не добавлялись.


### 11.16.36. Dynamic Rules — single-product quantity conditions and duplicate cart lines (2026-12-05)

В четырёх одиночных product-rule путях — Discount Sale Price, dynamic price display, cart-item dynamic price display и sale badge — условие `product_quantity` использовало количество только первой совпавшей cart line. Это отличалось от уже исправленных multiple-rule веток и приводило к неполному quantity при нескольких строках одного товара/вариации.

Исправлено в `public/class-b2king-dynamic-rules.php`, commit `5596d9bafa0ad7cf212576e1a0959abbe777768b`: `$item_quantity` суммирует все совпадающие строки. `$item_price` по-прежнему берётся из первой совпавшей строки, чтобы не менять существующую семантику условий `product_value`; сопоставление по `product_id`/ `variation_id` сохранено.

Static checks и WordPress/WooCommerce runtime smoke test запущены; результат ожидается. Ручная проверка стенда не проводилась. Новые тесты не добавлялись.


### 11.16.37. Dynamic Rules — Required Multiple: variation-specific cart matching (2026-12-05)

В variation-specific обработчике Required Multiple условия для отдельного товара сравнивали ID правила только с `cart_item['product_id']`. Для правила, назначенного конкретной вариации, этот ID не совпадает: WooCommerce хранит родительский товар в `product_id`, а ID выбранной вариации — в `variation_id`. Поэтому количество вариации могло не попадать в `product_quantity` и в расчёт применимости product rule. Исправлено в трёх сравнениях внутри `b2bking_dynamic_rule_required_multiple_quantity_variation()`: учитываются и родительский `product_id`, и заданный `variation_id`. Parent-product path оставлен без изменений, чтобы правило на родительский товар продолжало учитывать его вариации как прежде. Code commit: `eb8084e6e44ae32eaedf63585db63fba5e7badbb`. Runtime-проверка конкретной вариации и parent-product режима на стенде не проводилась.


### 11.16.38. Dynamic Rules — AJAX Required Multiple quantity: variation cart matching (2026-12-05)

В `b2bking_dynamic_rule_required_multiple_quantity_number()` ID товара, переданный в `woocommerce_add_to_cart_quantity`, может быть ID конкретной вариации (`WC_Product_Variation`). Два product-specific прохода по корзине сравнивали его только с `cart_item['product_id']`, то есть с ID родителя вариативного товара. Из-за этого AJAX quantity/minimum-order rule, назначенное конкретной вариации, могло не учитывать уже находящиеся в корзине единицы этой вариации. Оба сравнения теперь учитывают также `cart_item['variation_id']`; parent product matching сохранён. Ограничение исходного кода для variable parent product и фильтр `b2bking_ajax_qty_variable_variation_separately` не менялись. Code commit: `e618731acd4651e06a964ddcc8539baa41bb7f6c`. Runtime-проверка AJAX add-to-cart на стенде не проводилась.


### 11.16.39. Dynamic Rules — контроль оставшихся variation matching путей (2026-12-05)

После исправлений Required Multiple и AJAX quantity проверены оставшиеся связанные обработчики в `public/class-b2king-dynamic-rules.php`:

- Обычный `b2bking_dynamic_rule_required_multiple_quantity()` и его parent-product fallback используют `$current_parentproduct_id` и сопоставляют его с `cart_item['product_id']`. Это намеренная проверка правила для родительского товара; автоматически добавлять туда `variation_id` нельзя, иначе можно изменить область действия parent-product rules.
- Variation-specific `b2bking_dynamic_rule_required_multiple_quantity_variation()` проверяет как `product_id`, так и `variation_id` в product-specific условиях и в расчёте количества для конкретного товара. Parent fallback остаётся отдельным режимом.
- `b2bking_dynamic_rule_required_multiple_quantity_number()` получает ID объекта WooCommerce; при передаче variation ID учитывает и parent `product_id`, и конкретный `variation_id`. Суммирование уже добавленного количества сохранено.
- Min/max quantity разделены на обычный обработчик и variation-specific обработчик. В variation-specific cart matching учитываются оба ID; обычный обработчик оставляет parent/product matching. Четыре quantity accumulation участка из §11.16.35 уже суммируют cart lines.

В рамках этого прохода дополнительный подтверждённый дефект не найден. Код не менялся: массово расширять product_id-only сравнения без подтверждения их parent-product семантики было бы рискованно. Runtime сценарии для вариаций остаются NOT TESTED и перечислены в `docs/CORE-PRO-RUNTIME-CHECKLIST.md`. Проверка ограничена указанными обработчиками файла; это не заявление о полном аудите всех Dynamic Rules.


### 11.16.40. Dynamic Rules — дополнительная проверка прямых quantity assignments (2026-12-05)

Выполнен механический проход по всем прямым присваиваниям вида `$item_qty = $cart_item['quantity']` в `public/class-b2king-dynamic-rules.php`. В обработчиках суммирования cart quantity каждое такое локальное значение передаётся в соответствующий аккумулятор (`+=` для количества товаров/категории); само по себе присваивание здесь не означает потерю предыдущей cart line. Единственное отдельное присваивание `$product_quantity = $cart_item['quantity']` около строки 408 находится во внешнем проходе по текущей cart line: переменная описывает именно текущую позицию и затем используется для её индивидуальной обработки, поэтому заменять его на накопление нельзя.

В этом узком проходе нового дефекта duplicate-line aggregation не выявлено. Это статический поиск по прямым присваиваниям, а не доказательство отсутствия всех возможных ошибок количества; проверки условий, matching и runtime сценарии ведутся отдельно.


### 17.133. Price Storage — восстановление paused/error job из admin UI

Статический проход `modules/price-storage/price-storage.js` выявил недоступный recovery path: `isRunning()` ориентируется на storage state, но кнопка возобновления показывалась только для `optimizing + error`. При `paused` (в том числе после WP-CLI pause) интерфейс продолжал показывать миграцию, скрывал кнопку действия и не запускал browser runner; для reverse restore в `moving-back` UI также не давал штатного Resume. Серверный AJAX `resume` уже поддерживал оба направления и статусы, поэтому проблема была в связке интерфейса с существующим endpoint.

Исправлено: UI явно показывает `Paused` или `Needs attention`, предлагает `Resume` для `paused/error` в обоих состояниях `optimizing` и `moving-back`, вызывает существующий `resume` AJAX endpoint и скрывает конфликтующие действия просмотра/повторного restore. Обычный активный процесс и кнопка Switch back в `high-performance` не менялись.

Изменён `modules/price-storage/price-storage.js`, code commit `291816da6fb3c6b8fe80210afcd245aee2551802`. Статическая проверка ветвления и соответствия существующему AJAX endpoint выполнена; реальное нажатие Resume для forward/reverse job и browser polling остаётся NOT TESTED на локальном WordPress. Не запускать миграцию на production ради проверки.

### 17.134. Price Storage — повторный проход после ошибки bridge queue

В `B2bking_Price_Storage::flush_write_queue()` исключение из `move_identity()` перехватывалось и записывалось через `record_runtime_error()`, после чего выполнение продолжалось. В конце метода вся статическая очередь очищалась. При этом для оставшихся legacy meta rows не выставлялся `pending` и не запускался повторный проход. Поскольку legacy meta остаётся источником чтения до успешного переноса, непосредственной потери цены не происходило, но миграция могла оставить часть данных в старом хранилище без автоматического повторного сканирования.

Исправлено в `modules/price-storage/class-b2bking-price-storage.php`: в catch для текущего blog context после записи ошибки вызываются `B2bking_Price_Storage_Job::mark_pending()` и `schedule_tick()`. Это помечает незавершённую работу именно для текущего сайта (включая временный `switch_to_blog()` context) до восстановления исходного blog context; последующий forward scan повторно подберёт оставшиеся legacy rows. Успешная обработка очереди и штатный overflow path не менялись.

Code commit: `5a4fe892cb991df1d56e4b8048322beb4df0fd2f`. Статическая проверка связи с `mark_pending()`, watchdog и Action Scheduler выполнена. Реальный сбой bridge sync и повторный перенос на WordPress стенде не воспроизводились; production миграцию не запускать ради проверки.

### 17.135. Price Storage — конкурентная запись pending marker

Восстановление очереди после bridge sync failure использует `mark_pending()`. В исходной реализации метод читал job revision один раз и вызывал `save_job($job, $revision)` без проверки результата. При конкурентном обновлении job (например, heartbeat или batch progress) compare-and-swap мог отклонить запись, а pending marker терялся без повторной попытки. Это ослабляло гарантию повторного сканирования из §17.134.

Исправлено в `modules/price-storage/class-b2bking-price-storage-job.php`: `mark_pending()` повторяет чтение актуальной job revision и CAS-save до пяти раз; watchdog планируется только после успешного сохранения. Метод возвращает `true/false` по результату записи. Существующая семантика pending counter и перевод `complete` в `running` сохранены.

Code commit: `2d0263f708fb552cf258ea370dbfa479aa5b47af`. Статическая проверка optimistic revision flow выполнена; конкурентный runtime сценарий не воспроизводился на стенде.

### 17.136. Price Storage — Multisite bridge queue overflow context

В `flush_write_queue()` очередь хранится отдельно по `blog_id`, а обработка выполняется через `switch_to_blog()`. При достижении общего лимита или временного бюджета прежний код прерывал внешний цикл, восстанавливал исходный blog context и только после этого вызывал `mark_pending()`. Если overflow возникал на другом сайте сети, повторный проход ставился исходному сайту; очереди текущего и последующих сайтов очищались без собственных pending markers.

Исправлено в `modules/price-storage/class-b2bking-price-storage.php`: pending marker и tick теперь выставляются внутри текущего blog context сразу после остановки обработки его очереди. Внешний цикл больше не прерывается на первом overflow: последующие сайты с оставшимися элементами также получают собственные pending markers, а их batch processing корректно пропускается из-за уже исчерпанного общего лимита/бюджета. Ошибочный sync path из §17.134 также продолжает помечать текущий сайт до `restore_current_blog()`.

Code commit: `7f199ebcc7a925a1ce04a2048437d3d81c204161`. Статическая проверка порядка `switch_to_blog()` → `mark_pending()` → `restore_current_blog()` выполнена; реальный Multisite overflow runtime сценарий не запускался.

### 17.137. Price Storage — WP-CLI resume без Action Scheduler

Команда `wp b2bking price-storage resume` вызывала `B2bking_Price_Storage_Job::resume()`, проверяла новое состояние и завершалась сообщением об успехе. В отличие от `optimize` и `move-back`, она не вызывала CLI batch loop `run()`. Если Action Scheduler отключён фильтром или недоступен, `schedule_tick()` не запускает обработку, а browser runner не участвует в CLI-сеансе: команда сообщала об успешном resume, но сама не продвигала миграцию.

Исправлено в `modules/price-storage/class-b2bking-price-storage-cli.php`: после проверки resumable state команда запускает существующий `$this->run()`, как и остальные CLI-команды запуска/восстановления. Теперь WP-CLI продолжает обработку синхронно и при недоступном Action Scheduler; при включённом scheduler защита lock остаётся общей.

Code commit: `b9d1337c93dc06aa81dd56ddbcfc6b24631d1e9a`. Статическая проверка соответствия `optimize`/`move-back` flow выполнена; реальный WP-CLI запуск не проводился.

### 17.138. Price Storage — повторная запись failure state при CAS-конфликте

`run_slice()` перехватывает исключения batch processing и передаёт их в `record_failure()`. Метод ранее делал один optimistic CAS save. Если в этот момент параллельный heartbeat или другой job update менял revision, запись failure state отклонялась, а метод молча завершался: статус оставался `running`, `last_error` не фиксировался, backoff и следующий tick не назначались. Восстановление зависело только от более позднего watchdog.

Исправлено в `modules/price-storage/class-b2bking-price-storage-job.php`: `record_failure()` повторяет чтение актуального job и CAS-save до пяти раз, если вызван без ожидаемой revision (обычный exception path из `run_slice()`). Если вызывающая сторона передала `expected_revision` (watchdog), конфликт revision по-прежнему завершает метод без записи устаревшей ошибки — это сохраняет защиту от перезаписи более нового состояния. Backoff и `schedule_tick()` применяются только после успешного сохранения.

Code commit: `c07372d9b17c4c3f573c9c51c035651c6ff35f34`. Статическая проверка обоих call paths выполнена; конкурентный runtime race не воспроизводился.


### 11.16.41. Customer Pricing — WooCommerce CSV importer update mode (2026-12-05)

Ссылка импорта в CRM уже передаёт штатный параметр WooCommerce `update_existing=1` (§11.16.17), но Customer Pricing JavaScript продолжал проверять только старый `b2bking_update_existing=1`. Поэтому собственный обработчик не отмечал checkbox `#woocommerce-importer-update-existing` при переходе по актуальной ссылке. Исправлено в `modules/customer-pricing/customer-pricing.js`, commit `bdea927ff06b7f85055fc828e30bc01e9096231b`: обработчик распознаёт штатный `update_existing=1` и сохраняет совместимость со старым параметром. Связанные PHP import URL и селектор WooCommerce checkbox не менялись. Runtime-проверка перехода на экран импортера и состояния checkbox остаётся pending; CSV импорт не запускался.


### 11.16.42. Customer Pricing — локализация динамических JS labels (2026-12-05)

Динамически создаваемые элементы Customer Pricing содержали захардкоженные английские подписи `Tiers`, `Save`, `Min. Quantity` и `Add Tier`. В результате строки, созданные JavaScript после AJAX-загрузки или добавления клиента в модальном окне, обходили WordPress gettext и не могли отображаться в переводе text domain `b2bking`. PHP теперь передаёт эти четыре переведённые строки в конфигурации `window.b2bking_customer_pricing`; JS использует их при построении панели уровней и новой строки клиента, а также при обновлении счётчика tiers. Поведение сохранения и AJAX payload не менялись. Code commits: `f4cc5daa0a2dde4f0e1627bcb367a7931484025c`, `533deb11123153e7f3fb57b7031d78152672b70`, `a8042a70dab60d5e80931cbf36595515cb18269e`. Static checks (run 492) и WordPress/WooCommerce runtime smoke test (run 140) завершились успешно. Фактическое отображение русского перевода зависит от наличия соответствующих переводов для text domain `b2bking`.


### 11.16.43. Customer Pricing — локализация состояния загрузки (2026-12-05)

В `customer-pricing.js` при запросе списка товаров отображалась жёстко заданная строка `Loading...`, в обход WordPress gettext. Добавлена строка `loading` в PHP-конфигурацию `window.b2bking_customer_pricing`; JS выводит её через существующий `setting()` и `escapeHtml()`. Исправление затрагивает только текст пустого состояния во время загрузки, запрос и обработка ответа не менялись. Code commits: `439016d0bd57c5f58fe3e2ca394eb121381c250b`, `3d0296eb9f34be96768525b8c52743c50b0249f1`. Static checks run 496 и WordPress/WooCommerce runtime smoke test run 142 завершились успешно; smoke test не проверяет отображение текста в реальном admin browser.


### 11.16.44. Dynamic Rules — ограничение bulk actions типом записи (2026-12-05)

Три AJAX bulk endpoint (`ajax_bulk_enable`, `ajax_bulk_disable`, `ajax_bulk_delete`) преобразовывали переданный клиентом массив ID через `intval`, но не проверяли тип каждой записи. При наличии валидного nonce и требуемой capability запрос мог изменить статус или удалить произвольные записи WordPress, передав их ID вместо ID правил B2BKing. Добавлен общий `get_valid_bulk_rule_ids()`: он принимает только массив скалярных значений, нормализует положительные ID, удаляет дубликаты и оставляет только существующие записи типа `b2bking_rule`. Все три bulk endpoint используют этот список; если после проверки правил не осталось, действие завершается ответом об отсутствии выбранных правил. Индивидуальные операции не менялись. Code commit: `2fe3897622e8a66e831e670fd62e9b3414f73f58`. Static checks run 501 и WordPress/WooCommerce runtime smoke test run 143 завершились успешно. Runtime-проверка с подставным ID обычной записи не проводилась.


### 11.16.45. Dynamic Rules — проверка цели страницы редактирования (2026-12-05)

Шаблон редактора получал `rule_id` из URL и сразу читал `get_post($rule_id)->post_title`, не проверяя существование записи и её тип. Некорректный ID мог привести к обращению к свойству у `null`, а ID записи другого типа позволял открыть форму редактора с данными посторонней записи (серверный AJAX save уже отклонял такой ID, но сама страница не проверяла его). Шаблон теперь нормализует ID через `absint()`, один раз получает объект записи и до чтения метаданных требует существующую запись типа `b2bking_rule`; заголовок берётся из уже проверенного объекта. Code commit: `4f9c467db9763c3aab38dad1f3d601b54f764296`. Runtime-проверка URL с несуществующим ID и ID обычной записи ещё не проводилась.


### 11.16.46. Dynamic Rules — allowlist типа правила при сохранении (2026-12-05)

AJAX save принимал любое непустое значение `rule_what` и сохранял его в метаданные новой/существующей опубликованной записи. Клиентская форма показывает фиксированный список из 25 типов, однако сервер не сверял POST со списком; произвольное значение могло попасть в активное правило и далее в обработчики legacy rule engine. Добавлена серверная allowlist-проверка, соответствующая значениям option в редакторе. Неизвестный тип отклоняется до создания/обновления записи и до записи метаданных. Code commit: `a77466b4272656fad4df727a9b0a761e0edbc9dd`. CI для этого commit ещё не проверен.


### 11.16.47. Dynamic Rules — валидация сериализованных условий (2026-12-05)

Поле условий редактора сериализуется в строку формата `name;operator;number|...`. AJAX save ранее принимал произвольную строку после `sanitize_text_field()`, не проверяя число частей, тип условия, оператор или числовой порог. Добавлена серверная проверка: принимаются только семь типов условий из редактора, операторы `greater/equal/smaller`, конечные неотрицательные числовые пороги и ровно три компонента каждого условия. Неструктурированные значения и массив вместо строки отклоняются до записи метаданных. Пустая строка по-прежнему допустима. Code commit: `7f52ca545fb21b547e74fc1051bf76123353cfe2`. CI для этого commit пока не получен.


### 11.16.48. Dynamic Rules — проверка аудитории и выбранных пользователей/групп (2026-12-05)

AJAX save принимал произвольное значение `rule_who` и содержимое `rule_who_multiple_options`. Это позволяло сохранить опубликованное правило с несуществующей группой, неизвестным типом аудитории или подставными ID пользователей. Серверная проверка теперь сверяет основную аудиторию с вариантами редактора, проверяет `group_<ID>` по существованию опубликованной записи типа `b2bking_group`, а комбинированную аудиторию — по тем же допустимым типам и группам. Для режима specific users принимаются только существующие пользователи в формате `user_<ID>`. Проверяются также дубликаты и массивы вместо скалярных POST-значений. Проверки выполняются до создания/обновления правила и записи метаданных. Code commit: `149e3b31c2b606e6c687b497d2ac384cd1eb3815`. CI ожидает запуска; отдельный runtime-сценарий с подставными ID пока не выполнялся.


### 11.16.49. Dynamic Rules — строгая проверка приоритета и режима количества (2026-12-05)

Поле приоритета редактора допускает пустое значение или неотрицательное целое число (`min=0`, `step=1`), однако AJAX save ранее применял `intval()` без проверки исходного значения: строки с посторонними символами и отрицательные значения могли быть сохранены как приоритет. Теперь сервер принимает только пустое значение либо целое неотрицательное число, помещающееся в PHP integer. Поле режима количества также сверяется с двумя вариантами редактора (`quantity` и `value`); массив вместо скаляра и неизвестное значение отклоняются. Code commit: `b4c5112dcb71277ac2a22e0c7d6c7de8eb9b4e07`. CI ожидает запуска; runtime-проверка отдельных некорректных POST не проводилась.


### 11.16.50. Dynamic Rules — проверка области применения и ID товаров/таксономий (2026-12-05)

AJAX save ранее принимал произвольные значения `rule_applies` и `rule_applies_options`; для массивов вместо строк также не было отдельной защиты. Добавлена allowlist областей применения (`cart_total`, `multiple_options`, `excluding_multiple_options`, `one_time`). Для режимов выбора проверяется непустой список уникальных элементов формата `product_ID`, `category_ID`, `tag_ID`: товары должны разрешаться через WooCommerce, категории — существовать в `product_cat`, теги/бренды — в taxonomy, возвращаемой фильтром `b2bking_dynamic_rules_taxonomy_option`. Для остальных режимов неожиданный список элементов отклоняется. Проверки выполняются до сохранения опубликованного правила. Code commit: `11b4797b5eeb03ae6962537d7e6de68ab0783fb5`. CI ожидает запуска; отдельные runtime POST-сценарии с фиктивными ID не выполнялись.


### 11.16.51. Dynamic Rules — защита от некорректных типов входных данных (2026-12-05)

В AJAX save часть полей передавалась напрямую в `sanitize_text_field()`, `intval()` и другие преобразования. Подстановка массива вместо строки могла вызвать предупреждения/ошибки PHP до штатного JSON-ответа. Добавлена предварительная проверка скалярности обычных полей, строгая проверка формата ID правила и скалярного nonce. Для массивов ценовых уровней и строк информационной таблицы проверяются все элементы: вложенные массивы/объекты отклоняются до санитизации. Сами массивы остаются поддерживаемым форматом этих двух редакторских компонентов. Code commits: `33e2b6c07baa59e3017e40c3ec95e9988c55bb2b`, `596b552346b6c106c3e79884ab8adde9de50d231`. CI ожидает запуска; отдельные malformed POST сценарии не выполнялись.


### 11.16.52. Dynamic Rules — единая проверка nonce во всех AJAX-обработчиках (2026-12-05)

Проверка nonce в сохранении правила уже отклоняла нестроковые значения, но остальные AJAX-обработчики Dynamic Rules напрямую передавали `$_POST['nonce']` в `wp_verify_nonce()`. Массив вместо строки мог вызвать PHP 8 TypeError до штатного отказа по nonce. Все семь оставшихся обработчиков приведены к безопасной схеме: `wp_unslash`, проверка `is_scalar`, приведение к строке и только затем `wp_verify_nonce`. Изменение: `b47afc6abe64f755620856abc172371b40656500`. CI запущен; отдельный запрос с nonce-массивом не выполнялся.

### 11.16.53. Dynamic Rules — строгий формат ID в bulk actions (2026-12-05)

Общий helper массовых операций проверял тип ID только на scalar и затем применял `absint()`. Это допускало нестрогие значения: например, строка с цифровым префиксом и посторонним суффиксом могла преобразоваться в ID существующего правила; отрицательное значение также нормализовалось в положительное. Клиентский редактор передаёт ID из `data-rule-id` как целые числа или их десятичные строковые представления. Теперь принимаются только положительные PHP integer либо строки строго формата `[1-9][0-9]*`, дополнительно проверенные на переполнение через `FILTER_VALIDATE_INT`. Остальные значения пропускаются; проверка существования записи и типа `b2bking_rule` сохранена. Изменение: `df0cdbe8cdeddb28ce534e2e7e7e5c3efee63993`. Отдельные malformed POST runtime-сценарии не запускались.

### 11.16.54. Dynamic Rules — проверка payload сортировки правил (2026-12-05)

AJAX endpoint сортировки проверял только то, что верхний параметр `order` является массивом, но не проверял тип каждого элемента перед чтением `$item['rule_id']`. Скалярный элемент (например, строка вместо объекта правила) мог вызвать PHP warning/TypeError; некорректные ID частично пропускались через `intval()`, а дубликаты допускались. Теперь запрос снимает slashes, требует для каждого элемента массив с `rule_id`, принимает только положительные целые ID или их десятичные строковые представления в диапазоне PHP integer, отклоняет дубликаты и проверяет тип каждой записи `b2bking_rule`. Полный список валидируется до любых изменений `menu_order`, поэтому некорректный payload не приводит к частичному обновлению. Изменение: `28cc7665452c11391e1732964d01ce023ef5a6a4`. Отдельные malformed POST runtime-сценарии не запускались.

### 11.16.55. Dynamic Rules — строгая проверка ID и статуса индивидуальных AJAX-действий (2026-12-05)

Индивидуальные обработчики переключения статуса и удаления правила использовали `intval()` для `rule_id`. Строка с числовым префиксом могла преобразоваться в ID существующего правила, а обработчик переключения статуса трактовал любое значение `enabled`, кроме точной строки `true`, как команду отключения. Добавлен общий parser положительного ID без lossy coercion: принимаются только положительный PHP integer или строка строго формата `[1-9][0-9]*`, проверенная на диапазон PHP integer. Оба обработчика используют parser и по-прежнему требуют запись типа `b2bking_rule`. Переключение статуса дополнительно принимает только строки `true` и `false`; неожиданные значения теперь отклоняются, а не интерпретируются как отключение. Изменение: `728e2c4b8f6e00e807aca31588d8af62e3708b69`. Отдельные malformed POST runtime-сценарии не запускались.

### 11.16.56. Dynamic Rules — проверка фильтров и пагинации списка (2026-12-05)

AJAX-загрузка списка правил передавала значения поиска и фильтров непосредственно в `sanitize_text_field()`, а параметры пагинации — в `intval()`. Массивы/объекты в строковых полях могли вызвать ошибку типов; некорректная пагинация молча преобразовывалась к значениям по умолчанию или ограничителям. Теперь все пять текстовых параметров проверяются на scalar до санитизации, а `page` и `per_page` проходят целочисленную проверку с нижней границей 1 и верхней границей 100 для размера страницы. Неверный запрос отклоняется до выполнения выборки. Изменение: `e151577b22bb09a90e778a1787d952e6ec1e0f29`. Отдельные malformed POST runtime-сценарии не запускались.

### 11.16.57. Group Rules — безопасная проверка nonce во всех AJAX-обработчиках (2026-12-05)

В восьми AJAX-обработчиках Group Rules nonce передавался непосредственно в `wp_verify_nonce()`. Массив или объект в POST-поле мог привести к PHP 8 TypeError вместо контролируемого отказа. Все восемь проверок теперь сначала проверяют scalar-тип, затем передают строковое значение в `wp_verify_nonce()`; capability checks и бизнес-логика не менялись. Изменение: `a230fcd2a7618fe3edd3ef3237efeefe867d8332`. Отдельные malformed nonce POST-сценарии не запускались.

### 11.16.58. Group Rules — проверка фильтров и пагинации списка (2026-12-05)

AJAX-загрузка Group Rules передавала пять строковых фильтров непосредственно в `sanitize_text_field()`, а page/per_page — в `intval()`. Массивы/объекты могли вызвать ошибку типов; неверные значения пагинации молча преобразовывались. Теперь фильтры проверяются на scalar до санитизации, а page/per_page — на положительные целые числа, с прежним ограничением размера страницы 100. Невалидный запрос отклоняется до выборки. Изменение: `b868aa0c0f9b4d7851c1223dab2a13b77712c3d5`. Отдельные malformed POST runtime-сценарии не запускались.

### 11.16.59. Group Rules — строгая проверка ID и reorder/bulk payload (2026-12-05)

Индивидуальные toggle/delete endpoints и три bulk endpoints использовали `intval()` или `array_map('intval', ...)` для непроверенных ID; reorder дополнительно обращался к `$item['rule_id']` без проверки типа элемента и мог частично обновить порядок. Добавлены общий строгий parser положительного ID (integer или десятичная строка без суффиксов/переполнения) и helper списка существующих записей типа `b2bking_grule`. Toggle принимает только `1/0`. Reorder снимает slashes, валидирует весь массив, отклоняет неправильную структуру и дубликаты до записи `menu_order`. Bulk enable/disable/delete используют только проверенные уникальные Group Rules IDs. Изменение: `a46eb1f26cf00b2d068ce10cfc051f8675cd0850`. Отдельные malformed POST runtime-сценарии не запускались.

### 11.16.60. Group Rules — scalar validation и конечные числовые пороги при сохранении (2026-12-05)

AJAX save Group Rules передавал текстовые поля напрямую в WordPress sanitizers и использовал `intval()` для ID; вложенные массивы/объекты в текстовых значениях могли приводить к TypeError, а ID подвергался lossy coercion. Теперь ID правила проверяется строгим parser'ом (0 только для создания, положительный ID для редактирования), а все обычные поля формы проходят scalar-проверку до санитизации/числовой обработки. Для числовых порогов дополнительно отклоняются бесконечные значения, которые проходят `is_numeric()` в экспоненциальной записи, но преобразуются в INF. Существующие allowlists условий/операторов и проверки диапазонов сохранены. Изменения: `c0af76a5db82e86f42cfcee51a447d969e3c6be1`, `e4619df1141d18bdf0c5e11617f1f7ef742024e4`. Отдельные malformed POST runtime-сценарии не запускались.


### 11.16.61. Group Rules — строгая целочисленная проверка rolling period (2026-12-05)

При сохранении Group Rules значение `rule_rolling_days` преобразовывалось через `(int)` после `is_numeric()`. Поэтому дробные значения и экспоненциальная запись могли молча усекаться/преобразовываться, хотя редактор задаёт период в целых днях. Теперь непустое значение проходит `FILTER_VALIDATE_INT` с диапазоном 0–`ORDER_INDEX_MAX_DAYS` (800); дроби, экспоненциальная запись и переполнение отклоняются. Для rolling-условий сохранена дополнительная обязательная нижняя граница 1 день. Изменение: `d299ddb57fdea741e713cee7ba6d1a71bdb41172`. Отдельные malformed POST runtime-сценарии не запускались.


### 11.16.62. Registration Files — безопасная проверка nonce в AJAX (2026-12-05)

Два обработчика Registration Files передавали значения из запроса непосредственно в nonce API WordPress: общий `authorize()` использовал `check_ajax_referer()`, а CRM-удаление — его же с параметром `stop=false`. Массив вместо строки мог попасть в `wp_verify_nonce()` и вызвать TypeError на PHP 8. Теперь оба обработчика снимают slashes, проверяют `is_scalar()` и только затем вызывают `wp_verify_nonce()`. При неверном nonce возвращается контролируемый JSON-ответ 403; capability checks и дальнейшая логика не изменены. Изменение: `048f93307aafa3f99464ecbb3e6cecf2a889bb7d`. Отдельные malformed nonce POST-сценарии не запускались.


### 11.16.63. Registration Files — проверка структуры PHP upload payload (2026-12-05)

Защищённый upload path проверял наличие ключей `error/tmp_name/size/name`, но не типы всех значений: например, массив в `name` мог дойти до приведения к строке, а нестандартные `error/size` — пройти часть сравнений. Теперь оптимизированный путь принимает только стандартную структуру PHP `$_FILES`: integer для `error` и `size`, string для `tmp_name` и `name`, успешный upload status, положительный размер и подтверждение `is_uploaded_file()`. Нестандартная структура идёт по штатному WordPress upload path, а не в собственное защищённое хранилище. Изменение: `db69d8c145dc265006e69662647da42e32039a8a`. Отдельные malformed `$_FILES` runtime-сценарии не запускались.


### 11.16.64. Early Access — безопасная проверка AJAX nonce (2026-12-05)

Три AJAX-обработчика Early Access повторяли одну схему: `sanitize_text_field(wp_unslash($_POST[...]))` перед `wp_verify_nonce()`. Массив/объект в `nonce` или `security` мог вызвать TypeError до контролируемого отказа. Проверка вынесена в общий `verify_ajax_nonce()`: оба поддерживаемых nonce-поля снимаются с slashes, проверяются на scalar и только затем передаются в `wp_verify_nonce()`. Сохранена совместимость с обоими существующими nonce action names. Изменение: `35bac110b59371897955092ac378dfe3e06075b4`. Отдельные malformed nonce POST-сценарии не запускались.


### 11.16.65 Early Access AJAX: scalar POST fields

В `modules/early-access/access.php` добавлен общий `get_post_scalar()`: отсутствующее поле возвращает пустую строку, массивы/объекты — `null`, скалярное значение сначала unslash-ится и приводится к строке. До вызова WordPress sanitizers обработчики toggle, feature info и feedback отклоняют malformed поля. После проверки применяются прежние sanitizers; allowlist feature IDs, строгие `true/false` для toggle, типы feedback и существующая бизнес-логика сохранены. JS-контракт не менялся. Отдельные malformed POST runtime-сценарии и ручная проверка формы не выполнялись.


### 17.139 Price Storage AJAX authorization and confirmation payloads

В `modules/price-storage/class-b2bking-price-storage-admin.php` общий AJAX authorizer больше не передаёт непроверенный `$_REQUEST` nonce в `check_ajax_referer()`: nonce читается только из POST, проверяется на scalar до `wp_unslash()` и `wp_verify_nonce()`, ошибка возвращается контролируемым JSON 403. Подтверждения запуска оптимизации (`backup`, `paused`, `downgrade`) и возврата (`confirmed`) принимают только точную строку `1`; массивы/объекты и произвольные непустые значения не засчитываются как согласие. Совместимость с текущим JS сохранена: он отправляет `nonce` и все подтверждения как `1`. Отдельные malformed POST runtime-сценарии и реальный запуск миграции не выполнялись.


### 17.140 Price Storage: persisted migration job validation

`B2bking_Price_Storage_Job::normalize_job()` is applied when loading the migration job and when reading the current revision for a compare-and-swap save. Numeric cursor/counter/timestamp/revision fields accept only non-negative integers or canonical non-negative integer strings within PHP integer range. Direction/status are restricted to known values; reverse key and last error must be strings. Malformed values are replaced with safe defaults and the job is moved to `error`, preventing corrupted serialized option fields from reaching arithmetic, comparisons, or the migration runner. Valid legacy values remain compatible. CI is pending; no deliberately corrupted database option or real migration was tested manually.



Дополнительно проверен не только refresh-read, но и обычный `get_option()` путь: не-массивная сохранённая запись теперь переводится в `error` с диагностикой вместо тихого возврата значений по умолчанию. `save_job()` также не приводит повреждённую scalar-запись к массиву и не перезаписывает её новой задачей. В `tests/runtime/wp-smoke.php` добавлены проверки cached read, database-refresh read и отказа записи поверх malformed scalar option. **CI для этих новых проверок ещё не подтверждён.**

### 11.16.66 Customer Pricing: request input validation

`modules/customer-pricing/class-customer-pricing.php`: общий AJAX authorizer теперь извлекает `security` из POST, проверяет scalar-тип до `wp_unslash()` и `wp_verify_nonce()`; массив/объект nonce отклоняется без PHP 8 TypeError. Обработчики списка цен CRM, модального окна товара и сохранения индивидуальной цены проверяют типы ID до `absint()`. Фильтры списка проверяют scalar-типы поиска и страницы; номер страницы проходит `FILTER_VALIDATE_INT` с верхней границей, безопасной для расчёта offset. Сохранение regular/sale price отклоняет массивы/объекты до нормализации. CSV export отдельно проверяет scalar GET nonce и customer ID до nonce API и преобразования ID. Текущие имена параметров и формат JS-запросов не менялись. CI проверяется; отдельные malformed POST/GET сценарии и фактическая выгрузка CSV вручную не запускались.


### 11.16.67 Global Helper: REST request path detection

В `includes/class-b2bking-global-helper.php::is_rest_api_request()` определение legacy REST endpoints (`/wc-api`, `/wp-api`, `/wc/v`, `/wp/v`) больше не собирает полный URL из `SERVER_NAME` и `SERVER_PORT`. Для определения используется уже проверенный `REQUEST_URI`: это устраняет зависимость от необязательных server-переменных и ошибочное сравнение порта `80` с не-ASCII строкой, из-за которого URL собирался некорректно. Проверки REST prefix, `REST_REQUEST`, WooCommerce consumer key/secret и фильтр `is_rest_api_request` сохранены. Оба CI workflow завершились успешно (Static checks и WordPress/WooCommerce runtime smoke test); ручные проверки на разных веб-серверах не выполнялись.


### 11.16.68 Payment gateways: missing order guard

В `includes/class-b2bking-invoice-gateway.php` и `includes/class-b2bking-company-approval-gateway.php` методы `process_payment()` теперь проверяют результат `wc_get_order()` до вызова `get_total()`, изменения статуса, очистки корзины и построения redirect URL. Если заказ не найден, checkout получает контролируемое error notice и `result=failure` вместо PHP fatal из обращения к методу у `false`. Штатный сценарий оплаты и статусы заказов не менялись. Оба CI workflow завершились успешно (Static checks и WordPress/WooCommerce runtime smoke test); негативный checkout-сценарий с несуществующим order ID вручную не воспроизводился.


### 11.16.69 Shopify REST: проверка ограничений выборок и совместимости API

Проверен `includes/components/class-b2bking-shopify-rest.php`. REST endpoints закрыты capability check `manage_woocommerce` (с сохранённым фильтром), входные `shop`, `product_id` и `page` проверяются до использования в meta query и пагинации. Выборка основных товаров ограничена 100 записями на страницу, номер страницы ограничен диапазоном 1–10000. Дополнительная выборка вариаций и список `group_ids` в status endpoint намеренно возвращают полный набор для выбранной страницы/установки: произвольный лимит изменил бы контракт Shopify mapping/status и мог бы скрыть существующие связи. По этой проверке изменение исходников не требуется; отдельные внешние Shopify API вызовы не выполнялись.


### 11.16.70 DataTables: явный порядок загрузки зависимых скриптов

В admin resources (основные B2BKing экраны и CRM Customers) DataTables и расширения подключались с пустыми dependency arrays. Это оставляло порядок выполнения jQuery-плагина, Buttons, HTML5 export, Print/ColVis, JSZip и PDFMake зависимым от очередности enqueue. В `admin/class-b2bking-admin.php` объявлены зависимости: DataTables → `jquery`; Buttons → DataTables; HTML5 export → Buttons + JSZip + VFS fonts; Print/ColVis → Buttons; VFS fonts → PDFMake. В `public/class-b2bking-public.php` DataTables также явно зависит от `jquery`. URL, handles и условия загрузки сохранены. Изменения: `5abc02bbc205ba4a37d82250673b7a4439b647ad`, `9ca0dc7bf41dddb595018f1509f6519a3975928f`. Оба workflow (Static checks и WordPress/WooCommerce runtime smoke test) завершились успешно для обоих commit. Проверка реальных экспортных кнопок в браузере не проводилась.


### 11.16.71 Group Rules PRO: корректное определение HPOS

В `modules/group-rules/class-group-rules-pro.php` три проверки `class_exists()` и одна проверка `method_exists()` передавали имя `Automattic\\WooCommerce\\Utilities\\OrderUtil` с двойными обратными слешами в PHP-строке. Такое имя не совпадало с реальным FQCN WooCommerce, поэтому HPOS detection всегда возвращал false: код выбирал legacy CPT path даже при включённом HPOS. Все четыре проверки приведены к корректному имени класса с одиночными разделителями. Изменения: `a7b53bf461b92d121986aaedaa573ed5671a894e`, `73f45504308bc9f44b62fe6f0bf76336af01902b`.


### 11.16.72 Dynamic Rules — full maximum in classic cart-update validation (2026-12-05)

The classic cart-update validator compares the proposed replacement quantity plus all matching duplicate cart lines against the product's configured maximum. It must therefore obtain the full rule maximum, not a remaining quantity adjusted for the current cart. The validator previously relied on request-context checks inside the shared quantity calculator (is_cart()/is_checkout()) to decide whether to subtract cart quantities. It now passes force_full_max=true for both simple products and variations, making the validator's contract explicit and consistent with the Store API callback. The aggregate helper remains responsible for excluding the current line and summing the other matching lines. The original reference-pro quantity-calculation methods were not modified.

Automated WordPress/WooCommerce smoke tests directly invoke both classic and Store API validators: exact aggregate maximum is accepted; a value above the maximum is rejected. The fixture also includes an unrelated product with a larger quantity, which must not affect the target total. Static CI and runtime CI both passed (runs 47543399378 and 47543399462). Browser-driven classic cart submission, external Store API HTTP requests and variation-specific end-to-end cart updates remain untested.


### 17.141 Customer Pricing — duplicate variation lines, cart identity and frontend tier data (2026-12-06)

Runtime CI #307 (47615967842) passed the disposable cart fixture. Two cart lines for variation A (2 + 3) are aggregated to quantity 5, while sibling variation B remains at quantity 2 when Sum Up Variations is disabled. With the option enabled, the parent-level quantity 7 is exposed for both child variations and the individual tier price is applied to all relevant lines. The test captures b2bking_frontend_data and verifies the cart_quantities map in both modes. It also verifies that the cart-item display callback leaves the already calculated individual-tier price unchanged.

Additional assertions prove recalculation when a variation changes under the same cart key/quantity, when one variation is removed and replaced by another at unchanged total cart quantity, and prove that an unchanged cart does not trigger a duplicate recalculation. Runtime CI #307 completed with 407 PASS / 0 FAIL; Static CI #877 passed. These tests do not prove actual browser hover/table rendering, active-price-under-range behavior, or CRM save/delete/import/export.

### 17.142 Bulk-order form — preserve accumulated product quantity in tier calculation (2026-12-06)

In public/assets/js/public.js, the second pass of the bulk-order tier calculation previously used the current row quantity as the base when adding cart_quantities_cartqty. This discarded the product-specific quantity accumulated by the earlier calculation pass. The expression now adds the global cart quantity to the current accumulated totalQuantity, matching the first pass.

The standalone regression guard checks that the additive expression appears in both passes and the old overwrite expression appears zero times. Static CI #879 (47616316107) and Runtime CI #308 (47616245691) passed. This is not a browser-driven bulk-order verification; real frontend interaction remains NOT TESTED.

### 17.143 Group Rules — parent/subaccount order aggregation runtime coverage (2026-12-06)

The runtime fixture creates a parent B2B customer and a linked subaccount with completed orders of 150 and 75. With parent-account equivalence enabled, the parent Group Rules order index includes both orders in all-time and daily aggregates (count 2, amount 225), satisfying a threshold of 200. With equivalence disabled, the account ID resolver returns only the parent. Runtime CI #309 (47616559457) passed; the full job recorded 412 PASS / 0 FAIL. Static CI #880 (47616559433) passed. This does not verify the browser editor or the full HPOS/classic storage matrix.


### 11.16.73. Customer Pricing — интеграция с Price Storage optimized state (2026-12-06)

В disposable WordPress/WooCommerce runtime fixture проверена полная связка Customer Pricing с Price Storage:

1. В standard postmeta записаны individual Regular Price 50.00 и tier string 5:42.50; запускается Price Storage optimize job и forward batches до STATE_ACTIVE.
2. После миграции Customer Pricing helpers читают individual regular price и tiers из optimized table; cart recalculation применяет индивидуальную цену 42.50.
3. Пока storage уже optimized, Customer Pricing helpers обновляют Regular Price на 55.00, Sale Price на 45.00 и tiers на 3:40.00. После flush bridge queue новые значения читаются из optimized table, а соответствующие managed rows отсутствуют в wp_postmeta.
4. Cart recalculation применяет новую tier price 40.00. Затем helper удаляет individual Sale Price при active state; optimized read возвращает regular 55.00 и пустую sale.
5. Reverse restore возвращает regular 55.00, пустую sale и tiers 3:40.00 в postmeta, переводит storage в standard state и удаляет optimized table.

Static CI #913 (47620461086) и WordPress/WooCommerce Runtime CI #325 (47620461036) завершились SUCCESS; полный runtime workflow — 439 PASS / 0 FAIL. Данные реального магазина не менялись. Customer Pricing custom CSV import/export handlers subsequently passed Runtime CI #339 (§17.144); browser admin/storefront UI, native WooCommerce importer end-to-end, WPML/multisite и third-party compatibility остаются отдельными непроверенными сценариями. Удаление individual tier meta при optimized state закрыто Runtime CI #327.


### 11.16.74. Customer Pricing — optimized tier deletion and fractional storefront ranges (2026-12-06)

Runtime CI #327 (47620818322) проверил удаление individual quantity tiers при уже активном optimized Price Storage: tier column и bridge postmeta очищаются, regular price 55.00 остаётся доступной; затем повторная запись tiers и reverse restore сохраняют согласованное состояние. 442 PASS / 0 FAIL.

Следующая проверка нашла, что storefront JS использовал `parseInt()` для количества, а PHP tier table строил конец диапазона как `next tier - 1`, игнорируя WooCommerce min/step. Добавлен общий `tiered-pricing-utils.js`, подключённый перед `public.js` и `public.min.js`; frontend сохраняет дробные количества, сравнивает inclusive/exclusive ranges и выравнивает выбранное количество по min/step. PHP table builders теперь формируют диапазоны по WooCommerce quantity args. Runtime CI #331 (47621540489) подтвердил variation range `1 - 4.5` при min 1 / step 0.5; Static CI #922 (47621540451) прошёл, включая четыре Node tests. Браузерная storefront-приёмка остаётся открытой.


### 11.16.75. Customer Pricing — remaining regular/sale tier combinations (2026-12-06)

Runtime CI #334 (47622080567) добавил две изолированные cart-проверки: simple product с individual Regular 50.00 + Sale 45.00 + tier 42.50 и variation только с individual Sale 45.00 + tier 42.50. В обоих случаях ниже порога применяется 45.00, на пороге — 42.50. Тесты временно снимают Dynamic Rules fixed-price фильтр, чтобы его совпадающая цена не маскировала Customer Pricing. 444 PASS / 0 FAIL; Static CI #927 (47622080583) — SUCCESS.


### 17.144 Customer Pricing — custom CSV import/export runtime round-trip (2026-12-06)

Runtime CI #339 (47622869912) добавил disposable fixture для custom Customer Pricing CSV handlers. Импорт вызывается через `B2bking_Admin::b2bking_save_price_import()` с временным CSV-файлом, валидным nonce и administrator user. Проверены успешный ответ и redirect, а также записанные значения: product Regular Price 77.00, Sale Price 66.00, B2C tiers `1:55.00;5:50.00;`, group Regular Price 60.00, Sale Price 55.00 и group tiers `1:50.00;5:45.00;`.

Затем в отдельном PHP child process вызывается защищённый export AJAX action `wp_ajax_b2bkingdownloadpricelist` с administrator user и nonce. Выход разбирается как CSV; проверяются product row, product regular/sale/tiers и все три group columns, значения совпадают с импортированными. Fixture сохраняет исходные meta и восстанавливает их в `finally`; временные файлы удаляются.

Static CI #933 (47622869924) и Runtime CI #339 завершились SUCCESS; runtime workflow — 449 PASS / 0 FAIL. Проверены именно custom B2BKing import/export handlers. Browser upload/download, стандартный WooCommerce importer end-to-end, SKU/variation matching, blank-cell clearing, большие CSV, Price Storage optimized-mode import bridge и CRM/modal Save/Save All/delete остаются NOT TESTED. Данные реального магазина не менялись.


### 17.145 Customer Pricing — CRM/modal AJAX save and clear (2026-12-06)

`B2BKing_Customer_Pricing_Module::save_price()` обслуживает оба AJAX endpoint: `b2bking_crm_pricing_save` и `b2bking_product_customer_price_save`. Runtime CI #340 (47623312545) вызвал общий handler через оба action name на disposable product/customer fixture. CRM save записал regular 77.50, sale 66.25 и tiers `2:70.00;5:65.00;`; дублирующий minimum quantity был отклонён до записи, исходные значения сохранились. Product-modal endpoint с пустыми regular/sale и пустым tier list удалил все индивидуальные значения. Запрос с неверным nonce был отклонён и не создал metadata. Исходные canonical и legacy meta keys, caches и current user восстановлены.

Static CI #935 (47623312524) и Runtime CI #340 завершились SUCCESS; runtime — 453 PASS / 0 FAIL. Это проверка PHP handler через simulated AJAX dispatch, не browser UI. Capability denial, Save All concurrency, optimized Price Storage AJAX writes и storefront остаются NOT TESTED.


### 17.146 Customer Pricing — AJAX save/delete при active Price Storage (2026-12-06)

Runtime CI #342 (47623689137) расширил §17.145: Customer Pricing shared AJAX handler вызывается при `B2bking_Price_Storage::STATE_ACTIVE`. CRM action сохраняет Regular 55.00, Sale 45.00 и tiers `3:40.00;`; после bridge flush optimized table содержит эти значения, а managed postmeta rows отсутствуют. Перед cart callback fixture переключает current user обратно на целевого B2B customer; корзина применяет новую tier price 40.00. Product-modal action очищает Sale Price, сохраняя Regular 55.00 и tier; следующий вызов modal action удаляет tier, сохраняя Regular. Reverse restore переносит итоговые значения обратно в standard postmeta.

Static CI #938 (47623689123) и Runtime CI #342 завершились SUCCESS; 453 PASS / 0 FAIL. Первый прогон #341 выявил ошибку тестового контекста (admin вместо customer при cart recalculation); в #342 fixture исправлен, production code не менялся. Capability-denial, Save All concurrency, CSV import при optimized state и browser UI остаются NOT TESTED.


### 17.147 Customer Pricing — проверка capability независимо от nonce (2026-12-06)

Runtime CI #343 (47623932098) вызывает `b2bking_crm_pricing_save` от имени disposable B2B customer с ролью WordPress `customer`. Nonce `b2bking_security_nonce` создан для текущего customer и валиден, product/customer IDs и значения цены/tiers корректны, но у пользователя отсутствует `manage_woocommerce`. Handler возвращает JSON error; regular, sale и tier metadata не создаются. Тем самым проверка отделяет nonce validation от capability gate. Static CI #940 (47623932078) и Runtime CI #343 завершились SUCCESS; 454 PASS / 0 FAIL.


### 17.148 Customer Pricing — native WooCommerce CSV importer engine (2026-12-06)

Runtime CI #346 (47624700716) instantiates `WC_Product_CSV_Importer` using the same `Meta:` columns emitted by the B2BKing customer price-list export. The first update-existing row matches a disposable product by ID and writes Regular 77.00, Sale 66.00 and tiers `1:55.00;5:50.00;`. The next row leaves ID blank and matches the same product by SKU, updating values to Regular 88.00, Sale 77.00 and tiers `2:60.00;5:55.00;`. A third row with blank values clears the effective individual prices and tiers; the Customer Pricing helper getters return empty values. The product and temporary CSV files are removed.

Static CI #944 (47624700718) and Runtime CI #346 passed; 457 PASS / 0 FAIL. This confirms the WooCommerce importer engine path but not its browser upload/mapping wizard or complete controller flow. The test is intentionally placed at the end of the runtime script because WooCommerce fires `woocommerce_product_import_before_import`, and B2BKing defines request-wide `B2BKING_WOO_IMPORT_RUNNING` to prevent product-admin save callbacks during import. Variation import, SKU conflict, large/multi-batch CSV and optimized Price Storage import remain NOT TESTED.


### 17.149 Customer Pricing — native importer при active optimized Price Storage (2026-12-06)

Runtime CI #347 (47625014250) проверяет native `WC_Product_CSV_Importer` не только в standard storage, но и после миграции Price Storage в STATE_ACTIVE. Импортированная строка обновляет Regular 99.00, Sale 88.00 и tiers `3:77.00;`. После bridge flush helper getters читают эти значения из optimized table, а managed Regular/Sale/tier rows отсутствуют в `wp_postmeta`. Reverse restore возвращает те же значения в standard metadata и удаляет optimized table. Предыдущая конфигурация и job option Price Storage сохраняются и восстанавливаются; fixture product и CSV files удаляются.

Static CI #946 (47625014215) и Runtime CI #347 завершились SUCCESS; 459 PASS / 0 FAIL. Native importer ID/SKU/blank-cell сценарии подтверждены #346. Variation import, SKU conflicts и large/multi-batch CSV остаются NOT TESTED.


### 17.150. Закрытие legacy edge case: один attachment ID в Registration и Purchase Order

В §17.38–§17.39 было зафиксировано, что один legacy attachment ID может одновременно использоваться в registration file field и в `po_document_attachment_id`. Ранее миграция выбирала registration-кандидат первым и сохраняла `_b2bking_rf_shared` пустым, из-за чего PO-ссылка после миграции становилась доступна только менеджерам.

Исправление:
- при обработке registration-кандидата проверяется наличие ссылки на этот ID в classic order postmeta и HPOS `wc_orders_meta`;
- такой файл мигрируется в контексте `shared`: Registration File продолжает использовать manager-only `download_url()`, а PO `file_url()` получает signed link;
- `claim()` сохраняет возможность повторного использования shared-записи в registration field, не открывая обычные PO-only записи;
- legacy count объединяет registration и PO кандидатов через `UNION`/distinct, поэтому общий ID учитывается один раз.

Решение сохраняет один зашифрованный файл и оба исходных назначения, не превращая обычные registration files в публичные ссылки. Runtime-проверка на classic и HPOS заказах с общим ID ещё не выполнялась.


## 17.151. Решение по legacy-путям классовых файлов

Повторная проверка показала:
- штатный bootstrap подключает канонические файлы `admin/class-b2bking-admin.php` и `public/class-b2bking-dynamic-rules.php`;
- ссылки на прежние пути в собственном коде плагина не используются;
- конкретные внешние плагины, темы, MU-плагины или сниппеты, подключающие прежние пути, в доступном репозитории не обнаружены. Содержимое сторонних установок WordPress нам неизвестно, поэтому абсолютное отсутствие таких потребителей утверждать нельзя.

Прежние реализации не утрачены: они доступны в Git-истории непосредственно перед удалениями:
- `admin/class-b2king-admin.php` — commit до удаления `b81221a`, blob `83768bc6b3742cd4854c0d8c233e9967cb8beed1`;
- `public/class-b2king-dynamic-rules.php` — commit до удаления `78b0eee`, blob `45d69f2d377b5a4dcc383c9a5ba0462c591120a4`.

Несмотря на отсутствие ссылок на старые пути в собственном bootstrap, они сохранены как compatibility-shim файлы, чтобы не ломать возможные сторонние подключения:
- `admin/class-b2king-admin.php` подключает актуальный `admin/class-b2bking-admin.php`;
- `public/class-b2king-dynamic-rules.php` подключает актуальный `public/class-b2bking-dynamic-rules.php`.

При повторном восстановлении обнаружена ошибка в прежних shim-файлах: их `require_once` указывал на тот же legacy path, то есть на сам shim, а не на канонический файл. В текущих файлах target исправлен на имя с `b2b` (`class-b2bking-...`). `require_once` предотвращает повторное подключение canonical file, если он уже загружен.

Изменения: `f715442` (admin path), `63acebe` (Dynamic Rules path). Статически проверены существование обоих legacy и canonical файлов и точные цели `require_once`. CI и runtime после восстановления не запускались. Сторонние плагины и сниппеты на пользовательских установках недоступны, поэтому полная совместимость с неизвестными интеграциями не гарантируется.


## 17.152. Registration Files — fail-open fallback при недоступности шифрования

Статический разбор `modules/registration-files/class-b2bking-registration-files.php` выявил, что при включённой защите (`b2bking_protect_registration_files`, default `true`) `store_upload()` вызывает обычный `media_handle_upload()` в двух ситуациях:
- `ready()` возвращает `false` (storage/backend/key unavailable, недостаточно места или исчерпан лимит pure-PHP backend);
- `create()` не смог сохранить защищённую копию.

Это не защищённое хранилище. Для такого attachment `record()` возвращает false, а `file_url()` / `file_link()` используют обычный `wp_get_attachment_url()`. Префикс `b2bking-` и случайная часть имени затрудняют угадывание URL, но не запрещают прямое скачивание при наличии URL. REST/Media Library и attachment page guards не закрывают прямой URL физического файла в `uploads`.

Следовательно, при отказе шифрования новый Registration/PO/quote upload может оказаться доступен по публичному URL. Это отличается от явного opt-out `b2bking_protect_registration_files = false`: в описанном fallback защита остаётся включённой, но незаметно не применяется к конкретному файлу.

**Решение принято: fail-closed.** При включённой защите (`b2bking_protect_registration_files`, default `true`) файл принимается только после успешного создания и проверки зашифрованной копии. Если storage, ключ, encryption backend, свободное место или лимит pure-PHP backend не позволяют выполнить защиту, `handle_upload()` возвращает `WP_Error`; при ошибке записи/создания защищённой записи также возвращается `WP_Error`. Обычный `media_handle_upload()` остаётся только при явном opt-out через `b2bking_protect_registration_files = false`.

Исправлено:
- удалены оба fail-open fallback внутри `store_upload()` — после `ready() === false` и после неудачного `create()` публичный attachment больше не создаётся;
- нестандартные upload overrides и некорректный upload при включённой защите завершаются `WP_Error`, а не обходят защищённое хранилище;
- AJAX загрузчик регистрации/checkout/PO больше не вызывает `media_handle_upload()` напрямую, если параметр `b2bking_registration_file` отсутствует: используется `handle_upload()` с контекстом `registration` по умолчанию;
- причины отказа записываются в WooCommerce logger с source `b2bking-registration-files`; `handle_upload()` возвращает `WP_Error` с безопасным общим сообщением, а checkout AJAX сериализует его через `wp_send_json_error()`. Отображение этой ошибки в PO/quote frontend и обработка отказа в регистрационной форме ещё требуют отдельной browser-проверки.

Изменения в `main`: `7ec895a` (fail-closed storage), `418175e` (закрыт прямой AJAX bypass). Явное отключение защиты через filter сохранено как осознанный opt-out и по-прежнему допускает обычную Media Library.

**Frontend error propagation (2026-12-06):** `b2bkingquoteupload` теперь возвращает `wp_send_json_error()` с безопасным сообщением при `WP_Error`, вместо пустой строки. Quote uploader в обоих frontend bundles (`public.js` и `public.min.js`) распознаёт JSON error и сетевой сбой, останавливает дальнейшую отправку заявки, показывает сообщение и восстанавливает кнопку. Checkout uploader распознаёт JSON error/нечисловой ответ и сетевой сбой; cookie с предыдущим file ID очищается при изменении поля, а cookie создаётся только после получения положительного ID. При ошибке оформление заказа остаётся заблокированным до повторной успешной загрузки или очистки поля. **Regression coverage added:** `tests/runtime/wp-smoke.php` now submits a deliberately non-HTTP `$_FILES` payload through `handle_upload()` and asserts that it returns `WP_Error` without invoking `wp_handle_upload_prefilter` (the WordPress Media Library path). It also asserts that the explicit public-storage opt-out passes preflight. This does not replace browser acceptance or simulate a valid upload failing during encryption/write.

Для обычной WooCommerce registration form добавлен preflight до создания пользователя: суммарный размер отправляемых файлов проверяется на доступность защищённого storage/key/backend, свободное место и лимит pure-PHP backend. Если preflight не проходит, `woocommerce_process_registration_errors` отклоняет регистрацию до создания customer. Если защищённая запись всё же падает уже во время post-registration save, существующий `b2bking_registration_file_upload_failed` action сохраняется, а пользователю добавляется WooCommerce error notice (один раз за запрос). **Не проверено runtime/browser:** регистрационная загрузка (одиночная и множественная), checkout/PO, quote upload; каждый отказ backend/storage/key/disk/PHP budget; подтверждение, что при отказе не создаётся attachment и не возвращается публичный URL. Эти сценарии остаются в runtime checklist. Прямой HTTP-доступ к файлу на локальном стенде не проверялся. **CI:** Runtime #418 ([47666193695](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47666193695)) — SUCCESS на `32d805ca36b8659b7bdb469bb8e59eba580e02e1`; Static #1147 ([47666237149](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47666237149)) — SUCCESS на `eda5019624346713bef3b295a575d5608ebedb46`. 

**Подтверждено статически:** ветви fallback, обычная выдача `wp_get_attachment_url()` для незащищённого attachment, случайный префикс имени и ограничения attachment-page/REST guards. Прямой HTTP-запрос к URL на локальном стенде не выполнялся. Runtime и browser проверки не запускались.


## 17.153. Dynamic Rules — variation quantity input default при заданном максимуме

Статический проход variation-specific метода `b2bking_dynamic_minmax_order_amount_quantity_variation()` выявил, что ветка выравнивания `maximum_order` присваивала рассчитанный максимум в `$args['input_value']`. При одновременных minimum 2.25 и maximum 10.75 это заменяло начальное количество 2.25 на 10.75; при одном maximum 0.8 начальное значение 1 также подменялось максимумом.

Исправлено в `public/class-b2bking-dynamic-rules.php`: ветка maximum теперь меняет только `max_value` и `max_qty`. Она не перезаписывает `input_value`, которое остаётся рассчитанным minimum или значением, переданным WooCommerce.

Добавлены runtime assertions для комбинации min/max, decimal step boundaries, невыравненных значений и случая maximum-only.

**CI:** Runtime #389 ([47657914999](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47657914999)) — SUCCESS, 486 PASS / 0 FAIL log lines across the workflow; Static #1072 ([47657915016](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47657915016)) — SUCCESS на commit `d11d69ac5889b902cdd2ab18d5c7060fa711ab3b`. Стендовый browser acceptance остаётся NOT TESTED.


## 17.154. Dynamic Rules — decimal min/max alignment для simple products

После variation-specific проверки выполнен отдельный runtime проход по non-variation callback `b2bking_dynamic_minmax_order_amount_quantity()`. Для disposable simple product проверены точные decimal boundaries с binary floating-point noise, невыравненные значения и maximum-only сценарий:
- min 0.30000000000000004 / max 0.8999999999999999 / step 0.1 дают математические границы 0.3 / 0.9 и initial input на minimum;
- min 0.31 / max 0.89 / step 0.1 выравниваются внутрь до 0.4 / 0.8;
- при одном maximum 0.8 переданный initial input 1 сохраняется.

**Код не менялся:** проверка подтвердила ожидаемое поведение non-variation callback. Runtime fixture добавлен в `tests/runtime/wp-smoke.php`.

**CI:** Runtime #390 ([47658172252](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47658172252)) — SUCCESS, 490 PASS / 0 FAIL log lines across the workflow; Static #1077 ([47658172144](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47658172144)) — SUCCESS на commit `e15a2d98bb979223a1f3931f556a6406ee7980ac`.
