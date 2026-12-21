# Admin export assets — usage audit

**Дата:** 2026-12-21  
**Ветка:** main  
**Базовый commit:** febfa74b8d8f1ce14c4cefff41563e45c1dff1b9  
**Статус:** scoped loading implemented; automated regression added; CI result pending.

## Цель

Проверить фактические места использования DataTables Buttons и pdfmake перед сужением их загрузки. Не удалять vendored libraries и не менять поведение сторонних интеграций без отдельной проверки.

## Подтверждённые штатные точки использования

| Экран / сценарий | Собственный код | Использование |
|---|---|---|
| B2BKing → Customers | `admin/assets/js/adminglobal.js`, инициализации `#b2bking_admin_customers_table` (около строк 751 и 804) | DataTables; HTML5 CSV и PDF export; PDF использует pdfmake/VFS |
| B2BKing → Reports | `admin/assets/js/adminglobal.js`, `#b2bking_admin_reports_export_table` (около строки 2051) | DataTables; HTML5 CSV и PDF export |
| Редактирование B2BKing Offer | `admin/assets/js/adminglobal.js`, генерация Offer PDF (около строк 2746–2859) | pdfmake для скачивания PDF и получения base64-вложения |
| CRM Hub на профиле пользователя | общий `adminglobal.js` | CRM UI; это не подтверждённая точка использования DataTables Buttons/pdfmake |

## Текущая загрузка

В `admin/class-b2bking-admin.php::load_global_admin_resources($hook)` DataTables assets, Buttons extensions, pdfmake и VFS теперь подключаются на Customers/Reports. Редактор Offer отдельно получает только pdfmake/VFS через существующую точечную загрузку. На остальных экранах export dependencies не запрашиваются по умолчанию.

`load_customers_resources($hook)` сохраняет собственную загрузку ресурсов Customers. Повторные enqueue в общем методе безопасны благодаря WordPress script/style handles.

Offer editor отдельно получает pdfmake/VFS при открытии `post.php` для post type `b2bking_offer`.

В собственных admin JS-файлах:
- `adminglobal.js` содержит две группы DataTables export actions для Customers и Reports; штатные форматы — только `csvHtml5` и `pdfHtml5`.
- Offer PDF использует `pdfMake.createPdf()`.
- `admin.js`, `common.js` и `adminnotice.js` не содержат найденных инициализаций DataTables или вызовов pdfmake.
- Встроенные конфигурации `print`, `colvis` и `excelHtml5` в проверенных собственных admin JS не обнаружены. Наличие handles само по себе не доказывает, что их можно удалить: внешние расширения могут на них опираться.

## Предлагаемая граница оптимизации

1. DataTables core, Buttons core, HTML5 Buttons, Print и ColVis оставить на Customers и Reports — до отдельного решения о совместимости внешних расширений.
2. pdfmake и VFS оставить на Customers, Reports и редакторе B2BKing Offer.
3. На остальных B2BKing admin screens не загружать эти export dependencies по умолчанию.
4. Для интеграций предусмотрен filter `b2bking_load_admin_export_assets` (аргументы: default, hook, признак B2BKing admin screen, post type); по умолчанию он включён только на Customers/Reports. Не менять существующий `b2bking_load_jszip` contract.
5. Не удалять DataTables, Buttons, pdfmake или их vendor-файлы в рамках оптимизации загрузки.

Изменение реализовано в `load_global_admin_resources($hook)`. Browser regression проверяет отсутствие DataTables/pdfmake на Settings; полный CI и локальная Herd-приёмка должны быть подтверждены отдельно.

## Обязательная приёмка до/после изменения

- Settings и прочие экраны без таблиц: export assets не запрашиваются.
- Customers: таблица инициализируется; CSV и PDF скачиваются; PDF использует настроенный шрифт.
- Reports: CSV/PDF экспорт работает после прямого открытия и AJAX-перехода на Reports.
- Offer editor: PDF скачивается, а отправка Offer с PDF-вложением продолжает работать.
- JSZip остаётся незагруженным для штатных CSV/PDF; opt-in для XLSX-расширений сохраняется.
- CRM Hub на user-edit/profile не получает export assets только из-за загрузки общего скрипта.
- Static CI, Runtime CI и browser suite проходят на поддерживаемой матрице.

## Ограничения аудита

Проверены основные admin PHP loader и собственные admin JS-файлы. Это не полная гарантия совместимости со сторонними плагинами, которые могут подключаться к B2BKing hooks и использовать публичные script handles. Перед реализацией нужно проверить регистрацию hooks и существующие enqueue regression tests. Локальная Herd-приёмка в этом проходе не выполнялась.
