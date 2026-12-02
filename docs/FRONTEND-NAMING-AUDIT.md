# Аудит связей CSS, разметки и JavaScript

**Ветка:** `main`  
**Основа:** исходник B2BKing 5.2.80 после переименования внутренних PHP-файлов.  
**Статус:** инвентаризация первого прохода; код не изменялся.

## 1. Главный вывод

CSS, PHP-разметка и JavaScript тесно связаны через классы, ID, data-атрибуты, селекторы, события и WordPress enqueue handles. Переименовывать их нужно совместно, компонент за компонентом.

В первом проходе обнаружены четыре основные зоны: глобальный интерфейс WordPress-админки, настройки плагина, dashboard/отчёты и публичный интерфейс WooCommerce.

## 2. Собственные и смешанные CSS-файлы

| Файл | Размер | Предварительная роль | Решение |
|---|---:|---|---|
| `admin/assets/css/adminglobal.css` | около 175 KB | Основные стили административной части: меню, страницы плагина, metabox, отчёты, CRM и прочие интерфейсы | Собственный файл; участвует в переименовании вместе с PHP-разметкой и JS |
| `admin/assets/css/adminstyle.css` | около 23 KB | Стили настроек, внутренних вкладок, форм и upgrade-страницы | Собственный файл; отдельная связка настроек |
| `includes/assets/css/style.css` | около 44 KB | Публичные интерфейсы: предложения, беседы, bulk order, registration, subaccounts и другие функции | Собственный файл; переименовывать только вместе с фактической разметкой/селекторами |
| `admin/assets/dashboard/cssjs/dashboardstyle.min.css` | около 470 KB | Смешанный собранный файл: стили dashboard и большой набор общих классов/иконок | Не выполнять массовую замену; сначала отделить собственные селекторы от встроенных библиотечных стилей |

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
| Уведомления JS | `b2bking_global_admin_notice_script` | `admin/assets/js/adminnotice.js` |
| CSS настроек | `b2bking_admin_style` | `admin/assets/css/adminstyle.css` |
| JS настроек | `b2bking_admin_script` | `admin/assets/js/admin.js` |
| Dashboard CSS | `b2bking_admin_dashboard` | `admin/assets/dashboard/cssjs/dashboardstyle.min.css` |
| Dashboard JS | `b2bking_admin_dashboard` | `admin/assets/dashboard/cssjs/dashboard.js` |
| Public CSS | `b2bking_main_style` | `includes/assets/css/style.css` |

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
| Публичный bulk order | `b2bking_bulkorder_form_container` | `style.css`, места генерации разметки уточнить | Средний |
| Регистрация и subaccounts | `b2bking_custom_registration_field`, `b2bking_subaccounts_container` | `style.css`, публичные hooks/templates — точные места ещё нужно проследить | Средний |
| Welcome screen | `b2bking-welcome-preview`, `b2bking-welcome-preview__...` | `welcome-page.php` со встроенным CSS | Низкий; отдельный автономный блок |

Группы с публичными CSS-селекторами пока отражают семейства стилей. Точные точки генерации всей соответствующей разметки ещё предстоит подтвердить, прежде чем менять их имена.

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
3. В `dashboardstyle.min.css` смешаны собственные и общие стили. Массовая замена в этом файле запрещена до выяснения происхождения каждого блока.
4. Имена enqueue handles и JS localized objects связаны с PHP. Их изменение требует одновременного обновления PHP-регистрации и всех JS-потребителей.
5. Не начинать с глобальной замены `b2bking` на `codematrix-b2b`: часть совпадений является WordPress API, vendor-кодом, CSS-классами библиотек или идентификаторами внешних расширений.

## 9. Предлагаемая первая связка

Для первого небольшого практического этапа предлагается экран настроек: `adminstyle.css` + `admin.js` + соответствующая разметка в `admin/class-codematrix-b2b-admin.php`.

Перед изменением нужно отдельно проследить, какие классы и ID экрана настроек реально используются в этих двух ресурсах и в PHP-разметке, а также исключить общие классы Semantic UI/WordPress. После этого можно утвердить узкую таблицу соответствий и сделать одну согласованную правку.
