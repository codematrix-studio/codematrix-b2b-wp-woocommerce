# Аудит Premium-ограничений и скрытых функций

**Ветка:** `main`  
**Дата проверки:** 2026-12-03  
**Статус:** статический аудит исходного кода; runtime-проверка новых включений не выполнялась.  
**Назначение:** отделить реально отсутствующую функциональность от готового кода, который скрыт или заблокирован интерфейсом.

## Ключевой вывод

В проекте нет единого обнаруженного механизма, который по лицензии отключает все Premium-функции на уровне выполнения. Ограничения реализованы несколькими способами:

1. HTML-атрибутами `disabled` в административной разметке.
2. Подменой рабочих экранов Premium-заглушками.
3. Отсутствием регистрации некоторых CPT и callback-графов, хотя методы реализации сохранены.
4. Обычными runtime-настройками `b2bking_disable_*` и режимом B2B/Hybrid/Disabled.
5. Отдельной проверкой наличия B2BKing Pro, которая не даёт CodeMatrix B2B загрузить собственные обработчики при одновременной установке Pro.

Эти механизмы нельзя снимать одной массовой заменой.

## 1. Подтверждённые интерфейсные блокировки с существующей реализацией

### 1.1. Dynamic Rules

**Файл:** `admin/class-codematrix-b2b-admin.php`  
**UI:** `rule_details_metabox_content()`, строки 1782–1806.  
**Сохранение:** `save_rules_metaboxes()`, строки 2945–3070.

Изначально типы правил были помечены HTML-атрибутом `disabled`. В обработчике сохранения нет Premium/license whitelist: значение `b2bking_rule_select_what` санитизируется и сохраняется в `b2bking_rule_what`.

В коммите `9cba31f` снят `disabled` и убрана пометка `(Premium)` только у девяти подтверждённых типов: `raise_price`, `fixed_price`, `tiered_price`, `free_shipping`, `minimum_order`, `maximum_order`, `required_multiple`, `tax_exemption_user`, `tax_exemption`. Их значения, HTML-структура остальных вариантов, JS-логика, обработчики, storage keys и остальные Premium-варианты не менялись.

В административном классе присутствуют генерация полей, сохранение общего набора метаданных правила и отдельные ветви отображения параметров. Это само по себе не подтверждает выполнение каждого типа на витрине.

По дополнительной проверке публичного кода установлено:

- Общая регистрация Dynamic Rules в `includes/class-codematrix-b2b.php` подключает скидочные обработчики через `woocommerce_cart_calculate_fees` и ценовые фильтры WooCommerce. В проверенном участке конструктора нет отдельных регистраций для всех девяти разблокированных типов.
- `tiered_price`: в `includes/class-codematrix-b2b-global-helper.php` найдена функция `convert_price_tiers()`, которая получает правила типа `tiered_price` через `get_applicable_rules()` и обрабатывает таблицы цен. Цепочка вызова этой функции до отображения/расчёта цены ещё должна быть прослежена.
- `raise_price`: найдены вспомогательные функции `get_raise_price_percentage()` и `get_tiered_raise_price_val()`. Обнаружено несоответствие для проверки: UI сохраняет тип в `b2bking_rule_what`, тогда как одна из ветвей расчёта использует отдельное метаполе `b2bking_rule_raise_price`. Полная связка сохранения и применения не подтверждена.
- `fixed_price`: существуют индивидуальные цены групп через метаполя товара и WooCommerce price filters. Это отдельный механизм; его нельзя автоматически считать реализацией Dynamic Rule `fixed_price`.
- `free_shipping`, `minimum_order`, `maximum_order`, `required_multiple`, `tax_exemption_user`, `tax_exemption`: сохранение общих полей правила и административное индексирование не доказывают runtime-исполнение. Отдельные полные цепочки применения для этих типов пока не подтверждены.

**Статус:** девять типов разблокированы в интерфейсе, но не все девять подтверждены как работающие функции. На текущем этапе `tiered_price` имеет найденную расчётную реализацию, но требуется подтвердить её вызов; `raise_price` имеет вспомогательные расчётные функции с выявленным несоответствием метаданных; `fixed_price` имеет отдельную групповую систему индивидуальных цен, связь с Dynamic Rule не доказана. Для остальных шести типов полный runtime-flow пока не найден.

**Важно:** код обработчиков и формат хранения правил при снятии UI-блокировки не менялись. Снятие HTML-атрибута `disabled` не добавляет отсутствующую серверную логику. Runtime-проверка в установленном WooCommerce не выполнялась.

### 1.2. Product Visibility

**Файл:** `admin/class-codematrix-b2b-admin.php`.

- `product_visibility_metabox_content()`, строки 5218–5229, вместо настроек выводит Premium-заглушку.
- `enable_visibility_settings_add_category()` и `enable_visibility_settings_edit_category()`, строки 4768–4939, выводят настройки видимости категорий, но checkbox/textarea для Premium-полей заблокированы атрибутом `disabled`.
- `save_category_visibility_meta_settings()`, строки 4940–4978, продолжает принимать и сохранять значения групп и пользователей.
- `product_visibility_meta_update()`, строки 5233–5290, продолжает сохранять product visibility meta.
- Регистрации hooks для экранов категорий, product metabox и save callbacks присутствуют в конструкторе Admin, строки 118–131.

**Статус:** сохранение и административные callback-и существуют, но часть полей заблокирована, а product metabox полностью заменён заглушкой. Это кандидат на восстановление интерфейса, но перед включением нужно отдельно проверить frontend enforcement видимости товаров и категорий.

**Риск:** на экранах категорий используются hidden inputs со значением `0` рядом с disabled checkbox. При сохранении callback может записать эти нули поверх ранее сохранённых значений. Перед снятием блокировки проверить поведение сохранения, чтобы не потерять существующие настройки.

### 1.3. Product pricing / Tiered Pricing

**Файл:** `admin/class-codematrix-b2b-admin.php`.

- Вкладка продукта добавляется через `additional_panel_in_product_page()`.
- Её содержимое `additional_panel_in_product_page_content()`, строки 5354–5370, заменено Premium-заглушкой «Tiered Pricing + Min / Max / Step + Info Table».
- Обычные B2B group regular/sale price поля рендерятся в `additional_product_pricing_option_fields()` и сохраняются через `individual_product_pricing_data_save()`.
- Аналогичные regular/sale поля для вариаций сохраняются через `save_variation_settings_fields()`.
- Отдельные B2C tier inputs в `additional_product_pricing_option_fields()` и tier inputs вариаций заблокированы атрибутом `disabled`.
- Runtime individual pricing hooks регистрируются в Core/Public.
- В Global Helper присутствуют функции, связанные с tier pricing: `get_tiered_raise_price_val()`, `has_tiered_price_table()`, `apply_tax_to_tiers()`.

**Статус:** индивидуальные цены по группам реализованы; часть tiered pricing UI закрыта. Нельзя смешивать это с Dynamic Rule `tiered_price`, который является отдельным механизмом и проверялся пользователем.

### 1.4. Настройки

**Файл:** `admin/class-codematrix-b2b-settings.php`.

Вкладки `offers`, `language`, `performance`, `othersettings` содержат Premium-заглушки вместо рабочих настроек (строки 506–565). Вкладки и навигация существуют, но сами настройки в этих блоках не представлены.

**Статус:** по одному наличию вкладки нельзя заключить, что все соответствующие настройки и обработчики готовы. Для каждой вкладки нужна отдельная проверка сохранения и потребителей.

## 2. Существующие реализации с неактивной регистрацией или закрытой страницей

### 2.1. Custom Registration Fields

**Файл:** `admin/class-codematrix-b2b-admin.php`.

- Есть реализация CPT `register_post_type_custom_field()`.
- Есть metabox renderer-ы, сохранение `save_custom_field_metaboxes()`, колонки и обработчики.
- Public содержит рендеринг и сохранение registration fields.
- Однако в активном конструкторе Admin не обнаружена регистрация `register_post_type_custom_field()`, `custom_field_metaboxes()` и `save_custom_field_metaboxes()`.
- `fields_page_content()`, строки 5876–5887, вместо страницы показывает Premium-заглушку.

**Статус:** код редактора полей присутствует, но активный callback-граф CPT не подтверждён. Одного удаления заглушки недостаточно: сначала нужно восстановить и проверить регистрацию CPT/metabox/save callbacks и связать её с Public registration flow.

### 2.2. Offers

**Файл:** `admin/class-codematrix-b2b-admin.php`.

Есть реализации регистрации CPT `register_post_type_offer()`, metaboxes, сохранения, колонок и вспомогательных методов. Есть связанные функции в Global Helper.

Но по текущему активному конструктору Admin отсутствует регистрация CPT `b2bking_offer`, metabox/save callbacks и list-table callbacks. Это также зафиксировано в `docs/NAMING-AUDIT.md`, раздел «Offers и Conversations — неактивные Core admin callbacks».

`offers_page_content()`, строки 5863–5874, выводит Premium-заглушку.

**Статус:** реализация частично присутствует, но рабочий admin callback-граф не подключён. Нельзя считать Offers готовой функцией только по наличию методов.

### 2.3. Conversations

**Файл:** `admin/class-codematrix-b2b-admin.php`.

Есть реализация CPT `register_post_type_conversation()`, metaboxes, сообщения и сохранение. Но регистрация CPT/metabox/save/list-table callbacks отсутствует в активном конструкторе Admin. Это также зафиксировано в `docs/NAMING-AUDIT.md`.

`conversations_page_content()`, строки 5889–5900, выводит Premium-заглушку.

**Статус:** часть реализации сохранена, но callback-граф неактивен. Нужна отдельная проверка отправки/получения сообщений, прав доступа и уведомлений до подключения.

### 2.4. Tools

**Файл:** `admin/class-codematrix-b2b-admin.php`.

`tools_page_content()`, строки 5902–5913, выводит только Premium-заглушку. По текущей проверке конкретный набор локальных инструментов, который можно безопасно включить этой страницей, не установлен.

**Статус:** пока не подтверждена готовая самостоятельная функция для разблокировки.

## 3. Страницы, которые являются рекламными заглушками

**Файл:** `admin/class-codematrix-b2b-admin.php`.

- `orderform_page_content()`, около строки 6820 — рекламный экран Order Form.
- `tieredpricing_page_content()`, около строки 6847 — рекламный экран Tiered Pricing.
- `businessregistration_page_content()`, около строки 6867 — рекламный экран Business Registration.
- `profeatures_page_content()`, около строки 6022 — каталог Pro-карточек; переключатели визуальные и ведут к upgrade modal.
- `display_modules_cards()`, около строки 5984 — карточки не включают модули; переключатели имеют класс `codematrix-b2b-upgrade-modal-trigger`.
- В Customer Dashboard карточка Messages также открывает upgrade modal.

**Статус:** эти экраны сами по себе не доказывают наличие готовой функциональности. Для каждой функции нужно найти и проверить полный backend/frontend flow.

## 4. Runtime-переключатели — не Premium-заглушки

В Core/Public/Global Helper найдены настоящие runtime-условия:

| Option | Назначение |
|---|---|
| `b2bking_plugin_status_setting` | Режим B2B / Hybrid / Disabled |
| `b2bking_disable_registration_setting` | Отключение registration flow |
| `b2bking_disable_dynamic_rule_discount_setting` | Отключение dynamic discount hooks |
| `b2bking_disable_shipping_payment_control_setting` | Отключение контроля доставки и оплаты |
| `b2bking_disable_shipping_control_setting` | Отключение контроля доставки |
| `b2bking_disable_payment_control_setting` | Отключение контроля оплаты |
| `b2bking_disable_product_level_minmaxstep_setting` | Отключение product-level min/max/step |

Эти параметры нельзя удалять или принудительно переключать в рамках снятия Premium UI locks. Их поведение зависит от сохранённых настроек магазина.

## 5. Отдельная блокировка совместимости с B2BKing Pro

**Файл:** `codematrix-b2b.php`, строки 97–115; дополнительные проверки в Admin/Public.

Если обнаружен `B2BKING_DIR` или класс `B2bking`, bootstrap не запускает CodeMatrix B2B. Это блокирует собственные обработчики CodeMatrix B2B целиком при одновременной установке B2BKing Pro.

**Статус:** это не индивидуальная Premium-проверка. Не удалять без отдельного решения о совместимости и миграции с B2BKing Pro.

## 6. Приоритет восстановления

| Приоритет | Функция | Что нужно сделать перед включением |
|---|---|---|
| 1 | Dynamic Rules | Выполнено: снят UI disabled у девяти подтверждённых типов; значения, обработчики и storage keys сохранены |
| 2 | Product Visibility | Проверить frontend enforcement и исправить риск перезаписи disabled полей; восстановить UI только после проверки |
| 3 | Individual product pricing / tiered | Разделить group pricing, product-level min/max/step, B2C tiers и Dynamic Rule tiered_price; проверять каждый flow отдельно |
| 4 | Custom Registration Fields | Восстановить и проверить CPT/metabox/save callback registrations, затем проверить Public registration flow |
| 5 | Offers | Проверить и восстановить полный CPT/admin/frontend workflow, не просто удалить заглушку |
| 6 | Conversations | Проверить и восстановить полный workflow сообщений, права и уведомления |
| 7 | Settings tabs / Tools / Order Form pages | Сначала определить конкретную функцию и подтвердить реализацию; пустые рекламные страницы не разблокировать |

## 7. Ограничения этого аудита

- Это статическая проверка кода в `main`; она не заменяет тестирование в WordPress/WooCommerce.
- Пользователь подтвердил runtime-работоспособность уже проверенных Dynamic Rules. Это не распространяется автоматически на остальные Premium-кандидаты.
- Для Dynamic Rules изменён только HTML административного списка типов правил в PHP: сняты `disabled` и пометки `(Premium)` у девяти подтверждённых значений.
- JS, storage keys, hooks, CPT slugs и runtime options не менялись.
- Runtime-проверка после изменения не выполнялась.
- При дальнейшей работе соблюдать `docs/NAMING-STANDARD.md`: не переименовывать нейтральные файлы и не менять интеграционные/storage contracts без отдельного плана.


### 1.1.1. Дополнительная проверка runtime Dynamic Rules (2026-12-03)

Проверены активный конструктор Core, публичные классы Dynamic Rules и Global Helper, сохранение метаполей правил и места регистрации WooCommerce hooks. Проверка остаётся статической: поведение установленного магазина не запускалось.

| Тип | Результат статической проверки | Следующий шаг |
|---|---|---|
| `tiered_price` | Найдена `convert_price_tiers()` и выбор правил по типу; вызов до конечного потребителя не прослежен | Найти все call sites и подтвердить влияние на цену товара/корзины |
| `raise_price` | Найдены расчётные helper-функции; обнаружено расхождение `b2bking_rule_what` / `b2bking_rule_raise_price` | Проследить источник второго метаполя и исправить связку только после подтверждения контракта |
| `fixed_price` | Есть individual group pricing через product meta; отдельная связь с Dynamic Rule не доказана | Отделить два механизма и найти потребителя типа правила |
| `free_shipping` | В проверенных публичных регистрациях отдельный обработчик типа не подтверждён | Проследить все методы и WooCommerce shipping hooks |
| `minimum_order` | Отдельный runtime-flow типа не подтверждён | Найти проверки корзины и сообщения об ограничении заказа |
| `maximum_order` | Отдельный runtime-flow типа не подтверждён | Найти проверки корзины и сообщения об ограничении заказа |
| `required_multiple` | Отдельный runtime-flow типа не подтверждён | Найти проверки количества товара и валидацию корзины |
| `tax_exemption_user` | Отдельный runtime-flow типа не подтверждён | Проверить налоговые фильтры WooCommerce и пользовательские метаданные |
| `tax_exemption` | Отдельный runtime-flow типа не подтверждён | Проверить налоговые фильтры WooCommerce и метаданные товара |

Не считать отсутствие найденной регистрации в одном конструкторе окончательным доказательством отсутствия реализации: перед изменениями нужно проследить все call sites, косвенные вызовы и callbacks в полном PHP-коде. До этого не добавлять новые UI-разблокировки и не менять storage keys.

### 2.5. Уточнение callback-графа и runtime-потребителей (2026-12-03)

Проверены активный конструктор `CodeMatrixB2B_Admin`, все PHP-файлы репозитория и call sites ключевых методов/метаполей. Это статический поиск по текущему `main`; поведение WordPress/WooCommerce runtime не запускалось.

#### Product Visibility

- В конструкторе Admin зарегистрированы category add/edit callbacks и сохранение `save_category_visibility_meta_settings()` на `product_cat_add_form_fields`, `product_cat_edit_form_fields`, `edited_product_cat` и `create_product_cat` (Admin, строки 118–131).
- Зарегистрированы `product_visibility_metabox()` и `product_visibility_meta_update()` на `add_meta_boxes` и `save_post`.
- Сам metabox выводит только Premium-заглушку и кнопку Upgrade; активного редактора видимости товара там нет (Admin, строки 5217–5229).
- Категорийные checkbox/textarea действительно генерируются с HTML `disabled` (Admin, строки 4768–4937). Их save callback продолжает читать POST и сохранять переданные значения.
- В Global Helper существует `group_has_product()`, которая читает category visibility meta и `b2bking_product_visibility_override` (строки 1621–1770). Однако поиск по всем PHP-файлам репозитория не обнаружил ни одного вызова этого метода.
- Поиск по всем PHP-файлам также не обнаружил других потребителей `b2bking_product_visibility_override` или `b2bking_category_users_textarea`, кроме Admin save/render и тела `group_has_product()`.

**Вывод:** административные category callbacks и сохранение существуют, но связанный helper не подключён к найденному runtime call graph. В текущем Core-коде применение Product Visibility к витрине не подтверждено. Не разблокировать интерфейс до восстановления/подтверждения frontend enforcement. При этом нельзя считать, что простое снятие disabled включает скрытие товаров.

#### Product pricing и Tiered Pricing

- Group regular/sale price поля выводятся отдельно и без Premium disabled; сохранение зарегистрировано на `woocommerce_process_product_meta` и `woocommerce_save_product_variation` (Admin, строки 5295–5360; constructor, строки 130–145).
- Public регистрирует WooCommerce price filters для `individual_pricing_fixed_price()` и связанные фильтры regular/sale price и cart display (Public, строки 95–115). Это подтверждает отдельный действующий механизм индивидуальных групповых цен.
- B2C tier inputs `b2bking_group_b2c_pricetiers_quantity[]` и `b2bking_group_b2c_pricetiers_price[]` выводятся с `disabled` (Admin, строки 5452–5453 и 5510–5511). В Admin не найден отдельный save callback для этих полей.
- Global Helper содержит `has_tiered_price_table()` и `convert_price_tiers()`; обе функции читают/обрабатывают tier data и Dynamic Rule `tiered_price`. Поиск по всем PHP-файлам не обнаружил вызовов этих методов, кроме их объявлений.
- Product data tab целиком заменён Premium-заглушкой `additional_panel_in_product_page_content()` (Admin, строки 5375–5388), поэтому сохранение custom info table через `additional_panel_product_save()` не имеет доступного штатного UI на этой вкладке.

**Вывод:** индивидуальные цены B2B по группам имеют активные save/runtime цепочки. B2C tier pricing и таблица уровней не имеют подтверждённого полного штатного UI/save/runtime flow в текущем Core. Наличие helper-функций само по себе не доказывает, что tier pricing работает. Dynamic Rule `tiered_price` также пока не имеет подтверждённого call site для `convert_price_tiers()`.

#### Custom Registration Fields

- В Admin существуют регистрация CPT `b2bking_custom_field`, metabox renderer и `save_custom_field_metaboxes()` (Admin, строки 460–509, 513–885).
- В активном конструкторе Admin нет регистрации `register_post_type_custom_field()`, `custom_field_metaboxes()`, `save_custom_field_metaboxes()` и связанных list-table callbacks.
- Public-класс не содержит использования `b2bking_custom_field` и не содержит renderer registration fields.
- В Core есть отдельные обработчики сохранения user meta и AJAX для существующих custom field IDs, но это не активирует CPT/editor или frontend registration form.

**Вывод:** сохранённый код редактора и часть user-meta/AJAX логики присутствуют, но штатная регистрация CPT, metabox/save hooks и frontend registration flow в текущем callback graph не подтверждены. Не включать одной регистрацией CPT без проверки всего процесса регистрации пользователя.

#### Offers и Conversations

- В Admin существуют методы регистрации CPT `b2bking_offer` и `b2bking_conversation`, metabox renderers и save callbacks.
- В активном конструкторе Admin не обнаружена регистрация этих CPT, metabox callbacks, save callbacks или list-table callbacks.
- Страницы Offers и Conversations выводят Premium-заглушки.
- В Core присутствуют отдельные offer-related участки и AJAX/notice handlers для Conversations, но это не подтверждает доступный пользовательский workflow, регистрацию CPT или полный обмен сообщениями.

**Вывод:** методы не равны активным функциям. Offers и Conversations остаются частично сохранёнными, но не подключёнными в штатный Admin callback graph. Перед восстановлением требуется отдельная трассировка frontend/AJAX/email flows, прав доступа и сохранения.

#### Принцип дальнейшей разблокировки

Не снимать Premium-заглушки и не удалять `disabled` на основании наличия методов или метаполей. Сначала должны быть подтверждены:
1. активная регистрация UI и callback-ов;
2. корректное сохранение и обратное чтение данных;
3. frontend/backend потребители данных;
4. проверки доступа и валидация;
5. полный call chain до фактического поведения WooCommerce.

### 2.6. Удаление модального окна покупки PRO (2026-12-03)

По отдельному решению удалено именно всплывающее модальное окно покупки PRO, а не остальные Premium-заглушки и информационные страницы.

Изменения в `main`:
- Из `admin/class-codematrix-b2b-admin.php` удалён PHP HTML-блок модального окна, его изображение и передача HTML через `$translation_array['upgradehtml']`.
- Из того же файла удалён класс-триггер `codematrix-b2b-upgrade-modal-trigger` со всех найденных элементов, чтобы они больше не вызывали несуществующее окно.
- Из `admin/assets/js/adminglobal.js` удалена функция `triggerUpdateModal()` и оба обработчика клика, открывавшие это окно (общий триггер и экспорт отчётов).
- Из `admin/assets/css/adminglobal.css` удалены стили самого модального окна, его изображения, SweetAlert-контейнера и hover-стили удалённого триггера.
- Удалён файл `includes/assets/images/upgrade-pro-optimized.png`; в текущем PHP-коде его ссылка больше не используется.
- Из `languages/codematrix-b2b.pot` удалены строки переводов, которые использовались только содержимым этого окна.

Не удалялись: отдельная страница Pro Features, ссылки на внешние страницы в других частях интерфейса, Premium-заглушки, ограничения функций, общие стили SweetAlert и legacy CSS с исходными B2BKing-селекторами. Эти элементы не относятся непосредственно к удалённому модальному окну.

После изменений повторно проверены три основных файла: в PHP не осталось `upgradehtml`, modal markup или trigger-классов; в JS не осталось `triggerUpdateModal` и обработчиков открытия; в CSS не осталось селекторов удалённого CodeMatrix modal. Это статическая проверка исходников; runtime-проверка в WordPress не выполнялась.

