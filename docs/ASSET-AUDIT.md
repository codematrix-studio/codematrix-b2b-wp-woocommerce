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
