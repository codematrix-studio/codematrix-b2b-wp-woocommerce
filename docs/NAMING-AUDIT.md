# Аудит нейминга исходного кода

**Ветка:** `main`  
**База аудита:** импортированный B2BKing 5.2.80  
**Статус:** аудит и поэтапное переименование продолжаются; первоначальная инвентаризация ниже является историческим baseline.  
**Назначение:** зафиксировать текущие имена и целевые шаблоны до переименования.

## Текущий статус на 2026-12-03

Этот блок отражает фактическое состояние текущей ветки `main`. Исторические таблицы ниже описывают первоначальный импорт и не должны трактоваться как актуальный перечень незавершённых работ.

| Область | Текущее состояние |
|---|---|
| Стандарт | `docs/NAMING-STANDARD.md` согласован и является обязательным |
| Внутренние PHP-файлы | 12 внутренних PHP-файлов и главный entrypoint переименованы; основной файл — `codematrix-b2b.php` |
| PHP-классы | 12 собственных классов переведены на `CodeMatrixB2B_*`; старые имена сохранены через условные `class_alias` |
| PHP-методы | По 23 собственным PHP-файлам исходно инвентаризировано 330 методов; после последнего пакета — 510 declarations. 174 исходных public legacy methods переведены на имена без префикса с сохранением всех 174 старых имён как deprecated wrappers; два private methods также переименованы. Premium/third-party compatibility wrappers сохраняются до отдельного решения об их удалении. |
| PHP-константы | Внутренние обращения переведены на `CODEMATRIX_B2B_DIR` и `CODEMATRIX_B2B_VERSION`; legacy aliases сохранены |
| PHP-функции | `b2bking_limit_groups_number_text()` переведена на `codematrix_b2b_limit_groups_number_text()`; старое имя сохранено как guarded wrapper. `b2bking()` остаётся compatibility accessor для `codematrix_b2b_get_instance()` |
| PHP accessor | 113 внутренних вызовов переведены на `codematrix_b2b_get_instance()`; `b2bking()` оставлена как совместимая wrapper-функция |
| Text Domain | 1 116 gettext-вызовов в 23 PHP-файлах переведены на `codematrix-b2b`; legacy domain/catalog fallback сохранён |
| POT | `languages/codematrix-b2b.pot` и `X-Poedit-WPHeader` синхронизированы с `codematrix-b2b.php` |
| CSS / DOM / JS | Статическая инвентаризация Core frontend завершена; переименованы 17 локальных JS-функций и 25 локальных переменных; 3 декабря синхронно переименована связка Rule Details metabox (ID, PHP callback, 6 CSS selectors) и localized notice object (11 JS consumers, legacy `b2bking_notice` сохранён как compatibility alias). Дополнительно восстановлен прежний общий JS global `b2bking` рядом с `codematrixB2B` и три legacy-селектора в `adminglobal.js`. Остальные legacy/Premium contracts сохраняются до проверки consumers. Последние восстановления подтверждены статически; runtime-проверка ещё требуется. Сводка — разделы 88–100 и последние дополнения `FRONTEND-NAMING-AUDIT.md`. |
| WordPress column keys | Существующие list-table keys рассматриваются как integration points; решения по конкретным ключам описаны в frontend-аудите |
| Options/meta/transients | По 23 PHP-файлам инвентаризировано 1 284 storage API calls и 270 динамических key arguments; read/write/delete cross-reference и контекстная трассировка выполнены, остаётся lifecycle/uninstall parity review (см. `STORAGE-KEY-CROSS-REFERENCE.md`) |
| WordPress/WooCommerce hooks | 117 уникальных literal hook identifiers инвентаризированы; имена сохранены как public integration contracts (раздел 42) |
| CPT / roles / routes | Три активных CPT slugs и WordPress role prefixes сохранены; shortcode/REST/rewrite/cron registrations не обнаружены (разделы 40, 45) |
| Runtime-проверки | Главный entrypoint: активация и деактивация успешно проверены пользователем на реальном WordPress/WooCommerce стенде; остальные runtime-сценарии ещё не проверены |

### Незавершённые системные этапы

1. **PHP methods:** инвентаризация 330 исходных методов завершена. На текущем `main` — 510 declarations; 174 legacy public method names доступны через deprecated wrappers, а реализации переведены на имена без продуктового префикса. Все внутренние callback/call-site references обновлены. Старые wrappers не удалять до отдельной Premium/third-party compatibility review.
2. **Storage identifiers:** read/write/delete cross-reference и контекстная трассировка 270 динамических key arguments выполнены и вынесены в `STORAGE-KEY-CROSS-REFERENCE.md`. Осталось проверить lifecycle parity: сопоставить ключи, создаваемые activation/runtime, с `uninstall.php`, а также подтвердить намеренные read-only/write-only семейства. Существующие database keys сохранять; миграцию не начинать без отдельного решения.
3. **Premium/third-party compatibility:** проверить legacy class aliases, global wrappers, localized objects, script/style handles, list-table keys и отложенные frontend selectors там, где доступны соответствующие consumers.
4. **Runtime-проверки:** активация и деактивация после переименования главного entrypoint проверены пользователем; остаются админские таблицы, регистрацию, checkout, переводы и email на WordPress/WooCommerce стенде.

**Важно:** текстовый поиск по префиксу `b2bking` не является критерием для замены. Legacy-имена, являющиеся API, storage, WordPress-generated или vendor identifiers, сохраняются до отдельного решения.

## 1. Правила чтения таблицы

- «Текущее имя» — фактический идентификатор в исходнике.
- «Целевое имя» — механически ожидаемое имя по проектному стандарту; это ещё не разрешение на массовую замену.
- Для методов классов сначала проверяем внешние вызовы, callbacks и сериализованные/хранимые ссылки.
- Vendor-код, публичные API и точки интеграции отмечаются отдельно и не переименовываются автоматически.

## 2. PHP-классы: первичная таблица соответствий

| Файл | Текущий класс | Целевой класс по стандарту | Статус |
|---|---|---|---|
| `admin/class-b2bking-admin.php` | `B2bkingcore_Admin` | `CodeMatrixB2B_Admin` | Внутренний класс; проверить все ссылки |
| `admin/class-b2bking-settings.php` | `B2bkingcore_Settings` | `CodeMatrixB2B_Settings` | Внутренний класс; проверить все ссылки |
| `includes/class-b2bking-activator.php` | `B2bkingcore_Activator` | `CodeMatrixB2B_Activator` | Проверить регистрацию активации |
| `includes/class-b2bking-dashboard-stats.php` | `B2bking_Dashboard_Stats` | `CodeMatrixB2B_Dashboard_Stats` | Проверить все ссылки; имя выбивается из общего legacy-шаблона |
| `includes/class-b2bking-global-helper.php` | `B2bking_Globalhelpercore` | `CodeMatrixB2B_GlobalHelper` | Проверить все ссылки и статические вызовы |
| `includes/class-b2bking.php` | `B2bkingcore` | `CodeMatrixB2B` | Центральный класс; высокий риск при переименовании |
| `public/class-b2bking-dynamic-rules.php` | `B2bkingcore_Dynamic_Rules` | `CodeMatrixB2B_Dynamic_Rules` | Проверить все ссылки |
| `public/class-b2bking-public.php` | `B2bkingcore_Public` | `CodeMatrixB2B_Public` | Проверить все ссылки |

**Решение по стилю PHP-классов:** используем префикс `CodeMatrixB2B_` без подчёркивания между `CodeMatrix` и `B2B`. Для основного класса допустимо имя `CodeMatrixB2B` без суффикса.

## 3. PHP-функции: обнаруженные семейства

| Текущий шаблон / пример | Целевой шаблон | Область | Примечание |
|---|---|---|---|
| `b2bkingcore_activate()` | `codematrix_b2b_activate()` | Главный файл | Проверить callbacks WordPress |
| `b2bkingcore_load_language()` | `codematrix_b2b_load_textdomain()` | Главный файл | Целевое имя уточнить вместе с реализацией загрузки переводов |
| `b2bkingcore_run()` | `codematrix_b2b_run()` | Главный файл | Проверить точки вызова |
| `b2bking()` | `codematrix_b2b()` | Главный файл | Проверить внешнее использование |
| `b2bking_register_post_type_*` | `codematrix_b2b_register_post_type_*` | Admin | Функции/методы регистрации CPT; сверить с реальными callbacks |
| `b2bking_dynamic_rule_*` | `codematrix_b2b_dynamic_rule_*` | Public | Внутренние методы/обработчики; проверить вызовы |

В исходнике также обнаружены многочисленные методы с префиксами `b2bking_`, слитными вариантами `b2bking...` и смешанными legacy-префиксами. Полный список функций и методов будет добавлен после инвентаризации всех PHP-файлов.

## 4. Файлы, проверенные на первом проходе (исторический baseline)

| Файл | Классов найдено | Методов/функций найдено | Примечание |
|---|---:|---:|---|
| `b2bking.php` | 0 | 5 | Главный файл плагина |
| `admin/class-b2bking-admin.php` | 1 | 105 | Административная логика |
| `admin/class-b2bking-settings.php` | 1 | 10 | Настройки |
| `includes/class-b2bking-activator.php` | 1 | 2 | Активация |
| `includes/class-b2bking-dashboard-stats.php` | 1 | 19 | Статистика |
| `includes/class-b2bking-global-helper.php` | 1 | 101 | Общие методы |
| `includes/class-b2bking.php` | 1 | 46 | Центральная логика |
| `public/class-b2bking-dynamic-rules.php` | 1 | 10 | Динамические правила |
| `public/class-b2bking-public.php` | 1 | 18 | Публичная часть |

Подсчёт сделан по объявлениям классов и конструкциям `function name(` в перечисленных файлах. Это не количество уникальных идентификаторов во всём репозитории и не полный аудит.

## 5. Первоначальный перечень областей аудита

| Область | Что собрать | Статус |
|---|---|---|
| CPT и taxonomy | Имена, длина, места регистрации и использования | Ожидает инвентаризации |
| Hooks / filters | Имя, тип, callback, публичность | Ожидает инвентаризации |
| AJAX | Action name, обработчик, nonce | Ожидает инвентаризации |
| REST API | Namespace, routes, методы | Ожидает инвентаризации |
| Shortcodes | Теги и callbacks | Ожидает инвентаризации |
| Хранение данных | Options, meta, transients, таблицы БД | Ожидает инвентаризации |
| JavaScript | Globals, localized objects, handles | Следующий этап после файлов и CSS |
| CSS / DOM | Classes, IDs, custom properties | Следующий этап после файлов |
| Переводы | Text domain, POT/PO/MO | Ожидает инвентаризации |
| Файлы и vendor | Имена, лицензии, внешние библиотеки | Ожидает инвентаризации |

## 6. Ограничения первичной инвентаризации (исторические)

1. На момент первичной инвентаризации исходный код не переименовывался; последующие изменения описаны в дальнейших разделах.
2. Целевые имена в таблицах — проектные соответствия, а не подтверждение безопасности переименования.
3. До изменения каждого семейства идентификаторов нужно найти все объявления, вызовы, динамические ссылки, callbacks и внешние интеграции.
4. Нельзя переименовывать сторонние библиотеки и vendor-части только из-за совпадения строки `b2bking`.


## 7. Первоначально согласованная последовательность переименования

Этот порядок описывает первоначальный план. Он уточнялся по мере согласования и выполнения этапов; фактические результаты и текущие ограничения приведены в последующих разделах.

| Этап | Работы | Обязательные проверки |
|---|---|---|
| 1. PHP-файлы плагина | Переименовать внутренние PHP-файлы и обновить пути `require/include`; главный файл плагина оставить на отдельный шаг | Все подключения разрешаются, плагин активируется, нет PHP fatal |
| 2. CSS + разметка + JavaScript | Инвентаризировать зависимости, затем переименовывать согласованными связками: CSS-файлы и селекторы, PHP/HTML-разметку, DOM-классы и ID, JS-файлы, селекторы, handles и локализованные объекты | Enqueue paths, PHP-шаблоны, JS-селекторы и обработчики, зависимости и порядок загрузки, AJAX/nonce, визуальная проверка и консоль браузера |
| 3. PHP-идентификаторы | Отдельно переименовать классы, функции и внутренние методы | Все вызовы, callbacks, динамические ссылки и сторонние интеграции |
| 4. Внешние точки и данные | Отдельно рассмотреть hooks, AJAX actions, REST, shortcodes, CPT, options/meta и другие хранимые ключи | Совместимость и миграции данных |

### 7.1. Правила для CSS, разметки и JavaScript

- Сначала собираем карту CSS/JS-файлов, PHP-шаблонов и HTML-разметки, точек подключения и связей между селекторами и DOM.
- Не переименовываем CSS, разметку и JS последовательно как независимые слои. Работаем связками в пределах одного компонента или функционального блока.
- Для каждой связки заранее составляем таблицу старое имя → новое имя и фиксируем все места использования.
- В одной связке согласованно меняем CSS-классы/ID, соответствующую PHP/HTML-разметку и JS-селекторы. При необходимости в эту же связку включаем CSS custom properties, обработчики событий и data-атрибуты.
- Имена CSS/JS-файлов и script/style handles можно переименовывать отдельным небольшим коммитом только после проверки всех путей загрузки.
- JavaScript handles и localized object names меняются согласованно с PHP-кодом, который регистрирует ресурсы и передаёт данные скриптам.
- Не переименовываем автоматически сторонние библиотеки, минифицированные vendor-файлы и их публичные API.
- После каждой связки проверяем загрузку ресурсов, состояние DOM, работу событий и AJAX, PHP/JS-консоль и визуальное отображение на тестовом стенде.



## 8. Первый проход переименования PHP-файлов

**Статус:** переименование выполнено и успешно проверено пользователем на тестовом стенде.

| Было | Стало |
|---|---|
| `admin/class-b2bking-admin.php` | `admin/class-codematrix-b2b-admin.php` |
| `admin/class-b2bking-settings.php` | `admin/class-codematrix-b2b-settings.php` |
| `includes/class-b2bking-activator.php` | `includes/class-codematrix-b2b-activator.php` |
| `includes/class-b2bking-dashboard-stats.php` | `includes/class-codematrix-b2b-dashboard-stats.php` |
| `includes/class-b2bking-global-helper.php` | `includes/class-codematrix-b2b-global-helper.php` |
| `includes/class-b2bking.php` | `includes/class-codematrix-b2b.php` |
| `public/class-b2bking-dynamic-rules.php` | `public/class-codematrix-b2b-dynamic-rules.php` |
| `public/class-b2bking-public.php` | `public/class-codematrix-b2b-public.php` |
| `includes/emails/class-b2bking-new-customer-email.php` | `includes/emails/class-codematrix-b2b-new-customer-email.php` |
| `includes/emails/class-b2bking-new-customer-requires-approval-email.php` | `includes/emails/class-codematrix-b2b-new-customer-requires-approval-email.php` |
| `includes/emails/class-b2bking-new-message-email.php` | `includes/emails/class-codematrix-b2b-new-message-email.php` |
| `includes/emails/class-b2bking-your-account-approved-email.php` | `includes/emails/class-codematrix-b2b-your-account-approved-email.php` |

Вместе с переименованием обновлены все найденные в PHP-исходниках прямые ссылки на эти пути: главный файл плагина, административный класс, активатор, global helper, центральный класс и публичный класс.

**Не менялись:** содержимое PHP-логики, имена PHP-классов и методов, главный файл `b2bking.php`, text domain, CSS/JS и сторонние библиотеки. Пути email-шаблонов также оставлены без изменений.

Пользователь подтвердил, что после обновления файлов плагин работает. Первый этап принят. Подробный перечень тестов и отдельные результаты по каждому сценарию не фиксировались.


## 9. Уточнение порядка CSS / разметки / JavaScript

Пользователь уточнил, что CSS, разметка и JavaScript должны обновляться совместно, поскольку их идентификаторы и селекторы взаимосвязаны. Поэтому они составляют **единый этап**, а не три независимых последовательных этапа.

Рабочий цикл для каждого компонента или функционального блока:

1. Найти CSS/JS-файлы, PHP-шаблоны и места генерации HTML-разметки.
2. Собрать все связанные классы, ID, data-атрибуты, селекторы, обработчики и точки подключения.
3. Подготовить таблицу старых и новых имён.
4. В согласованном изменении обновить разметку, CSS и JS вместе.
5. Проверить отображение и поведение компонента на стенде.
6. Только после успешной проверки переходить к следующему компоненту.

Таким образом, переименование CSS-селектора без одновременного обновления разметки и JavaScript-селекторов не допускается.


## 10. Связанный аудит frontend-слоя

Подробная карта CSS-файлов, разметки, JavaScript, enqueue handles и первичных групп компонентов вынесена в [FRONTEND-NAMING-AUDIT.md](FRONTEND-NAMING-AUDIT.md). CSS, разметка и JavaScript рассматриваются как единый связанный слой.


## 11. Результат первого frontend-компонента

Переименование связки экрана настроек (CSS + PHP-разметка + JavaScript) завершено и подтверждено пользователем на тестовом стенде. Подробная таблица изменений и ограничения приведены в [FRONTEND-NAMING-AUDIT.md](FRONTEND-NAMING-AUDIT.md). Следующие компоненты переименовываются отдельными связками.


## 12. Результат второй frontend-связки: CRM-карточка

Переименование CSS-классов, DOM ID, PHP-разметки и JavaScript-селекторов CRM-карточки выполнено и подтверждено пользователем на тестовом стенде. Связка принята. Состав изменений, сохранённые AJAX actions и user meta keys, а также проверочный перечень описаны в [FRONTEND-NAMING-AUDIT.md](FRONTEND-NAMING-AUDIT.md).


## 13. Третья frontend-связка: административные уведомления

Переименована часть постоянных административных уведомлений: девять CSS/DOM-классов, PHP-разметка, JS-селекторы, файл скрипта и его enqueue handle. Статические проверки пройдены; пользователь подтвердил отображение одного уведомления и сохранение закрытия после обновления страницы. Остальные типы уведомлений не проверялись. AJAX actions, nonce, локализованный объект и user meta keys сохранены. Два legacy-селектора без найденной в репозитории разметки и отдельное onboarding-уведомление оставлены без изменений. Подробная карта и список проверок приведены в [FRONTEND-NAMING-AUDIT.md](FRONTEND-NAMING-AUDIT.md).


## 14. Результат четвёртой frontend-связки: способы оплаты и доставки группы

Переименованы восемь собственных CSS/DOM-классов в PHP-разметке, CSS и JavaScript. Сохранены ID метабокса, PHP callback, имена/ID полей хранения настроек и серверные контракты. Статические проверки выполнены, пользователь подтвердил успешную функциональную проверку на тестовом стенде. Связка принята. Подробности приведены в `FRONTEND-NAMING-AUDIT.md`.


## 15. Пятая frontend-связка: настройки роли регистрации

Переименованы CSS-классы метабокса Registration Roles в PHP-разметке и CSS; селектор поля Approval required обновлён в JavaScript. Сохранены CPT slug, ID метабокса, POST-поля, post meta keys и callbacks. Один JS-селектор автоматического контейнера, для которого нет соответствующей разметки, оставлен без изменений. Подробная таблица, границы и тестовый сценарий приведены в `FRONTEND-NAMING-AUDIT.md`.


## 16. Шестая frontend-связка: редактор полей регистрации

Переименованы 44 собственных класса интерфейса (42 класса со стилями и 2 дополнительных класса разметки) редактора полей регистрации в PHP-разметке, CSS и связанных JS-селекторах. CPT slug, метабоксы, POST-ключи, post meta, callbacks и серверные интеграции сохранены. Подробная таблица и сценарий проверки приведены в `FRONTEND-NAMING-AUDIT.md`.


## 17. Седьмая frontend-связка: административная панель Dashboard

Переименованы 16 уникальных идентификаторов интерфейса Dashboard в PHP-разметке, CSS и JS-селекторах. Общие с Reports контейнеры и серверные контракты оставлены без изменений. Пользователь подтвердил успешную функциональную проверку. Подробности — в `FRONTEND-NAMING-AUDIT.md`.


## 18. Восьмая frontend-связка: административная страница Reports

Переименованы собственные CSS/DOM-классы и ID страницы Reports в PHP-разметке, CSS и связанных JS-селекторах. Общие контейнеры Dashboard/Reports, совместно используемые классы показателей и серверные контракты сохранены. Таблица переименований и сценарий проверки приведены в `FRONTEND-NAMING-AUDIT.md`.


## 19. Девятая frontend-связка: таблица Customers

Переименованы собственные DOM ID и CSS-классы таблицы клиентов, панели инструментов и динамических элементов управления DataTables в PHP, CSS и JS. CRM Hub, серверные AJAX/WordPress contracts, DataTables API-классы и внешние интеграционные имена сохранены. Пользователь подтвердил успешную функциональную проверку. Подробности — в `FRONTEND-NAMING-AUDIT.md`.

## 20. Десятая frontend-связка: обзорная страница Groups

Переименованы собственные CSS-классы и DOM ID карточек обзорной страницы Groups, а также связанные JS-обработчики. Пользователь подтвердил успешную функциональную проверку. CPT slug, ссылки на подразделы, PHP callback, метаполя и настройки сохранены. Подробности и сценарий проверки — в `FRONTEND-NAMING-AUDIT.md`.

## 21. Одиннадцатая frontend-связка: редактор Rules

Переименованы собственные CSS-классы редактора правил, wrapper ID полей и селекторы динамических условий в PHP, CSS и JS. CPT slug, callbacks, form field IDs/names, POST-параметры, post meta и серверные контракты сохранены. Пользователь подтвердил успешную функциональную проверку редактора Rules. Связка принята; подробности — в `FRONTEND-NAMING-AUDIT.md`.


## 22. Двенадцатая frontend-связка: пользователи в редакторе Groups

Переименованы два собственных CSS-класса ссылок и элементов пользователей в метабоксе **Users in this group**. Общие wrapper ID/классы, используемые также интерфейсом категорий товаров, и серверная логика сохранены. Функциональная проверка ожидается. Подробности — в `FRONTEND-NAMING-AUDIT.md`.

## 23. Миграция Text Domain собственного кода

**Статус:** статическая миграция завершена; runtime-проверки на WordPress/WooCommerce стенде ещё не выполнены.

Собственные gettext-вызовы и заголовок плагина переведены на согласованный домен `codematrix-b2b`. Для legacy/Pro-компонентов сохранена загрузка старого домена `b2bking` и fallback на старые MO-каталоги. Подробная таблица файлов, количество переводимых вызовов, POT и ограничения приведены в разделе 79 документа [FRONTEND-NAMING-AUDIT.md](FRONTEND-NAMING-AUDIT.md).

### Границы миграции

- Переведены 1 116 gettext-вызовов в 23 PHP-файлах; контрольный проход не выявил остаточных gettext-вызовов собственного кода со старым доменом.
- Создан `languages/codematrix-b2b.pot`; старый POT удалён.
- Сохранены старый домен для legacy/Pro, fallback на старые MO-файлы, Settings API slugs, options/meta, POST names, CPT/menu slugs, AJAX actions, hooks, WooCommerce email registration keys и внешние URL.
- Главный entrypoint остаётся `b2bking.php`; поэтому `X-Poedit-WPHeader` в POT пока ссылается на него.
- В репозитории нет PO/MO-каталогов; POT обновлён на базе прежнего шаблона, но не пересоздан extraction-инструментом.

### Что ещё проверить на стенде

1. Загрузку нового `codematrix-b2b` каталога при наличии соответствующего MO.
2. Fallback на legacy `b2bking-<locale>.mo`, если нового каталога нет.
3. Переключение locale и загрузку переводов WooCommerce email.
4. Отсутствие конфликтов при одновременной работе Core и внешнего Pro/legacy-компонента.

Миграция Text Domain не означает завершение общего переименования B2BKing: имена файлов, PHP API, frontend-идентификаторы, данные и внешние интеграционные контракты имеют отдельные этапы и проверки.

## 24. Аудит главного entrypoint и упаковки плагина

**Статус:** аудит выполнен; переименование entrypoint отложено до согласования упаковки и install slug.

### Текущее состояние

- Главный файл в корне: `b2bking.php`.
- Заголовок уже содержит `Plugin Name: CodeMatrix B2B for WooCommerce`, `Text Domain: codematrix-b2b` и `Domain Path: /languages`.
- Bootstrap использует `__FILE__`, `plugin_dir_path()` и `register_activation_hook(__FILE__, ...)`; прямых внутренних include/require ссылок на имя `b2bking.php` в bootstrap нет.
- В `languages/codematrix-b2b.pot` заголовок `X-Poedit-WPHeader` всё ещё ссылается на `b2bking.php`; ссылки на этот файл в source references POT также отражают текущее имя.
- `readme.txt` по-прежнему содержит исходные B2BKing Plugin Name, маркетинговые тексты, ссылки и метаданные WebWizards. Это не простая замена имени файла: содержание требует отдельной продуктовой и лицензионной редакции с сохранением обязательных авторских и лицензионных уведомлений.
- В текущем дереве репозитория не обнаружены packaging/release workflow, `.distignore`, `.gitignore` или отдельная конфигурация сборки ZIP.
- GitHub repository называется `codematrix-b2b-wp-woocommerce`, тогда как согласованный install slug — `codematrix-b2b`. Название репозитория само по себе не задаёт корректную папку внутри установочного ZIP.

### Зависимости и ограничения

1. Переименование `b2bking.php` в `codematrix-b2b.php` требует обновить `X-Poedit-WPHeader` и проверить POT source references.
2. Установочный пакет должен содержать каталог `codematrix-b2b/` и главный файл `codematrix-b2b.php`; текущий репозиторий не содержит механизма, который гарантирует такую структуру.
3. При смене main plugin file WordPress может воспринимать установленный плагин как другой plugin basename. Нужен отдельный план обновления уже установленной сборки и сохранения активации/настроек.
4. Старый B2BKing Pro/legacy-компонент может проверять константы и plugin identity внешнего плагина; эти проверки не переименовывать вместе с собственным entrypoint.
5. Содержимое `readme.txt`, исходные author/copyright/license notices и ссылки требуют отдельной проверки происхождения и лицензии; автоматическая замена бренда запрещена.

### Решение

Не переименовывать главный файл изолированно. Сначала определить и реализовать воспроизводимую структуру release package с каталогом `codematrix-b2b/`, затем одним согласованным этапом обновить entrypoint, POT header/source references и документацию, сохранив предусмотренную совместимость.

Runtime-обновление существующей установки и сценарии установки/обновления должны быть проверены на WordPress стенде до публикации ZIP.

## 25. Инвентаризация методов PHP-классов

Повторно прочитаны объявления методов во всех 12 собственных PHP-классах текущей ветки `main` (8 основных классов и 4 WooCommerce email-класса).

### Количественный результат

| Файл | Всего методов | Методы с legacy-префиксом `b2bking` |
|---|---:|---:|
| `admin/class-codematrix-b2b-admin.php` | 105 | 95 |
| `admin/class-codematrix-b2b-settings.php` | 10 | 8 |
| `includes/class-codematrix-b2b-activator.php` | 2 | 1 |
| `includes/class-codematrix-b2b-dashboard-stats.php` | 19 | 0 |
| `includes/class-codematrix-b2b-global-helper.php` | 101 | 3 |
| `includes/class-codematrix-b2b.php` | 46 | 44 |
| `public/class-codematrix-b2b-dynamic-rules.php` | 10 | 10 |
| `public/class-codematrix-b2b-public.php` | 18 | 16 |
| Четыре WooCommerce email-класса | 20 | 0 |
| **Итого** | **331** | **177** |

### Важное различие

Эти 177 имён — методы классов, а не глобальные PHP-функции. Согласованный раздел 2 `NAMING-STANDARD.md` задаёт правило для глобальных функций `codematrix_b2b_*`, но отдельно не устанавливает обязательный шаблон для имён методов.

Большая часть методов используется как callbacks WordPress/WooCommerce hooks, внутренних вызовов и обработчиков. Одно только наличие префикса `b2bking` не доказывает, что метод следует переименовать. Переименование метода без полной карты callback registration и внешних вызовов может нарушить работу Core/Pro интеграций.

### Решение

- Не переименовывать 177 методов автоматически.
- Считать метод-нейминг отдельным вопросом, пока стандарт явно не задаёт для него правило.
- Сохранять существующие имена методов при переименовании классов: class aliases обеспечивают совместимость старого имени класса, а прежние методы остаются доступны.
- Если в будущем будет принято отдельное решение о методах, сначала разделить их на внутренние, hook callbacks и потенциально публичные методы; затем проверить все вызовы и совместимость с внешним Pro/legacy-кодом.

Этот раздел фиксирует инвентаризацию объявлений, а не утверждает, что каждый метод прошёл полный аудит внешних потребителей. PHP lint и runtime-проверки в этом проходе не запускались.

## 26. Первичная инвентаризация WordPress/WooCommerce hooks и AJAX

Проведён статический подсчёт вызовов регистрации и вызова hooks в 12 собственных PHP-классах.

### Количественный результат

| Конструкция | Вхождений с именами `b2bking*` | Уникальных имён |
|---|---:|---:|
| `add_action()` | 40 | 40 |
| Из них `wp_ajax_*` | 35 | 35 |
| `add_filter()` | 3 | 3 |
| `do_action()` | 8 | 6 |
| `apply_filters()` | 155 | 67 |
| `add_shortcode()` | 0 | 0 |
| `register_rest_route()` | 0 | 0 |

Это подсчёт статических вызовов в 12 классах, а не доказательство отсутствия динамически регистрируемых hooks в остальных файлах.

### AJAX actions

В текущем Core зарегистрированы следующие 35 AJAX actions:

```text
wp_ajax_b2bking_admin_customers_ajax
wp_ajax_b2bking_b2c_special_group_save_settings
wp_ajax_b2bking_clear_rules_caches
wp_ajax_b2bking_crm_download_file
wp_ajax_b2bking_crm_panel
wp_ajax_b2bking_crm_remove_file
wp_ajax_b2bking_crm_save_notes
wp_ajax_b2bking_crm_upload_file
wp_ajax_b2bking_disable_ajax_loading
wp_ajax_b2bking_dismiss_activate_woocommerce_admin_notice
wp_ajax_b2bking_dismiss_conversations_howto_admin_notice
wp_ajax_b2bking_dismiss_customers_howto_admin_notice
wp_ajax_b2bking_dismiss_fields_howto_admin_notice
wp_ajax_b2bking_dismiss_groups_howto_admin_notice
wp_ajax_b2bking_dismiss_groupsrules_howto_admin_notice
wp_ajax_b2bking_dismiss_offers_howto_admin_notice
wp_ajax_b2bking_dismiss_onboarding_admin_notice
wp_ajax_b2bking_dismiss_quotefields_howto_admin_notice
wp_ajax_b2bking_dismiss_review_admin_notice
wp_ajax_b2bking_dismiss_review_admin_notice_temporary
wp_ajax_b2bking_dismiss_roles_howto_admin_notice
wp_ajax_b2bking_dismiss_rules_howto_admin_notice
wp_ajax_b2bking_get_page_content
wp_ajax_b2bking_logged_out_special_group_save_settings
wp_ajax_b2bking_refresh_dashboard_data
wp_ajax_b2bking_reports_get_data
wp_ajax_b2bking_save_posts_per_page
wp_ajax_b2bking_update_sort_menu_order
wp_ajax_b2bkingapproveuser
wp_ajax_b2bkingchangefield
wp_ajax_b2bkingchangefieldrequired
wp_ajax_b2bkingrejectuser
wp_ajax_b2bkingsavefieldlabel
wp_ajax_b2bkingsavefieldplaceholder
wp_ajax_b2bkingupdateuserdata
```

В этих 12 классах не обнаружено регистраций `wp_ajax_nopriv_*`. AJAX actions — внешние серверные контракты; их нельзя переименовывать обычной заменой префикса. При отдельной миграции потребуется временно регистрировать старые и новые action names на совместимых обработчиках, сохраняя nonce и проверку прав.

Семь слитных Core callback methods (save field label/placeholder, approve/reject user, update user data, change field/required) уже переименованы; их существующие `wp_ajax_*` action strings оставлены без изменений. Новые callback method names зарегистрированы синхронно, старые public method names сохранены wrappers.

### Filters и actions

- 67 уникальных имён `b2bking_*` используются в `apply_filters()`.
- 6 уникальных имён `b2bking_*` используются в `do_action()`.
- Среди `add_filter()` есть WordPress List Table registration hooks; среди `add_action()` — AJAX actions, уведомления и callbacks вывода колонок.

Это публичные точки расширения для тем, плагинов и B2BKing Pro. Сохранить их текущие имена до отдельного compatibility plan. Внутренние callbacks можно переименовывать только при полном обновлении регистрации и вызовов, не меняя сам hook name.

### Решение

В этом проходе hooks/AJAX не изменялись. Результат фиксирует масштаб legacy API и подтверждает, что оставшиеся имена `b2bking_*` нельзя считать просто внутренними CSS/DOM идентификаторами. Следующий этап — составить отдельную таблицу API contracts и определить, какие из них должны оставаться legacy навсегда, а для каких можно ввести новые CodeMatrix aliases.

## 27. Инвентаризация Custom Post Types

В 12 собственных PHP-классах найдены шесть вызовов `register_post_type()` с legacy slug. Дополнительно проверены объявления методов регистрации и их привязка к `init`.

### Найденные CPT и фактическая регистрация в Core

| CPT slug | Длина | Метод регистрации | Привязка к `init` в текущем Core |
|---|---:|---|---|
| `b2bking_custom_role` | 19 | `b2bking_register_post_type_custom_role()` | Да |
| `b2bking_custom_field` | 20 | `b2bking_register_post_type_custom_field()` | Нет |
| `b2bking_group` | 13 | `b2bking_register_post_type_customer_groups()` | Да |
| `b2bking_rule` | 12 | `b2bking_register_post_type_dynamic_rules()` | Да |
| `b2bking_offer` | 13 | `b2bking_register_post_type_offer()` | Нет |
| `b2bking_conversation` | 20 | `b2bking_register_post_type_conversation()` | Нет |

Таким образом, в проверенном Core-классе явно подключены к `init` три CPT: Registration Roles, Groups и Rules. Методы регистрации Custom Fields, Offers и Conversations присутствуют, но в текущем классе не привязаны к `init`; считать эти три CPT активными только по наличию вызова `register_post_type()` внутри неиспользуемого метода нельзя. Они могут относиться к Pro/legacy-функциональности или оставшемуся коду; требуется отдельное выяснение.

### Taxonomies и custom post statuses

В этих 12 классах статических вызовов `register_taxonomy()` и `register_post_status()` не найдено. Это результат сканирования указанных классов, а не окончательное утверждение об отсутствии динамической регистрации во всём проекте.

### Целевые имена

Согласованный стандарт предусматривает короткий префикс `cdmx_b2b_` для CPT с учётом лимита WordPress. В стандарте приведены кандидаты `cdmx_b2b_role`, `cdmx_b2b_field`, `cdmx_b2b_group`, `cdmx_b2b_rule`, `cdmx_b2b_offer` и `cdmx_b2b_chat`. Имя `cdmx_b2b_chat` остаётся условным до подтверждения, что сущность Conversations действительно должна называться Chat.

### Решение

CPT slugs не переименовывались. Даже для трёх активных CPT это не локальные UI-идентификаторы: они используются WordPress для хранения записей и связаны с запросами, capabilities, admin screens, meta, меню, REST exposure и внешними расширениями. Потребуется отдельная миграция записей и compatibility plan. Для трёх методов регистрации без `init` сначала нужно установить, являются ли они намеренно неактивными/Pro-only, прежде чем включать их в план миграции.

## 28. Первичная инвентаризация option, meta и transient keys

Проведён статический подсчёт обращений к данным в 12 собственных PHP-классах и `uninstall.php`. Считались только строковые ключи, переданные непосредственно в вызовы WordPress API; динамические конкатенации и ключи, получаемые из переменных, требуют отдельной карты.

### Количественный результат

| Хранилище | Вызовов с legacy-ключами | Уникальных статических ключей/префиксов |
|---|---:|---:|
| Options | 241 | 93 |
| Post meta | 484 | 85 |
| User meta | 296 | 45 |
| Transients | 125 | 17 |

Многие значения в списках являются префиксами динамических ключей, например `b2bking_group_`, `b2bking_user_`, `b2bking_regular_price_user_`, `b2bking_discount_everywhere_`. Они формируют семейства ключей с ID пользователя, товара, группы или правила. Число уникальных строк не равно числу фактических записей в БД.

### Примеры семейств данных

- Options: настройки регистрации, checkout, платежей/доставки, лицензии, dashboard, cache flags и настройки отдельных интеграций.
- Post meta: параметры групп и ролей, правила скидок/налогов, поля регистрации, цены и количества для групп/пользователей, видимость товаров.
- User meta: B2B/B2C статус, группа, approval, parent/subaccount, VAT, CRM notes/files, кредитный баланс и состояние уведомлений.
- Transients: кэши правил, скидок, hidden price, налогового освобождения и глобальных данных.

### Критичный участок: uninstall.php

При выключенной настройке сохранения данных `b2bking_keepdata_setting` (default — `1`) текущий uninstall-код:

1. Удаляет все option names по SQL-шаблону `LIKE '%b2bking%'`.
2. Безусловно удаляет записи шести post types: `b2bking_custom_role`, `b2bking_custom_field`, `b2bking_group`, `b2bking_rule`, `b2bking_offer`, `b2bking_conversation`.
3. Удаляет все user meta keys по `LIKE '%b2bking%'`.
4. Удаляет все post meta keys по `LIKE '%b2bking%'`.

Широкие шаблоны могут затрагивать не только данные Core, но и данные внешнего Pro/legacy-компонента или других расширений, использующих тот же префикс. Фильтр `b2bking_keepdata_uninstall` позволяет внешнему коду влиять на режим сохранения данных.

### Решение

- Ни один option/meta/transient key в этом проходе не переименовывался.
- Нельзя выполнять замену префикса в storage keys обычным поиском и заменой.
- Для каждого семейства требуется old → new mapping, проверка сериализованных структур, повторного запуска миграции и чтения новых значений до удаления старых.
- Uninstall cleanup требует отдельного решения: ограничить удаление данными, принадлежащими CodeMatrix Core, и не затрагивать внешние Pro/legacy keys без явного решения о совместимости.
- Список шести post types в uninstall должен быть сверён с фактически зарегистрированными Core/Pro сущностями; три метода регистрации в текущем Core не привязаны к `init`, см. раздел 27.

**Ограничение:** это первичный статический подсчёт вызовов в собственных PHP-классах и uninstall script. Полная инвентаризация динамически формируемых ключей, SQL-запросов, custom tables и runtime-содержимого БД ещё не выполнена.

## 29. Первичная проверка custom database tables и прямого SQL

В пяти центральных файлах (`admin/class-codematrix-b2b-admin.php`, activator, Global Helper, Core и `uninstall.php`) проверены `CREATE TABLE`, `dbDelta()`, обращения к `$wpdb->prefix` и прямые SQL-вызовы.

### Результат

- В проверенных файлах не найдено `CREATE TABLE` или `dbDelta()`.
- Обнаруженные `$wpdb->prefix` references указывают на стандартную таблицу WordPress `posts`, а не на собственную таблицу плагина.
- Прямые SQL-вызовы используют стандартные таблицы WordPress `options`, `posts`, `usermeta` и `postmeta`.
- В admin/Core-коде несколько раз выполняется очистка transient options по шаблону `%transient_b2bking%`.
- В `uninstall.php` отдельного удаления custom database tables нет.

### Решение

На текущем этапе собственные таблицы БД не обнаружены в пяти проверенных центральных файлах; это не заменяет окончательную проверку всех PHP-источников и runtime database schema. Перед релизом нужно подтвердить отсутствие дополнительных таблиц на тестовой установке и убедиться, что очистка transient options не затрагивает внешние компоненты.

## 30. Углублённый аудит uninstall: фактическая область удаления

**Дата:** 3 декабря 2026 года.  
**Проверка:** uninstall.php и все 22 PHP-файла репозитория; дополнительно сверены регистрации всех шести CPT и официальный default для WordPress get_posts().

### Условие запуска destructive cleanup

- `b2bking_keepdata_setting` читается только в `uninstall.php`; поиска по всем остальным 22 PHP-файлам не выявили регистрации этой настройки, UI-поля или другого места управления.
- Fallback при отсутствии option равен `1`, то есть по умолчанию данные сохраняются.
- Фильтр `b2bking_keepdata_uninstall` также встречается только в `uninstall.php` и позволяет внешнему коду изменить решение о сохранении данных.
- Следствие: в текущей CodeMatrix B2B admin UI отдельного переключателя очистки данных не обнаружено. Удаляющая ветка запускается, только если опция ранее была записана как false/0 либо внешний filter возвращает false.

### Точная область destructive cleanup

Если `$keep_data_setting` ложен, скрипт:

1. Удаляет все записи `wp_options`, у которых `option_name LIKE '%b2bking%'`. Шаблон с wildcard с обеих сторон шире простого префикса `b2bking_` и может захватить ключи сторонних компонентов, если подстрока встречается в середине имени.
2. Перечисляет шесть post types: `b2bking_custom_role`, `b2bking_custom_field`, `b2bking_group`, `b2bking_rule`, `b2bking_offer`, `b2bking_conversation`; затем выполняет `wp_delete_post($id, true)` для найденных записей.
3. Удаляет все user meta с `meta_key LIKE '%b2bking%'`.
4. Удаляет все post meta с `meta_key LIKE '%b2bking%'`.

### Несоответствие списка CPT фактической регистрации Core

В `admin/class-codematrix-b2b-admin.php` найдены определения регистрации всех шести CPT, но только три метода подключены к `init`:

| CPT | Метод | Подключение к `init` |
|---|---|---|
| `b2bking_custom_role` | `b2bking_register_post_type_custom_role()` | Да |
| `b2bking_group` | `b2bking_register_post_type_customer_groups()` | Да |
| `b2bking_rule` | `b2bking_register_post_type_dynamic_rules()` | Да |
| `b2bking_custom_field` | `b2bking_register_post_type_custom_field()` | Нет |
| `b2bking_offer` | `b2bking_register_post_type_offer()` | Нет |
| `b2bking_conversation` | `b2bking_register_post_type_conversation()` | Нет |

Uninstall всё равно удаляет все шесть типов. Три последних метода существуют, но в проверенном Core-конструкторе не подключены к `init`; это требует выяснить их фактическое назначение в legacy/Pro-сценарии перед удалением соответствующих записей.

### Дефект неполного удаления записей по статусам

Вызов `get_posts()` в uninstall задаёт `post_type` и `numberposts => -1`, но не задаёт `post_status`. WordPress `get_posts()` при пустом `post_status` устанавливает `publish` по умолчанию ([Developer Reference](https://developer.wordpress.org/reference/functions/get_posts/)). Значит, draft/pending/private и другие неопубликованные записи не попадут в цикл `wp_delete_post()`. При этом следующий SQL-запрос удаляет совпадающие `postmeta` без фильтра по post ID, в том числе метаданные таких оставшихся записей. Это может оставить CPT posts без их данных.

Дополнительно `numberposts => -1` загружает весь выбранный набор записей в память одним вызовом; на крупных базах это создаёт риск чрезмерного потребления памяти во время удаления.

### Риски и решение

- Широкие wildcard-запросы могут задеть Pro/legacy-компоненты и любые сторонние расширения, чьи option/meta keys содержат `b2bking`.
- Без дополнительного подтверждения нельзя считать все шесть CPT Core-owned: три метода регистрации не подключены к `init`, а shared CPT могут содержать данные расширений.
- Текущая реализация удаления неполна по post statuses, но при этом слишком широка по meta keys.
- **В этом аудите `uninstall.php` не менялся.** Не заменять wildcard на неполный allowlist и не удалять CPT наугад: сначала требуется карта владения каждым storage family/CPT и решение, какие записи должны переживать удаление Core при наличии Pro/legacy.
- Следующий безопасный шаг: составить allowlist Core-owned options, post meta, user meta и transient prefixes с отдельной отметкой shared/Pro/integration; после этого определить удаляемые CPT и алгоритм пакетного удаления по всем нужным статусам.
- Перед выпуском проверять удаление на копии базы в четырёх сценариях: Core-only, Core + Pro/legacy, Core + внешние интеграции, а также записи CPT с `publish`, `draft`, `pending`, `private` и `trash` статусами.

**Текущий безопасный режим:** если option отсутствует, uninstall сохраняет данные благодаря fallback `1`. Существующий legacy filter hook оставлен без изменений.

## 31. Первичная проверка release packaging

**Дата:** 3 декабря 2026 года.  
**Статус:** исключения для дистрибутива зафиксированы; воспроизводимая сборка и публичный readme ещё не готовы.

### Текущее состояние репозитория

- В дереве `main` — 210 файлов. Runtime-каталоги: `admin/`, `includes/`, `public/`, `languages/`; в корне — plugin entrypoint, `uninstall.php` и WordPress `readme.txt`.
- Не обнаружены `.distignore`, `.gitignore`, `composer.json`, `package.json`, каталог tests, workflow/CI-конфигурация или скрипт сборки release ZIP.
- Внутренняя документация находится в `docs/`, разработческий `README.md` описывает исходную базу, историю и правила работы; оба файла не должны попадать в установленный плагин.
- Вложенные runtime-библиотеки и их license files внутри `includes/assets/lib/` должны сохраняться в дистрибутиве; нельзя исключать каталоги `includes/assets` целиком.

### Добавлен `.distignore`

В корне создан `.distignore` для исключения:

- `.git`, `.github`, `.gitignore`, самого `.distignore`;
- `docs/` и `README.md`;
- будущих `tests/`, `coverage/`, `dist/` и `node_modules/`.

Правило не исключает `readme.txt`, PHP, `admin/`, `includes/`, `public/`, `languages/`, изображения, шрифты и vendor-библиотеки, необходимые во время работы плагина.

Формат `.distignore` соответствует механизму WP-CLI `wp dist-archive`, который формирует ZIP на основе файла исключений (см. [официальную документацию](https://developer.wordpress.org/cli/commands/dist-archive/)). Само наличие `.distignore` не создаёт архив и не заменяет сборку каталога plugin slug.

### Entry point и каталог установки

- Согласованный install slug: `codematrix-b2b`; целевой главный файл по NAMING-STANDARD: `codematrix-b2b.php`.
- Текущий source entrypoint всё ещё `b2bking.php`. В bootstrap используются `__FILE__`, `plugin_dir_path(__FILE__)` и `register_activation_hook(__FILE__)`; прямых include/require ссылок на имя файла в bootstrap не обнаружено.
- В POT header остаётся `X-Poedit-WPHeader: b2bking.php`; при переименовании его необходимо обновить в том же пакете.
- Переименование должно выполняться не изолированно, а при формировании установленного каталога `codematrix-b2b/`, с обновлением POT и проверкой plugin basename/activation lifecycle.

### Блокеры публичного архива

1. Plugin header уже называет продукт `CodeMatrix B2B for WooCommerce`, но `Plugin URI`, Description, Author и Author URI всё ещё указывают на B2BKing/WebWizards.
2. `readme.txt` сохраняет заголовок B2BKing, исходные маркетинговые утверждения (рейтинги, количество установок/магазинов, рекламные формулировки), vendor demo/docs/premium links и исходные author/contributor metadata. Нельзя отгружать его как готовый CodeMatrix public readme без редакционной и правовой проверки. Обязательные attribution/copyright/license notices нельзя удалять механической заменой бренда.
3. `Version`/`Stable tag` в текущем entrypoint/readme равны `5.2.80`; release version должна быть утверждена и синхронизирована с архивом. Константа `CODEMATRIX_B2B_VERSION` содержит `v5.2.80` и должна быть проверена отдельно как runtime/cache identifier, а не автоматически заменена.
4. Ни workflow, ни локальный build script не создают папку `codematrix-b2b/` и архив. `.distignore` решает только исключение файлов.

### Решение и следующий этап

- `.distignore` создан как подготовительный шаг; архив в этом коммите не собирался.
- Не переписывать `readme.txt`, author metadata и copyright notices без отдельной проверки происхождения/лицензии и согласования публичного позиционирования.
- Следующий технический этап упаковки: создать воспроизводимый build script, который собирает runtime-файлы в `codematrix-b2b/`, переносит главный файл в `codematrix-b2b.php`, обновляет POT header и формирует ZIP; до включения исходного `readme.txt` в публичный архив сначала подготовить его CodeMatrix-редакцию.
- После сборки проверить содержимое архива, установку как нового плагина, активацию, обновление и деактивацию на тестовом WordPress/WooCommerce стенде.


## 32. Инвентаризация legacy-нейминга методов основных PHP-классов

**Дата:** 3 декабря 2026 года.  
**Статус:** статический аудит объявлений методов; код не изменялся.

После завершения безопасного DOM scope следующий участок нейминга — методы собственных PHP-классов. Проверены объявления методов в пяти основных файлах текущей `main`:

- `admin/class-codematrix-b2b-admin.php`;
- `includes/class-codematrix-b2b-global-helper.php`;
- `includes/class-codematrix-b2b.php`;
- `public/class-codematrix-b2b-public.php`;
- `public/class-codematrix-b2b-dynamic-rules.php`.

### Количественный результат

| Файл | Всего объявлений методов | Методы с legacy-префиксом `b2bking` | Остальные имена |
|---|---:|---:|---:|
| `admin/class-codematrix-b2b-admin.php` | 105 | 95 | 10 |
| `includes/class-codematrix-b2b-global-helper.php` | 101 | 3 | 98 |
| `includes/class-codematrix-b2b.php` | 46 | 44 | 2 |
| `public/class-codematrix-b2b-public.php` | 18 | 16 | 2 |
| `public/class-codematrix-b2b-dynamic-rules.php` | 10 | 10 | 0 |
| **Итого** | **280** | **168** | **112** |

### Примеры legacy-методов

- Admin: `b2bking_register_post_type_custom_role()`, `b2bking_save_rules_metaboxes()`, `b2bking_dashboard_page_content()`;
- Core: `b2bking_crm_panel_ajax()`, `b2bkingapproveuser()`, `b2bking_update_sort_menu_order()`;
- Public: `b2bking_check_user_approval_on_login()`, `b2bking_custom_registration_fields()`;
- Dynamic Rules: `b2bking_dynamic_rule_cart_discount()` и связанные методы расчёта.

### Важное различие

Эти 168 объявлений — методы классов, а не 168 глобальных PHP-функций. Их нельзя автоматически переименовывать по правилу `codematrix_b2b_` для глобальных функций. Методы передаются в WordPress/WooCommerce callbacks, используются через `array($this, 'method')`/`array(ClassName::class, 'method')`, вызываются внутри классов и могут быть доступны стороннему Pro/legacy-коду через публичные классы и callback API.

Согласованный `NAMING-STANDARD.md` подробно задаёт нейминг глобальных функций, классов, констант и интеграционных точек, но пока не содержит отдельного правила для имён методов классов. До уточнения правила и полной карты callback/call-site не менять эти методы массово. Внутренние методы, публичные callback methods и методы, потенциально вызываемые внешним кодом, должны быть разделены.

### Следующий безопасный шаг

1. Отдельно определить целевой стиль имён методов класса, не смешивая его с правилом глобальных функций.
2. Для каждого legacy-метода проследить регистрацию hooks/filters/AJAX callbacks, внутренние вызовы и динамические вызовы.
3. Отметить методы, являющиеся callback/integration points, и определить совместимость для Pro/legacy.
4. После утверждения правила подготовить таблицу old → new и выполнять переименование пакетами с обновлением всех call sites.

**Ограничения:** подсчитаны объявления методов в пяти основных классах; это не полный подсчёт всех ссылок на методы и не инвентаризация методов в email/activator/dashboard stats вспомогательных классах. Runtime-проверки не выполнялись. Изменений кода нет.


## 33. Разделение глобальной функции и методов Admin-класса

**Дата:** 3 декабря 2026 года.  
**Статус:** статическая проверка callback-связей; код не изменялся.

Уточнён результат раздела 32 для `admin/class-codematrix-b2b-admin.php`: простой поиск объявлений `function` ошибочно объединяет методы класса и одну условно объявляемую глобальную функцию.

### Глобальная функция

Внутри callback `plugins_loaded` условно объявляется глобальная функция `b2bking_limit_groups_number_text()` (строка 34 текущего файла). Она регистрируется как callback фильтра `enter_title_here` строкой 50. Это не метод `CodeMatrixB2B_Admin`, хотя объявление находится текстуально внутри конструктора/callback-кода класса.

По стандарту глобальных функций целевое имя должно быть `codematrix_b2b_limit_groups_number_text()`. Однако перед переименованием необходимо проверить collision/compatibility: объявление выполняется только при наличии WooCommerce и отсутствии класса `B2bking`, а старое имя может быть предоставлено legacy/Pro-компонентом. Нужна условная wrapper-совместимость без повторного объявления уже существующей функции.

### Методы класса и callbacks

- В `CodeMatrixB2B_Admin` обнаружено 94 метода с именами, начинающимися с `b2bking` (одно из 95 объявлений из раздела 32 — указанная глобальная функция).
- У 69 из этих 94 методов найдены строковые ссылки в том же PHP-файле; это callback references, включая WordPress actions/filters, metabox callbacks и callbacks страниц меню.
- У части методов есть несколько регистраций: например, `b2bking_show_user_meta_profile()` подключён к трём user-profile hooks, а `b2bking_save_user_meta_customer_group()` — к трём hooks сохранения профиля/регистрации.
- Callback-имена методов хранятся как строки в `array($this, 'method_name')`; переименование объявления без синхронного изменения регистрации приводит к неработающему callback.
- В файле также есть методы без префикса `b2bking`, например `load_global_admin_resources()`, `load_admin_resources()`, `additional_product_pricing_option_fields()` и `save_variation_settings_fields()`. Часть из них также зарегистрирована как callbacks. Их нельзя считать ошибочными только по отсутствию префикса: согласованное правило для методов класса зафиксировано позднее в разделе 34.

### Решение

1. Раздел 32 трактовать как инвентаризацию объявлений методов, а не как список глобальных функций.
2. Глобальную `b2bking_limit_groups_number_text()` учитывать отдельно в карте глобальных функций и проверять на конфликт с Pro/legacy перед миграцией.
3. На момент этого раздела методы `CodeMatrixB2B_Admin` не переименовывались. Правило для методов класса впоследствии утверждено (раздел 34); до переименования всё ещё требуется построить полную карту callbacks/call sites, включая ссылки из других файлов и динамические вызовы.
4. Не менять имена WordPress hooks (`enter_title_here`, `init`, `save_post` и т. п.) при переименовании callback method: это идентификаторы платформы, а не имена методов.

**Ограничения:** точная карта строковых ссылок построена для `admin/class-codematrix-b2b-admin.php`; проверены ссылки на 95 legacy-объявлений в этом файле. Полный поиск внешних вызовов из остальных PHP-файлов и Premium/legacy не завершён. Runtime-проверки не выполнялись.

## 34. Согласование стандарта именования методов классов

**Дата:** 3 декабря 2026 года.  
**Статус:** правило согласовано и внесено в `docs/NAMING-STANDARD.md`; массовое переименование методов ещё не выполнялось.

По согласованию принято единое правило: собственные методы классов CodeMatrix именуются в `snake_case` без префиксов `b2bking_` и `codematrix_b2b_`. Продуктовая принадлежность метода определяется классом, например `CodeMatrixB2B_Admin::save_rule()`, поэтому повторять префикс продукта в каждом имени метода не требуется.

### Как применять правило

- Стиль имени одинаков для public, protected, private и static methods.
- Private-методы после полного поиска call sites являются первыми кандидатами на безопасное переименование.
- Protected-методы требуют проверки наследования и возможных внешних наследников.
- Public-методы требуют проверки внешних вызовов, Premium/legacy, динамических вызовов и callback-регистраций; сам модификатор `public` ещё не доказывает, что метод является поддерживаемым внешним API.
- WordPress/WooCommerce callback methods можно переименовывать только вместе со всеми регистрациями и ссылками. Названия самих платформенных hooks/actions/filters сохраняются.
- Контракты интерфейсов, traits, родительских классов и переопределённых методов сохраняются согласованно; магические методы PHP не переименовываются.
- Vendor-код не приводится к стандарту автоматически.
- Для подтверждённых внешних API и потребителей Premium/legacy старое имя сохраняется либо обеспечивается совместимый адаптер после проверки конкретного контракта.

### Применение к инвентаризации разделов 32–33

1. Число 168 в разделе 32 означает количество объявлений методов с legacy-префиксом в пяти проверенных классах, а не число готовых к механической замене методов.
2. В том же аудите обнаружено 112 объявлений без префикса; это не основание переименовывать их — целевой стиль уже соответствует принятому правилу, если имя выражает назначение метода.
3. Глобальная функция `b2bking_limit_groups_number_text()` из раздела 33 не относится к методам и подчиняется правилу глобальных функций: целевое имя `codematrix_b2b_limit_groups_number_text()`, с отдельной проверкой конфликта и совместимости.
4. Следующий этап — полная карта объявлений и ссылок по всем собственным PHP-файлам: visibility, static/non-static, интерфейсы/traits/наследование, hooks/callbacks, динамические вызовы и внешние потребители. После этого формируется таблица old → new; код переименовывается согласованными пакетами.

**Ограничения:** это согласование правила и документации. Оно не означает, что все 168 методов уже классифицированы или что кодовые изменения выполнены. Runtime-проверки не проводились.


## 35. Полная инвентаризация PHP method declarations по Core

**Дата:** 3 декабря 2026 года.  
**Scope:** все 23 собственных PHP-файла текущего `main`; vendor-код исключён.  
**Статус:** карта объявлений завершена; 176 legacy names — baseline до private renames в разделе 38; текущий остаток — 174. Cross-reference/API classification продолжается.

### 1. Состав PHP-классов

В собственном Core найдено 12 объявлений классов:

- `CodeMatrixB2B_Admin`;
- `CodeMatrixB2B_Settings`;
- `CodeMatrixB2B_Activator`;
- `CodeMatrixB2B_Dashboard_Stats`;
- `CodeMatrixB2B_GlobalHelper`;
- `CodeMatrixB2B_Core`;
- четыре класса email, наследующие `WC_Email`;
- `CodeMatrixB2B_Dynamic_Rules`;
- `CodeMatrixB2B_Public`.

Объявлений собственных interfaces, traits и enums в проверенных PHP-файлах не найдено.

### 2. Сводка методов

| Класс | Всего методов | С legacy-префиксом `b2bking` |
|---|---:|---:|
| `CodeMatrixB2B_Admin` | 104 | 94 |
| `CodeMatrixB2B_Settings` | 10 | 8 |
| `CodeMatrixB2B_Activator` | 2 | 1 |
| `CodeMatrixB2B_Dashboard_Stats` | 19 | 0 |
| `CodeMatrixB2B_GlobalHelper` | 101 | 3 |
| `CodeMatrixB2B_Core` | 46 | 44 |
| Четыре email-класса | 20 | 0 |
| `CodeMatrixB2B_Dynamic_Rules` | 10 | 10 |
| `CodeMatrixB2B_Public` | 18 | 16 |
| **Всего** | **330** | **176** |

Из 330 методов 310 имеют public visibility (включая методы без явного модификатора, для которых PHP использует public), 20 — private, protected-методов не найдено. Обнаружено 143 static methods и 7 magic methods; magic methods не переименовывать.

Из 176 методов с legacy-префиксом 174 имеют public visibility и два являются private:

- `CodeMatrixB2B_Admin::b2bking_is_welcome_page()`;
- `CodeMatrixB2B_Activator::b2bking_set_welcome_redirect_state()`.

Эти два private methods — кандидаты на внутреннее переименование после проверки всех call sites. Остальные 174 нельзя считать безопасными только по факту нахождения в собственном классе: среди них callbacks, static integrations и потенциальные внешние contracts.

### 3. Отдельные глобальные функции

В `b2bking.php` найдено семь глобальных функций: шесть уже соответствуют префиксу `codematrix_b2b_*`, а `b2bking()` является сохранённой legacy wrapper-функцией.

В `admin/class-codematrix-b2b-admin.php` дополнительно объявляется условная глобальная функция `b2bking_limit_groups_number_text()` внутри callback на `plugins_loaded`. Это не метод класса и не входит в 330 методов. Её целевое имя — `codematrix_b2b_limit_groups_number_text()`; перед миграцией требуется проверка collision и совместимости с Premium/legacy.

### 4. Что эта инвентаризация не утверждает

- 176 legacy method names не равны 176 безопасным переименованиям.
- Public methods требуют проверки WordPress/WooCommerce hooks, string callbacks, прямых вызовов, внешних consumers, Premium/legacy и динамических callable.
- Methods, реализующие interface/parent/trait contracts, должны переименовываться только согласованно; в текущем Core собственных interfaces/traits не обнаружено, но email-классы наследуют `WC_Email`.
- Имена самих WordPress/WooCommerce hooks/actions/filters не менять вместе с callback method names.
- Magic methods и vendor methods не переименовывать.

### 5. Следующий шаг

Построить полную cross-reference map для 176 legacy methods: объявления, видимость/static, прямые вызовы, callbacks, hooks, динамические вызовы, наследование и внешние/Pro references. После этого сформировать old → new / keep / compatibility adapter таблицу. До завершения карты код методов не менять.


## 36. Первичная cross-reference map legacy PHP methods

**Дата:** 3 декабря 2026 года.  
**Статус:** baseline cross-reference карта составлена до private renames в разделе 38; внешняя/Premium compatibility ещё не установлена. Код в рамках этого раздела не менялся.

### 1. Callback и call-site сводка

| Класс | Legacy methods | Внутренние связи |
|---|---:|---|
| `CodeMatrixB2B_Admin` | 94 | 69 методов участвуют в 74 callback registrations: 40 `add_action`, 8 `add_filter`, 14 `add_meta_box`, 11 `add_submenu_page` и один callback через переменную для `add_menu_page`; 2 метода имеют direct calls, 3 — static call references; 20 не имеют обычных same-file call/callback references |
| `CodeMatrixB2B_Settings` | 8 | 7 участвуют в WordPress Settings API callbacks/description calls; 1 helper используется внутри разметки |
| `CodeMatrixB2B_Activator` | 1 | Private static helper вызывается из activation flow |
| `CodeMatrixB2B_GlobalHelper` | 3 | Один helper используется из Core/Public/Dynamic Rules; два не имеют найденных Core call sites |
| `CodeMatrixB2B_Core` | 44 | 41 методов участвуют в 50 hook registrations: 35 `wp_ajax_*` и 15 WooCommerce/email actions/filters; 3 используются как внутренние helpers |
| `CodeMatrixB2B_Dynamic_Rules` | 10 | 8 имеют references из Core/Public; 2 не имеют найденных Core PHP references |
| `CodeMatrixB2B_Public` | 16 | 15 методов участвуют в 24 registrations: 9 `add_action` и 15 `add_filter`; 1 helper имеет два прямых вызова |
| **Всего** | **176** | Категории требуют дальнейшей проверки внешнего API/Premium |

### 2. Подробности по ключевым классам

**CodeMatrixB2B_Admin**

- Из 94 legacy methods 69 передаются как callbacks через `array($this, 'method')`.
- Два метода имеют прямые вызовы: `b2bking_calculate_rule_numbers_database()` и private `b2bking_is_welcome_page()`.
- Три static methods имеют ссылки из класса: `b2bking_display_modules_cards()`, `b2bking_render_crm_panel()`, `b2bking_get_dashboard_data()`.
- Из 20 методов без обычных same-file references один — `b2bking_tools_page_content()` — вызывается из `CodeMatrixB2B_Core`; ещё 19 не имеют найденных Core PHP references. Это не доказывает отсутствие Premium/legacy consumers.

19 методов без найденных Core references:

`b2bking_register_post_type_custom_field`, `b2bking_custom_field_metaboxes`, `b2bking_save_custom_field_metaboxes`, `b2bking_add_columns_custom_field_menu`, `b2bking_columns_custom_field_data`, `b2bking_register_post_type_offer`, `b2bking_offers_metaboxes`, `b2bking_save_offers_metaboxes`, `b2bking_register_post_type_conversation`, `b2bking_conversations_metaboxes`, `b2bking_save_conversations_metaboxes`, `b2bking_add_columns_offer_menu`, `b2bking_columns_offer_data`, `b2bking_hide_offer_post`, `b2bking_add_columns_conversation_menu`, `b2bking_offers_page_content`, `b2bking_fields_page_content`, `b2bking_conversations_page_content`, `b2bking_onboarding_notification`.

#### Уточнение: Custom Registration Field methods

**Проверка:** повторно просмотрены весь конструктор `CodeMatrixB2B_Admin`, определения семи методов и все 23 собственных PHP-файла.

| Метод | Найденная связь в Core | Статус |
|---|---|---|
| `b2bking_register_post_type_custom_field()` | Только declaration; нет вызова и регистрации на `init` | Неактивный в Core registrar |
| `b2bking_custom_field_metaboxes()` | Только declaration; нет регистрации на `add_meta_boxes` | Неактивный в Core registrar |
| `b2bking_custom_field_settings_metabox_content()` | Передаётся callback в `add_meta_box()` внутри `b2bking_custom_field_metaboxes()` | Связан с неактивным registrar |
| `b2bking_custom_field_billing_connection_metabox_content()` | Передаётся callback в `add_meta_box()` внутри `b2bking_custom_field_metaboxes()` | Связан с неактивным registrar |
| `b2bking_save_custom_field_metaboxes()` | Только declaration; нет регистрации на `save_post` | Неактивный в Core handler |
| `b2bking_add_columns_custom_field_menu()` | Только declaration; нет регистрации на `manage_b2bking_custom_field_posts_columns` | Неактивный в Core filter |
| `b2bking_columns_custom_field_data()` | Только declaration; нет регистрации на `manage_b2bking_custom_field_posts_custom_column` | Неактивный в Core handler |

Это не означает, что Custom Registration Fields отсутствуют в продукте. В `CodeMatrixB2B_Public` присутствуют активные WooCommerce registration/checkout hooks и обработчики сохранения пользовательских полей; код читает записи CPT `b2bking_custom_field`. В `CodeMatrixB2B_Core` также есть обработчики AJAX для изменения label/placeholder и сохранения значений пользовательских полей. Следовательно, Core содержит consumers этой модели данных, но не подключает перечисленные Admin CPT/metabox/list-table callbacks.

Два renderer methods имеют references только из `b2bking_custom_field_metaboxes()`; сам metabox registrar не подключён. Остальные пять методов не имеют найденных внутренних вызовов или callback registrations. Внешний Premium-код может предоставлять CPT и Admin UI; его исходников в репозитории нет, поэтому это нельзя подтвердить только по Core.

**Решение по неймингу:** все семь методов оставить без изменений до Premium/third-party compatibility review. Не добавлять регистрации и не включать CPT самостоятельно в рамках naming pass: это уже изменение функциональности и распределения ответственности Core/Pro. Не менять CPT slug, post meta keys, user meta keys, AJAX action names и registration field contracts. Для двух renderer methods учитывать внутреннюю callback-связь при любом будущем переименовании.


**CodeMatrixB2B_Core**

- Найдено 50 hook registrations для 41 callback method; семь слитных legacy method names уже переведены на CodeMatrix names, а старые public names сохранены wrappers.
- Среди них 35 `wp_ajax_*` registrations и 15 WooCommerce/email actions/filters.
- Три direct helpers переименованы: `b2bking_get_edit_post_type_page()` → `get_edit_post_type_page()`, `b2bking_user_is_in_list()` → `user_is_in_list()`, `b2bking_is_login_page()` → `is_login_page()`. Старые public names сохранены wrappers.
- AJAX hook names являются отдельными integration contracts; их нельзя переименовывать вместе с callback method names автоматически.

**CodeMatrixB2B_Public**

15 из 16 public methods зарегистрированы через WordPress/WooCommerce callbacks. `user_is_in_list()` используется двумя прямыми вызовами; прежнее `b2bking_user_is_in_list()` сохранено как wrapper. Callback registrations синхронизированы; старые public names доступны через wrappers.

**CodeMatrixB2B_Dynamic_Rules**

Восемь активных public static Dynamic Rules methods переименованы; Core/Public hook registrations используют новые имена, а старые public names сохранены deprecated wrappers. `b2bking_dynamic_rule_hidden_price()` и `b2bking_dynamic_rule_hidden_price_disable_purchasable()` остаются без изменений: у них нет найденных Core/Public references, возможная связь с Premium/legacy остаётся неизвестной.

**CodeMatrixB2B_GlobalHelper**

`b2bking_wc_get_price_to_display()` используется внутри helper и из Core, Public и Dynamic Rules. `b2bking_has_taxonomy()` и `b2bking_clear_rules_caches()` не имеют найденных внешних Core call sites; оба метода сохраняются до проверки compatibility.

### 3. Решение и следующие действия

1. Не переименовывать public methods только на основании того, что их references найдены в собственном классе: класс может быть доступен через legacy class aliases и accessor `b2bking()`.
2. Для callback methods составить таблицу hook name → callback method → все registrations; hook names сохранять, если они являются WordPress/WooCommerce/Premium contracts.
3. Для methods без Core references проверить Premium/legacy source на соответствующем этапе; не удалять и не переименовывать их по одному отсутствию внутренних вызовов.
4. Private methods `CodeMatrixB2B_Admin::b2bking_is_welcome_page()` и `CodeMatrixB2B_Activator::b2bking_set_welcome_redirect_state()` остаются кандидатами на внутреннее переименование после финальной проверки всех call sites.
5. Следующим проходом построить полную таблицу method → declaration/visibility → callbacks/hooks → direct/dynamic calls → cross-file consumers → compatibility decision.

**Ограничение:** поиск покрывает собственные Core PHP-файлы. Исходники Premium и сторонних расширений не входят в репозиторий; их consumers пока неизвестны.


## 37. Проверка dynamic callable и method dispatch

**Дата:** 3 декабря 2026 года.  
**Scope:** все 23 собственных PHP-файла.  
**Статус:** статический поиск выполнен; динамический method dispatch в Core не обнаружен.

Проверены следующие формы:

- `$this->{$method}` и `$this->$method`;
- вызовы `call_user_func()` и `call_user_func_array()`;
- `forward_static_call()` и `forward_static_call_array()`;
- `is_callable()`;
- магические `__call()` и `__callStatic()`.

Совпадений в собственных PHP-файлах не найдено. Следовательно, на текущем Core source нет обнаруженных динамических method call sites, которые скрывали бы references к 176 legacy method names.

Это не исключает внешние вызовы через Premium/third-party code. В частности:

- `b2bking()` остаётся legacy wrapper-функцией, возвращающей экземпляр `CodeMatrixB2B_Core`;
- старые class names сохранены через conditional `class_alias`;
- поэтому public methods классов потенциально доступны внешним consumers, даже если их нет в Core cross-reference map.

**Решение:** текущая статическая карта callback/direct calls достаточна для следующего прохода по каждому классу, но не даёт основания массово переименовывать public methods без Premium compatibility review. Dynamic dispatch как отдельный источник скрытых Core references на текущем этапе исключён.


## 38. Переименование двух private PHP methods

**Дата:** 3 декабря 2026 года.  
**Статус:** выполнено в `main`; статическая проверка ссылок выполнена.

Переименованы два private methods, для которых проверены все собственные Core call sites:

| Класс | Было | Стало |
|---|---|---|
| `CodeMatrixB2B_Admin` | `b2bking_is_welcome_page()` | `is_welcome_page()` |
| `CodeMatrixB2B_Activator` | `b2bking_set_welcome_redirect_state()` | `set_welcome_redirect_state()` |

Для каждого метода найдено ровно два вхождения: declaration и внутренний вызов. Private visibility исключает обычные внешние вызовы; dynamic method dispatch в Core не найден (раздел 37).

**Статическая проверка:** старые имена отсутствуют в соответствующих файлах; новые declarations/calls присутствуют. Runtime-проверка не выполнялась.

**Коммиты:**
- `731063c6a179c2b897e6fd1fd13d59d6b149a3e8` — admin private method;
- `78f44606d5f36102abb1a0657a799efa48e898c9` — activator private method.

После этих изменений baseline из раздела 35 (176 legacy-prefixed method declarations) уменьшился на два: **174 legacy-prefixed methods остаются**. Текущий остаток по классам: Admin — 93, Settings — 8, GlobalHelper — 3, Core — 44, Dynamic Rules — 10, Public — 16, Activator — 0. Глобальная функция `b2bking_limit_groups_number_text()` и wrapper `b2bking()` учитываются отдельно и не входят в число методов.


## 39. Решение по оставшимся public legacy methods

**Дата:** 3 декабря 2026 года.  
**Статус:** зафиксирована compatibility boundary; код не менялся.

После переименования двух private methods все **174 оставшихся legacy-prefixed methods имеют public visibility**. Они распределены между Admin, Settings, GlobalHelper, Core, Dynamic Rules и Public.

В проекте сохранены:

- conditional class aliases для исходных B2BKing class names;
- глобальная функция `b2bking()`, возвращающая экземпляр `CodeMatrixB2B_Core`;
- WordPress/WooCommerce callback registrations, которые обращаются к этим public methods.

Это означает, что отсутствие внешнего вызова внутри 23 собственных PHP-файлов не доказывает, что метод не используется Premium или сторонними расширениями. В особенности методы Core доступны через legacy accessor, а public static methods — через legacy class aliases.

**Текущее решение:**

1. Не переименовывать оставшиеся 174 public methods массово.
2. Не удалять методы без внутренних Core references: они могут быть частью Premium/legacy contract.
3. Не создавать compatibility wrappers автоматически для всех 174 методов до понимания реальных внешних consumers.
4. Сначала завершить карту hooks/CPT/storage identifiers, затем на этапе Premium compatibility review установить реальные внешние вызовы и определить, где нужны adapters.
5. После Premium review подготовить конкретную таблицу: rename internally + legacy wrapper / keep as public API / remove only when proven unused.

Это не отказ от согласованного стандарта методов. Это временная фиксация внешней совместимости, чтобы не сломать Premium и сторонние интеграции ради формального переименования.


## 40. WordPress CPT и taxonomy identifiers

**Дата:** 3 декабря 2026 года.  
**Scope:** все 23 собственных PHP-файла.  
**Статус:** регистрационные точки найдены; slug compatibility классифицирована предварительно. Код не менялся.

### 1. Найденные register_post_type declarations

В `admin/class-codematrix-b2b-admin.php` найдены шесть вызовов `register_post_type()`:

| CPT slug | Метод-регистратор | Вызов метода из Core | Текущая классификация |
|---|---|---|---|
| `b2bking_custom_role` | `b2bking_register_post_type_custom_role()` | Да, callback на `init` | Активный Core CPT |
| `b2bking_group` | `b2bking_register_post_type_customer_groups()` | Да, callback на `init` | Активный Core CPT |
| `b2bking_rule` | `b2bking_register_post_type_dynamic_rules()` | Да, callback на `init` | Активный Core CPT |
| `b2bking_custom_field` | `b2bking_register_post_type_custom_field()` | Нет, Core reference не найден | Premium/legacy candidate |
| `b2bking_offer` | `b2bking_register_post_type_offer()` | Нет, Core reference не найден | Premium/legacy candidate |
| `b2bking_conversation` | `b2bking_register_post_type_conversation()` | Нет, Core reference не найден | Premium/legacy candidate |

В остальных 22 собственных PHP-файлах дополнительных вызовов `register_post_type()` не найдено. Вызовов `register_taxonomy()` по всем 23 PHP-файлам не найдено.

### 2. Решение

- Три активных CPT slugs являются WordPress database/query identifiers. Не переименовывать их в рамках method naming: это затронет существующие записи, запросы, capabilities, admin screens, rewrite rules и внешние интеграции.
- Три CPT, чьи методы-регистраторы не вызываются из Core, не объявлять активными и не удалять: они могут использоваться Premium/legacy code.
- Имена методов-регистраторов и сами CPT slugs рассматривать как разные категории: callback method можно менять только после compatibility map, CPT slug — только через отдельную миграцию данных и rewrite compatibility.


## 41. Первичный аудит WordPress storage identifiers

**Дата:** 3 декабря 2026 года.  
**Scope:** все 23 собственных PHP-файла.  
**Статус:** literal storage keys инвентаризированы; динамические ключи и полная карта чтения/записи требуют отдельного прохода. Код не менялся.

### 1. Проверенные API

Проверены literal arguments следующих WordPress API:

- Options: `get_option()`, `update_option()`, `add_option()`, `delete_option()`, `register_setting()`;
- Post/User/Term meta: `get_*_meta()`, `update_*_meta()`, `add_*_meta()`, `delete_*_meta()`;
- Transients: `get_transient()`, `set_transient()`, `delete_transient()`.

В собственных PHP-файлах обнаружено более 1 100 literal occurrences storage API calls с ключами `b2bking*`/ `codematrix*`. Дополнительно найдено 263 выражения, где ключ собирается динамически из префикса и ID/другого значения. Оба показателя включают повторные чтения/записи и не являются числом уникальных ключей.

### 2. Основные группы ключей

| Группа | Примеры |
|---|---|
| Plugin settings/options | `b2bking_plugin_status_setting`, `b2bking_registration_roles_dropdown_setting`, `b2bking_approval_required_all_users_setting`, `b2bking_registration_at_checkout_setting` |
| Rule meta/options | `b2bking_rule_what`, `b2bking_rule_howmuch`, `b2bking_rule_applies`, `b2bking_rule_who`, `b2bking_rule_conditions`, `b2bking_rule_discountname` |
| User meta | `b2bking_b2buser`, `b2bking_customergroup`, `b2bking_account_type`, `b2bking_account_parent`, `b2bking_account_approved`, `b2bking_user_credit_limit` |
| Group/product pricing | `b2bking_regular_product_price_group_`, `b2bking_sale_product_price_group_`, `b2bking_product_pricetiers_group_`, `b2bking_quantity_product_min_`, `b2bking_quantity_product_max_`, `b2bking_quantity_product_step_` |
| Custom fields/roles | `b2bking_custom_field_*`, `b2bking_custom_role_*`, `b2bking_registration_role` |
| CRM/conversations/offers | `b2bking_crm_notes`, `b2bking_crm_files`, `b2bking_conversation_*`, `b2bking_offer_*` |
| Rule caches/transients | `b2bking_hidden_price_*`, `b2bking_discount_everywhere_*`, `b2bking_category_discount_rules_*`, `b2bking_product_discount_rules_*`, `b2bking_multiselect_discount_rules_*` |
| Plugin lifecycle/cache | `b2bking_first_time_rules_database`, `b2bking_dynamic_rules_have_changed`, `b2bking_main_active`, `b2bking_account_endpoints_flushed` |

### 3. Dynamic key prefixes

Обнаружены literal prefixes, которые дополняются идентификаторами пользователя, группы, продукта, вариации или правила, например:

- `b2bking_regular_product_price_group_`;
- `b2bking_sale_product_price_group_`;
- `b2bking_product_pricetiers_group_`;
- `b2bking_quantity_product_min_`, `b2bking_quantity_product_max_`, `b2bking_quantity_product_step_`;
- `b2bking_hidden_price_`, `b2bking_hidden_price_parent_`;
- `b2bking_discount_everywhere_`, `b2bking_discount_everywhere_parent_`;
- `b2bking_user_`, `b2bking_group_`.

Эти prefixes являются частью фактических database keys. Поиск только полного literal значения пропускает их runtime-комбинации.

### 4. Решение

- Не переименовывать option/meta/transient keys в рамках обычного code naming.
- Считать существующие ключи database compatibility contracts.
- Не менять ключи, используемые WooCommerce, сторонними интеграциями или импортированными данными.
- Если в будущем потребуется миграция, отдельно подготовить migration map old key → new key, dual-read/dual-write period, one-time migration, rollback и проверку существующих записей.
- Следующий проход должен сопоставить каждый динамический prefix с местами формирования, чтения, записи и удаления; затем проверить uninstall cleanup.

**Ограничение:** текущий результат — literal scan по storage API, а не доказательство полного покрытия всех runtime keys. Динамические аргументы и concatenation требуют дополнительного анализа.


## 42. WordPress/WooCommerce hooks и custom extension points

**Дата:** 3 декабря 2026 года.  
**Scope:** все 23 собственных PHP-файла.  
**Статус:** статическая инвентаризация literal hook names выполнена; все legacy hook names сохранены. Код не менялся.

### 1. Объём

Вызовы и регистрации `add_action()`, `add_filter()`, `do_action()`, `apply_filters()`, а также related hook APIs проверены по всем собственным PHP-файлам.

- Найдено 207 literal occurrences hook APIs с именами, содержащими `b2bking` или `codematrix`.
- После объединения повторов — 117 уникальных hook identifiers.
- Новых собственных hook identifiers с префиксом `codematrix` в этом поиске не обнаружено.

В объём входят:

- WordPress AJAX hooks `wp_ajax_b2bking_*` и legacy variants без подчёркиваний;
- WordPress admin list-table hooks `manage_b2bking_*_posts_columns` и `manage_b2bking_*_posts_custom_column`;
- WooCommerce actions/filters, зарегистрированные на B2BKing callbacks;
- собственные extension hooks/filters `b2bking_*`;
- hooks для интеграций с другими продуктами, включая SalesKing.

### 2. Примеры custom extension hooks

- `b2bking_new_message`;
- `b2bking_account_approved_finish`;
- `b2bking_after_register_salesking_agent`;
- `b2bking_user_group_updated`;
- `b2bking_dashboard_after_sales_summary`;
- `b2bking_backend_capability_needed`;
- `b2bking_backend_registration_data_allow`;
- `b2bking_group_price_currency_symbol`;
- `b2bking_product_has_quote`;
- `b2bking_product_does_not_have_quote`;
- `b2bking_use_wp_roles`;
- `b2bking_keepdata_uninstall`.

### 3. Решение

- Hook names — отдельный public integration layer; не переименовывать их вместе с callback method names.
- При переименовании PHP callback менять только callback reference, оставляя исходный WordPress/WooCommerce hook string.
- Custom `do_action()` и `apply_filters()` names сохранять для обратной совместимости с темами, snippets, Premium и сторонними расширениями.
- Любое будущее переименование custom hook потребует отдельного compatibility plan: временно emit old+new hooks без двойного выполнения бизнес-логики либо сохранить старый hook как основной.
- Не создавать новые `codematrix_*` hooks без необходимости и отдельного решения о публичном API.

**Ограничение:** поиск охватывает literal hook names; динамически собранные hook names требуют отдельной проверки, хотя dynamic method dispatch в PHP не обнаружен.


## 43. Глобальные PHP-функции

**Дата:** 3 декабря 2026 года.  
**Scope:** все 23 собственных PHP-файла.  
**Статус:** глобальные declarations классифицированы; compatibility-sensitive functions сохранены. Код не менялся.

### 1. Entrypoint `b2bking.php`

В главном файле объявлено семь глобальных функций:

- `codematrix_b2b_activate()`;
- `codematrix_b2b_legacy_translation_catalog()`;
- `codematrix_b2b_load_language()`;
- `codematrix_b2b_run()`;
- `codematrix_b2b_get_instance()`;
- `codematrix_b2b_activate_notification()`;
- `b2bking()`.

Первые шесть соответствуют стандарту `codematrix_b2b_*`. `b2bking()` намеренно сохранена как legacy wrapper к `codematrix_b2b_get_instance()`; её удаление или переименование сломает внешний доступ к Core instance.

### 2. Условная функция в Admin

В `admin/class-codematrix-b2b-admin.php` внутри callback `plugins_loaded` условно объявляется глобальная функция:

- `b2bking_limit_groups_number_text()`.

Она регистрируется как callback фильтра `enter_title_here`. По стандарту целевое внутреннее имя — `codematrix_b2b_limit_groups_number_text()`, но старое имя может использоваться сторонним кодом для remove_filter/direct calls. До проверки внешних consumers функцию не переименовывать и не переобъявлять без проверки collision.

### 3. Итог

Других собственных глобальных named functions в проверенных PHP-файлах не обнаружено; остальные declarations относятся к методам классов или anonymous closures.

**Решение:** `b2bking()` оставить совместимым wrapper; `b2bking_limit_groups_number_text()` сохранить до отдельного compatibility decision. Глобальные function names не смешивать с PHP class method naming.


## 44. Полная карта legacy class_alias

**Дата:** 3 декабря 2026 года.  
**Scope:** все 12 собственных class files.  
**Статус:** alias declarations сверены; aliases сохраняются как compatibility layer. Код не менялся.

| Новый class | Legacy alias |
|---|---|
| `CodeMatrixB2B_Admin` | `B2bkingcore_Admin` |
| `CodeMatrixB2B_Settings` | `B2bkingcore_Settings` |
| `CodeMatrixB2B_Activator` | `B2bkingcore_Activator` |
| `CodeMatrixB2B_Dashboard_Stats` | `B2bking_Dashboard_Stats` |
| `CodeMatrixB2B_GlobalHelper` | `B2bking_Globalhelpercore` |
| `CodeMatrixB2B_Core` | `B2bkingcore` |
| `CodeMatrixB2B_Dynamic_Rules` | `B2bkingcore_Dynamic_Rules` |
| `CodeMatrixB2B_Public` | `B2bkingcore_Public` |
| `CodeMatrixB2B_New_Customer_Email` | `B2bkingcore_New_Customer_Email` |
| `CodeMatrixB2B_New_Customer_Requires_Approval_Email` | `B2bkingcore_New_Customer_Requires_Approval_Email` |
| `CodeMatrixB2B_New_Message_Email` | `B2bkingcore_New_Message_Email` |
| `CodeMatrixB2B_Your_Account_Approved_Email` | `B2bkingcore_Your_Account_Approved_Email` |

Все 12 aliases объявляются условно, чтобы не перезаписывать уже существующие class names. Legacy aliases делают public methods соответствующих классов потенциально доступными старым integrations. Поэтому class method rename должен отдельно учитывать старый alias, а не только новый CodeMatrix class name.


## 45. Остальные WordPress registration identifiers

**Дата:** 3 декабря 2026 года.  
**Scope:** все 23 собственных PHP-файла.  
**Статус:** static API inventory выполнена; custom role slugs сохранены.

Проверены вызовы:

- `add_shortcode()` / `remove_shortcode()`;
- `register_rest_route()`;
- `add_rewrite_endpoint()` / `add_rewrite_rule()`;
- `wp_schedule_event()`, `wp_schedule_single_event()`, `wp_next_scheduled()`;
- `register_post_status()`, `register_meta()`;
- `add_role()`, `remove_role()`, `add_cap()`, `remove_cap()`;
- activation/deactivation hooks.

В собственном Core не найдено shortcode registrations, REST routes, rewrite endpoints/rules, custom cron schedules или custom post statuses. Это означает, что отдельной миграции таких identifiers на текущем source не требуется.

### Custom WordPress roles

Найдены регистрации/удаления следующих role slugs:

- `b2bking_role_b2cuser`;
- динамический prefix `b2bking_role_` + role identifier.

Эти значения являются WordPress role keys, сохранёнными в базе и назначенными пользователям. Их нельзя переименовывать как обычные PHP identifiers; возможное изменение потребует отдельной role migration и обратной совместимости.

**Решение:** role slugs и любые capabilities, передаваемые при `add_role()`, сохранять. Отсутствующие shortcode/REST/rewrite/cron registrations не добавлять ради формального нейминга.


## 46. Синхронное переименование главного entrypoint

**Дата:** 3 декабря 2026 года.  
**Статус:** выполнено одним Git-коммитом в `main`; все связанные текстовые ссылки обновлены в том же commit tree.

| Элемент | Было | Стало |
|---|---|---|
| Главный файл плагина | `b2bking.php` | `codematrix-b2b.php` |
| WordPress plugin action links filter | `plugin_action_links_{$relativepath}/b2bking.php` | `plugin_action_links_{$relativepath}/codematrix-b2b.php` |
| POT WordPress header | `X-Poedit-WPHeader: b2bking.php` | `X-Poedit-WPHeader: codematrix-b2b.php` |
| POT source references | `b2bking.php:<line>` | `codematrix-b2b.php:<line>` |
| Project README and docs index | Старое имя entrypoint | Новое имя entrypoint и завершённый статус |

### Проверенная область ссылок

- Проверены все 23 собственных PHP-файла по дереву `main`; найдено одно прямое runtime-упоминание имени файла — WordPress plugin action links filter в Admin. Оно обновлено синхронно с переименованием.
- Проверены `README.md`, `docs/README.md`, `docs/NAMING-AUDIT.md` и `languages/codematrix-b2b.pot`; все актуальные ссылки на entrypoint и POT source references обновлены.
- В `.distignore` исключения для имени главного файла нет; release archive не зависит от явного списка entrypoint.
- В самом entrypoint нет прямых ссылок на собственное имя; загрузка классов использует `CODEMATRIX_B2B_DIR` и относительные пути.
- Activation hook продолжает регистрироваться через `__FILE__`, поэтому после rename WordPress получает новый корректный plugin file path. Отдельных deactivation/uninstall hook registrations в Core не обнаружено; `uninstall.php` остаётся на прежнем системном имени WordPress.

**Граница проверки:** GitHub code-search endpoint вернул пустой неполный индекс и не использовался как доказательство отсутствия ссылок. Проверка опирается на полный recursive Git tree, ручную проверку всех собственных PHP-файлов и точечных файлов документации/локализации. Runtime-проверка выполнена пользователем: актуальная версия с `codematrix-b2b.php` успешно обнаружена WordPress, активирована и деактивирована без ошибок. Проверка обновления уже существующей установки, админских таблиц, регистрации, checkout, переводов и email остаётся отдельной задачей.


## 47. Повторная cross-reference инвентаризация PHP methods

**Дата:** 3 декабря 2026 года.  
**Статус:** создан отдельный навигационный реестр всех 174 оставшихся public legacy methods по текущему `main`.

Реестр: [`PHP-METHOD-CROSS-REFERENCE.md`](PHP-METHOD-CROSS-REFERENCE.md).

Проверены declarations в 12 собственных class files. Подтверждено распределение: Admin — 93, Settings — 8, GlobalHelper — 3, Core — 44, Dynamic Rules — 10, Public — 16. Для каждого метода записаны visibility, строка объявления, все точные вхождения и файлы/строки, где они встречаются. Глобальные функции `b2bking()` и `b2bking_limit_groups_number_text()` в эти 174 метода не включены.

Дополнительно проверены остальные собственные PHP-файлы репозитория: email templates не содержат вызовов legacy class methods; в `admin/welcome/welcome-page.php` и `uninstall.php` есть legacy identifiers, но не найдено method-call syntax к этим 174 методам.

**Ограничение:** реестр — навигационная карта literal references, а не готовое решение о переименовании. Число вхождений не равно числу вызовов: callback registrations, hook contracts, прямые вызовы и внешние consumers должны классифицироваться по контексту. Premium/third-party исходники в репозитории отсутствуют; их использование остаётся неизвестным. До завершения этой проверки 174 public methods сохраняются без переименования.


## 48. Первичная read/write/delete cross-reference storage keys

**Дата:** 3 декабря 2026 года.  
**Статус:** создан отдельный реестр `docs/STORAGE-KEY-CROSS-REFERENCE.md` по всем 23 собственным PHP-файлам.

В этом проходе разобрано 1 284 вызова WordPress storage APIs. Выделено 270 динамических аргументов ключей: 269 в 12 основных class files и один дополнительный `$option->option_name` в uninstall. Это число call sites, а не уникальных ключей; методика и отличие от прежней оценки 263 expressions описаны в отдельном реестре.

Карта показывает общие семейства ключей, которые читаются/записываются/удаляются в нескольких классах: shipping/payment methods, group/product pricing, custom fields, discount/hidden-price transients. Найденный `wc_var_prices_` относится к WooCommerce и сохраняется без изменений.

**Остаток:** трассировка переменных `$meta_key`/`$key` и подобных до конкретных prefix values; сверка полного read/write/delete lifecycle и uninstall cleanup. Database keys не изменялись.


## 49. Контекстная трассировка динамических storage key arguments

**Дата:** 3 декабря 2026 года.  
**Статус:** переменные `$regular_key`, `$sale_key`, `$meta_key`, `$key`, `$prefix` и `$option->option_name` прослежены до источников и назначений; подробности добавлены в `docs/STORAGE-KEY-CROSS-REFERENCE.md`.

Подтверждено: `$regular_key`/`$sale_key` формируют plugin-owned user price meta; `$meta_key` в методах групп использует публичный filter `b2bking_group_key_name` и default `b2bking_customergroup`; `$prefix . 'user_roles'` относится к WordPress core; `$key` при копировании записи — произвольный meta key; `$option->option_name` — фактическое имя найденной option row.

**Обнаружено отдельное замечание по uninstall:** runtime использует две семьи termmeta — `b2bking_group_{group_id}` и `b2bking_category_users_textarea` (по всем 23 собственным PHP-файлам: 12 чтений и 4 записи, удалений не найдено), но `uninstall.php` явно очищает только options, posts, usermeta и postmeta. Удаление termmeta не реализовано/не подтверждено. Зафиксировано как отдельный потенциальный cleanup defect; код не менялся, поскольку текущий этап — аудит нейминга, а не изменение поведения.

Полная сверка storage lifecycle и внешних consumers остаётся открытой. Database keys не менялись.


## 50. Legacy/Premium integration contract inventory

**Дата:** 3 декабря 2026 года.  
**Статус:** собственные PHP entrypoints и классы проверены на явные compatibility aliases, legacy global accessor/constants, text domains, localized JS objects и script/style handles. Premium source code в репозитории отсутствует; фактические внешние consumers не подтверждены.

### Compatibility aliases found

**Global constants** in `codematrix-b2b.php`:
- `B2BKINGCORE_DIR` → `CODEMATRIX_B2B_DIR`
- `B2BKINGCORE_VERSION` → `CODEMATRIX_B2B_VERSION`

**Global function:**
- `b2bking()` → `codematrix_b2b_get_instance()`
- `codematrix_b2b_get_instance()` is the current internal accessor.
- `b2bking_limit_groups_number_text()` — separate global callback declared conditionally inside the Admin `plugins_loaded` callback and registered on the WordPress `enter_title_here` filter. It is not one of the 174 class methods; keep its legacy global name until external consumers are checked.

**Class aliases found (12):**

| Current class | Legacy alias |
|---|---|
| `CodeMatrixB2B_Admin` | `B2bkingcore_Admin` |
| `CodeMatrixB2B_Settings` | `B2bkingcore_Settings` |
| `CodeMatrixB2B_Activator` | `B2bkingcore_Activator` |
| `CodeMatrixB2B_Dashboard_Stats` | `B2bking_Dashboard_Stats` |
| `CodeMatrixB2B_GlobalHelper` | `B2bking_Globalhelpercore` |
| `CodeMatrixB2B_Core` | `B2bkingcore` |
| `CodeMatrixB2B_New_Customer_Email` | `B2bkingcore_New_Customer_Email` |
| `CodeMatrixB2B_New_Customer_Requires_Approval_Email` | `B2bkingcore_New_Customer_Requires_Approval_Email` |
| `CodeMatrixB2B_New_Message_Email` | `B2bkingcore_New_Message_Email` |
| `CodeMatrixB2B_Your_Account_Approved_Email` | `B2bkingcore_Your_Account_Approved_Email` |
| `CodeMatrixB2B_Dynamic_Rules` | `B2bkingcore_Dynamic_Rules` |
| `CodeMatrixB2B_Public` | `B2bkingcore_Public` |

All 12 aliases are conditional `class_alias()` registrations. They are compatibility surfaces, not unfinished internal naming. Do not remove or rename them during the internal-method pass.

### Text domain and localized JavaScript globals

- Current text domain: `codematrix-b2b`.
- Legacy text domain `b2bking` is still loaded for integrations. По всем 23 PHP-файлам проверены gettext calls: активных вызовов со старым доменом не найдено; 13 совпадений в Admin находятся только в закомментированном коде. POT использует `X-Domain: codematrix-b2b` и `X-Poedit-WPHeader: codematrix-b2b.php` отдельными корректными строками.
- `load_textdomain_mofile` fallback maps missing current-domain catalog requests to the legacy catalog where available.
- Admin localized globals include `b2bking`, `b2bking_params`, `b2bking_dashboard`, and `b2bking_notice`.
- Their corresponding JS consumers must be migrated in a single PHP+JS package; these are not safe PHP-only renames.

### Script/style handles still using legacy identifiers

The Admin class registers or enqueues legacy handles including:
- `b2bking_global_admin_script`
- `b2bking_global_admin_style`
- `b2bking_admin_dashboard`
- `b2bking_style`

These handles also appear as dependencies, localized-script targets, or generated WordPress style element IDs. They must be cross-referenced with every enqueue/dequeue/deregister/dependency and JS consumer before any rename. Third-party code may enqueue against these handles.

### Other API surfaces to preserve pending external audit

- AJAX action names `wp_ajax_b2bking_*` are platform hook contracts, not method identifiers.
- CPT names, taxonomy names, admin page slugs and WordPress-generated screen IDs are data/platform identifiers; changing them requires migration and compatibility strategy.
- List-table column keys and their matching render/sort callbacks are extension points.
- Filter `b2bking_group_key_name` controls the user-group meta key; it remains a public compatibility contract.
- The uninstall filter `b2bking_keepdata_uninstall` is read directly by `uninstall.php`; its name must be preserved.
- Main entrypoint filename is now `codematrix-b2b.php`; activation/deactivation were successfully tested by the user on a real WordPress/WooCommerce installation.
- Полная статическая карта hooks, AJAX registrations, CPT и admin page slugs вынесена в `docs/WORDPRESS-API-CROSS-REFERENCE.md`.

### Scope limitation and decision

This inventory proves which compatibility surfaces are explicitly preserved in Core. It does **not** prove which of them are consumed by B2BKing Premium or third-party extensions. The Premium source is not present in this repository and cannot be inferred from Core-only references. Until Premium/legacy consumers are inspected, keep all listed aliases, global names, hook names, localized globals, handles and storage contracts unchanged.

## PHP file-name contracts (03.12.2026)

Проверены оставшиеся PHP-файлы вне class naming pattern:

- Внутренняя welcome view `admin/welcome/welcome-page.php` используется только через `require_once` из Admin class. Исходное нейтральное имя файла сохранено; include path и документация сверены.
- Файлы в `includes/emails/templates/` намеренно сохранены: их имена передаются через `$this->template_html` / `$this->template_plain` в `wc_get_template()`. Это имена, участвующие в WooCommerce template resolution и фильтре `woocommerce_locate_template`; их изменение требует отдельной проверки theme overrides и внешних consumers.
- `uninstall.php` сохраняется под обязательным для WordPress именем.
- `readme.txt` сохраняется под стандартным именем WordPress plugin readme.

Иные внутренние PHP class files используют согласованный префикс `class-codematrix-b2b-`.

## 54. Исправление структуры POT header

**Дата:** 3 декабря 2026 года.  
**Статус:** исправлена некорректная склейка двух заголовочных строк в `languages/codematrix-b2b.pot`.

При повторной проверке обнаружено, что `X-Poedit-WPHeader` и `X-Domain` находились на одной физической строке с лишним литеральным `\n` между PO-строками. Заголовки разделены на две корректные строки:

- `X-Poedit-WPHeader: codematrix-b2b.php`
- `X-Domain: codematrix-b2b`

Проверены все 3 730 строк POT-файла: других строк с несколькими неэкранированными парами кавычек не обнаружено. `msgid` и `msgstr` не изменялись; содержимое переводов не затрагивалось.

## 55. Возврат имени внутреннего welcome view

По результатам пересмотра решения файл `admin/welcome/codematrix-b2b-welcome-page.php` возвращён к исходному имени `admin/welcome/welcome-page.php`. Это внутреннее представление, а не публичный компонент или внешний integration identifier; обязательный продуктовый префикс здесь не нужен. Единственный `require_once` и все ссылки в документации обновлены синхронно.


## 56. Уточнение критерия переименования физических файлов

**Дата:** 3 декабря 2026 года.  
**Статус:** правило синхронизировано со стандартом нейминга и текущим деревом `main`.

В рамках устранения legacy B2BKing branding переименовываются только физические файлы, в исходном имени которых присутствует `b2bking`, при условии что файл не является vendor-owned и его путь не представляет внешний контракт. Нейтральные имена не нормализуются ради префикса CodeMatrix.

Восстановлены исходные имена шести CSS/JS-файлов, внутреннего view `admin/welcome/welcome-page.php` и SVG `includes/assets/images/crownmodified.svg`. PHP include/enqueue/URL связи и документация синхронизированы. Содержимое CSS/JS и SVG при возврате имён не изменялось. Текущие пути перечислены в разделах 97 `FRONTEND-NAMING-AUDIT.md` и восстановления ресурсов `ASSET-AUDIT.md`.

Не смешивать физическое имя файла с WordPress handle, DOM ID, CSS selector, JS global или storage/API identifier: эти сущности проверяются и меняются отдельно по своим правилам совместимости.

## Дополнение: переименование Custom Role metabox callbacks

**Дата:** 3 декабря 2026 года.
**Статус:** три метода переименованы; Core PHP references и callback registrations синхронизированы статически. Runtime-проверка экрана регистрации ролей и сохранения метаданных ещё требуется.

| Слой | Было | Стало |
|---|---|---|
| add_action( 'add_meta_boxes', ... ) | b2bking_custom_role_metaboxes() | custom_role_metaboxes() |
| add_meta_box() callback | b2bking_custom_role_settings_metabox_content() | custom_role_settings_metabox_content() |
| add_action( 'save_post', ... ) | b2bking_save_custom_role_metaboxes() | save_custom_role_metaboxes() |

В CodeMatrixB2B_Admin добавлены три deprecated public wrappers под исходными именами. Они делегируют новым методам и сохраняют возможность прямого вызова старых имён через legacy class alias и внешние расширения. Новые callback registrations используют только имена без продуктового префикса.

**Не менялись:** CPT slug b2bking_custom_role, metabox ID b2bking_custom_role_settings_metabox, POST field names, post meta keys, WordPress hooks add_meta_boxes и save_post, а также содержимое разметки и бизнес-логика сохранения.

**Проверка ссылок:** до изменения все три старых имени проверены по 23 собственным PHP-файлам; ссылки обнаружены только в admin/class-codematrix-b2b-admin.php. После изменения в этом файле подтверждены новые declarations, три внутренние callback-связки и три legacy wrappers. Другие PHP-файлы не содержали этих имён. CSS/JS consumers для этих PHP callback names не обнаружены в рамках проверки.

**Статистика:** в проекте 342 method declarations относительно исходного baseline 330; двенадцать прежних public callback names теперь представлены deprecated wrappers. Из 174 исходных legacy-prefixed public method names 12 мигрированы на новые внутренние имена с wrappers; 162 других метода остаются на отдельном Premium/third-party compatibility review.

**Коммит:** a39b4d6167a9f95bd30c2cb12ce8232dd3109a6f.
**Runtime:** не выполнялся. Проверить создание/редактирование Registration Role, отображение metabox, сохранение статуса, approval mode, automatic approval group и selectable flag.

## Дополнение: переименование Dynamic Rules metabox callbacks

**Дата:** 3 декабря 2026 года.
**Статус:** два callback-метода переименованы; регистрации синхронизированы. Runtime-проверка экрана Rules и сохранения правила ещё требуется.

| Слой | Было | Стало |
|---|---|---|
| add_action( 'add_meta_boxes', ... ) | b2bking_rules_metaboxes() | rules_metaboxes() |
| add_action( 'save_post', ... ) | b2bking_save_rules_metaboxes() | save_rules_metaboxes() |

Старые public names сохранены как deprecated wrappers в CodeMatrixB2B_Admin. Внутренний callback Rule Details, уже переименованный ранее в rule_details_metabox_content(), продолжает вызываться из add_meta_box(); его legacy wrapper также сохранён.

**Не менялись:** CPT slug b2bking_rule, metabox ID codematrix-b2b-rule-details-metabox, POST fields, option/meta/transient keys, WordPress hooks add_meta_boxes и save_post и логика обработки данных.

**Проверка ссылок:** оба исходных имени проверены по всем 23 собственным PHP-файлам; до изменения каждое встречалось только в admin/class-codematrix-b2b-admin.php (registration + declaration). После изменения подтверждены новые declarations, registrations и legacy wrappers. Runtime-проверка не выполнялась.

**Статистика после пакета:** 344 method declarations относительно исходного baseline 330; 14 public callback names переведены на внутренние имена с сохранением deprecated wrappers; 160 других public legacy methods остаётся на Premium/third-party compatibility review.

**Коммит:** fc515fb83f59a09c78f9ec86205125587e140ee5.

## Дополнение: Custom Role registrar и list-table callbacks

**Дата:** 3 декабря 2026 года.
**Статус:** три метода переименованы; registrations и внутренний вызов Activator обновлены. Старые public names сохранены wrappers.

| Слой | Было | Стало |
|---|---|---|
| Admin init callback | b2bking_register_post_type_custom_role() | register_post_type_custom_role() |
| Activator direct call | $adminobj->b2bking_register_post_type_custom_role() | $adminobj->register_post_type_custom_role() |
| manage_b2bking_custom_role_posts_columns filter | b2bking_add_columns_custom_role_menu() | add_columns_custom_role_menu() |
| manage_b2bking_custom_role_posts_custom_column action | b2bking_columns_custom_role_data() | columns_custom_role_data() |

Все три старых public method names сохранены как deprecated wrappers. Wrapper для add_columns_custom_role_menu() возвращает результат нового метода, чтобы сохранить filter contract; остальные wrappers делегируют обработку новому методу.

**Не менялись:** CPT slug b2bking_custom_role, WordPress hooks init и manage_b2bking_custom_role_posts_*, list-table column keys, post meta keys, данные и логика регистрации/отрисовки.

**Проверка ссылок:** все три исходных имени проверены по 23 собственным PHP-файлам. Регистрации и declarations находились в admin/class-codematrix-b2b-admin.php; дополнительный вызов регистратора — в includes/class-codematrix-b2b-activator.php. Activator переведён на новое имя. В остальных собственных PHP-файлах совпадений не найдено. Runtime-проверка не выполнялась.

**Статистика после пакета:** 347 method declarations относительно исходного baseline 330; 17 public callback names переведены на внутренние имена с сохранением deprecated wrappers; 157 других public legacy methods остаются на Premium/third-party compatibility review.

**Коммиты:** Admin 0d36a560499170f674f72e01eec6c490dda73978; Activator b3285f7904241929327af9021d078fc02c029e8e.

## Дополнение: User profile и Users table callbacks

**Дата:** 3 декабря 2026 года.
**Статус:** четыре callback-метода переименованы; все регистрации WordPress hooks синхронизированы. Старые public names сохранены wrappers.

| Слой | Было | Стало |
|---|---|---|
| user_new_form / show_user_profile / edit_user_profile | b2bking_show_user_meta_profile() | show_user_meta_profile() |
| personal_options_update / edit_user_profile_update / user_register | b2bking_save_user_meta_customer_group() | save_user_meta_customer_group() |
| manage_users_columns filter | b2bking_add_columns_user_table() | add_columns_user_table() |
| manage_users_custom_column filter | b2bking_retrieve_group_column_contents_users_table() | retrieve_group_column_contents_users_table() |

Все четыре старых public names сохранены как deprecated wrappers. Возвращаемые значения пробрасываются там, где метод реализует filter/return contract: save_user_meta_customer_group(), add_columns_user_table() и retrieve_group_column_contents_users_table(). Метод вывода user profile остаётся echo-based.

**Не менялись:** WordPress hook names, Users table column keys b2bking_customergroup и b2bking_approval, user meta keys, POST names и логика сохранения пользовательских настроек.

**Проверка ссылок:** все четыре исходных имени проверены по 23 собственным PHP-файлам; registrations и declarations находились только в admin/class-codematrix-b2b-admin.php. Других PHP consumers не найдено. Runtime-проверка не выполнялась.

**Статистика после пакета:** 351 method declaration относительно исходного baseline 330; 21 public callback name переведён на внутреннее имя с сохранением deprecated wrapper; 153 других public legacy methods остаются на Premium/third-party compatibility review.

## Дополнение: Product и Category visibility callbacks

**Дата:** 3 декабря 2026 года.
**Статус:** семь callback-методов переименованы; все внутренние registrations и metabox callback references обновлены. Старые public names сохранены wrappers.

| Слой | Было | Стало |
|---|---|---|
| product_cat_add_form_fields | b2bking_enable_visibility_settings_add_category() | enable_visibility_settings_add_category() |
| product_cat_edit_form_fields | b2bking_enable_visibility_settings_edit_category() | enable_visibility_settings_edit_category() |
| edited_product_cat / create_product_cat | b2bking_save_category_visibility_meta_settings() | save_category_visibility_meta_settings() |
| add_meta_boxes (product) | b2bking_product_visibility_metabox() | product_visibility_metabox() |
| Product visibility metabox content | b2bking_product_visibility_metabox_content() | product_visibility_metabox_content() |
| Dynamic rules metabox content | b2bking_product_dynamic_rules_metabox_content() | product_dynamic_rules_metabox_content() |
| save_post (product visibility) | b2bking_product_visibility_meta_update() | product_visibility_meta_update() |

Все семь старых public names сохранены как deprecated wrappers. Wrappers пробрасывают return value нового метода. Важно: metabox ID b2bking_product_visibility_metabox намеренно сохранён без изменения; его совпадение со старым именем метода не является основанием для переименования.

**Не менялись:** product_cat hooks, save_post, add_meta_boxes, CPT slugs, metabox ID b2bking_product_visibility_metabox, POST/meta keys, option/transient keys и логика видимости.

**Проверка ссылок:** все семь исходных имён проверены по 23 собственным PHP-файлам. Их declarations и registrations находились только в admin/class-codematrix-b2b-admin.php; дополнительных PHP consumers не найдено. Runtime-проверка не выполнялась.

**Статистика после пакета:** 358 method declarations относительно исходного baseline 330; 28 public callback names переведены на внутренние имена с сохранением deprecated wrappers; 146 других public legacy methods остаются на Premium/third-party compatibility review.

**Коммит:** 5760b307a52b6f7da0e7d7bc0bc67a81b842a286.

## Дополнение: Product pricing и additional data panel callbacks

**Дата:** 3 декабря 2026 года.
**Статус:** четыре callback-метода переименованы; WooCommerce/WordPress registrations синхронизированы. Старые public names сохранены wrappers.

| Слой | Было | Стало |
|---|---|---|
| woocommerce_process_product_meta | b2bking_individual_product_pricing_data_save() | individual_product_pricing_data_save() |
| woocommerce_product_data_tabs filter | b2bking_additional_panel_in_product_page() | additional_panel_in_product_page() |
| woocommerce_product_data_panels action | b2bking_additional_panel_in_product_page_content() | additional_panel_in_product_page_content() |
| save_post | b2bking_additional_panel_product_save() | additional_panel_product_save() |

Все четыре старых public names сохранены как deprecated wrappers. Wrappers пробрасывают return values, в частности результат filter woocommerce_product_data_tabs.

**Не менялись:** WooCommerce hook names, POST field names, product meta keys, product data tab identifiers, storage keys и логика сохранения.

**Проверка ссылок:** все четыре исходных имени проверены по 23 собственным PHP-файлам; declarations и registrations найдены только в admin/class-codematrix-b2b-admin.php. Других PHP consumers не найдено. Runtime-проверка не выполнялась.

**Статистика после пакета:** 362 method declarations относительно исходного baseline 330; 32 public callback names переведены на внутренние имена с сохранением deprecated wrappers; 142 других public legacy methods остаются на Premium/third-party compatibility review.

**Коммит:** ad6857ed8d77866f3b40e7601c341f62a3284cff.

## Дополнение: Admin notices и welcome redirect callbacks

**Дата:** 3 декабря 2026 года.
**Статус:** десять callback-методов переименованы; registrations admin_init/admin_notices обновлены. Старые public names сохранены wrappers.

| Слой | Было | Стало |
|---|---|---|
| admin_init | b2bking_maybe_redirect_to_welcome_page() | maybe_redirect_to_welcome_page() |
| admin_notices | b2bking_plugin_dependencies() | plugin_dependencies() |
| admin_notices (8 how-to notices) | b2bking_*_howto() | соответствующие *_howto() без префикса |

Все десять прежних public names сохранены как deprecated wrappers. WordPress hook names и условия отображения уведомлений не менялись.

**Проверка ссылок:** все десять исходных имён проверены по 23 собственным PHP-файлам; registrations и declarations обнаружены только в admin/class-codematrix-b2b-admin.php. Других PHP consumers не найдено. Runtime-проверка не выполнялась.

**Статистика после пакета:** 372 method declarations относительно исходного baseline 330; 42 public callback names переведены на внутренние имена с сохранением deprecated wrappers; 132 других public legacy methods остаются на Premium/third-party compatibility review.

**Коммит:** 0b9dd2da6f712093b0897692a527d0e8da79cb7e.

## Дополнение: Admin menu и page renderer callbacks

**Дата:** 3 декабря 2026 года.
**Статус:** тринадцать menu/page callback methods переименованы; Admin menu registrations и прямые Core calls обновлены. Старые public names сохранены wrappers.

| Слой | Было | Стало |
|---|---|---|
| admin_menu | b2bking_settings_page() | settings_page() |
| add_menu_page callback | b2bking_settings_page_content() | settings_page_content() |
| add_submenu_page callbacks | b2bking_dashboard_page_content(), b2bking_customers_page_content(), b2bking_groups_page_content(), b2bking_reports_page_content(), b2bking_b2c_users_page_content(), b2bking_logged_out_users_page_content(), b2bking_welcome_page_content(), b2bking_orderform_page_content(), b2bking_tieredpricing_page_content(), b2bking_businessregistration_page_content(), b2bking_profeatures_page_content() | соответствующие имена без b2bking_ |

Для десяти ранее static page renderer methods сохранена static visibility; их wrappers также static и делегируют через self::. Для settings_page(), settings_page_content() и welcome_page_content() сохранена instance visibility; wrappers вызывают новые методы через $this->. Core AJAX page dispatcher обновлён на новые static method names. Старые имена доступны через compatibility wrappers.

**Не менялись:** WordPress menu slugs, capability strings, menu hierarchy, page IDs, AJAX page values и markup. Это отдельные integration identifiers.

**Проверка ссылок:** все тринадцать исходных имён проверены по 23 собственным PHP-файлам. Все registrations находились в admin/class-codematrix-b2b-admin.php; десять direct static calls находились в includes/class-codematrix-b2b.php и обновлены. В остальных собственных PHP-файлах дополнительных consumers не найдено. Runtime-проверка не выполнялась.

**Статистика после пакета:** 385 method declarations относительно исходного baseline 330; 55 public callback names переведены на внутренние имена с сохранением deprecated wrappers; 119 других public legacy methods остаются на Premium/third-party compatibility review.

**Коммиты:** Admin b117d313e2f71964e1c587c59dc64722d488fb49; wrapper fix b34f6002fbcecf2813d019af59336600a76e4bcf; Core 85c086d20d78d39f20b892b5579f52d424d5a5f3.

## Дополнение: Customer Groups и Dynamic Rules CPT registrar callbacks

**Дата:** 3 декабря 2026 года.
**Статус:** два CPT registrar methods переименованы; init registrations и Activator calls обновлены. Старые public names сохранены wrappers.

| Слой | Было | Стало |
|---|---|---|
| init callback | b2bking_register_post_type_customer_groups() | register_post_type_customer_groups() |
| init callback | b2bking_register_post_type_dynamic_rules() | register_post_type_dynamic_rules() |
| Activator direct calls | старые b2bking_register_post_type_* names | новые register_post_type_* names |

Оба старых public names сохранены как deprecated wrappers. CPT slugs b2bking_group и b2bking_rule, регистрационные аргументы и WordPress hook init не менялись.

**Проверка ссылок:** оба исходных имени проверены по 23 собственным PHP-файлам. Admin registrations/declarations и два Activator calls найдены и синхронно обновлены; в остальных файлах дополнительных consumers нет. Runtime-проверка не выполнялась.

**Статистика после пакета:** 387 method declarations относительно исходного baseline 330; 57 public callback names переведены на внутренние имена с сохранением deprecated wrappers; 117 других public legacy methods остаются на Premium/third-party compatibility review.

**Коммиты:** Admin 9cd9f06ef11486f370309665e42226c1f45ab3af; Activator 6c949cf434035e819ece44eb24356fcbf0ba2716.

## Дополнение: Group и Rule list-table callbacks

**Дата:** 3 декабря 2026 года.
**Статус:** четыре callbacks переименованы; WordPress column registrations обновлены. Старые public names сохранены wrappers.

| Слой | Было | Стало |
|---|---|---|
| manage_b2bking_group_posts_columns filter | b2bking_add_columns_group_menu() | add_columns_group_menu() |
| manage_b2bking_group_posts_custom_column action | b2bking_columns_group_data() | columns_group_data() |
| manage_b2bking_rule_posts_columns filter | b2bking_add_columns_rule_menu() | add_columns_rule_menu() |
| manage_b2bking_rule_posts_custom_column action | b2bking_columns_rule_data() | columns_rule_data() |

Все четыре старых public names сохранены как deprecated wrappers с исходными аргументами. Filter wrappers пробрасывают возвращаемый массив; column data wrappers пробрасывают вызов и результат.

**Не менялись:** CPT slugs b2bking_group и b2bking_rule, WordPress hook names, column keys, meta keys и данные таблиц.

**Проверка ссылок:** четыре исходных имени проверены по 23 собственным PHP-файлам; registrations и declarations найдены только в административном классе. Дополнительных PHP consumers не обнаружено. Runtime-проверка не выполнялась.

**Статистика после пакета:** 391 method declaration относительно исходного baseline 330; 61 public callback name переведён на внутреннее имя с сохранением deprecated wrapper; 113 других public legacy methods остаются на Premium/third-party compatibility review.

**Коммиты:** rename 83697ec1d7fd8593a1f55feee4e6bb9ab5cf3d6d; signature fix 5a480b1528b3ce133ca600b5d78751b466329821.

## Дополнение: Settings, admin integration, Core AJAX notice, Core/Public individual pricing и special group settings, Admin Customers/CRM, Core AJAX/email и Public registration/checkout callbacks

**Дата:** 3 декабря 2026 года.
**Статус:** четыре callback-метода переименованы; registrations WordPress/WooCommerce обновлены. Старые public names сохранены wrappers.

| Слой | Было | Стало |
|---|---|---|
| woocommerce_order_get_formatted_billing_address filter | b2bking_admin_order_meta_billing() | append_custom_fields_to_billing_address() |
| in_admin_header action | b2bking_show_header_bar_b2bking_posts() | show_plugin_post_type_header_bar() |
| admin_init action | b2bking_settings_init() | register_settings() |
| plugin_action_links filter | b2bking_action_links() | add_plugin_action_links() |

Все четыре прежних public names сохранены как deprecated wrappers; filter return values пробрасываются. CPT prefix checks внутри header renderer, plugin action link contents и settings registration behavior не менялись.

**Не менялись:** hook names, capability checks, plugin file path, Settings screen slug, option names и storage keys.

**Проверка ссылок:** все четыре исходных имени проверены по 23 собственным PHP-файлам; registrations и declarations найдены только в административном классе. Дополнительных PHP consumers не обнаружено. Runtime-проверка не выполнялась.

**Статистика после пакета:** 395 method declarations относительно исходного baseline 330; 65 public callback names переведены на внутренние имена с сохранением deprecated wrappers; 109 других public legacy methods остаются на Premium/third-party compatibility review.

**Коммит:** 6636078871619fd390803c32657024bc74c5f8bb.

## Дополнение: Core AJAX admin notice dismissal callbacks

**Дата:** 3 декабря 2026 года.
**Статус:** двенадцать существующих handler methods переименованы; обе группы AJAX registrations обновлены на новые method names. Старые public names сохранены wrappers.

Переименованы handlers:
- b2bking_dismiss_activate_woocommerce_admin_notice() → dismiss_activate_woocommerce_admin_notice()
- b2bking_dismiss_groups_howto_admin_notice() → dismiss_groups_howto_admin_notice()
- b2bking_dismiss_groupsrules_howto_admin_notice() → dismiss_groupsrules_howto_admin_notice()
- b2bking_dismiss_quotefields_howto_admin_notice() → dismiss_quotefields_howto_admin_notice()
- b2bking_dismiss_customers_howto_admin_notice() → dismiss_customers_howto_admin_notice()
- b2bking_dismiss_conversations_howto_admin_notice() → dismiss_conversations_howto_admin_notice()
- b2bking_dismiss_rules_howto_admin_notice() → dismiss_rules_howto_admin_notice()
- b2bking_dismiss_roles_howto_admin_notice() → dismiss_roles_howto_admin_notice()
- b2bking_dismiss_fields_howto_admin_notice() → dismiss_fields_howto_admin_notice()
- b2bking_dismiss_offers_howto_admin_notice() → dismiss_offers_howto_admin_notice()
- b2bking_dismiss_review_admin_notice() → dismiss_review_admin_notice()
- b2bking_dismiss_review_admin_notice_temporary() → dismiss_review_admin_notice_temporary()

Для каждого из этих методов старое public name сохранено wrapper. AJAX action strings не менялись: legacy wp_ajax_b2bking_dismiss_* и текущие wp_ajax_codematrix_b2b_dismiss_* продолжают ссылаться на новый callback. Для review_temporary сохранён его исходный legacy action.

**Отдельное обнаружение, не исправлялось в рамках нейминга:** в Core зарегистрирован wp_ajax_b2bking_dismiss_onboarding_admin_notice с callback b2bking_dismiss_onboarding_admin_notice, но declaration этого метода не найдено ни в одном из 23 собственных PHP-файлов. Метод не переименовывался и не создавался автоматически; требуется отдельное решение по его фактическому поведению.

**Не менялись:** AJAX action names, nonce action, user meta keys и поведение закрытия уведомлений.

**Проверка ссылок:** 12 существующих handler names проверены по 23 собственным PHP-файлам; registrations и declarations найдены только в includes/class-codematrix-b2b.php. Runtime AJAX tests не выполнялись.

**Статистика после пакета:** 407 method declarations относительно исходного baseline 330; 77 public callback names переведены на внутренние имена с сохранением deprecated wrappers; 97 других public legacy methods остаются на Premium/third-party compatibility review.

**Коммит:** f92162a7adf482f30c1909335ec2e90c0123c809.

## Дополнение: Individual pricing callbacks в Core и Public

**Дата:** 3 декабря 2026 года.
**Статус:** пять callback methods переименованы синхронно в двух классах (Core и Public); старые public names сохранены wrappers в обоих классах.

| Было | Стало |
|---|---|
| b2bking_individual_pricing_fixed_price() | individual_pricing_fixed_price() |
| b2bking_individual_pricing_discount_sale_price() | individual_pricing_discount_sale_price() |
| b2bking_individual_pricing_discount_display_dynamic_price() | individual_pricing_discount_display_dynamic_price() |
| b2bking_individual_pricing_discount_display_dynamic_price_in_cart() | individual_pricing_discount_display_dynamic_price_in_cart() |
| b2bking_individual_pricing_discount_display_dynamic_price_in_cart_item() | individual_pricing_discount_display_dynamic_price_in_cart_item() |

Обновлены registrations в includes/class-codematrix-b2b.php и public/class-codematrix-b2b-public.php. Старые public methods сохранены как wrappers с теми же аргументами и пробросом return values. WooCommerce hook names, priority, accepted_args и логика расчёта цен не менялись.

**Проверка ссылок:** все пять исходных имён проверены по 23 собственным PHP-файлам; registrations и declarations обнаружены только в Core и Public. Других PHP consumers не найдено. Runtime WooCommerce pricing tests не выполнялись.

**Статистика после пакета:** 417 method declarations относительно исходного baseline 330; 87 public callback names переведены на внутренние имена с сохранением deprecated wrappers; 87 других public legacy methods остаются на Premium/third-party compatibility review.

**Коммиты:** Core/Public 512b55864b6c21b9b2727cdb882d8c915f11f180; Public cross-reference line correction 3f038a08f8513d918d8dbdb0d444b18c40ab466c.

## Дополнение: Special group settings AJAX callbacks

**Дата:** 3 декабря 2026 года.
**Статус:** два AJAX handler methods переименованы; callback registrations обновлены. Старые public names сохранены wrappers.

| Было | Стало |
|---|---|
| b2bking_b2c_special_group_save_settings() | save_b2c_special_group_settings() |
| b2bking_logged_out_special_group_save_settings() | save_logged_out_special_group_settings() |

Обновлены только method callback references и declarations в Core. AJAX action strings wp_ajax_b2bking_b2c_special_group_save_settings и wp_ajax_b2king_logged_out_special_group_save_settings, nonce, POST fields, option keys и логика сохранения не менялись. Старые public methods доступны через wrappers.

**Проверка ссылок:** оба исходных имени проверены по 23 собственным PHP-файлам; регистрации и declarations найдены только в includes/class-codematrix-b2b.php. Runtime AJAX tests не выполнялись.

**Статистика после пакета:** 419 method declarations относительно исходного baseline 330; 89 public callback names переведены на внутренние имена с сохранением deprecated wrappers; 85 других public legacy methods остаются на Premium/third-party compatibility review.

**Коммит:** d760aa1e140921666ffb154f7b75a065b2204219.

## Дополнение: Admin Customers и CRM AJAX handlers

**Дата:** 3 декабря 2026 года.
**Статус:** шесть AJAX handler methods переименованы; registrations обновлены. Старые public names сохранены wrappers.

| Было | Стало |
|---|---|
| b2bking_admin_customers_ajax() | handle_admin_customers_ajax() |
| b2bking_crm_panel_ajax() | handle_crm_panel_ajax() |
| b2bking_crm_save_notes_ajax() | save_crm_notes_ajax() |
| b2bking_crm_download_file_ajax() | download_crm_file_ajax() |
| b2bking_crm_upload_file_ajax() | upload_crm_file_ajax() |
| b2bking_crm_remove_file_ajax() | remove_crm_file_ajax() |

Все шесть старых public names сохранены wrappers. AJAX action strings, nonce handling, upload/download permissions, CRM data contracts и JSON response behavior не менялись.

**Проверка ссылок:** все шесть исходных имён проверены по 23 собственным PHP-файлам; registrations и declarations найдены только в includes/class-codematrix-b2b.php. Runtime AJAX/CRM tests не выполнялись.

**Статистика после пакета:** 425 method declarations относительно исходного baseline 330; 95 public callback names переведены на внутренние имена с сохранением deprecated wrappers; 79 других public legacy methods остаются на Premium/third-party compatibility review.

**Коммит:** e5904bc4100d6777998e891d9ccb68e5a39bd0ae.

## Дополнение: Core AJAX, dashboard, reports и email callbacks

**Дата:** 3 декабря 2026 года.
**Статус:** девять Core callback methods переименованы; registrations обновлены. Старые public names сохранены wrappers.

| Было | Стало |
|---|---|
| b2bking_get_page_content() | get_page_content() |
| b2bking_disable_ajax_loading() | disable_ajax_loading() |
| b2bking_refresh_dashboard_data() | refresh_dashboard_data() |
| b2bking_reports_get_data() | get_reports_data() |
| b2bking_clear_rules_caches() | clear_rules_caches() |
| b2bking_save_posts_per_page() | save_posts_per_page() |
| b2bking_update_sort_menu_order() | update_sort_menu_order() |
| b2bking_add_email_classes() | add_email_classes() |
| b2bking_add_email_actions() | add_email_actions() |

Все девять старых Core public names сохранены wrappers. AJAX action strings и WooCommerce email filters не менялись. Отдельный static method b2bking_clear_rules_caches() в CodeMatrixB2B_GlobalHelper — другой метод; он не переименовывался. Его вызов B2bking_Admin::b2bking_calculate_rule_numbers_database() также остаётся отдельной задачей.

**Проверка ссылок:** девять исходных имён проверены по 23 собственным PHP-файлам. Для clear_rules_caches отдельно учтён одноимённый static method GlobalHelper; его не смешивали с Core AJAX handler. Runtime AJAX/dashboard/reports/email tests не выполнялись.

**Статистика после пакета:** 434 method declarations относительно исходного baseline 330; 104 public callback names переведены на внутренние имена с сохранением deprecated wrappers; 70 других public legacy methods остаются на Premium/third-party compatibility review.

**Коммит:** f41500439f0d4bb63acb4e47c8b072b21666d9af.

## Дополнение: Public registration, account и checkout callbacks

**Дата:** 3 декабря 2026 года.
**Статус:** десять Public callback methods переименованы; WooCommerce registrations обновлены. Старые public names сохранены wrappers.

| Было | Стало |
|---|---|
| b2bking_custom_registration_fields() | render_registration_fields() |
| b2bking_custom_registration_fields_checkout() | render_checkout_registration_fields() |
| b2bking_save_custom_registration_fields() | save_registration_fields() |
| b2bking_check_user_approval_on_registration() | filter_registration_redirect_for_user_approval() |
| b2bking_check_user_approval_on_login() | filter_login_errors_for_user_approval() |
| b2bking_check_user_approval_on_registration_checkout() | handle_user_approval_after_checkout() |
| b2bking_modify_new_account_email() | modify_new_account_email_footer() |
| b2bking_variable_cache_bust() | bust_variable_price_cache() |
| b2bking_disable_shipping_methods() | filter_shipping_rates() |
| b2bking_disable_payment_methods() | filter_available_payment_gateways() |

Все десять старых public names сохранены wrappers с исходными аргументами и return behavior. WooCommerce hooks, priorities, accepted_args, registration field names, user meta keys, shipping rates и payment gateway contracts не менялись.

**Проверка ссылок:** все десять исходных имён проверены по 23 собственным PHP-файлам; registrations и declarations найдены только в public/class-codematrix-b2b-public.php. Других PHP consumers не найдено. Runtime registration/checkout/login/shipping/payment tests не выполнялись.

**Статистика после пакета:** 444 method declarations относительно исходного baseline 330; 114 public callback names переведены на внутренние имена с сохранением deprecated wrappers; 60 других public legacy methods остаются на Premium/third-party compatibility review.

**Коммит:** 6ac0d5389951f421e032c52d06315e09178eeac0.


## Дополнение: Admin notice и welcome redirect callbacks

**Дата:** 3 декабря 2026 года.  
**Статус:** десять Admin callbacks переименованы; регистрации синхронизированы, прежние public names сохранены deprecated wrappers.

| Было | Стало |
|---|---|
| `b2bking_maybe_redirect_to_welcome_page()` | `maybe_redirect_to_welcome_page()` |
| `b2bking_plugin_dependencies()` | `plugin_dependencies()` |
| `b2bking_quotefields_howto()` | `quotefields_howto()` |
| `b2bking_groups_howto()` | `groups_howto()` |
| `b2bking_conversations_howto()` | `conversations_howto()` |
| `b2bking_offers_howto()` | `offers_howto()` |
| `b2bking_rules_howto()` | `rules_howto()` |
| `b2bking_roles_howto()` | `roles_howto()` |
| `b2bking_fields_howto()` | `fields_howto()` |
| `b2bking_customers_howto()` | `customers_howto()` |

Обновлены `admin_init` и `admin_notices` callbacks в `CodeMatrixB2B_Admin`. Старые public wrappers вызывают новые реализации; hook names, notice conditions, user meta keys, CPT identifiers и page IDs не менялись.

**Проверка:** статически сверены десять declarations, десять registrations и десять wrappers в `admin/class-codematrix-b2b-admin.php`. Runtime-проверка admin notices и welcome redirect не выполнялась.

**Статистика:** 463 method declarations от исходного baseline 330; 127 public legacy method names сохранены через deprecated wrappers после переименования; 47 исходных public legacy methods остаются до Premium/third-party compatibility review.

**Коммит кода:** `0b9dd2d`.


## Дополнение: Offers и Conversations — неактивные Core admin callbacks

**Дата:** 3 декабря 2026 года.  
**Scope:** повторная проверка `CodeMatrixB2B_Admin`, constructor registrations и собственных PHP consumers.

### Offers

Следующие legacy methods присутствуют в Admin class, но не имеют активных Core registrations/call sites:

- `b2bking_register_post_type_offer()` — нет `init` registration.
- `b2bking_offers_metaboxes()` — нет `add_meta_boxes` registration.
- `b2bking_save_offers_metaboxes()` — нет `save_post` registration.
- `b2bking_add_columns_offer_menu()` — нет `manage_b2bking_offer_posts_columns` filter registration.
- `b2bking_columns_offer_data()` — нет `manage_b2bking_offer_posts_custom_column` action registration.
- `b2bking_hide_offer_post()` — нет найденного callback registration или direct call.
- `b2bking_offers_page_content()` — нет найденной регистрации как menu-page callback; реализация выводит Premium upsell message.

Внутренние metabox renderer callbacks, переданные из `b2bking_offers_metaboxes()`, относятся к тому же неактивному callback graph. Их внутренние имена и legacy wrappers не следует менять изолированно.

### Conversations

- `b2bking_register_post_type_conversation()` — нет `init` registration.
- `b2bking_conversations_metaboxes()` — нет `add_meta_boxes` registration.
- `b2bking_save_conversations_metaboxes()` — нет `save_post` registration.
- `b2bking_add_columns_conversation_menu()` — нет найденной list-table filter registration.
- `b2bking_conversations_page_content()` — нет найденной регистрации как menu-page callback; реализация выводит Premium upsell message.

Metabox renderer callbacks для conversation details/messages связаны с `b2bking_conversations_metaboxes()`, но сам parent callback в Core не подключён.

### Решение

Эти методы относятся к Premium/legacy candidates, а не к безопасному внутреннему rename batch. В Core они не образуют активный WordPress callback graph. Наличие реализаций и внутренних callback references само по себе не доказывает, что их можно переименовать: публичные методы доступны через legacy class alias и accessor, а Premium source отсутствует.

**Код не менялся.** Не добавлять WordPress registrations, не активировать эти CPT и не менять их slugs, hooks, post meta или menu identifiers в рамках naming pass. Сохранить исходные public names до проверки Premium/third-party consumers.


## Дополнение: Settings helper methods

**Дата:** 3 декабря 2026 года.  
**Файл:** `admin/class-codematrix-b2b-settings.php`.

Переименованы четыре public helper methods, использовавшиеся внутри `CodeMatrixB2B_Settings`:

| Было | Стало | Внутренние ссылки |
|---|---|---:|
| `b2bking_registration_roles_dropdown_setting_description()` | `registration_roles_dropdown_setting_description()` | 1 |
| `b2bking_approval_required_all_users_setting_description()` | `approval_required_all_users_setting_description()` | 1 |
| `b2bking_registration_at_checkout_setting_description()` | `registration_at_checkout_setting_description()` | 1 |
| `b2bking_isactivetab()` | `is_active_tab()` | 10 |

Все внутренние вызовы переведены на новые имена. Четыре прежних public names сохранены как deprecated wrappers с исходными signatures и forwarding return value. Settings API groups, option names, section IDs, field IDs, setting keys и callbacks не менялись.

**Проверка:** статически проверены четыре новых declarations, четыре legacy wrappers и все внутренние ссылки. Внутренние ссылки на старые имена остались только в wrapper declarations. Runtime Settings API/UI test не выполнялся.

**Статистика после пакета:** 461 method declarations относительно исходного baseline 330; 125 public legacy method names сохранены через deprecated wrappers; 49 исходных public legacy methods остаются до Premium/third-party compatibility review.

**Коммит кода:** `c70a2143cf0096d39988b49fb266b8a7be189083`.


## Дополнение: Admin static helper methods

**Дата:** 3 декабря 2026 года.  
**Файлы:** `admin/class-codematrix-b2b-admin.php`, `includes/class-codematrix-b2b.php`.

Переименованы три public static methods с сохранением legacy wrappers:

| Было | Стало | Связи |
|---|---|---|
| `b2bking_display_modules_cards()` | `display_modules_cards()` | внутренний static call в Admin |
| `b2bking_render_crm_panel()` | `render_crm_panel()` | внутренний Admin call и Core cross-class call |
| `b2bking_get_dashboard_data()` | `get_dashboard_data()` | внутренний Admin call и Core cross-class call |

Внутренние ссылки переведены на новые имена. Вызов CRM panel из Core переведён с legacy class alias `B2BKingcore_Admin` на `CodeMatrixB2B_Admin`. Все три прежних public static names сохранены deprecated wrappers с исходными signatures и return forwarding. Runtime CRM/dashboard tests не выполнялись.

**Статистика:** 461 method declarations относительно исходного baseline 330; 125 public legacy method names сохранены через deprecated wrappers; 49 исходных public legacy methods остаются до Premium/third-party compatibility review.

**Коммиты кода:** Admin `fef76b3e1ae99c67107508d672f2bba5fdc8a908`; Core `28310586f54c9522faeaba2c7e5b5684bf6484d5`.


## Дополнение: Rule calculation и price display helpers

**Дата:** 3 декабря 2026 года.  
**Файлы:** Admin, Core, GlobalHelper, Public и Dynamic Rules.

Переименованы два public static methods:

| Было | Стало | Синхронизированные consumers |
|---|---|---|
| `b2bking_calculate_rule_numbers_database()` | `calculate_rule_numbers_database()` | Admin и Core |
| `b2bking_wc_get_price_to_display()` | `wc_get_price_to_display()` | GlobalHelper, Core, Public и Dynamic Rules |

Старые public names сохранены как static deprecated wrappers с исходными signatures и forwarding return values. Вызов `B2bking_Admin::b2bking_calculate_rule_numbers_database()` в GlobalHelper оставлен без изменения: он использует отдельное legacy class name, и его принадлежность текущему Core не подтверждена.

**Проверка:** статически проверены все перечисленные call sites, обе новые declarations и оба legacy wrappers. WooCommerce global function `wc_get_price_to_display()`, price arguments, VAT logic, AJAX actions и calculation behavior не менялись. Runtime tests не выполнялись.

**Статистика:** 463 method declarations относительно исходного baseline 330; 127 public legacy method names сохранены через deprecated wrappers; 47 исходных public legacy methods остаются до Premium/third-party compatibility review.

**Коммиты кода:** Admin `cefd23bc5f04849bcc8755639c7eccdef8c69fc6`; Core `fddc3a9ba37ac5fcb022b4dddd77e99df2dd469f` и `a9bd10f188112d054367db8c526b8ca9d6580a7e`; GlobalHelper `09366bc99eb6fed2ae9cf76f9b233a1db0b765b6`; Public `35846546bb59e56df1ffdbaa2b7c2da863844c44`; Dynamic Rules `68c11542d91075a3493c5587baa32122377a8ab4`.


## Дополнение: Tools page renderer

**Дата:** 3 декабря 2026 года.  
**Файлы:** Admin и Core.

Метод `b2bking_tools_page_content()` переименован в `tools_page_content()`; Core AJAX page dispatcher обновлён на новое имя. Поскольку Core вызывал метод статически через имя класса, новая реализация и backward-compatible wrapper объявлены static. Тело renderer не использует instance state.

Старое public name сохранено как static deprecated wrapper. AJAX page value `tools`, action name, nonce и вывод страницы не менялись.

**Проверка:** статически проверены declaration, wrapper и единственный Core callsite. Runtime AJAX tools page test не выполнялся.

**Статистика:** 464 method declarations относительно исходного baseline 330; 128 public legacy method names сохранены через deprecated wrappers; 46 исходных public legacy methods остаются до Premium/third-party compatibility review.

**Коммиты кода:** Admin `5894415e1c0ebce1d117816017ad5fb8c7fc357e`; Core `7b0d568b791f04991d1986852b721921c8756917`.


## Дополнение: Core helper и AJAX methods

**Дата:** 3 декабря 2026 года.  
**Файлы:** `includes/class-codematrix-b2b.php`, `public/class-codematrix-b2b-public.php`.

Переименованы 11 public methods с сохранением прежних public names через deprecated wrappers:

- Core helpers: `b2bking_get_edit_post_type_page()` → `get_edit_post_type_page()`; `b2bking_user_is_in_list()` → `user_is_in_list()`; `b2bking_is_login_page()` → `is_login_page()`.
- Public helper: `b2bking_user_is_in_list()` → `user_is_in_list()`.
- AJAX handlers: `b2bkingsavefieldlabel()` → `save_field_label_ajax()`; `b2bkingsavefieldplaceholder()` → `save_field_placeholder_ajax()`; `b2bkingapproveuser()` → `approve_user_ajax()`; `b2bkingrejectuser()` → `reject_user_ajax()`; `b2bkingupdateuserdata()` → `update_user_data_ajax()`; `b2bkingchangefield()` → `change_field_ajax()`; `b2bkingchangefieldrequired()` → `change_field_required_ajax()`.

Внутренние вызовы и callback registrations переведены на новые имена. Существующие `wp_ajax_*` action strings, nonce, request fields и payload contracts не менялись. Для двух `user_is_in_list()` в Core и Public сохранены исходные signatures независимо друг от друга.

**Проверка:** статически сверены declarations, wrappers, direct calls и callback registrations в обоих файлах. Runtime AJAX tests не выполнялись.

**Статистика:** 475 method declarations относительно исходного baseline 330; 139 public legacy method names сохранены через deprecated wrappers; 35 исходных public legacy methods остаются до Premium/third-party compatibility review.

**Коммиты кода:** Core `945bc37306262edd241c7715dd30db156f3b6c5d`; Public `6b840c472310e052074e0d9d7b3dbb61dede1713`.


## Дополнение: Dynamic Rules callbacks

**Дата:** 3 декабря 2026 года.  
**Файлы:** Core, Public и Dynamic Rules.

Восемь активных public static methods в `CodeMatrixB2B_Dynamic_Rules` переведены на имена без legacy-префикса. Все регистрации в Core/Public синхронизированы; прежние public method names сохранены static deprecated wrappers.

Список соответствий и точные file/line references приведены в `PHP-METHOD-CROSS-REFERENCE.md`. WooCommerce hook names, priorities, accepted_args, cart/price logic и return contracts не менялись. Два неиспользуемых hidden-price methods не переименовывались до Premium/third-party compatibility review.

**Проверка:** статически проверены все восемь declarations, wrappers и Core/Public registrations. Runtime WooCommerce price/cart tests не выполнялись.

**Статистика:** 483 method declarations относительно исходного baseline 330; 147 public legacy method names сохранены через deprecated wrappers; 27 исходных public legacy methods остаются до Premium/third-party compatibility review.

**Коммиты кода:** Core `3a35e98c7daacdec9ee657f89512e7f7777f0a15`; Public `2821792b2f92a96e752d520e2eb5923001c17e9a`; Dynamic Rules `f5b78f70db49ae35f19c3d44c513947252e67b53`.


## Дополнение: полный PHP file scan

**Дата:** 3 декабря 2026 года.  
**Scope:** все 23 PHP-файла репозитория на `main`.

Проведён поиск 141 уникального legacy method name из cross-reference по 11 PHP-файлам вне 12 class files: plugin bootstrap, welcome page, email templates и uninstall. Неожиданных ссылок на legacy method names не обнаружено.

В 12 собственных class files method declarations, wrappers и внутренние consumers отражены в `PHP-METHOD-CROSS-REFERENCE.md`. После последнего пакета 147 legacy public method declarations доступны через deprecated wrappers; 27 исходных public legacy declarations оставлены без переименования до Premium/third-party compatibility review.

**Результат:** в 11 non-class PHP files нет дополнительных внутренних consumers, требующих синхронизации. Это статическая проверка; PHP runtime, WordPress hooks и WooCommerce behavior требуют отдельного запуска в рабочей среде.


## Дополнение: завершение переименования оставшихся 27 PHP methods

**Дата:** 3 декабря 2026 года.  
**Ветка:** `main`.  
**Результат:** 27 оставшихся public methods переведены на имена без префикса `b2bking_`. Для каждого старое public name сохранено как deprecated compatibility wrapper с той же сигнатурой и прежней static/instance семантикой. Текущие declarations и wrapper line references приведены в `PHP-METHOD-CROSS-REFERENCE.md`.

- Admin: 23 метода переименованы в `admin/class-codematrix-b2b-admin.php`. Callback references для Custom Field и Conversation metaboxes синхронизированы с новыми именами.
- Global Helper: `b2bking_has_taxonomy()` → `has_taxonomy()`; `b2bking_clear_rules_caches()` → `clear_rules_caches()`. Legacy static wrappers сохранены.
- Dynamic Rules: `b2bking_dynamic_rule_hidden_price()` → `dynamic_rule_hidden_price()`; `b2bking_dynamic_rule_hidden_price_disable_purchasable()` → `dynamic_rule_hidden_price_disable_purchasable()`. Legacy static wrappers сохранены для возможных Premium/third-party callbacks.

**Границы изменения:** WordPress hooks/actions, CPT slugs, options/meta keys, AJAX contracts, CSS/DOM identifiers и физические имена файлов не переименовывались. Никакие файлы не переименовывались.

**Статическая проверка:** в трёх изменённых PHP-файлах найдены 27 новых declarations и 27 старых wrapper declarations. Для всех 27 старых имён сохранены wrappers. PHP lint и runtime-проверки WordPress/WooCommerce в этой среде не выполнялись.


## Дополнение: глобальная PHP-функция ограничения групп

**Дата:** 3 декабря 2026 года.  
**Файл:** `admin/class-codematrix-b2b-admin.php`.

- Внутренняя реализация переименована: `b2bking_limit_groups_number_text( $title )` → `codematrix_b2b_limit_groups_number_text( $title )`.
- Фильтр `enter_title_here` теперь регистрирует новое имя функции.
- Старое глобальное имя сохранено через `function_exists()`-guard и вызывает новую реализацию.
- Условие объявления и сама логика ограничения количества групп сохранены: функция объявляется в существующем `plugins_loaded` callback при наличии WooCommerce и отсутствии класса `B2bking`.
- CPT `b2bking_group`, данные и тексты функции не переименовывались.

**Проверка:** статически подтверждены одна новая declaration, одна legacy wrapper declaration и регистрация `enter_title_here` на новом имени. PHP lint и runtime filter test не выполнялись.


## 11. Сводная граница внутренней миграции и оставшихся compatibility identifiers

**Дата:** 2026-12-03. **Ветка:** `main`.

Внутреннее переименование не следует продолжать по одному лишь совпадению строки `b2bking`. По результатам актуальных проверок:

- Внутренние PHP-классы, реализации 174 legacy public methods, два private methods, внутренние обращения к accessor, используемые PHP-константы и gettext-вызовы переведены на CodeMatrix-имена. Старые публичные имена сохранены только там, где это предусмотрено compatibility wrappers/aliases.
- Локальные JS-функции и переменные, подтверждённые локальные DOM/PHP/CSS-связки и localized notice object переведены; прежние globals/aliases, нужные для совместимости, сохранены.
- WordPress/WooCommerce hooks, AJAX actions, CPT/role identifiers, storage keys, asset handles, metabox IDs и list-table integration keys не являются внутренними локальными именами для механической замены. Их сохранение зафиксировано в профильных разделах аудита.
- Оставшиеся CSS-only/Premium selectors без Core generator, а также selectors внешних notice-компонентов, сохранены как неподтверждённые внешние/legacy contracts. Отсутствие локального генератора не является доказательством неиспользования.
- Физические имена файлов, не содержащие `b2bking`, не переименовывались; новые переименования файлов в этой сводке не требуются.

**Решение:** этап внутреннего нейминга Core считается завершённым в пределах подтверждённых внутренних идентификаторов. Оставшиеся legacy-строки ведутся как compatibility/external inventory, а не как незавершённый список для массовой замены. Возвращаться к ним можно только при появлении конкретного локального consumer/source или отдельного решения о breaking migration. Runtime-проверки, перечисленные выше, остаются самостоятельной задачей и не подменяются статическим аудитом.
