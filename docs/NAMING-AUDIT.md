# Аудит нейминга исходного кода

**Ветка:** `main`  
**База аудита:** импортированный B2BKing 5.2.80  
**Статус:** первичная инвентаризация; код не изменялся.  
**Назначение:** зафиксировать текущие имена и целевые шаблоны до переименования.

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

## 4. Файлы, проверенные на первом проходе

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

## 5. Следующие таблицы аудита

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

## 6. Ограничения текущего этапа

1. Исходный код не переименовывался.
2. Целевые имена в таблицах — проектные соответствия, а не подтверждение безопасности переименования.
3. До изменения каждого семейства идентификаторов нужно найти все объявления, вызовы, динамические ссылки, callbacks и внешние интеграции.
4. Нельзя переименовывать сторонние библиотеки и vendor-части только из-за совпадения строки `b2bking`.


## 7. Согласованная последовательность переименования

Переименование выполняется по слоям, отдельными небольшими коммитами. На этом этапе PHP-классы, функции и WordPress API-идентификаторы не переименовываются.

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
