# Third-party / vendor dependency audit

**Дата инвентаризации:** 2026-12-21  
**Ветка:** main  
**Назначение:** учёт vendored-библиотек, версий, областей загрузки, лицензий и известных security advisories. Это технический реестр, а не подтверждение полной лицензионной или security-сертификации продукта.

## Краткий итог

В репозитории есть несколько больших вручную vendored frontend-библиотек. Наиболее важные выводы этого прохода:

1. DataTables на публичной части сайта использовался только таблицей Purchase Lists, но загружался для всех авторизованных B2B-пользователей. Загрузка уже ограничена endpoint Purchase Lists и страницами с шорткодом [b2bking_purchaselists]; фильтр b2bking_load_datatables оставлен для интеграций.
2. Vendored Chartist 0.11.0 попадает в диапазон версий, затронутых CVE-2024-45435. Upstream changelog указывает исправление в 1.3.1. Это главный security-кандидат для планового обновления.
3. Vendored JSZip 3.1.3 попадает в диапазоны двух старых advisories. Более новый advisory CVE-2026-152875 затрагивает 3.8.0–3.10.2 и пока не указывает исправленную версию. Поэтому простое обновление до 3.10.2 не является безопасным завершённым решением.
4. DataTables Buttons, JSZip, pdfmake, Chartist и ряд остальных библиотек загружаются шире, чем требуют отдельные страницы. Дальнейшая оптимизация должна идти по одной библиотеке и с браузерной проверкой соответствующей функции.
5. Корневого package.json/package-lock.json или composer.lock в репозитории нет. Версии клиентских библиотек в основном зафиксированы заголовками самих vendored-файлов, а не централизованным lock-файлом.

## Инвентаризация

| Библиотека | Обнаруженная версия | Основные файлы | Использование / загрузка |
|---|---:|---|---|
| DataTables | 1.13.8 | includes/assets/lib/dataTables/jquery.dataTables.min.js и CSS | Публичная таблица Purchase Lists; административные таблицы Customers и других экранов |
| DataTables Buttons | 1.7.1 | dataTables.buttons.min.js, buttons.html5.min.js, buttons.print.min.js, buttons.colVis.min.js | Кнопки экспорта, печати и видимости колонок на B2BKing admin screens |
| JSZip | 3.1.3 | includes/assets/lib/dataTables/jszip.min.js | Зависимость HTML5 export Buttons; текущая интеграция экспортирует данные, прямого вызова loadAsync в wrapper не обнаружено |
| pdfmake | 0.2.8 | includes/assets/lib/pdfmake/pdfmake.min.js | PDF-экспорт в административной части и PDF-функции Offers |
| pdfmake VFS fonts | Версия связана с pdfmake 0.2.8 | vfs_fonts.js, vfs_fonts_japanese.js, vfs_fonts_thai.js | Основной Roboto VFS; отдельные японский/тайский bundles подключаются по языковой настройке |
| Popper | 2.11.7 | includes/assets/lib/popper/popper.min.js | Общие подсказки и позиционирование в административной части |
| Tippy | Не указана в заголовке файла | includes/assets/lib/popper/tippy.min.js | Общие admin tooltips; в этом проходе точная версия по bundle header не установлена |
| Select2 | 4.0.13 | includes/assets/lib/select2/select2.min.js, CSS | Admin UI, кроме экрана совместимости с Welaunch Single Variations; на frontend для WooCommerce country/state используется штатный SelectWoo |
| Semantic UI | 2.4.1 | includes/assets/lib/semantic/semantic.min.js, CSS | Страница B2BKing Tools и top-level admin interface |
| SweetAlert2 | 11.7.20 | includes/assets/lib/sweetalert/sweetalert2.all.min.js | Общие admin confirmations/alerts; загрузка пропускается на отдельных несовместимых экранах |
| Chartist | 0.11.0 | admin/assets/dashboard/chartist/chartist.min.js, CSS | Dashboard/Reports charts; CSS остаётся enqueue на B2BKing admin screens для AJAX-переходов, core JS загружается только при прямом открытии Dashboard/Reports или лениво по AJAX |
| chartist-plugin-tooltip | 0.0.17 | admin/assets/dashboard/chartist/chartist-plugin-tooltip.min.js | Tooltip-плагин для Chartist Dashboard/Reports |
| Plugin Update Checker | Namespace v5p0; точный patch version не зафиксирован | includes/assets/lib/plugin-update-checker/Puc/v5p0/ | Vendored MIT library. composer.json указывает PHP >=5.6.20, ext-json и autoload load-v5p0.php; явных ссылок на loader/factory в основных entrypoints и текущем code search не найдено. Рассматривать как неиспользуемый кандидат, но не удалять до отдельной проверки динамических загрузчиков и релизного update flow. |

### Шрифты и внешние ресурсы

| Ресурс | Расположение / источник | Примечание |
|---|---|---|
| Roboto | includes/assets/fonts/Roboto/ | Локальные WOFF2-файлы |
| DM Sans | includes/assets/fonts/dmsans/ | Локальные WOFF2-файлы; используется bulk-order UI |
| Material Design Iconic Font | admin/assets/dashboard/cssjs/icons/material-design-iconic-font/fonts/ | Два семейства font-файлов присутствуют; отдельный license file в этой папке не найден — проверить перед дистрибуцией |
| Nunito Sans | В admin/assets/dashboard/cssjs/dashboardstyle.min.css есть URL fonts.gstatic.com | Это внешний сетевой запрос к Google Fonts; рассмотреть self-hosting после проверки лицензии и визуальной совместимости |

## Области загрузки и возможности оптимизации

### Уже сделано: DataTables на frontend

До изменения public/class-b2bking-public.php вызывал wp_enqueue_script('dataTables', ...) для каждого залогиненного B2B-пользователя (если фильтр не отключал загрузку), даже если на странице не было таблицы.

Теперь библиотека загружается по умолчанию только:
- на WooCommerce My Account endpoint, заданном b2bking_purchaselists_endpoint_setting;
- на странице, содержимое которой содержит [b2bking_purchaselists].

Фильтр b2bking_load_datatables сохранён: сторонняя интеграция может принудительно включить библиотеку или отключить её. Browser acceptance проверяет обычную публичную страницу без DataTables и страницу Purchase Lists с реально инициализированной таблицей.

**CI для этого изменения:**
- Static run [#50803733117](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50803733117) — success на PHP 8.2, 8.3, 8.4, 8.5.
- Runtime run [#50803726962](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50803726962), attempt 2 — PHP 8.2 и 8.5 success, оба job 28/28 шагов. Browser suite: 43/43 на PHP 8.2 и 43/43 на PHP 8.5; DataTables scenario test 21/43 прошёл в обеих матрицах. Первый PHP 8.2 attempt имел отдельный timing failure в Group Rules; rerun failed job passed.

### Следующие кандидаты на сужение загрузки

- **Chartist + tooltip:** Chartist CSS подключается только на Dashboard/Reports, но JS и tooltip сейчас enqueue-ятся в более широком условии B2BKing admin screen. Фактические Chartist.Line вызовы в admin/assets/js/adminglobal.js относятся к Dashboard/Reports. Следующий безопасный проход — сузить оба script handles до тех же экранов, что и stylesheet, и проверить Dashboard/Reports charts.
- **DataTables Buttons / JSZip / pdfmake:** сейчас несколько export dependencies подключаются для B2BKing admin screens шире, чем подтверждённые места их использования. Перед сужением нужно составить карту таблиц и экспорт-кнопок (Customers, admin purchase lists и другие экраны), затем тестировать каждый экран и формат экспорта.
- **Semantic UI:** ограничить существующей областью Tools/top-level admin; при изменениях не переносить её в общую admin-зависимость.
- **Tippy / Popper / SweetAlert2 / Select2:** в этом проходе не менялись; требуется отдельная карта вызовов и конфликтов с WooCommerce/WP Core before any removal or version update.

### Уже сделано: Chartist admin JavaScript lazy loading

Раньше Chartist core и tooltip plugin enqueue-ились на всех B2BKing admin screens. В собственном adminglobal.js Chartist.Line используется только на Dashboard/Reports.

Теперь:
- На прямом открытии Dashboard/Reports Chartist и tooltip остаются штатными WordPress script handles с dependency-цепочкой.
- На обычных B2BKing admin screens Chartist JavaScript/tooltip не enqueue-ятся.
- При AJAX-переходе Settings → Dashboard/Reports adminglobal.js последовательно загружает core и tooltip, проверяет globals и только затем запускает chart initialization / reports data request.
- Chartist CSS намеренно остаётся доступным на B2BKing admin screens, чтобы AJAX-вставленный график имел стили до отрисовки.

Browser acceptance проверяет отсутствие Chartist на Settings, ленивую загрузку после AJAX-перехода и реальное появление SVG-графика. Прямые Dashboard/Reports tests также остаются включены.

**CI:**
- Static [#50807976994](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50807976994) — success на PHP 8.2, 8.3, 8.4, 8.5.
- Runtime [#50807968300](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50807968300) — success на PHP 8.2 и 8.5; 28/28 шагов в каждом job.
- Playwright 44/44 на PHP 8.2 и 44/44 на PHP 8.5, включая AJAX Chartist lazy-load test.
- Эта оптимизация уменьшает обычный JS payload и область загрузки, но не обновляет Chartist 0.11.0 и не устраняет CVE-2024-45435.
- Локальная Herd/manual admin-приёмка не выполнялась.

## Security triage

### Chartist 0.11.0 — приоритетное обновление

CVE-2024-45435 описывает prototype pollution в extend и затрагивает Chartist 1.0.0–1.3.0. В bundle проекта находится Chartist 0.11.0, то есть версия попадает в опубликованный affected range. Upstream changelog отмечает исправление в 1.3.1; Snyk также указывает upgrade path 1.3.1 или выше.

- [CVE-2024-45435 — NVD data mirror](https://avd.aquasec.com/nvd/2024/cve-2024-45435/)
- [Chartist changelog: fix in 1.3.1](https://github.com/chartist-js/chartist/blob/main/CHANGELOG.md)
- [Chartist upstream issue #1427 / fix #1433](https://github.com/chartist-js/chartist/issues/1427)
- [Snyk advisory](https://security.snyk.io/vuln/SNYK-JS-CHARTIST-7850459)

**Вывод:** запланировать upgrade до версии не ниже 1.3.1 с проверкой старого tooltip plugin 0.0.17 и графиков Dashboard/Reports. Факт попадания версии в affected range подтверждён; отдельная эксплуатационная проверка в текущей интеграции не выполнялась.

### JSZip 3.1.3 — обновлять не вслепую

Для 3.1.3 релевантны два старых advisory:
- CVE-2021-23413: prototype pollution в JSZip до 3.7.0.
- CVE-2022-48285: Directory Traversal в loadAsync до 3.8.0.

Источники:
- [NVD: JSZip 3.1.3 version search](https://nvd.nist.gov/vuln/search?cpeFilterMode=cpe&cpeName=cpe%3A2.3%3Aa%3Ajszip_project%3Ajszip%3A3.1.3%3A%2A%3A%2A%3A%2A%3A%2A%3Anode.js%3A%2A%3A%2A&resultType=records)
- [CVE-2021-23413 advisory](https://github.com/advisories/GHSA-jg8v-48h5-wgxg)

Новый advisory CVE-2026-152875 указывает path traversal в JSZip 3.8.0–3.10.2 через loadAsync; в публикации пока не указана patched version:
- [GitHub Advisory CVE-2026-152875](https://github.com/advisories/GHSA-j83x-g55v-wv2r)
- [Red Hat Bugzilla CVE-2026-152875](https://bugzilla.redhat.com/show_bug.cgi?id=2601147)

Текущая DataTables HTML5 export integration использует JSZip для генерации export archive; прямых вызовов loadAsync в связанном wrapper не найдено. Это уменьшает прямую применимость path-traversal advisory к проверенной интеграции, но не отменяет того, что версия 3.1.3 попадает в старые advisory ranges.

**Вывод:** не подменять библиотеку автоматически на 3.10.2. Перед обновлением определить доступную версию с исправлением всех релевантных advisory, сверить её с DataTables Buttons и покрыть XLSX/CSV/PDF export acceptance. До этого считать JSZip зависимостью с открытым security debt.

### Прочие версии

- **pdfmake 0.2.8:** CVE-2026-155673 в этом проходе перечисляет диапазон 0.3.8–0.3.16; текущий 0.2.8 не входит в указанный диапазон. Это не означает отсутствия любых других уязвимостей.
- **Semantic UI 2.4.1:** upstream release 2.5.0 датирован 2022-10-06. Обновление можно рассматривать отдельно, с проверкой B2BKing Tools UI.
  - [Semantic UI releases](https://github.com/Semantic-Org/Semantic-UI/releases)
- **DataTables 1.13.8 / Buttons 1.7.1 / Select2 4.0.13 / SweetAlert2 11.7.20 / Popper 2.11.7:** версии зафиксированы по файлам проекта; отдельная полная CVE-проверка всего набора в этом проходе не выполнена.

## Лицензирование: что найдено в репозитории

Наличие license headers/files зафиксировано, но это не заменяет проверку полноты уведомлений в итоговом дистрибутиве.

- DataTables: includes/assets/lib/dataTables/license.txt.
- DataTables Buttons: headers ссылаются на datatables.net/license; HTML5 bundle указывает FileSaver.js 1.3.3 и MIT notice.
- JSZip: header указывает dual license MIT / GPLv3.
- pdfmake: header указывает MIT.
- Popper: header указывает MIT.
- Select2: header указывает на upstream LICENSE.md.
- Semantic UI: includes/assets/lib/semantic/LICENSE.md (MIT).
- SweetAlert2: header указывает MIT.
- Chartist: header указывает WTFPL или MIT; tooltip plugin указывает WTFPL.
- Plugin Update Checker: includes/assets/lib/plugin-update-checker/license.txt (MIT).
- PDF fonts: Sarabun и Noto Sans JP содержат OFL license texts в includes/assets/lib/pdfmake/fonts/.
- Material Design Iconic Font: бинарные font files найдены, но отдельное лицензионное уведомление в соответствующей папке не обнаружено.

## Следующие действия

1. Обновить Chartist до patched 1.3.1+ отдельным проходом: подготовить production distribution из официального upstream source, проверить совместимость vendored tooltip plugin и покрыть Dashboard/Reports на PHP 8.2/8.5. Не считать lazy-load заменой исправления CVE.
2. Для JSZip определить исправленный release, учитывающий CVE-2026-152875; обновлять только вместе с Buttons/XLSX export acceptance.
3. Сузить DataTables Buttons / JSZip / pdfmake к реально используемым admin surfaces после карты таблиц и export actions.
4. Рассмотреть Semantic UI 2.5.0 с проверкой B2BKing Tools UI.
5. Дособрать лицензионный реестр для Material Design Iconic Font и проверить self-hosting DM Sans/Roboto/Nunito Sans.
6. Проверить необходимость Plugin Update Checker loader: vendored tree существует, но явных ссылок из основных entrypoints/code search в текущей ревизии не найдено. Не удалять до полной проверки dynamic loading и update path.

**Ограничения этого прохода:** версии и места загрузки сверены по GitHub-файлам репозитория; локальная проверка Herd, полный software composition analysis всех vendor-файлов и ручная проверка каждого export flow не выполнялись.
