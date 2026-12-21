# Third-party / vendor dependency audit

**Дата инвентаризации:** 2026-12-21  
**Ветка:** main  
**Назначение:** учёт vendored-библиотек, версий, областей загрузки, лицензий и известных security advisories. Это технический реестр, а не подтверждение полной лицензионной или security-сертификации продукта.

## Краткий итог

В репозитории есть несколько больших вручную vendored frontend-библиотек. Наиболее важные выводы этого прохода:

1. DataTables на публичной части сайта использовался только таблицей Purchase Lists, но загружался для всех авторизованных B2B-пользователей. Загрузка уже ограничена endpoint Purchase Lists и страницами с шорткодом [b2bking_purchaselists]; фильтр b2bking_load_datatables оставлен для интеграций.
2. Vendored Chartist 0.11.0 содержит точечный backport upstream prototype guard для CVE-2024-45435; браузерные регрессионные тесты подтверждают блокировку __proto__ и constructor.prototype payloads. Upstream version number остаётся 0.11.0, поэтому SBOM может продолжать отмечать старую версию; переход на 1.x/2.x требует отдельной проверки legacy tooltip plugin.
3. Vendored JSZip 3.1.3 остаётся в составе дистрибутива, но исключён из штатной загрузки: built-in Customers/Reports exports используют CSV/PDF, не XLSX. Загрузка JSZip оставлена opt-in через filter b2bking_load_jszip. CVE-2026-152875 затрагивает loadAsync в 3.8.0–3.10.2; собственная интеграция использует generateAsync, а вызовов loadAsync не найдено. Старые advisory для 3.1.3 остаются security debt, если интеграция явно включает JSZip.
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
| Chartist | 0.11.0 + local CVE-2024-45435 guard backport | admin/assets/dashboard/chartist/chartist.min.js, CSS | Dashboard/Reports charts; local backport защищает recursive extend merge; CSS остаётся доступен для AJAX-переходов, core JS загружается только на Dashboard/Reports и лениво по AJAX |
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

### Уже сделано: local backport guard для CVE-2024-45435

Vendored bundle остаётся Chartist 0.11.0, но vulnerable recursive merge в Chartist.extend() получил backport официального upstream guard из commit 5a24b933d2ab4a97c30a24e9fa1da21c9c8083f1:
- перед merge определяется Object.getPrototypeOf(target);
- ключи, присутствующие в prototype chain target, пропускаются;
- проверка в браузере подтверждает, что JSON payloads с __proto__ и constructor.prototype не создают свойств в Object.prototype.

Это targeted backport конкретного исправления CVE-2024-45435, а не переход на новую версию Chartist и не полный SCA.

**CI:**
- Static [#50811725744](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50811725744) — success на PHP 8.2, 8.3, 8.4, 8.5.
- Runtime [#50811714817](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50811714817) — success на PHP 8.2 и 8.5; 28/28 шагов в каждом job.
- Playwright 45/45 на PHP 8.2 и 45/45 на PHP 8.5, включая оба prototype-pollution payloads и Dashboard/Reports lazy-load tests.

**Оставшееся ограничение:** Chartist 0.11.0 и tooltip plugin 0.0.17 сохранены из-за legacy API (new Chartist.Line) и старой plugin integration. Полноценную миграцию на Chartist 1.x/2.x следует проводить отдельно с совместимым tooltip adapter, Dashboard/Reports acceptance и экспортом всех графиков. Local CVE guard не является обновлением версии или гарантией отсутствия других уязвимостей.

## Security triage

### Chartist 0.11.0 — локальный security backport; major upgrade отдельно

CVE-2024-45435 описывает prototype pollution в `extend` и затрагивает upstream Chartist 1.0.0–1.3.0. В vendored bundle проекта сохранена версия 0.11.0; в неё вручную внесён targeted backport upstream исправления из commit `5a24b933d2ab4a97c30a24e9fa1da21c9c8083f1`.

Backport получает `Object.getPrototypeOf(target)` перед копированием свойств и пропускает source keys, присутствующие в target prototype. Это тот же основной guard, который добавлен в upstream 1.3.1. Static CI проверяет наличие самого guard и маркера backport. Browser acceptance на реальном Dashboard передаёт JSON-derived `__proto__` и `constructor.prototype` payloads в `Chartist.extend`, затем проверяет, что `Object.prototype` не изменился и legacy API `Chartist.Line` остался доступен.

**Результат:** известный vulnerable merge path закрыт targeted backport и воспроизводимой browser regression. Это не означает обновления официальной версии, полного security-аудита Chartist или отсутствия иных уязвимостей; scanners, ориентированные только на version string 0.11.0, могут продолжить показывать устаревший advisory. Upstream changelog указывает на исправление в 1.3.1.

- [CVE-2024-45435 — NVD data mirror](https://avd.aquasec.com/nvd/2024/cve-2024-45435/)
- [Upstream Chartist 1.3.1 changelog](https://github.com/chartist-js/chartist/blob/v1.3.1/CHANGELOG.md)
- [Upstream fix commit #1433](https://github.com/chartist-js/chartist/commit/5a24b933d2ab4a97c30a24e9fa1da21c9c8083f1)
- [Chartist v2 compatibility notes](https://github.com/chartist-js/chartist/blob/main/apps/docs/src/content/docs/coming-from-1x.mdx)

**Следующий шаг:** не выполнять безусловный upgrade поверх рабочего backport. Планировать отдельную migration на поддерживаемую upstream-версию с явным решением по legacy `chartist-plugin-tooltip 0.0.17`, сохранением `Chartist.Line` contract и визуальными browser tests Dashboard/Reports.

**Validation:**
- Static CI [#50811725744](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50811725744) passed on PHP 8.2, 8.3, 8.4 and 8.5.
- Runtime CI [#50811714817](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50811714817) passed on PHP 8.2 and 8.5; both jobs passed all 28 steps.
- Playwright: 45/45 passed on PHP 8.2 and 45/45 on PHP 8.5, including both prototype-pollution regression payloads and legacy `Chartist.Line` API assertions.
- No local Herd/manual admin acceptance was performed in this pass.

### JSZip 3.1.3 — removed from default runtime loading

JSZip 3.1.3 попадает в два прежних advisory:
- CVE-2021-23413: prototype pollution в JSZip до 3.7.0.
- CVE-2022-48285: Directory Traversal в loadAsync до 3.8.0.

Источники:
- [NVD: JSZip 3.1.3 version search](https://nvd.nist.gov/vuln/search?cpeFilterMode=cpe&cpeName=cpe%3A2.3%3Aa%3Ajszip_project%3Ajszip%3A3.1.3%3A%2A%3A%2A%3A%2A%3A%2A%3Anode.js%3A%2A%3A%2A&resultType=records)
- [CVE-2021-23413 advisory](https://github.com/advisories/GHSA-jg8v-48h5-wgxg)
- [CVE-2022-48285 advisory](https://github.com/advisories/GHSA-36fh-84j7-cv5h)

Новый advisory CVE-2026-152875 опубликован 2026-12-15. Он описывает path traversal в loadAsync для JSZip 3.8.0–3.10.2; GitHub Advisory Database пока не указывает patched version:
- [GitHub Advisory CVE-2026-152875](https://github.com/advisories/GHSA-j83x-g55v-wv2r)
- [JSZip changelog](https://stuk.github.io/jszip/CHANGES.html)

**Фактическая интеграция проверена:**
- В собственных DataTables-конфигурациях есть только csvHtml5 и pdfHtml5; ни Customers, ни Reports не конфигурируют excelHtml5.
- Vendored DataTables Buttons HTML5 bundle обращается к JSZip только внутри excelHtml5 action; там вызывает new JSZip(), добавляет фиксированные XLSX workbook paths через file/folder и вызывает generateAsync.
- Прямых вызовов loadAsync и чтения пользовательских ZIP-файлов в собственном проектном коде не найдено.
- XLSX workbook path values в штатном Buttons action — константы; значения таблицы передаются как workbook cell content, а не имена ZIP entries.

**Принятое изменение:**
- JSZip больше не enqueue-ится штатно ни на одной B2BKing admin page.
- DataTables HTML5 Buttons handle не зависит от JSZip для CSV/PDF; зависимость добавляется только если сторонняя интеграция включает filter b2bking_load_jszip.
- Файл JSZip 3.1.3 пока сохранён в дистрибутиве для совместимости с opt-in integrations; он не удалён и не объявляется обновлённым.
- Новый browser test проверяет, что Customers table не загружает JSZip, а CSV/PDF файлы по-прежнему скачиваются.

**Risk conclusion:** собственные штатные CSV/PDF сценарии не вызывают JSZip и не попадают в описанный loadAsync path. Тем не менее vendored 3.1.3 остаётся устаревшим; integrations, которые opt in filter для XLSX, должны учитывать старые advisory. Не заменять автоматически на 3.10.2: advisory CVE-2026-152875 затрагивает именно диапазон 3.8.0–3.10.2 и patched release пока не указан. Удаление файла или обновление выполняется отдельно после решения по compatibility/API и расширения export acceptance.

**Validation:**
- Static CI [#50817115891](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50817115891) passed on PHP 8.2, 8.3, 8.4 and 8.5; regression covers both admin enqueue methods and verifies the opt-in dependency contract.
- Runtime CI [#50817116080](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50817116080) passed on PHP 8.2 and 8.5; both jobs passed all 28 steps.
- Playwright browser suite: 46/46 passed on PHP 8.2 and 46/46 passed on PHP 8.5. Test 22/46 confirms JSZip is not requested on the built-in Customers page, the JSZip global is absent, and CSV/PDF exports still trigger browser downloads.
- The opt-in=true path is retained by filter and covered statically; a third-party integration enabling XLSX has not been separately exercised in Runtime CI.
- No local Herd/manual export acceptance was performed in this pass.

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

1. Спланировать полноценную миграцию Chartist 0.11.0 на актуальную API-совместимую версию только вместе с adapter для legacy new Chartist.Line / tooltip plugin 0.0.17 и Dashboard/Reports acceptance. Targeted CVE-2024-45435 guard backport уже внесён и протестирован; не считать его полной миграцией или полным SCA.
2. Для JSZip определить исправленный release, учитывающий CVE-2026-152875; обновлять только вместе с Buttons/XLSX export acceptance.
3. Сузить DataTables Buttons / JSZip / pdfmake к реально используемым admin surfaces после карты таблиц и export actions.
4. Рассмотреть Semantic UI 2.5.0 с проверкой B2BKing Tools UI.
5. Дособрать лицензионный реестр для Material Design Iconic Font и проверить self-hosting DM Sans/Roboto/Nunito Sans.
6. Проверить необходимость Plugin Update Checker loader: vendored tree существует, но явных ссылок из основных entrypoints/code search в текущей ревизии не найдено. Не удалять до полной проверки dynamic loading и update path.

**Ограничения этого прохода:** версии и места загрузки сверены по GitHub-файлам репозитория; локальная проверка Herd, полный software composition analysis всех vendor-файлов и ручная проверка каждого export flow не выполнялись.
