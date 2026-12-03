# Аудит связей CSS, разметки и JavaScript

**Примечание о нумерации:** в ходе последовательных аудитов часть исторических записей получила повторные номера. Первые записи сохраняют исходные номера; повторные обозначены буквенными суффиксами (`11a`, `12a`, `12b` и т. д.), чтобы ссылки на записи были однозначными без перенумерации всей истории.

**Ветка:** `main`  
**Основа:** исходник B2BKing 5.2.80 после переименования внутренних PHP-файлов.  
**Статус:** статический аудит собственного Core frontend завершён (разделы 88–96). Внедрённые локальные JS-переименования и сохранённые legacy/API-контракты отражены ниже; runtime-проверки выполняются отдельно.

## 1. Главный вывод

CSS, PHP-разметка и JavaScript тесно связаны через классы, ID, data-атрибуты, селекторы, события и WordPress enqueue handles. Переименовывать их нужно совместно, компонент за компонентом.

В первом проходе обнаружены четыре основные зоны: глобальный интерфейс WordPress-админки, настройки плагина, dashboard/отчёты и публичный интерфейс WooCommerce.

## 2. Собственные и смешанные CSS-файлы

| Файл | Размер | Предварительная роль | Решение |
|---|---:|---|---|
| `admin/assets/css/adminglobal.css` | около 175 KB | Основные стили административной части: меню, страницы плагина, metabox, отчёты, CRM и прочие интерфейсы | Собственный CSS; переименовывать только подтверждённые селекторы синхронно с PHP/JS. Имя файла сохранять |
| `admin/assets/css/adminstyle.css` | около 23 KB | Стили настроек, внутренних вкладок, форм и upgrade-страницы | Собственный CSS настроек; проверять и переименовывать только подтверждённые селекторы. Имя файла сохранять |
| `includes/assets/css/style.css` | около 44 KB | Публичные интерфейсы: предложения, беседы, bulk order, registration, subaccounts и другие функции | Собственный CSS; имя `style.css` сохранять, менять только подтверждённые селекторы вместе с фактической разметкой |
| `admin/assets/dashboard/cssjs/dashboardstyle.min.css` | около 470 KB | Смешанный собранный файл: стили dashboard и большой набор общих классов/иконок | Имя файла сохранять; не выполнять массовую замену, сначала отделить собственные селекторы от встроенных библиотечных стилей |

В CSS-файлах встречаются как имена с подчёркиваниями (`b2bking_...`), так и с дефисами (`b2bking-...`). В `adminglobal.css` присутствуют также CSS custom properties с коротким префиксом `--bk-`. Их назначение и происхождение надо проверить отдельно перед переименованием.

## 3. Собственные JavaScript-файлы

| Файл | Размер | Назначение по содержимому | Связанные области |
|---|---:|---|---|
| `admin/assets/js/adminglobal.js` | около 155 KB | Общие события и динамическое поведение админки, таблиц, CRM, групп, правил, предложений и других экранов | Глобальная админка; наибольшее количество селекторов |
| `admin/assets/js/admin.js` | около 2.7 KB | Вкладки настроек, Semantic UI и переключение формы настроек | Настройки |
| `admin/assets/js/adminnotice.js` | около 4.3 KB | Закрытие/сохранение состояния административных уведомлений | Глобальные уведомления |
| `admin/assets/dashboard/cssjs/dashboard.js` | около 5.9 KB | Переключение периода и обновление показателей/графиков dashboard | Dashboard и отчёты |

### Файлы, которые не следует переименовывать как собственный JavaScript

| Файл или группа | Основание | Решение |
|---|---|---|
| `admin/assets/js/common.js` | В начале файла указан исходный путь `wp-admin/js/common.js` | Рассматривать как код WordPress Core; не переименовывать |
| `admin/assets/dashboard/chartist/*` | Chartist и tooltip plugin | Сторонняя библиотека; не переименовывать |
| `includes/assets/lib/dataTables/*` | DataTables и расширения | Сторонняя библиотека; не переименовывать |
| `includes/assets/lib/select2/*` | Select2 | Сторонняя библиотека; не переименовывать |
| `includes/assets/lib/semantic/*` | Semantic UI | Сторонняя библиотека; не переименовывать |
| `includes/assets/lib/notify/*`, `pdfmake/*`, `popper/*`, `sweetalert/*` | Отдельные JS-библиотеки | Сторонний код; не переименовывать |

## 4. PHP-разметка и места подключения

| Источник | Что найдено | Связь |
|---|---|---|
| `admin/class-codematrix-b2b-admin.php` | Основной объём административной HTML-разметки, динамические классы и ID metabox/экранов | `adminglobal.css`, `adminstyle.css`, `adminglobal.js`, `admin.js` |
| `public/class-codematrix-b2b-public.php` | Регистрация публичных ресурсов и функции публичной части | `includes/assets/css/style.css` |
| `includes/class-codematrix-b2b.php` | Основная логика и отдельная HTML-разметка/иконки CRM | Административные и публичные интеграции |
| `admin/welcome/welcome-page.php` | Отдельная welcome-страница с собственными классами `b2bking-welcome-preview...` и встроенными стилями | Самостоятельная связка welcome-страницы |

Отдельные интерфейсы могут формироваться динамически или через WordPress/WooCommerce hooks. Поэтому поиск только по статическим атрибутам `class=` и `id=` не является полным доказательством отсутствия разметки в остальных местах.

## 5. WordPress enqueue и handles

Ниже перечислены собственные ресурсы и их текущие handles, найденные в `admin/class-codematrix-b2b-admin.php` и `public/class-codematrix-b2b-public.php`.

| Ресурс | Текущий handle | Файл |
|---|---|---|
| Глобальный admin CSS | `b2bking_global_admin_style` | `admin/assets/css/adminglobal.css` |
| Глобальный admin JS | `b2bking_global_admin_script` | `admin/assets/js/adminglobal.js` |
| Уведомления JS | `codematrix-b2b-admin-notices` | `admin/assets/js/adminnotice.js` |
| CSS настроек | `codematrix-b2b-admin-style` | `admin/assets/css/adminstyle.css` |
| JS настроек | `codematrix-b2b-admin-script` | `admin/assets/js/admin.js` |
| Dashboard CSS | `b2bking_admin_dashboard` | `admin/assets/dashboard/cssjs/dashboardstyle.min.css` |
| Dashboard JS | `b2bking_admin_dashboard` | `admin/assets/dashboard/cssjs/dashboard.js` |
| Public CSS | `b2bking_style` | `includes/assets/css/style.css` |

Handles внешних библиотек (например, `semantic`, `select2`, `dataTables`, `chartist`, `sweetalert2`) не следует автоматически переименовывать вместе с собственными handles: они могут совпадать с общепринятыми именами интеграций и зависимостей.

## 6. Первичные группы компонентов

| Группа | Примеры текущих классов / ID | Основные файлы | Приоритет аудита |
|---|---|---|---|
| Глобальная оболочка админки | `b2bking_admin_header_bar`, `b2bking_admin_overlay`, `b2bking_admin_wrapper` | `adminglobal.css`, `adminglobal.js`, admin PHP | Высокий; затрагивает много экранов |
| Группы и способы оплаты/доставки | `b2bking_group_payment_shipping_methods_container`, `b2bking_group_visibility_container` | `adminglobal.css`, `adminglobal.js`, admin PHP | Средний |
| Роли и регистрационные поля | `b2bking_custom_role_settings_metabox_container`, `b2bking_custom_field_settings_metabox_container` | `adminglobal.css`, admin PHP | Средний |
| Динамические правила | `b2bking_rule_select_what`, `b2bking_dynamic_rule_condition_add_button` | `adminglobal.css`, `adminglobal.js`, admin PHP | Высокий; много динамических элементов |
| Предложения | `b2bking_offer_access_metabox`, `b2bking_admin_offer_textarea` | `adminglobal.css`, `adminglobal.js`, admin PHP | Средний |
| Беседы и CRM | `b2bking_conversation_messages_container`, `b2bking-crm-panel` | `adminglobal.css`, `adminglobal.js`, admin PHP | Высокий; есть динамическое добавление элементов |
| Отчёты и dashboard | `b2bking_dashboard_wrapper`, `b2bking_reports_page_wrapper` | Dashboard CSS/JS, `adminglobal.css`, admin PHP | Средний |
| Настройки | `b2bking_admin_form`, `b2bking_attached_content_wrapper` | `adminstyle.css`, `admin.js`, admin PHP | Хороший кандидат для первого небольшого компонента |
| Публичные предложения/беседы | `b2bking_myaccount_individual_offer_container`, `b2bking_myaccount_individual_conversation_container` | `style.css`, публичные hooks/templates — точные места ещё нужно проследить | Средний |
| Bulk Order (Premium) | `b2bking_bulkorder_*` | В текущем исходнике публичная форма не реализована: admin callback `b2bking_orderform_page_content()` показывает только экран предложения Premium. В `style.css` остались CSS-правила этой Premium-функции без локального генератора разметки/JS | Не переименовывать CSS-остатки как активный интерфейс |
| Регистрация и subaccounts | `b2bking_custom_registration_field`, `b2bking_subaccounts_container` | `style.css`, публичные hooks/templates — точные места ещё нужно проследить | Средний |
| Welcome screen | `b2bking-welcome-preview`, `b2bking-welcome-preview__...` | `admin/welcome/welcome-page.php` со встроенным CSS | Низкий; отдельный автономный блок |

Группы с публичными CSS-селекторами пока отражают семейства стилей. Точные точки генерации всей соответствующей разметки ещё предстоит подтвердить, прежде чем менять их имена.

**Уточнение по Bulk Order:** проверка `admin/class-codematrix-b2b-admin.php` показала, что `b2bking_orderform_page_content()` выводит только страницу-предложение Premium с демо-ссылками и GIF, а не саму форму. Следовательно, `b2bking_bulkorder_*` в stylesheet — остатки Premium-интерфейса, а не активная frontend-связка текущего бесплатного исходника. Эти селекторы не переименовывать и не удалять без отдельного решения о реализации Bulk Order.

## 7. Количественные результаты первичного сканирования

Для файлов собственного CSS, основных JS и четырёх основных PHP-источников разметки выполнен первичный поиск имён с префиксом `b2bking`.

| Проверка | Найдено |
|---|---:|
| Уникальные class-селекторы в четырёх основных CSS-файлах | 662 |
| Уникальные ID-селекторы в этих CSS-файлах | 161 |
| Уникальные имена классов в просмотренной PHP-разметке | 424 |
| Уникальные ID в просмотренной PHP-разметке | 118 |
| Уникальные JS-селекторы/имена с префиксом продукта в четырёх собственных JS-файлах | 240 |
| Совпадения CSS class и PHP markup class | 326 |
| Совпадения CSS ID и PHP markup ID | 62 |

Это результаты поиска по текстовым шаблонам, а не AST/CSSOM-парсинга. Динамически собранные селекторы, классы в массивах, шаблонах WooCommerce и inline-скриптах могут потребовать дополнительной проверки. Количества нужны для оценки объёма, а не для автоматической замены.

## 8. Особые ограничения

1. Классы вида `.toplevel_page_b2bkingcore`, `.post-type-b2bking_rule` и подобные генерируются WordPress на основе menu slug и CPT. Их нельзя менять в CSS/JS отдельно от будущего переименования соответствующих WordPress-идентификаторов.
2. Классы и ID WordPress, WooCommerce, Select2, Semantic UI, DataTables и Chartist не являются собственными идентификаторами плагина. Их сохраняем.
3. В `codematrix-b2b-dashboard.min.css` смешаны собственные и общие стили. Массовая замена в этом файле запрещена до выяснения происхождения каждого блока.
4. Имена enqueue handles и JS localized objects связаны с PHP. Их изменение требует одновременного обновления PHP-регистрации и всех JS-потребителей.
5. Не начинать с глобальной замены `b2bking` на `codematrix-b2b`: часть совпадений является WordPress API, vendor-кодом, CSS-классами библиотек или идентификаторами внешних расширений.

## 9. Предлагаемая первая связка

Для первого небольшого практического этапа предлагается экран настроек: `adminstyle.css` + `admin.js` + соответствующая разметка в `admin/class-codematrix-b2b-admin.php`.

Перед изменением нужно отдельно проследить, какие классы и ID экрана настроек реально используются в этих двух ресурсах и в PHP-разметке, а также исключить общие классы Semantic UI/WordPress. После этого можно утвердить узкую таблицу соответствий и сделать одну согласованную правку.


## 10. Первая связка: экран настроек

**Статус:** пользователь подтвердил успешную проверку на тестовом стенде; связка принята.

### Физические файлы и WordPress handles

| Было | Стало |
|---|---|
| Файл стилей настроек: `admin/assets/css/adminstyle.css` | Имя файла сохранено; ошибочное промежуточное переименование отменено |
| Скрипт настроек: `admin/assets/js/admin.js` | Имя файла сохранено; ошибочное промежуточное переименование отменено |
| Style handle `b2bking_admin_style` | `codematrix-b2b-admin-style` |
| Script handle `b2bking_admin_script` | `codematrix-b2b-admin-script` |

Обновлены PHP enqueue-пути и handles, а также селектор в `adminglobal.js`, который проверяет автоматически создаваемый WordPress DOM ID stylesheet handle.

### Согласованно переименованные классы

| Было | Стало |
|---|---|
| `b2bking_setting_description` | `codematrix-b2b-setting-description` |
| `b2bking_menu_description` | `codematrix-b2b-menu-description` |
| `b2bking_attached_content_wrapper` | `codematrix-b2b-attached-content-wrapper` |
| `b2bking_plugin_status_container` | `codematrix-b2b-plugin-status-container` |
| `b2bking_registrationsettings_tab` | `codematrix-b2b-registration-settings-tab` |
| `b2bking_settings_saved_swal_title` | `codematrix-b2b-settings-saved-swal-title` |
| `b2bking_upgrade_showcase` | `codematrix-b2b-upgrade-showcase` |
| `b2bking_upgrade_hero` | `codematrix-b2b-upgrade-hero` |
| `b2bking_upgrade_hero_copy` | `codematrix-b2b-upgrade-hero-copy` |
| `b2bking_upgrade_hero_panel` | `codematrix-b2b-upgrade-hero-panel` |
| `b2bking_upgrade_eyebrow` | `codematrix-b2b-upgrade-eyebrow` |
| `b2bking_upgrade_title` | `codematrix-b2b-upgrade-title` |
| `b2bking_upgrade_lead` | `codematrix-b2b-upgrade-lead` |
| `b2bking_upgrade_badges` | `codematrix-b2b-upgrade-badges` |
| `b2bking_upgrade_badge` | `codematrix-b2b-upgrade-badge` |
| `b2bking_upgrade_cta_row` | `codematrix-b2b-upgrade-cta-row` |
| `b2bking_upgrade_primary_button` | `codematrix-b2b-upgrade-primary-button` |
| `b2bking_upgrade_secondary_link` | `codematrix-b2b-upgrade-secondary-link` |
| `b2bking_upgrade_panel_label` | `codematrix-b2b-upgrade-panel-label` |
| `b2bking_upgrade_panel_value` | `codematrix-b2b-upgrade-panel-value` |
| `b2bking_upgrade_panel_subvalue` | `codematrix-b2b-upgrade-panel-subvalue` |
| `b2bking_upgrade_panel_description` | `codematrix-b2b-upgrade-panel-description` |
| `b2bking_upgrade_panel_list` | `codematrix-b2b-upgrade-panel-list` |
| `b2bking_upgrade_section_header` | `codematrix-b2b-upgrade-section-header` |
| `b2bking_upgrade_section_copy` | `codematrix-b2b-upgrade-section-copy` |
| `b2bking_upgrade_section_kicker` | `codematrix-b2b-upgrade-section-kicker` |
| `b2bking_upgrade_grid` | `codematrix-b2b-upgrade-grid` |
| `b2bking_upgrade_card` | `codematrix-b2b-upgrade-card` |
| `b2bking_upgrade_card_icon` | `codematrix-b2b-upgrade-card-icon` |
| `b2bking_upgrade_card_body` | `codematrix-b2b-upgrade-card-body` |
| `b2bking_upgrade_footer` | `codematrix-b2b-upgrade-footer` |

### Согласованно переименованные ID

| Было | Стало |
|---|---|
| `b2bking_admin_form` | `codematrix-b2b-admin-form` |
| `b2bking_admin_wrapper` | `codematrix-b2b-admin-wrapper` |
| `b2bking_admin_menu` | `codematrix-b2b-admin-menu` |
| `b2bking_menu_logo` | `codematrix-b2b-menu-logo` |
| `b2bking_tabs_wrapper` | `codematrix-b2b-tabs-wrapper` |
| `b2bking-admin-submit` | `codematrix-b2b-admin-submit` |
| `b2bking_current_tab_setting_input` | `codematrix-b2b-current-tab-setting-input` |

В той же связке обновлены 14 CSS custom properties с префиксом `--b2bking-` на `--codematrix-b2b-`.

### Что сознательно оставлено без изменений

- Семантические классы Semantic UI (`.ui`, `.menu`, `.item`, `.message` и др.).
- Общие селекторы WordPress и WooCommerce.
- Локализованный глобальный JS-объект `b2bking` переименован в `codematrixB2B`; PHP `wp_localize_script()` и все обращения в `admin.js` и `adminglobal.js` обновлены синхронно.
- Контейнер `b2bking_upgrade_premium_settings`: он используется не только на экране настроек, но и в других административных экранах; его переименование отложено до отдельной связки Upgrade UI.
- Селекторы `.b2bking_upgrade_icon` и `.b2bking_upgrade_list`: в просмотренной разметке их источник не найден, поэтому оставлены до трассировки.
- Селектор `.b2bking_purchase_lists_language_setting`: в просмотренной разметке его точный источник не найден, поэтому он не переименован до трассировки.
- Остальные не подтверждённые селекторы в `adminstyle.css`, которые могут относиться к другим экранам.
- Внешние CSS/JS-библиотеки и их handles.

### Проверки после обновления

1. Открыть страницу настроек плагина и убедиться, что меню, вкладки и контент отображаются без потери стилей.
2. Переключить вкладки и проверить плавную смену содержимого.
3. Изменить настройку и сохранить форму; проверить, что после сохранения остаётся активной нужная вкладка.
4. Проверить уведомление об успешном сохранении.
5. Открыть инструменты плагина, чтобы убедиться, что новое подключение CSS/JS не сломало этот экран.
6. Проверить консоль браузера и PHP-журнал на ошибки и отсутствующие ресурсы.


Пользователь подтвердил, что экран настроек работает после переименования файлов, CSS-классов, ID, разметки, JavaScript-селекторов и enqueue handles. Первая связка принята. Отдельные результаты по каждому тестовому сценарию не фиксировались.


## 11. Следующая связка: CRM-карточка клиента

**Статус:** пользователь подтвердил, что CRM-карточка работает; связка принята.

### Границы компонента

Переименована CRM-карточка пользователя в административном списке клиентов: иконки открытия карточки, модальное окно, вкладки обзора/заметок/файлов/заказов/подучётных записей, операции с файлами и сохранение заметок.

### Файлы

| Файл | Что изменено |
|---|---|
| `admin/assets/css/adminglobal.css` | CRM class selectors, классы оболочки и анимации SweetAlert |
| `admin/assets/js/adminglobal.js` | Делегированные DOM-селекторы и customClass/showClass/hideClass модального окна |
| `admin/class-codematrix-b2b-admin.php` | CRM markup, классы карточки и DOM ID контейнера |
| `includes/class-codematrix-b2b.php` | Разметка CRM-иконок в строке клиента |

### Правило замены

Все собственные CSS-классы компонента с префиксом `b2bking-crm-` приведены к `codematrix-b2b-crm-`. Это затронуло 62 различных имени класса, включая модификаторы статусов/заказов и варианты отображения. DOM ID `b2bking_crm_hub_container` переименован в `codematrix-b2b-crm-hub-container`.

Имена CSS keyframes `b2bkingCrmEnter` / `b2bkingCrmExit` согласованно приведены к `codematrixB2BCrmEnter` / `codematrixB2BCrmExit`.

### Что оставлено без изменений

- AJAX action names: `b2bking_crm_panel`, `b2bking_crm_save_notes`, `b2bking_crm_upload_file`, `b2bking_crm_download_file`, `b2bking_crm_remove_file`.
- User meta keys: `b2bking_crm_notes`, `b2bking_crm_files`.
- jQuery event namespaces `bk_crm_*`.
- Внутренние PHP-методы и функции, названия файлов, PHP hooks, nonce names и формат передаваемых данных.
- Общие классы WordPress/WooCommerce, SweetAlert2 и базовые классы кнопок.

Эти элементы не относятся к переименованию DOM-классов; их нужно рассматривать в отдельном аудите PHP/API/хранилища.

### Проверки на стенде

1. В списке клиентов открыть CRM-карточку по иконке пользователя.
2. Переключить вкладки: обзор, заметки, файлы, заказы и подучётные записи.
3. Сохранить заметку и убедиться, что статус операции отображается.
4. Открыть/скачать регистрационный и загруженный файл.
5. Загрузить файл, удалить его и проверить обновление списка.
6. Проверить, что таблица клиентов, модальное окно и адаптивность отображаются корректно.
7. Проверить консоль браузера и PHP-журнал.

AJAX action names и ключи user meta намеренно не менялись, поэтому проверка этих операций одновременно подтверждает сохранение текущих серверных контрактов.


### Результат проверки

Пользователь подтвердил успешную работу CRM-карточки после переименования CSS-классов, DOM ID и связанных селекторов в PHP-разметке и JavaScript. Компонент принят. Детальные результаты отдельных операций (заметки, загрузка/скачивание/удаление файлов, заказы и подучётные записи) отдельно не протоколировались.


## 12. Третья связка: постоянное закрытие административных уведомлений

**Статус:** связка уведомлений обновлена в `main`; физическое имя `adminnotice.js` восстановлено по прямому решению пользователя. Статические связи проверены; пользователь подтвердил отображение уведомления и сохранение его закрытия после обновления страницы. Проверен один тип уведомления.

### Границы компонента

Переименована связка уведомлений, для которых скрипт сохраняет закрытие через AJAX: предупреждение о WooCommerce и справочные уведомления на административных страницах плагина.

### Файлы

| Было | Стало | Что изменено |
|---|---|---|
| `admin/assets/js/codematrix-b2b-admin-notices.js` | `admin/assets/js/adminnotice.js` (исходное имя восстановлено) | Физическое имя возвращено; JS-селекторы девяти типов уведомлений не затрагивались этим возвратом |
| Style / script assets в `admin/assets/css/adminglobal.css` | Тот же файл | Переименованы соответствующие CSS-селекторы |
| `admin/class-codematrix-b2b-admin.php` | Тот же файл | Обновлены enqueue path, script handle и PHP-разметка уведомлений |

Script handle `b2bking_global_admin_notice_script` заменён на `codematrix-b2b-admin-notices`. Путь подключения остаётся `assets/js/adminnotice.js`; физическое имя `adminnotice.js` восстановлено по прямому решению пользователя.

### Таблица переименованных классов

| Было | Стало |
|---|---|
| `b2bking_activate_woocommerce_notice` | `codematrix-b2b-activate-woocommerce-notice` |
| `b2bking_quotefields_howto_notice` | `codematrix-b2b-quote-fields-howto-notice` |
| `b2bking_groups_howto_notice` | `codematrix-b2b-groups-howto-notice` |
| `b2bking_conversations_howto_notice` | `codematrix-b2b-conversations-howto-notice` |
| `b2bking_offers_howto_notice` | `codematrix-b2b-offers-howto-notice` |
| `b2bking_rules_howto_notice` | `codematrix-b2b-rules-howto-notice` |
| `b2bking_roles_howto_notice` | `codematrix-b2b-roles-howto-notice` |
| `b2bking_fields_howto_notice` | `codematrix-b2b-fields-howto-notice` |
| `b2bking_customers_howto_notice` | `codematrix-b2b-customers-howto-notice` |

### Что сознательно оставлено без изменений

- `b2bking_groupsrules_howto_notice` и `b2bking_review_notice_button_permanent` остаются в JS как legacy-селекторы. До отдельной трассировки источника разметки их не переименовывать.
- `b2bking_dismiss_onboarding_notice` относится к отдельному потоку onboarding-уведомления и не входит в эту связку.
- AJAX actions `codematrix_b2b_dismiss_*` зарегистрированы в Core PHP; прежние `b2bking_dismiss_*` registrations сохранены для совместимости. PHP callbacks, user meta keys и nonce action `b2bking_notice_security_nonce` не переименовывались. JS использует `codematrixB2BNotice`; старый localized object `b2bking_notice` оставлен в PHP как compatibility alias.
- Общий body class `b2bking-wp-7-plus`, WordPress notice classes и общие селекторы WordPress не менялись.
- Text domain и другие интеграционные идентификаторы не затрагивались.

### Результат проверки на стенде

Пользователь подтвердил, что уведомление отображается. После закрытия уведомления и обновления страницы оно повторно не появляется. Это ожидаемое поведение: закрытие сохраняется для текущего пользователя. Проверен один тип уведомления; остальные типы и консоль/сетевые запросы отдельно не проверялись.

### Статические проверки после коммита

- Все девять новых имён присутствуют в PHP-разметке/JavaScript/CSS там, где они используются.
- Старые варианты этих девяти классов отсутствуют в изменённых PHP, JS и CSS.
- Физический путь `admin/assets/js/adminnotice.js` используется; enqueue handle — `codematrix-b2b-admin-notices`. Старый handle `b2bking_global_admin_notice_script` не используется.
- Локализованный объект, nonce, AJAX actions и соответствующие user meta keys сохранены.
- Проверка выполнена чтением файлов из GitHub после коммита; функциональная проверка одного уведомления подтверждена пользователем.

### Проверка на стенде

1. Открыть административные разделы плагина, где отображаются доступные справочные уведомления (клиенты, правила, роли, поля, группы, предложения, беседы).
2. Закрыть уведомление штатной кнопкой WordPress.
3. Обновить страницу и убедиться, что закрытое уведомление не появляется снова.
4. Проверить несколько разных типов уведомлений, чтобы убедиться, что AJAX сохранение работает для разных обработчиков.
5. Проверить консоль браузера, сетевые запросы AJAX и PHP-журнал.

Предупреждение об отсутствии WooCommerce проверяется только если оно появляется в обычном тестовом состоянии; специально отключать WooCommerce ради проверки не требуется. Остальные типы уведомлений остаются непроверенными.


## 13. Четвёртая связка: способы оплаты и доставки в карточке группы

**Статус:** изменения внесены в `main`; ожидается функциональная проверка пользователем на стенде.

### Границы компонента

Переименованы собственные CSS-классы блока **Shipping and Payment Methods** в редакторе группы. Связка включает PHP-разметку, стили и JavaScript-обработчик изменения чекбоксов.

### Таблица переименования

| Было | Стало |
|---|---|
| `b2bking_group_payment_shipping_methods_container` | `codematrix-b2b-group-payment-shipping-methods-container` |
| `b2bking_group_payment_shipping_methods_container_element` | `codematrix-b2b-group-payment-shipping-methods-container-element` |
| `b2bking_group_payment_shipping_methods_container_element_method` | `codematrix-b2b-group-payment-shipping-methods-container-element-method` |
| `b2bking_group_payment_shipping_methods_container_element_method_checkbox` | `codematrix-b2b-group-payment-shipping-methods-container-element-method-checkbox` |
| `b2bking_group_payment_shipping_methods_container_element_method_name` | `codematrix-b2b-group-payment-shipping-methods-container-element-method-name` |
| `b2bking_group_payment_shipping_methods_container_element_title` | `codematrix-b2b-group-payment-shipping-methods-container-element-title` |
| `b2bking_group_payment_shipping_methods_container_element_title_icon_payment` | `codematrix-b2b-group-payment-shipping-methods-container-element-title-icon-payment` |
| `b2bking_group_payment_shipping_methods_container_element_title_icon_shipping` | `codematrix-b2b-group-payment-shipping-methods-container-element-title-icon-shipping` |

### Файлы

| Файл | Изменения |
|---|---|
| `admin/class-codematrix-b2b-admin.php` | PHP-разметка блока и классы элементов |
| `admin/assets/css/adminglobal.css` | CSS-селекторы, включая составные селекторы WordPress 7+ |
| `admin/assets/js/adminglobal.js` | Делегированный обработчик изменения чекбоксов |

### Что оставлено без изменений

- ID метабокса `b2bking_group_payment_shipping_metabox` и callback `b2bking_group_payment_shipping_metabox_content`.
- Имена PHP-методов и функций.
- Атрибуты `name` и `id` чекбоксов `b2bking_group_shipping_method_*` и `b2bking_group_payment_method_*`: они связаны с сохранением настроек группы.
- Серверные ключи/данные, WordPress hooks, AJAX actions и настройки WooCommerce.
- Классы `b2bking_group_payment_shipping_information_box*`: в текущем коде они используются в другом интерфейсе (связь поля регистрации с Billing), поэтому не входят в эту связку.
- Остальные классы групп, пользователей, способов доставки/оплаты и сторонние селекторы.

### Статические проверки

- Все восемь новых CSS-классов согласованно обновлены в PHP-разметке, CSS и JS там, где они используются.
- Старые варианты восьми классов отсутствуют в трёх изменённых файлах.
- ID/name чекбоксов, ID метабокса и PHP callback сохранены.
- Обработчик JS по-прежнему отмечает форму как изменённую при переключении способа доставки/оплаты.

### Проверка на стенде

1. Открыть **B2BKing → Groups**.
2. Открыть существующую группу на редактирование.
3. Найти метабокс **Shipping and Payment Methods**.
4. Убедиться, что блок оплаты и доставки отображается корректно, включая подписи и чекбоксы.
5. Переключить один способ доставки и один способ оплаты: кнопка сохранения должна показать, что есть несохранённые изменения.
6. Сохранить группу, обновить страницу и проверить, что выбранные значения сохранились.
7. Проверить консоль браузера и PHP-журнал.

Функциональная проверка ещё не подтверждена пользователем.


## 14. Результат пятой frontend-связки: способы оплаты и доставки группы

**Статус:** пользователь подтвердил успешную функциональную проверку на тестовом стенде; связка принята.

После переименования восьми CSS/DOM-классов пользователь проверил блок способов оплаты и доставки в редакторе группы. Компонент работает. ID метабокса, PHP callback, имена и ID полей хранения настроек, а также серверные контракты сохранены.

Изменения кода: коммит `7bbcb124abbd67249351247f05054ff6a1da33f2`.


## 15. Пятая frontend-связка: настройки роли регистрации

**Статус:** изменения внесены в `main`; ожидается функциональная проверка пользователем.

### Границы компонента

Переименованы собственные CSS-классы метабокса настроек типа записи Registration Roles: статус роли, обязательность ручного подтверждения, группа автоматического назначения, признак «Non-Selectable» и информационная панель. CSS, PHP-разметка и JS-селектор поля Approval required обновлены согласованно.

### Таблица переименования

| Было | Стало |
|---|---|
| `b2bking_custom_role_settings_metabox_container_element_checkbox_container` | `codematrix-b2b-registration-role-element-checkbox-container` |
| `b2bking_custom_role_settings_metabox_container_element_checkbox_nonselectable` | `codematrix-b2b-registration-role-element-checkbox-nonselectable` |
| `b2bking_custom_role_settings_metabox_container_element_checkbox_name` | `codematrix-b2b-registration-role-element-checkbox-name` |
| `b2bking_custom_role_settings_metabox_container_element_title_icon` | `codematrix-b2b-registration-role-element-title-icon` |
| `b2bking_custom_role_settings_metabox_information_box_icon` | `codematrix-b2b-registration-role-information-box-icon` |
| `b2bking_custom_role_approval_sort_container_element_select_container` | `codematrix-b2b-registration-role-approval-sort-element-select-container` |
| `b2bking_custom_role_settings_metabox_container_element_checkbox` | `codematrix-b2b-registration-role-element-checkbox` |
| `b2bking_custom_role_settings_metabox_container_element_select` | `codematrix-b2b-registration-role-element-select` |
| `b2bking_custom_role_settings_metabox_container_element_title` | `codematrix-b2b-registration-role-element-title` |
| `b2bking_custom_role_settings_metabox_information_box` | `codematrix-b2b-registration-role-information-box` |
| `b2bking_custom_role_approval_sort_container_element` | `codematrix-b2b-registration-role-approval-sort-element` |
| `b2bking_automatic_approval_customer_group_select` | `codematrix-b2b-registration-role-automatic-approval-group-select` |
| `b2bking_custom_role_approval_sort_container` | `codematrix-b2b-registration-role-approval-sort` |
| `b2bking_custom_role_settings_metabox_container_element` | `codematrix-b2b-registration-role-element` |
| `b2bking_custom_role_settings_metabox_container` | `codematrix-b2b-registration-role-settings` |

### Файлы

| Файл | Изменения |
|---|---|
| `admin/class-codematrix-b2b-admin.php` | CSS-классы PHP-разметки метабокса |
| `admin/assets/css/adminglobal.css` | Селекторы метабокса и адаптивные правила |
| `admin/assets/js/adminglobal.js` | Селектор поля Approval required в обработчике изменения |

### Что оставлено без изменений

- CPT slug `b2bking_custom_role`, ID метабокса и PHP callback.
- Имена полей формы и ключи post meta: `b2bking_custom_role_status`, `b2bking_custom_role_approval`, `b2bking_custom_role_automatic_approval_group`, `b2bking_non_selectable`.
- Имена POST-полей, совпадающие с прежними CSS-классами: `b2bking_custom_role_settings_metabox_container_element_checkbox`, `b2bking_custom_role_settings_metabox_container_element_select`, `b2bking_custom_role_settings_metabox_container_element_checkbox_nonselectable`, `b2bking_automatic_approval_customer_group_select`.
- PHP callbacks, WordPress hooks, nonce/сохранение данных и интеграционные идентификаторы.
- Селектор `.b2bking_automatic_approval_customer_group_container` в JS оставлен без изменений: соответствующий класс отсутствует в PHP-разметке, поэтому он требует отдельного выяснения, а не слепого переименования.

### Статические проверки

- Все перечисленные новые CSS-классы присутствуют в PHP-разметке и CSS там, где применяются.
- JS-селектор Approval required синхронизирован с новым классом.
- Старые CSS-классы отсутствуют в CSS и в атрибутах `class` PHP-разметки.
- Имена полей формы и ключи сохранения остались прежними.
- Селектор без соответствующей разметки не изменён.

### Проверка на стенде

1. Открыть **B2BKing → Registration Roles**.
2. Открыть существующую роль на редактирование.
3. Проверить отображение статуса, Approval required, Automatic Approval to Group, Non-Selectable и информационной панели.
4. Изменить статус и настройки роли, сохранить запись.
5. Обновить страницу и проверить, что значения сохранились.
6. Проверить консоль браузера и PHP-журнал.

Пользователь подтвердил, что редактор Rules работает после обновления. Связка принята.


## 16. Шестая frontend-связка: редактор полей регистрации

**Статус:** изменения внесены в `main`; ожидается функциональная проверка пользователем.

### Границы компонента

Переименованы 44 собственных класса интерфейса (42 класса со стилями и 2 дополнительных класса разметки) интерфейса редактирования полей регистрации: верхняя панель настроек поля, статус, роль регистрации, обязательность, сортировка, редактируемость, нижняя панель типа поля, подписи/placeholder, варианты выбора, а также вспомогательные селекторы категорий и mapping input. CSS, PHP-разметка и JS-селекторы обновлены согласованно.

### Таблица переименования

| Было | Стало |
|---|---|
| `b2bking_custom_field_settings_metabox_top_column_registration_role_title_icon` | `codematrix-b2b-registration-field-top-column-registration-role-title-icon` |
| `b2bking_custom_field_settings_metabox_top_column_editable_checkbox_container` | `codematrix-b2b-registration-field-top-column-editable-checkbox-container` |
| `b2bking_custom_field_settings_metabox_bottom_label_and_placeholder_container` | `codematrix-b2b-registration-field-bottom-label-and-placeholder-container` |
| `b2bking_custom_field_settings_metabox_top_column_status_checkbox_container` | `codematrix-b2b-registration-field-top-column-status-checkbox-container` |
| `b2bking_custom_field_settings_metabox_top_column_registration_role_select` | `codematrix-b2b-registration-field-top-column-registration-role-select` |
| `b2bking_custom_field_settings_metabox_bottom_field_placeholder_title_icon` | `codematrix-b2b-registration-field-bottom-field-placeholder-title-icon` |
| `b2bking_custom_field_settings_metabox_top_column_registration_role_title` | `codematrix-b2b-registration-field-top-column-registration-role-title` |
| `b2bking_custom_field_settings_metabox_top_column_required_checkbox_input` | `codematrix-b2b-registration-field-top-column-required-checkbox-input` |
| `b2bking_custom_field_settings_metabox_top_column_editable_checkbox_input` | `codematrix-b2b-registration-field-top-column-editable-checkbox-input` |
| `b2bking_custom_field_settings_metabox_bottom_field_label_input_container` | `codematrix-b2b-registration-field-bottom-field-label-input-container` |
| `b2bking_custom_field_settings_metabox_top_column_status_checkbox_input` | `codematrix-b2b-registration-field-top-column-status-checkbox-input` |
| `b2bking_custom_field_settings_metabox_top_column_status_checkbox_name` | `codematrix-b2b-registration-field-top-column-status-checkbox-name` |
| `b2bking_custom_field_settings_metabox_bottom_field_placeholder_title` | `codematrix-b2b-registration-field-bottom-field-placeholder-title` |
| `b2bking_custom_field_settings_metabox_top_column_required_title_icon` | `codematrix-b2b-registration-field-top-column-required-title-icon` |
| `b2bking_custom_field_settings_metabox_top_column_editable_title_icon` | `codematrix-b2b-registration-field-top-column-editable-title-icon` |
| `b2bking_custom_field_settings_metabox_bottom_user_choices_title_icon` | `codematrix-b2b-registration-field-bottom-user-choices-title-icon` |
| `b2bking_custom_field_settings_metabox_bottom_field_label_title_icon` | `codematrix-b2b-registration-field-bottom-field-label-title-icon` |
| `b2bking_custom_field_settings_metabox_top_column_status_title_icon` | `codematrix-b2b-registration-field-top-column-status-title-icon` |
| `b2bking_custom_field_settings_metabox_top_column_registration_role` | `codematrix-b2b-registration-field-top-column-registration-role` |
| `b2bking_custom_field_settings_metabox_bottom_field_type_title_icon` | `codematrix-b2b-registration-field-bottom-field-type-title-icon` |
| `b2bking_custom_field_settings_metabox_top_column_sort_title_icon` | `codematrix-b2b-registration-field-top-column-sort-title-icon` |
| `b2bking_custom_field_settings_metabox_bottom_user_choices_title` | `codematrix-b2b-registration-field-bottom-user-choices-title` |
| `b2bking_custom_field_settings_metabox_top_column_required_title` | `codematrix-b2b-registration-field-top-column-required-title` |
| `b2bking_custom_field_settings_metabox_top_column_editable_title` | `codematrix-b2b-registration-field-top-column-editable-title` |
| `b2bking_custom_field_settings_metabox_bottom_field_label_title` | `codematrix-b2b-registration-field-bottom-field-label-title` |
| `b2bking_custom_field_settings_metabox_bottom_field_type_select` | `codematrix-b2b-registration-field-bottom-field-type-select` |
| `b2bking_custom_field_settings_metabox_bottom_field_placeholder` | `codematrix-b2b-registration-field-bottom-field-placeholder` |
| `b2bking_custom_field_settings_metabox_bottom_field_type_title` | `codematrix-b2b-registration-field-bottom-field-type-title` |
| `b2bking_custom_field_settings_metabox_top_column_status_title` | `codematrix-b2b-registration-field-top-column-status-title` |
| `b2bking_custom_field_settings_metabox_top_column_sort_title` | `codematrix-b2b-registration-field-top-column-sort-title` |
| `b2bking_custom_field_settings_metabox_top_column_sort_text` | `codematrix-b2b-registration-field-top-column-sort-text` |
| `b2bking_custom_field_settings_metabox_top_column_required` | `codematrix-b2b-registration-field-top-column-required` |
| `b2bking_custom_field_settings_metabox_top_column_editable` | `codematrix-b2b-registration-field-top-column-editable` |
| `b2bking_custom_field_settings_metabox_bottom_user_choices` | `codematrix-b2b-registration-field-bottom-user-choices` |
| `b2bking_custom_field_settings_metabox_bottom_field_label` | `codematrix-b2b-registration-field-bottom-field-label` |
| `b2bking_custom_field_settings_metabox_top_column_sort` | `codematrix-b2b-registration-field-top-column-sort` |
| `b2bking_select_multiple_products_categories_title` | `codematrix-b2b-registration-field-select-multiple-products-categories-title` |
| `b2bking_custom_field_settings_metabox_top_column` | `codematrix-b2b-registration-field-top-column` |
| `b2bking_custom_field_settings_metabox_container` | `codematrix-b2b-registration-field-container` |
| `b2bking_custom_field_settings_metabox_bottom` | `codematrix-b2b-registration-field-bottom` |
| `b2bking_custom_field_settings_metabox_top` | `codematrix-b2b-registration-field-top` |
| `b2bking_custom_field_mapping_input` | `codematrix-b2b-registration-field-mapping-input` |

### Файлы

| Файл | Изменения |
|---|---|
| `admin/class-codematrix-b2b-admin.php` | CSS-классы PHP-разметки редактора полей |
| `admin/assets/css/adminglobal.css` | Селекторы 44 классов |
| `admin/assets/js/adminglobal.js` | JS-селекторы классов, используемых логикой редактора |

### Что оставлено без изменений

- CPT slug `b2bking_custom_field`, ID метабоксов и PHP callbacks.
- Имена полей формы, POST-ключи и post meta keys.
- Значения, сохраняемые в базе, связи с ролями регистрации и типами полей.
- WordPress/WooCommerce hooks, AJAX actions, nonce и интеграционные идентификаторы.
- Стили и разметка соседних компонентов: billing connection, VAT, user registration data, rule settings и registration roles.

### Статические проверки

- Новые классы согласованы между CSS и PHP-разметкой.
- JS-селекторы, относящиеся к редактору полей, синхронизированы.
- Старые классы отсутствуют в CSS-селекторах, JS-селекторах и PHP class attributes.
- Имена полей и ключи сохранения не переименовывались.

### Проверка на стенде

1. Открыть раздел **Registration Fields** в админке B2BKing (тип записей `b2bking_custom_field`).
2. Открыть существующее поле регистрации на редактирование.
3. Проверить верхние настройки: Status, Registration Role, Required, Sort, Editable.
4. Проверить нижние настройки: Field Type, Label, Placeholder, User Choices.
5. Изменить несколько параметров, сохранить запись и обновить страницу.
6. Проверить, что значения сохранились, а динамические элементы (например, выбор вариантов) работают.
7. Проверить консоль браузера и PHP-журнал.

Пользователь подтвердил, что редактор Rules работает после обновления. Связка принята.


## 17. Седьмая frontend-связка: административная панель Dashboard

**Статус:** переименование выполнено и подтверждено пользователем на тестовом стенде.

### Границы компонента

Переименованы 16 уникальных идентификаторов интерфейса Dashboard: выбор периода, кнопка периода, обновление данных и CSS-классы показателей продаж, заказов, клиентов и чистого дохода. Обновлены PHP-разметка, CSS и связанные JS-селекторы.

### Таблица переименования

| Было | Стало |
|---|---|
| `b2bking_dashboard_days_select` | `codematrix-b2b-dashboard-days-select` |
| `b2bking_refresh_data_container` | `codematrix-b2b-dashboard-refresh-data` |
| `b2bking_refresh_data_text` | `codematrix-b2b-dashboard-refresh-text` |
| `b2bking_total_b2b_sales_today` | `codematrix-b2b-dashboard-total-sales-today` |
| `b2bking_total_b2b_sales_seven_days` | `codematrix-b2b-dashboard-total-sales-seven-days` |
| `b2bking_total_b2b_sales_thirtyone_days` | `codematrix-b2b-dashboard-total-sales-thirtyone-days` |
| `b2bking_number_orders_today` | `codematrix-b2b-dashboard-orders-today` |
| `b2bking_number_orders_seven` | `codematrix-b2b-dashboard-orders-seven-days` |
| `b2bking_number_orders_thirtyone` | `codematrix-b2b-dashboard-orders-thirtyone-days` |
| `b2bking_number_customers_today` | `codematrix-b2b-dashboard-customers-today` |
| `b2bking_number_customers_seven` | `codematrix-b2b-dashboard-customers-seven-days` |
| `b2bking_number_customers_thirtyone` | `codematrix-b2b-dashboard-customers-thirtyone-days` |
| `b2bking_net_earnings_today` | `codematrix-b2b-dashboard-net-earnings-today` |
| `b2bking_net_earnings_seven` | `codematrix-b2b-dashboard-net-earnings-seven-days` |
| `b2bking_net_earnings_thirtyone` | `codematrix-b2b-dashboard-net-earnings-thirtyone-days` |
| `b2bking_dashboard_blue_button` | `codematrix-b2b-dashboard-period-button` |

### Что намеренно оставлено без изменений

- Общие контейнеры `b2bking_dashboard_wrapper` и `b2bking_dashboard_page_wrapper`: последний также используется Reports.
- Общие preloader/loader и элементы upgrade modal.
- JS global `b2bking_dashboard`, WordPress script handle, PHP callbacks и методы.
- AJAX action `b2bking_refresh_dashboard_data`, nonce/payload и фильтры dashboard.
- Названия данных, передаваемых в JS и формируемых сервером.

### Статические проверки

- 16 dashboard-specific идентификаторов синхронизированы в PHP/CSS/JS.
- Старые варианты удалены из атрибутов class/id Dashboard и frontend-селекторов.
- Серверные AJAX/filter/localization contracts сохранены.
- Общие с Reports контейнеры не затронуты.

### Проверка на стенде

1. Открыть **B2BKing → Dashboard**.
2. Проверить загрузку панели и графика продаж.
3. Переключить период: Today, Last 7 Days, Last 31 Days.
4. Проверить обновление показателей продаж, заказов, клиентов и чистого дохода.
5. Нажать Refresh Data и убедиться, что данные обновляются.
6. Обновить страницу и проверить отсутствие ошибок в консоли и PHP-журнале.

Функциональная проверка блока **Users in this group** подтверждена пользователем: список отображается, переход к редактированию пользователя работает.



## 18. Восьмая frontend-связка: административная страница Reports

**Статус:** переименование выполнено и подтверждено пользователем на тестовом стенде.

### Границы компонента

Переименованы собственные CSS-классы и DOM ID страницы Reports в PHP-разметке, CSS и связанных JS-селекторах. Обновлены фильтр клиентов, поля дат, быстрый выбор периода, подписи, блоки показателей, индикатор загрузки, кнопка экспорта и скрытая таблица экспорта.

### Таблица переименования

| Было | Стало |
|---|---|
| `b2bking_reports_chart_info` | `codematrix-b2b-reports-chart-info` |
| `b2bking_reports_topright_container` | `codematrix-b2b-reports-topright-container` |
| `b2bking_reports_topright` | `codematrix-b2b-reports-topright` |
| `b2bking_reports_days_select` | `codematrix-b2b-reports-customer-filter` |
| `b2bking_reports_fromto_text` | `codematrix-b2b-reports-date-label` |
| `b2bking_reports_fromto` | `codematrix-b2b-reports-date-range` |
| `b2bking_reports_date_input_from` | `codematrix-b2b-reports-date-from` |
| `b2bking_reports_date_input_to` | `codematrix-b2b-reports-date-to` |
| `b2bking_reports_date_input` | `codematrix-b2b-reports-date-input` |
| `b2bking_reports_quick_links` | `codematrix-b2b-reports-quick-links` |
| `b2bking_reports_linktext` | `codematrix-b2b-reports-quick-links-label` |
| `b2bking_reports_link_thismonth` | `codematrix-b2b-reports-quick-link-this-month` |
| `b2bking_reports_link` | `codematrix-b2b-reports-quick-link` |
| `b2bking_reports_icon_loader` | `codematrix-b2b-reports-loader` |
| `b2bking_reports_first_row` | `codematrix-b2b-reports-metrics-row-primary` |
| `b2bking_reports_second_row` | `codematrix-b2b-reports-metrics-row-secondary` |
| `b2bking_reports_gross_sales` | `codematrix-b2b-reports-gross-sales` |
| `b2bking_reports_net_sales` | `codematrix-b2b-reports-net-sales` |
| `b2bking_reports_number_orders` | `codematrix-b2b-reports-orders-count` |
| `b2bking_reports_items_purchased` | `codematrix-b2b-reports-items-purchased` |
| `b2bking_reports_average_order_value` | `codematrix-b2b-reports-average-order-value` |
| `b2bking_reports_refund_amount` | `codematrix-b2b-reports-refund-amount` |
| `b2bking_reports_coupons_amount` | `codematrix-b2b-reports-coupons-amount` |
| `b2bking_reports_shipping_charges` | `codematrix-b2b-reports-shipping-charges` |
| `b2bking_export_report_button` | `codematrix-b2b-reports-export-button` |
| `b2bking_admin_reports_export_table` | `codematrix-b2b-reports-export-table` |

### Что намеренно оставлено без изменений

- Общие контейнеры `b2bking_dashboard_wrapper`, `b2bking_dashboard_page_wrapper` и `b2bking_reports_page_wrapper`, поскольку они участвуют в общей структуре Dashboard/Reports.
- Классы показателей Dashboard `codematrix-b2b-dashboard-total-sales-today` и `codematrix-b2b-dashboard-orders-today`, используемые также на Reports.
- WordPress body class `b2bking_page_b2bking_reports`.
- PHP callback `b2bking_reports_page_content`, фильтр `b2bking_reports_customer_display_name_filter`, AJAX action `b2bking_reports_get_data`, nonce, локализованный объект и серверные параметры.
- Общие стили, библиотека Chartist и сторонние классы.

### Статические проверки

- Собственные CSS/DOM имена синхронизированы в PHP, CSS и JS.
- Серверные AJAX/filter/localization contracts сохранены.
- Общие с Dashboard контейнеры и селекторы не переименовывались.
- Старые имена собственных элементов Reports отсутствуют в трёх изменённых файлах.

### Проверка на стенде

1. Открыть **B2BKing → Reports**.
2. Проверить загрузку страницы, графиков и показателей.
3. Переключить фильтр клиентов (если доступны варианты).
4. Проверить быстрый выбор This Month, Last Month, This Year и Last Year.
5. Изменить даты From/To вручную и проверить обновление данных.
6. Убедиться, что кнопка Export Report File отображается и ведёт себя как раньше (экспорт может быть Premium-функцией).
7. Проверить консоль браузера и PHP-журнал.

Функциональная проверка пользователем подтверждена: раскрытие/сворачивание групп и сохранение цен работают.


## 19. Девятая frontend-связка: таблица Customers

**Статус:** переименование выполнено и подтверждено пользователем на тестовом стенде.

### Границы компонента

Переименованы собственные DOM ID и CSS-классы заголовка, панели инструментов и таблицы клиентов. Обновлены соответствующие CSS-селекторы, jQuery-селекторы и динамически создаваемые элементы управления DataTables.

### Таблица переименования

| Было | Стало |
|---|---|
| `b2bking_admin_customers_table` | `codematrix-b2b-customers-table` |
| `b2bking-customers-header` | `codematrix-b2b-customers-header` |
| `b2bking-dt-toolbar` | `codematrix-b2b-customers-toolbar` |
| `b2bking-dt-toolbar-btn` | `codematrix-b2b-customers-toolbar-button` |
| `b2bking-dt-toolbar-btn--text` | `codematrix-b2b-customers-toolbar-button-text` |
| `b2bking-dt-toolbar-dropdown` | `codematrix-b2b-customers-toolbar-dropdown` |
| `b2bking-dt-toolbar-search` | `codematrix-b2b-customers-toolbar-search` |
| `b2bking-dt-toolbar-select` | `codematrix-b2b-customers-toolbar-select` |
| `b2bking-dt-dropdown-menu` | `codematrix-b2b-customers-dropdown-menu` |
| `b2bking-dt-dropdown-item` | `codematrix-b2b-customers-dropdown-item` |
| `b2bking-dt-length-label` | `codematrix-b2b-customers-length-label` |
| `b2bking-dt-length-wrapper` | `codematrix-b2b-customers-length-wrapper` |
| `b2bking-dt-noresults-img` | `codematrix-b2b-customers-noresults-image` |
| `b2bking-dt-noresults-text` | `codematrix-b2b-customers-noresults-text` |
| `b2bking-dt-search-collapsed` | `codematrix-b2b-customers-search-collapsed` |
| `b2bking-dt-search-input` | `codematrix-b2b-customers-search-input` |
| `b2bking-dt-colvis-active` | `codematrix-b2b-customers-column-visibility-active` |
| `b2bking-dt-colvis-item` | `codematrix-b2b-customers-column-visibility-item` |
| `b2bking_dt_search_toggle` | `codematrix-b2b-customers-search-toggle` |
| `b2bking_dt_search_input` | `codematrix-b2b-customers-search-input` |
| `b2bking_dt_export_toggle` | `codematrix-b2b-customers-export-toggle` |
| `b2bking_dt_export_menu` | `codematrix-b2b-customers-export-menu` |
| `b2bking_dt_colvis_btn` | `codematrix-b2b-customers-column-visibility-toggle` |
| `b2bking_dt_colvis_menu` | `codematrix-b2b-customers-column-visibility-menu` |
| `b2bking_dt_length_select` | `codematrix-b2b-customers-length-select` |
| `b2bking_dt_length_wrapper` | `codematrix-b2b-customers-length-wrapper` |

### Что намеренно оставлено без изменений

- CRM Hub-классы `codematrix-b2b-crm-*` и его AJAX-контракты.
- DataTables API-классы и сгенерированные им служебные классы.
- WordPress body class `b2bking_page_b2bking_customers`.
- AJAX action `b2bking_admin_customers_ajax`, nonce, localized object `b2bking`, option `b2bking_customers_panel_ajax_setting`.
- PHP callback `b2bking_customers_page_content`, filter/action hooks и имена колонок.
- Классы/ID, относящиеся к профилю пользователя, данным, мета-ключам и внешним интеграциям.

### Статические проверки

- Старые имена интерфейса таблицы отсутствуют в PHP, CSS и JS.
- Новые имена синхронизированы между разметкой, стилями и скриптами.
- AJAX action, настройки DataTables, CRM Hub selectors и серверные контракты сохранены.
- Функциональная проверка пользователем ожидается.

### Проверка на стенде

1. Открыть **B2BKing → Customers**.
2. Проверить отображение списка и колонок.
3. Проверить поиск по клиентам.
4. Проверить выбор количества строк и пагинацию.
5. Открыть меню Export и проверить CSV/PDF/Print, если соответствующие расширения доступны.
6. Открыть меню Columns и скрыть/показать одну колонку.
7. Проверить переход по Pending иконке/ссылке и работу CRM Hub (CRM Hub ранее проверен, повторно проверять его не обязательно).
8. Проверить консоль браузера.



## 20. Десятая frontend-связка: обзорная страница Groups

**Статус:** пользователь подтвердил успешную функциональную проверку; связка принята.

### Границы компонента

Переименованы собственные CSS-классы и DOM ID обзорной страницы Groups: карточка Business Groups, карточки B2C Users и Logged Out Users, заголовки, подписи, иконки и ссылки. Связанные JS-обработчики кликов обновлены одновременно.

### Таблица переименования

| Было | Стало |
|---|---|
| `b2bking_admin_groups_main_container` | `codematrix-b2b-groups-overview` |
| `b2bking_admin_groups_main_title` | `codematrix-b2b-groups-overview-title` |
| `b2bking_admin_groups_main_container_main_row` | `codematrix-b2b-groups-overview-row` |
| `b2bking_admin_groups_main_container_main_row_left` | `codematrix-b2b-groups-overview-business` |
| `b2bking_admin_groups_main_container_main_row_right` | `codematrix-b2b-groups-overview-consumer` |
| `b2bking_admin_groups_main_container_main_row_left_box` | `codematrix-b2b-groups-overview-business-card` |
| `b2bking_admin_groups_main_container_main_row_left_box_icon` | `codematrix-b2b-groups-overview-business-icon` |
| `b2bking_admin_groups_main_container_main_row_box_text` | `codematrix-b2b-groups-overview-card-text` |
| `b2bking_admin_groups_box_link` | `codematrix-b2b-groups-overview-card-link` |
| `b2bking_admin_groups_main_container_main_row_right_boxes` | `codematrix-b2b-groups-overview-consumer-cards` |
| `b2bking_admin_groups_main_container_main_row_right_box` | `codematrix-b2b-groups-overview-consumer-card` |
| `b2bking_admin_groups_main_container_main_row_right_box_first` | `codematrix-b2b-groups-overview-consumer-card-b2c` |
| `b2bking_admin_groups_main_container_main_row_right_box_second` | `codematrix-b2b-groups-overview-consumer-card-guest` |
| `b2bking_admin_groups_main_container_main_row_right_box_icon_first` | `codematrix-b2b-groups-overview-consumer-icon-b2c` |
| `b2bking_admin_groups_main_container_main_row_right_box_icon_second` | `codematrix-b2b-groups-overview-consumer-icon-guest` |
| `b2bking_admin_groups_main_container_main_row_right_box_text` | `codematrix-b2b-groups-overview-consumer-card-text` |
| `b2bking_admin_groups_main_container_main_row_right_box_first_text` | `codematrix-b2b-groups-overview-consumer-card-text-b2c` |
| `b2bking_admin_groups_main_container_main_row_right_box_second_text` | `codematrix-b2b-groups-overview-consumer-card-text-guest` |
| `b2bking_admin_groups_main_container_main_row_title` | `codematrix-b2b-groups-overview-section-title` |
| `b2bking_admin_groups_main_container_main_row_subtitle` | `codematrix-b2b-groups-overview-section-description` |

### Что намеренно оставлено без изменений

- CPT slug `b2bking_group`, URL-параметры и ссылки на страницы редактирования.
- PHP callback `b2bking_groups_page_content` и все server-side функции/хуки.
- Метаполя, POST/AJAX-параметры, ключи настроек и сохранение групп.
- Стили и селекторы редактора групп, payment/shipping metabox, Rules и CRM Hub.

### Статические проверки

- Имена обзорной страницы синхронизированы в PHP, CSS и JS.
- Старые имена собственных элементов обзорной страницы отсутствуют в трёх изменённых файлах.
- CPT slug, ссылки и PHP callback сохранены.

### Проверка на стенде

1. Открыть **B2BKing → Groups**.
2. Проверить, что отображаются Business Groups, B2C Groups, B2C Users и Logged Out Users.
3. Нажать Business Groups и убедиться, что открывается список групп.
4. Вернуться назад и проверить переходы B2C Users и Logged Out Users.
5. Проверить консоль браузера.

Функциональная проверка пользователем ожидается.


## 21. Одиннадцатая frontend-связка: редактор Rules

**Статус:** переименование выполнено в `main`; пользователь подтвердил успешную функциональную проверку на стенде.

### Границы компонента

Переименованы собственные CSS-классы редактора правил, контейнеров полей, подписей, динамических условий и блока скидки. Также переименованы wrapper ID полей и служебные ID динамических условий. PHP-разметка, CSS и JS обновлены согласованно.

### Таблица переименования

| Было | Стало |
|---|---|
| `b2bking_dynamic_rule_metabox_content_container` | `codematrix-b2b-rules-editor` |
| `b2bking_rule_select_container` | `codematrix-b2b-rules-field` |
| `b2bking_rule_label` | `codematrix-b2b-rules-label` |
| `b2bking_rule_condition_container` | `codematrix-b2b-rules-condition` |
| `b2bking_dynamic_rule_condition_name` | `codematrix-b2b-rules-condition-name` |
| `b2bking_dynamic_rule_condition_operator` | `codematrix-b2b-rules-condition-operator` |
| `b2bking_dynamic_rule_condition_number` | `codematrix-b2b-rules-condition-number` |
| `b2bking_dynamic_rule_condition_add_button` | `codematrix-b2b-rules-condition-add` |
| `b2bking_dynamic_rule_discount_show_everywhere_checkbox_container` | `codematrix-b2b-rules-discount-checkbox` |
| `b2bking_dynamic_rule_discount_show_everywhere_checkbox_name` | `codematrix-b2b-rules-discount-checkbox-label` |
| `b2bking_discount_options_information_box` | `codematrix-b2b-rules-discount-info` |
| `b2bking_discount_box_text` | `codematrix-b2b-rules-discount-info-text` |
| `b2bking_rule_label_discount` | `codematrix-b2b-rules-discount-label` |
| `b2bking_dynamic_rule_discount_show_everywhere_checkbox_input` (только CSS-класс) | `codematrix-b2b-rules-discount-checkbox-input` |
| `b2bking_rule_select_container_tags` | `codematrix-b2b-rules-tags-field` |
| `b2bking_cart_total_optgroup` | `codematrix-b2b-rules-cart-total-optgroup` |
| `b2bking_container_applies` | `codematrix-b2b-rules-container-applies` |
| `b2bking_container_countries` | `codematrix-b2b-rules-container-countries` |
| `b2bking_container_currency` | `codematrix-b2b-rules-container-currency` |
| `b2bking_container_discountname` | `codematrix-b2b-rules-container-discount-name` |
| `b2bking_container_howmuch` | `codematrix-b2b-rules-container-amount` |
| `b2bking_container_paymentmethods` | `codematrix-b2b-rules-container-payment-methods` |
| `b2bking_container_quantity_value` | `codematrix-b2b-rules-container-quantity-value` |
| `b2bking_container_requires` | `codematrix-b2b-rules-container-requires` |
| `b2bking_container_showtax` | `codematrix-b2b-rules-container-show-tax` |
| `b2bking_container_tax_shipping` | `codematrix-b2b-rules-container-tax-shipping` |
| `b2bking_container_tax_shipping_rate` | `codematrix-b2b-rules-container-tax-shipping-rate` |
| `b2bking_container_taxname` | `codematrix-b2b-rules-container-tax-name` |
| `b2bking_one_time` | `codematrix-b2b-rules-one-time-option` |
| `b2bking_condition_number_` | `codematrix-b2b-rules-condition-number-` |
| `b2bking_rule_select_conditions_container` | `codematrix-b2b-rules-conditions-container` |
| `b2bking_rule_select_applies_replaced_container` | `codematrix-b2b-rules-applies-replaced-container` |

### Что намеренно оставлено без изменений

- CPT slug `b2bking_rule`, PHP callbacks и WordPress hooks.
- Имена полей формы, POST-параметры, post meta и значения настроек.
- ID полей формы, включая `b2bking_rule_select_*`, `b2bking_rule_currency`, `b2bking_rule_paymentmethod` и `b2bking_dynamic_rule_discount_show_everywhere_checkbox_input`.
- Общие UI-классы, Select2, tooltip/info-box, Offers и WordPress.
- AJAX actions, nonce, локализованные JS-объекты и серверные обработчики.

### Статические проверки

- Новые имена синхронизированы между PHP, CSS и JS.
- Проверена сохранность CPT slug, POST-полей и ключей сохранения правил.
- Старые имена выбранных собственных классов и wrapper ID отсутствуют в изменённых файлах.

### Проверка на стенде

1. Открыть **B2BKing → Rules** и проверить список правил.
2. Открыть существующее правило и проверить загрузку редактора.
3. Проверить переключение типа правила, области применения и пользователя.
4. Проверить блок динамических условий: добавление и удаление условия.
5. Сохранить правило и повторно открыть его, убедившись, что значения сохранились.
6. Проверить консоль браузера.

Функциональная проверка пользователем ожидается.


## 22. Двенадцатая frontend-связка: пользователи в редакторе Groups

**Статус:** переименование выполнено в `main`; пользователь подтвердил отображение списка и работу ссылок на редактирование пользователей.

Переименованы два собственных CSS-класса элементов списка пользователей в метабоксе **Users in this group**:

- `b2bking_metabox_product_categories_wrapper_content_category_user_link` → `codematrix-b2b-groups-editor-user-link`;
- `b2bking_metabox_product_categories_wrapper_content_category_user` → `codematrix-b2b-groups-editor-user`.

Изменения синхронизированы в PHP-разметке и CSS. Ссылки по-прежнему ведут на редактирование соответствующего пользователя; выборка пользователей и исключение subaccounts не менялись.

Общие wrapper ID и классы `b2bking_metabox_product_categories_wrapper*` намеренно сохранены: они используются также в интерфейсе категорий товаров. Метабокс **Dynamic rules applied to this group** использует стандартную разметку таблицы WordPress и собственных классов для переименования не содержит.

### Статические проверки

- Оба новых класса присутствуют в PHP и CSS.
- Старые имена этих двух классов отсутствуют в изменённых файлах.
- Общие wrapper ID/классы, user meta, ссылки и серверная логика сохранены.

### Проверка на стенде

1. Открыть **B2BKing → Groups**.
2. Открыть существующую группу.
3. Проверить метабокс **Users in this group**: отображение пользователей и переход по ссылке на пользователя.
4. Проверить метабокс **Dynamic rules applied to this group**.
5. Убедиться, что редактор группы и сохранение настроек работают как прежде.

Функциональная проверка пользователем ожидается.


## 23. Тринадцатая frontend-связка: групповые цены в редакторе товара

**Статус:** переименование выполнено в `main`; функциональная проверка пользователем ожидается.

### Границы компонента

Переименованы собственные CSS-классы интерфейса групповых цен в панели данных товара WooCommerce: сворачиваемые блоки ценовых групп, заголовки, содержимое, переключатели и ссылки массового раскрытия/сворачивания. PHP-разметка, CSS и JS обновлены согласованно.

### Таблица переименования

- `b2bking-expand-all` → `codematrix-b2b-product-group-pricing-expand-all`
- `b2bking-toggle-icon` → `codematrix-b2b-product-group-pricing-toggle-icon`
- `b2bking-group-title` → `codematrix-b2b-product-group-pricing-title`
- `b2bking-group-toggle` → `codematrix-b2b-product-group-pricing-toggle`
- `b2bking-group-header` → `codematrix-b2b-product-group-pricing-header`
- `b2bking-collapse-all` → `codematrix-b2b-product-group-pricing-collapse-all`
- `b2bking-group-content` → `codematrix-b2b-product-group-pricing-content`
- `b2bking-groups-toolbar` → `codematrix-b2b-product-group-pricing-toolbar`
- `b2bking-group-pricing-container` → `codematrix-b2b-product-group-pricing-container`
- `b2bking-groups-toolbar-variation` → `codematrix-b2b-product-group-pricing-toolbar-variation`

### Что намеренно оставлено без изменений

- WooCommerce-классы и структуру его панели товара, включая `.options_group`, `.variable_pricing` и контейнеры вариаций.
- Имена полей и POST-параметры цен, включая `b2bking_regular_product_price_group_*` и `b2bking_sale_product_price_group_*`.
- Ключи localStorage `b2bking_group_*`, чтобы не сбрасывать сохранённое пользователем состояние раскрытия групп.
- PHP-обработчики сохранения, post meta, хуки и логику пересчёта кеша.
- Premium-заглушки и отдельный интерфейс Price Tiers.

### Статические проверки

- Новые классы синхронизированы между PHP, CSS и JS.
- Старые имена выбранных классов отсутствуют в трёх изменённых файлах.
- Имена полей, ключи localStorage и серверная логика сохранены.

### Проверка на стенде

1. Открыть редактирование товара WooCommerce.
2. В панели данных товара найти блоки групповых цен.
3. Проверить раскрытие и сворачивание отдельной группы.
4. Проверить ссылки **Expand** и **Collapse**.
5. Проверить, что состояние раскрытия сохраняется после обновления страницы.
6. Если товар вариативный — проверить раскрытие групповых цен внутри вариации.
7. Проверить сохранение и повторную загрузку обычной и акционной цены для группы.

## 12a. Welcome screen

**Статус:** имя файла восстановлено; переименование внутренних CSS-классов, custom properties и keyframes сохранено. Runtime-проверка экрана требуется.

### Границы компонента

Внутренний PHP view остаётся в исходном файле `admin/welcome/welcome-page.php` — его имя не содержит `b2bking`, поэтому переименование файла отменено. Ранее выполненное переименование CSS-классов, custom properties и keyframes внутри автономного компонента сохранено. JavaScript-связей у компонента нет.

### Переименования

- Корневой класс и все модификаторы/элементы БЭМ: `b2bking-welcome-preview...` → `codematrix-b2b-welcome-preview...`.
- Все локальные CSS custom properties: `--b2bking-...` → `--codematrix-b2b-...`.
- CSS keyframes: `b2bking-draw-signature` → `codematrix-b2b-draw-signature`; `b2bking-fill-signature` → `codematrix-b2b-fill-signature`.

### Что сохранено

- WordPress translation domain `b2bking`.
- Настройки white-label, menu slugs и ссылки на страницы плагина.
- URL документации, поддержки и Pro.
- PHP-переменные, логика выбора логотипа, HTML-структура, SVG, тексты и поведение анимации.
- Общий класс WordPress `.wrap`.

### Проверка

1. Открыть welcome screen плагина.
2. Убедиться, что логотип, подпись с анимацией, карточки и кнопки отображаются как прежде.
3. Проверить ссылки на настройки, группы, документацию и Pro.
4. Проверить адаптивное отображение на узком окне.



## 13a. Публичная форма регистрации: выбор типа пользователя

**Статус:** переименование выполнено в `main`; требуется функциональная проверка пользователем.

### Границы компонента

Переименованы два собственных CSS-класса секции выбора типа пользователя в публичной форме регистрации WooCommerce. PHP-разметка и публичный CSS обновлены согласованно. Селектор отображается при включённой настройке Registration Roles dropdown; аналогичная секция выводится и на checkout, если включена регистрация на оформлении заказа.

### Таблица переименования

- `b2bking_registration_roles_dropdown_section` → `codematrix-b2b-registration-roles-dropdown-section`
- `b2bking_registration_roles_dropdown_section_hidden` → `codematrix-b2b-registration-roles-dropdown-section-hidden`

### Что намеренно оставлено без изменений

- HTML ID переименован в `codematrix-b2b-registration-roles-dropdown`; `label for` и CSS-селекторы синхронизированы. `name="b2bking_registration_roles_dropdown"` оставлен без изменений как контракт формы и серверной обработки.
- Значения option/meta, CPT `b2bking_custom_role`, POST-обработка и логика назначения группы/одобрения пользователя.
- Стандартные классы WooCommerce формы регистрации и checkout.
- Остальные классы полей регистрации, включая потенциально Premium-зависимые элементы, не входящие в эту точечную связку.

### Статические проверки

- Оба новых класса присутствуют в PHP-разметке и CSS.
- Старые имена этих классов отсутствуют в изменённых PHP и CSS.
- ID/name поля и серверная логика сохранены.

### Проверка на стенде

1. Открыть страницу регистрации WooCommerce.
2. Проверить отображение поля **User Type**, если включена настройка Registration Roles dropdown и есть активные роли.
3. Выбрать роль и завершить тестовую регистрацию, если это допустимо на стенде.
4. Если включена регистрация на checkout — проверить отображение поля и там.
5. Проверить, что при выборе роли через shortcode скрытие/показ секции работает как прежде.
6. Проверить консоль браузера и PHP-лог.


## 14a. Восстановление исходного имени общего stylesheet

**Статус:** ошибочное переименование отменено в `main`; исходное имя `style.css` восстановлено, оба enqueue-пути синхронизированы.

Файл `includes/assets/css/style.css` изначально не содержал `b2bking` в имени. Его прежнее переименование в `codematrix-b2b-interface.css` было ошибочным и отменено. Оба подключения в `public/class-codematrix-b2b-public.php` и `admin/class-codematrix-b2b-admin.php` возвращены к исходному пути.

Имена WordPress enqueue handles `b2bking_main_style` и `b2bking_style` сохранены без изменений. Содержимое CSS и селекторы не менялись; файл возвращён в прежнюю директорию и под прежним именем.

**Проверка на стенде:** открыть страницу регистрации `/my-account/` и основную страницу CodeMatrix B2B в админке; убедиться, что стили загружаются без 404 и визуально ничего не изменилось.

## 15a. Административный JavaScript: локальное состояние и границы переименования

**Статус:** локальное имя sessionStorage переименовано в `main`; функциональная проверка после изменения требуется.

### Выполненное изменение

- В `admin/assets/js/admin.js` ключ временного состояния вкладки `b2bking_settings_saved_notice` заменён на `codematrix_b2b_settings_saved_notice`. Это внутренний ключ `sessionStorage`, не используемый PHP, AJAX или внешними интеграциями.

### Что сохранено намеренно

- Глобальный объект локализации `codematrixB2B` и его свойства: они передаются PHP-кодом и используются административными скриптами как общий контракт.
- Опция WordPress `b2bking_purchase_lists_language_setting` и соответствующее свойство локализации `purchase_lists_language_option`.
- Классы/селекторы, для которых в текущем исходнике не подтверждена активная PHP- или JS-разметка. CSS-only остатки и Premium-интерфейсы не переименовываются вслепую.
- Существующие обработчики, AJAX actions, имена событий, CPT, option/meta keys и WordPress/WooCommerce hooks.

### Статические проверки

- Старый ключ `b2bking_settings_saved_notice` отсутствует в административном JS.
- Новый ключ используется и при записи, и при чтении/удалении значения.
- Глобальный объект `b2bking` переименован в `codematrixB2B`; серверные настройки не переименовывались.

### Проверка на стенде

1. Открыть страницу настроек CodeMatrix B2B в админке.
2. Переключить вкладку настроек и сохранить изменения.
3. Убедиться, что активная вкладка сохраняется после отправки формы.
4. Убедиться, что уведомление об успешном сохранении отображается один раз.
5. Проверить консоль браузера и отсутствие JS-ошибок.


## 16a. Административный JavaScript: локальная функция меню видимости колонок

**Статус:** переименование выполнено в `main`; функциональная проверка пользователем ожидается.

В `admin/assets/js/adminglobal.js` локальная функция `bkBuildColvisMenu` переименована в `codematrixB2BBuildCustomersColumnVisibilityMenu`. Функция формирует меню видимости колонок таблицы клиентов и используется только в двух местах внутри того же локального блока.

### Границы изменения

- Изменено только имя локальной JavaScript-функции и её единственного вызова.
- DOM-селекторы, события, DataTables API, AJAX и серверные контракты этого участка не менялись. Общий глобальный объект локализации позднее переименован в `codematrixB2B`.
- Имена событий jQuery вида `bk_*` не затрагивались: это отдельные пространства имён обработчиков, требующие самостоятельной проверки.

### Статические проверки

- Старое имя функции отсутствует в файле.
- Новое имя встречается ровно дважды: объявление и вызов.
- Содержимое функции и логика переключения видимости колонок не изменены.

### Проверка на стенде

1. Открыть **B2BKing → Customers**.
2. Открыть меню выбора видимых колонок.
3. Скрыть одну колонку и проверить, что она скрылась.
4. Повторно открыть меню и вернуть колонку.
5. Проверить консоль браузера.


## 17a. Административный JavaScript: namespace события закрытия меню экспорта клиентов

**Статус:** переименование выполнено в `main`; функциональная проверка пользователем ожидается.

В `admin/assets/js/adminglobal.js` namespace единственного обработчика закрытия выпадающего меню экспорта таблицы клиентов изменён с `bk_export_close` на `codematrix_b2b_customers_export_close`.

### Границы изменения

- Изменено только имя namespace события jQuery в одном обработчике `click`.
- Селекторы меню, логика определения клика вне меню, экспорт DataTables и остальные обработчики не менялись.
- AJAX actions и серверные контракты этого участка не затрагивались. Общий глобальный объект локализации позднее переименован в `codematrixB2B`.

### Статические проверки

- Старый namespace отсутствует в файле.
- Новый namespace встречается ровно один раз.
- Тело обработчика осталось без изменений.

### Проверка на стенде

1. Открыть **B2BKing → Customers**.
2. Открыть меню экспорта и убедиться, что оно отображается.
3. Щёлкнуть внутри меню и проверить, что меню не закрывается преждевременно.
4. Щёлкнуть вне меню и проверить, что оно закрывается.
5. Проверить экспорт CSV/PDF и консоль браузера.


## 18a. Административный JavaScript: namespace закрытия меню видимости колонок клиентов

**Статус:** переименование выполнено в `main`; функциональная проверка пользователем ожидается.

В `admin/assets/js/adminglobal.js` namespace обработчика закрытия меню видимости колонок таблицы клиентов изменён с `bk_colvis_close` на `codematrix_b2b_customers_colvis_close`.

### Границы изменения

- Изменено только имя namespace события jQuery у обработчика клика по документу.
- Селекторы кнопки и меню, проверка клика вне меню и вызов `.hide()` не менялись.
- Логика построения меню и переключения видимости колонок не менялась.
- Серверные контракты этого участка не затрагивались. Общий глобальный объект локализации позднее переименован в `codematrixB2B`.

### Статические проверки

- Старый namespace отсутствует в файле.
- Новый namespace встречается ровно один раз.
- Тело обработчика осталось без изменений.

### Проверка на стенде

1. Открыть **B2BKing → Customers**.
2. Открыть меню видимости колонок и переключить одну колонку.
3. Убедиться, что меню не закрывается при клике по пункту.
4. Щёлкнуть вне меню и убедиться, что оно закрывается.
5. Проверить консоль браузера.


## 19a. Административный JavaScript: namespace переключения вкладок CRM

**Статус:** переименование выполнено в `main`; функциональная проверка пользователем ожидается.

В `admin/assets/js/adminglobal.js` namespace обработчика переключения вкладок CRM изменён с `bk_crm_tab` на `codematrix_b2b_crm_tab`.

### Границы изменения

- Изменено только имя namespace в парном вызове `.off()` / `.on()`.
- Селектор `.codematrix-b2b-crm-tab-btn`, поиск панели, переключение классов и содержимое вкладок не менялись.
- AJAX и другие серверные контракты не затрагивались.

### Статические проверки

- Старый namespace отсутствует в файле.
- Новый namespace встречается два раза — в парном вызове `.off()` / `.on()`.
- Код обработчика и его селекторы сохранены.

### Проверка на стенде

1. Открыть административную панель CRM клиента.
2. Переключиться между вкладками CRM.
3. Убедиться, что активная вкладка и её содержимое переключаются корректно.
4. Проверить консоль браузера.


## 20a. Административный JavaScript: namespace сохранения заметок CRM

**Статус:** переименование выполнено в `main`; функциональная проверка пользователем ожидается.

В `admin/assets/js/adminglobal.js` namespace обработчика сохранения заметок CRM изменён с `bk_crm_notes` на `codematrix_b2b_crm_notes`.

### Границы изменения

- Изменено только имя namespace события jQuery в парном вызове `.off()` / `.on()`.
- Селектор `.codematrix-b2b-crm-save-notes`, AJAX action, nonce, отправляемые данные и обработка ответа не менялись.
- Серверные контракты этого участка не затрагивались. Общий глобальный объект локализации позднее переименован в `codematrixB2B`.

### Статические проверки

- Старый namespace отсутствует в файле.
- Новый namespace встречается два раза — в парном вызове `.off()` / `.on()`.
- Селектор и тело обработчика сохранены.

### Проверка на стенде

1. Открыть карточку клиента и перейти к заметкам CRM.
2. Добавить или изменить заметку и сохранить её.
3. Убедиться, что заметка сохраняется и отображается после обновления страницы.
4. Проверить консоль браузера.


## 21a. Административный JavaScript: namespace скачивания регистрационного файла CRM

**Статус:** переименование выполнено в `main`; функциональная проверка пользователем ожидается.

В `admin/assets/js/adminglobal.js` namespace обработчика скачивания регистрационного файла из CRM изменён с `bk_crm_dl_reg` на `codematrix_b2b_crm_download_registration`.

### Где находится кнопка

Кнопка находится не в обычной форме редактирования пользователя, а во всплывающей панели CRM:

1. Открыть **B2BKing → Customers**.
2. В строке нужного клиента нажать значок CRM (панель клиента).
3. Перейти на вкладку **Files**.
4. Если у клиента есть загруженный файл регистрационного поля, он отображается в секции **Registration Files**; рядом доступны **View** и **Download**.

**Важно:** секция **Registration Files** и кнопка **Download** выводятся условно. PHP собирает эти вложения из пользовательских значений полей регистрации типа `file` (метаданные `b2bking_custom_fields_string` и `b2bking_custom_field_*`). Если у выбранного клиента нет такого поля с прикреплённым файлом, секция целиком не выводится. Поэтому отсутствие кнопки у конкретного клиента само по себе не означает ошибку.

Это отдельный тип вложений. Файлы, загруженные вручную через CRM, находятся ниже в отдельной секции и используют другие обработчики.

### Границы изменения

- Изменено только имя namespace события jQuery в парном вызове `.off()` / `.on()`.
- Селектор `.codematrix-b2b-crm-file-dl-reg`, логика получения и скачивания файла не менялись.
- AJAX actions и серверные контракты этого участка не затрагивались. Общий глобальный объект локализации позднее переименован в `codematrixB2B`.

### Статические проверки

- Старый namespace отсутствует в файле.
- Новый namespace встречается два раза — в парном вызове `.off()` / `.on()`.
- PHP-разметка подтверждает, что кнопка создаётся только при наличии регистрационного вложения и URL файла.
- Селектор и тело обработчика сохранены.

### Проверка на стенде

Проверять только на клиенте, у которого действительно заполнено регистрационное поле типа `file` и прикреплён файл. Открыть CRM → **Files** → **Registration Files** и нажать **Download**. Если у тестового клиента такого вложения нет, этот пункт пропустить — искусственно создавать данные для проверки переименования не требуется.


## 22a. Административный JavaScript: namespace скачивания обычного CRM-файла

**Статус:** переименование выполнено в `main`; функциональная проверка пользователем ожидается.

В `admin/assets/js/adminglobal.js` namespace обработчика скачивания файла, загруженного вручную через CRM, изменён с `bk_crm_dl` на `codematrix_b2b_crm_download_file`.

### Границы изменения

- Изменено только имя namespace события jQuery в парном вызове `.off()` / `.on()`.
- Селектор `.codematrix-b2b-crm-file-dl`, AJAX action `b2bking_crm_download_file`, nonce, параметры запроса и обработка ответа не менялись.
- Обработчики просмотра, удаления и загрузки файлов не затрагивались.
- Серверные контракты сохранены. Общий глобальный объект локализации позднее переименован в `codematrixB2B`.

### Статические проверки

- Старый namespace отсутствует в файле.
- Новый namespace встречается ровно два раза — в парном вызове `.off()` / `.on()`.
- Селектор кнопки и тело обработчика не изменены.

### Проверка на стенде

1. Открыть **B2BKing → Customers** и CRM-панель клиента.
2. Перейти на вкладку **Files**.
3. В секции **Uploaded Files** нажать **Upload File** и добавить тестовый файл, если в списке ещё нет файлов.
4. Нажать **Download** у загруженного файла и убедиться, что файл скачивается.
5. Проверить консоль браузера и PHP-лог.


## 23a. Административный JavaScript: namespace просмотра обычного CRM-файла

**Статус:** переименование выполнено в `main`; функциональная проверка пользователем ожидается.

В `admin/assets/js/adminglobal.js` namespace обработчика открытия файла, загруженного вручную через CRM, в новой вкладке изменён с `bk_crm_view` на `codematrix_b2b_crm_view_file`.

### Границы изменения

- Изменено только имя namespace события jQuery в парном вызове `.off()` / `.on()`.
- Селектор `.codematrix-b2b-crm-file-view`, AJAX action `b2bking_crm_download_file`, nonce, параметры запроса и открытие URL в новой вкладке не менялись.
- Обработчики скачивания, удаления и загрузки файлов не затрагивались.
- Серверные контракты сохранены. Общий глобальный объект локализации позднее переименован в `codematrixB2B`.

### Статические проверки

- Старый namespace отсутствует в файле.
- Новый namespace встречается ровно два раза — в парном вызове `.off()` / `.on()`.
- Селектор кнопки и тело обработчика не изменены.

### Проверка на стенде

1. Открыть **B2BKing → Customers** и CRM-панель клиента.
2. Перейти на вкладку **Files** → **Uploaded Files**.
3. Нажать **View** у загруженного файла.
4. Убедиться, что файл открывается в новой вкладке.
5. Проверить консоль браузера.


## 24. Административный JavaScript: namespace удаления обычного CRM-файла

**Статус:** переименование выполнено в `main`; функциональная проверка пользователем ожидается.

В `admin/assets/js/adminglobal.js` namespace обработчика удаления связи файла с CRM-клиентом изменён с `bk_crm_del` на `codematrix_b2b_crm_remove_file`.

### Границы изменения

- Изменено только имя namespace события jQuery в парном вызове `.off()` / `.on()`.
- Селектор `.codematrix-b2b-crm-file-del`, AJAX action `b2bking_crm_remove_file`, nonce, параметры запроса и обновление строки после успешного ответа не менялись.
- Обработчики скачивания, просмотра и загрузки файлов не затрагивались.
- Удаляется только связь файла с CRM-клиентом согласно существующей серверной логике; сам обработчик не переписывался.

### Статические проверки

- Старый namespace отсутствует в файле.
- Новый namespace встречается ровно два раза — в парном вызове `.off()` / `.on()`.
- Селектор кнопки и AJAX action сохранены.

### Проверка на стенде

1. Открыть CRM клиента → **Files** → **Uploaded Files**.
2. Добавить отдельный тестовый файл, если подходящего файла нет.
3. Нажать **Delete** у тестового файла и подтвердить действие, если сайт запросит подтверждение.
4. Убедиться, что строка исчезла из списка.
5. Проверить, что другие файлы клиента остались на месте.


## 25. Административный JavaScript: namespace загрузки CRM-файла

**Статус:** переименование выполнено в `main`; функциональная проверка пользователем ожидается.

В `admin/assets/js/adminglobal.js` namespace обработчика загрузки файла в CRM клиента через WordPress Media Library изменён с `bk_crm_upload` на `codematrix_b2b_crm_upload_file`.

### Границы изменения

- Изменено только имя namespace события jQuery в парном вызове `.off()` / `.on()`.
- Селектор `.codematrix-b2b-crm-upload-btn`, AJAX actions `b2bking_crm_upload_file` и `b2bking_crm_panel`, nonce, параметры запросов и обновление содержимого CRM-панели не менялись.
- Логика выбора файла через WordPress Media Library не переписывалась.

### Статические проверки

- Старый namespace отсутствует в файле.
- Новый namespace встречается ровно два раза — в парном вызове `.off()` / `.on()`.
- Селектор кнопки и оба AJAX actions сохранены.

### Проверка на стенде

1. Открыть CRM клиента → **Files** → **Uploaded Files**.
2. Нажать кнопку загрузки файла.
3. Выбрать тестовый файл в медиабиблиотеке WordPress.
4. Убедиться, что файл появился в списке файлов этого клиента.
5. Проверить, что просмотр и удаление файлов по-прежнему работают.


## 26. Dashboard JavaScript: локальные переменные рядов графика

**Статус:** переименование выполнено в `main`; функциональная проверка пользователем ожидается.

В `admin/assets/dashboard/cssjs/dashboard.js` переименованы две локальные переменные, содержащие копии рядов данных графика:

- `seriesdrawb2b` → `codeMatrixB2BDashboardB2BSeries`;
- `seriesdrawb2c` → `codeMatrixB2BDashboardB2CSeries`.

### Границы изменения

- Переименованы только локальные идентификаторы JavaScript; каждое имя заменено во всех восьми местах использования.
- Источники данных `b2bking_dashboard.hours_sales_b2b`, `hours_sales_b2c`, `days_sales_b2b` и `days_sales_b2c` не менялись.
- Логика копирования массивов, `splice()`, `reverse()`, настройки Chartist и разметка графика не менялись.
- Селекторы, локализованный объект `b2bking_dashboard` и серверные контракты сохранены.

### Статические проверки

- Старые имена локальных переменных отсутствуют в файле.
- Каждое новое имя встречается ровно восемь раз.
- Изменение ограничено двумя локальными переменными и их обращениями.

### Проверка на стенде

1. Открыть административную страницу Dashboard CodeMatrix B2B.
2. Проверить отображение графика продаж за текущий день.
3. Переключить период на 7 дней и проверить перестроение графика.
4. Переключить период на 31 день и проверить перестроение графика.
5. Убедиться, что значения B2B/B2C и подписи графика отображаются без ошибок в консоли.


## 27. Dashboard JavaScript: локальная переменная подписей графика

**Статус:** переименование выполнено в `main`; функциональная проверка пользователем ожидается.

В `admin/assets/dashboard/cssjs/dashboard.js` локальная переменная массива подписей оси X переименована:

- `labelsdraw` → `codeMatrixB2BDashboardLabels`.

### Границы изменения

- Переименован только локальный идентификатор; все семь вхождений заменены согласованно.
- Содержимое массивов подписей, расчёт дат, обработка предыдущего месяца и передача подписей в Chartist не менялись.
- Селектор периода, объект `b2bking_dashboard`, ряды данных и серверные контракты сохранены.

### Статические проверки

- Старое имя `labelsdraw` отсутствует в файле.
- Новое имя встречается ровно семь раз.
- Изменение ограничено локальной переменной и её обращениями.

### Проверка на стенде

1. Открыть административную страницу Dashboard CodeMatrix B2B.
2. Переключить период на сегодня, 7 дней и 31 день.
3. Проверить подписи горизонтальной оси и соответствие дат выбранному периоду.
4. Убедиться, что график перестраивается без ошибок в консоли.

## 28. Dashboard: period selector variable

**File:** `admin/assets/dashboard/cssjs/dashboard.js`

- Renamed the local variable `selectValue` to `codeMatrixB2BDashboardPeriod`.
- Updated all 7 occurrences within the dashboard chart function.
- No changes to selector IDs, option values, chart data, localized objects, or period-selection logic.
- Manual verification: pending.

## 29. Dashboard: chart drawing function

**File:** `admin/assets/dashboard/cssjs/dashboard.js`

- Renamed the local function `drawSalesChart` to `codeMatrixB2BDrawSalesChart`.
- Updated its declaration and both call sites (3 occurrences total).
- No changes to chart configuration, data sources, event binding, or rendering logic.
- Manual verification: pending.

## 30. Dashboard: date-label normalization callback

**File:** `admin/assets/dashboard/cssjs/dashboard.js`

- Renamed the local callback `myFunction` to `codeMatrixB2BNormalizeDashboardLabels`.
- Updated the callback declaration and its `.forEach()` reference (2 occurrences total).
- Date calculation and previous-month handling are unchanged.
- Manual verification: pending.

## 31. Dashboard: current date variable

**File:** `admin/assets/dashboard/cssjs/dashboard.js`

- Renamed the local variable `date` to `codeMatrixB2BDashboardCurrentDate`.
- Updated its declaration and the `.getDate()` call (2 occurrences total).
- Date calculation behavior is unchanged.
- Manual verification: pending.

## 32. Dashboard: current day-of-month variable

**File:** `admin/assets/dashboard/cssjs/dashboard.js`

- Renamed the local variable `d` to `codeMatrixB2BDashboardCurrentDayOfMonth`.
- Updated all 8 references in the seven-day label calculation.
- Date arithmetic and chart labels are unchanged.
- Manual verification: pending.

## 33. Dashboard: previous-month date variable

**File:** `admin/assets/dashboard/cssjs/dashboard.js`

- Renamed the local variable `last` to `codeMatrixB2BPreviousMonthDate`.
- Updated its declaration and both property accesses (3 occurrences total).
- Previous-month date calculation is unchanged.
- Manual verification: pending.


## 34. Dashboard: previous-month index variable

**File:** `admin/assets/dashboard/cssjs/dashboard.js`

- Renamed the local variable `month` to `codeMatrixB2BPreviousMonthIndex`.
- Updated its declaration and its use in the previous-month day-count calculation (2 occurrences total).
- Date calculation behavior is unchanged.
- Manual verification: pending.


## 35. Dashboard: previous-month year variable

**File:** `admin/assets/dashboard/cssjs/dashboard.js`

- Renamed the local variable `year` to `codeMatrixB2BPreviousMonthYear`.
- Updated its declaration and its use in the previous-month day-count calculation (2 occurrences total).
- Date calculation behavior is unchanged.
- Manual verification: pending.


## 36. Dashboard: date-calculation local identifiers

**File:** `admin/assets/dashboard/cssjs/dashboard.js`

Renamed local variables and callback parameters in the seven-day and thirty-one-day date-label calculations:

- item -> codeMatrixB2BDashboardLabel: 3
- index -> codeMatrixB2BDashboardLabelIndex: 2
- lastMonthDays -> codeMatrixB2BPreviousMonthDayCount: 2
- i -> codeMatrixB2BDashboardDayOffset: 4
- now -> codeMatrixB2BDashboardReferenceDate: 3
- pastDate -> codeMatrixB2BDashboardPastDate: 2
- day -> codeMatrixB2BDashboardDayOfMonth: 2

- Changes are limited to local identifiers and their references; date arithmetic, array operations, and chart behavior are unchanged.
- Manual verification: pending.


## 37. Dashboard: Chartist rendering local identifiers

**File:** `admin/assets/dashboard/cssjs/dashboard.js`

Renamed local identifiers in the Chartist chart-rendering callbacks and setup:

- chart -> codeMatrixB2BDashboardSalesChart: 7
- ctx -> codeMatrixB2BDashboardChartContext: 6
- defs -> codeMatrixB2BDashboardGradientDefinitions: 3
- value -> codeMatrixB2BDashboardAxisValue: 2

- Updated declarations, callback parameters, and their local references only.
- Chartist options, callback logic, SVG attributes, gradient values, and data sources are unchanged. The SVG element name `defs` remains the required literal; only the JavaScript variable holding that element was renamed.
- Manual verification: pending.


## 38. Settings JavaScript: tab transition state

**File:** `admin/assets/js/admin.js`

Renamed the local jQuery references used to animate settings-tab transitions:

- previous -> codeMatrixB2BPreviousSettingsTab: 7
- current -> codeMatrixB2BCurrentSettingsTab: 9

- Updated declarations, animation callbacks, and all references.
- Tab selectors, Semantic UI initialization, timing, and transition behavior are unchanged.
- Manual verification: pending.


## 39. Selective rollback of unnecessary local-variable renames

**Status:** completed in `main`.

Restored concise, context-appropriate local names that did not benefit from the CodeMatrix prefix:

- In `admin/assets/dashboard/cssjs/dashboard.js`: restored `selectValue`, `date`, `d`, `last`, `month`, `year`, `item`, `index`, `lastMonthDays`, `i`, `now`, `pastDate`, `day`, `chart`, `ctx`, `defs`, and `value`.
- In `admin/assets/js/admin.js`: restored `previous` and `current` for the settings-tab transition.

No selectors, event names, external contracts, calculations, or rendering logic were changed. Earlier entries documenting these names as renamed are superseded by this rollback. The original `drawSalesChart` function name was also restored. The clearer dashboard series/labels naming changes and the descriptive replacement for the vague `myFunction` name remain in place.


## 40. Bootstrap: внутренние callbacks

**Файл:** `b2bking.php`  
**Статус:** переименование выполнено в `main`; проверка на локальном стенде ожидается.

Переименованы четыре внутренние callback-функции bootstrap-файла:

- `b2bkingcore_activate` → `codematrix_b2b_activate`;
- `b2bkingcore_load_language` → `codematrix_b2b_load_language`;
- `b2bkingcore_run` → `codematrix_b2b_run`;
- `b2bking_activate_notification` → `codematrix_b2b_activate_notification`.

Каждое имя встречалось ровно два раза: объявление и регистрация/вызов. Обновлены обе точки каждого callback.

**Не менялись:** имя файла главного плагина, constants `B2BKINGCORE_*`, публичная функция `b2bking()`, text domain `b2bking`, опции, хуки, CPT, AJAX actions и другие совместимые идентификаторы.

**Статическая проверка:** старые имена отсутствуют; каждое новое имя встречается дважды. Функциональная проверка активации/загрузки на локальном WordPress ещё не выполнена.


## 40a. Dashboard DOM wrapper naming

Renamed only the plugin-owned Dashboard wrapper identifiers, coordinated across PHP markup, admin CSS, and Dashboard JavaScript:

- `b2bking_dashboard_wrapper` → `codematrix-b2b-dashboard-wrapper`
- `b2bking_dashboard_page_wrapper` → `codematrix-b2b-dashboard-page-wrapper`

Updated files: `admin/class-codematrix-b2b-admin.php`, `admin/assets/css/adminglobal.css`, and `admin/assets/dashboard/cssjs/dashboard.js`. WordPress-generated admin page classes, menu slugs, hooks/filters, and the localized data object `b2bking_dashboard` were deliberately preserved as compatibility contracts.


## 41. Admin overlay and preloader DOM identifiers

Renamed plugin-owned admin loading UI identifiers consistently across PHP markup, admin JavaScript, and admin CSS:

- `b2bking_admin_overlay` → `codematrix-b2b-admin-overlay`
- `b2bkingpreloader` → `codematrix-b2b-preloader`
- `b2bking_loader_icon_button` → `codematrix-b2b-loader-icon-button`

Updated files: `admin/class-codematrix-b2b-admin.php`, `admin/assets/js/adminglobal.js`, and `admin/assets/css/adminglobal.css`. No AJAX actions, localized data objects, WordPress hooks, or option names were changed.


## Контрольный пакет: таблица типов динамических правил

**Статус:** изменения внесены в `main`; статическая сверка выполнена; ожидается проверка пользователем в административной таблице правил.

### Переименованные DOM-классы (19)

| Было | Стало |
|---|---|
| `b2bking_what` | `codematrix-b2b-what` |
| `b2bking_howmuch` | `codematrix-b2b-howmuch` |
| `b2bking_conditions` | `codematrix-b2b-conditions` |
| `b2bking_applies` | `codematrix-b2b-applies` |
| `b2bking_dynamic_rule_column_text_discount_amount` | `codematrix-b2b-dynamic-rule-column-text-discount-amount` |
| `b2bking_dynamic_rule_column_text_discount_percentage` | `codematrix-b2b-dynamic-rule-column-text-discount-percentage` |
| `b2bking_dynamic_rule_column_text_free_shipping` | `codematrix-b2b-dynamic-rule-column-text-free-shipping` |
| `b2bking_dynamic_rule_column_text_fixed_price` | `codematrix-b2b-dynamic-rule-column-text-fixed-price` |
| `b2bking_dynamic_rule_column_text_hidden_price` | `codematrix-b2b-dynamic-rule-column-text-hidden-price` |
| `b2bking_dynamic_rule_column_text_minimum_order` | `codematrix-b2b-dynamic-rule-column-text-minimum-order` |
| `b2bking_dynamic_rule_column_text_maximum_order` | `codematrix-b2b-dynamic-rule-column-text-maximum-order` |
| `b2bking_dynamic_rule_column_text_required_multiple` | `codematrix-b2b-dynamic-rule-column-text-required-multiple` |
| `b2bking_dynamic_rule_column_text_payment_method_minimum_order` | `codematrix-b2b-dynamic-rule-column-text-payment-method-minimum-order` |
| `b2bking_dynamic_rule_column_text_tax_exemption_user` | `codematrix-b2b-dynamic-rule-column-text-tax-exemption-user` |
| `b2bking_dynamic_rule_column_text_tax_exemption` | `codematrix-b2b-dynamic-rule-column-text-tax-exemption` |
| `b2bking_dynamic_rule_column_text_add_tax_percentage` | `codematrix-b2b-dynamic-rule-column-text-add-tax-percentage` |
| `b2bking_dynamic_rule_column_text_add_tax_amount` | `codematrix-b2b-dynamic-rule-column-text-add-tax-amount` |
| `b2bking_dynamic_rule_column_text_replace_prices_quote` | `codematrix-b2b-dynamic-rule-column-text-replace-prices-quote` |
| `b2bking_dynamic_rule_column_text_set_currency_symbol` | `codematrix-b2b-dynamic-rule-column-text-set-currency-symbol` |

### Файлы

- `admin/class-codematrix-b2b-admin.php`: PHP-разметка четырёх колонок и генерация динамического класса для типа правила.
- `admin/assets/css/adminglobal.css`: CSS-селекторы 15 вариантов типа динамического правила.

### Что сохранено

- DOM ID колонок `b2bking_what`, `b2bking_howmuch`, `b2bking_conditions`, `b2bking_applies`.
- Программные ключи/slug колонок WordPress `b2bking_what`, `b2bking_howmuch`, `b2bking_conditions`, `b2bking_applies` и классы `column-b2bking_*`, формируемые WordPress.
- PHP-логика определения и вывода данных правила.

### Статическая проверка

- Старый динамический префикс класса удалён из PHP-разметки и генератора.
- Старые CSS-селекторы динамических типов удалены; новые селекторы проверены по всем 15 вариантам.
- DOM ID и программные ключи колонок сохранены.
- Функциональная проверка в WordPress ещё не выполнена.


## Системные уведомления в корневом файле плагина

В `b2bking.php` классы двух системных уведомлений и соответствующие inline CSS-селекторы переименованы синхронно:

| Было | Стало |
|---|---|
| `b2bking_dismiss_review_notice` | `codematrix-b2b-dismiss-review-notice` |
| `b2bking_main_notice` | `codematrix-b2b-main-notice` |
| `b2bking_notice_left_screen` | `codematrix-b2b-notice-left-screen` |
| `b2bking_notice_icon` | `codematrix-b2b-notice-icon` |
| `b2bking_notice_right_screen` | `codematrix-b2b-notice-right-screen` |
| `b2bking_notice_button` | `codematrix-b2b-notice-button` |

Проверка после изменения файла: все шесть старых токенов отсутствуют; новые имена присутствуют во всех ожидаемых вхождениях PHP-разметки и inline CSS. URL, page slug, текстовый домен, классы WordPress `notice` / `notice-info` / `is-dismissible` и другие серверные идентификаторы не менялись.

Функциональная проверка отображения уведомлений в WordPress ожидает подтверждения пользователя.

## Пакет: классы всплывающих окон SweetAlert

Переименованы только CSS-классы, задаваемые через `customClass` в административном JavaScript, и соответствующие CSS-селекторы.

| Было | Стало |
|---|---|
| `b2bking_registration_shortcodes_icon` | `codematrix-b2b-registration-shortcodes-icon` |
| `b2bking_registration_shortcodes_title` | `codematrix-b2b-registration-shortcodes-title` |
| `b2bking_registration_shortcodes_container` | `codematrix-b2b-registration-shortcodes-container` |
| `b2bking_bulkorder_shortcodes_container` | `codematrix-b2b-bulkorder-shortcodes-container` |
| `b2bking_upgrade_modal_title` | `codematrix-b2b-upgrade-modal-title` |
| `b2bking_upgrade_modal` | `codematrix-b2b-upgrade-modal` |

Файлы: `admin/assets/js/adminglobal.js`, `admin/assets/css/adminglobal.css`.

Проверка после записи: все шесть старых имён отсутствуют в обоих файлах; новые имена присутствуют в JavaScript и/или CSS согласно назначению. Идентификаторы кнопок, AJAX actions, shortcode-строки и другие программные значения не изменялись. Функциональная проверка ожидается от пользователя.

## Пакет: классы массовых действий, вариативных цен и полей регистрации

Переименованы CSS/DOM-классы синхронно в PHP-разметке, JavaScript и CSS.

| Старый класс | Новый класс |
|---|---|
| `b2bking_customrows_wrap` | `codematrix-b2b-custom-rows-wrap` |
| `b2bking_customrow_element` | `codematrix-b2b-custom-row-element` |
| `b2bking_product_wrap_variation` | `codematrix-b2b-product-wrap-variation` |
| `b2bking_tiered_pricing_element_variation` | `codematrix-b2b-tiered-pricing-element-variation` |
| `b2bking_active_page_number` | `codematrix-b2b-active-page-number` |
| `b2bking_toolbar_select` | `codematrix-b2b-toolbar-select` |
| `b2bking_unselect` | `codematrix-b2b-unselect` |
| `b2bking_row_selected` | `codematrix-b2b-row-selected` |
| `b2bking_toolbar_settings_button_active` | `codematrix-b2b-toolbar-settings-button-active` |
| `b2bking_VAT_container_VIES_validation_checkbox_input` (только class) | `codematrix-b2b-vat-vies-validation-checkbox-input` |
| `b2bking_custom_role_column_status_enabled` | `codematrix-b2b-custom-role-column-status-enabled` |
| `b2bking_custom_role_column_status_disabled` | `codematrix-b2b-custom-role-column-status-disabled` |

Изменены:
- `admin/class-codematrix-b2b-admin.php`
- `admin/assets/js/adminglobal.js`
- `admin/assets/css/adminglobal.css`

Статическая проверка:
- старые классы удалены из PHP-разметки, JS и CSS;
- новые селекторы совпадают между PHP, JS и CSS;
- для VAT-поля сохранены исходные HTML `name` и POST-ключ `b2bking_VAT_container_VIES_validation_checkbox_input`;
- программные идентификаторы и ключи сохранения не переименовывались;
- локальная функциональная проверка не выполнялась.

## Пакет: кнопки DataTables, динамические условия и настройки

| Старый класс | Новый класс |
|---|---|
| `b2bking-btn-gray` | `codematrix-b2b-btn-gray` |
| `b2bking_dynamic_rule_condition_name` | `codematrix-b2b-dynamic-rule-condition-name` |
| `b2bking_dynamic_rule_condition_operator` | `codematrix-b2b-dynamic-rule-condition-operator` |
| `b2bking_dynamic_rule_condition_number` | `codematrix-b2b-dynamic-rule-condition-number` |
| `b2bking_dynamic_rule_condition_add_button` | `codematrix-b2b-dynamic-rule-condition-add-button` |
| `b2bking_tooltip_img` | `codematrix-b2b-tooltip-img` |
| `b2bking_upgrade_premium_settings` | `codematrix-b2b-upgrade-premium-settings` |

Изменены:
- `admin/assets/js/adminglobal.js`
- `admin/assets/css/adminglobal.css`
- `admin/class-codematrix-b2b-settings.php`

Проверка по затронутым файлам:
- прежние имена этих семи классов больше не встречаются;
- класс кнопки совпадает в DataTables-конфигурации и CSS;
- динамические классы условий задаются в JS-разметке;
- классы элементов настроек обновлены в PHP;
- программные идентификаторы, имена полей и POST-ключи не менялись;
- функциональная проверка в WordPress не выполнялась.

## 11a. SVG-иконки глобального helper

**Статус:** переименованы class-атрибуты четырёх SVG-иконок в `includes/class-codematrix-b2b-global-helper.php`. Другие атрибуты SVG и PHP-ключи массива не изменялись.

| Было | Стало |
|---|---|
| `b2bking_lock_icon` | `codematrix-b2b-lock-icon` |
| `b2bking_login_icon` | `codematrix-b2b-login-icon` |
| `b2bking_wholesale_icon` | `codematrix-b2b-wholesale-icon` |
| `b2bking_business_icon` | `codematrix-b2b-business-icon` |

Проверено: в исходнике helper каждое старое имя встречалось ровно один раз и находилось в атрибуте `class` SVG. PHP-ключи `lock`, `login`, `wholesale`, `business` сохранены. В собственных CSS/JS-файлах совпадений этих четырёх имён не найдено, поэтому дополнительных замен не требовалось.

## 12b. Поля tiered pricing и окно обновления до Pro

**Статус:** переименованы только DOM class tokens в PHP-разметке и связанные CSS-селекторы.

| Было | Стало |
|---|---|
| `b2bking_tiered_pricing` | `codematrix-b2b-tiered-pricing` |
| `b2bkingcore_pro_upgrade_modal_img` | `codematrix-b2b-core-pro-upgrade-modal-img` |
| `b2bkingcore_upgrade_header_description` | `codematrix-b2b-core-upgrade-header-description` |
| `b2bkingcore_upgrade_header_small_description` | `codematrix-b2b-core-upgrade-header-small-description` |
| `b2bkingcore_modal_bottom_half` | `codematrix-b2b-core-modal-bottom-half` |

Для `b2bking_tiered_pricing` заменены только два значения атрибута `class`; значения `for="b2bking_tiered_pricing"` у label оставлены без изменений. В окне Pro синхронизированы PHP-классы и CSS-селекторы, включая вложенный селектор заголовка. JS-селекторы этих пяти классов не обнаружены.

## 13b. Маркеры Pro-элементов

**Статус:** переименован дополнительный DOM-класс на двух элементах PHP-разметки.

| Было | Стало |
|---|---|
| `b2bkingproswitch` | `codematrix-b2b-pro-switch` |

Проверено: старый токен встречался ровно дважды в атрибутах `class` файла `admin/class-codematrix-b2b-admin.php`; совпадений в CSS и JS исходниках нет. Существующий `codematrix-b2b-upgrade-modal-trigger` оставлен без изменений.

## 14b. Расследование оставшихся классов редактора полей и HTML шорткодов

**Статус: не переименовывать до обнаружения источника HTML-разметки.** В ходе дополнительного поиска проверены PHP-файлы админки и ядра, публичный класс, настройки, global helper, основной JS и CSS.

### Редактор регистрационных полей

В `admin/assets/js/adminglobal.js` найдены обработчики и обращения к следующим DOM-классам:

- `b2bking_field_preview`
- `b2bking_switch_input_required`
- `b2bking_switch_label_required`
- `b2bking_edit_icon_hover_placeholder`
- `b2bking_edit_icon_hover_label`
- `b2bking_edit_icon_hover_approval`
- `b2bking_edit_placeholder_input`
- `b2bking_edit_label_input`
- `b2bking_edit_approval_input`
- `b2bking_confirm_icon_hover`
- `b2bking_text`
- `b2bking_label_text_preview`

Соответствующие CSS-селекторы находятся в `admin/assets/css/adminglobal.css`. В проверенных PHP-файлах буквальные имена этих классов не найдены, поэтому источник HTML пока не установлен. JS также содержит AJAX actions `b2bkingsavefieldplaceholder` и `b2bkingsavefieldlabel`; это программные идентификаторы, их нельзя переименовывать как CSS-классы.

### HTML списка шорткодов

JS открывает HTML из свойств `b2bking.registration_form_shortcodes_html` и `b2bking.bulkorder_form_shortcodes_html`, а затем инициализирует элементы с классами:

- `b2bking_rinclude_login_form`
- `b2bking_rshortcode_icon`
- `b2bking_rshortcode_form`
- `b2bking_rform_left`
- `b2bking_rform_middle`
- `b2bking_rform_right`
- `b2bking_registration_shortcodes_html_content`
- `b2bking_shortcode_info_link`
- `b2bking_rform_rfor_title`

В основном PHP-классе админки найден вызов `wp_localize_script(..., 'b2bking', $translation_array)`, но сами свойства HTML в проверенном исходнике не формируются. Значит, передаваемая разметка может поступать через другой компонент/фильтр или внешний код, которого нет среди проверенных файлов. До обнаружения генератора CSS/JS-классы не менять.

### Решение

- Не делать замену только в CSS/JS: это оставит несинхронные class-атрибуты в динамически создаваемой разметке.
- Не менять AJAX actions, shortcode strings, DOM IDs и другие программные значения.
- Вернуться к этим классам после обнаружения фактического генератора HTML либо подтверждения, что соответствующий внешний компонент входит в поставку.
- `b2bking_toolbar_settings_list`, `b2bking_select`, `b2bkingpreloader`, `b2bking_loader_icon_button` и системные WordPress identifiers также остаются вне текущего пакета.

## 15b. Список настроек панели инструментов

Переименован один собственный DOM/CSS-класс списка настроек панели инструментов:

| Было | Стало |
|---|---|
| `b2bking_toolbar_settings_list` | `codematrix-b2b-toolbar-settings-list` |

Источник разметки — `admin/class-codematrix-b2b-admin.php`, элемент `<ul>`. Поиск по исходникам JS и CSS не выявил селекторов или обработчиков, зависящих от прежнего имени. Изменён только токен атрибута `class`; ID `b2bking_toolbar_settings_tab` и `b2bking_toolbar_settings` оставлены без изменений.


## 16b. Синхронизация ранее переименованных классов в дополнительных CSS-файлах

При повторном полном проходе обнаружены три пропущенных CSS-селектора. Их PHP/JS-источники уже используют новые имена, поэтому исправлена только оставшаяся CSS-сторона:

| Было в CSS | Стало в CSS | Файл |
|---|---|---|
| `b2bking_spacer_10` | `codematrix-b2b-spacer-10` | `admin/assets/css/adminstyle.css` |
| `b2bking_mail_icon` | `codematrix-b2b-mail-icon` | `admin/assets/dashboard/cssjs/dashboardstyle.min.css` |
| `b2bking_conversation_message` | `codematrix-b2b-conversation-message` | `includes/assets/css/style.css` |

Изменения выполнены без массовых замен: каждый токен заменён только как точное имя селектора. После коммитов повторная проверка трёх CSS-файлов подтвердила отсутствие этих старых имён и наличие новых селекторов (1, 1 и 4 вхождения соответственно). PHP/JS-источники новых имён не менялись.

## 17b. Дополнительная проверка источников dashboard и frontend-разметки

Повторно проверены все PHP-файлы репозитория, включая основной класс, public-класс, global helper, dashboard stats, admin settings, email templates и welcome page. Генератор основной dashboard-разметки `B2bkingcore_Admin::b2bking_dashboard_page_content()` в доступном наборе исходников не обнаружен; публичные CSS-селекторы кабинета/корзины также не имеют соответствующих генераторов в проверенных PHP-файлах. Поэтому оставшиеся селекторы dashboard и frontend UI нельзя безопасно переименовывать только по CSS.

Не изменялись программные идентификаторы, WordPress page/post-type identifiers, HTML IDs, AJAX actions, option/meta keys, PHP-классы и сторонние интеграционные значения. Кандидаты без найденного генератора разметки остаются в списке на расследование.

## 18b. Контейнер динамического условия правила

Переименован один DOM-класс, который создаётся непосредственно в JavaScript при добавлении нового условия динамического правила:

| Было | Стало |
|---|---|
| `b2bking_rule_condition_container` | `codematrix-b2b-dynamic-rule-condition-container` |

Источник разметки — строка HTML в `admin/assets/js/adminglobal.js`. Точное старое имя встречалось в JS один раз; в проверенных PHP- и CSS-файлах совпадений не было. Соседний динамический класс `b2bking_condition_identifier_*` намеренно сохранён: он содержит идентификатор условия, а не оформительский DOM-класс.

## 19b. Классы кнопок возврата из карточек админки

Переименованы шесть собственных DOM-классов кнопок возврата. HTML-ссылки формируются в `admin/assets/js/adminglobal.js`; там же находятся делегированные обработчики кликов и повторная вставка кнопок после AJAX-переходов.

| Было | Стало |
|---|---|
| `b2bking_go_edit_conversations` | `codematrix-b2b-go-edit-conversations` |
| `b2bking_go_edit_fields` | `codematrix-b2b-go-edit-fields` |
| `b2bking_go_edit_grules` | `codematrix-b2b-go-edit-grules` |
| `b2bking_go_edit_offers` | `codematrix-b2b-go-edit-offers` |
| `b2bking_go_edit_roles` | `codematrix-b2b-go-edit-roles` |
| `b2bking_go_edit_rules` | `codematrix-b2b-go-edit-rules` |

Каждый старый токен встречался в JS ровно четыре раза: в создаваемом HTML, аргументе функции вставки/очистки, делегированном селекторе и повторной вставке. Проверка PHP- и CSS-файлов совпадений не выявила. Классы навигации групп `b2bking_go_groups` и `b2bking_go_edit_groups` намеренно не менялись из-за ранее исправленного поведения кнопок.

## 20b. Повторная инвентаризация селекторов admin JavaScript

После переименования шести классов кнопок возврата повторно извлечены все селекторы с токеном `b2bking` из `admin/assets/js/adminglobal.js` и сопоставлены с CSS и PHP.

Оставшиеся совпадения относятся к следующим категориям:

- `post-type-b2bking_*`, `type-b2bking_*`, `b2bking_page_b2bking_*`, `toplevel_page_b2bkingcore` — системные классы WordPress для экранов, типов записей и меню; не переименовывать.
- `b2bking_go_groups` и `b2bking_go_edit_groups` — классы навигации экрана групп; оставлены без изменений из-за ранее исправленного поведения кнопок.
- `b2bking_condition_identifier_*` — динамический идентификатор условия, не оформительский класс.
- `b2bkingpreloader` и `b2bking_loader_icon_button` — загрузочная разметка, оставлена вне текущего переименования.

Дополнительных безопасных собственных классов в проверенном JS-срезе не обнаружено. Системные селекторы и идентификаторы не менялись.

## 21b. Синхронизация селекторов дашборда

Обнаружено, что PHP-разметка дашборда уже использовала новые классы и ID `codematrix-b2b-dashboard-*`, тогда как отдельный файл `admin/assets/dashboard/cssjs/dashboard.js` продолжал обращаться к старым именам `b2bking_*`. Из-за этого обработчик выбора периода и переключение показателей могли обращаться к отсутствующим элементам.

Синхронизированы селекторы JS с фактической PHP-разметкой:

| Старый селектор JS | Фактический селектор PHP |
|---|---|
| `#b2bking_dashboard_days_select` | `#codematrix-b2b-dashboard-days-select` |
| `#b2bking_dashboard_blue_button` | `#codematrix-b2b-dashboard-period-button` |
| `.b2bking_total_b2b_sales_today` | `.codematrix-b2b-dashboard-total-sales-today` |
| `.b2bking_total_b2b_sales_seven_days` | `.codematrix-b2b-dashboard-total-sales-seven-days` |
| `.b2bking_total_b2b_sales_thirtyone_days` | `.codematrix-b2b-dashboard-total-sales-thirtyone-days` |
| `.b2bking_number_orders_today` / `_seven` / `_thirtyone` | `.codematrix-b2b-dashboard-orders-today` / `-seven-days` / `-thirtyone-days` |
| `.b2bking_number_customers_today` / `_seven` / `_thirtyone` | `.codematrix-b2b-dashboard-customers-today` / `-seven-days` / `-thirtyone-days` |
| `.b2bking_net_earnings_today` / `_seven` / `_thirtyone` | `.codematrix-b2b-dashboard-net-earnings-today` / `-seven-days` / `-thirtyone-days` |

Также обновлены CSS-селекторы `b2bking_refresh_data_container` и `b2bking_refresh_data_text` на `codematrix-b2b-dashboard-refresh-data` и `codematrix-b2b-dashboard-refresh-text` соответственно. Системный ID `b2bking_dashboard_wrapper` и WordPress body class `b2bking_page_b2bking_dashboard` не менялись.

## 22b. Сообщения в переписке — признак собственного сообщения

Переименован подтверждённый динамический CSS-класс:

- `b2bking_conversation_message_self` → `codematrix-b2b-conversation-message-self`

Источник разметки: `admin/class-codematrix-b2b-admin.php`. PHP добавляет класс к сообщению, автором которого является текущий пользователь. Селектор оформления находился в `admin/assets/css/adminglobal.css`. Обновлены оба места синхронно.

Проверка после коммитов: старое имя отсутствует в обоих файлах; новое имя присутствует по одному разу в PHP и CSS.

## 23b. Условный класс админки для WordPress 7+

Переименован собственный класс, который добавляется к admin body через фильтр `admin_body_class` при версии WordPress 7.0 и выше:

- `b2bking-wp-7-plus` → `codematrix-b2b-wp-7-plus`

Источник: `admin/class-codematrix-b2b-admin.php`. Селекторы синхронно обновлены в `admin/assets/css/adminglobal.css` (202 вхождения). Остальные собственные CSS-файлы проверены: совпадений старого токена нет. Проверка после коммитов: старое имя отсутствует во всех пяти проверенных файлах, новое имя осталось в PHP и в CSS.

## 24a. Классы пунктов меню обновления

Переименованы два собственных CSS-класса пунктов подменю:

- `b2bking-upgrade-to-premium` → `codematrix-b2b-upgrade-to-premium`
- `b2bking-upgrade-menu` → `codematrix-b2b-upgrade-menu`

Источник классов — присваивание полю класса пунктов подменю в `admin/class-codematrix-b2b-admin.php`. Селекторы обновлены в `admin/assets/css/adminglobal.css`; JS-селектор ссылки на Premium обновлён в `admin/assets/js/adminglobal.js`. Сами menu slug, capability, URL и идентификаторы меню не менялись.

Проверка после коммитов: оба старых класса отсутствуют в трёх проверенных файлах; новые классы присутствуют в PHP, CSS и JS в соответствии с назначением.

## 25a. Класс вкладки CodeMatrix на странице товара WooCommerce

Переименован собственный класс вкладки товара:

- `b2bking_tab` → `codematrix-b2b-product-tab`

Источник: массив дополнительных классов вкладки в `admin/class-codematrix-b2b-admin.php`. Поиск по PHP, JS и CSS не выявил других зависимостей от старого класса. Не менялись ключ вкладки `b2bking`, target/ID панели `b2bking_product` и WooCommerce API-поля.

Проверка: старое имя отсутствует в PHP; новое присутствует один раз.

## 26a. Полный проход по PHP-шаблонам и оставшимся JS

Повторно проверены все PHP-файлы репозитория, включая классы публичной части, dashboard stats, activation, email-классы и все HTML/plain email templates. В PHP-шаблонах писем дополнительных HTML-классов с `b2bking` не обнаружено. В публичном PHP-файле единственное совпадение в проверке оказалось частью PHP-переменной, а не DOM-классом.

Проверены все собственные JS-файлы: `adminglobal.js`, `common.js`, `codematrix-b2b-admin.js`, `adminnotice.js`, `codematrix-b2b-dashboard.js`. Дополнительных подтверждённых самостоятельных DOM-классов для безопасного переименования не найдено. Оставшиеся генераторы/селекторы в `adminglobal.js` относятся к WordPress body/CPT-классам, системным селекторам таблиц, загрузчику, Select2, идентификаторам условий или динамической регистрации, для которой исходник HTML не установлен. Их не менять до нахождения источника разметки.

Отдельно переименован подтверждённый класс WooCommerce product tab: `b2bking_tab` → `codematrix-b2b-product-tab` (PHP: `admin/class-codematrix-b2b-admin.php`; старое имя отсутствует, новое встречается один раз). Ключ вкладки `b2bking` и target/ID `b2bking_product` оставлены без изменений.

## 27a. Индексные классы динамических условий правил

Переименован служебный DOM-класс, который добавляет номер строки условия и используется JS для адресного чтения/обновления полей:

- `b2bking_condition_identifier_{n}` → `codematrix-b2b-condition-identifier_{n}`

Синхронно обновлены PHP-разметка первого условия в `admin/class-codematrix-b2b-admin.php` и генерация/селекторы динамических условий в `admin/assets/js/adminglobal.js`. Это именно class token; CSS-зависимостей от старого токена нет. ID элементов `b2bking_condition_number_{n}`, поля сохранения условий, AJAX actions и другие API/данные не менялись.

Проверка после коммитов: старый префикс отсутствует в обоих файлах; новый префикс найден в PHP и JS.

## 28a. Индикатор загрузки админки

Переименованы два собственных класса загрузчика:

- `b2bkingpreloader` → `codematrix-b2b-preloader`
- `b2bking_loader_icon_button` → `codematrix-b2b-loader-icon`

Источник HTML подтверждён в `admin/class-codematrix-b2b-admin.php`; динамическая вставка и селекторы обновлены в `admin/assets/js/adminglobal.js`; стили — в `admin/assets/css/adminglobal.css`. ID оверлея `b2bking_admin_overlay`, механизм AJAX-переключения страниц и URL изображения загрузчика не менялись.

Проверка: старые классы отсутствуют во всех трёх файлах; новые классы присутствуют в PHP, JS и CSS.

## 29a. Состояние активного выбора в панели массовых действий

Переименован собственный state-класс кнопки выбора:

- `b2bking_select` → `codematrix-b2b-toolbar-select-active`

Класс находится на элементе `.codematrix-b2b-toolbar-select`; JS использует его как состояние кнопки и переключает при выборе/снятии выбора. Синхронно обновлены PHP-разметка и все три JS-ссылки (делегированный обработчик, `addClass`, `removeClass`). Селекторы и поля с ID/именами вида `b2bking_select_*` не менялись: это отдельные идентификаторы элементов и POST/API-ключи.

Проверка: старый class token отсутствует в атрибуте разметки и JS-селекторах/переключателях; новый класс присутствует в PHP и JS.


## 30a. Повторная сверка оставшихся CSS/JS-селекторов

После раздела 29 выполнена повторная сверка исходников PHP, JS и CSS на `b2bking`-совпадения. Проверены источники админской разметки (`admin/class-codematrix-b2b-admin.php`, `admin/class-codematrix-b2b-settings.php`), публичные классы, глобальные JS-файлы и три основных CSS-файла.

В этой проверке не найдено новых собственных DOM-классов с `b2bking`, для которых одновременно подтверждены источник HTML и все зависимости. Оставшиеся группы пока не переименовывать:

- Селекторы редактора полей регистрации (`b2bking_field_preview`, `b2bking_switch_label_required`, `b2bking_edit_*`, `b2bking_text`, `b2bking_label_text_preview`, `b2bking_confirm_icon_hover`, `b2bking_switch_input_required`) используются JS/CSS, но HTML передаётся через локализованные данные `b2bking.registration_form_shortcodes_html` и `b2bking.bulkorder_form_shortcodes_html`; источник HTML в доступных PHP-файлах не найден.
- Информационные блоки правил (`b2bking_minimum_options_information_box`, `b2bking_rule_conditions_information_box`) и контейнер автоматического назначения группы (`b2bking_automatic_approval_customer_group_container`) имеют JS/CSS-ссылки, но подтверждённая разметка с этими классами в PHP не обнаружена.
- `b2bking_notice_button`, `b2bking_conversation_status_resolved`, `b2bking_product_button_wrap` и классы в `codematrix-b2b-admin.css` (`b2bking_button_color_gold`, `b2bking_settings_explained`, `b2bking_setting_block`, `b2bking_access_restriction_label`, `b2bking_existing_users_apply_warning`) остаются CSS-only в проверенных источниках.
- Классы/селекторы, формируемые WordPress из post type, custom-column keys и системных ID, не являются обычными собственными DOM-классами плагина и не входят в этот этап.

Ничего из перечисленного не менялось. Это намеренная остановка на границе подтверждённого источника, а не пропуск массовой замены: переименование CSS/JS без исходной разметки может оставить реальный интерфейс без стилей или обработчиков. Для следующего безопасного шага потребуется найти фактический генератор HTML локализованных регистрационных шорткодов/внешних шаблонов либо подтвердить, что соответствующие CSS-селекторы устарели и больше не используются.


## 31a. Контейнер автоматического назначения группы регистрации

Найден источник разметки ранее оставленного селектора автоматического назначения группы. В `admin/class-codematrix-b2b-admin.php` нужный элемент — первый `.codematrix-b2b-registration-role-approval-sort-element`, содержащий поле выбора группы. Ему добавлен отдельный семантический класс:

- новый класс: `codematrix-b2b-registration-role-automatic-approval-group-container`
- прежний JS/CSS-селектор: `.b2bking_automatic_approval_customer_group_container`

Синхронно обновлены PHP-разметка, переключение видимости в `admin/assets/js/adminglobal.js` и отступы в `admin/assets/css/adminglobal.css`. Второй блок настроек (Non-Selectable) не затронут; имена полей, meta keys и значения настроек не менялись.

Проверка после коммитов: старый селектор отсутствует во всех трёх файлах; новый класс присутствует в PHP, дважды используется в JS и один раз — в CSS.


## 32a. Повторная проверка оставшихся CSS/JS-селекторов без найденной разметки

Повторно проверены все 23 PHP-файла репозитория (включая административные классы, динамические правила, публичные классы, helper/activator, email-шаблоны и welcome page), а также основные собственные JS-файлы.

В PHP-разметке и PHP-генерации HTML не найдены источники для следующих оставшихся селекторов:
- `.b2bking_notice_button`
- `.b2bking_conversation_status_resolved`
- `.b2bking_product_button_wrap`
- `.b2bking_minimum_options_information_box`
- `.b2bking_rule_conditions_information_box`
- `.b2bking_dynamic_rule_minimum_all_checkbox_container`
- `.b2bking_dynamic_rule_quotes_checkbox_container`
- `.b2bking_quotes_options_information_box`
- регистрационные preview/edit-селекторы, включая `.b2bking_field_preview`.

Подтверждены только ссылки на эти имена из JS/CSS; исходная HTML-разметка может поступать из внешнего/унаследованного кода или локализованных HTML-фрагментов, которых нет в текущих PHP-файлах репозитория. Поэтому имена не переименовывались: менять только JS/CSS без установленного источника разметки небезопасно и может нарушить работу интерфейса. Отдельно найденный ранее контейнер автоматического одобрения уже синхронизирован в разделе 31.


## 33a. Проверка источников оставшихся селекторов и локализованных HTML-фрагментов

Продолжена трассировка селекторов из раздела 32 по текущему main.

Проверены:
- admin/class-codematrix-b2b-admin.php — в том числе участок load_global_admin_resources() с wp_localize_script() и формированием массива $translation_array;
- admin/class-codematrix-b2b-settings.php;
- includes/class-codematrix-b2b.php;
- собственные JS-файлы adminglobal.js, common.js, codematrix-b2b-admin.js, adminnotice.js;
- admin/assets/css/adminglobal.css и admin/assets/css/adminstyle.css.

### Редактор регистрационных полей

adminglobal.js использует b2bking.registration_form_shortcodes_html и b2bking.bulkorder_form_shortcodes_html как HTML для preview-редакторов. В проверенном load_global_admin_resources() объект b2bking формируется через wp_localize_script(), но эти два ключа в $translation_array не присваиваются. В проверенных PHP-файлах также не найдено присваивания этих ключей или генератора соответствующих HTML-фрагментов.

Классы .b2bking_field_preview, .b2bking_switch_label_required, .b2bking_switch_input_required, .b2bking_text, .b2bking_label_text_preview, .b2bking_edit_placeholder_input, .b2bking_edit_label_input и .b2bking_confirm_icon_hover остаются связанными с этим HTML-контрактом. Их не переименовывать, пока не будет найден фактический источник фрагментов или подтверждён способ расширения объекта b2bking.

### CSS-only классы

В проверенных собственных JS-файлах не обнаружены ссылки на:
- .b2bking_notice_button;
- .b2bking_conversation_status_resolved;
- .b2bking_product_button_wrap.

В текущих проверенных PHP-источниках также не найдено формирования этих классов. Это пока только CSS-определения; их нельзя автоматически считать устаревшими или безопасно переименовывать без проверки внешней/унаследованной разметки и фактического интерфейса.

### Динамические блоки правил

Селекторы .b2bking_minimum_options_information_box, .b2bking_rule_conditions_information_box, .b2bking_dynamic_rule_minimum_all_checkbox_container, .b2bking_dynamic_rule_quotes_checkbox_container и .b2bking_quotes_options_information_box используются в adminglobal.js для управления видимостью блоков. В проверенных PHP-файлах их исходная разметка не обнаружена. JS-зависимость подтверждена, источник HTML — нет. Переименование только JS/CSS создало бы риск потери управления видимостью.

### Итог

На этом проходе код не изменялся. Новых безопасных для переименования DOM-классов с подтверждённым источником разметки не найдено. Следующий шаг — установить, откуда формируются HTML-фрагменты регистрации и динамических правил (включая возможные хуки/фильтры, сторонние или унаследованные шаблоны), а не менять имена вслепую.

## 34a. Повторная проверка административного источника и контракта preview

Уточнены результаты раздела 33 по актуальному `main`.

В `admin/class-codematrix-b2b-admin.php` проверены полный массив `$translation_array` внутри `load_global_admin_resources()` и места регистрации административных экранов:
- в массиве присутствуют текстовые ключи `registration_form_shortcodes_text`, `bulkorder_form_shortcodes_text` и `form_preview_help_tip`;
- ключей `registration_form_shortcodes_html` и `bulkorder_form_shortcodes_html` в массиве нет;
- в этом PHP-файле не обнаружены ни эти HTML-ключи, ни ID кнопок `b2bking_registration_form_shortcode_button` и `b2bking_bulkorder_form_shortcode_button`;
- `b2bking_businessregistration_page_content()` выводит страницу с предложением Premium-функций, а не HTML редактора/списка шорткодов.

В `includes/class-codematrix-b2b.php` подтверждено подключение `public/class-codematrix-b2b-dynamic-rules.php` и административного класса. В самом проверенном файле динамических правил, а также в `public/class-codematrix-b2b-public.php`, не найдены оставшиеся admin-селекторы информационных блоков. В `adminglobal.js` эти селекторы по-прежнему используются для переключения видимости, а два HTML-ключа читаются непосредственно при открытии модальных окон.

### Решение

Ни один класс из этих групп не переименовывался. Теперь подтверждено, что источник не находится в основном административном классе и перечисленных основных PHP-классах. Но это не доказывает, что разметка отсутствует во всём репозитории: остаются неустановленными полный список файлов/подключаемых модулей и возможный внешний источник. Следующий проход должен установить bootstrap/точку входа плагина и полный состав подключаемых файлов, затем проследить их `require/include`, хуки и шаблоны. До этого не менять preview-контракт и селекторы динамических правил.

## 35a. Проверка точки входа и внешнего загрузчика

Найдена и проверена точка входа плагина `b2bking.php` (192 строки). В заголовке указано имя плагина **B2BKing Core**. Bootstrap определяет `B2BKINGCORE_DIR` и подключает:
- `includes/class-codematrix-b2b-activator.php`;
- `includes/class-codematrix-b2b.php`;
- `includes/class-codematrix-b2b-global-helper.php`.

В `includes/class-codematrix-b2b.php` дополнительно подключаются административный класс и публичный класс; публичный класс повторно подключает `public/class-codematrix-b2b-dynamic-rules.php`. Проверенные activator и global helper не содержат генерации спорных preview HTML-фрагментов или разметки оставшихся информационных блоков правил.

В global helper найдено обращение к отдельной константе `B2BKING_DIR` для подключения административного класса другого компонента, если эта константа определена. Это указывает на возможность взаимодействия с отдельным основным/сопутствующим плагином, но само по себе не доказывает, что именно он формирует нужную разметку.

### Вывод по границе репозитория

Проверенная точка входа B2BKing Core не подключает локальный PHP-файл, который объявлял бы два HTML-ключа preview. Внутри текущего Core-кода они по-прежнему только читаются в `adminglobal.js`, но не создаются в локализации. Аналогично, admin-селекторы динамических правил не найдены в проверенных PHP-генераторах.

Это делает внешний/сопутствующий компонент или legacy-контракт наиболее вероятным направлением дальнейшей проверки, но не основанием для переименования. Необходимо проверить, как именно загружается основной B2BKing-компонент и есть ли он в составе поставки/сборки этого репозитория. До подтверждения происхождения HTML оставить эти селекторы без изменений.

## 36a. Кнопка уведомления в bootstrap: найден источник и синхронизирован CSS

При проверке точки входа `b2bking.php` найден реальный источник класса, который ранее был ошибочно отнесён к CSS-only:

- PHP-разметка двух кнопок уведомления уже использует `codematrix-b2b-notice-button`;
- inline CSS в том же `b2bking.php` также использует `codematrix-b2b-notice-button`;
- в `admin/assets/css/adminglobal.css` оставались семь вхождений старого имени `b2bking_notice_button`.

Выполнена синхронизация семи CSS-вхождений:
- было: `.b2bking_notice_button`, `button.button-primary.b2bking_notice_button` и связанные состояния;
- стало: `.codematrix-b2b-notice-button`, `button.button-primary.codematrix-b2b-notice-button` и связанные состояния.

Файлы JavaScript не затрагивались: ссылок на этот класс в проверенном `adminglobal.js` нет.

### Проверка после изменения

- `b2bking.php`: старое имя — 0, новое имя — 9;
- `admin/assets/css/adminglobal.css`: старое имя — 0, новое имя — 7;
- `admin/assets/js/adminglobal.js`: старое и новое имя отсутствуют.

Таким образом, CSS-only статус из разделов 32–33 для `b2bking_notice_button` исправлен: его PHP-источник находился в корневом bootstrap-файле, который не попал в прежний ограниченный проход по основным классам.

### Остальные группы

В дополнительно проверенной копии исходного B2BKing (репозиторий `common-repository/b2bking-wholesale-for-woocommerce`) класс `b2bking_notice_button` также присутствует в PHP-разметке bootstrap-файла. Это подтверждает, что данный класс относится к уведомлению, а не к произвольному CSS.

Для `b2bking_conversation_status_resolved` и `b2bking_product_button_wrap` поиск по доступным исходникам пока не выявил PHP-разметку. Preview-контракт и классы динамических правил также не получили подтверждённого локального HTML-источника. Их не переименовывать до обнаружения реального генератора.

## 37a. Повторная сверка разметки динамических правил с legacy-селекторами

Проверен актуальный участок `admin/class-codematrix-b2b-admin.php`, формирующий metabox динамического правила (в районе строк 2170–2325), и соответствующий обработчик `updateDynamicRulesOptionsConditions()` в `admin/assets/js/adminglobal.js`.

В текущей PHP-разметке подтверждены новые классы:
- `codematrix-b2b-rules-discount-checkbox`;
- `codematrix-b2b-rules-discount-info`;
- `codematrix-b2b-rules-conditions-container`;
- `codematrix-b2b-rules-condition` и связанные элементы условий.

Тот же JS уже управляет новыми классами `codematrix-b2b-rules-discount-checkbox` и `codematrix-b2b-rules-discount-info`. Одновременно в обработчике остаются legacy-ссылки на `b2bking_minimum_options_information_box`, `b2bking_rule_conditions_information_box`, `b2bking_dynamic_rule_minimum_all_checkbox_container`, `b2bking_dynamic_rule_quotes_checkbox_container` и `b2bking_quotes_options_information_box`. В проверенной текущей PHP-разметке этих классов нет; их определения/использование остаются в JS/CSS.

Это похоже на остатки прежней разметки после перехода динамического правила на `codematrix-b2b-*`, однако Core взаимодействует с отдельным B2BKing-компонентом через `B2BKING_DIR`. Поэтому удалять legacy-селекторы или переименовывать их только в JS/CSS пока нельзя: сначала требуется подтвердить, что внешний компонент не выводит такую разметку на тех же административных экранах.

Класс `b2bking_rule_conditions_information_box_text` (ID) также оставлен без изменений: он используется JS как текстовый узел, но его источник не найден в локальной PHP-разметке.

### Текущее решение

- Новые PHP/JS-классы `codematrix-b2b-rules-*` не менялись.
- Legacy-селекторы динамических правил не менялись.
- Исправление класса уведомления из раздела 36 сохранено.
- Для следующего прохода приоритет — проверить взаимодействие Core с Pro-компонентом и определить, какие из legacy-селекторов реально присутствуют в итоговом DOM, прежде чем делать пакетное удаление/переименование.

## 38a. Подтверждена внешняя разметка B2BKing Pro: граница переименования

Найден отдельный административный PHP-класс Pro-компонента в публичной копии исходников:
`blueworldgit/jasonwpclone/wp-content/plugins/b2bking/admin/class-b2bking-admin.php`
(проверенный blob SHA: `946215f56c6d34597aa57dc75f7d16d21eba4c5f`). Это внешний репозиторий, не часть CodeMatrix Core; его код не изменялся.

В этом файле подтверждены источники, которые ранее не удавалось найти в текущем Core:

### Регистрационные preview и shortcodes

- В обработчике типа metabox `b2bking_preview` (около строк 2945–3041) формируется HTML с `b2bking_field_preview`, `b2bking_label_text_preview`, `b2bking_switch_label_required`, `b2bking_switch_input_required`, `b2bking_edit_placeholder_input`, `b2bking_edit_label_input` и другими preview-классами.
- В `load_global_admin_resources()` (около строк 16048 и 16074) формируются и записываются в `$translation_array` ключи `registration_form_shortcodes_html` и `bulkorder_form_shortcodes_html`.
- Следовательно, эти HTML-ключи и классы принадлежат контракту Core ↔ Pro. Core JS читает данные и управляет HTML, который выводит отдельный Pro-компонент.

### Другие классы, ранее отмеченные как CSS-only

В том же внешнем PHP-файле найдены:
- `b2bking_minimum_options_information_box` и `b2bking_dynamic_rule_minimum_all_checkbox_container` — живая разметка динамических правил (около строк 5490–5506);
- `b2bking_conversation_status_resolved` — условный класс статуса в таблице обращений (около строк 9384–9394);
- `b2bking_product_button_wrap` — контейнер кнопок/строк в настройках таблицы товара (около строк 12547 и далее).

Это не CSS-only имена: отсутствие источника в Core было следствием проверки только одного из двух компонентов. Эти селекторы нельзя переименовывать в Core отдельно от Pro.

### Оставшиеся неподтверждённые имена

В проверенной копии Pro:
- `b2bking_dynamic_rule_quotes_checkbox_container` встречается только внутри закомментированного PHP-блока;
- `b2bking_rule_conditions_information_box`, `b2bking_quotes_options_information_box` и `b2bking_confirm_icon_hover` в этом PHP-файле не найдены.

Они остаются под наблюдением. Поскольку проверенная копия Pro не гарантирует совпадение с точной версией Pro, установленной у пользователя, даже эти имена пока не удалять и не переименовывать.

### Итоговая граница

Для полного white-label переименования этих Pro-классов потребуется отдельный доступ к исходникам соответствующего Pro-компонента и синхронное изменение обоих плагинов. В рамках текущего репозитория Core:
- подтверждённые внешние классы и HTML-ключи оставить как интеграционный контракт;
- собственные классы Core продолжать переименовывать только при наличии локального источника разметки;
- не редактировать сторонние зеркала/копии исходников Pro.

Этот раздел уточняет и дополняет выводы разделов 32–37: ранее не найденные PHP-источники существуют, но находятся в отдельном Pro-компоненте, а не в текущем Core-репозитории.

## 39a. Контейнер карточек Pro-модулей

В `admin/class-codematrix-b2b-admin.php` найден собственный класс контейнера страницы Pro Features:
- было: `b2bking_pro_plugin_cards`;
- стало: `codematrix-b2b-pro-plugin-cards`.

Источник — разметка `b2bking_profeatures_page_content()` (около строки 5961). Класс встречался в PHP один раз. Сверены основные локальные CSS/JS-файлы админки, включая `adminglobal.css`, `codematrix-b2b-admin.css`, `adminglobal.js`, `common.js`, `codematrix-b2b-admin.js`, `adminnotice.js` и dashboard stylesheet: старых или новых ссылок на этот класс там нет.

Поскольку это собственный дополнительный класс контейнера Core, а не WordPress ID/column key и не внешний Pro-контракт, переименование выполнено только в PHP-разметке. Проверка после изменения: в проверенных файлах старое имя отсутствует; новое присутствует один раз в PHP.


## 40b. Полный проход по PHP-файлам и проверка активного состояния вкладок

Выполнен дополнительный проход по полному списку PHP-файлов текущего дерева `main`, включая `admin/welcome`, `includes/emails`, шаблоны писем и публичные классы.

### Метод активной вкладки

В `admin/class-codematrix-b2b-settings.php` проверен метод `b2bking_isactivetab($tab)`. Он сверяет вкладку с сохранённой настройкой `b2bking_current_tab_setting` и возвращает только строку `active` при совпадении. Метод не формирует DOM-класс с префиксом `b2bking`; его имя — внутренний PHP-метод. Переименование не требуется в рамках аудита DOM/CSS.

### Идентификаторы WooCommerce email

В классах писем обнаружены HTML/PHP ID:
- `b2bking_new_customer_email`;
- `b2bking_new_customer_requires_approval_email`;
- `b2bking_new_message_email`;
- `b2bking_your_account_approved_email`.

Это идентификаторы типов писем WooCommerce, а не CSS-классы. Их нельзя менять как обычные DOM-имена без отдельной проверки регистрации email-классов, настроек WooCommerce и совместимости сохранённых настроек.

### Результат прохода

В проверенных дополнительных PHP-файлах не найдено новых подтверждённых собственных DOM-классов с префиксом `b2bking`, которые можно безопасно переименовать только в текущем файле. Изменения исходного PHP-кода не выполнялись. Идентификаторы email и внутренние PHP-имена оставлены без изменений.


## 41a. Dashboard и frontend CSS: внешние DOM-контракты и идентификаторы

Проверены `admin/assets/dashboard/cssjs/dashboard.js`, `admin/assets/dashboard/cssjs/dashboardstyle.min.css`, `includes/assets/css/style.css`, `includes/class-codematrix-b2b-dashboard-stats.php` и соответствующие участки `public/class-codematrix-b2b-public.php`.

### Dashboard

- `b2bking_dashboard` в `codematrix-b2b-dashboard.js` — локализованный JavaScript-объект с данными графиков, не DOM-класс.
- `.b2bking_page_b2bking_dashboard` и `.b2bking_page_b2bking_reports` — WordPress admin screen classes.
- `#b2bking_dashboard_wrapper` и `#b2bking_admin_header_bar_left` используются стилями dashboard. Они относятся к существующей разметке/контракту административного dashboard и не являются подтверждёнными самостоятельными Core-классами для одностороннего переименования.
- `b2bking_dashboard_stats_v1`, `b2bking_enable_dashboard_data`, `b2bking_dashboard_stats_cache_time` и другие найденные в `class-codematrix-b2b-dashboard-stats.php` имена — option/filter/cache identifiers, не DOM.

### Frontend interface stylesheet

В `includes/assets/css/style.css` обнаружено 153 уникальных селектора с префиксом `b2bking`, охватывающих offers, conversations, bulk order, registration fields, subaccounts и purchase lists. Это стили для сложной frontend-разметки B2BKing; соответствующие интерфейсные компоненты относятся к интеграционному контракту Core/Pro. Одного наличия селектора в CSS недостаточно, чтобы объявить его собственным Core DOM-классом. Не переименовывать CSS в отрыве от генератора разметки и JS внешнего компонента.

### Отдельно: registration dropdown ID

В `public/class-codematrix-b2b-public.php` Core формирует HTML ID `codematrix-b2b-registration-roles-dropdown` в двух формах регистрации. Связанные `label for` и оба CSS-селектора обновлены синхронно. Значение `name="b2bking_registration_roles_dropdown"` намеренно сохранено: PHP использует его при обработке POST и сохранении роли. Это разделение DOM ID и серверного контракта позволяет обновить собственный HTML ID без миграции данных или изменения POST API.

### Итог

Новых безопасных для одностороннего переименования DOM-классов в этом проходе не выявлено. Ничего в коде не менялось; dashboard screen IDs, локализованные JS-данные, frontend Pro-селекторы и регистрационные field IDs сохранены.


## 42. Переименование собственного dashboard wrapper ID

Подтверждено, что `b2bking_dashboard_wrapper` — ID контейнера dashboard, который Core сам выводит в `admin/class-codematrix-b2b-admin.php` (два места). Он используется как корневой селектор темы dashboard и в дополнительном правиле WordPress 7 в `admin/assets/css/adminglobal.css`. Это собственная разметка CodeMatrix Core, не WordPress screen ID и не Pro DOM-контракт.

Выполнено синхронное переименование:

| Было | Стало | Файл | Замен |
|---|---|---|---:|
| `b2bking_dashboard_wrapper` | `codematrix-b2b-dashboard-wrapper` | `admin/class-codematrix-b2b-admin.php` | 2 |
| `b2bking_dashboard_wrapper` | `codematrix-b2b-dashboard-wrapper` | `admin/assets/dashboard/cssjs/dashboardstyle.min.css` | 198 |
| `b2bking_dashboard_wrapper` | `codematrix-b2b-dashboard-wrapper` | `admin/assets/css/adminglobal.css` | 1 |

После записи повторно загружены все три файла и проверены счётчики: старое имя — 0 во всех трёх файлах; новое имя — соответственно 2, 198 и 1. JS dashboard и проверенные основные JS админки не содержали ссылок на этот ID. Браузерная проверка не выполнялась.


## 43. Переименование собственного dashboard header left ID

Проверено, что `b2bking_admin_header_bar_left` — собственный ID левого блока шапки dashboard/reports, который Core выводит в `admin/class-codematrix-b2b-admin.php`. Он используется в CSS для изображения логотипа; ссылок на него в проверенных JS-файлах нет. Соседние `b2bking_admin_header_bar` и `b2bking_admin_header_bar_right` не затрагивались.

Выполнено синхронное переименование:

| Было | Стало | Файл | Замен |
|---|---|---|---:|
| `b2bking_admin_header_bar_left` | `codematrix-b2b-admin-header-bar-left` | `admin/class-codematrix-b2b-admin.php` | 1 |
| `b2bking_admin_header_bar_left` | `codematrix-b2b-admin-header-bar-left` | `admin/assets/dashboard/cssjs/dashboardstyle.min.css` | 2 |

После записи оба файла повторно загружены: старое имя — 0 в обоих файлах; новое имя — 1 и 2 соответственно. В проверенных `codematrix-b2b-dashboard.js`, `adminglobal.js`, `codematrix-b2b-admin.js`, `common.js` и `admin/assets/css/adminglobal.css` ссылок на старый ID не было. Браузерная проверка не выполнялась.


## 44. Переименование собственного admin header right ID

Проверено, что `b2bking_admin_header_bar_right` — ID правого контейнера собственной шапки админки, который Core выводит в `admin/class-codematrix-b2b-admin.php`. Он используется только как CSS-селектор в `admin/assets/css/adminglobal.css`; в проверенных JS-файлах обращений к нему нет.

Выполнено синхронное переименование:

| Было | Стало | Файл | Замен |
|---|---|---|---:|
| `b2bking_admin_header_bar_right` | `codematrix-b2b-admin-header-bar-right` | `admin/class-codematrix-b2b-admin.php` | 1 |
| `b2bking_admin_header_bar_right` | `codematrix-b2b-admin-header-bar-right` | `admin/assets/css/adminglobal.css` | 1 |

После записи оба файла повторно загружены: старое имя — 0; новое имя — по 1 вхождению. Браузерная проверка не выполнялась.


## 43a. Admin header root wrapper ID

The Core-generated admin header root wrapper is owned by `get_header_bar()` and is moved to the top of the admin page by `admin/assets/js/adminglobal.js`. Its ID was renamed in sync across PHP markup, the global admin stylesheet, and the JavaScript selector.

| Before | After | File | Replacements |
|---|---|---|---:|
| `b2bking_admin_header_bar` | `codematrix-b2b-admin-header-bar` | `admin/class-codematrix-b2b-admin.php` | 1 |
| `b2bking_admin_header_bar` | `codematrix-b2b-admin-header-bar` | `admin/assets/css/adminglobal.css` | 2 |
| `b2bking_admin_header_bar` | `codematrix-b2b-admin-header-bar` | `admin/assets/js/adminglobal.js` | 1 |

The old ID was absent from all three updated files after the change. The adjacent left/right header IDs were already migrated in earlier sections and were not modified here.


## 44a. Admin header version badge ID

The version badge inside the Core admin header is generated by `get_header_bar()` and styled by the global admin stylesheet. Its private DOM ID was renamed in sync. No JavaScript references or external integration dependencies were found.

| Before | After | File | Replacements |
|---|---|---|---:|
| `b2bking_admin_header_version2` | `codematrix-b2b-admin-header-version` | `admin/class-codematrix-b2b-admin.php` | 1 |
| `b2bking_admin_header_version2` | `codematrix-b2b-admin-header-version` | `admin/assets/css/adminglobal.css` | 1 |


## 45. Переименование собственных toolbar settings IDs

Два ID интерфейса настроек верхней панели инструментов генерируются Core в `admin/class-codematrix-b2b-admin.php`. Кнопка и выпадающая панель используются совместно CSS и обработчиками кликов/закрытия в `admin/assets/js/adminglobal.js`; это внутренние DOM hooks CodeMatrix, не WordPress screen IDs и не Pro-контракт.

Выполнено синхронное переименование:

| Было | Стало | Файл | Замен |
|---|---|---|---:|
| `b2bking_toolbar_settings` | `codematrix-b2b-toolbar-settings` | `admin/class-codematrix-b2b-admin.php` | 1 |
| `b2bking_toolbar_settings_tab` | `codematrix-b2b-toolbar-settings-tab` | `admin/class-codematrix-b2b-admin.php` | 1 |
| `b2bking_toolbar_settings` | `codematrix-b2b-toolbar-settings` | `admin/assets/css/adminglobal.css` | 2 |
| `b2bking_toolbar_settings_tab` | `codematrix-b2b-toolbar-settings-tab` | `admin/assets/css/adminglobal.css` | 2 |
| `b2bking_toolbar_settings` | `codematrix-b2b-toolbar-settings` | `admin/assets/js/adminglobal.js` | 5 |
| `b2bking_toolbar_settings_tab` | `codematrix-b2b-toolbar-settings-tab` | `admin/assets/js/adminglobal.js` | 5 |

Проверка после записи: старые ID отсутствуют во всех трёх файлах; новые ID присутствуют в разметке, стилях и JS-обработчиках. Браузерная проверка не выполнялась.


## 46. Синхронное переименование внутренних admin DOM IDs: metabox, offer summary и upsell UI

Проверены точные ID-разметки, CSS-селекторы и JavaScript-ссылки. Изменены только внутренние DOM ID, генерируемые Core. Не затрагивались `name` полей, option/meta keys, WordPress screen IDs и внешние Pro-селекторы.

| Было | Стало | Файл | Замен |
|---|---|---|---:|
| `b2bking_metabox_product_categories_wrapper` | `codematrix-b2b-metabox-product-categories-wrapper` | `admin/class-codematrix-b2b-admin.php` | 1 |
| `b2bking_metabox_product_categories_wrapper_content` | `codematrix-b2b-metabox-product-categories-wrapper-content` | `admin/class-codematrix-b2b-admin.php` | 1 |
| `b2bking_metabox_product_categories_wrapper` | `codematrix-b2b-metabox-product-categories-wrapper` | `admin/assets/css/adminglobal.css` | 1 |
| `b2bking_metabox_product_categories_wrapper_content` | `codematrix-b2b-metabox-product-categories-wrapper-content` | `admin/assets/css/adminglobal.css` | 1 |
| `b2bking_metabox_product_categories_wrapper` | `codematrix-b2b-metabox-product-categories-wrapper` | `admin/assets/js/adminglobal.js` | 2 |
| `b2bking_offer_total_text` | `codematrix-b2b-offer-total-text` | `admin/class-codematrix-b2b-admin.php` | 1 |
| `b2bking_offer_total_text_number` | `codematrix-b2b-offer-total-text-number` | `admin/class-codematrix-b2b-admin.php` | 1 |
| `b2bking_offer_total_text` | `codematrix-b2b-offer-total-text` | `admin/assets/css/adminglobal.css` | 1 |
| `b2bking_offer_total_text_number` | `codematrix-b2b-offer-total-text-number` | `admin/assets/css/adminglobal.css` | 1 |
| `b2bking_offer_total_text_number` | `codematrix-b2b-offer-total-text-number` | `admin/assets/js/adminglobal.js` | 2 |
| `b2bking_orderform_container` | `codematrix-b2b-orderform-container` | `admin/class-codematrix-b2b-admin.php` | 3 |
| `b2bking_orderform_container` | `codematrix-b2b-orderform-container` | `admin/assets/css/adminglobal.css` | 1 |
| `b2bking_dismiss_onboarding_link` | `codematrix-b2b-dismiss-onboarding-link` | `admin/class-codematrix-b2b-admin.php` | 1 |
| `b2bkingcore_pro_upgrade_header` | `codematrix-b2b-core-pro-upgrade-header` | `admin/class-codematrix-b2b-admin.php` | 1 |
| `b2bkingcore_pro_upgrade_header` | `codematrix-b2b-core-pro-upgrade-header` | `admin/assets/css/adminglobal.css` | 2 |

Итого: 20 замен в PHP, CSS и JS. Обновлены только точные идентификаторы (границы токенов), поэтому похожие классы и более длинные имена не затрагивались. После записи выполнена повторная загрузка и проверка старых/новых ID. Браузерная проверка не выполнялась.


## 47. Синхронное переименование внутренних admin DOM IDs: селекторы и интерфейс бесед

Проверены PHP-разметка, CSS и JavaScript. В пакет включены только внутренние ID контейнеров/кнопки, у которых нет атрибута `name`; имена полей формы, мета-ключи и внешние интеграционные контракты не менялись.

| Было | Стало | Файл | Замен |
|---|---|---|---:|
| `b2bking_select_multiple_roles_selector` | `codematrix-b2b-select-multiple-roles-selector` | `admin/class-codematrix-b2b-admin.php` | 1 |
| `b2bking_select_multiple_roles_selector` | `codematrix-b2b-select-multiple-roles-selector` | `admin/assets/css/adminglobal.css` | 1 |
| `b2bking_select_multiple_roles_selector` | `codematrix-b2b-select-multiple-roles-selector` | `admin/assets/js/adminglobal.js` | 2 |
| `b2bking_select_multiple_product_categories_selector` | `codematrix-b2b-select-multiple-product-categories-selector` | `admin/class-codematrix-b2b-admin.php` | 1 |
| `b2bking_select_multiple_product_categories_selector` | `codematrix-b2b-select-multiple-product-categories-selector` | `admin/assets/css/adminglobal.css` | 2 |
| `b2bking_select_multiple_product_categories_selector` | `codematrix-b2b-select-multiple-product-categories-selector` | `admin/assets/js/adminglobal.js` | 3 |
| `b2bking_select_multiple_users_selector` | `codematrix-b2b-select-multiple-users-selector` | `admin/class-codematrix-b2b-admin.php` | 1 |
| `b2bking_select_multiple_users_selector` | `codematrix-b2b-select-multiple-users-selector` | `admin/assets/css/adminglobal.css` | 2 |
| `b2bking_select_multiple_users_selector` | `codematrix-b2b-select-multiple-users-selector` | `admin/assets/js/adminglobal.js` | 2 |
| `b2bking_category_add_user` | `codematrix-b2b-category-add-user` | `admin/class-codematrix-b2b-admin.php` | 1 |
| `b2bking_category_add_user` | `codematrix-b2b-category-add-user` | `admin/assets/css/adminglobal.css` | 2 |
| `b2bking_category_add_user` | `codematrix-b2b-category-add-user` | `admin/assets/js/adminglobal.js` | 3 |
| `b2bking_conversation_details_wrapper` | `codematrix-b2b-conversation-details-wrapper` | `admin/class-codematrix-b2b-admin.php` | 2 |
| `b2bking_conversation_details_wrapper` | `codematrix-b2b-conversation-details-wrapper` | `admin/assets/css/adminglobal.css` | 1 |
| `b2bking_conversation_user_container` | `codematrix-b2b-conversation-user-container` | `admin/class-codematrix-b2b-admin.php` | 2 |
| `b2bking_conversation_user_container` | `codematrix-b2b-conversation-user-container` | `admin/assets/css/adminglobal.css` | 1 |
| `b2bking_conversation_user_status_container` | `codematrix-b2b-conversation-user-status-container` | `admin/class-codematrix-b2b-admin.php` | 2 |
| `b2bking_conversation_user_status_container` | `codematrix-b2b-conversation-user-status-container` | `admin/assets/css/adminglobal.css` | 1 |
| `b2bking_conversation_messages_container` | `codematrix-b2b-conversation-messages-container` | `admin/class-codematrix-b2b-admin.php` | 1 |
| `b2bking_conversation_messages_container` | `codematrix-b2b-conversation-messages-container` | `admin/assets/css/adminglobal.css` | 1 |
| `b2bking_conversation_messages_container` | `codematrix-b2b-conversation-messages-container` | `admin/assets/js/adminglobal.js` | 3 |

Итого: 35 точечных замен. После записи выполнена повторная загрузка файлов и проверка отсутствия старых ID и наличия новых. Браузерная проверка не выполнялась.


## 48. Переименование внутренних admin DOM IDs: переключатели и скрытые данные профиля пользователя

Проверены PHP-разметка и обработчики в `admin/assets/js/adminglobal.js`. В пакет вошли только собственные DOM ID: динамический ID переключателя статуса записи и три скрытых элемента с данными текущего пользователя/регистрации. У переключателя синхронно обновляется `for` у label; скрытые ID синхронно обновлены в JS-селекторах. Атрибуты `name`, post meta, AJAX action names, nonce и данные запросов не менялись.

| Было | Стало | Файл | Замен |
|---|---|---|---:|
| `b2bking_switch_field_` | `codematrix-b2b-switch-field_` | `admin/class-codematrix-b2b-admin.php` | 4 |
| `b2bking_admin_user_id` | `codematrix-b2b-admin-user-id` | `admin/class-codematrix-b2b-admin.php` | 1 |
| `b2bking_admin_user_id` | `codematrix-b2b-admin-user-id` | `admin/assets/js/adminglobal.js` | 1 |
| `b2bking_admin_user_fields_string` | `codematrix-b2b-admin-user-fields-string` | `admin/class-codematrix-b2b-admin.php` | 1 |
| `b2bking_admin_user_fields_string` | `codematrix-b2b-admin-user-fields-string` | `admin/assets/js/adminglobal.js` | 1 |
| `b2bking_user_registration_data_id` | `codematrix-b2b-user-registration-data-id` | `admin/class-codematrix-b2b-admin.php` | 1 |
| `b2bking_user_registration_data_id` | `codematrix-b2b-user-registration-data-id` | `admin/assets/js/adminglobal.js` | 3 |

Итого: 12 точечных замен. Не затрагивались ID/имена полей, связанные с сохранением настроек, ссылки-якоря профиля пользователя, WordPress screen IDs и Premium-разметка. Браузерная проверка после коммита ожидает подтверждения.


## 49. Переименование ID строк коммерческого предложения и якоря данных регистрации пользователя

Переименованы только два внутренних DOM ID, связанные с разметкой и собственными обработчиками Core. ID строки товара коммерческого предложения переименован вместе с динамическими jQuery-селекторами клонирования, заполнения и удаления строк. ID контейнера регистрационных данных пользователя синхронно обновлён в PHP-разметке, внутренних ссылках-якорях и JS-функции печати. Значение настройки/перевода `b2bking_offer_number_items` не затрагивалось.

| Было | Стало | Файл | Замен |
|---|---|---|---:|
| `b2bking_offer_number_1` | `codematrix-b2b-offer-number-1` | `admin/class-codematrix-b2b-admin.php` | 1 |
| `#b2bking_offer_number_` | `#codematrix-b2b-offer-number-` | `admin/assets/js/adminglobal.js` | 9 |
| `b2bking_registration_data_container` | `codematrix-b2b-registration-data-container` | `admin/class-codematrix-b2b-admin.php` | 7 |
| `b2bking_registration_data_container` | `codematrix-b2b-registration-data-container` | `admin/assets/js/adminglobal.js` | 1 |

Итого: 18 точечных замен. Ссылки-якоря генерируются самим Core и ведут на обновлённый ID. WooCommerce panel ID `b2bking_product`, Premium-разметка, имена полей и настройки не менялись. После записи требуется проверка добавления/удаления строк коммерческого предложения и перехода к данным пользователя из админки.


## 50. Переименование ID выпадающего списка пользователей и кнопки перехода к Premium

Переименованы два самостоятельных DOM ID административного интерфейса. ID выпадающего списка пользователей передаётся в `wp_dropdown_users()` как HTML ID и используется собственными JS/CSS-селекторами; системное имя поля, формируемое WordPress, не менялось. ID кнопки перехода на страницу тарифов используется только в PHP-разметке и CSS. Ссылка на тарифную страницу, поведение кнопки и Premium-функциональность не менялись.

| Было | Стало | Файл | Замен |
|---|---|---|---:|
| `b2bking_all_users_dropdown` | `codematrix-b2b-all-users-dropdown` | `admin/class-codematrix-b2b-admin.php` | 1 |
| `b2bking_all_users_dropdown` | `codematrix-b2b-all-users-dropdown` | `admin/assets/js/adminglobal.js` | 1 |
| `b2bking_all_users_dropdown` | `codematrix-b2b-all-users-dropdown` | `admin/assets/css/adminglobal.css` | 1 |
| `b2bkingcore_modal_upgrade_now_button` | `codematrix-b2b-core-modal-upgrade-now-button` | `admin/class-codematrix-b2b-admin.php` | 1 |
| `b2bkingcore_modal_upgrade_now_button` | `codematrix-b2b-core-modal-upgrade-now-button` | `admin/assets/css/adminglobal.css` | 2 |

Итого: 6 точечных замен. Не менялись значения `name`, post meta, настройки, AJAX-контракты, URL перехода и Premium-функции. После записи требуется проверить добавление пользователя в поле видимости группы и открытие окна с кнопкой перехода на страницу тарифов.


## 51. Переименование ID модального окна перехода на CodeMatrix B2B Pro

Проверена разметка модального окна предложения перейти на Pro. Три ID принадлежат внутренним контейнерам одного модального окна; они не являются WordPress screen IDs, именами полей, настройками или контрактами Pro. Корневой ID используется в CSS, дочерние ID присутствуют в собственной PHP-разметке. JavaScript-ссылок на эти ID нет.

| Было | Стало | Файл | Замен |
|---|---|---|---:|
| `b2bkingcore_pro_upgrade_modal` | `codematrix-b2b-core-pro-upgrade-modal` | `admin/class-codematrix-b2b-admin.php` | 1 |
| `b2bkingcore_pro_upgrade_modal` | `codematrix-b2b-core-pro-upgrade-modal` | `admin/assets/css/adminglobal.css` | 1 |
| `b2bkingcore_pro_upgrade_modal_container` | `codematrix-b2b-core-pro-upgrade-modal-container` | `admin/class-codematrix-b2b-admin.php` | 1 |
| `b2bkingcore_pro_upgrade_modal_image_container` | `codematrix-b2b-core-pro-upgrade-modal-image-container` | `admin/class-codematrix-b2b-admin.php` | 1 |

Итого: 4 точечные замены. Не менялись URL, обработчики, содержимое предложения, тарифы и Premium-функциональность. После записи проверяется отсутствие старых ID и наличие новых; браузерная проверка ожидает подтверждения.


## 52. Переименование ID поля пользовательского текста предложения

Переименован только DOM ID textarea, используемый в разметке, JavaScript и CSS. Одноимённый ключ post meta намеренно сохранён без изменений: он хранит ранее сохранённый текст и используется при чтении/записи данных.

| Было | Стало | Файл | Замен |
|---|---|---|---:|
| `b2bking_offer_customtext_textarea` | `codematrix-b2b-offer-customtext-textarea` | `admin/class-codematrix-b2b-admin.php` (только атрибут `id`) | 1 |
| `b2bking_offer_customtext_textarea` | `codematrix-b2b-offer-customtext-textarea` | `admin/assets/js/adminglobal.js` | 1 |
| `b2bking_offer_customtext_textarea` | `codematrix-b2b-offer-customtext-textarea` | `admin/assets/css/adminglobal.css` | 1 |

Итого: 3 синхронные замены DOM ID. Атрибут `name="b2bking_offer_customtext"` и post meta `b2bking_offer_customtext_textarea` оставлены без изменений. Браузерная проверка ожидает подтверждения.


## 53. Admin AJAX loading overlay and fallback button IDs

В актуальном JS/CSS оставались старые селекторы overlay, хотя раздел 41 уже фиксировал новое имя. Привёл код к документированному имени и отдельно переименовал ID кнопки аварийного отключения AJAX.

| Было | Стало | JS | CSS |
|---|---|---:|---:|
| `b2bking_admin_overlay` | `codematrix-b2b-admin-overlay` | 5 | 1 |
| `b2bking_disable_ajax_loading` (только DOM ID) | `codematrix-b2b-disable-ajax-loading-button` | 3 | 0 |

AJAX action `b2bking_disable_ajax_loading` намеренно сохранён: заменены только атрибут ID и два JS-селектора кнопки. Локализованный объект переименован позднее в `codematrixB2B`; nonce/security data и серверный action сохранены. Проверка браузером ожидает подтверждения пользователя.


## 54. Полный проход по дереву репозитория: проверка покрытия и оставшихся legacy DOM-селекторов

Выполнен повторный инвентаризационный проход по актуальному дереву `main`, а не только по административному PHP-файлу. В дереве обнаружено 210 файлов. Для задачи DOM naming проверены все принадлежащие проекту PHP-источники (23 файла), собственные JS (5 файлов) и CSS (4 файла), включая публичную часть, экран настроек, welcome screen, dashboard, уведомления, глобальный helper, динамические правила, email-шаблоны и uninstall. Библиотеки в `includes/assets/lib/` и Chartist, локализации DataTables, изображения, шрифты и прочие vendor-файлы не считаются собственными DOM-контрактами CodeMatrix и не переименовываются.

### Результат сверки оставшихся селекторов

- В публичном CSS `includes/assets/css/style.css` найдено 153 уникальных legacy-селектора с префиксом `b2bking`. Подтверждённый собственный Core ID `#b2bking_registration_roles_dropdown` переименован в `#codematrix-b2b-registration-roles-dropdown`; `label for` и два CSS-селектора синхронизированы. HTML `name="b2bking_registration_roles_dropdown"` и обработчик POST сохранены как серверный контракт. Остальные селекторы не имеют подтверждённой разметки в текущих Core-шаблонах; часть относится к Premium/унаследованным интерфейсам. Не переименовывать без соответствующих шаблонов и проверки внешних контрактов.
- В административном CSS `admin/assets/css/adminstyle.css` найдено 33 legacy-селектора. Большинство не имеет соответствующей разметки в собственных PHP/JS-источниках. Четыре селектора имеют JS-обработчики, но их HTML-источник в PHP не обнаружен; это не основание менять их наугад.
- В административной разметке найдено поле `b2bking_dynamic_rule_discount_show_everywhere_checkbox_input`, где `id` совпадает с `name` и именем POST-поля. Это контракт сохранения, а не изолированный DOM ID.
- `b2bking_bulkorder_form_shortcode_button` находится в закомментированном Premium-коде; не включать в Core-пакеты.
- WordPress-generated screen/body classes, CPT slugs, list-table column keys, AJAX actions, локализованные JS-объекты, хуки, настройки, метаполя и интеграционные имена оставлены вне DOM-переименований.

### Решение

На этом полном проходе не найдено нового набора из 15–30 безопасных переименований, подтверждённых одновременно реальной Core-разметкой и всеми зависимыми JS/CSS-селекторами. Поэтому массовая замена не выполнялась: она затронула бы POST-поля, Premium/унаследованные селекторы, WordPress screen classes или стили без подтверждённого HTML-источника. Следующий пакет формировать только после обнаружения нового компонента с собственным источником разметки; число замен не является основанием для изменения контрактов.


## 55. Исправление остаточного ID динамического условия

В полном проходе по `admin/assets/js/adminglobal.js` обнаружена несогласованная генерация ID в `addNewCondition()`: PHP создаёт первый контейнер с префиксом `codematrix-b2b-rules-condition-number-`, а JavaScript для последующих контейнеров всё ещё использовал `b2bking_condition_number_`. Это ломало цепочку селекторов при добавлении следующих условий. Генератор теперь создаёт ID с тем же префиксом, что и PHP-разметка и селектор вставки/удаления.

| Было | Стало |
|---|---|
| `b2bking_condition_number_{n}` | `codematrix-b2b-rules-condition-number-{n}` |

Изменён только динамический DOM ID. Имена полей, значения условий, AJAX actions, option/meta keys и серверная логика сохранения не затронуты. После записи проверено: старый префикс отсутствует в генераторе, новый совпадает с PHP ID и обоими JS-селекторами.


## 56. Восстановление CSS-связей настроек и системных уведомлений

При сверке истории переименований с актуальными исходниками обнаружены 12 оставшихся старых CSS-селекторов в `admin/assets/css/adminglobal.css`. PHP-разметка уже использовала новые имена, поэтому старые правила не применялись к соответствующим элементам. Обновлены только точные DOM class/ID tokens; WordPress page/body classes и системные идентификаторы не затрагивались.

| Было | Стало | Замен |
|---|---|---:|
| `b2bking_tabs_wrapper` | `codematrix-b2b-tabs-wrapper` | 1 |
| `b2bking_main_notice` | `codematrix-b2b-main-notice` | 2 |
| `b2bking_notice_left_screen` | `codematrix-b2b-notice-left-screen` | 1 |
| `b2bking_notice_icon` | `codematrix-b2b-notice-icon` | 4 |
| `b2bking_notice_right_screen` | `codematrix-b2b-notice-right-screen` | 4 |

Итого: 12 CSS-селекторов в одном файле. Проверено повторной загрузкой после коммита: все пять старых токенов отсутствуют в CSS; новые присутствуют в ожидаемых количествах. ID `codematrix-b2b-tabs-wrapper` подтверждён в PHP-разметке настроек, классы уведомлений — в `b2bking.php`. AJAX, option/meta keys, WordPress screen/body classes и тексты не менялись. Браузерная проверка ожидает подтверждения пользователя.


## 57. Обновление внешней ссылки-якоря на данные регистрации пользователя

Историческая сверка пакета 49 выявила единственную ссылку за пределами admin PHP/JS, которая продолжала вести на старый ID контейнера после его переименования.

| Было | Стало | Файл | Замен |
|---|---|---|---:|
| `#b2bking_registration_data_container` | `#codematrix-b2b-registration-data-container` | `includes/class-codematrix-b2b.php` | 1 |

Ссылка находится в статусе подтверждения пользователя и ведёт на блок данных регистрации в профиле пользователя. После коммита файл повторно загружен: старый ID в нём отсутствует, новый якорь присутствует один раз и совпадает с ID PHP-разметки. User meta keys, POST/AJAX contracts и другие ссылки не менялись.


## 58. Исправление динамического ID добавляемой строки коммерческого предложения

Повторная сверка пакета 49 выявила неучтённое присваивание ID при клонировании первой строки offer. Статические селекторы уже использовали новый ID, но атрибут клонируемого элемента продолжал получать старое имя.

| Было | Стало | Файл | Замен |
|---|---|---|---:|
| `attr('id', 'b2bking_offer_number_'+nextItem)` | `attr('id', 'codematrix-b2b-offer-number-'+nextItem)` | `admin/assets/js/adminglobal.js` | 1 |

Теперь ID каждой динамически добавленной строки формируется в том же формате, который используют селекторы очистки полей, расчёта subtotal, заполнения данных и удаления строки. После коммита JS повторно загружен: старый токен `b2bking_offer_number_` отсутствует; новое имя присутствует в селекторах и в динамическом присваивании. Браузерную проверку добавления/удаления строки должен подтвердить пользователь.


## 59. Зафиксированные legacy-селекторы без подтверждённой Core-разметки

При повторной проверке всех исторических имён в собственных PHP/JS/CSS найдены два остаточных семейства, которые не следует механически переименовывать.

1. В `admin/assets/css/adminglobal.css` остаются дочерние селекторы `b2bking_metabox_product_categories_wrapper_top`, `b2bking_metabox_product_categories_wrapper_top_text`, `b2bking_metabox_product_categories_wrapper_top_category`, `b2bking_metabox_product_categories_wrapper_content_headline`, `b2bking_metabox_product_categories_wrapper_content_category` и `b2bking_metabox_product_categories_wrapper_content_line_start`. Корневые ID wrapper/content уже переименованы и совпадают с PHP, но эти дочерние селекторы не имеют подтверждённых источников в текущих Core PHP/JS-файлах. Стили оставлены до выяснения, не являются доказательством активной разметки.
2. В `admin/assets/js/adminglobal.js` остаётся дополнительный Select2-селектор `.b2bking_select_multiple_users_selector_select`. Текущая Core-разметка обоих multiple-select использует общий класс `.codematrix-b2b-select-multiple-product-categories-selector-select`, который уже охватывает оба поля. Старый селектор не имеет соответствующего класса в текущем PHP и не нужен для Core-разметки; он оставлен как возможный legacy/Pro compatibility hook, поскольку его внешний источник не подтверждён.

Эти остатки не менялись: без источника разметки нельзя достоверно определить, являются ли они неиспользуемыми стилями или совместимостью с внешним Pro-кодом. Они отделены от подтверждённых ошибок синхронизации, исправленных в разделах 56–58.


## 60. Историческая сверка metabox, offer, onboarding и пакета 47

Повторно сопоставлены исходные изменения коммитов `26f29a4`, `d44f5f8`, `8591348` и `f161f30` с текущими PHP, CSS и JS на `main`.

### Результат

- ID metabox группы: `codematrix-b2b-metabox-product-categories-wrapper` и `codematrix-b2b-metabox-product-categories-wrapper-content` присутствуют в PHP, CSS и JS; ID дочернего блока `codematrix-b2b-metabox-product-categories-wrapper-content-line` согласован в PHP/CSS.
- Offer total: `codematrix-b2b-offer-total-text` и `codematrix-b2b-offer-total-text-number` совпадают между PHP, CSS и JS. Динамическая генерация ID строк offer дополнительно исправлена в разделе 58.
- Order form: `codematrix-b2b-orderform-container` присутствует в трёх PHP-разметках и соответствующем CSS.
- Onboarding/Pro: `codematrix-b2b-dismiss-onboarding-link` и `codematrix-b2b-core-pro-upgrade-header` присутствуют в PHP; для Pro-заголовка есть CSS. Ключ user meta `b2bking_dismiss_onboarding_notice` оставлен без изменений, поскольку это ключ хранения состояния, а не DOM-идентификатор.
- Пакет 47: новые ID multiple-select, category-add-user и conversation containers подтверждены в PHP и соответствующих CSS/JS-селекторах. Conversation UI относится к Premium/унаследованным возможностям и не требует проверки в текущем бесплатном интерфейсе.
- Классы списка пользователей в Groups editor (`codematrix-b2b-groups-editor-user` и `codematrix-b2b-groups-editor-user-link`) синхронизированы между PHP и CSS.

### Оставленные legacy-имена

В CSS остаются старые дочерние селекторы metabox категорий, для которых текущая Core-разметка не найдена; они не совпадают с новыми классами списка пользователей и уже отдельно описаны в разделе 59. Также не переименовывались старые имена полей `name`/POST и user meta: они являются контрактами сохранения. Никаких дополнительных изменений кода в этой сверке не потребовалось.

Проверка выполнена по повторно загруженным текущим файлам: `admin/class-codematrix-b2b-admin.php`, `admin/assets/css/adminglobal.css`, `admin/assets/js/adminglobal.js`. Это статическая проверка согласованности исходников; браузерную функциональную проверку она не заменяет.


## 61. Синхронизация CSS-иконки вкладки WooCommerce product data

В историческом коммите `62124df` PHP-класс вкладки товара был переименован с `b2bking_tab` на `codematrix-b2b-product-tab`, но в CSS остался старый составной селектор. Из-за этого псевдоэлемент с иконкой не соответствовал классу, который WooCommerce теперь получает из массива вкладки.

| Было | Стало | Файл | Замен |
|---|---|---|---:|
| `.b2bking_options.b2bking_tab a::before` | `.b2bking_options.codematrix-b2b-product-tab a::before` | `admin/assets/css/adminglobal.css` | 1 |

Класс `b2bking_options` сохранён: это часть WooCommerce-generated класса вкладки, образованная из ключа вкладки `b2bking`, а не переименовываемый класс CodeMatrix. После коммита CSS повторно загружен: старый составной селектор — 0, новый — 1; PHP по-прежнему объявляет `codematrix-b2b-product-tab` ровно один раз. Изменение касается только селектора иконки, ключ вкладки, target `b2bking_product` и содержимое панели не затронуты.


## 62. Повторная сверка Dashboard DOM и его зависимых селекторов

Исторические коммиты переименования dashboard wrapper, кнопок периода, счётчиков продаж и блока обновления повторно сопоставлены с текущими PHP/CSS/JS.

| Элемент | Текущее состояние |
|---|---|
| `codematrix-b2b-dashboard-page-wrapper` | PHP, `codematrix-b2b-dashboard.js`, `adminglobal.js` и dashboard CSS |
| `codematrix-b2b-dashboard-days-select` | PHP и оба административных JS |
| `codematrix-b2b-dashboard-period-button` | PHP и оба административных JS |
| `codematrix-b2b-dashboard-total-sales-seven-days` | PHP и оба административных JS |
| `codematrix-b2b-dashboard-refresh-data` / `codematrix-b2b-dashboard-refresh-text` | PHP, dashboard CSS и административный JS |
| `codematrix-b2b-admin-header-bar-left` | PHP-разметка и dashboard CSS |

В CSS остаются селекторы `.b2bking_page_b2bking_dashboard` и `.b2bking_page_b2bking_reports`: это WordPress-generated body classes, они не переименовывались. В проверенных связках dashboard дополнительных несогласованных старых DOM-селекторов не найдено; изменения кода не потребовались.


## 63. JS-only селекторы массового выбора товаров и вариаций

В повторной сверке ранних UI-переименований обнаружены обработчики в `admin/assets/js/adminglobal.js`, для которых источник кнопок/элементов не найден в текущих собственных PHP, JS и CSS-файлах:

- `.b2bking_select_all_products_backend`;
- `.b2bking_select_all_variations_backend`;
- `.b2bking_select_all_categories_backend`;
- `.b2bking_select_all_products_variations_backend`;
- `.b2bking_select_all_variations_variations_backend`;
- `.codematrix-b2b-unselect_all_products_backend`;
- `.codematrix-b2b-unselect_all_products_variations_backend`.

Эти имена присутствуют только в JS-обработчиках; совпадающей разметки и CSS-правил в проверенных файлах нет. Не переименовывать и не удалять без найденного источника разметки: это могут быть legacy/Premium hooks или элементы, создаваемые внешним кодом. Функциональность массового выбора не относится к подтверждённым Core DOM-связкам. Статус зафиксирован для дальнейшей сверки с источником, если он появится.

## 64. Полная инвентаризация текущих DOM-остатков — первый проход

Вместо дальнейшего аудита только по истории коммитов начата инвентаризация текущего дерева `main`.

Объём репозитория по recursive tree:
- 210 файлов всего;
- 52 файла с исходными расширениями PHP/JS/CSS/SCSS/HTML/Twig;
- среди них отдельно исключаются сторонние минифицированные библиотеки из `includes/assets/lib/` и Chartist/DataTables/vendor assets — их код не переименовывается.

Проверены текущие исходники:
- `admin/class-codematrix-b2b-admin.php`;
- `admin/class-codematrix-b2b-settings.php`;
- `public/class-codematrix-b2b-public.php`;
- `admin/assets/js/adminglobal.js`;
- `admin/assets/css/adminglobal.css`;
- `admin/assets/css/adminstyle.css`;
- `includes/assets/css/style.css`;
- связанные admin JS и dashboard assets.

Промежуточные выводы:
1. В статических PHP HTML-атрибутах не обнаружено подтверждённых старых Core CSS-классов вида `class="b2bking..."`. Найденные старые `column-b2bking_*` — классы WordPress list table, автоматически связанные с ключами колонок; их не переименовывать.
2. Большинство старых `id="b2bking..."` одновременно являются `name`, POST/settings/meta/API контрактами. Их нельзя переименовывать как DOM ID без отдельной миграции контракта.
3. В `admin/assets/js/adminglobal.js` обнаружены 88 уникальных старых DOM selector tokens. Значительная часть относится к Premium/legacy UI или к разметке, которой нет в Core PHP. Такие селекторы пока не переименовывать.
4. `b2bking_page_*`, `post-type-b2bking_*`, `toplevel_page_b2bkingcore` и аналогичные селекторы WordPress body/admin classes не считать собственными DOM-классами плагина.
5. Существующие 153 legacy selectors в frontend CSS и около 33 в admin CSS — это инвентарные остатки, а не готовое количество безопасных замен.

Это промежуточный реестр: никаких массовых замен по одному только совпадению строки не выполнять. Следующий этап — точное сопоставление каждого оставшегося Core selector с PHP/JS-разметкой и проверка CSS-покрытия, после чего формировать крупные синхронные пакеты.

## 65. Переименование собственных кнопок навигации и shortcodes — пакет 1

В текущей Core-разметке и JavaScript найдены подтверждённые DOM-имена, которые не являются WordPress/WooCommerce API, POST-полями или ключами хранения.

Переименованы:

| Было | Стало | Где |
|---|---|---|
| `b2bking_go_groups` | `codematrix-b2b-go-groups` | `admin/assets/js/adminglobal.js` |
| `b2bking_go_edit_groups` | `codematrix-b2b-go-edit-groups` | `admin/assets/js/adminglobal.js` |
| `b2bking_registration_form_shortcode_button` | `codematrix-b2b-registration-form-shortcode-button` | `admin/assets/js/adminglobal.js`, `admin/assets/css/adminglobal.css` |

Синхронно обновлены:
- динамически создаваемые ссылки возврата к списку групп;
- делегированные click handlers и удаление старых кнопок;
- динамически создаваемая кнопка списка shortcode регистрации;
- JS click handler этой кнопки;
- все CSS-селекторы оформления кнопки регистрации.

Количество замен:
- 10 в JS для двух классов групп;
- 6 в JS для ID кнопки shortcode;
- 5 в CSS для того же ID;
- всего 21 текстовое вхождение в трёх файлах.

Проверка после коммитов:
- старые `b2bking_go_groups` и `b2bking_go_edit_groups` в JS: 0;
- новые имена: 6 и 4 вхождения соответственно;
- старый `b2bking_registration_form_shortcode_button` в JS и CSS: 0;
- новое имя: 6 в JS и 5 в CSS.

Не менялись:
- `b2bking_bulkorder_form_shortcode_button` — Premium/закомментированный или недоступный Core UI;
- WordPress body classes, CPT slugs, list-table column keys;
- локализованные JS-объекты, AJAX actions, POST-поля, settings и meta keys.

Коммиты:
- `25821d3c6d24a421b534f79d8d8f8295e1d0a57c` — классы навигации групп;
- `d569afac2dd87a7cbc2ad9c57944d797557ec4ec` — JS ID кнопки shortcode;
- `3b3f3af142f657fb5fd00662806cb20a8a0cc06f` — CSS ID кнопки shortcode.

Это первый пакет текущей инвентаризации. Дальнейшие замены выполнять только после подтверждения собственного Core DOM-источника.


## 66. Сквозная сверка собственных исходников и границ переименования

Проведена повторная загрузка и проверка всех 32 собственных исходных файлов PHP/JS/CSS из текущего дерева `main`. Сторонние библиотеки из `includes/assets/lib/`, Chartist и DataTables не включались в переименование. Дополнительно проверены главный файл плагина, оба naming-аудита, README и POT-файл.

### Подтверждённые остатки

| Область | Результат |
|---|---|
| Главный файл | В корне по-прежнему `b2bking.php`; в заголовке остаются Plugin Name `B2BKing Core` и Text Domain `b2bking` |
| Языковой каталог | Файл по-прежнему называется `languages/b2bking.pot`; заголовок POT ссылается на `b2bking.php` |
| PHP-классы | В собственных PHP-файлах остаются legacy-классы `B2bkingcore`, `B2bkingcore_Admin`, `B2bkingcore_Settings`, `B2bkingcore_Public`, `B2bkingcore_Dynamic_Rules`, `B2bkingcore_Activator`, `B2bking_Globalhelpercore` и классы email |
| JavaScript | Сохраняется объект локализации `b2bking` и большое количество старых JS-идентификаторов |
| CSS | В frontend CSS обнаружено 153 уникальных селектора с префиксом `b2bking`; в admin CSS — 33; в adminglobal.css — отдельный большой набор селекторов |
| Установка/удаление | `uninstall.php` удаляет legacy options и meta по шаблону `%b2bking%`; это затрагивает сохранённые данные и не является обычным DOM-переименованием |
| Публичное описание | `readme.txt` содержит исходное описание B2BKing, ссылки, отзывы и маркетинговые формулировки; это отдельная задача по замене содержимого, а не механическая замена идентификаторов |

### Важные границы

1. Наличие строки в CSS не доказывает, что селектор относится к активной Core-разметке. Для frontend CSS из 153 уникальных legacy-селекторов только два точных токена обнаружены в проверенных PHP-строках: `#b2bking_registration_roles_dropdown` и `.b2bking_custom_registration_field`. Остальные требуют проверки динамической генерации, Premium/legacy-разметки и внешних расширений.
2. Для `adminglobal.css` обнаружены 147 уникальных legacy-селекторов; 65 токенов встречаются в PHP, но среди них есть WordPress-generated body classes, CPT/menu slugs и ID, связанные с POST/settings/meta. Само совпадение не разрешает переименование.
3. В `codematrix-b2b-admin.css` обнаружены 33 legacy-селектора, для которых точное совпадение в проверенных PHP-источниках не найдено. До установления источника разметки они остаются в инвентаре.
4. Legacy options, user/post meta, AJAX actions, POST-поля, фильтры, хуки, CPT/menu slugs, WooCommerce tab keys и объект локализации не смешивать с CSS/DOM-классами. Для них нужен отдельный план совместимости и миграции.
5. Главный файл и POT нельзя считать переименованными: фактическое дерево содержит старые пути. Перед изменением главного файла требуется проверить все ссылки на basename, загрузку text domain, activation hook, package ignore-файлы и совместимость с B2BKing Pro.

### Текущий статус

- Сквозная сверка собственных исходных файлов выполнена как инвентаризационный проход.
- Новые массовые замены кода в этом проходе не выполнялись: точные безопасные DOM-связки для следующего пакета ещё не подтверждены.
- Следующий шаг — построчно сопоставить оставшиеся frontend CSS selectors с PHP/JS-генерацией и отдельно разобрать root entrypoint/text domain. Не выполнять глобальную замену `b2bking` по репозиторию.


## 67. Сверка JS selector tokens с PHP-источниками

Повторно сопоставлены 87 уникальных selector tokens с префиксом `b2bking` из `admin/assets/js/adminglobal.js` с текущими PHP-источниками и `admin/assets/css/adminglobal.css`.

- 19 токенов имеют совпадения в PHP.
- Проверенные совпадения относятся к settings/meta/POST-полям, полям форм, WordPress list-table column keys или metabox IDs.
- Примеры контрактных совпадений: `b2bking_category_users_textarea`, `b2bking_product_visibility_override`, `b2bking_rule_select_who`, `b2bking_rule_select_applies`, `b2bking_rule_select_what`, `b2bking_rule_select_conditions`, `b2bking_admin_offer_textarea`, `b2bking_customergroup`, `b2bking_sort`, `b2bking_status`.
- 68 токенов не имеют прямого совпадения в проверенных PHP-источниках. Их нельзя автоматически считать мёртвыми: часть может относиться к Premium/legacy-разметке или динамическим/внешним элементам.

Ни один из 19 совпавших токенов не включён в следующий пакет переименования: совпадения не подтверждают, что это независимые DOM-классы. Переименование любого из них без отдельной миграции может нарушить сохранение настроек, отправку форм, таблицы WordPress или регистрацию metabox.

Вывод: на этом этапе безопаснее не наращивать количество замен искусственно. Следующий пакет формировать только из найденных PHP-разметок, где старый класс/ID отделён от `name`, POST, meta, settings и WordPress-generated контрактов.


## 68. Переименование registration dropdown HTML ID

**Изменение выполнено в `main` двумя последовательными коммитами:**

- `7e4cbdd` — `public/class-codematrix-b2b-public.php`
- `9cff7e0` — `includes/assets/css/style.css`

### Согласованные изменения

| Было | Стало | Количество |
|---|---|---:|
| `id="b2bking_registration_roles_dropdown"` | `id="codematrix-b2b-registration-roles-dropdown"` | 2 |
| `for="b2bking_registration_roles_dropdown"` | `for="codematrix-b2b-registration-roles-dropdown"` | 2 |
| `select#b2bking_registration_roles_dropdown` | `select#codematrix-b2b-registration-roles-dropdown` | 2 |

### Сохранённые контракты

- HTML `name="b2bking_registration_roles_dropdown"` не изменён.
- Все `$_POST['b2bking_registration_roles_dropdown']` и серверная обработка сохранены.
- Option `b2bking_registration_roles_dropdown_setting` не изменён.
- Новые CSS-классы секции `codematrix-b2b-registration-roles-dropdown-section*` не затронуты.

### Проверка

- В актуальном PHP найдены ровно два новых `id` и два соответствующих `label for`.
- В актуальном CSS найдены ровно два новых селектора.
- Старый DOM ID отсутствует в проверенных PHP/CSS-разметке и стилях; старое имя остаётся только в ожидаемых настройках и POST-контракте.
- Полный функциональный тест регистрации и checkout должен быть выполнен в WordPress окружении пользователя.



## 69. Синхронное переименование admin status column key / DOM classes

**Изменение выполнено в `main`:**

- PHP: `admin/class-codematrix-b2b-admin.php` — 7 ключей/веток обработки.
- JS: `admin/assets/js/adminglobal.js` — 3 селектора.
- CSS: `admin/assets/css/adminglobal.css` — все 9 вхождений старого токена в четырёх правилах.

### Таблица

| Было | Стало |
|---|---|
| `b2bking_status` как ключ WordPress list-table column | `codematrix-b2b-status` |
| `.b2bking_status` | `.codematrix-b2b-status` |
| `#b2bking_status` | `#codematrix-b2b-status` |
| `.column-b2bking_status` | `.column-codematrix-b2b-status` |

### Контракты, которые не менялись

- Meta keys `b2bking_custom_role_status` и `b2bking_custom_field_status`.
- Статусы WordPress posts и их значения.
- AJAX action names и POST-поля.
- Классы CPT/body/screen, не относящиеся к list-table column.
- Класс переключателя `codematrix-b2b-switch-input`.

### Проверка связности

- PHP: 7 старых ключей заменены; старый точный ключ в проверенном файле отсутствует.
- JS: на момент первоначальной проверки три селектора были заменены; этот вывод позднее пересмотрен. 3 декабря 2026 года все три legacy-селектора восстановлены рядом с новыми селекторами (см. дополнение «Сохранение legacy JS-селекторов для совместимости» в конце документа). Поэтому отсутствие старых селекторов больше не является текущим состоянием.
- CSS: все 4 правила обновлены; старый токен отсутствует в проверенном CSS. Это не отменяет сохранение legacy-селекторов в JavaScript, описанное в последующем исправлении.
- Дополнительно проверены остальные собственные JS/CSS: `codematrix-b2b-admin.js`, `common.js`, `codematrix-b2b-admin.css`, dashboard JS/CSS и frontend CSS — совпадений старого ключа не найдено. Эта историческая проверка не доказывает отсутствие динамических или внешних потребителей; позднее для трёх других legacy-селекторов именно по этой причине была восстановлена совместимость.

**Риск/ограничение:** ключ WordPress list-table column является UI/API-точкой расширения. Внутренний PHP/JS/CSS контракт проекта синхронизирован, но сторонние расширения, которые напрямую привязывались к старому ключу `b2bking_status`, потребуют адаптации. Данные пользователей и настройки не мигрируются, поскольку их ключи не затронуты.

Функциональная проверка admin list tables и переключателей статуса остаётся обязательной в WordPress окружении.


## 70. Drag-and-drop sort column key for admin tables

Переименован ключ колонки сортировки в таблицах ролей и пользовательских полей. Это связанный компонент WordPress list table: ключ, PHP-обработчик ячейки, CSS-классы/ID колонки и JS drag handle должны совпадать.

| Файл | Было | Стало | Количество |
|---|---|---|---:|
| `admin/class-codematrix-b2b-admin.php` | `b2bking_sort` | `codematrix-b2b-sort` | 2 |
| `admin/assets/js/adminglobal.js` | `.b2bking_sort` | `.codematrix-b2b-sort` | 1 |
| `admin/assets/css/adminglobal.css` | `b2bking_sort` в селекторах колонки/ячейки/drag handle | `codematrix-b2b-sort` | 11 |

Сохранены без изменений AJAX action `b2bking_update_sort_menu_order`, типы записей, обработчик порядка и структура сохранённых данных. Изменено только имя UI-ключа/класса колонки; совместимость внешних расширений, обращавшихся к старому ключу `b2bking_sort`, не гарантируется.

**Проверка:** синхронность PHP/JS/CSS проверена поиском по трём изменённым файлам. Требуется функциональная проверка drag-and-drop порядка в таблицах ролей и пользовательских полей в WordPress.


## 71. Сверка ранее выполненных переименований с согласованным NAMING-STANDARD

Проверены актуальные исходники `main` и записи о последних переименованиях (разделы 68–70).

### Соответствие правилам именования

| Изменение | Результат сверки |
|---|---|
| Registration dropdown DOM ID: `b2bking_registration_roles_dropdown` → `codematrix-b2b-registration-roles-dropdown` | Соответствует правилу DOM ID `codematrix-b2b-`; HTML `name`, POST и option key сохранены |
| Status column CSS/DOM token: `b2bking_status` → `codematrix-b2b-status` | Новый CSS-класс/селектор соответствует префиксу `.codematrix-b2b-`; PHP/JS/CSS согласованы |
| Sort column CSS/DOM token: `b2bking_sort` → `codematrix-b2b-sort` | Новый CSS-класс/селектор соответствует префиксу `.codematrix-b2b-`; PHP/JS/CSS согласованы |

### Повторная проверка актуальных исходников

| Файл | `codematrix-b2b-status` | `codematrix-b2b-sort` |
|---|---:|---:|
| `admin/class-codematrix-b2b-admin.php` | 7 | 2 |
| `admin/assets/js/adminglobal.js` | 3 | 1 |
| `admin/assets/css/adminglobal.css` | 9 | 11 |

Старые точные токены `b2bking_status` и `b2bking_sort` в этих трёх файлах отсутствуют.

Для registration dropdown в PHP остаются старые текстовые вхождения, но это ожидаемые `name`, POST и option/storage contracts; старый DOM ID и CSS selector заменены. В PHP подтверждены 2 новых DOM ID и 2 соответствующих `label for`; в CSS — 3 вхождения нового ID-селектора/связанных правил (в предыдущем разделе 68 зафиксированы 2 точных selector occurrences; повторная сверка учитывает дополнительное упоминание нового имени в stylesheet).

### Обнаруженный пробел совместимости

Ключи колонок WordPress list table — не просто внутренние CSS-классы: они доступны через filters/actions таблиц и могут использоваться сторонними расширениями. При переименовании `b2bking_status` и `b2bking_sort` старые ключи не оставлены в качестве compatibility aliases. В разделах 69–70 риск внешних расширений был отмечен, но миграционный/совместимый слой не реализован.

Это не нарушение самого формата новых имён, но незакрытый вопрос совместимости по разделу 3/8 стандарта. Не добавлять alias вслепую: сначала определить корректный механизм, который не создаст дублирующие колонки и не сломает callback/drag-and-drop. До отдельного решения считать эти два переименования внутренне согласованными, но не гарантировать совместимость сторонних расширений, привязанных к старым ключам.

### Итог

- В проверенных последних трёх группах переименований новые внутренние DOM/CSS имена соответствуют согласованным префиксам.
- Имена хранения и серверные поля registration dropdown сохранены.
- Единственный выявленный конкретный долг по этим изменениям — compatibility strategy для старых list-table column keys `b2bking_status` и `b2bking_sort`.
- Это статическая проверка GitHub-исходников; WordPress runtime-тесты не выполнялись.


## 72. Повторная сверка с согласованным стандартом: CSS tokens, Customers approval badge и остаточные этапы

### Исправления, выполненные в рамках сверки

**1. CSS custom properties Customers CRM**

В собственном файле `admin/assets/css/adminglobal.css` обнаружены 31 объявление и 65 использований внутренних CSS-переменных с коротким префиксом `--bk-`. По согласованному стандарту все CSS custom properties CodeMatrix должны использовать `--codematrix-b2b-`.

| Было | Стало | Количество |
|---|---|---:|
| `--bk-*` — определения переменных | `--codematrix-b2b-*` | 31 |
| `var(--bk-*)` — ссылки на переменные | `var(--codematrix-b2b-*)` | 65 |
| **Всего** | | **96** |

Проверены остальные собственные CSS/JS/PHP из выбранного набора: обращений к `--bk-*` за пределами `adminglobal.css` не обнаружено. После изменения в CSS старый префикс — 0, новых определений — 31, новых ссылок — 65.

**2. Customers CRM — approval badge**

В таблице Customers обнаружен собственный класс без продуктового префикса. Он формировался в PHP, оформлялся в CSS и использовался обработчиком клика в JS. Связка переименована совместно:

| Было | Стало |
|---|---|
| `approval_badge` | `codematrix-b2b-approval-badge` |
| Состояние `active` внутри badge | `codematrix-b2b-approval-badge--active` |
| Состояние `pending` внутри badge | `codematrix-b2b-approval-badge--pending` |
| `pending_icon` | `codematrix-b2b-approval-badge-pending-icon` |

Файлы: `admin/class-codematrix-b2b-admin.php`, `includes/class-codematrix-b2b.php`, `admin/assets/js/adminglobal.js`, `admin/assets/css/adminglobal.css`. При повторной полной сверке обнаружен второй генератор строки Customers CRM в `includes/class-codematrix-b2b.php`; он также обновлён, поскольку оба PHP-источника выводят один и тот же badge-компонент. PHP в обоих местах формирует новые имена состояний, JS ищет новый pending-маркер, CSS оформляет те же новые классы. Старые имена `approval_badge` и `pending_icon` отсутствуют во всех четырёх проверенных файлах.

### Дополнительные замечания по ранее выполненным пакетам

- DOM ID `codematrix-b2b-switch-field_` сохранён в выбранном ранее формате: общий префикс соответствует стандарту, подчёркивание отделяет динамический суффикс ID. Это не основание для обратной замены.
- jQuery event namespaces `codematrix_b2b_crm_*` — внутренние пространства имён событий, а не CSS-классы/DOM ID или глобальные JS-переменные; их не смешивать с правилами CSS и JS-global.
- Классы/селекторы DataTables, WordPress и WooCommerce, а также подтверждённые Core ↔ Pro hooks и legacy-контракты не переименовывались только ради совпадения с новым префиксом.

### Общая совместимость проекта со стандартом: ещё не завершена

Локальные DOM/CSS переименования не означают, что весь плагин уже приведён к стандарту. По актуальным исходникам остаются отдельные системные этапы:

| Область | Текущее состояние | Следующий безопасный шаг |
|---|---|---|
| Bootstrap | Главный файл остаётся `b2bking.php`; заголовок — `B2BKing Core`; Text Domain — `b2bking` | Отдельная миграция entrypoint, заголовка и загрузки переводов |
| Переводы | Каталог/PO-POT ещё используют legacy text domain и имя `b2bking` | Согласованно обновить Text Domain, POT и вызовы переводов |
| PHP-классы | Объявления включают `B2bkingcore_Admin`, `B2bkingcore_Settings`, `B2bkingcore_Public`, `B2bkingcore` и другие legacy-классы | Отдельная таблица соответствий классов, обновление instantiation/require/callbacks; namespace — только отдельным следующим этапом |
| Собственные asset handles | Остались `b2bking_global_admin_style`, `b2bking_global_admin_script`, `b2bking_admin_dashboard`, `b2bking_style`, `b2bking_main_style` | Переименовывать согласованно с enqueue/dependency/localization и проверкой внешних потребителей |
| Собственные asset filenames | Остались `adminglobal.css`, `adminglobal.js`, `codematrix-b2b-dashboard.js`, `codematrix-b2b-dashboard.min.css` | Переименовать файлы вместе со всеми путями подключения; dashboard stylesheet предварительно проверить на смешанные/vendor-слои |
| JS localization/global | Сохраняются объекты `b2bking`, `b2bking_params`, `b2bking_dashboard`, `b2bking_notice` | Вводить `codematrixB2B` с совместимым переходным слоем; не менять потребителей Pro без проверки |
| Data/API contracts | CPT/menu slugs, hooks, AJAX, options, meta, POST и часть внешних имен остаются legacy | Сохранять до отдельного compatibility/migration plan, как требует стандарт |

Это список незавершённого внедрения, а не указание выполнить глобальный поиск/замену. Ни один из перечисленных системных контрактов в рамках текущего исправления не менялся.

### Документация

Повторяющиеся номера исторических записей в этом документе устранены буквенными суффиксами (например, `12a`, `12b`, `40a`, `40b`). Первые записи сохранили прежние номера, чтобы снизить риск нарушения существующих текстовых ссылок. При исправлении проверено 117 ранее существовавших заголовков; после добавления этого раздела в документе 118 заголовков верхнего уровня. Повторяющихся номеров нет.

### Коммиты этого прохода

- `9304d7a` — устранена неоднозначность нумерации исторических записей.
- `5239036` — CSS custom properties Customers переведены на `--codematrix-b2b-`.
- `7880bfc` — PHP: approval badge и состояния.
- `6e33bff` — JS: обработчик pending badge.
- `0015777` — CSS: стили approval badge.
- `d3b743d` — второй PHP-генератор Customers CRM синхронизирован с теми же классами.


## 73. Проверка legacy-селекторов в admin settings и notices

Проверены собственные файлы `admin/assets/js/admin.js`, `admin/assets/js/adminnotice.js`, `admin/assets/css/adminglobal.css`, `admin/class-codematrix-b2b-admin.php` и `includes/class-codematrix-b2b.php`.

### Селекторы, которые пока нельзя переименовать

| Legacy selector | Где используется | Что подтверждено | Решение |
|---|---|---|---|
| `.b2bking_purchase_lists_language_setting` | `admin/assets/js/admin.js` | В PHP локализуется значение из option `b2bking_purchase_lists_language_setting`, но собственный HTML-источник класса в проверенных файлах не найден | Не менять class/selector и option key до нахождения генератора поля |
| `.b2bking_review_notice_button_permanent` | `admin/assets/js/adminnotice.js` | Внутренней PHP-разметки и CSS-правил с таким классом в проверенных Core-файлах нет | Оставить как возможную внешнюю/унаследованную точку уведомления |
| `.b2bking_groupsrules_howto_notice` | `admin/assets/js/adminnotice.js`, `admin/assets/css/adminglobal.css` | В локальном Core есть AJAX callback, который сохраняет user meta `b2bking_dismiss_groupsrules_howto_notice`; источник HTML-класса в проверенной Core-разметке не найден | Сохранить как Core ↔ внешний компонент/legacy notice contract до обнаружения HTML-генератора |

### Количественная статическая проверка

- `b2bking_purchase_lists_language_setting`: 1 вхождение в собственном settings JS; локальный PHP содержит чтение одноимённого option key в localized data.
- `b2bking_review_notice_button_permanent`: 1 обработчик в admin notices JS; локальная PHP-разметка и CSS не найдены.
- `b2bking_groupsrules_howto_notice`: 1 обработчик в admin notices JS, 6 CSS-вхождений и 1 PHP meta-write в callback; локальная HTML-разметка не найдена.

### Решение

В этих трёх случаях отсутствие статического PHP HTML не является достаточным доказательством неиспользуемости: селекторы могут приходить из другого компонента, legacy hook или динамического HTML. Не переименовывать CSS/JS отдельно. При обнаружении источника разметки повторно проследить связку и только затем принять решение о совместимом переименовании.

В рамках этого прохода код не менялся; подтверждённых самостоятельных DOM-источников для безопасной односторонней замены не найдено.


## 74. Повторная сверка legacy selectors в stylesheet административных настроек

В `admin/assets/css/adminstyle.css` повторно извлечены уникальные selector tokens. В файле обнаружено 33 legacy-токена с префиксом `b2bking` и отдельно 1 WordPress-generated selector `.toplevel_page_b2bkingcore`.

### 33 legacy-токена в stylesheet

| Группа | Имена |
|---|---|
| Настройки/описания/вкладки | `b2bking_access_restriction_force_redirect`, `b2bking_access_restriction_label`, `b2bking_block_description`, `b2bking_documentation_link`, `b2bking_languagesettings_tab`, `b2bking_othersettings_margin`, `b2bking_othersettings_tab`, `b2bking_setting_block`, `b2bking_setting_block_noborder`, `b2bking_settings_explained`, `b2bking_settings_segment` |
| Кнопки/инструменты | `b2bking_download_products_button`, `b2bking_set_category_in_bulk`, `b2bking_set_users_in_group`, `b2bking_tools_setcategoryvisibility`, `b2bking_tools_setusergroup` |
| Оформление/иконки | `b2bking_button_color_gold`, `b2bking_button_color_gold_main`, `b2bking_centered_column`, `b2bking_grid_min`, `b2bking_grid_two_columns`, `b2bking_icon_svg_setting`, `b2bking_orange`, `b2bking_setting_cog_visible`, `b2bking_setting_eye_visible`, `b2bking_upgrade_icon`, `b2bking_upgrade_list`, `b2bking_visibility_instructions_message`, `b2bking_visibility_settings` |
| Premium/legacy и условные элементы | `b2bking_bulkorder_form_shortcode_button`, `b2bking_bulkorder_section_settings`, `b2bking_existing_users_apply_warning`, `b2bking_existing_users_apply_warning_row` |

### Проверка потребителей

- В собственных PHP-файлах, проверенных в этом проходе (10 основных bootstrap/admin/settings/public/helper/activator/dashboard-statistics файлов), точных совпадений этих 33 имён не найдено.
- В собственных JS-файлах четыре имени используются как обработчики/селекторы: `b2bking_bulkorder_form_shortcode_button`, `b2bking_download_products_button`, `b2bking_set_category_in_bulk`, `b2bking_set_users_in_group`. Их текущий Core HTML-источник не обнаружен.
- Остальные 29 имён встречаются только в stylesheet среди проверенных собственных исходников.
- В сторонней исторической копии B2BKing встречаются совпадения для ряда этих имён, но это не подтверждает наличие соответствующей разметки в текущей сборке CodeMatrix и не доказывает, что классы принадлежат активному Core UI.
- `.toplevel_page_b2bkingcore` — WordPress-generated body class, образованный из текущего menu slug; это не самостоятельный CSS-класс для одностороннего переименования.

### Решение

Не выполнять замену 33 legacy selectors автоматически и не удалять их только на основании отсутствия текущего локального PHP. Они могут быть остатками прежнего интерфейса, частью динамического/Pro-кода или внешней точкой оформления. До появления подтверждённого генератора HTML оставить как legacy inventory. Отдельное переименование возможно только вместе с источником разметки и проверкой интеграций.

Файл `admin/assets/css/adminstyle.css` уже соответствует правилу имени CSS-файла; его путь и enqueue не менялись. Код в этом проходе не менялся.


## 75. Системное переименование собственных PHP-классов

Внедрено правило раздела 2 согласованного `NAMING-STANDARD.md`: все собственные глобальные PHP-классы Core без namespace должны начинаться с `CodeMatrixB2B_`.

### Таблица соответствий

| Legacy class | Новое имя |
|---|---|
| `B2bkingcore` | `CodeMatrixB2B_Core` |
| `B2bkingcore_Admin` | `CodeMatrixB2B_Admin` |
| `B2bkingcore_Settings` | `CodeMatrixB2B_Settings` |
| `B2bkingcore_Activator` | `CodeMatrixB2B_Activator` |
| `B2bkingcore_Public` | `CodeMatrixB2B_Public` |
| `B2bkingcore_Dynamic_Rules` | `CodeMatrixB2B_Dynamic_Rules` |
| `B2bking_Globalhelpercore` | `CodeMatrixB2B_GlobalHelper` |
| `B2bking_Dashboard_Stats` | `CodeMatrixB2B_Dashboard_Stats` |
| `B2bkingcore_New_Customer_Email` | `CodeMatrixB2B_New_Customer_Email` |
| `B2bkingcore_New_Customer_Requires_Approval_Email` | `CodeMatrixB2B_New_Customer_Requires_Approval_Email` |
| `B2bkingcore_New_Message_Email` | `CodeMatrixB2B_New_Message_Email` |
| `B2bkingcore_Your_Account_Approved_Email` | `CodeMatrixB2B_Your_Account_Approved_Email` |

### Согласованные изменения

- Обновлены объявления всех 12 классов в их существующих PHP-файлах.
- Внутренние `new`, static calls и WooCommerce callback class strings переведены на новые имена.
- В bootstrap обновлены создание Core, вызовы Activator и Global Helper.
- В activation-коде обновлено создание Admin.
- В Core обновлены создание Admin/Public, статические обращения к Admin и callback references Dynamic Rules.
- В административном классе обновлены обращения к Settings и Dashboard Stats.
- В каждом классовом файле добавлен условный `class_alias` со старого имени на новое.

### Что намеренно сохранено

- Ключи массива регистрации WooCommerce email остаются прежними: `B2bkingcore_New_Customer_Email`, `B2bkingcore_New_Customer_Requires_Approval_Email`, `B2bkingcore_New_Message_Email`, `B2bkingcore_Your_Account_Approved_Email`. Это существующие идентификаторы регистрации/совместимости; изменены PHP-классы и возвращаемые объекты, а не ключи регистрации.
- Внешний класс `B2bking`, проверки `class_exists('B2bking')`, константы и пути отдельного B2BKing plugin не переименовывались.
- Namespace `CodeMatrix\\B2B` не вводился: по стандарту это отдельный архитектурный этап.

### Проверки

- Во всех 12 файлах подтверждены новые объявления классов и aliases старых имен.
- Проверены все найденные внутренние ссылки на старые классы. Оставшиеся упоминания старых имён относятся к alias blocks и четырём legacy email array keys.
- Поиск методов старого PHP 4-style constructor `function OldClassName()` ничего не обнаружил.
- Сохранены имена файлов классов `class-codematrix-b2b-<name>.php`, уже соответствующие стандарту.

**Ограничение:** это статическая проверка GitHub-исходников. PHP lint, активация/деактивация плагина, отправка WooCommerce email и работа админских экранов в WordPress runtime в этом проходе не запускались.

### Коммиты внедрения

- `7696d5d` — Admin class.
- `514b592` — Settings class.
- `9595e76` — Activator class.
- `4153033` — Dashboard Stats class.
- `34c445b` — Global Helper class.
- `0d4ace2` — Core class.
- `331475c` — Public class.
- `12d58d7` — Dynamic Rules class.
- `69f051f`, `63cf211`, `bae986a`, `3fcd82a` — четыре WooCommerce email classes.
- `408eba2` — bootstrap references.
- `05a04ea` — Admin references to Settings/Dashboard Stats.
- `6a7eb6d` — Activator reference.
- `f6275bd` — Core references to Admin/Public/Dynamic Rules.
- `c8700ef` — политика совместимых PHP class aliases в NAMING-STANDARD.

## 76. Системное переименование внутренних PHP-констант

Внутренние константы каталога и версии плагина переведены на согласованный префикс `CODEMATRIX_B2B_`.

| Было | Стало | Количество внутренних использований |
|---|---|---:|
| `B2BKINGCORE_DIR` | `CODEMATRIX_B2B_DIR` | 25 |
| `B2BKINGCORE_VERSION` | `CODEMATRIX_B2B_VERSION` | 18 |

### Совместимость

В `b2bking.php` новые константы определяются первыми. Старые имена условно определяются как aliases на новые значения:

- `B2BKINGCORE_DIR` → `CODEMATRIX_B2B_DIR`;
- `B2BKINGCORE_VERSION` → `CODEMATRIX_B2B_VERSION`.

Внутренние PHP-файлы больше не читают legacy-константы. Старые определения сохранены только для внешних интеграций. Основная проверка наличия текущего плагина в bootstrap также переведена на `defined('CODEMATRIX_B2B_DIR')`.

### Не затрагивались

- `B2BKING_DIR`, `B2BKING_VERSION`, `B2BKING_LANG`, `B2BKINGLABEL_DIR` и другие константы отдельного B2BKing plugin/внешних компонентов.
- Пути файлов, plugin slug, Text Domain, настройки, метаполя, AJAX actions и хуки.

### Проверка

- Bootstrap задаёт обе новые константы до загрузки классов.
- Старые имена определяются только при отсутствии уже существующего определения.
- Все найденные внутренние использования заменены: 25 для каталога и 18 для версии.
- В проверенных внутренних PHP-файлах старые константы больше не используются; единственные legacy-упоминания остаются в alias-блоке bootstrap.
- Статическая проверка исходников выполнена; PHP lint, runtime-загрузка и активация плагина не запускались.

### Коммиты

- `b1f7060` — новые constants и legacy aliases в bootstrap.
- `2c6c6ad` — admin constants.
- `61bfdf0` — activator.
- `7faf8b9` — core.
- `3cd01d9`, `4b945c9`, `1515469`, `1f43f69` — четыре email class files.
- `5892053` — public class.
- `fd2fe45` — внутренняя проверка bootstrap переведена на новую константу.
- `d3567f8` — политика совместимых aliases для PHP-констант в NAMING-STANDARD.

## 77. Аудит legacy WordPress asset handles и localized JS objects

Проверены текущие enqueue/localize точки в `admin/class-codematrix-b2b-admin.php`, `public/class-codematrix-b2b-public.php` и динамические stylesheet selectors в `admin/assets/js/adminglobal.js`.

### Собственные handles, которые остаются legacy

| Handle | Где регистрируется | Связанные ресурсы/потребители | Статус |
|---|---|---|---|
| `b2bking_global_admin_style` | `admin/class-codematrix-b2b-admin.php` | `admin/assets/css/adminglobal.css` | Потенциальная общая Core/Pro точка подключения |
| `b2bking_global_admin_script` | `admin/class-codematrix-b2b-admin.php` | `admin/assets/js/adminglobal.js`; на нём локализуются `b2bking`, `b2bking_params`, `b2bking_dashboard` | Критичный JS integration handle; требуется bridge для всех localized objects |
| `b2bking_admin_dashboard` | `admin/class-codematrix-b2b-admin.php` | `codematrix-b2b-dashboard.min.css` и `codematrix-b2b-dashboard.js` (отдельные style/script registries) | Селектор `#b2bking_admin_dashboard-css` динамически используется в `adminglobal.js` |
| `b2bking_style` | `admin/class-codematrix-b2b-admin.php` | Публичный interface stylesheet в admin-контексте | Селектор `#b2bking_style-css` используется в `adminglobal.js` |
| `b2bking_main_style` | `public/class-codematrix-b2b-public.php` | Публичный interface stylesheet WooCommerce | Публичный enqueue handle; внешние темы/расширения могут зависеть от него |
| `b2bking_global_admin_notice_script` | В исторической реализации/внешнем компоненте; в текущем Core уже используется `codematrix-b2b-admin-notices` | Admin notice JS и localized object `b2bking_notice` | Совместимость старого handle с внешним компонентом не подтверждена |

### Связанные JS localization contracts

- `b2bking` — большой объект переводов, nonce, URL и серверных данных; на него ссылается собственный `adminglobal.js` и `codematrix-b2b-admin.js`.
- `b2bking_params` — параметры интерфейса/таблиц.
- `b2bking_dashboard` — данные Dashboard и графиков; локализуется на глобальный admin script.
- `b2bking_notice` — nonce для уведомлений; локализуется на notices script.

### Дополнительная внешняя проверка

В доступной исторической копии B2BKing (репозиторий `blueworldgit/jasonwpclone`, commit `9fd88ef1956256e9ba4fe93ed1deabb653637871`, файл `wp-content/plugins/b2bking/admin/class-b2bking-admin.php`) найдены совпадающие handles `b2bking_global_admin_style`, `b2bking_global_admin_script`, `b2bking_admin_dashboard`, `b2bking_admin_style`, `b2bking_admin_script`, `b2bking_style` и соответствующие вызовы `wp_localize_script`. Это подтверждает историческую роль этих строк как WordPress integration handles, но не гарантирует совпадение с версией B2BKing Pro, которую может использовать сайт.

### Решение

В текущем проходе handles не менялись. Простая замена строки нарушит зависимости внешнего кода, а aliases должны учитывать:

1. старые и новые script/style handles и правильный порядок dependencies;
2. все `wp_localize_script` calls и время вывода inline data;
3. динамические CSS DOM IDs в `adminglobal.js` (`#b2bking_admin_dashboard-css`, `#b2bking_style-css`, `#b2bking_admin_style-css`);
4. случай, когда одновременно подключаются CodeMatrix Core и внешний Pro-компонент, который регистрирует тот же legacy handle;
5. возможную двойную загрузку одного JS-файла.

Следующий технический шаг для этого слоя — отдельный compatibility design и проверка на реальном Core + Pro комплекте. Пока сохраняются текущие handles и localization object names; их не следует считать приведёнными к стандарту.

Функциональные/браузерные тесты здесь не выполнялись. Изменений кода в этом разделе нет.
## 78. Переименование внутреннего PHP accessor `b2bking()`

По согласованному стандарту основной глобальный helper CodeMatrix должен иметь префикс `codematrix_b2b_`. Ранее собственный код использовал глобальную функцию `b2bking()` для получения singleton Global Helper.

### Новая схема

- Основной внутренний accessor: `codematrix_b2b_get_instance()`.
- Legacy public accessor: `b2bking()` остаётся условной wrapper-функцией и возвращает результат `codematrix_b2b_get_instance()`.
- Если внешний компонент уже объявил `b2bking()`, CodeMatrix не переопределяет его: wrapper регистрируется только при отсутствии существующей функции.

### Обновлённые вызовы

| Файл | Было | Стало |
|---|---:|---:|
| `admin/class-codematrix-b2b-admin.php` | `b2bking()` × 3 | `codematrix_b2b_get_instance()` × 3 |
| `includes/class-codematrix-b2b-activator.php` | × 5 | × 5 |
| `includes/class-codematrix-b2b-global-helper.php` | × 95 | × 95 |
| `includes/class-codematrix-b2b.php` | × 8 | × 8 |
| `public/class-codematrix-b2b-dynamic-rules.php` | × 1 | × 1 |
| `public/class-codematrix-b2b-public.php` | × 1 | × 1 |
| **Всего внутренних вызовов** | **113** | **113** |

### Проверка

- Во всех внутренних PHP-файлах старые вызовы `b2bking()` отсутствуют.
- В `b2bking.php` остались только объявление legacy wrapper и её вызов нового accessor.
- Новая функция объявляется с guard `function_exists('codematrix_b2b_get_instance')`.
- Legacy `b2bking()` объявляется с guard `function_exists('b2bking')`, поэтому существующая внешняя функция не переопределяется.
- Сохранены методы Global Helper, hooks, meta/options, POST/AJAX parameters и данные.
- Это статическая сверка исходников; PHP lint и runtime проверки не запускались.

### Коммиты

- `205a3b3` — добавлен новый accessor и legacy wrapper в bootstrap.
- `538e50d` — admin accessor calls.
- `94970ce` — activator calls.
- `fc704c2` — Global Helper internal calls.
- `e64a730` — Core internal calls.
- `a3994d2` — Dynamic Rules calls.
- `c6b6ba9` — Public calls.
- `9a8a8b6` — политика совместимых PHP wrapper functions в NAMING-STANDARD.

## 79. Миграция Text Domain на `codematrix-b2b`

В собственном PHP-коде и метаданных плагина выполнен переход с Text Domain `b2bking` на согласованный `codematrix-b2b`.

### Изменения bootstrap и заголовка плагина

- Plugin Name в `b2bking.php`: `B2BKing Core` → `CodeMatrix B2B for WooCommerce`.
- Text Domain в заголовке: `b2bking` → `codematrix-b2b`.
- Добавлена константа `CODEMATRIX_B2B_LANG` для каталога переводов.
- `codematrix_b2b_load_language()` загружает новый домен и продолжает загружать старый `b2bking` для совместимости с внешними Pro/legacy-строками.
- Добавлен `load_textdomain_mofile` fallback: если новый файл `codematrix-b2b-<locale>.mo` отсутствует, WordPress получает соответствующий старый `b2bking-<locale>.mo`, если он есть.

### Переводимые вызовы PHP

Последний аргумент gettext-функций изменён адресно — только там, где он являлся Text Domain. Не использовалась замена всех строк `b2bking` в файлах.

| PHP-файл/группа | Переведено вызовов |
|---|---:|
| `b2bking.php` | 6 |
| `admin/class-codematrix-b2b-admin.php` | 859 |
| `admin/class-codematrix-b2b-settings.php` | 108 |
| `admin/welcome/welcome-page.php` | 37 |
| `includes/class-codematrix-b2b-activator.php` | 5 |
| `includes/class-codematrix-b2b-global-helper.php` | 5 |
| `includes/class-codematrix-b2b.php` | 9 |
| четыре WooCommerce email-класса | 48 |
| девять email-шаблонов | 24 |
| `public/class-codematrix-b2b-dynamic-rules.php` | 11 |
| `public/class-codematrix-b2b-public.php` | 7 |
| **Итого** | **1 116** |

В контрольном проходе по 23 PHP-файлам остаточных gettext-вызовов с доменом `b2bking` не найдено; найдено 1 116 вызовов с новым доменом `codematrix-b2b`.

### Что сохранено

- Старый домен `b2bking` продолжает загружаться для кода отдельного Pro/legacy-компонента; locale switching для email также переключает оба домена.
- При смене locale сначала загружается новый `codematrix-b2b` catalog; при отсутствии нового `.mo` допускается fallback на старый `b2bking-<locale>.mo`.
- WordPress Settings API page/group slugs `b2bking`, `b2bking_registration_settings_section` и `b2bking_registration_settings_section_advanced` не переименовывались.
- Options, meta keys, POST names, CPT/menu slugs, AJAX actions, hooks, WooCommerce email registration keys и внешние URL не менялись.
- `B2BKING_LANG` не подменялся новой константой для внешнего домена; для нового собственного каталога используется `CODEMATRIX_B2B_LANG`.

### POT-файл

- `languages/b2bking.pot` заменён на `languages/codematrix-b2b.pot`.
- В заголовке POT обновлён `Project-Id-Version` на `CodeMatrix B2B for WooCommerce` и добавлен `X-Domain: codematrix-b2b`.
- В POT обновлены 1 074 ссылки на PHP-файлы, которые ранее ссылались на старые имена файлов.
- `X-Poedit-WPHeader` пока ссылается на `b2bking.php`, потому что переименование главного entrypoint ещё не выполнено.
- В репозитории не обнаружены `.po`/`.mo` каталоги; POT был скорректирован на базе существующего файла, но не пересоздавался утилитой извлечения переводов. Дата генерации в POT поэтому не выдаётся за фактическую дату новой генерации.

### Коммиты

- `a4755d4` — bootstrap: новый Text Domain, имя продукта и legacy catalog fallback.
- `343861a` — переключение locale для писем с поддержкой нового и legacy доменов.
- `b419214`, `97b50a2`, `260ca1b`, `6f2a71f`, `ae28697`, `b038a9d`, `50f8f7f` — первые пакеты gettext-вызовов.
- `e94d18e`, `a4573de`, `ee973c1`, `ab3dc5c`, `37dbddd`, `2b49706`, `348678c`, `a74e1c1`, `fc70248`, `dae0e40`, `dfe79b6`, `27679e4`, `bc6bd7c`, `081105e` — email-классы, шаблоны и public-код.
- `b96e2b3`, `2ab74a8`, `a961449` — дополнительные 53 gettext-вызова в смешанной PHP/HTML-разметке.
- `dc0c495` — создание `languages/codematrix-b2b.pot`; `828f11a` — удаление старого POT.
- `c6512a1` — правило Text Domain migration compatibility в `NAMING-STANDARD.md`.

### Ограничения проверки

Проверены статические исходники и количество gettext-аргументов. PHP lint, runtime-загрузка переводов, смена пользовательской locale и отправка WooCommerce email в WordPress окружении не запускались. Поскольку в репозитории нет `.mo`/`.po`, fallback на реальный legacy catalog также требует теста на сайте, где такой каталог установлен.

## 80. Аудит оставшихся идентификаторов административных таблиц

**Статус:** проверка PHP-генерации и callbacks завершена для текущих административных таблиц; код не менялся, поскольку оставшиеся совпадения относятся к WordPress List Table keys либо к неактивным в текущем Core методам.

### 1. Таблица Registration Roles

В `admin/class-codematrix-b2b-admin.php` ключи формируются в `b2bking_add_columns_custom_role_menu()`, а содержимое обрабатывается в `b2bking_columns_custom_role_data()`.

| Ключ | Назначение | Решение |
|---|---|---|
| `b2bking_approval` | User Approval | Сохранить: ключ передаётся в callback WordPress List Table |
| `b2bking_automatic_approval_group` | Automatic Approval Group | Сохранить как существующий ключ таблицы |
| `codematrix-b2b-sort` | Sort Order | Уже переведён на согласованный префикс |
| `codematrix-b2b-status` | Enabled | Уже переведён на согласованный префикс |

Регистрация таблицы использует `manage_b2bking_custom_role_posts_columns` и `manage_b2bking_custom_role_posts_custom_column`. Поэтому `b2bking_approval` и `b2bking_automatic_approval_group` нельзя считать простыми CSS-классами: это значения, которые проходят через WordPress column filters/actions и могут быть точкой расширения.

### 2. Таблица Users

Класс добавляет ключи `b2bking_customergroup` и `b2bking_approval` через `manage_users_columns`; callback `manage_users_custom_column` обрабатывает те же значения.

Оба ключа оставлены без изменений. В частности, `b2bking_approval` используется в двух разных таблицах (Registration Roles и Users), но с разными callback-контекстами. Переименование без compatibility-слоя может затронуть сторонние расширения.

### 3. Таблица Custom Registration Fields

В том же PHP-классе найдены методы `b2bking_add_columns_custom_field_menu()` и `b2bking_columns_custom_field_data()`, где используются:

- `b2bking_registration_role`;
- `b2bking_field_label`;
- `b2bking_field_type`;
- `b2bking_required`.

Однако в проверенном текущем Core-коде не найдена регистрация этих callbacks через `manage_*_posts_columns` / `manage_*_posts_custom_column`; также эти методы не вызываются из проверенных Core-классов. Следовательно, нельзя утверждать, что эти четыре ключа сейчас участвуют в активной таблице. Они зафиксированы как legacy/orphan code и не переименовываются до выяснения причины отсутствующей регистрации.

Важно: `b2bking_field_label` и `b2bking_field_type` — именно ключи массива колонок и ветки `switch`, а не CSS/DOM selectors. Одноимённые значения метаданных `b2bking_custom_field_field_label` и `b2bking_custom_field_field_type` — отдельные storage contracts, которые нельзя менять в рамках UI-аудита.

### 4. Сверка связанных файлов

Проверены:

- `admin/class-codematrix-b2b-admin.php` — генераторы колонок, callbacks и регистрации WordPress hooks;
- `admin/assets/js/adminglobal.js` и `admin/assets/css/adminglobal.css` — старые/новые sort и status selectors;
- `admin/assets/js/admin.js` и `admin/assets/css/adminstyle.css`;
- `includes/class-codematrix-b2b.php`, `includes/class-codematrix-b2b-global-helper.php`, `admin/class-codematrix-b2b-settings.php`;
- `public/class-codematrix-b2b-public.php`, `public/class-codematrix-b2b-dynamic-rules.php`, activator, dashboard stats, welcome page и uninstall.

В проверенных JS/CSS-файлах точных селекторов `b2bking_approval`, `b2bking_field_label` и `b2bking_field_type` не обнаружено. В публичном PHP `b2bking_approval_required_all_users_setting` и связанные option/meta names относятся к настройкам и хранению данных, а не к колонкам.

### Решение по пакету

Новых безопасных DOM/CSS переименований из этих четырёх column identifiers не выявлено. `b2bking_sort` уже заменён на `codematrix-b2b-sort`; `b2bking_approval` и прочие активные column keys сохраняются как WordPress integration points; четыре ключа Custom Registration Fields остаются неактивными/неподтверждёнными до отдельной проверки регистрации CPT и callbacks.

**Runtime-проверки:** не выполнялись. Изменений PHP/JS/CSS в этом разделе нет.

## 81. Переименование DOM ID поля стран в редакторе Rules

**Изменение выполнено в одном атомарном коммите:** `786afe4`.

| Файл | Было | Стало |
|---|---|---|
| `admin/class-codematrix-b2b-admin.php` | `id="b2bking_rule_select_countries"` | `id="codematrix-b2b-rule-select-countries"` |
| `admin/assets/css/adminglobal.css` | `select#b2bking_rule_select_countries` | `select#codematrix-b2b-rule-select-countries` |

### Почему это безопасное DOM-переименование

- В текущем Core найден один HTML ID и один соответствующий CSS selector.
- В `admin/assets/js/adminglobal.js` ссылок на старый ID не найдено.
- Атрибут `name="b2bking_rule_select_countries[]"` сохранён.
- Обработка `$_POST['b2bking_rule_select_countries']` и сохранение выбранных стран не менялись.
- Изменён только DOM ID и его CSS selector; settings, meta, POST, AJAX и другие серверные контракты не затронуты.

### Статическая проверка после коммита

| Проверка | Результат |
|---|---:|
| Новый HTML ID в PHP | 1 |
| Старый HTML ID в PHP | 0 |
| Новый CSS selector | 1 |
| Старый CSS selector | 0 |
| Старый ID в admin JS | 0 |
| Исходный HTML name | 1 |
| Обращения к исходному POST key | 2 |

### Отдельно сохранены

`b2bking_what`, `b2bking_howmuch`, `b2bking_conditions` и `b2bking_applies` — не обычные поля DOM: в проверенных местах это заголовки и ключи WordPress list table, включая соответствующие `column-*` классы. Они остаются без изменений как таблица/интеграционные контракты.

**Ограничение:** статическая синхронизация подтверждена по текущим PHP/CSS/JS. Функциональную проверку выбора нескольких стран в редакторе Rules необходимо выполнить на WordPress стенде.

## 82. Повторная классификация оставшихся admin/frontend CSS selectors

Выполнена дополнительная сверка текущих PHP-атрибутов `id`/`class` и legacy CSS/JS tokens по собственным исходникам. Для этого прохода повторно проверены все 22 PHP-файла плагина, а также административные JS/CSS и frontend stylesheet.

### Admin stylesheet `admin/assets/css/adminglobal.css`

Оставшиеся CSS-токены с `b2bking` относятся к следующим категориям:

- WordPress-generated body/screen classes: `toplevel_page_b2bkingcore`, `b2bking_page_b2bking_*`, `admin_page_b2bking_*`;
- WordPress-generated post type classes: `post-type-b2bking_*`, `type-b2bking_*`;
- WordPress-generated list-table column classes: `column-b2bking_*`;
- классы, производные от WooCommerce/WordPress tab и CPT identifiers.

Это не независимые собственные CSS-классы. Их происхождение связано с menu/page slugs, post type или column keys. Переименование потребовало бы изменения WordPress registration/API identifiers и не входит в безопасный DOM-пакет. Все эти селекторы оставлены без изменений.

### Frontend stylesheet `includes/assets/css/style.css`

Остались два CSS-класса без подтверждённого собственного HTML-источника в текущих 22 PHP-файлах:

**Уточнение по результатам повторного полного поиска:** первоначальная классификация frontend stylesheet в этом разделе была неполной. Её superseding-проверка приведена в разделе 95; прежний вывод о двух CSS-only selectors не использовать как полный перечень.

- `.b2bking_custom_registration_field`;
- `.b2bking_custom_registration_field_textarea`.

В публичном PHP присутствуют callbacks регистрации и сохранения, но проверенная Core-разметка не выводит эти CSS-классы. Поэтому нельзя считать их активными Core DOM-классами или безопасно переименовывать в одностороннем порядке. Они остаются legacy/возможными Pro selectors до обнаружения фактического HTML-генератора.

### Результат

- Подтверждённый DOM ID поля стран Rules переименован в разделе 81.
- Остальные найденные старые ID в административной разметке классифицированы как list-table column IDs, WordPress/WooCommerce integration identifiers или связанные с полями формы/POST.
- Старые admin CSS tokens не дают нового набора независимых Core DOM-классов.
- CSS-only frontend selectors без PHP-источника сохранены.

**Изменений кода в этом разделе нет.** Следующий безопасный пакет нельзя формировать из оставшихся совпадений по одному лишь префиксу: для него нужен новый подтверждённый Core HTML-источник и полный набор связанных потребителей.

## 83. Переименование DOM ID полей редактора Rules

**Дата:** 3 декабря 2026 года.  
**Статус:** внедрено в исходниках; проверка функциональности на стенде остаётся за пользователем.

В административной разметке переименованы 15 DOM ID полей редактора динамических правил. Все найденные jQuery/CSS-селекторы в связанных административных ресурсах синхронизированы.

| Было (`id`) | Стало (`id`) |
|---|---|
| `b2bking_rule_currency` | `codematrix-b2b-rule-currency` |
| `b2bking_rule_paymentmethod` | `codematrix-b2b-rule-paymentmethod` |
| `b2bking_rule_select_what` | `codematrix-b2b-rule-select-what` |
| `b2bking_rule_select_applies` | `codematrix-b2b-rule-select-applies` |
| `b2bking_rule_select_who` | `codematrix-b2b-rule-select-who` |
| `b2bking_rule_select_requires` | `codematrix-b2b-rule-select-requires` |
| `b2bking_rule_select_showtax` | `codematrix-b2b-rule-select-showtax` |
| `b2bking_rule_select_quantity_value` | `codematrix-b2b-rule-select-quantity-value` |
| `b2bking_rule_select_howmuch` | `codematrix-b2b-rule-select-howmuch` |
| `b2bking_rule_select_discountname` | `codematrix-b2b-rule-select-discountname` |
| `b2bking_rule_select_taxname` | `codematrix-b2b-rule-select-taxname` |
| `b2bking_rule_select_tax_shipping` | `codematrix-b2b-rule-select-tax-shipping` |
| `b2bking_rule_select_applies_replaced` | `codematrix-b2b-rule-select-applies-replaced` |
| `b2bking_rule_select_conditions` | `codematrix-b2b-rule-select-conditions` |
| `b2bking_rule_select_tags` | `codematrix-b2b-rule-select-tags` |

Изменялись только HTML-атрибуты `id` и селекторы `#...`. Значения `name`, обработка `$_POST`, ключи `post_meta`/`update_post_meta`, а также WordPress CPT/page slugs и body classes оставлены без изменений. Это сохраняет серверный контракт формы и не затрагивает внешние интеграционные идентификаторы.

Смежный JS-селектор `#b2bking_rule_select_who_replaced_container` намеренно оставлен без изменений: соответствующий HTML `id` не обнаружен в текущем `admin/class-codematrix-b2b-admin.php`. Это отдельный legacy/возможный Pro selector, а не поле `b2bking_rule_select_who`; к переименованию возвращаться только после обнаружения источника разметки и связанных потребителей.

**Файлы:** `admin/class-codematrix-b2b-admin.php`, `admin/assets/js/adminglobal.js`, `admin/assets/css/adminglobal.css`. Этот раздел фиксирует только данный пакет; он не является утверждением о завершении полного переименования legacy-идентификаторов репозитория.

## 84. Исправление добавления, удаления и сериализации Conditions

**Дата:** 3 декабря 2026 года.  
**Причина:** при проверке после пакета 83 выявлена несогласованность в legacy JS-логике Conditions. Числовой суффикс класса `codematrix-b2b-condition-identifier_1` извлекался через `itemArray[3]`, хотя после разделения по подчёркиванию такого индекса нет. В результате номер строки становился `NaN`, и кнопка Add Condition не могла создать следующую строку. Кроме того, динамически создаваемые строки использовали отдельные классы `codematrix-b2b-dynamic-rule-condition-*`, тогда как обработчики, фильтрация доступных типов, сериализация и CSS ожидали `codematrix-b2b-rules-condition-*`.

### Исправлено

- Добавлен единый разбор номера строки через точный класс `codematrix-b2b-condition-identifier_<number>` и регулярное выражение.
- Обработчик Add Condition берёт номер именно у нажатой кнопки, предотвращает стандартное действие кнопки и добавляет следующую строку.
- Динамически создаваемые строки теперь используют тот же wrapper и те же классы полей/кнопки, что и начальная строка; обработчики добавления, фильтрации и сериализации находят все строки.
- Удаление строки использует тот же разбор номера; hidden field пересобирается после удаления.
- Программное восстановление уже сохранённых условий продолжает использовать тот же механизм добавления строк.

### Не менялось

Формат сохранённого значения `condition;operator;number|...`, поле `name="b2bking_rule_select_conditions"`, post meta `b2bking_rule_conditions`, перечень допустимых типов и operators не менялись.

**Файл кода:** `admin/assets/js/adminglobal.js`. После обновления на стенде пользователь подтвердил, что добавление, удаление и редактирование условий работают. Блок Conditions принят как проверенный на пользовательской установке.

## 85. Полная повторная классификация оставшихся legacy DOM IDs

**Дата:** 3 декабря 2026 года.  
**Scope:** все 22 PHP-файла репозитория, собственные admin JS/CSS, dashboard JS/CSS и frontend stylesheet; отдельно повторно сверены PHP id/class attributes с реальными потребителями.

### Результат поиска по PHP-разметке

Оставшиеся HTML IDs с префиксом `b2bking_` сгруппированы не по текстовому префиксу, а по фактическому назначению:

1. **Form field IDs, совпадающие с `name` и серверным контрактом.** Сюда относятся идентификаторы настроек групп, пользователей и гостей для способов доставки/оплаты, чекбоксы групп, поля сообщений и статуса беседы, выбора группы, текста оффера, textarea пользователей категорий и другие поля, считываемые через `$_POST`/filter_input. ID не меняются отдельно от `name`; при необходимости их миграции потребуется отдельная проверка JS, формы, сохранения и совместимости.
2. **WordPress list-table columns.** `b2bking_what`, `b2bking_howmuch`, `b2bking_conditions`, `b2bking_applies` и `b2bking_who` используются как column identifiers/DOM IDs вместе с `column-b2bking_*` classes. Это ключи таблицы и интеграционный контракт; не переименовывать простым DOM-пакетом.
3. **WooCommerce product-data tab.** `b2bking_product` одновременно используется как `target` в фильтре `woocommerce_product_data_tabs`, как ID panel в `woocommerce_product_data_panels` и в CSS/JS. Ключ вкладки `$tabs['b2bking']` и target оставлены для совместимости с расширениями, которые могут добавлять содержимое/стили в ту же вкладку, включая legacy/Pro.

Оставшиеся legacy CSS selectors также сверены с исходниками. В admin они преимущественно связаны с WordPress-generated screen/CPT/list-table classes, WooCommerce product tab и метабоксами с legacy ID. Во frontend stylesheet два selector `.b2bking_custom_registration_field` и `.b2bking_custom_registration_field_textarea` по-прежнему не имеют подтверждённого Core HTML source; нельзя безопасно решить, что они не используются внешним/Pro-кодом.

**Уточнение по результатам повторного полного поиска:** первоначальная классификация frontend stylesheet в этом разделе была неполной. Её superseding-проверка приведена в разделе 95; прежний вывод о двух CSS-only selectors не использовать как полный перечень.

### Решение

- После пакетов 81 и 83 новых подтверждённых автономных legacy DOM IDs, которые можно безопасно переименовать отдельно от backend/API, не осталось.
- Не переименовывать оставшиеся form IDs, list-table columns, WooCommerce tab targets, metabox IDs и CSS-only/возможные Pro selectors только на основании старого префикса.
- Возвращаться к ним только в рамках отдельной миграции API/storage/Pro compatibility, с проверкой всех потребителей и пользовательским тестом.
- Пользователь подтвердил работу блока Conditions после исправления из раздела 84: добавление, удаление и редактирование работают. Раздел 84 считается закрытым по функциональной проверке на его стенде.

**Изменений кода в разделе 85 нет:** результат этого прохода — закрытие безопасного DOM scope, а не отказ от дальнейшего аудита проекта.


## 86. Инвентаризация PHP-localized JavaScript globals

**Дата:** 3 декабря 2026 года.  
**Статус:** статическая карта собственных административных скриптов; переименования не выполнялись.

Перед переименованием глобального объекта необходимо учитывать не только соответствие стандарту codematrixB2B, но и все PHP-точки передачи данных, inline scripts, собственные JS-потребители и возможные внешние зависимости B2BKing Pro/legacy.

### Найденные PHP-localized objects

| Объект | PHP-источник | Собственные JS-потребители | Результат |
|---|---|---|---|
| b2bking | admin/class-codematrix-b2b-admin.php, wp_localize_script() для b2bking_global_admin_script | admin/assets/js/adminglobal.js — 240 прямых обращений b2bking.*; admin/assets/js/admin.js — 2 | Центральный контракт административного интерфейса; не переименовывать изолированно |
| b2bking_dashboard | b2bking_dashboard_page_content(): wp_localize_script() и отдельное присваивание window.b2bking_dashboard; повторная локализация с безопасными нулевыми данными для остальных страниц плагина | admin/assets/js/adminglobal.js — 10 обращений; admin/assets/dashboard/cssjs/dashboard.js — 7 | Два PHP-способа передачи данных нужны для обычной и AJAX-загрузки dashboard; сохранять синхронность |
| b2bking_notice | load_global_admin_notice_resource() в admin/class-codematrix-b2b-admin.php | admin/assets/js/adminnotice.js — 11 обращений к b2bking_notice.security | Отдельный контракт административных уведомлений и nonce |
| b2bking_params | load_global_admin_resources() в admin/class-codematrix-b2b-admin.php | В четырёх проверенных собственных административных JS-файлах прямых обращений не найдено | Не удалять и не переименовывать до проверки inline-кода, vendor/Pro-потребителей и возможного внешнего расширения |

### Проверенные JS-файлы

- admin/assets/js/adminglobal.js;
- admin/assets/js/admin.js;
- admin/assets/js/adminnotice.js;
- admin/assets/dashboard/cssjs/dashboard.js.

### Решение

1. Глобальный объект b2bking пока сохраняется: он имеет большое количество прямых потребителей и может использоваться Premium/legacy-компонентами.
2. b2bking_dashboard сохраняется до отдельного согласованного переименования с одновременным обновлением PHP localization, inline assignment, AJAX page loading и обоих JS-потребителей.
3. b2bking_notice сохраняется до отдельного переименования PHP localization и dedicated notices script.
4. b2bking_params отмечен как объект без найденных потребителей в проверенных собственных JS-файлах; это ещё не доказывает отсутствие внешнего использования.
5. Целевой стандарт codematrixB2B не отменяется. Перед переходом нужно составить compatibility adapter/alias plan и проверить Premium/legacy, чтобы не сломать внешние потребители.
6. Имена script handles b2bking_global_admin_script и b2bking_admin_dashboard не менять автоматически вместе с именами localized objects: это отдельные WordPress integration identifiers.

**Ограничения проверки:** статический анализ перечисленных файлов и найденных PHP localization calls; полный поиск inline scripts, динамических обращений и исходников Premium/legacy не завершён. Runtime-проверки не выполнялись. Код не изменялся.


## 87. Повторная проверка legacy selector заменяемого пользователя в Rules

**Дата:** 3 декабря 2026 года.  
**Статус:** проверка завершена по всем собственным PHP/JS/CSS-файлам Core; selector оставлен без изменений.

В разделе 83 были отмечены два использования `#b2bking_rule_select_who_replaced_container` в `admin/assets/js/adminglobal.js`, для которых не была найдена соответствующая HTML-разметка. Выполнена повторная проверка по полному дереву `main`: 31 собственный исходный файл с расширениями PHP, JS и CSS (без минифицированных vendor-библиотек и сторонних библиотек).

### Результат

- В Core найдено ровно два использования `#b2bking_rule_select_who_replaced_container` — оба в `admin/assets/js/adminglobal.js`: скрытие контейнера при обновлении условий и показ при `selectedWho === 'replace_ids'`.
- В PHP-разметке Core точного ID и отдельного контейнера нет.
- В остальных собственных PHP/JS/CSS-файлах точного ID также нет.
- Поле выбора пользователя присутствует в `admin/class-codematrix-b2b-admin.php` как `id="codematrix-b2b-rule-select-who"` с сохранённым `name="b2bking_rule_select_who"`; это другое поле и другой контракт.
- Обнаруженный JS selector может относиться к разметке Premium/legacy-компонента, который не входит в текущий Core source.

### Решение

Не переименовывать и не удалять два JS-обращения на основании отсутствующей Core-разметки. Сохранить их до исследования Premium/legacy и подтверждения фактического источника HTML. При исследовании Premium проверить сценарий `selectedWho === 'replace_ids'` и наличие контейнера в платной части.

**Проверка:** полный поиск точного ID по 31 собственному PHP/JS/CSS-файлу; найдено 2 совпадения только в `admin/assets/js/adminglobal.js`. Runtime-проверка и исследование исходников Premium не выполнялись. Код не изменялся.


## 88. Полная инвентаризация frontend source и точек подключения

**Дата:** 3 декабря 2026 года.  
**Статус:** инвентаризация исходников и связанных PHP-точек подключения выполнена; frontend naming audit в целом ещё не закрыт. Код не менялся.

### 1. Фактический состав исходников

По полному recursive tree ветки `main` проверены все исходные файлы с расширениями PHP, JS и CSS, без минифицированных библиотек и каталогов стороннего кода.

| Категория | Количество | Область |
|---|---:|---|
| Собственные PHP-файлы | 23 | Bootstrap, admin, includes, email templates, public, uninstall |
| Собственные JS-файлы | 4 | `adminglobal.js`, `codematrix-b2b-admin.js`, `adminnotice.js`, `codematrix-b2b-dashboard.js` |
| Собственные CSS-файлы | 3 | `adminglobal.css`, `codematrix-b2b-admin.css`, `style.css` |
| Копия WordPress Core | 1 | `admin/assets/js/common.js` |

Файл `admin/assets/js/common.js` содержит заголовок `@output wp-admin/js/common.js` и реализацию общих глобальных объектов WordPress Admin. Он не является собственным frontend-кодом CodeMatrix и исключён из переименований. Минифицированные и неминифицированные vendor-библиотеки в `includes/assets/lib/` также не приводятся к продуктовому неймингу.

### 2. PHP → JS: локализация и inline scripts

Повторно проверены PHP-точки `wp_localize_script()`, `wp_add_inline_script()`, enqueue/register script/style и inline `<script>` по собственным PHP-исходникам.

Подтверждены объекты, уже описанные в разделе 86:

- `b2bking` — основной административный объект;
- `b2bking_dashboard` — объект dashboard; передаётся через `wp_localize_script()` и повторно присваивается через inline `window.b2bking_dashboard` для AJAX-загружаемой страницы;
- `b2bking_notice` — объект nonce для admin notices;
- `b2bking_params` — локализованные параметры, прямых потребителей в собственных проверенных JS-файлах не найдено.

Отдельный inline script с присваиванием `window.b2bking_dashboard` находится в PHP-рендеринге dashboard. В остальных проверенных собственных PHP-файлах вызовы `wp_add_inline_script()` и inline script tags не обнаружены. Это не отменяет необходимости проверять динамические обращения и внешний Premium/legacy-код.

### 3. Script/style handles — отдельный интеграционный слой

В PHP найдены следующие legacy handles:

| Handle | Источник | Решение |
|---|---|---|
| `b2bking_global_admin_script` | `admin/class-codematrix-b2b-admin.php` | Сохранить до совместного перехода JS и PHP localization |
| `b2bking_global_admin_style` | `admin/class-codematrix-b2b-admin.php` | Сохранить до проверки внешних enqueue/dependency consumers |
| `b2bking_admin_dashboard` | `admin/class-codematrix-b2b-admin.php` | Сохранить; проверить зависимости dashboard |
| `b2bking_style` | `admin/class-codematrix-b2b-admin.php` | Сохранить до проверки связанных enqueue и внешних потребителей |
| `b2bking_main_style` | `public/class-codematrix-b2b-public.php` | Сохранить до проверки frontend extensions |

Уже используемые новые handles `codematrix-b2b-admin-notices`, `codematrix-b2b-admin-style` и `codematrix-b2b-admin-script` соответствуют продуктовому стандарту.

Handles WordPress, WooCommerce и подключённых библиотек (jQuery, Select2, DataTables, Chartist, SweetAlert, Popper, Semantic UI и другие) не являются собственными продуктовыми именами и не переименовываются. Нельзя менять handle отдельно от всех `wp_enqueue_*`, `wp_register_*`, dependency arrays и возможных внешних consumers.

### 4. Дополнительный legacy CSS scope в admin settings

В `admin/assets/css/adminstyle.css` обнаружено 52 употребления 25 уникальных CSS-классов с префиксом `b2bking_`, включая:

- `.b2bking_button_color_gold` и `.b2bking_button_color_gold_main`;
- `.b2bking_othersettings_margin`;
- `.b2bking_settings_explained`;
- `.b2bking_access_restriction_label`;
- `.b2bking_upgrade_icon`, `.b2bking_upgrade_list`;
- `.b2bking_languagesettings_tab`, `.b2bking_othersettings_tab`;
- `.b2bking_setting_block`, `.b2bking_setting_block_noborder`;
- `.b2bking_visibility_settings` и связанные visibility selectors.

Повторный точный поиск всех 25 классов выполнен по всем 23 собственным PHP-файлам и четырём собственным JS-файлам; совпадений не найдено. Следовательно, эти классы не имеют подтверждённого HTML/JS-источника в текущем Core и их нельзя объявить активными Core selectors. Возможные причины — остатки старой разметки, разметка Premium/legacy или внешний markup. До проверки этих вариантов CSS не удалять и не переименовывать.

### 5. CSS custom properties

В двух административных stylesheets найдены CSS custom properties с префиксом `--codematrix-b2b-`, соответствующие продуктовому стандарту. Также присутствуют короткие custom properties без продуктового префикса (например, `--single`, `--inline`, `--active`, `--border`); их владелец и связь с компонентами требуют отдельной проверки. Не переименовывать их массово без определения происхождения и потребителей. В `includes/assets/css/style.css` custom properties не обнаружены.

### 6. Итог и оставшаяся работа

Закрыта инвентаризация состава собственных frontend-исходников и первичная карта PHP enqueue/localization. Новых безопасных массовых переименований из одного лишь поиска по префиксу не следует.

Frontend naming audit **не объявляется завершённым**. Остаются отдельные задачи:

1. Сопоставить все оставшиеся CSS selectors из `codematrix-b2b-admin.css` с исторической/Premium-разметкой и определить, являются ли они мёртвым Core CSS или внешним контрактом.
2. Сверить все legacy handles и их dependency arrays с полными точками регистрации/использования, включая возможные Premium consumers.
3. Завершить классификацию frontend AJAX actions, DOM events, data attributes и динамически формируемых селекторов по связям PHP ↔ JS.
4. После этой классификации составить единую таблицу frontend old → new / keep / remove, не смешивая DOM selectors, WordPress-generated classes, storage keys и API identifiers.

**Проверки:** статический поиск по 23 PHP, 4 собственным JS и 3 собственным CSS-файлам; WordPress Core `common.js` и vendor libraries исключены. Runtime-проверки не выполнялись.


## 89. Сверка frontend AJAX actions с PHP-регистрациями

**Дата:** 3 декабря 2026 года.  
**Статус:** статическая сверка выполнена по всем собственным JS и PHP исходникам; найденные несовпадения сохранены для Premium/legacy-проверки. Код не менялся.

### 1. AJAX actions, вызываемые собственным JavaScript

В `admin/assets/js/adminglobal.js` и `admin/assets/js/adminnotice.js` обнаружено 43 уникальных значения `action`. Из них 32 имеют соответствующие буквальные регистрации `wp_ajax_*` в Core PHP.

Остальные 11 значений не найдены ни в одном из 23 собственных PHP-файлов:

| JS action | Результат поиска в Core PHP |
|---|---|
| `b2bkinghandledownloadrequest` | Регистрация не найдена |
| `b2bkingactivatelicense` | Регистрация не найдена |
| `b2bkingclearcaches` | Регистрация не найдена |
| `b2bkingemailoffer` | Регистрация не найдена |
| `b2bkingdeactivateuser` | Регистрация не найдена |
| `b2bkingbulksetusers` | Регистрация не найдена |
| `b2bkingbulksetcategory` | Регистрация не найдена |
| `b2bkingbulksetsubaccounts` | Регистрация не найдена |
| `b2bkingbulksetsubaccountsregular` | Регистрация не найдена |
| `b2bkingbulksetvariationprices` | Регистрация не найдена |
| `b2bkingsaveordercustomer` | Регистрация не найдена |

Эти значения могут обслуживаться Premium/legacy-кодом или внешними компонентами; по одному отсутствию обработчика в Core нельзя заключить, что вызовы мёртвые. До исследования Premium их не переименовывать и не удалять.

### 2. PHP AJAX hooks без прямого совпадения в проверенных JS

В `includes/class-codematrix-b2b.php` найдено 35 буквальных регистраций `wp_ajax_*`. Три hook name не имеют точного значения `action` в четырёх собственных JS-файлах:

- `b2bking_dismiss_onboarding_admin_notice`;
- `b2bking_dismiss_review_admin_notice_temporary`;
- `b2bking_update_sort_menu_order`.

Они могут вызываться другим PHP/inline/Premium-кодом или оставаться legacy-регистрациями. Не удалять до отдельного поиска всех внешних и динамических consumers.

### 3. Решение

- Существующие AJAX action names считать интеграционными контрактами, а не локальными JS-идентификаторами.
- Не менять их на `codematrix_b2b_*` в рамках переименования CSS/DOM.
- Для каждого из 11 JS-only actions проверить наличие соответствующего обработчика в Premium/legacy source при переходе к исследованию Premium.
- Для трёх PHP-only hooks установить фактических consumers; до этого сохранить регистрации.
- При будущей миграции составлять совместимую таблицу старое → новое и обновлять регистрацию, JS-вызов и внешние consumers синхронно.

**Проверки:** поиск всех `action: '...'` в собственных JS и всех `wp_ajax_*`/точных action strings по 23 собственным PHP-файлам. Runtime AJAX-проверки и исследование Premium не выполнялись.


## 90. Сверка legacy selector references в собственных JS

**Дата:** 3 декабря 2026 года.  
**Статус:** первичная статическая сверка выполнена; 70 selector-like tokens требуют дополнительной классификации. Код не менялся.

### 1. Результат поиска

В четырёх собственных JS-файлах проверены строковые CSS/DOM selector references с legacy-префиксом `b2bking_` или `b2bking-`.

- После отделения CSS/DOM string literals от обычных JS property accesses найдено 78 уникальных legacy selector tokens.
- 9 токенов встречаются также в собственных PHP-исходниках.
- Для 69 токенов точное строковое совпадение в 23 PHP-файлах не найдено.
- 28 из 78 токенов также присутствуют в собственных CSS-файлах; 50 не имеют точного CSS selector match.

Наличие токена в PHP само по себе ещё не доказывает, что он является HTML ID/class: некоторые значения могут использоваться как настройки, свойства или части других идентификаторов. Аналогично отсутствие точного совпадения не доказывает, что selector мёртвый: часть селекторов может относиться к WordPress-generated markup, динамически созданному DOM, Premium или legacy-разметке.

### 2. Примеры уже распознаваемых групп

- **WordPress-generated screen/CPT classes и style element IDs:** `post-type-b2bking_*`, `b2bking_page_b2bking_*`, `#b2bking_style-css`, `#b2bking_admin_dashboard-css`. Они зависят от page/CPT slugs и script/style handles; не переименовывать отдельно от соответствующих регистраций.
- **Rules controls:** `#b2bking_rule_select_agents_who`, `#b2bking_select_multiple_agents_selector`, `#b2bking_container_tiered_price`, `#b2bking_container_rulepriority`, `#b2bking_rule_conditions_information_box` и другие. Часть полей/контейнеров может принадлежать Premium или генерироваться динамически; требуется сопоставление с реальной разметкой.
- **Offers и license/settings UI:** `#b2bking-activate-license`, `#b2bking_clear_caches_button`, `.b2bking_email_offer_button`, `.b2bking_make_offer`, `.b2bking_download_offer_button`. Не считать Core DOM без обнаружения источника.
- **Bulk operations и product pricing:** `#b2bking_set_users_in_group`, `#b2bking_set_category_in_bulk`, `#b2bking_set_accounts_as_subaccounts`, `.b2bking_product_add_tier`, `#b2bking_b2b_pricing_variations` и связанные selectors. Сверить с PHP/Premium markup до любого переименования.
- **Registration form builder:** `.b2bking_rshortcode_form`, `.b2bking_rinclude_login_form`, `.b2bking_field_preview`, `.b2bking_edit_label_input` и связанные selectors. Их источник и актуальность требуют отдельной проверки.

### 3. Решение

1. Не выполнять пакетное переименование 70 токенов по одному лишь префиксу.
2. Для WordPress-generated selectors сначала проверять исходный page/CPT/handle identifier и его внешнюю совместимость.
3. Для Rules, Offers, Bulk, product pricing и Registration builder установить источник разметки: Core PHP, JS-generated markup или Premium/legacy.
4. Сверить каждый подтверждённый selector с CSS consumers и событиями JS; менять ID/class только согласованно во всех трёх слоях.
5. Selector без найденного источника не удалять: сначала подтвердить, что соответствующий функционал не поставляется Premium/внешним расширением.

**Проверки:** поиск CSS/DOM string literals по четырём собственным JS-файлам, сверка с тремя собственными CSS-файлами и поиск точных совпадений по всем 23 собственным PHP-файлам. Runtime DOM inspection и Premium source inspection не выполнялись.


## 91. Локальные JavaScript identifiers: соответствие camelCase

**Дата:** 3 декабря 2026 года.  
**Статус:** инвентаризация собственных JS declarations выполнена; локальные функции переименованы в разделе 92, локальные переменные — в разделе 93.

### 1. Найденные несоответствия

В четырёх собственных JS-файлах:

- `admin/assets/js/adminglobal.js`: 25 уникальных локальных переменных в `snake_case` и 17 функций в `snake_case`;
- `admin/assets/js/admin.js`, `admin/assets/js/adminnotice.js`, `admin/assets/dashboard/cssjs/dashboard.js`: таких переменных и функций не найдено;
- в `adminglobal.js` также найдено 12 локальных объявлений `const Toast`; по правилу camelCase целевое локальное имя — `toast`.

### 2. Таблица переменных

| Текущее имя | Целевое имя |
|---|---|
| `last_reports_loading_time` | `lastReportsLoadingTime` |
| `latest_reports_data` | `latestReportsData` |
| `rules_in_queue` | `rulesInQueue` |
| `last_toast_success_fired_time` | `lastToastSuccessFiredTime` |
| `page_slug` | `pageSlug` |
| `old_page_slug` | `oldPageSlug` |
| `new_page_slug` | `newPageSlug` |
| `gross_sales_wc` | `grossSalesWc` |
| `net_total_wc` | `netTotalWc` |
| `order_number` | `orderNumber` |
| `items_purchased` | `itemsPurchased` |
| `average_order_value` | `averageOrderValue` |
| `refund_amount` | `refundAmount` |
| `coupons_amount` | `couponsAmount` |
| `shipping_charges` | `shippingCharges` |
| `custom_content_center_1` | `customContentCenter1` |
| `custom_content_center_2` | `customContentCenter2` |
| `custom_content_left_1` | `customContentLeft1` |
| `custom_content_left_2` | `customContentLeft2` |
| `custom_content` | `customContent` |
| `have_value_conditions` | `haveValueConditions` |
| `currency_symbol_used` | `currencySymbolUsed` |
| `do_variation_action` | `doVariationAction` |
| `post_type` | `postType` |
| `current_time` | `currentTime` |

### 3. Таблица функций

| Текущее имя | Целевое имя |
|---|---|
| `page_switch()` | `pageSwitch()` |
| `initialize_elements()` | `initializeElements()` |
| `initialize_on_b2bkingcore_page_load()` | `initializeOnB2BKingCorePageLoad()` |
| `dashboard_failsafe()` | `dashboardFailsafe()` |
| `reports_set_chart()` | `reportsSetChart()` |
| `trigger_update_modal()` | `triggerUpdateModal()` |
| `create_download_report()` | `createDownloadReport()` |
| `show_reports_preloader()` | `showReportsPreloader()` |
| `ajax_page_reload()` | `ajaxPageReload()` |
| `enable_sortable_type()` | `enableSortableType()` |
| `set_registration_fields_opacity()` | `setRegistrationFieldsOpacity()` |
| `save_placeholder_text()` | `savePlaceholderText()` |
| `save_label_text()` | `saveLabelText()` |
| `clear_all_checkboxes()` | `clearAllCheckboxes()` |
| `get_selected_count()` | `getSelectedCount()` |
| `set_button_unselect()` | `setButtonUnselect()` |
| `set_button_select()` | `setButtonSelect()` |

Отдельно: 12 локальных объявлений `Toast` должны стать `toast`; каждая область видимости и соответствующие вызовы `.fire()` проверяются в одном пакете.

### 4. Решение

Все перечисленные функции и переменные находятся в собственном `adminglobal.js`; файл обёрнут в IIFE, а основная часть кода — в `$(document).ready()`. Повторный поиск всех 17 имён функций по 23 собственным PHP-файлам не обнаружил PHP/inline consumers. Это локальные имена, а не WordPress hooks или публичные JS globals. Их можно переименовать согласованным пакетом после завершения общей frontend mapping-таблицы; после изменения проверить все references в файле и отсутствие старых declarations/calls.

**Проверки:** статический анализ declarations в четырёх собственных JS-файлах. Runtime-проверки не выполнялись.


## 92. Нормализация локальных JS-функций и Toast alias

**Дата:** 3 декабря 2026 года.  
**Статус:** внедрено в `main`; статическая проверка имён выполнена. Runtime-проверка на WordPress стенде не выполнялась.

В `admin/assets/js/adminglobal.js` переименованы 17 локальных функций из `snake_case` в `camelCase` согласно разделу 91:

| Было | Стало |
|---|---|
| `page_switch` | `pageSwitch` |
| `initialize_elements` | `initializeElements` |
| `initialize_on_b2bkingcore_page_load` | `initializeOnB2BKingCorePageLoad` |
| `dashboard_failsafe` | `dashboardFailsafe` |
| `reports_set_chart` | `reportsSetChart` |
| `trigger_update_modal` | `triggerUpdateModal` |
| `create_download_report` | `createDownloadReport` |
| `show_reports_preloader` | `showReportsPreloader` |
| `ajax_page_reload` | `ajaxPageReload` |
| `enable_sortable_type` | `enableSortableType` |
| `set_registration_fields_opacity` | `setRegistrationFieldsOpacity` |
| `save_placeholder_text` | `savePlaceholderText` |
| `save_label_text` | `saveLabelText` |
| `clear_all_checkboxes` | `clearAllCheckboxes` |
| `get_selected_count` | `getSelectedCount` |
| `set_button_unselect` | `setButtonUnselect` |
| `set_button_select` | `setButtonSelect` |

Дополнительно 12 локальных объявлений `const Toast` и их 12 обращений переименованы в `toast`, чтобы локальные переменные соответствовали camelCase.

### Границы изменения

- Изменён только `admin/assets/js/adminglobal.js`.
- Все 17 функций находятся внутри IIFE; поиск их имён по 23 собственным PHP-файлам не обнаружил PHP/inline consumers.
- Не менялись AJAX action strings, WordPress hooks, localized globals, DOM IDs, CSS selectors, PHP callbacks или внешние API.
- Локальные переменные из раздела 91 переименованы отдельным пакетом в разделе 93; localized object keys и API payloads сохранены.

### Статическая проверка

- Выполнено 88 замен идентификаторов: 64 вхождения 17 имён функций и 24 вхождения `Toast`.
- Повторный поиск старых имён в обновлённом файле: 0 совпадений.
- Новые объявления всех 17 функций и `toast` присутствуют.
- Изменение ограничено заменой идентификаторов; структура выражений и блоков не менялась.

**Коммит:** `309177818184610ad958937bf23074bdd0e77dbb`.  
**Ограничение:** функциональное выполнение JS и интерфейсные сценарии должны быть проверены на пользовательском WordPress/WooCommerce стенде.


## 93. Нормализация локальных JavaScript variables

**Дата:** 3 декабря 2026 года.  
**Статус:** внедрено в `main`; статическая проверка старых и новых имён выполнена. Runtime-проверка не выполнялась.

В `admin/assets/js/adminglobal.js` 25 локальных переменных из таблицы раздела 91 переведены из `snake_case` в `camelCase`. Выполнено 97 замен идентификаторов. Таблица old → new приведена в разделе 91, повторно здесь не дублируется.

### Сохранённые внешние ключи

При переименовании не менялись имена полей локализованного объекта `b2bking`:

- `b2bking.custom_content_center_1`;
- `b2bking.custom_content_center_2`;
- `b2bking.custom_content_left_1`;
- `b2bking.custom_content_left_2`.

Также сохранены строковые query/API keys `post_type`, включая ключ объекта запроса `"post_type"`; локальная переменная, передаваемая как её значение, переименована в `postType`.

### Статическая проверка

- Старые локальные имена больше не используются как переменные.
- Остаточные точные совпадения относятся только к четырём полям localized object и строкам `post_type`, перечисленным выше.
- Новые camelCase declarations/references присутствуют.
- Изменён только `admin/assets/js/adminglobal.js`; структура выражений и блоков не менялась.
- PHP hooks, AJAX action names, DOM selectors, localized object names и payload keys не переименовывались.

**Коммит:** `208f0947ae6c96f916975ef87aa7692af8b783a1`.  
**Ограничение:** функциональное выполнение JS и интерфейсные сценарии должны быть проверены на пользовательском WordPress/WooCommerce стенде.


## 94. Inline event attributes и data-* contracts

**Дата:** 3 декабря 2026 года.  
**Статус:** статический поиск по всем собственным PHP/JS-файлам выполнен; переименований не требуется.

### 1. Inline event attributes

По 23 собственным PHP-файлам проверены HTML event attributes `onclick`, `onchange`, `onsubmit`, `onload`, `onerror` и другие распространённые события.

Найдено одно использование:

- `admin/class-codematrix-b2b-admin.php`: `onerror="this.style.display='none'"` на CRM avatar image.

Оно не вызывает собственную JS-функцию и не содержит legacy function name; переименование не требуется. Inline script tags и PHP localization points описаны в разделе 88.

### 2. Data attributes

В PHP-разметке обнаружены следующие собственные/используемые data attributes:

| Attribute | JS consumer / назначение |
|---|---|
| `data-group-id` | Сворачивание/разворачивание product group pricing; сохранение состояния в localStorage |
| `data-export` | Выбор DataTables export button |
| `data-noproducts-img` | Пустое состояние таблицы Customers |
| `data-order` | Атрибут сортировки таблицы/элементов |
| `data-tab` | Переключение вкладок settings и CRM |
| `data-user-id` | CRM user context и операции с файлами |
| `data-attachment` | CRM file download/remove |

JS также читает `data-price` у выбранной product variation option; соответствующая разметка не найдена среди собственных PHP-атрибутов и может предоставляться WooCommerce. Не менять этот ключ без проверки WooCommerce markup.

Все найденные data attribute names используют допустимую HTML-форму lower-case/kebab-case либо однословное lower-case имя. Переименование не требуется. Существующие значения остаются контрактом между PHP, JS, WordPress/WooCommerce и DataTables.

### 3. Итог

- Собственных inline event-handler functions, требующих переименования, не обнаружено.
- Новые data attributes с legacy-префиксом `b2bking` не обнаружены.
- Data attributes сохраняются; при изменении связанных DOM-элементов проверять PHP markup, JS `.data()`/`dataset` consumers и внешние WooCommerce/DataTables contracts.

**Проверки:** статический поиск event attributes по 23 собственным PHP-файлам; поиск data attributes по PHP и `.data()`/`dataset` readers по четырём собственным JS-файлам. Runtime-проверки не выполнялись.


## 95. Полная повторная инвентаризация frontend stylesheet selectors — коррекция разделов 82 и 85

**Дата:** 3 декабря 2026 года.  
**Статус:** полный статический cross-check выполнен; выводы разделов 82 и 85 о двух CSS-only selectors были неполными и superseded этим разделом.

### 1. Фактический объём legacy selectors

В `includes/assets/css/style.css` обнаружено:

- 152 уникальных selector tokens с префиксом `b2bking_`;
- 281 употребление этих tokens в CSS;
- проверены все 23 собственных PHP-файла и все четыре собственных JS-файла.

Точный поиск по PHP не подтвердил ни один из 152 tokens как собственный HTML `class` или `id`. Единственное совпадение подстроки `b2bking_custom_registration_field` оказалось частью имени PHP-метода `b2bking_custom_registration_fields`, а не HTML class. Следовательно, прежнее утверждение, что без PHP-разметки остаются только два selector, неверно.

### 2. Сопоставление с JavaScript

Из 152 CSS tokens:

- 28 встречаются в строковых selector references собственных JS-файлов;
- для этих 28 tokens в JS не найдено буквального HTML `class=` attribute string; динамическое формирование разметки через составные значения требует отдельной runtime/Premium-проверки;
- 124 tokens не имеют точного selector reference в собственных JS-файлах.

Это означает, что текущий Core source не подтверждает генерацию соответствующей frontend-разметки. Возможные источники — Premium/legacy markup, внешний шаблон/расширение или неиспользуемый остаток stylesheet. Статический поиск не позволяет надёжно различить эти варианты.

### 3. Группы selectors по назначению

| Группа по префиксу | Уникальных tokens |
|---|---:|
| `b2bking_bulkorder_*` | 28 |
| `b2bking_myaccount_*` | 53 |
| `b2bking_subaccounts_*` | 35 |
| `b2bking_purchase_*` | 12 |
| `b2bking_request_*` | 6 |
| `b2bking_offer_*` | 3 |
| `b2bking_vat_*` | 3 |
| Остальные одиночные/служебные группы | 12 |
| **Всего** | **152** |

Названия групп указывают на области bulk order, My Account, subaccounts, purchase lists, request quote, offers и VAT. Однако наличие CSS-правил не доказывает, что эти функции или соответствующая разметка входят в текущий Core.

### 4. Решение

1. Не переименовывать и не удалять эти 152 CSS selectors на основании одного CSS-файла.
2. Не объявлять их все мёртвыми: часть может обслуживать Premium/legacy markup или внешние темы.
3. Сохранить исходные selectors до запланированного этапа исследования Premium/legacy.
4. При исследовании Premium получить карту фактической разметки и определить для каждого набора: Core markup, Premium markup, external contract или dead CSS.
5. Только после этого составить таблицу old → new / keep / remove и обновлять CSS вместе с HTML/JS consumers.

**Проверки:** точный поиск 152 tokens по 23 собственным PHP-файлам; сверка четырёх собственных JS-файлов на selector references и HTML generation. Runtime DOM inspection и Premium source inspection не выполнялись.


## 96. Сводный статус Core frontend naming

**Дата:** 3 декабря 2026 года.  
**Статус:** инвентаризация собственного Core frontend завершена на статическом уровне; compatibility-sensitive legacy identifiers сохранены до исследования Premium/legacy.

### Выполнено

- Проверены 23 собственных PHP, 4 собственных JS и 3 собственных CSS-файла; WordPress Core `common.js` и vendor libraries исключены из собственного нейминга.
- Проверены PHP localization, inline scripts, script/style handles, AJAX actions, JS selector references, CSS selectors, data attributes и inline event attributes.
- В `adminglobal.js` приведены к camelCase 17 локальных функций и 25 локальных переменных; локальный alias `Toast` переименован в `toast`. Статические результаты — разделы 92–93.
- Подтверждённые собственные DOM/component packages из предыдущих разделов сохранены в общей карте; пользователь ранее проверял отдельные функциональные пакеты на своём стенде.

### Оставлено без переименования намеренно

| Область | Что сохраняется | Причина |
|---|---|---|
| PHP-localized globals | `b2bking`, `b2bking_dashboard`, `b2bking_notice`, `b2bking_params` | Legacy/Premium consumers не исключены |
| Script/style handles | Пять legacy handles из раздела 88 | WordPress enqueue/dependency integration |
| AJAX | 11 JS actions без Core PHP handlers; 3 PHP hooks без прямого JS consumer | Возможные Premium/legacy handlers |
| Admin settings CSS | 25 legacy classes без Core PHP/JS source | Возможный Premium markup или остаточный CSS |
| Frontend CSS | 152 legacy selector tokens без подтверждённого Core HTML source | Возможная Premium/legacy markup или старый stylesheet |
| JS selectors | Legacy selectors без подтверждённого Core markup | WordPress-generated, динамический или Premium/legacy DOM |
| Storage/API names | Имена, совпадающие с POST/meta/options/columns и WooCommerce contracts | Не относятся к локальному CSS/JS rename |

### Граница текущего этапа

Собственный Core frontend теперь инвентаризирован настолько, чтобы не выполнять дальнейшие замены вслепую. Но это не означает, что все legacy tokens уже переименованы: перечисленные выше имена заморожены до проверки Premium/legacy consumers. Удалять их или переименовывать без соответствующего источника нельзя.

Следующая работа по общему неймингу продолжается с полной картой PHP methods/callbacks и оставшихся backend identifiers. Исследование Premium и механизма обновления остаётся на своём месте в согласованной последовательности — после завершения нейминга и проверки текущих изменений.

## 97. Восстановление исходных имён frontend assets

**Дата:** 3 декабря 2026 года.  
**Статус:** все шесть нейтрально названных CSS/JS-файлов возвращены к исходным именам; PHP enqueue paths и документация синхронизированы.

| Исходное имя | Ошибочное промежуточное имя → восстановленный путь |
|---|---|
| `admin/assets/css/adminglobal.css` | `adminglobal.css` → `adminglobal.css` |
| `admin/assets/js/adminglobal.js` | `adminglobal.js` → `adminglobal.js` |
| `admin/assets/css/adminstyle.css` | `codematrix-b2b-admin.css` → `adminstyle.css` |
| `admin/assets/js/admin.js` | `codematrix-b2b-admin.js` → `admin.js` |
| `admin/assets/dashboard/cssjs/dashboard.js` | `codematrix-b2b-dashboard.js` → `dashboard.js` |
| `admin/assets/dashboard/cssjs/dashboardstyle.min.css` | `codematrix-b2b-dashboard.min.css` → `dashboardstyle.min.css` |

### Проверенные связи

- При ошибочном переименовании PHP paths менялись, затем были восстановлены к исходным физическим именам. Текущие enqueue paths указывают на `adminglobal.css`, `adminglobal.js`, `adminstyle.css`, `admin.js`, `dashboard.js` и `dashboardstyle.min.css`; dashboard stylesheet также передаётся через `dashboardstyleurl`.
- Полный поиск по остальным 11 class PHP files, четырём другим собственным JS/CSS assets и 11 PHP-файлам вне основных классов не выявил дополнительных ссылок на старые имена.
- Файлы остались в тех же каталогах, поэтому относительные пути к шрифтам и изображениям внутри CSS не изменились. Сверка Git blob SHA подтвердила, что содержимое всех шести файлов не менялось при возврате имён.
- WordPress handles, localized globals, dependencies, DOM IDs и AJAX actions не откатывались вместе с физическими именами файлов. Handles `b2bking_global_admin_style`, `b2bking_global_admin_script` и `b2bking_admin_dashboard` сохранены; handles `codematrix-b2b-admin-style` и `codematrix-b2b-admin-script` также сохранены как отдельные переименованные identifiers.
- Vendor libraries, WordPress Core common.js и файлы изображений не переименовывались.

**Проверки:** точный поиск старых asset filenames по собственным PHP/JS/CSS-файлам и обновлённым документам; runtime-проверка загрузки ресурсов после переименования ещё требуется.

## Filename decision: welcome view

03.12.2026: вернули исходное имя `admin/welcome/welcome-page.php`. Файл является внутренним PHP view, не содержит legacy B2BKing branding и не образует самостоятельный публичный компонентный/API identifier. Префикс `codematrix-b2b-` для этого файла не даёт практической пользы; include path и документация синхронизированы. Не считать отсутствие продуктового префикса в имени внутреннего view нарушением naming standard.



## 98. Переименование Rule Details metabox

**Дата:** 3 декабря 2026 года.  
**Статус:** изменения внесены в `main`; статическая сверка связки выполнена. Runtime-проверка экрана Rules после изменения ещё не выполнялась.

### Связанные изменения

| Слой | Было | Стало |
|---|---|---|
| WordPress metabox ID | `b2bking_rule_details_metabox` | `codematrix-b2b-rule-details-metabox` |
| PHP callback | `b2bking_rule_details_metabox_content()` | `rule_details_metabox_content()` |
| CSS ID selector | `#b2bking_rule_details_metabox` | `#codematrix-b2b-rule-details-metabox` |

Изменения выполнены согласованно в двух файлах:

- `admin/class-codematrix-b2b-admin.php`: metabox registration и callback переведены на новые имена.
- `admin/assets/css/adminglobal.css`: все шесть selector occurrences обновлены, включая input styles, focus state, общий metabox selector list и help-tip pseudo-element.

Старое имя PHP callback сохранено как явный deprecated wrapper, вызывающий новый метод. Это оставляет возможность старому интеграционному коду вызвать прежнее имя; регистрация самого metabox уже использует новый callback. Старый metabox ID больше не используется в собственном CSS/PHP.

### Статическая проверка

- В PHP старое точное metabox ID: 0; новый ID: 1.
- В CSS старый ID selector: 0; новый ID selector: 6.
- Callback registration указывает на `rule_details_metabox_content`; новое объявление присутствует.
- Старое имя метода осталось только в deprecated wrapper и не используется при регистрации metabox.
- CPT `b2bking_rule`, storage keys, AJAX actions и другие Rules identifiers не менялись.

**Коммиты:** PHP `f43bc5d93b7de57a677de45506beb54b1da65267`; CSS `91a34a293187cb4ccdba0dcf6e34378abb86b07c`.

**Проверить на стенде:** открыть существующее правило и экран добавления/редактирования Rules; убедиться, что поля metabox отображаются и стили применяются. Активация/деактивация плагина не заменяет эту проверку.


## 99. Точная трассировка AJAX actions административных уведомлений

**Дата:** 3 декабря 2026 года.  
**Статус:** все 11 actions из `admin/assets/js/adminnotice.js` сопоставлены с Core PHP callbacks. Код не менялся.

В предыдущем точечном проходе были перечислены 11 action strings, вызываемых скриптом уведомлений. Повторная проверка подтвердила, что все они зарегистрированы в `includes/class-codematrix-b2b.php` и имеют соответствующие методы:

| JS action suffix | PHP callback method | Регистрация / метод |
|---|---|---|
| `dismiss_review_admin_notice` | `b2bking_dismiss_review_admin_notice()` | строки 127 / 2037 |
| `dismiss_activate_woocommerce_admin_notice` | `b2bking_dismiss_activate_woocommerce_admin_notice()` | строки 110 / 1657 |
| `dismiss_groupsrules_howto_admin_notice` | `b2bking_dismiss_groupsrules_howto_admin_notice()` | строки 114 / 1860 |
| `dismiss_quotefields_howto_admin_notice` | `b2bking_dismiss_quotefields_howto_admin_notice()` | строки 116 / 1873 |
| `dismiss_groups_howto_admin_notice` | `b2bking_dismiss_groups_howto_admin_notice()` | строки 113 / 1847 |
| `dismiss_conversations_howto_admin_notice` | `b2bking_dismiss_conversations_howto_admin_notice()` | строки 120 / 1899 |
| `dismiss_offers_howto_admin_notice` | `b2bking_dismiss_offers_howto_admin_notice()` | строки 124 / 1951 |
| `dismiss_rules_howto_admin_notice` | `b2bking_dismiss_rules_howto_admin_notice()` | строки 121 / 1912 |
| `dismiss_roles_howto_admin_notice` | `b2bking_dismiss_roles_howto_admin_notice()` | строки 122 / 1925 |
| `dismiss_fields_howto_admin_notice` | `b2bking_dismiss_fields_howto_admin_notice()` | строки 123 / 1938 |
| `dismiss_customers_howto_admin_notice` | `b2bking_dismiss_customers_howto_admin_notice()` | строки 119 / 1886 |

Это 11 из 32 JS actions, для которых в разделе 89 уже были найдены Core registrations. Они **не входят** в отдельный список 11 actions, для которых Core PHP handlers не обнаружены. Следовательно, разделы 89 и 96 не противоречат друг другу; эта запись добавлена, чтобы исключить неоднозначность.

Общий localized object `b2bking_notice`, nonce action `b2bking_notice_security_nonce` и AJAX action names не переименовывались: это отдельные PHP↔JS и WordPress hook contracts. Для дальнейшего нейминга их нужно рассматривать отдельными связками, а не заменять по совпадению префикса.

**Проверки:** точный поиск каждого из 11 action suffix в JS и в `includes/class-codematrix-b2b.php`; подтверждены registration callbacks и declarations. Runtime AJAX tests не выполнялись.


## 100. Переименование внутреннего localized JS object административных уведомлений

**Дата:** 3 декабря 2026 года.  
**Статус:** PHP и JS обновлены согласованно; статическая проверка выполнена. Runtime-проверка административных уведомлений ещё требуется.

| Слой | Было | Стало / совместимость |
|---|---|---|
| PHP localization object | `b2bking_notice` | Новый `codematrixB2BNotice`; старый объект продолжает локализоваться как compatibility alias |
| JS consumers | 11 обращений к `b2bking_notice.security` | Все 11 переведены на `codematrixB2BNotice.security` |
| Nonce action | `b2bking_notice_security_nonce` | Сохранён без изменений |
| AJAX actions | `b2bking_dismiss_*` | Сохранены без изменений: это WordPress hook contracts |

Изменены только два связанных файла:

- `admin/class-codematrix-b2b-admin.php`: тот же массив `$data_js` локализуется под новым объектом и повторно под старым именем для совместимости.
- `admin/assets/js/adminnotice.js`: все 11 JS consumers используют новый объект.

### Статическая проверка

- Старое имя `b2bking_notice` в JS: 0.
- Новое имя `codematrixB2BNotice` в JS: 11.
- PHP localization содержит оба имени и использует один и тот же массив данных.
- Nonce action и все AJAX action strings не менялись.

**Коммиты:** PHP `0371fab938b895b2ca248f08d2f3baa62820227d`; JS `67ef3247765d858d68ef88167332af6e6d4c4f6e`.

**Проверить на стенде:** закрытие каждого типа уведомления, сохранение состояния после обновления страницы, nonce/AJAX ответы и отсутствие JS errors. Старый global остаётся доступен для сторонних admin integrations.


## Дополнение: AJAX actions административных уведомлений

В `admin/assets/js/adminnotice.js` запросы закрытия уведомлений отправляются на новые actions `wp_ajax_codematrix_b2b_dismiss_*`. В `includes/class-codematrix-b2b.php` зарегистрированы новые actions с теми же обработчиками, что и legacy `wp_ajax_b2bking_dismiss_*`. Старые actions оставлены для совместимости с ранее загруженными административными скриптами и внешними расширениями. Nonce `b2bking_notice_security_nonce`, user meta keys и имена PHP-обработчиков не переименовывались: это отдельные контракты хранения/совместимости, которые нельзя менять простой заменой AJAX action.


## Дополнение: локализованный административный JS-объект

Общий объект данных, передаваемый из PHP через `wp_localize_script`, переименован с `b2bking` на `codematrixB2B`. Одновременно обновлены все обращения к нему в `admin/assets/js/admin.js` и `admin/assets/js/adminglobal.js`. Отдельные объекты `b2bking_dashboard`, `b2bking_params`, WordPress/CPT/page slugs, AJAX actions и ключи хранения этим изменением не затрагиваются.


## Дополнение: DOM IDs административных инструментов

Синхронно переименованы три DOM ID, используемые обработчиками `admin/assets/js/adminglobal.js` и стилями `admin/assets/css/adminstyle.css`: `b2bking_download_products_button` → `codematrix-b2b-download-products-button`, `b2bking_set_users_in_group` → `codematrix-b2b-set-users-in-group`, `b2bking_set_category_in_bulk` → `codematrix-b2b-set-category-in-bulk`. WordPress menu slug и сгенерированный им screen hook `toplevel_page_b2bkingcore` не менялись: это отдельная интеграционная точка, используемая при загрузке ресурсов и регистрации экранов.


## Дополнение: textarea описания предложения

DOM ID поля описания предложения изменён с `b2bking_admin_offer_textarea` на `codematrix-b2b-admin-offer-textarea` синхронно в PHP-разметке, `adminglobal.js` и `adminglobal.css`. Атрибут `name="b2bking_admin_offer_textarea"` и POST-параметр намеренно сохранены: они участвуют в сохранении данных предложения и не являются DOM ID.


## Дополнение: DOM IDs полей администрирования

Переименованы DOM ID поля списка пользователей с доступом к предложению (`b2bking_category_users_textarea` → `codematrix-b2b-category-users-textarea`) и переключателя показа скидки везде (`b2bking_dynamic_rule_discount_show_everywhere_checkbox_input` → `codematrix-b2b-dynamic-rule-discount-show-everywhere`). Изменения синхронизированы в PHP-разметке, `adminglobal.js` и `adminglobal.css`. Атрибуты `name`, POST-параметры и ключи метаданных оставлены без изменений.


## Дополнение: поле группы пользователя

DOM ID поля выбора группы пользователя изменён с `b2bking_customergroup` на `codematrix-b2b-customer-group`; синхронно обновлены PHP-разметка и JS-селектор. Атрибут `name="b2bking_customergroup"`, POST-обработка, user meta key и ключ колонки таблицы пользователей оставлены без изменений как контракты хранения и WordPress list table.


## Дополнение: сохранение legacy JS-селекторов для совместимости

Первоначальное удаление трёх legacy-селекторов отменено: отсутствие статической PHP-разметки в проверенных местах не доказывает отсутствие динамической разметки или внешнего Premium/legacy-потребителя. В `adminglobal.js` восстановлены совместные селекторы для `.b2bking_select_multiple_users_selector_select`, `#b2bking_rule_select` и `#b2bking_rule_select_who_replaced_container` наряду с актуальными `codematrix-b2b-*` селекторами. Это сохраняет обработку как текущей разметки, так и старого markup. Атрибуты `name` и серверные POST-контракты не менялись. Runtime-проверка обеих разновидностей разметки ещё не выполнялась.


**03.12.2026 — исправление:** восстановлен `includes/assets/css/style.css`; оба PHP enqueue path возвращены на `style.css`. Содержимое CSS сохранено без изменений. Имя не подпадает под правило переименования файлов, содержащих `b2bking`.


## Дополнение: восстановление legacy JS localization global

**Дата:** 3 декабря 2026 года.  
**Статус:** PHP-совместимость восстановлена; требуется runtime-проверка и проверка внешних расширений.

В `admin/class-codematrix-b2b-admin.php` объект `codematrixB2B` инициализируется для актуальных потребителей (`admin/assets/js/admin.js` и `admin/assets/js/adminglobal.js`). Одновременно тот же `$translation_array` теперь локализуется под прежним именем `b2bking`. Это возвращает прежний глобальный объект для legacy/Premium и сторонних административных скриптов, не меняя текущих потребителей.

`b2bking_dashboard`, `b2bking_params` и `b2bking_notice` — отдельные объекты; их формирование этим изменением не затрагивалось. Runtime-проверка наличия обоих объектов в браузере и тестирование внешних расширений ещё не выполнялись.


**03.12.2026 — исправление:** в `adminglobal.js` восстановлены три прежних legacy-селектора рядом с актуальными селекторами: `.b2bking_select_multiple_users_selector_select`, `#b2bking_rule_select` и `#b2bking_rule_select_who_replaced_container`. С этого момента исторические утверждения выше об отсутствии этих селекторов не описывают текущее состояние. Не считать их доказанно устаревшими до проверки динамической разметки и внешних Premium/legacy consumers.


## 409. Переход dashboard JS global на CodeMatrix-имя с сохранением legacy alias

**Дата:** 2026-12-03  
**Ветка:** `main`  
**Статус:** выполнено статически; runtime-проверка не проводилась.

- Внутренние обращения к данным dashboard в `admin/assets/js/adminglobal.js` и `admin/assets/dashboard/cssjs/dashboard.js` переведены с `b2bking_dashboard.*` на `codematrixB2BDashboard.*`.
- В PHP оба сценария передачи данных — рендер dashboard и общая загрузка admin resources с безопасными нулевыми данными — теперь локализуют новый объект `codematrixB2BDashboard`.
- Старый объект `b2bking_dashboard` сохранён как совместимый alias в обоих сценариях. При AJAX-рендере dashboard inline script присваивает оба объекта из одного JSON payload.
- Строковый menu/page slug `b2bking_dashboard` не менялся. WordPress handles, hooks, storage keys, DOM IDs и физические имена файлов не затрагивались.
- Имена файлов сохранены без переименований. В частности, `adminglobal.js`, `dashboard.js` и `class-codematrix-b2b-admin.php` остались с исходными именами.
- Проверено статически: в двух JS-файлах больше нет обращений к свойствам через `b2bking_dashboard.`; старое имя остаётся только в PHP compatibility localization/inline assignment. Проверка PHP/JS lint и работа в браузере не выполнялись.


## 410. Повторная проверка WordPress admin asset handles

**Дата:** 2026-12-03  
**Ветка:** `main`  
**Статус:** аудит выполнен; handles оставлены без переименования.

Проверены текущие регистрации в `admin/class-codematrix-b2b-admin.php` и прямые JS-зависимости в `admin/assets/js/adminglobal.js`:

| Handle | Текущая роль | Решение |
|---|---|---|
| `b2bking_global_admin_style` | Глобальный admin stylesheet `adminglobal.css` | Сохранить: WordPress dependency/integration handle; безопасные внешние потребители не исключены |
| `b2bking_global_admin_script` | Глобальный admin script `adminglobal.js`; на нём локализуются несколько JS globals | Сохранить: критическая точка подключения и локализации; переименование затронет внешние зависимости |
| `b2bking_admin_dashboard` | Отдельно регистрируется как style и script handle для dashboard | Сохранить: CSS handle формирует DOM ID `b2bking_admin_dashboard-css`, который напрямую проверяется, создаётся и переключается в `adminglobal.js`; style/script registry — разные пространства WordPress |
| `b2bking_style` | Stylesheet handle для `includes/assets/css/style.css` | Сохранить: JS обращается к WordPress-generated ID `b2bking_style-css` |
| `b2bking_main_style` | Регистрация в проверенном текущем PHP-файле не обнаружена | Не добавлять и не переименовывать: историческое упоминание в аудите само по себе не подтверждает действующую регистрацию |

**Вывод:** текущий код не даёт оснований безопасно менять эти handles. Они являются WordPress integration identifiers, а не физическими именами файлов. Простое переименование PHP enqueue без синхронной миграции DOM IDs, dependencies и возможных Pro/third-party consumers создаст риск поломки. Изменения кода на этом этапе не требуются.

Проверка выполнена по текущему основному PHP-классу и прямым JS-потребителям. Полная runtime-проверка WordPress enqueue registry и внешнего Premium-кода не проводилась.


## 411. Классификация оставшихся legacy CSS-селекторов и DOM ID

**Дата:** 2026-12-03  
**Ветка:** `main`  
**Статус:** аудит связей выполнен; переименования не выполнялись.

### Объём проверки

Сопоставлены текущие версии:
- `admin/class-codematrix-b2b-admin.php`;
- `admin/assets/js/adminglobal.js`;
- `admin/assets/css/adminglobal.css`;
- `admin/assets/dashboard/cssjs/dashboardstyle.min.css`.

В двух проверенных CSS-файлах найдено 127 уникальных селекторов, начинающихся с `.b2bking` или `#b2bking`. Для 43 селекторов найдены текстовые совпадения в основном PHP-классе админки. Совпадение строки само по себе не считалось доказательством HTML-разметки: отдельно проверены генераторы метабоксов и конкретные HTML-атрибуты.

### Классы и ID, которые нельзя менять изолированно

1. **WordPress screen body classes** — `.b2bking_page_b2bking_*`. Это классы, которые WordPress формирует из page hook/screen ID. Они не являются обычными CSS-классами, которые Core выводит самостоятельно. Изменение menu/page slugs повлияет на hooks, проверки экранов и внешние расширения; селекторы оставлены.
2. **WordPress metabox IDs** — например, `b2bking_custom_role_settings_metabox`, `b2bking_custom_field_settings_metabox`, `b2bking_offer_details_metabox`, `b2bking_conversation_messaging_metabox`, `b2bking_group_users_metabox`, `b2bking_group_rules_metabox`, `b2bking_group_payment_shipping_metabox`, `b2bking_product_visibility_metabox`, `b2bking_product_dynamic_rules_metabox`. Подтверждено, что эти строки передаются первым аргументом в `add_meta_box()`; WordPress использует их для ID обёрток метабоксов. Переименование затронет WordPress DOM и потенциальные сторонние ссылки на metabox IDs. Пока сохраняются.
3. **Поля/панели с legacy ID и POST/storage именами** — `#b2bking_conversation_user_input`, `#b2bking_conversation_status_select`, `#b2bking_conversation_start_message`, `#b2bking_conversation_admin_new_message`, `#b2bking_product`, `#b2bking_user_shipping_payment_methods_override` и динамические ID методов доставки/оплаты. Они связаны с именами полей, обработчиками POST, WooCommerce product panel или сохранением user/post meta. Односторонняя замена ID может нарушить сохранение данных или интеграции. Оставлены.
4. **WordPress/WooCommerce-generated и потенциально внешние selectors** — например, `#b2bking_user`, а также оставшиеся селекторы, для которых в проверенном PHP нет явного генератора. Отсутствие совпадения в одном PHP-файле не доказывает, что элемент не создаётся динамически, другим компонентом или Premium-расширением. Не переименовывать до обнаружения фактического источника.

### Решение по этому этапу

- Не выполнялись массовые замены по префиксу `b2bking`.
- Не менялись WordPress page/CPT slugs, metabox IDs, поля POST, ключи meta/options, динамические IDs и возможные Premium hooks.
- Селекторы без подтверждённого локального генератора оставлены до трассировки источника.
- Ранее переведённые на CodeMatrix DOM-контейнеры и селекторы остаются без изменений.
- Физические имена файлов не менялись.

**Итог:** в пределах проверенных CSS/PHP/JS связей не найдено безопасного набора оставшихся legacy-селекторов, который можно переименовать без риска изменить WordPress/WooCommerce DOM API или внешний контракт. На этом подэтапе исправления кода не требуются. Следующий шаг — проверить оставшиеся JS- и CSS-файлы репозитория на дополнительные legacy selectors и проверить связи динамических компонентов, не ограничиваясь двумя административными таблицами стилей.


## 412. Расширение проверки на остальные собственные CSS/JS assets

**Дата:** 2026-12-03  
**Ветка:** `main`  
**Статус:** статический аудит выполнен; код не менялся.

Проверены дополнительные собственные assets:

| Файл | Найдено legacy-селекторов/токенов | Результат трассировки |
|---|---:|---|
| `admin/assets/css/adminstyle.css` | 30 | Селекторы настроек/инструментов; подтверждённый генератор всех этих классов в просмотренных PHP-файлах не найден. Не переименовывать без проверки динамической разметки и Premium-интеграций |
| `includes/assets/css/style.css` | 152 | Стили frontend-компонентов: Request Quote, My Account offers/conversations, Bulk Order, registration/VAT. Генераторы этих классов в текущих проверенных Core PHP-файлах не обнаружены. Нельзя считать селекторы неиспользуемыми только по отсутствию PHP-совпадений: возможны внешние/динамические шаблоны или Premium-часть |
| `admin/assets/js/admin.js` | 1 | Селектор `.b2bking_purchase_lists_language_setting`; локальный HTML-источник не подтверждён |
| `admin/assets/js/adminnotice.js` | 2 | `.b2bking_review_notice_button_permanent` и `.b2bking_groupsrules_howto_notice`; ранее проверены как потенциальные внешние/legacy notice contracts, оставлены |
| `admin/assets/js/common.js` | 0 | Legacy selectors/tokens с префиксом `b2bking` не найдены |
| `admin/assets/dashboard/chartist/chartist.min.css` | 0 | Сторонний Chartist asset; не содержит таких селекторов |

В дополнение к этому ранее проверены `admin/assets/css/adminglobal.css`, `admin/assets/dashboard/cssjs/dashboardstyle.min.css`, `admin/assets/js/adminglobal.js` и `admin/assets/dashboard/cssjs/dashboard.js` (см. предыдущий раздел).

### Решение

- Не менять frontend CSS selectors: в текущем наборе Core PHP нет подтверждённых генераторов основных групп разметки Request Quote / My Account / Bulk Order. Требуется отдельно найти фактические шаблоны/компоненты, которые создают эту разметку, прежде чем проводить согласованную миграцию.
- Не удалять и не переименовывать admin settings selectors без обнаружения их источника.
- Два notice selectors оставить как compatibility identifiers.
- Vendor JS/CSS библиотеки не переименовывать и не редактировать.
- Физические имена файлов сохранены; в этом этапе ни один asset не изменялся.

**Вывод:** оставшиеся CSS/JS legacy identifiers нельзя безопасно массово переименовать в рамках текущего Core-only источника. Для frontend-группы следующий полезный шаг — проверить, не вынесены ли генераторы разметки в подключаемый Premium/внешний компонент, и сопоставить это с исходной версией B2BKing, на базе которой строился плагин. Пока это не установлено, сохранение селекторов — безопасное решение.


## 413. Трассировка оставшихся CSS-селекторов по всем PHP и собственным JS-файлам

**Дата:** 2026-12-03  
**Ветка:** `main`  
**Статус:** статическая трассировка завершена; CSS и JS не изменялись.

### Объём проверки

Повторно извлечены уникальные селекторные токены с префиксом `b2bking` из двух собственных таблиц стилей:
- `admin/assets/css/adminstyle.css`;
- `includes/assets/css/style.css`.

Всего найдено **182 уникальных токена**. Каждый токен проверен на точное совпадение (границы идентификатора) во всех **23 PHP-файлах** текущего дерева `main` и в пяти собственных JS-файлах:
- `admin/assets/js/admin.js`;
- `admin/assets/js/adminglobal.js`;
- `admin/assets/js/adminnotice.js`;
- `admin/assets/js/common.js`;
- `admin/assets/dashboard/cssjs/dashboard.js`.

Vendor-библиотеки в проверку собственных JS-генераторов не включались.

### Подтверждённая динамическая связь

Единственный токен из проверенных CSS, найденный в собственном JS, — `b2bking_bulkorder_form_shortcode_button`:
- `admin/assets/js/adminglobal.js:885` динамически создаёт кнопку с `id="b2bking_bulkorder_form_shortcode_button"`;
- `admin/assets/js/adminglobal.js:3374` регистрирует обработчик клика по этому ID;
- `admin/assets/css/adminstyle.css:834` содержит CSS-правило для этого ID.

Это действующая внутренняя связь PHP/JS/CSS через динамически создаваемый DOM-элемент. ID оставлен без изменений. Отсутствие его в PHP-разметке ожидаемо: кнопку создаёт JavaScript.

### Остальные селекторы

- **181 из 182** токенов не найден в точном виде ни в одном из 23 PHP-файлов и пяти собственных JS-файлов.
- В эту группу входят frontend-селекторы Offers, Conversations, Bulk Order, Request Quote, Subaccounts, Purchase Lists, VAT/registration, а также оставшиеся admin settings selectors.
- Следовательно, текущий Core source не содержит подтверждённых локальных генераторов этих элементов. Возможные причины — Premium/внешняя разметка, динамическая генерация сторонним кодом или остаточные стили от исходной комплектации.
- Само отсутствие локального генератора не доказывает, что селектор не используется на рабочем сайте или в Premium-компоненте.

### Решение

1. Не переименовывать и не удалять 181 селектор без обнаружения фактических потребителей.
2. Не менять `#b2bking_bulkorder_form_shortcode_button`: его динамическое создание, обработчик и CSS согласованы.
3. Не редактировать содержимое или физические имена файлов в рамках этого этапа.
4. Следующий источник для проверки 181 оставшегося селектора — фактический Premium/внешний компонент либо исходная поставка, из которой были взяты эти CSS-файлы. В текущем репозитории отдельной ветки `source` нет; список веток содержит только `main`.

**Итог:** связи, которые можно подтвердить в текущем Core, классифицированы. Без исходников внешнего/Premium-компонента безопасных оснований для массового переименования оставшихся CSS-селекторов нет. Код не менялся; обновлён только этот аудит.


## 414. Сверка CSS с исходным импортом и исправление conversation selectors

**Дата:** 2026-12-03  
**Ветка:** `main`  
**Статус:** сверка исходника завершена; три CSS-селектора исправлены и статически перепроверены.

### Сравнение с исходной поставкой

В README зафиксирован исходный импорт B2BKing 5.2.80 — commit `3d3d75f8b823cc15cbeeb66975645260f895a052`. Проверена именно эта точка импорта, а не предположительная версия из внешнего источника.

В двух исходных CSS-файлах найдено 229 уникальных селекторных токенов с префиксом `b2bking`. Точное сопоставление с исходными PHP-файлами выявило 41 селектор, для которого в исходной поставке существовала локальная PHP-разметка. В текущем `main` эти 41 идентификатор переведены на CodeMatrix-имена в CSS и соответствующих генераторах PHP. Для регистрации ролей и admin-разметки проверены текущие PHP-источники; conversation markup проверен непосредственно в `admin/class-codematrix-b2b-admin.php`.

Оставшиеся CSS-only идентификаторы исходной поставки не следует автоматически считать ошибкой: значительная часть не имела локального генератора даже в импортированном Core и могла относиться к Premium/внешней части или остаточным стилям. Текущая отдельная проверка 182 оставшихся B2BKing-токенов и одного JS-generated ID описана в разделе 413.

### Найденный рассинхрон

В conversation markup текущий PHP-класс выводит:
- `id="codematrix-b2b-conversation-messages-container"`;
- `codematrix-b2b-conversation-message-self`;
- `codematrix-b2b-conversation-message-time`.

JavaScript в `admin/assets/js/adminglobal.js` также обращается к контейнеру через дефисное имя. Однако в `includes/assets/css/style.css` три селектора содержали подчёркивания:
- `#codematrix-b2b-conversation-messages_container`;
- `.codematrix-b2b-conversation-message_self`;
- `.codematrix-b2b-conversation-message_time`.

Из-за несовпадения разделителей эти правила не соответствовали DOM, который выводит PHP, и контейнеру, который ищет JS.

### Исправление

В `includes/assets/css/style.css` исправлены только три селектора:
- `#codematrix-b2b-conversation-messages_container` → `#codematrix-b2b-conversation-messages-container`;
- `.codematrix-b2b-conversation-message_self` → `.codematrix-b2b-conversation-message-self`;
- `.codematrix-b2b-conversation-message_time` → `.codematrix-b2b-conversation-message-time`.

Физическое имя CSS-файла, остальные правила и PHP/JS-код не менялись.

### Проверка после исправления

- Все 41 CodeMatrix-селектор, соответствующие исходным PHP-linked selectors, найдены в текущих CSS-файлах.
- Три исправленных conversation-селектора совпадают с именами, выводимыми PHP.
- JS selector для conversation messages совпадает с PHP ID контейнера.
- Остальные 181 B2BKing CSS-токен из текущего набора не получили подтверждённого локального генератора в Core PHP/JS; без Premium/внешнего источника их не переименовывать.
- PHP/JS lint и визуальная runtime-проверка в WordPress не выполнялись.

**Итог:** найденный рассинхрон CSS/DOM исправлен минимально. Никакие файлы не переименовывались; изменены только три селектора в одном CSS-файле и эта документация.


## 415. Групповое закрытие внутренней frontend naming migration

**Дата:** 2026-12-03. **Ветка:** `main`.

По итогам разделов 401–414 оставшиеся frontend-совпадения `b2bking` сгруппированы по характеру, а не рассматриваются как список обязательных переименований:

| Группа | Решение |
|---|---|
| Подтверждённые локальные PHP/JS/CSS/DOM-связки | Переведены на CodeMatrix-имена; найденный conversation CSS mismatch исправлен в разделе 414 |
| WordPress-generated screen classes, metabox IDs, CPT/page-derived identifiers | Сохранить как WordPress integration contracts |
| POST field names, storage-related IDs и динамические идентификаторы | Сохранить до отдельной миграции данных/контрактов |
| Script/style handles и generated style element IDs | Сохранить из-за WordPress dependency registry и JS consumers |
| Notice selectors без локального Core markup generator | Сохранить как возможные Premium/third-party contracts |
| CSS-only selectors без локального Core PHP/JS generator | Сохранить; не считать автоматически мёртвым кодом и не переименовывать без источника разметки |
| Vendor assets | Не редактировать и не переименовывать |

### Итоговое решение

В пределах доступного Core source безопасные подтверждённые frontend naming migrations выполнены. Оставшиеся `b2bking` selectors/handles/IDs относятся к WordPress-generated identifiers, данным/формам, совместимости либо неустановленным Premium/внешним потребителям. Массовая замена или удаление создавали бы риск регрессии без подтверждённого источника и тестового контура.

Дальнейшие изменения допускаются только пакетами с установленной связью producer → consumer и одновременным обновлением всех сторон. Сам факт наличия legacy-префикса не является основанием для изменения. Физические имена файлов в этом этапе не менялись.

**Статус frontend naming:** внутренний Core scope закрыт; оставшиеся identifiers перенесены в compatibility/external inventory. Это не означает, что runtime-проверки админки и frontend выполнены.
