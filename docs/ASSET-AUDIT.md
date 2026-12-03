# Аудит графических ресурсов и шрифтов

**Ветка:** `main`  
**Основа:** исходник B2BKing после выполненных этапов переименования интерфейсов.  
**Состояние:** инвентаризация; бинарные файлы не изменялись.

## 1. Общий состав

В дереве репозитория найдено 90 файлов графики и шрифтов:

| Формат | Количество |
|---|---:|
| PNG | 46 |
| SVG | 13 |
| WOFF2 | 12 |
| EOT | 5 |
| TTF | 5 |
| WOFF | 5 |
| JPG | 3 |
| OTF | 1 |
| **Всего** | **90** |

Распределение по каталогам:

| Каталог | Файлов | Содержимое |
|---|---:|---|
| `includes/assets/images/` | 49 | Логотипы, SVG-иконки, индикаторы загрузки, иллюстрации функций и скриншоты |
| `includes/assets/lib/semantic/themes/default/assets/fonts/` | 16 | Шрифты иконок Semantic UI |
| `admin/assets/dashboard/cssjs/icons/material-design-iconic-font/fonts/` | 10 | Material Design Iconic Font и Material Design Icons |
| `includes/assets/fonts/Roboto/` | 7 | Локальные файлы Roboto |
| `includes/assets/lib/images/` | 3 | Изображения сортировки DataTables |
| `admin/assets/dashboard/usersicons/` | 3 | Изображения пользователей dashboard |
| `admin/assets/images/` | 1 | Иллюстрация upgrade |
| `includes/assets/lib/semantic/themes/default/assets/images/` | 1 | Флаги Semantic UI |

## 2. Собственные ресурсы плагина

### Логотипы и интерфейсные SVG

| Файл | Предварительное назначение | Что проверить перед изменением |
|---|---|---|
| `includes/assets/images/logo.png` | Логотип в административном интерфейсе | Визуальное содержание и все места подключения |
| `includes/assets/images/b2bking-icon.svg` | Иконка плагина в админке | Замену графики на CodeMatrix B2B; ссылка найдена в `admin/class-codematrix-b2b-admin.php` |
| `includes/assets/images/b2bking-icon-blue.svg` | Вариант иконки | Найти фактическое подключение |
| `includes/assets/images/b2bking-icon-gray.svg` | Вариант иконки | Найти фактическое подключение |
| `includes/assets/images/b2bking-icon-gray2.svg` | Вариант иконки | Найти фактическое подключение |
| `includes/assets/images/crownmodified.svg` | Декоративная/статусная иконка | Найти фактическое подключение |
| `includes/assets/images/loader.svg` | Индикатор загрузки | Найти фактическое подключение |
| `includes/assets/images/loaderpagegold5.svg` | Индикатор загрузки административных блоков | Подключён в `admin/class-codematrix-b2b-admin.php`; не менять без проверки |
| `includes/assets/images/no_products.svg` | Пустое состояние таблицы клиентов/товаров | Передаётся через `data-noproducts-img` в таблицу клиентов |

### Иллюстрации функций и промо-материалы

В `includes/assets/images/` присутствуют файлы `module-*.png`, `screenshot_*.png` и `upgrade-pro-optimized.png`. Часть изображений используется в каталоге/описании функций и Pro-возможностей административной страницы.

Подключение массива иллюстраций найдено в `admin/class-codematrix-b2b-admin.php` (блок около строк 5848–5888 на проверенном состоянии). Это не обычные UI-иконки: перед переименованием нужно проверить каждую картинку визуально и решить, оставляем ли мы её в продукте, заменяем ли на CodeMatrix-графику или убираем вместе с соответствующим промо-блоком. Одно переименование файла не убирает чужой брендинг внутри изображения.

Также в административном PHP найдены внешние изображения с домена `kingsplugins.com`:
- подсказка о скидочной цене;
- подсказка о включении выпадающего списка User Type;
- GIF-анимации order form и tiered pricing.

Эти URL не являются локальными файлами репозитория. Их нужно рассматривать отдельно как внешние зависимости и возможный чужой брендинг; не скачивать и не заменять автоматически.

### Изображения пользователей

`admin/assets/dashboard/usersicons/d1.jpg`, `d2.jpg`, `d3.jpg` — три растровых изображения. Их назначение и необходимость в продукте нужно подтвердить по разметке dashboard до решения о переименовании или замене.

## 3. Шрифты и наборы иконок

| Каталог | Семейство/ресурс | Статус |
|---|---|---|
| `includes/assets/fonts/Roboto/` | Roboto, 7 WOFF2-файлов | Используется в `includes/assets/css/style.css` и `admin/assets/css/adminglobal.css`; пути должны остаться согласованными |
| `includes/assets/lib/semantic/themes/default/assets/fonts/` | Semantic UI: `icons`, `outline-icons`, `brand-icons` в нескольких форматах | Сторонняя библиотека; не переименовывать |
| `admin/assets/dashboard/cssjs/icons/material-design-iconic-font/fonts/` | Material Design Iconic Font и Material Design Icons | Библиотечные шрифты; выяснить реальное использование и лицензионные/пакетные условия, не переименовывать вслепую |

### Обнаруженная проблема путей в dashboard CSS

В `admin/assets/dashboard/cssjs/dashboardstyle.min.css` объявлены @font-face для Font Awesome 5 и Simple Line Icons с относительными путями вида `icons/font-awesome/webfonts/...` и `icons/simple-line-icons/fonts/...`.

В текущем дереве GitHub под `admin/assets/dashboard/cssjs/icons/` присутствует только каталог `material-design-iconic-font/`; каталогов `font-awesome/` и `simple-line-icons/` в этом месте нет. Следовательно, эти объявления ссылаются на отсутствующие в репозитории файлы по указанным путям. Пока не доказано, что соответствующие иконки реально отображаются или что эти декларации используются, исправление не выполняется: это отдельная проверка dashboard, а не переименование.

Кроме того, в этом CSS встречаются внешние Google Fonts URL для Nunito Sans. Для продукта, где предпочтительны локальные ресурсы, их можно отдельно оценить и при необходимости локализовать после проверки лицензии и текущего отображения. Сейчас эти внешние ссылки не меняются.

## 4. Сторонние графические ресурсы — не переименовывать

Следующие файлы относятся к библиотекам или их стандартным ресурсам:

- `includes/assets/lib/semantic/themes/default/assets/fonts/*`;
- `includes/assets/lib/semantic/themes/default/assets/images/flags.png`;
- `includes/assets/lib/images/sort_asc.png`, `sort_both.png`, `sort_desc.png`;
- шрифты Material Design, если они используются как библиотечный набор.

Переименование таких файлов без изменения исходных CSS/JS библиотеки может сломать загрузку ресурсов и затруднить обновление библиотеки.

## 5. Связи с кодом, уже подтверждённые поиском

| Файл/ресурс | Найденное место подключения |
|---|---|
| `includes/assets/images/b2bking-icon.svg` | `admin/class-codematrix-b2b-admin.php`, около строки 5535 |
| `includes/assets/images/logo.png` | `admin/class-codematrix-b2b-settings.php`, около строки 111; также `admin/class-codematrix-b2b-admin.php`, около строки 6693 |
| `includes/assets/images/loaderpagegold5.svg` | `admin/class-codematrix-b2b-admin.php`, около строк 5981, 6098 и 7372 |
| `includes/assets/images/no_products.svg` | `admin/class-codematrix-b2b-admin.php`, около строки 6896, атрибут `data-noproducts-img` |
| Roboto WOFF2 | `includes/assets/css/style.css`, `admin/assets/css/adminglobal.css` |
| Semantic UI icon fonts | `includes/assets/lib/semantic/themes/default/assets/fonts/` и CSS Semantic UI |
| Dashboard icon fonts | `admin/assets/dashboard/cssjs/dashboardstyle.min.css` |

Наличие файла в репозитории не доказывает, что он используется. Для оставшихся изображений нужно отдельно найти все ссылки в PHP, CSS, JS, HTML, шаблонах и конфигурациях.

## 6. Принятый порядок дальнейшей работы

1. Сопоставить все локальные изображения с местами использования в PHP/CSS/JS и отметить неиспользуемые.
2. Просмотреть визуально логотипы, иконки, module-иллюстрации и изображения dashboard.
3. Разделить ресурсы на собственные, сторонние библиотечные и внешние URL.
4. Для собственных ресурсов определить: переименовать, заменить графику CodeMatrix, оставить или удалить после подтверждения отсутствия ссылок.
5. При переименовании обновлять все ссылки в том же коммите; бинарные файлы не преобразовывать без отдельной причины.
6. После каждого небольшого набора изменений проверять отсутствие старых путей и наличие новых файлов.

**На этом этапе никаких изображений, SVG или шрифтов не переименовано и не удалено.** Следующий практический шаг — визуальный разбор локальных логотипов и интерфейсных SVG, затем — иллюстраций функций.


## 7. Результаты визуального осмотра логотипов и иллюстраций

Проведён визуальный осмотр растрового логотипа, PNG-иллюстраций модулей и текстовый осмотр исходников собственных SVG.

### Логотипы и знаки B2BKing

| Файл | Что содержит | Подтверждённое использование | Решение |
|---|---|---|---|
| logo.png | Белая надпись B2B с золотой короной и золотой полосой | Подключён в admin/class-codematrix-b2b-settings.php, admin/class-codematrix-b2b-admin.php и admin/welcome/codematrix-b2b-codematrix-b2b-welcome-page.php | Обязательно заменить на CodeMatrix B2B; обновить все три подключения |
| b2bking-icon.svg | Фирменный знак B2BKing: буква B и золотая корона | Подключается в admin/class-codematrix-b2b-admin.php для иконки плагина | Обязательно заменить на CodeMatrix B2B mark |
| b2bking-icon-gray2.svg | Тот же знак B2BKing в тёмном цвете с золотой короной | Используется в admin/assets/css/adminglobal.css для иконки вкладки Product Page | Заменить на нейтральную иконку CodeMatrix или стандартную иконку интерфейса |
| b2bking-icon-blue.svg | Вариант того же знака с синим цветом буквы B | Ссылки не найдены в просмотренных PHP/CSS/JS источниках | Кандидат на удаление после финального полного поиска |
| b2bking-icon-gray.svg | Растровый знак, встроенный внутрь SVG как data URI; есть метаданные Adobe | Ссылки не найдены в просмотренных PHP/CSS/JS источниках | Кандидат на удаление после финального полного поиска |
| crownmodified.svg | Отдельная корона на синем круглом фоне | Ссылки не найдены в просмотренных PHP/CSS/JS источниках | Кандидат на удаление после финального полного поиска |

**Вывод:** три реально подключённых изображения содержат явную идентичность B2BKing. Их нельзя просто переименовать: это оставит старый логотип в интерфейсе. Нужны новые CodeMatrix B2B SVG/PNG и одновременное обновление подключений. Два неиспользуемых варианта и отдельную корону пока не удалять, пока не завершён финальный поиск ссылок.

### Индикаторы и состояния интерфейса

| Файл | Визуальное содержание | Использование | Решение |
|---|---|---|---|
| loaderpagegold5.svg | Золотой вращающийся индикатор загрузки | Подключён в трёх административных местах admin/class-codematrix-b2b-admin.php | Оставить временно; позже перекрасить в согласованную палитру CodeMatrix и дать нейтральное имя |
| loader.svg | Белый анимированный круговой индикатор на сером фоне | Ссылки не найдены в просмотренных исходниках | Кандидат на удаление после полного поиска |
| no_products.svg | Нейтральная иллюстрация пустых/недоступных элементов: три плитки с символами | Передаётся через data-noproducts-img в таблицу клиентов | Оставить; не содержит брендинга B2BKing |

### Иллюстрация страницы обновления

admin/assets/images/upgrade-pro-optimized.png — иллюстрация ракеты с флагом, без явного логотипа B2BKing. Это промо-графика страницы Upgrade. Сохранение зависит от решения о самой странице Upgrade и её коммерческих предложениях; одно переименование файла не меняет содержание страницы.

### Иллюстрации функций module-*.png

Проверены все 34 PNG-иллюстрации модулей. В основном это отдельные объёмные иконки функций: корзина, документы, группы пользователей, склад, отчёты, платежи, купоны, поля и т. п. Они не содержат надписи B2BKing и могут быть использованы как временная нейтральная графика, если соответствующие карточки функций останутся в продукте.

Особые случаи:
- module-method.png содержит набор узнаваемых сторонних логотипов, в том числе Apple; заменить на нейтральную иллюстрацию способов оплаты.
- module-prices.png содержит небольшой дополнительный графический знак на карте; перед использованием в публичном CodeMatrix-интерфейсе требуется отдельная проверка источника/прав.
- module-productinfo.png изображает яблоко как фрукт; это не очевидный логотип компании, но иконка не очень точно передаёт смысл таблицы характеристик.
- module-currency.png, module-rules1.png, module-visibility3.png и ряд других изображений представляют наборы несвязанных символов; их качество/смысловую точность стоит оценить при редизайне карточек.

Скриншоты screenshot_info_tables.png и screenshot_product_tiered.png показывают интерфейс с демонстрационными ценами и таблицами. Они не содержат явного логотипа B2BKing, но могут не соответствовать текущей версии CodeMatrix B2B и русскоязычному рынку. Не переносить их в новые страницы без обновления содержимого.

### Итоговая классификация

1. **Заменить графику в ближайшем этапе:** logo.png, b2bking-icon.svg, b2bking-icon-gray2.svg.
2. **Перерисовать/заменить отдельные изображения:** module-method.png; дополнительно проверить происхождение module-prices.png.
3. **Оставить пока без изменений:** no_products.svg, иллюстрацию Upgrade и нейтральные module-*.png до решения о сохранении самих карточек.
4. **Кандидаты на удаление после полного поиска ссылок:** b2bking-icon-blue.svg, b2bking-icon-gray.svg, crownmodified.svg, loader.svg.
5. **Перекрасить и переименовать при миграции графики:** loaderpagegold5.svg.

Никакие бинарные файлы и ссылки в коде в рамках визуального осмотра не менялись. Причина: у CodeMatrix пока нет подтверждённого нового логотипа/знака, а подмена старого бренда случайной графикой была бы неверным решением.


## Переименование файлов (02.12.2026)

Изменены только имена файлов; графическое содержимое не редактировалось.

| Старое имя | Новое имя |
|---|---|
| `b2bking-icon.svg` | `codematrix-b2b-icon.svg` |
| `b2bking-icon-gray2.svg` | `codematrix-b2b-icon-gray.svg` |
| `b2bking-icon-blue.svg` | `codematrix-b2b-icon-blue.svg` |
| `b2bking-icon-gray.svg` | `codematrix-b2b-icon-gray-alt.svg` |
| `crownmodified.svg` | `codematrix-b2b-crown.svg` |

Обновлены ссылки на используемые файлы в `admin/class-codematrix-b2b-admin.php` и `admin/assets/css/adminglobal.css`. Файлы без ссылок также переименованы, но не удалялись. Остальные изображения, включая `logo.png` и `module-*.png`, оставлены без изменений.

## Отмена необоснованного переименования CSS/JS assets (03.12.2026)

Четыре собственных frontend-файла были ошибочно переименованы без наличия `b2bking` в исходных именах. Переименование отменено, исходные имена и PHP пути восстановлены; содержимое CSS/JS не изменялось:

| Старый путь | Новый путь |
|---|---|
| `admin/assets/css/adminglobal.css` | `admin/assets/css/codematrix-b2b-admin-global.css` → `admin/assets/css/adminglobal.css` |
| `admin/assets/js/adminglobal.js` | `admin/assets/js/codematrix-b2b-admin-global.js` → `admin/assets/js/adminglobal.js` |
| `admin/assets/dashboard/cssjs/dashboard.js` | `admin/assets/dashboard/cssjs/codematrix-b2b-dashboard.js` → `admin/assets/dashboard/cssjs/dashboard.js` |
| `admin/assets/dashboard/cssjs/dashboardstyle.min.css` | `admin/assets/dashboard/cssjs/codematrix-b2b-dashboard.min.css` → `admin/assets/dashboard/cssjs/dashboardstyle.min.css` |

PHP enqueue paths и URL для динамической загрузки dashboard stylesheet обновлены синхронно. Legacy WordPress handles намеренно сохранены; они являются отдельным compatibility layer и не совпадают с физическими именами файлов.

## Повторная проверка ссылок на переименованные иконки (03.12.2026)

Полный поиск старых имён пяти переименованных SVG по 23 собственным PHP-файлам и собственным CSS/JS assets выявил два пропущенных пути в bootstrap `codematrix-b2b.php` (ветки уведомления для установленного B2BKing Pro). Оба пути обновлены с `b2bking-icon-gray2.svg` на существующий `codematrix-b2b-icon-gray.svg`.

Повторный поиск по тем же файлам не должен находить старые имена; сами изображения и их содержимое не изменялись.


## Решение по имени welcome view (03.12.2026)

Внутренний файл `admin/welcome/codematrix-b2b-welcome-page.php` возвращён к исходному `admin/welcome/welcome-page.php`: продуктовый префикс не добавляет практической ценности для внутреннего view. PHP include path и документы обновлены в одном коммите.


## Коррекция имён собственных CSS/JS assets (03.12.2026)

Шесть физических файлов, ошибочно переименованных без наличия `b2bking` в исходном имени, возвращены к исходным путям. PHP подключения и ссылки в документации синхронизированы. Содержимое CSS/JS не изменялось; handles, DOM IDs и селекторы не откатывались, поскольку это отдельные идентификаторы, исходно содержащие `b2bking`.


Дополнительно возвращены исходные имена `admin/assets/css/adminstyle.css` и `admin/assets/js/admin.js`; их промежуточные пути `codematrix-b2b-admin.css` и `codematrix-b2b-admin.js` отменены. Handles `codematrix-b2b-admin-style` и `codematrix-b2b-admin-script` оставлены, поскольку исходные handles содержали `b2bking` и были переименованы отдельно.
