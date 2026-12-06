# Карта административной архитектуры B2BKing Core / PRO

**Назначение:** определить, какая часть административного интерфейса принадлежит Core, какая реализована в PRO, какие механизмы связаны между ними и что должно остаться внутри самостоятельного CodeMatrix B2B.

**Область проверки:** исходные ветки `reference-core` (Core 5.2.80), `reference-pro` (PRO 5.7.00) и текущая `main`.

**Статус:** архитектурная карта остаётся статическим аудитом. Bootstrap и отдельные интеграционные сценарии проверяются в WordPress/WooCommerce Runtime CI; полная загрузка Admin screens, browser assets и пользовательские действия в административном интерфейсе ещё не прошли ручную приёмку.

## 1. Главный вывод

Гипотеза «PRO получает весь интерфейс из Core» не подтверждается в буквальном смысле.

В PRO есть собственные:
- центральный класс `B2bking`;
- административный класс `B2bking_Admin`;
- класс настроек `B2bking_Settings`;
- регистрация главного меню и подменю;
- регистрация CPT и административных обработчиков;
- HTML административных страниц;
- загрузка собственных административных CSS/JS.

Core имеет параллельную реализацию на собственных классах:
- `B2bkingcore`;
- `B2bkingcore_Admin`;
- `B2bkingcore_Settings`.

Следовательно, Core не является единственным поставщиком PRO-интерфейса. Однако Core и PRO используют общую историческую модель интерфейса и функционально пересекающиеся компоненты. В оригинальном PRO наличие Core дополнительно использовалось как условие включения ряда административных сценариев и ресурсов.

**Практический вывод:** для самостоятельного CodeMatrix B2B недостаточно убрать установщик Core. Нужно удостовериться, что собственная административная подсистема PRO полностью загружается из файлов единого плагина и что все её меню, CPT, callbacks, ресурсы и AJAX-обработчики доступны без Core.

## 2. Два независимых bootstrap

| Элемент | Core 5.2.80 | PRO 5.7.00 | Текущий main |
|---|---|---|---|
| Главный файл | `b2bking.php` | `b2bking.php` | `b2bking.php` |
| Каталог плагина | `B2BKINGCORE_DIR` | `B2BKING_DIR`, `B2BKINGMAIN_DIR` | `B2BKING_DIR`, `B2BKINGMAIN_DIR` |
| Центральный класс | `B2bkingcore` | `B2bking` | `B2bking` |
| Admin-класс | `B2bkingcore_Admin` | `B2bking_Admin` | `B2bking_Admin` |
| Settings-класс | `B2bkingcore_Settings` | `B2bking_Settings` | `B2bking_Settings` |
| Собственный admin-файл | `admin/class-b2bking-admin.php` | `admin/class-b2bking-admin.php` | `admin/class-b2bking-admin.php` |
| Собственный settings-файл | `admin/class-b2bking-settings.php` | `admin/class-b2bking-settings.php` | `admin/class-b2bking-settings.php` |

### Core

В `reference-core/b2bking.php`:
1. объявляет `B2BKINGCORE_DIR` и `B2BKINGCORE_VERSION`;
2. подключает `includes/class-b2bking.php`;
3. запускает `B2bkingcore`, если PRO не обнаружен и Core не отмечен как уже подчинённый основной версии;
4. при совместной установке проверяет наличие класса `B2bking` и обновляет `b2bking_main_active`.

### PRO

В `reference-pro/b2bking.php`:
1. объявляет собственные константы и каталог `B2BKING_DIR`;
2. подключает собственную реализацию PRO;
3. запускает `B2bking`;
4. не наследуется от `B2bkingcore`.

В `reference-pro/includes/class-b2bking.php` административная часть загружается из каталога PRO: подключается `B2BKING_DIR . '/admin/class-b2bking-admin.php'`, создаётся экземпляр `B2bking_Admin`.

В текущем `main` сохранена эта схема: центральный класс загружает собственные `public/class-b2bking-dynamic-rules.php`, `public/class-b2bking-public.php` и административный класс из `B2BKING_DIR`.

## 3. Кто создаёт административное меню

### Core

В `reference-core/admin/class-b2bking-admin.php`:
- регистрирует собственные административные hooks;
- добавляет страницу настроек через `b2bking_settings_page()`;
- создаёт главное меню со slug `b2bkingcore`;
- создаёт подменю Core;
- использует `B2bkingcore_Settings` для регистрации и отображения настроек.

Часть Core CPT использует `show_in_menu => 'b2bkingcore'`. Это привязка к меню именно Core.

### PRO

В `reference-pro/admin/class-b2bking-admin.php`:
- регистрирует собственные административные hooks;
- создаёт главное меню со slug `b2bking`;
- регистрирует собственные подменю;
- создаёт административные страницы и их HTML;
- использует `B2bking_Settings`;
- загружает собственные административные ресурсы из каталога PRO.

CPT PRO привязаны к меню `b2bking`, а не `b2bkingcore`. Например, в PRO это видно в регистрациях:
- `b2bking_grule`;
- `b2bking_custom_role`;
- `b2bking_custom_field`;
- `b2bking_rule`;
- `b2bking_offer`;
- `b2bking_conversation`.

В текущем `main` эти регистрации также привязаны к `b2bking`.

**Вывод:** главное меню PRO, его страницы и CPT не должны требовать меню Core как своего родителя. Это собственная административная подсистема PRO.

## 4. Настройки и HTML интерфейса

| Компонент | Core | PRO / main |
|---|---|---|
| Регистрация настроек WordPress Settings API | `B2bkingcore_Settings` | `B2bking_Settings` |
| Отрисовка формы настроек | Core settings class | PRO settings class |
| Контейнер интерфейса | `b2bking_admin_wrapper` | `b2bking_admin_wrapper` |
| Внутреннее меню вкладок | реализовано в Core settings class | реализовано в PRO settings class |
| Источник PHP-разметки PRO | — | `B2BKING_DIR/admin/class-b2bking-settings.php` и методы `B2bking_Admin` |

Совпадение DOM-идентификаторов и CSS-классов не означает, что PRO загружает HTML из активного Core. В PRO есть собственная реализация отрисовки. Но общие идентификаторы, настройки, хуки и структура показывают историческое наследование/совместное развитие интерфейса.

## 5. CPT и административная инфраструктура

Административный класс — это не только меню. Он также регистрирует и обслуживает:
- типы записей B2BKing (группы, правила, предложения, диалоги, поля и роли);
- метабоксы и сохранение метаданных;
- колонки списков и сортировку;
- административные AJAX-действия;
- обработчики импорта/экспорта и пользовательских данных;
- уведомления и onboarding;
- страницы dashboard, customers, tools, reports и другие экраны.

В PRO эти сценарии реализованы в `B2bking_Admin`. В Core есть отдельный `B2bkingcore_Admin` с пересекающимся, но не идентичным набором функций.

Нельзя считать, что наличие одного файла с тем же именем в Core и PRO означает, что PRO вызывает именно Core-файл: классы и пути загрузки различаются.

## 6. Ресурсы интерфейса

В обоих исходниках присутствуют собственные методы загрузки административных ресурсов:
- `load_global_admin_resources()`;
- `load_admin_resources()`;
- `load_global_admin_notice_resource()`;
- дополнительные ресурсы отдельных экранов.

В PRO ресурсы подключаются из каталога PRO и версионируются через `B2BKING_VERSION`. В текущем `main` эти методы остаются в `B2bking_Admin`.

В исходном PRO некоторые административные ресурсы и сценарии были условно связаны с наличием `B2BKINGCORE_DIR`. Это могло приводить к тому, что без Core отдельные части интерфейса не запускались, несмотря на наличие собственного PHP-кода и файлов ресурсов в PRO.

После снятия этих условий в `main` необходимо проверять не только наличие файлов, но и корректность:
- hook registration;
- screen ID и проверок текущей страницы;
- URL ресурсов и относительных путей;
- JS-зависимостей и локализованных данных;
- AJAX actions, которые вызываются этими скриптами.

## 7. Что именно следует считать зависимостью от Core

| Тип связи | Пример | Решение для единого плагина |
|---|---|---|
| Загрузка чужого PHP-класса | подключение файла через `B2BKINGCORE_DIR` | заменить на собственный PRO-класс/путь, только если соответствие подтверждено |
| Маркер наличия Core | `defined('B2BKINGCORE_DIR')` | удалить как внешнее условие, если функция уже встроена и её зависимости доступны |
| Родительское меню Core | `show_in_menu => 'b2bkingcore'` | проверить; в PRO CPT должны быть привязаны к собственному меню `b2bking` |
| Условие загрузки admin CSS/JS | проверка Core перед enqueue | убедиться, что PRO resources загружаются на нужных экранах без Core |
| Core installer UI | страница установки, notice, AJAX installer | удалить: отдельный Core больше не устанавливается |
| Core-only административная функция | функция, которой нет в PRO | отдельно решить, нужна ли она продукту; не копировать автоматически |
| WooCommerce dependency | `WC_PLUGIN_FILE` и проверки WooCommerce | сохранить; это реальная внешняя зависимость продукта |

## 8. Что уже изменено в main

По текущему состоянию `main`:
- PRO bootstrap сохранён как основа;
- административный класс и settings class загружаются из `B2BKING_DIR`;
- главное меню PRO создаётся с собственным slug `b2bking`;
- CPT PRO привязаны к `b2bking`;
- Core installer flow и проверки `B2BKINGCORE_DIR` в проверенных first-party PHP-файлах удалены предыдущими implementation passes;
- WooCommerce guards сохранены;
- библиотека Plugin Update Checker сохранена, старый механизм обновлений PRO не возвращён.

Это подтверждает статическую самостоятельность административной структуры, но **не доказывает её runtime-работоспособность**.

## 9. Проверки, которые остаются обязательными

### 9.1. Меню и страницы
- В админке присутствует одно главное меню CodeMatrix B2B.
- Все ожидаемые подменю открываются без PHP fatal error.
- Нет ссылок на страницу-заглушку установки Core.
- CPT открываются из правильного меню.
- Dashboard, customers, tools, reports и settings отображаются.

### 9.2. Ресурсы
- CSS загружается на главном экране и внутренних экранах плагина.
- JS загружается без 404 и ошибок консоли.
- Все локализованные JS-объекты определены до использования.
- Нет ошибок вида `B2BKINGCORE_DIR undefined`, `B2BKINGCORE_VERSION undefined` или ссылок на Core URL.

### 9.3. Действия интерфейса
- Сохранение настроек работает.
- AJAX-операции административных страниц работают.
- Уведомления можно закрывать, состояние сохраняется.
- Метабоксы и списки CPT работают.
- Onboarding/welcome не требуют отдельного Core.
- Проверить страницы и действия при установленном WooCommerce и при временно отключённом WooCommerce.

### 9.4. Отдельная проверка исходной гипотезы
Для подтверждения того, какие элементы интерфейса действительно меняются при включении Core, можно сравнить в тестовой установке:
1. только Core;
2. PRO + Core;
3. текущий CodeMatrix B2B без Core.

Сравнивать нужно меню, список CPT, dashboard, settings, CSS/JS и сетевые/консольные ошибки. Не использовать production-сайт.

## 10. Файлы для дальнейшего аудита

| Ветка | Файл | Роль |
|---|---|---|
| `reference-core` | `b2bking.php` | Core bootstrap |
| `reference-core` | `includes/class-b2bking.php` | Core central loader |
| `reference-core` | `admin/class-b2bking-admin.php` | Core menu, CPT, callbacks, resources |
| `reference-core` | `admin/class-b2bking-settings.php` | Core settings UI |
| `reference-pro` | `b2bking.php` | PRO bootstrap |
| `reference-pro` | `includes/class-b2bking.php` | PRO central loader |
| `reference-pro` | `admin/class-b2bking-admin.php` | PRO menu, CPT, callbacks, resources |
| `reference-pro` | `admin/class-b2bking-settings.php` | PRO settings UI |
| `main` | те же пути PRO | текущая реализация CodeMatrix B2B |

## 11. Ограничения и следующий этап

- Не менять нейминг и внутренние идентификаторы в рамках этой карты.
- Не копировать Core admin/settings classes в PRO автоматически.
- Не объявлять фиктивные Core-константы.
- Не менять исходные ветки `reference-core` и `reference-pro`.
- Не возвращать удалённый installer или старую систему лицензирования/обновлений.
- Сначала закончить статическую проверку callbacks, ресурсов и оставшихся Core-only различий; затем выполнить runtime-проверку в WordPress + WooCommerce.

**Итог:** PRO имеет собственный административный интерфейс и собственную систему меню. Core содержит параллельную реализацию и исторически служил дополнительным условием доступности некоторых возможностей PRO. Архитектура CodeMatrix B2B должна опираться на собственную PRO-админку, не на активный экземпляр Core.

## 12. Статический аудит callbacks и ресурсов (2026-12-03)

Проверка выполнена на текущем `main` после удаления отдельной зависимости Core и сопоставлена с `reference-pro`.

### 12.1. Callbacks

| Файл | Объявлено методов | Уникальных callbacks через `$this` | Не найдено |
|---|---:|---:|---:|
| `admin/class-b2bking-admin.php` | 173 | 138 | 0 |
| `admin/class-b2bking-settings.php` | 162 | 101 | 0 |

Все проверенные callbacks Admin и Settings разрешаются в методы соответствующих классов.

Центральный класс в административном запросе:
1. подключает `B2BKING_DIR . '/admin/class-b2bking-admin.php'`;
2. создаёт экземпляр `B2bking_Admin`;
3. регистрирует Admin hooks через конструктор.

Settings class подключается собственным Admin callback при регистрации настроек и при отрисовке содержимого страницы. В этих двух классах не обнаружены Core-константы, Core-классы или вызовы функций с префиксом `b2bkingcore_`.

### 12.2. Enqueue hooks и ресурсы

В конструкторе Admin зарегистрированы собственные обработчики:
- `load_global_admin_resources` на `admin_enqueue_scripts` с приоритетом 100;
- `load_global_admin_notice_resource` на `admin_enqueue_scripts`;
- `load_admin_resources` на `admin_enqueue_scripts` с приоритетом 100;
- `load_customers_resources` на `admin_enqueue_scripts`.

Проверено 27 уникальных путей JS/CSS, формируемых в Admin-классе: все соответствующие файлы присутствуют в дереве `main`. Файлы `adminglobal.js`, `adminnotice.js`, `admin.js`, `common.js`, основные CSS и dashboard assets находятся в каталоге самого плагина. Отдельная загрузка dashboard stats также использует собственный файл `admin/class-b2bking-dashboard-stats.php`.

### 12.3. Исправленная регрессия медиабиблиотеки

При сравнении `load_global_admin_resources()` в `main` и `reference-pro` обнаружено отличие: в `main` вызов `wp_enqueue_media()` для `user-edit.php` и `profile.php` оказался вложен в условие экранов B2BKing. Поэтому условие не выполнялось на стандартных страницах профиля пользователя.

Исправление внесено в `main` коммитом `e6313ed5ae3b270b946c8df25bdb2b3cd227643a`:
- проверка `user-edit.php` / `profile.php` вынесена отдельно от B2BKing screen condition;
- вызов `wp_enqueue_media()` сохранён для CRM Hub;
- остальные ограничения загрузки ресурсов не менялись.

### 12.4. Различия Admin относительно исходного PRO

В Admin-классе обнаружены ожидаемые изменения:
- удалены Core requirement page и её callback;
- удалены старые license activation/sidebar callbacks и licensing notice;
- удалён Core installer notice;
- сняты Core gates с onboarding, welcome flow и глобальных Admin resources;
- собственные меню, settings callbacks и resource callbacks сохранены.

Эти удаления не требуют переноса Core-интерфейса обратно.

### 12.5. Checkout / tax exemption callback — исправлено в main

При расширенной проверке callback registrations центрального класса обнаружена ошибочная регистрация `$this->b2bking_clear_tax_cache_checkout`: метода нет в классе `B2bking`. Та же ошибочная регистрация присутствует в исходном `reference-pro`.

Проверка call chain подтвердила, что `public/class-b2bking-public.php` содержит метод `B2bking_Public::b2bking_clear_tax_cache_checkout()` и регистрирует его на том же WooCommerce hook при включённом tax exemption user rule. Поэтому центральная регистрация не нужна и при вызове приводила бы к обращению к несуществующему методу.

В `main` удалена только ошибочная регистрация; корректная регистрация в Public сохранена.

- Implementation commit: `0eb0be1f5061bc8fd6987cf60e2e128a6d802338`.
- Исходные ветки `reference-pro` и `reference-core` не изменялись.
- Статическая проверка: callback остался только в `B2bking_Public`; метод определён в том же классе.
- Runtime: не проверялся. Добавить сценарий с включённым пользовательским Tax Exemption rule и обновлением checkout order review.
### 12.6. Граница подтверждения

Это статическая проверка исходников и наличия файлов. PHP lint, запуск WordPress, фактическая загрузка браузерных ресурсов и runtime-проверка административных экранов ещё не выполнялись. Они остаются обязательной частью стендового этапа.

### 12.7. Повторная проверка callback resolution после исправлений

После удаления ошибочной регистрации checkout callback повторно проверены ссылки на методы экземпляров `$this` в основных runtime-классах `main`:

| Класс | Объявлено методов | Уникальных callback references | Неразрешённых |
|---|---:|---:|---:|
| `B2bking` | 253 | 215 | 0 |
| `B2bking_Public` | 224 | 200 | 0 |
| `B2bking_Admin` | 173 | 142 | 0 |
| `B2bking_Settings` | 162 | 102 | 0 |
| `B2bking_Dynamic_Rules` | 33 | 0 | 0 |
| `B2bking_Activator` | 2 | 0 | 0 |

Дополнительно проверены статические callback references центрального класса к `B2bking_Dynamic_Rules` (21 уникальный метод) и `B2bking_Public` (14 уникальных методов): все методы объявлены в целевых классах.

Это статическая проверка имён callback-методов, а не подтверждение фактического выполнения всех hooks. Checkout Tax Exemption остаётся отдельным runtime-сценарием в checklist.

## 13. Разделение глобальных и экранных Admin resources

**Implementation commit:** `202caa93f556b89fa87a49e20a76f43aff44fd5c`.

При переносе CRM Hub в самостоятельный плагин необходимо различать два набора ресурсов:

- Общий контракт для CRM Hub на `user-edit.php` и `profile.php`: `adminglobal.js`, объект локализации `b2bking`, SweetAlert2 и WordPress Media Library.
- Ресурсы экранов B2BKing: DataTables, Buttons, JSZip, pdfmake, Chartist и связанные стили.

Ранее добавление экранов профиля в условие загрузки общих Admin resources приводило к тому, что вместе с CRM Hub подключался весь набор таблиц и графиков. Это не соответствует разделению, использованному исходным Core: на экранах профиля он подключал Media Library, а таблицы и Chartist оставлял для собственных экранов.

В `main` условие разделено:

1. `$is_user_profile_screen` отдельно включает Media Library.
2. `$is_b2bking_admin_screen` включает DataTables/Buttons/JSZip/pdfmake/Chartist.
3. Объединённое условие `$is_b2bking_admin_screen || $is_user_profile_screen` сохраняет общий JS, локализацию и CRM Hub обработчики на обоих типах экранов.

**Статический результат:** CRM Hub сохраняет общий JS-контракт на экранах профиля; библиотеки таблиц и графиков на этих экранах больше не запрашиваются этим загрузчиком.

**Runtime после commit:** не проверялся. Предыдущий runtime PASS CRM Hub/Approve относится к предшествующей редакции загрузчика; после этого изменения требуется подтвердить, что CRM Hub продолжает работать, а лишние библиотеки не загружаются.


## 14. Исправление расчёта верхней границы графиков Chartist (2026-12-06)

В `admin/assets/js/adminglobal.js` три графика передавали массивы в `Math.max()` как отдельные аргументы-массивы. JavaScript преобразует такой массив в строку с запятыми, поэтому результатом становилось `NaN`, а не максимальное числовое значение. Это затрагивало графики продаж/комиссий, количества заказов и сводный график dashboard.

Исправлено:
- значения двух серий объединяются через `concat()`;
- максимум вычисляется через `Math.max.apply(null, values)`;
- нижняя граница результата ограничена нулём, чтобы пустой набор не давал `-∞`.

Это исправление расчёта параметра графика по исходному коду. Browser-визуализация и поведение Chartist после изменения отдельно не подтверждались.

Дополнительно закреплён порядок загрузки зависимостей: tooltip plugin зависит от `chartist`, а общий `adminglobal.js` на экранах B2BKing зависит от `chartist-plugin-tooltip`. На страницах профиля пользователя эти графические библиотеки не подключаются, поскольку CRM Hub использует общий скрипт без dashboard-графиков.
