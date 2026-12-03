# Документация CodeMatrix B2B for WooCommerce

Документация ведётся вместе с изменениями кода. Текущие правила, результаты проверок, исторические решения и незавершённые задачи разделяются явно. Исторические таблицы не следует трактовать как перечень текущих путей или разрешение на новые переименования.

## Основные документы

- [Стандарт нейминга](NAMING-STANDARD.md) — действующие правила имён и обязательные ограничения при миграции.
- [Аудит нейминга](NAMING-AUDIT.md) — состояние PHP-классов, методов, функций, констант, storage identifiers и общий план завершения нейминга.
- [Аудит frontend-нейминга](FRONTEND-NAMING-AUDIT.md) — CSS/DOM/JavaScript, enqueue handles, локализованные объекты, component связки и статические проверки.
- [Аудит графических ресурсов](ASSET-AUDIT.md) — изображения, SVG, шрифты, их происхождение, ссылки и решения по именам.


- [Premium feature audit](PREMIUM-FEATURE-AUDIT.md) — карта Premium-заглушек, UI-блокировок, существующих реализаций и неактивных callback-графов.
- [Runtime test checklist](RUNTIME-TEST-CHECKLIST.md) — пошаговая проверка административной части, frontend WooCommerce, переводов, email и повторной активации после миграции нейминга.

## Cross-reference документы

- [PHP methods cross-reference](PHP-METHOD-CROSS-REFERENCE.md) — декларации методов, вызовы, visibility и точки совместимости.
- [Storage keys cross-reference](STORAGE-KEY-CROSS-REFERENCE.md) — options, user/post meta, transients и связанные read/write/delete обращения.
- [WordPress API cross-reference](WORDPRESS-API-CROSS-REFERENCE.md) — hooks, filters, AJAX, CPT, admin slugs и внешние integration contracts.

## Текущий статус

- Стандарт нейминга действует. При миграции legacy-имён файлов переименовываются только файлы, в исходном имени которых присутствует `b2bking`; нейтральные исходные имена сохраняются.
- Главный файл плагина и внутренние PHP-классы переименованы; старые class names и глобальная функция accessor сохранены там, где нужны compatibility aliases/wrappers.
- Главный entrypoint успешно прошёл пользовательскую проверку обнаружения, активации и деактивации на WordPress/WooCommerce.
- Статическая инвентаризация Core frontend завершена. Часть legacy/Premium/API identifiers намеренно сохранена до проверки реальных внешних consumers.
- Шесть нейтрально названных CSS/JS-файлов восстановлены к исходным именам; отдельно восстановлен `includes/assets/css/style.css`. PHP enqueue paths и документы синхронизированы. Содержимое файлов не менялось.
- В `admin/assets/js/adminglobal.js` восстановлены три legacy-селектора рядом с новыми; прежний глобальный JS-объект `b2bking` снова локализуется как compatibility alias к `codematrixB2B`. Эти изменения проверены статически; runtime-проверка ещё требуется.
- В PHP-нейминге переведены на `snake_case` без префикса 147 public legacy method names в Admin/Settings/Core/GlobalHelper/Public/Dynamic Rules, старые имена сохранены через deprecated wrappers; ещё 27 исходных public legacy methods ожидают Premium/third-party compatibility review. Пакеты охватывают: metabox, CPT registration, list-table, Dynamic Rules callbacks, user profile, Users table, product/category visibility, product pricing, admin notices, menu/page renderer, Settings, admin integration, AJAX notice handlers, individual pricing, special group settings, CRM, dashboard, reports, email, registration, account, checkout, shipping, payment hooks и admin notice/welcome redirect callbacks. Старые публичные имена сохранены как deprecated wrappers; внутренний вызов Activator обновлён синхронно.
- Внутренний view восстановлен к `admin/welcome/welcome-page.php`. SVG `crownmodified.svg` также сохраняет исходное имя, поскольку в его исходном имени не было `b2bking`.
- Runtime-проверка всех админских экранов, регистрации, checkout, переводов и email ещё не завершена.

## Правила ведения

1. Перед изменением сверять полный набор объявлений, использований, динамических ссылок и зависимостей.
2. CSS, PHP-разметку и JavaScript менять согласованными связками; физическое имя файла, WordPress handle и DOM ID считать разными сущностями.
3. Не переименовывать нейтральные существующие файлы только ради унификации префиксов.
4. Не менять storage keys, публичные hooks, AJAX actions, REST routes и внешние contracts без отдельного анализа совместимости.
5. Каждый пакет фиксировать отдельным коммитом; в записи явно указывать, что проверено статически и что проверено на runtime.
6. Не объявлять runtime-проверку выполненной без фактического теста на WordPress/WooCommerce.
