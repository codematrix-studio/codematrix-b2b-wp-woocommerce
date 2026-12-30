# Аудит переноса CodeMatrix naming на PRO 5.7.00

**Ветка:** `main`  
**Основа:** PRO 5.7.00 после удаления внешней зависимости Core 5.2.80  
**Статус на 2026-12-06:** область работ инвентаризирована; переименование исходников не начиналось. Последние успешные CI, их tested commit и ограничения фиксируются в [CORE-PRO-PROGRESS.md](CORE-PRO-PROGRESS.md). Успешный runtime smoke не является полной browser acceptance или baseline для запуска нейминга.

**Обновлено:** 2026-12-30. Текущие решения пользователя имеют приоритет над прежними рекомендациями ниже.

## Зафиксированное направление CodeMatrix B2B

- Продукт самостоятельный: **CodeMatrix B2B**.
- PHP prefix: `codematrix_b2b`; Text Domain: `codematrix-b2b`; основной файл: `codematrix-b2b.php`.
- **Совместимость с B2BKing не поддерживается и не является целью.** Не сохранять старые B2BKing class aliases, method wrappers, function wrappers, option/meta/transient keys, hooks, CSS/DOM/JS identifiers или другие внутренние имена ради гипотетических установок/интеграций B2BKing.
- Идентификаторы, принадлежащие продукту, включая user/order metadata и storage keys, подлежат переименованию в CodeMatrix B2B. Если потребуется перенос данных между ранними собственными версиями CodeMatrix B2B, это отдельная миграция только между версиями CodeMatrix.
- Контракты WordPress/WooCommerce и сторонних библиотек (интерфейсы, abstract methods, обязательные callback signatures, API сторонних компонентов) сохраняются там, где это требует сама платформа. Это не B2BKing compatibility.
- Старые 174 CodeMatrix wrappers из Core reference использовать как карту исторических имён/связей для сверки, но **не переносить wrappers в PRO**. Каждое внутреннее имя переводить на согласованный CodeMatrix нейминг после проверки consumers.
- Массовое переименование ещё не начиналось. Сначала завершается class/method cross-reference и фиксируются платформенные контракты; затем работа идёт малыми пакетами с тестами.

## 1. Почему старую миграцию нельзя просто скопировать

Ветка `reference-codematrixb2b` содержит уже переименованный и частично переработанный Core 5.2.80. В ней завершена значительная часть внутренней naming migration:

- 12 собственных class files были переименованы;
- старые имена классов сохранены через compatibility aliases;
- 174 public legacy method names сохранены через deprecated wrappers, а внутренние реализации переведены на CodeMatrix names;
- два private methods переименованы;
- внутренние обращения к accessor переведены на `codematrix_b2b_get_instance()`, старый `b2bking()` сохранён как wrapper;
- внутренние обращения к константам переведены на CodeMatrix aliases;
- 1 116 gettext-вызовов переведены на `codematrix-b2b`, legacy text domain/catalog fallback сохранён;
- выполнена статическая синхронизация PHP, CSS, DOM и JS для проверенных Core screens.

Это работа над Core 5.2.80, а не над PRO 5.7.00. PRO содержит дополнительные классы, методы, блоки WooCommerce, gateway integrations, MCP, Shopify REST, price storage, customer pricing, early access и group rules. Поэтому готовые файлы CodeMatrix Core нельзя заменять поверх PRO.

## 2. Объём текущего PRO-кода

В текущем `main` инвентаризированы 62 first-party PHP-файла (без vendor PUC и generated language catalogs). Среди них:

- 37 собственных классов;
- 7 основных классов, общих по назначению с Core;
- 30 дополнительных классов/компонентов и интеграционных областей, отсутствующих в прежнем Core-only naming map;
- email classes и templates;
- WooCommerce Blocks payment integrations;
- payment gateway classes;
- MCP и Shopify REST;
- customer pricing, early access, dynamic rules, group rules;
- price storage и registration files.

### 2.1. Основные классы PRO

| Область | Текущие классы |
|---|---|
| Core runtime | `B2bking`, `B2bking_Globalhelper`, `B2bking_Activator`, `B2bking_Dashboard_Stats` |
| Admin/Public | `B2bking_Admin`, `B2bking_Settings`, `B2bking_Public`, `B2bking_Dynamic_Rules` |
| Conditions/integrations | `B2bking_Dynamic_Rule_Conditions`, `B2bking_Email_Controls`, `B2bking_Mcp`, `B2bking_Shopify_Rest` |
| WooCommerce gateways | `B2BKing_Approval_Gateway`, `B2BKing_Invoice_Gateway`, `B2BKing_Purchase_Order_Gateway` |
| WooCommerce Blocks | `B2BKing_Approval_Gateway_Blocks`, `B2BKing_Credit_Gateway_Blocks`, `B2BKing_Invoice_Gateway_Blocks`, `B2BKing_Purchase_Order_Gateway_Blocks` |
| Modules | `B2BKing_Customer_Pricing_Module`, `B2BKing_Dynamic_Rules_Pro`, `B2BKing_Early_Access_Module`, `B2BKing_Group_Rules_Pro`, `B2BKing_Group_Rules_Log`, `B2bking_Registration_Files` |
| Price storage | `B2bking_Price_Storage`, `B2bking_Price_Storage_Admin`, `B2bking_Price_Storage_CLI`, `B2bking_Price_Storage_Job`, `B2bking_Price_Storage_MyISAM` |
| Emails | семь собственных WooCommerce email classes для customer approval, messages, offers и quotes |

Этот список — инвентаризация областей, а не разрешение на механическое переименование. Некоторые классы реализуют публичные WooCommerce contracts и должны сохранить совместимые старые имена/aliases.

## 3. Как переносим прежние CodeMatrix решения

### 3.1. PHP classes

- Использовать текущий `docs/NAMING-STANDARD.md` как обязательный стандарт.
- Старые class names сохранять через guarded `class_alias` там, где класс может вызываться внешним кодом или legacy callbacks.
- Для новых PRO-only classes составить отдельные пары CodeMatrix class name / legacy class alias.
- Отдельно проверить gateway classes, Blocks integrations, WooCommerce email classes и MCP: не менять публичные class references без compatibility layer.

### 3.2. PHP methods

- Использовать прежний `PHP-METHOD-CROSS-REFERENCE.md` как карту уже согласованных Core method renames.
- Для каждого legacy method проверить, присутствует ли он в PRO, не перемещён ли он в другой class/file и не изменена ли его signature.
- Сохранять legacy public names через wrappers там, где они нужны для callbacks, сторонних integrations или прежнего API.
- Не переименовывать WooCommerce interface/abstract method overrides только потому, что они находятся в собственном файле.
- Все новые PRO-only methods классифицировать отдельно: internal implementation, WordPress/WooCommerce callback, external integration contract, vendor/API override.

### 3.3. Global functions, constants и accessor

- `codematrix_b2b_get_instance()` — внутренний accessor.
- `b2bking()` — legacy wrapper, не удалять без отдельного решения о breaking compatibility.
- Внутренние CodeMatrix constants использовать согласно текущему standard; старые aliases сохранять, если их используют внешние consumers.
- Не менять публичные WordPress/WooCommerce hooks, AJAX action names, nonce, CPT slugs, REST routes и storage identifiers.

### 3.4. Text domain и translations

- Основной домен — `codematrix-b2b`.
- Legacy domain/catalog fallback `b2bking` сохранять там, где он нужен для совместимости.
- Перевести все собственные PHP gettext calls, admin menu labels, JS-localized strings, email labels и шаблоны.
- Сгенерировать/обновить POT только после полного source inventory.
- Не менять переводы vendor PUC и других сторонних библиотек.

### 3.5. CSS, DOM и JavaScript

- Прежний Core frontend audit использовать как методику и карту старых связей.
- На PRO повторно проследить реальные PHP markup → DOM selectors → CSS → JS consumers.
- Сохранять legacy globals/aliases и WordPress asset handles, пока не подтверждено отсутствие внешних consumers.
- Conversation selector fix из Core branch повторно проверить на PRO markup; не переносить его строковые замены буквально.
- Удалённый Core purchase modal в PRO не обнаружен; не выполнять повторное удаление.

## 4. Что уже сделано в этом направлении

- Сохранены ветка `reference-codematrixb2b` и её прежние naming/audit документы.
- Сверено, что PRO содержит почти все функциональные методы Core; Core классы не копируются.
- В первом implementation pass удалена внешняя Core dependency; это отдельная функциональная работа, не naming migration.
- Текущий `main` всё ещё содержит исходные B2BKing filenames/classes/text domain. CodeMatrix rename pass не начинался.

## 5. Обязательная контрольная точка перед переименованием

Согласно `docs/NAMING-STANDARD.md`, перед переименованием нужно зафиксировать baseline текущего `main` на тестовом WordPress + WooCommerce:

1. Установить и активировать текущую сборку из `main`.
2. Проверить основные Admin screens, регистрацию, account endpoints, checkout, payment gateways, email и основные модули.
3. Зафиксировать версии WordPress, WooCommerce и PHP, commit и результаты.
4. Отдельно записать исходные ошибки, чтобы не смешать их с последствиями naming migration.

Часть runtime-проверок после удаления Core dependency уже выполняется в GitHub Actions; успешный run не означает завершённую приёмку Admin, storefront и checkout. Полный baseline на локальном тестовом сайте и браузерная приёмка остаются не завершены. До их завершения и отдельного согласованного старта массовое переименование PHP/CSS/JS не начинать.

## 6. Следующий порядок

1. Завершить статическую проверку всех функциональных участков, открытых после удаления Core gates.
2. Провести baseline runtime check на тестовом сайте.
3. Обновить полный PHP class/method cross-reference уже для PRO 5.7.00.
4. Сопоставить старые 174 CodeMatrix method mappings с фактическим PRO source.
5. Подготовить отдельную карту новых PRO-only classes/methods.
6. Начать переименование по слоям и небольшими коммитами, сверяясь с `docs/NAMING-STANDARD.md`.
7. После каждого слоя обновлять этот документ и профильные audit maps.


## 9. PRO 5.7.00 — class/method cross-reference (2026-12-30)

The complete structural register is in [`docs/PRO-PHP-METHOD-CROSS-REFERENCE.md`](PRO-PHP-METHOD-CROSS-REFERENCE.md); literal consumer references across all 37 PRO class files are recorded in [`docs/PRO-METHOD-CONSUMER-REFERENCES.md`](PRO-METHOD-CONSUMER-REFERENCES.md).

### Verified inventory

- **37 PRO classes** inventoried.
- **1,587 class-level PHP method declarations** inventoried across those classes.
- **174 class-scoped historical Core method mappings** recorded (147 original plus 27 later mappings).
- 164 old declarations are present in the corresponding PRO class.
- 2 methods are implemented in a different PRO class from the historical Core location:
  - `b2bking_individual_pricing_fixed_price()`: Core → Public.
  - `b2bking_disable_payment_methods()`: Public → Core.
- 8 historical methods are absent from their mapped PRO class. These are listed in the cross-reference document and must be classified before any removal or rename.
- Two Settings wrappers in the historical map do not have a target name recorded there; these remain unresolved naming entries.

This is a class-scoped declaration inventory, not yet a complete consumer/call-chain audit. The consumer scan found 159 of 167 unique historical method identifiers in the 37 active PRO class files (619 literal occurrences; 37 identifiers appear in multiple files). The eight absent names have no literal occurrence in the scanned class files. Active bootstrap review also confirmed that the three parallel Core-named source copies are not loaded by the current plugin bootstrap. Nine sequential naming passes have now renamed thirty-nine historical methods: six Admin post-type registration methods, three Global Helper methods, five custom-role Admin methods, five customer-group Admin methods, five Dynamic Rules Admin methods, five offer/group-column Admin methods, five user-profile/category-visibility Admin methods and five category/product-visibility Admin methods. All known references across Admin, Public, Activator, Core, Dynamic Rules, Dynamic Rule Conditions and Group Rules were updated. Runtime PHP 8.2/8.5, static checks and all Legacy/HPOS combinations passed after pass 9. Remaining work is semantic: verify visibility, signatures, static usage, callbacks/hooks and internal callers for the other 165 historical mappings; classify the eight absent names; and review platform/API contracts in the 30 PRO-only classes.

### Current naming direction

The user decision recorded above supersedes the historical Core reference's compatibility-wrapper approach: do not preserve B2BKing aliases or wrappers. Use the old mapping only as a navigation source for CodeMatrix naming. Keep required WordPress/WooCommerce and third-party contracts; rename product-owned internal and stored identifiers to CodeMatrix B2B.

**Validation source:** GitHub `main` at source commit `1df3251875d0e26e0f28ff1f12ff9942fad314f0`. This cross-reference is static analysis, not runtime acceptance.


## 11. Naming pass 4 — custom-role Admin methods (2026-12-30)

Five custom-role Admin methods were renamed in `admin/class-b2bking-admin.php`; the metabox security regression test was updated. Hook registrations and the nested metabox callback now point to the CodeMatrix method names. Runtime PHP 8.2/8.5, Legacy/HPOS and static PHP 8.2–8.5 checks passed. Four passes have renamed fourteen historical methods in total. No B2BKing compatibility wrappers were introduced.


## 12. Naming pass 5 — customer-group Admin methods (2026-12-30)

Five customer-group Admin methods were renamed in `admin/class-b2bking-admin.php`; the metabox-save security regression test was updated. The consumer scan showed these identifiers were confined to the Admin class. Runtime PHP 8.2/8.5, Legacy/HPOS and static PHP 8.2–8.5 checks passed. Five passes have renamed nineteen historical methods in total. No B2BKing compatibility wrappers were introduced.


## 13. Naming pass 6 — Dynamic Rules Admin methods (2026-12-30)

Five Dynamic Rules Admin methods were renamed in `admin/class-b2bking-admin.php`; the JS metabox-security test and three direct calls in `tests/runtime/wp-smoke.php` were updated. The first runtime attempt correctly exposed the stale runtime fixture calls; the corrected final runtime, Legacy/HPOS and static matrices all passed. Six passes have renamed twenty-four historical methods in total. No B2BKing compatibility wrappers were introduced.


## 14. Naming pass 7 — offer metaboxes and group columns (2026-12-30)

Five Admin methods were renamed in `admin/class-b2bking-admin.php`; all callback references were updated. The repository consumer scan found no references outside the Admin class and no test references. Runtime PHP 8.2/8.5, Legacy/HPOS and static PHP 8.2–8.5 checks passed. Seven passes have renamed twenty-nine historical methods in total. No B2BKing compatibility wrappers were introduced.


## 15. Naming pass 8 — user profile and category visibility Admin methods (2026-12-30)

Five Admin methods were renamed and the profile bulk-save security test updated. The similarly named demo method was intentionally excluded by exact-identifier matching. Runtime PHP 8.2/8.5, Legacy/HPOS and static PHP 8.2–8.5 checks passed. Eight passes have renamed thirty-four historical methods in total. No B2BKing compatibility wrappers were introduced.


## 16. Naming pass 9 — category and product visibility Admin methods (2026-12-30)

Five category/product-visibility methods were renamed in `admin/class-b2bking-admin.php`; all callback references were updated. The consumer scan found no references outside Admin and no test/runtime fixture references. Runtime PHP 8.2/8.5, Legacy/HPOS and static PHP 8.2–8.5 checks passed. Nine passes have renamed thirty-nine historical methods in total. No B2BKing compatibility wrappers were introduced.


## 17. Naming pass 11 — Settings descriptions and tab helpers

Five Settings methods were renamed in `admin/class-b2bking-settings.php`: three registration description callbacks, `b2bking_isactivetab`, and `b2bking_current_tab_setting_content`. All call sites and callback references in the Settings class were updated. Existing Settings API IDs, option names, and stored values were preserved. Regression coverage was expanded to all seven Settings methods renamed in passes 10 and 11. Static CI passed on PHP 8.2–8.5; Runtime CI passed on PHP 8.2/8.5; Legacy/HPOS passed across both storage modes and PHP versions.

## 18. Naming pass 12 — registration role dropdown callback (2026-12-30)

Renamed `b2bking_registration_roles_dropdown_setting_content` to `codematrix_b2b_render_registration_roles_dropdown_setting_content` in `admin/class-b2bking-settings.php`. The consumer inventory recorded two occurrences, both in the same class; the field registration and declaration were updated. The Settings API field ID, option name and stored value were not changed. The Settings naming regression test now covers the renamed callback. CI validation is pending.


## 19. Naming pass 13 — Admin menu and Settings entry methods (2026-12-30)

Renamed four methods in `admin/class-b2bking-admin.php`: `b2bking_settings_page` → `codematrix_b2b_register_admin_menu`, `b2bking_action_links` → `codematrix_b2b_filter_plugin_action_links`, `b2bking_settings_init` → `codematrix_b2b_initialize_plugin_settings`, and `b2bking_settings_page_content` → `codematrix_b2b_render_settings_page`. Both references for each exact identifier were updated. Added a regression test that checks declarations, references and absence of the old names. WordPress menu slugs, plugin file paths, filter names, options and persisted values remain unchanged. CI validation pending.


## 20. Naming pass 14 — Admin welcome, tools and reports callbacks (2026-12-30)

Renamed four Admin callbacks in `admin/class-b2bking-admin.php`: `b2bking_maybe_redirect_to_welcome_page` → `codematrix_b2b_maybe_redirect_to_welcome_page`, `b2bking_welcome_page_content` → `codematrix_b2b_render_welcome_page`, `b2bking_tools_page_content` → `codematrix_b2b_render_tools_page`, and `b2bking_reports_page_content` → `codematrix_b2b_render_reports_page`. Updated declarations and hook/menu callback references; regression coverage checks old names are absent and new methods/references exist. WordPress hooks, admin menu slugs and stored identifiers remain unchanged. CI validation pending.


## 21. Naming pass 15 — Admin customer and user page callbacks (2026-12-30)

Renamed four Admin page callbacks in `admin/class-b2bking-admin.php`: `b2bking_customers_page_content` → `codematrix_b2b_render_customers_page`, `b2bking_groups_page_content` → `codematrix_b2b_render_groups_page`, `b2bking_b2c_users_page_content` → `codematrix_b2b_render_b2c_users_page`, and `b2bking_logged_out_users_page_content` → `codematrix_b2b_render_logged_out_users_page`. Updated both menu callback references and declarations; regression test expanded. Menu slugs and persisted identifiers were preserved. CI validation pending.


## 22. Naming pass 16 — Admin notification methods (2026-12-30)

Renamed `b2bking_onboarding_notification` → `codematrix_b2b_show_onboarding_notice`, `b2bking_review_notification` → `codematrix_b2b_show_review_notice`, and `b2bking_private_store_deactivated_notification` → `codematrix_b2b_show_private_store_deactivated_notice`. Updated method declarations and hook callback references; preserved WordPress hook names and all stored identifiers. Regression test expanded. The previous Admin test's dynamic regex escaping caused a Static CI failure; assertion implementation was corrected in commit `b5837af982dd19be57f867d09e11f467a58e5902` and is included in the current CI-triggering commit. Validation pending.

## 23. Naming pass 17 — private Admin helper methods

Four private methods in `admin/class-b2bking-admin.php` were renamed to CodeMatrix-oriented names. Exact internal references were updated; private visibility, signatures, behavior, hooks and persisted identifiers were preserved. Regression coverage was added in `tests/js/admin-settings-method-naming.test.js`. Production commit: `95fb60a1dc7870141445a91057dfb59af79f9805`; test commit: `8a8b8e021fd2ec714685fae273582e3954d4f584`. CI validation pending.


## 24. Naming-plan reconciliation — stop before the next pass (2026-12-30)

A review against `docs/NAMING-STANDARD.md`, `docs/PRO-PHP-METHOD-CROSS-REFERENCE.md` and `docs/PRO-METHOD-CONSUMER-REFERENCES.md` found that the implementation sequence in passes 12–17 was not fully reconciled with the approved naming plan before changes were made.

### Findings

- The four methods in pass 17 (`b2bking_is_undecoded_compact_product_request`, `b2bking_compact_product_request_error`, `b2bking_product_post_input`, `b2bking_is_welcome_page`) are not entries in the 174 historical method mappings. They are PRO-only/private helpers and therefore require an explicit PRO-only method-map entry and classification before they can be treated as an approved naming batch.
- The original pass 17 targets lacked the required `codematrix_b2b` prefix. This specific inconsistency, together with the same issue in passes 12–16, was corrected in the follow-up correction commits recorded in section 25.
- Passes 12–16 still require semantic reconciliation against the historical map and consumer inventory. Their PHP prefix inconsistency has been corrected; the historical mapping remains a navigation register, not an authorization to choose arbitrary methods by prefix.
- The naming standard's baseline gate remains unresolved: a local test-site baseline and browser acceptance are explicitly recorded as not completed. GitHub Actions runtime smoke and HPOS/Legacy matrices are useful automated checks, but do not satisfy the documented local baseline requirement.

### Decision for the next work

Further production renames remain paused. The already-renamed methods in passes 12–17 have had their missing PHP prefix corrected, with declarations and literal references updated in the two affected classes and regression expectations updated. This correction does not authorize the next batch. Complete the PRO-only method map and classify each candidate as internal implementation, WordPress/WooCommerce callback, external integration contract or platform/API override; finish semantic reconciliation of passes 12–16; and record the baseline status. Do not add wrappers or aliases.

### Validation snapshot

For production commit `95fb60a1dc7870141445a91057dfb59af79f9805`, Static checks and WooCommerce Legacy/HPOS compatibility completed successfully. The WordPress/WooCommerce runtime smoke workflow was still in progress at the time of this review. These automated results do not close the local baseline gate.


## 25. Correction — apply the required PHP prefix to passes 12–17 (2026-12-30)

The follow-up review confirmed that all newly selected method names from passes 12–17 had been left without the required `codematrix_b2b_` PHP prefix. Corrected the declarations and exact references in `admin/class-b2bking-admin.php` and `admin/class-b2bking-settings.php`, and updated the regression test expectations. No method signatures, visibility, callback arguments, hook names, menu slugs, settings IDs, options or stored values were intentionally changed by this correction.

Commits: Admin `d9b45b77fc44a4c6a13e619c4c1b798c56909cc7`; Settings `8afd82b34db4b08d1967e34e474e88af7b35f63e`; test expectations `09612ce89ccd9a1a3dcba81f04fe99ba93bd264d`; declaration assertion adjustment `fd9c2496f23e2d2c51d4b7341700331b7d7cb67f`.

Static repository-text review confirms that the unprefixed target names no longer occur in the two affected PHP files and that all 20 corrected names are present with the required prefix. The first Static CI run on the Admin correction exposed two test assertions that did not account for `public static function` declarations; the assertions were corrected in `fd9c2496f23e2d2c51d4b7341700331b7d7cb67f`. Static run `52759310319` for the test-expectation commit has completed the PHP 8.3 job's regression suite successfully; the full matrix was still running at the time of this update. Runtime and HPOS/Legacy validation for the corrected production commits are still pending. Baseline gate and full semantic consumer reconciliation remain open.


## 26. Semantic reconciliation and documentation correction (2026-12-30)

Reviewed the actual declarations and consumers in current `main` for passes 12–17. The methods in passes 12–16 were classified by their real roles: WordPress hooks/filters and Settings API callbacks were distinguished from internal admin-page renderers. The pass 17 helpers were confirmed as private internal request/page helpers. The four pass 17 methods have their internal call sites in the same Admin class; the renamed declarations and references are present. No method signature, visibility, hook name, menu slug, Settings API field ID or persisted option value was changed as part of the prefix correction.

Corrected the cross-reference table so its current-target column reflects the actual prefixed declarations, added an explicit pass 12–16 classification table, and marked the original consumer scan as a historical snapshot with a current-state addendum. The test intentionally retains old identifiers as negative assertions; those are test fixtures, not production references. Current Admin and Settings PHP files contain no occurrences of the 20 old method identifiers from passes 12–17.

Documentation commits: cross-reference `6d23296012461c09daf7786133eda6db28a23b05`; consumer inventory `3c9b34e1a721982bbdc6980791d4ad2dcb5322b5`; cross-reference current-target correction `ea6c0de25e3a334747b6f15bf73b76e9b7ef2902`.

Validation: Static checks for the final test assertion correction passed on PHP 8.2, 8.3, 8.4 and 8.5 (run `52759447011`). The full standalone static matrix for the updated test expectations also passed (run `52759310319`). WooCommerce Legacy/HPOS compatibility for the corrected production commits passed (runs `52759276560` and `52759286001`). Runtime smoke/browser acceptance workflows `52759276612` and `52759286004` remained in progress at the last check; they are not reported as passed. The required local baseline/browser acceptance gate remains open.

No additional production rename was made during this reconciliation. Further renames remain paused pending the complete PRO-only method inventory and the baseline decision required by `NAMING-STANDARD.md`.


## 27. Повторная сверка количества методов на текущем main (2026-12-30)

Повторно прочитаны все 37 PHP-файлов из инвентаря и пересчитаны объявления методов по исходникам текущего `main`. Обнаружено, что прежняя таблица отражала устаревшие количества для четырёх классов. Исправлены значения в `PRO-PHP-METHOD-CROSS-REFERENCE.md`:

- `B2bking`: 258 → 255;
- `B2bking_Admin`: 175 → 174;
- `B2bking_Public`: 229 → 228;
- `B2BKing_Dynamic_Rules_Pro`: 30 → 27.

**Текущий пересчитанный итог: 37 классов, 1 587 объявлений методов класса.** Это инвентаризационный пересчёт, а не утверждение, что все 1 587 методов уже семантически классифицированы или что все их consumers прослежены. Полная PRO-only карта остаётся следующим этапом.

## 28. Исправление устаревших consumers после pass 1 (2026-12-30)

При повторной проверке consumers найдено четыре устаревших статических вызова в `B2bking_Mcp::ensure_post_types()`: MCP fallback продолжал вызывать старые имена методов регистрации типов записей после их переименования в Admin. Исправлены вызовы на актуальные методы `B2bking_Admin::codematrix_b2b_register_post_type_*`. Добавлен отдельный регрессионный тест `tests/js/mcp-post-type-registration.test.js`, проверяющий наличие актуальных вызовов/объявлений и отсутствие прежних вызовов.

Это реальная ошибка в consumer references, пропущенная предыдущим проходом. Исправление сделано без дополнительного переименования production-методов. Проверка CI для новых commit ещё ожидается.


## 29. Исправление единицы подсчёта инвентаря (2026-12-30)

Повторная проверка всех 37 исходных файлов показала, что прежний regex-подсчёт включал не только методы классов, но и вложенные PHP-функции, file-level bootstrap function и функции JavaScript внутри inline script. Для инвентаря методов использован подсчёт объявлений `function` на глубине тела класса в PHP-коде с учётом переходов PHP/HTML.

Исправлены значения шести строк в `PRO-PHP-METHOD-CROSS-REFERENCE.md`:
- `B2bking`: 255 → 251;
- `B2bking_Admin`: 174 → 171;
- `B2bking_Public`: 228 → 219;
- `B2bking_Dynamic_Rules`: 38 → 36;
- `B2BKing_Purchase_Order_Gateway`: 14 → 8;
- `B2bking_Email_Controls`: 19 → 18.

**Точный текущий инвентарь: 37 классов, 1 587 class-level PHP methods.** Отдельно остаются 25 деклараций, которые regex ошибочно относил к методам: девять вложенных PHP-функций и одна file-level PHP-функция подлежат отдельному аудиту глобальных идентификаторов; три декларации находятся в комментарии и не исполняются; двенадцать inline JavaScript-функций относятся к JS-аудиту. Код продукта в этой сверке не менялся.

Это исправление заменяет предыдущий пересчёт 1 612, который тоже был недостаточно точен. Следующий этап — завершить consumer-карту оставшихся методов и отдельно проследить 25 исключённых деклараций по их фактическим контрактам.


## 30. Исправление AJAX consumers после переименований Admin (2026-12-30)

Runtime smoke на PHP 8.2 и 8.5 завершился ошибкой browser acceptance. Диагностические Playwright traces показали реальные HTTP 500 при AJAX-переключении страниц: `B2bking::b2bking_get_page_content()` вызывал уже несуществующие `B2bking_Admin::b2bking_reports_page_content()` и `B2bking_Admin::b2bking_customers_page_content()`.

В том же dispatch-блоке были обнаружены ещё четыре вызова устаревших имён. Все шесть заменены на актуальные методы Admin: groups, B2C users, logged-out users, reports, customers и tools. Добавлен тест `tests/js/admin-ajax-page-renderer-methods.test.js`, который проверяет объявления, вызовы и отсутствие прежних static calls.

Это второй подтверждённый пропуск consumers после MCP fallback. Предыдущий runtime run остаётся **failed**; успешные static checks и HPOS/Legacy не отменяют этот результат. После фикса нужен новый полный runtime smoke на PHP 8.2 и 8.5. Не считать baseline закрытым до его успешного завершения.


## 31. Repository-wide exact consumer scan for passes 1–17 (2026-12-30)

Extracted 61 legacy method identifiers from the documented naming passes and checked exact identifier boundaries across all 37 active PRO class files plus the active bootstrap, admin welcome page, checkout block registration, email templates, Dynamic Rules templates, Group Rules templates, and uninstall script.

**Result:** no exact legacy identifier remains in the active source files after the MCP and AJAX renderer consumer fixes. Earlier substring-only matches in Admin were false positives from longer, intentionally distinct identifiers (for example `b2bking_show_user_meta_profile_demo` and `b2bking_add_columns_user_table_sortable`); the final scan used identifier boundaries.

The scan also surfaced separate, older duplicate files with single-`b` names: `admin/class-b2king-admin.php`, `includes/class-b2king.php`, `modules/registration-files/class-b2king-registration-files.php`, and the 224-byte `public/class-b2king-dynamic-rules.php` forwarding file. The active root `b2bking.php` loads `includes/class-b2bking.php` (double-`b` filename), and the active Core loads the double-`b` Admin, Public and Registration Files paths. The single-`b` duplicates are not loaded by the active entrypoint and have no internal path references found in the reviewed active source. They are recorded as orphan/legacy cleanup candidates, not treated as active consumers. They have not been deleted or modified in this pass; file removal remains a separate decision after baseline verification.


## 32. Повторный runtime smoke после исправления AJAX dispatch (2026-12-30)

После замены шести устаревших вызовов Admin renderers запущен новый полный WordPress/WooCommerce runtime smoke на commit `1b42071f2f14c6e2fc0d21a38834e0f10d4063ac`.

- PHP 8.2 — **success**;
- PHP 8.5 — **success**;
- WooCommerce order storage compatibility — **success** (Legacy/HPOS matrix);
- Static checks для production fix — **success**;
- Static checks для нового `admin-ajax-page-renderer-methods.test.js` — **success**.

Runtime workflow: `52763565990`; storage compatibility: `52763565956`; static production: `52763565965`; static regression test: `52763599875`.

Подтверждено, что AJAX-переходы, которые ранее давали HTTP 500 из-за устаревших методов Reports/Customers, проходят в новом runtime прогоне. Это закрывает конкретную CI-регрессию и GitHub Actions runtime smoke gate для этого commit. Отдельная ручная проверка в локальном Herd/браузере остаётся самостоятельным пунктом baseline и не считается заменённой CI.


## 33. First-pass class-level review complete across all 37 PRO classes (2026-12-30)

The 37-class inventory now has a class-level review covering:
- WooCommerce framework overrides and payment gateway contracts;
- WordPress/WooCommerce hooks, filters, AJAX, admin page and Settings API callbacks;
- REST routes, WordPress Abilities, WP-CLI commands and email subclass contracts;
- cron/deactivation/activation lifecycle callbacks and module bootstraps;
- internal service/helper methods requiring consumer graph review.

This completes the **class-level classification pass** for all 37 inventoried classes. It does **not** mean all 1,587 methods are individually cleared for rename. The next work unit is method-by-method consumer mapping for internal helpers and dynamically registered callbacks, with tests for each changed consumer path. No blanket prefix-based rename is authorized by this milestone.


## 34. Исправление границы миграции: платформенные контракты против собственных идентификаторов (2026-12-30)

В предыдущих формулировках cross-reference некоторые собственные идентификаторы ошибочно описывались как сохраняемые контракты: custom AJAX action names, CPT/meta/option IDs, REST namespace/routes, Ability IDs, CLI command root, cron hook IDs, shortcode tags, email IDs/settings keys, custom hooks and filters. Это было слишком консервативно и противоречило актуальному решению о самостоятельном CodeMatrix B2B без B2BKing compatibility.

Теперь правило единое:
- сохраняются реальные имена hooks WordPress/WooCommerce/WPML и обязательные inherited method names/signatures платформенных классов;
- собственные B2BKing-branded identifiers и generic product-owned PHP methods переводятся на CodeMatrix B2B namespace вместе со всеми consumers;
- custom AJAX action suffixes, CPT/meta/option/transient keys, settings IDs, admin/menu/page slugs, REST namespaces/routes, Ability IDs, WP-CLI roots, cron hooks, shortcode tags, email IDs, CSS/JS handles and branded files are migration targets;
- сохраняются поведение, security checks, callback signatures, schema/data semantics and return formats, а не старые имена;
- данные мигрируются только между версиями самого CodeMatrix B2B при необходимости; B2BKing aliases/wrappers/data compatibility не создаются.

Исправлены соответствующие формулировки в `NAMING-STANDARD.md` и `PRO-PHP-METHOD-CROSS-REFERENCE.md`. Предыдущие записи о классификации остаются полезными для call graph и платформенных границ, но больше не являются основанием сохранять собственные B2BKing identifiers.


## Ретроспективная проверка переименования методов регистрации CPT

При ревизии первых двух проходов обнаружено, что шесть собственных методов регистрации CPT были переименованы с удалением префикса `b2bking_`, но без добавления согласованного префикса `codematrix_b2b_`. Это было несоответствием утверждённому стандарту, хотя само по себе не меняло логику регистрации.

Исправлены объявления и все найденные потребители в Admin, Public, Activator и MCP. Регрессионный тест расширен на все шесть методов и проверяет объявления, хуки и вызовы. Проверка полного локального сценария в Herd по-прежнему отдельна от статических и CI-проверок.


## Ретроспективная проверка нейминга проходов 3–11

Проверка исторической карты методов выявила системную ошибку: в проходах 3–11 часть собственных методов была переименована из `b2bking_*` в короткие имена без префикса продукта. Исправлены 40 уникальных имён (30 Admin, 7 Settings, 3 Global Helper); имя `clear_rules_caches` имело две реализации — в Core и Global Helper, поэтому исправлены обе декларации. Все найденные вызовы и callback-ссылки синхронизированы.

Для `wc_get_price_to_display` переименованы только методы CodeMatrix, вызываемые через `b2bking()->`. Глобальная функция WooCommerce `wc_get_price_to_display()` оставлена без изменений. AJAX action `wp_ajax_clear_rules_caches` и `wp_ajax_nopriv_clear_rules_caches` также не менялись — обновлены только callback-методы.

Добавлены регрессионные проверки для Admin, Settings и Global Helper. Это исправление нейминга и ссылок, а не подтверждение полного ручного прохождения всех сценариев в Herd.


## Ретроспективная проверка регистрации всех восьми CPT

Повторная сверка показала, что два собственных метода регистрации CPT остались с исходным префиксом: `b2bking_register_post_type_group_rules` и `b2bking_register_post_type_quote_field`. Исправлены их объявления и соответствующие `init` callback references в `admin/class-b2bking-admin.php`. Для этих двух методов других PHP/JS consumers в проверенных активных файлах не найдено. Регрессионный тест дополнен проверкой обоих методов. Одновременно исправлен неверный относительный путь к Activator в тесте: тест теперь читает фактический файл `includes/class-b2bking-activator.php`.

Итоговая проверка Admin source: все восемь CPT registration methods имеют ровно одно CodeMatrix-prefixed declaration и одну соответствующую `init` registration; старые имена восьми методов в Admin source отсутствуют. Runtime/CI и локальная Herd-проверка после этого изменения ещё должны быть подтверждены.

## Naming pass 19 — Group Rules Admin callbacks

Renamed five product-owned Admin callback methods in `admin/class-b2bking-admin.php`:
- `b2bking_group_rules_metaboxes()` → `codematrix_b2b_group_rules_metaboxes()`
- `b2bking_grule_details_metabox_content()` → `codematrix_b2b_grule_details_metabox_content()`
- `b2bking_save_group_rules_metaboxes()` → `codematrix_b2b_save_group_rules_metaboxes()`
- `b2bking_add_columns_grule_menu()` → `codematrix_b2b_add_columns_grule_menu()`
- `b2bking_columns_grule_data()` → `codematrix_b2b_columns_grule_data()`

Updated all five declarations and the matching Admin hook/callback references. Targeted scans of the relevant Group Rules module, admin JS, browser/runtime fixtures and related tests found no external direct method consumers. Added `tests/js/admin-group-rule-method-naming.test.js` to check one declaration plus one callback registration for each method and absence of the exact legacy method token. This changes PHP callback names only; CPT slug, generated WP hooks, metadata and persisted data are unchanged.

## Naming passes 20–23 — remaining Admin and order callbacks

**Pass 20 — Custom Field and Quote Field:** renamed six Custom Field methods (`custom_field_metaboxes`, `custom_field_settings_metabox_content`, `custom_field_billing_connection_metabox_content`, `save_custom_field_metaboxes`, `add_columns_custom_field_menu`, `columns_custom_field_data`) and four Quote Field methods (`quote_field_metaboxes`, `quote_field_settings_metabox_content`, `add_columns_quote_field_menu`, `columns_quote_field_data`) from the old `b2bking_*` names to `codematrix_b2b_*`. Updated all declarations and Admin callback registrations. Updated the Custom Field save guard test and added dedicated naming tests. CPT slugs, metadata and settings IDs were not changed.

**Pass 21 — Offer and Conversation:** renamed five Offer and six Conversation Admin callback methods to `codematrix_b2b_*`, including metabox render/save handlers and list-table column callbacks. Updated Admin registrations and existing save-guard test references. Added dedicated naming tests. No persisted Offer/Conversation identifiers or platform hook names were changed.

**Pass 22 — Order and billing callbacks:** renamed five order/billing callbacks. The shared `custom_woocommerce_billing_fields` method was renamed in both Admin and Public classes. Classic and HPOS WooCommerce hook names remain unchanged. The custom filter `b2bking_edit_shop_order_columns` was deliberately preserved in this method-only pass.

**Pass 23 — Order-meta callbacks:** renamed five product-owned methods for saving order metadata, retrieving order filter metadata, search fields, processing the order filter and rendering its dropdown. Updated declarations, internal calls and callback arrays. Explicitly preserved the WooCommerce action `woocommerce_process_shop_order_meta`, WordPress `restrict_manage_posts` and WooCommerce order-list/search hooks.

Dedicated regression tests were added for each batch. These are callback/method renames only; no CPT slugs, REST bases or stored data keys were changed.

## Naming passes 24–26 — user-group, common Admin and metabox helpers

**Pass 24 — User-group Admin callbacks:** renamed `b2bking_add_change_user_group_action`, `b2bking_handle_change_user_group_action`, `add_filter_by_group_filter` and `filter_users_by_filter_by_group` to their `codematrix_b2b_*` names. Updated Admin callback references and the two bulk-action security test references.

**Pass 25 — Common Admin callbacks:** renamed `b2bking_show_header_bar_b2bking_posts` to `codematrix_b2b_render_post_type_header_bar`, `b2bking_hide_backend_page` to `codematrix_b2b_hide_backend_page`, `b2bking_reorder_menu` to `codematrix_b2b_reorder_menu`, `b2bking_options_capability` to `codematrix_b2b_filter_options_capability`, and `b2bking_plugin_dependencies` to `codematrix_b2b_show_woocommerce_dependency_notice`. Updated Admin registrations and the script-declaration test's section boundaries.

**Pass 26 — Metabox transport/security helpers:** renamed `b2bking_product_form_transport_fields`, `b2bking_admin_metabox_security_fields`, `b2bking_verify_admin_metabox_save`, `b2bking_decode_compact_product_request` and `b2bking_guard_compact_product_request` to `codematrix_b2b_*`. Updated all in-class calls and the metabox security test. Added dedicated naming tests for all three batches. Nonce actions, request validation, capabilities, platform hook names and data behavior were not changed.

## Naming passes 27–28 — visibility and offer/user-list callbacks

**Pass 27 — Visibility callbacks:** renamed four Admin methods (`b2bking_page_visibility_metabox`, `b2bking_page_visibility_metabox_content`, `b2bking_sync_wpml_category_visibility_meta`, `b2bking_sync_wpml_product_visibility_meta`) and one Core method (`b2bking_general_visibility_blocks_parse_query`) to CodeMatrix-prefixed method names. Updated declarations, callback registrations and internal calls. A second exact-reference scan found one missed `add_meta_boxes` callback for the page visibility metabox; that callback was corrected and added to the regression test. WPML filter names `b2bking_sync_wpml_category_visibility_meta` and `b2bking_sync_wpml_product_visibility_meta`, the page metabox ID, and the WordPress hooks `add_meta_boxes` / `parse_query` were intentionally preserved.

**Pass 28 — Offer and user-list callbacks:** renamed five methods in Admin and Public: `b2bking_hide_offer_post` (in both classes), `b2bking_system_product_row_notice`, `b2bking_conversation_search_where`, `b2bking_add_columns_user_table_sortable`, and `b2bking_users_sortable_orderby`. Updated declarations and callback references. Preserved WordPress hooks `parse_query`, `post_row_actions`, `posts_where`, `manage_users_sortable_columns` and `pre_get_users`. Added dedicated regression tests.

## Naming pass 29 — rule calculation and product-list helpers

Renamed five Admin helper methods to `codematrix_b2b_*`: `append_saved_rule_terms`, `calculate_rule_numbers_database`, `refresh_minmaxmultiple_rules_products`, `build_minmaxmultiple_products_string`, and `get_all_products_in_category_list`. Updated all in-class calls. The static rule-number recalculation method is also called by Core, Global Helper and Dynamic Rules; all four cross-class consumers were updated. The runtime smoke fixture's direct static call was updated too. Added `tests/js/admin-rule-cache-helper-method-naming.test.js`. The method signatures and rule calculations were not changed.

## Naming pass 30 — remaining Admin CRM/category helpers

Renamed five Admin helper methods to the CodeMatrix namespace: `get_all_categories_and_children`, `show_user_meta_profile_demo`, `set_offer_credit_visible`, `get_crm_rule_type_label` and `get_crm_rule_howmuch`. Updated all in-class calls. The targeted scan found no direct consumers in Core, Global Helper, Public, Dynamic Rules, Group Rules, runtime fixtures or the checked CRM/profile tests. Added `tests/js/admin-crm-category-helper-method-naming.test.js`.

## Naming pass 31 — CRM rule helper methods

Renamed five Admin CRM helper methods to `codematrix_b2b_*`: `get_crm_rule_edit_url`, `crm_add_rule_ids`, `get_crm_rule_match_labels`, `get_crm_replace_quote_rules`, and `get_crm_customer_rules`. Updated all in-class direct calls. The active-source scan found no consumers outside Admin. Added `tests/js/admin-crm-rule-helper-method-naming.test.js`.

## Naming pass 32 — remaining CRM/dashboard helper methods

Renamed the final four Admin direct-call methods in the tracked no-callable-array inventory: `b2bking_render_crm_panel`, `b2bking_get_dashboard_data`, `get_header_bar`, and `get_global_admin_script_dependencies` to CodeMatrix-prefixed methods. Updated Admin internal calls and Core static consumers. Updated CRM panel/order-count tests, global script dependency tests, Admin script-declaration tests and the runtime smoke fixture's ReflectionMethod lookup. Added `tests/js/admin-dashboard-crm-helper-method-naming.test.js`.

## Naming pass 33 — Public offer/account helper methods

Renamed five Public/Core/Global Helper methods to the CodeMatrix namespace: `get_all_offer_products_integrations`, `user_has_offer_in_cart`, `b2bking_user_is_in_list`, `b2bking_custom_endpoints`, and `b2bking_account_endpoints`. The offer-product integration helper exists separately in Public, Core and Global Helper; all three declarations and calls were updated. The cart-offer and user-list helpers exist in both Public and Core; both copies and their consumers were updated. The two account-endpoint static methods in Public and Core static calls were synchronized. Updated the runtime smoke fixture's user-list calls. Added `tests/js/public-offer-account-method-naming.test.js`.

## Naming pass 34 — tiered pricing helpers

Renamed five Public tiered-pricing helpers to `codematrix_b2b_*`: `tiered_range_price_will_be_replaced`, `get_tiered_quantity_grid`, `get_tiered_quantity_start`, `get_tiered_quantity_range`, and `format_tiered_quantity`. Updated all internal calls in Public. The only direct test reference was in `tests/js/tiered-pricing-utils.test.js`; it was updated. Added `tests/js/public-tiered-helper-method-naming.test.js`. Method visibility, signatures, quantity-grid calculations and output values were not changed.

## Naming pass 35 — Public account, registration and bulk-order helpers

Renamed five Public methods to the CodeMatrix namespace: `b2bking_approval_pending_frontend_text`, `b2bking_registration_file_upload_failed_notice`, `b2bking_internal_bulkorder_shortcode`, `get_all_subaccounts`, and `b2bking_init_set_excluded_categories`. Updated all internal Public calls and the Core cross-class calls to `get_all_subaccounts`. The targeted scan found no other direct consumers in Global Helper, Dynamic Rules, Customer Pricing, Registration Files or the checked runtime/test files. Added `tests/js/public-account-helper-method-naming.test.js`.

## Naming pass 34 — Public registration and bulk-order helpers

Renamed four Public-class helpers to the CodeMatrix namespace: `b2king_approval_pending_frontend_text`, `b2king_registration_file_upload_failed_notice`, `b2king_internal_bulkorder_shortcode`, and `b2king_init_set_excluded_categories`. Updated all in-class direct calls and the `init` callback registration. The public shortcode tags `b2bking_bulkorder` and `b2bking_variations_table` remain unchanged; the custom action `b2bking_registration_file_upload_failed` also remains unchanged in this method-only pass. Added targeted regression tests.
 
## Naming pass 35 — Public/Core agent and dynamic-price helpers

Renamed `check_user_is_agent_with_access`, `get_current_agent_id` and `dynamic_replace_prices_with_quotes` in both Public and Core classes, updating their direct calls in each class. Renamed Public's `dynamic_rename_purchase_order_method` and its internal calls. Existing `get_all_subaccounts` declarations and consumers were already using `codematrix_b2b_get_all_subaccounts` and were checked as part of this pass. Added cross-class regression coverage. No WordPress/WooCommerce hooks, endpoint slugs, shortcode tags or persisted metadata were changed.

## Pass 35 follow-up — exact-token verification of Public direct-call inventory

A stricter token-boundary scan reconciled the historical 14 / 9 / 4 remaining-method checkpoints. The five tiered-pricing helpers and five account/registration helpers were renamed in earlier passes. Pass 35 renamed the four remaining actual legacy methods — `check_user_is_agent_with_access`, `get_current_agent_id`, `dynamic_replace_prices_with_quotes`, and `dynamic_rename_purchase_order_method` — in Public/Core and synchronized their direct consumers. All 19 methods from this no-callable-array inventory now have CodeMatrix-prefixed declarations and mapped consumers.

## Naming pass 36 — Approval-message Settings callbacks

Renamed six product-owned approval-message methods in `admin/class-b2bking-settings.php` to the `codematrix_b2b_*` namespace: frontend/email defaults, and frontend/email text field descriptions and render callbacks. Updated their Settings API callback registrations and internal static calls. Persisted option IDs, Settings API section/group IDs, and textarea field names remain unchanged. Added `tests/js/admin-approval-settings-method-naming.test.js`.

## Naming pass 37 — Core tax, fee, order-pay and sitemap helpers

Renamed five direct-call methods in `includes/class-b2bking.php` to `codematrix_b2b_*`: `b2bking_get_tax_display_override`, `add_gateways_fees`, `remove_fees`, `woocommerce_order_pay`, and `get_products_hidden_from_public_sitemaps`. Updated all direct calls in Core. The method `woocommerce_order_pay` was changed only as a PHP class method and its `$this->` call; the local output variable `$woocommerce_order_pay` was left intact. No test fixtures or external class consumers used these names. Added `tests/js/core-tax-fee-sitemap-method-naming.test.js`.

## Naming pass 38 — Core page and quote validation helpers

Renamed five Core methods to the CodeMatrix namespace: `b2bking_get_edit_post_type_page`, `b2bking_price_is_already_formatted`, `b2bking_is_login_page`, `b2bking_quote_turnstile_required`, and `b2bking_validate_quote_ticket`. Updated all direct calls in Core and the Turnstile ticket test's source-section and helper references. AJAX action identifiers `wp_ajax_b2bkingquoteverify` and `wp_ajax_b2bkingquoteupload` remain unchanged. Added `tests/js/core-page-quote-helper-method-naming.test.js`.

## Naming pass 37 — Dashboard page renderer

Renamed `b2bking_dashboard_page_content` to `codematrix_b2b_dashboard_page_content` in the Admin declaration, its Admin menu callback registration and the Core static caller. Added `tests/js/admin-dashboard-page-method-naming.test.js`. No dashboard menu slug, screen ID, capability or data identifier was changed.

## Naming pass 38 — Admin how-to notice callbacks

Renamed nine Admin how-to notice methods to `codematrix_b2b_*` and updated their `admin_notices` callback registrations. The notice HTML CSS classes and per-user dismissal meta keys were restored and deliberately preserved; they are separate UI/state identifiers, not PHP method names. Added a regression test that protects both the method names and the existing CSS classes.

## Naming pass 39 — Remaining Admin product callbacks

Renamed nine remaining Admin product-owned callback methods to `codematrix_b2b_*`: compact product insert guard, B2C options footer helper, gateway button footer helper, price import handler, product rules metabox callback, system-product release handler, formatted billing-address callback, and two coupon callbacks. Updated the runtime smoke fixture and price-import source test. Actual WordPress/WooCommerce hooks remain unchanged. For system-product release, the existing `admin_post_b2bking_release_system_product` action, form action value and nonce action remain unchanged; only the PHP callback method name changed.

A final class-level declaration scan now finds **zero Admin methods still declared with the old `b2bking_*` PHP method prefix**. This does not include the separate tracked but orphaned legacy file `admin/class-b2king-admin.php`, which is not loaded by the active bootstrap.

## Naming pass 39 — Core coupon, account-session and tiered-pricing helpers

Renamed five Core direct-call methods to `codematrix_b2b_*`: `b2bking_coupon_value_features_apply`, `b2bking_coupon_is_loading_for_subscription_cart`, `b2bking_destroy_account_sessions`, `b2bking_send_feedback`, and `b2bking_tiered_pricing_calculate_value`. Updated all direct in-class calls. The methods were confined to Core in the active-source scan; no direct references were found in Public, Global Helper, modules, runtime fixtures or checked tests. WooCommerce Subscriptions action identifiers were preserved. Added `tests/js/core-coupon-account-helper-method-naming.test.js`.

## Naming pass 40 — Core stock and visibility helpers

Renamed the final nine unprefixed methods from the Core no-callable-array inventory: `get_visibility_set_transient`, `get_visibility_set_transient_live`, `b2bking_direct_update_product_stock`, `b2bking_update_product_stock`, `b2bking_get_quantity_in_cart`, `b2bking_get_stock_quantity_addable_self`, `b2bking_increase_stock_levels`, `b2bking_reduce_stock_levels`, and `b2bking_trigger_stock_change_notifications`. Updated all direct in-class calls. The targeted scan found no external consumers in Public, Global Helper, modules, runtime fixtures or checked tests. WooCommerce stock hooks and filter names were preserved. Added `tests/js/core-stock-visibility-method-naming.test.js`.

## Pass 33 follow-up — preserve endpoint flush cache option

A broad method-name replacement had also changed the internal option `b2bking_account_endpoints_flushed`. That was outside the method-only scope and has been restored in Core and Global Helper. The existing option key remains unchanged; the endpoint helper method names and their PHP consumers remain CodeMatrix-prefixed. The regression test asserts that Core reads/writes and Global Helper deletes the original option key.

## Correction — restore the persisted account-endpoint option key

A full base-to-current source diff found one collateral string replacement from the `b2bking_account_endpoints()` method rename: the existing option key `b2bking_account_endpoints_flushed` had also been changed to `codematrix_b2b_account_endpoints_flushed` in Core reads/writes and Global Helper cleanup. This was outside the method-only pass and would stop the existing option from being read/deleted. Restored the original key in all three locations and added regression assertions in `tests/js/public-offer-account-method-naming.test.js`. The method remains CodeMatrix-prefixed; the persisted option identifier remains unchanged pending a separately planned migration.

## Correction — approval message option key preservation (2026-12-30)

Renaming the Public method `b2bking_approval_pending_frontend_text` had also changed the similarly prefixed option string inside `get_option()`. That was outside the method-only scope and did not match the Settings registration. The original `b2bking_approval_pending_frontend_text_setting` option key has been restored; the PHP method and its two call sites remain `codematrix_b2b_approval_pending_frontend_text`. A regression test now protects the stored option key.
