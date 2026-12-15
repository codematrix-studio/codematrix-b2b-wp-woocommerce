# Core + PRO single-plugin runtime checklist

**Target:** current `main` after Core dependency removal  
**Актуально на:** 2026-12-07  
**Назначение:** ручной/runtime checklist и журнал пользовательских проверок. Текущие CI run IDs, tested commit и границы автоматического покрытия ведутся централизованно в [CORE-PRO-PROGRESS.md](CORE-PRO-PROGRESS.md) и [TEST-COVERAGE-AUDIT.md](TEST-COVERAGE-AUDIT.md). Не считать текущий HEAD автоматически проверенным последним CI.

Это подробный чек-лист приёмки самостоятельного плагина. Успешный CI закрывает только конкретные автоматизированные assertions. Он не заменяет ручную браузерную проверку, локальный Herd, проверку сторонних плагинов или production migration. Нейминг и массовое переименование остаются отложенными.

> Сводный статус: [CORE-PRO-PROGRESS.md](CORE-PRO-PROGRESS.md). Покрытие и ограничения тестов: [TEST-COVERAGE-AUDIT.md](TEST-COVERAGE-AUDIT.md) и [TESTING.md](TESTING.md).

## 1. Test environment

- Use a disposable/local WordPress site, not production.
- Install and activate WooCommerce.
- Do not install or activate the separate B2BKing Core plugin.
- Install the current CodeMatrix B2B build from the tested `main` commit.
- Record WordPress, WooCommerce, PHP versions and the tested commit.
- Back up the test database before testing activation/deactivation.

## 2. Installation and activation without Core

- Install the single plugin archive.
- Activate it while the separate Core plugin is absent.
- Confirm there is no fatal PHP error.
- [x] Dashboard notice area and admin menu contain no separate Core install/activate prompt or menu item (Runtime CI #627, browser acceptance).
- [x] Plugins screen returns HTTP 200, lists no separate `b2bking-wholesale-for-woocommerce` plugin, exposes no separate-Core install link, and makes no request to that package while Dashboard/Plugins are opened (Runtime CI #627).
- [x] Main integrated plugin is the installed plugin; Runtime #613 already verifies activation without a separate Core directory. Runtime #627 verifies the Plugins screen has no separate Core row.

## 3. Admin bootstrap and assets

- Open the main plugin menu and settings.
- [x] Dashboard and Reports browser asset smoke: both screens return HTTP 200; Chartist and its tooltip plugin load successfully; `window.Chartist` is defined and no uncaught browser JS errors occur (Runtime CI #626).
- Open dashboard, reports, customers, groups, roles, fields, rules, offers, conversations and tools.
- Open an existing group, rule, offer and conversation record.
- Check browser Console and Network for JS errors and missing CSS/JS assets.
- [x] Dashboard and Reports Chartist loading: PASS in Runtime CI #626.
- [x] profile.php and user-edit.php: shared adminglobal.js/b2bking localization, SweetAlert2 and Media Library load; DataTables/Chartist do not; no uncaught JS errors (Runtime CI #626).
- [x] Legacy WooCommerce orders and HPOS wc-orders: no B2BKing adminglobal.js, Chartist or DataTables requests; no uncaught JS errors (Runtime CI #626).
- CRM Hub tab switching, customer-note persistence, file upload/download/removal, and registration approval are covered by Playwright browser acceptance in Runtime CI #49619780822 on PHP 8.2 and 8.5. This automated coverage does not replace manual local Herd acceptance or checks with third-party plugins.

## 4. Frontend and account endpoints

- Open the My Account page.
- Confirm B2B account endpoints are registered and return the expected pages.
- Check conversations, offers, subaccounts and bulk order form endpoints if enabled.
- Check the B2B registration form and its custom fields.
- Check product/catalog display for B2B and B2C users.

## 5. Payment gateways

- Enable each configured CodeMatrix B2B gateway.
- Confirm gateway classes load without Core.
- Confirm configured gateways appear at checkout.
- Complete a test checkout for each available gateway using the site's test payment configuration.
- Confirm WooCommerce Blocks checkout registration for supported gateways, if the site uses Checkout Blocks.

## 6. Bundled modules

Check the relevant settings and at least one working scenario for each enabled module:

- Customer Pricing: admin customer pricing screen and stored customer-specific price.
- Early Access: module settings and access behavior.
- Dynamic Rules: create/enable a rule and verify its effect on a test cart/product.
- Tax Exemption: enable a user tax-exemption rule, refresh checkout order review, and confirm the cache-clear callback runs without PHP errors.
- Group Rules: enable a group rule and verify its order/status behavior.
- Registration Files: upload, link, download and permission behavior.
- Price Storage: open status/analysis tools; do not start optimization or migration jobs on production data.

## 7. Activation, welcome flow and MCP

- Confirm first activation sets the welcome redirect state.
- Confirm the welcome page redirect works and respects the existing display limit.
- Confirm onboarding notification appears only within its existing time window.
- If MCP is enabled, confirm status contains `core_plugin_active: true` and `core_integrated: true`.
- Confirm MCP setup checks do not report `core_plugin_inactive`.
- Confirm other setup warnings (for example, no customer groups or disabled plugin mode) remain accurate.

## 8. WooCommerce missing/inactive guard

On a separate disposable WordPress install without WooCommerce:

- Activate the plugin.
- Confirm the WooCommerce dependency notice appears.
- Confirm the bundled customer pricing, early access, dynamic rules and group rules modules are not loaded.
- Confirm there is no fatal PHP error.

## 9. Deactivation and reactivation

- Deactivate the single plugin.
- Confirm wp-admin remains accessible.
- Reactivate it.
- Confirm CPT records, options, user meta and existing B2B data remain available.
- Confirm no separate Core plugin is required after reactivation.

## 10. Result log

For each item record `PASS`, `FAIL` or `NOT TESTED`. For failures include:

- exact page/scenario;
- full PHP error or browser Console message;
- failed request/asset URL, if any;
- reproduction steps;
- WordPress/WooCommerce/PHP versions.

Do not modify storage keys, CPT slugs, hooks, AJAX actions or compatibility aliases as a test workaround. Identify the actual failing call path first.


## 11. Runtime results — local Herd test site (2026-12-04)

**Environment:** user-reported local site `http://codematrix-b2b.test/`. Separate B2BKing Core was absent; CodeMatrix B2B was active with WooCommerce. Exact WordPress, WooCommerce and PHP versions and the exact tested commit were not recorded in this session.

### 11.1. Activation and admin

| Scenario | Result | Evidence |
|---|---|---|
| Activate CodeMatrix B2B without separate Core | PASS | User confirmed activation succeeds and plugin works |
| Dashboard, Settings, Customers, Groups, Rules, Offers | PASS | User confirmed these admin sections open |
| Registration Roles admin page | PASS with AJAX workaround | Initial page-loading warning; user clicked the built-in Disable AJAX loading option and confirmed page loaded |
| Registration Fields list | PASS for admin display | User confirmed the list opens and showed configured fields |
| Open a registration field for editing | PASS for admin display | User confirmed it opens |

### 11.2. My Account and WooCommerce account pages

| Scenario | Result | Evidence |
|---|---|---|
| My Account B2B endpoints registered | PASS | User supplied endpoint links for conversations, offers, purchase lists, bulk order and subaccounts |
| Conversations | PASS — page/empty state | Page opened; “No conversations” state and New Conversation control displayed |
| Offers | PASS — page/empty state | Available Offers page and empty state displayed |
| Purchase Lists | PASS — page/table | Table and empty state displayed; “New List” link points to the bulk order endpoint and is retained as an observation |
| Bulk Order | PASS — form display | Product search, quantity, subtotal, new row, purchase and save-list controls displayed |
| Subaccounts | PASS — page/empty state | New Subaccount control and empty state displayed |
| Orders | PASS — page/empty state | Standard WooCommerce orders page displayed |
| Edit Account | PASS — save | User confirmed profile changes were successfully saved |
| Addresses | PASS — display and save | Billing address displayed; shipping address empty state displayed; user confirmed address operation works |

### 11.3. Registration — submission and approval

**User-confirmed local runtime results:**

| Scenario | Result | Evidence |
|---|---|---|
| Registration settings and custom fields display | PASS | Settings page, Registration Fields list and individual field editor opened |
| Public B2B registration form displays configured fields | PASS | Additional registration fields appeared on `/my-account/` |
| Submit registration with manual approval role | PASS | User submitted a test registration using role `тест1`, configured for Manual approval and default group `Тестовая группа` |
| Manual approval state | PASS | WordPress displayed the manual-review confirmation; new account appeared with status “Ожидает подтверждения” |
| Approve the pending account | PASS | User confirmed approval completed successfully |

#### Registration submission — source audit

The current `main` call path was traced without changing source:

1. WooCommerce registration hooks call `b2bking_save_custom_registration_fields()` from both `woocommerce_created_customer` and `user_register`; the `b2bking_registration_data_saved` guard prevents duplicate processing.
2. The selected registration role is accepted only if it is a published, enabled `b2bking_custom_role` and is not marked non-selectable. Its value is stored as `b2bking_registration_role`.
3. For a role configured for manual approval, the code stores `b2bking_account_approved=no` and its configured group in `b2bking_default_approval_manual`. The approval UI reads that value and preselects the corresponding customer group.
4. On approval, the existing approval handler sets `b2bking_account_approved=yes`, assigns the chosen group, and sets `b2bking_b2buser=yes` (or `no` for B2C).
5. Enabled custom registration field values are stored as `b2bking_custom_field_{ID}` user meta; billing-connected fields are also copied to the corresponding billing user meta.

**Remaining distinction:** persistence of a submitted custom-field value in the resulting user profile has not been separately confirmed. The registration, pending state and approval workflow themselves are runtime PASS based on the user's report.
 
### 11.4. Remaining runtime coverage

The following checklist areas have not yet been confirmed in this session:
- actual creation/use flows for conversations, offers, purchase lists, bulk orders and subaccounts;
- B2B and B2C product/catalog visibility and pricing;
- configured payment gateways and test checkout;
- enabled bundled module scenarios (Customer Pricing, Early Access, Registration Files, Price Storage); for Customer Pricing, the test buyer's Pricing tab and its initial empty state are now confirmed at runtime (§11.16). Product search/results, price entry, tiers, save/delete, CSV import/export and storefront application remain untested. Dynamic Rules administration is partially verified as detailed in §11.7, but its effect on cart/product pricing remains untested. Group Rules administration and behavior remain NOT TESTED as detailed in §11.8.
- first activation welcome flow and MCP status, if enabled;
- WordPress user edit/profile controls: PASS for the previous implementation — `adminglobal.js` and `b2bking` localization load; CRM Hub tabs switch; Approve action completes successfully. The asset-scope refinement commit `202caa93f556b89fa87a49e20a76f43aff44fd5c` is now browser-verified in Runtime CI #626 (§98).
- activation without WooCommerce — PASS in Runtime CI #616 (§96);
- plugin deactivation/reactivation — PASS in Runtime CI #613 and #1480; persistence of existing CPT records, options, user meta and all B2B data remains NOT TESTED.

**Status update:** runtime testing has confirmed the scenarios above from user feedback. This is not a full single-plugin acceptance sign-off. Continue only with remaining meaningful functional scenarios; do not repeat the already-confirmed page-opening checks.


### 11.5. User profile admin assets — Core/PRO responsibility transfer and runtime verification

- User confirmed the approval button was tested on `/wp-admin/user-edit.php?user_id=2&wp_http_referer=%2Fwp-admin%2Fusers.php`.
- Before the single-plugin fix, browser inspection showed the approval button existed, but `adminglobal.js` was absent from the page and `b2bking` was undefined. The click therefore had no JavaScript handler to execute.
- **Original architecture — verified against both reference branches:**
  - In `reference-core`, `B2BKing Core` registers `load_global_admin_resources()` on `admin_enqueue_scripts` and globally enqueues its `adminglobal.js` on admin pages, including `user-edit.php` and `profile.php`. It also localizes the `b2bking` object required by the approval and CRM handlers.
  - In `reference-pro`, PRO's own `load_global_admin_resources()` is guarded by `defined('B2BKINGCORE_DIR')`. Its internal B2BKing-screen condition excludes user profile screens; those screens receive `wp_enqueue_media()` only from the fallback branch.
  - This is an intentional division of responsibility in the original Core + PRO architecture: Core supplies global admin assets; PRO supplies its feature markup and handlers. The source comparison does **not** establish a defect in the original commercial PRO module.
- **Single-plugin integration change:** after removing the separate Core dependency, that global asset provider was no longer present. The unified plugin therefore had to enqueue the global admin script and its `b2bking` localization on `user-edit.php` and `profile.php` itself. Those hooks were added to the global admin-resource condition.
- Implementation commit: `ed780c6d09f31c7aaa15905bbcf4afcab67c7456`.
- The approval click handler in `admin/assets/js/adminglobal.js` is functionally the same in `main` and `reference-pro`; the issue was the missing script/localized data on the profile screen after Core's global enqueue responsibility was removed.
- **Runtime PASS (user-confirmed):** after updating the local site, `typeof b2bking` returned `object` and the page contained `adminglobal.js`; CRM Hub tabs switched correctly; the Approve action completed successfully.
- `b2bking_dashboard` is localized only on B2BKing dashboard/plugin screens; it is not the required approval-handler object on the user profile page.



### 11.6. User profile admin asset scope refinement

- Code change: `202caa93f556b89fa87a49e20a76f43aff44fd5c`.
- User profile screens now receive the Media Library separately. The shared `adminglobal.js` and complete `b2bking` localization remain enabled for CRM Hub tabs, approval and file actions.
- DataTables, DataTables Buttons, JSZip, pdfmake and Chartist are now limited to B2BKing admin screens and are not enqueued by this loader on `user-edit.php` or `profile.php`.
- **Runtime status after this commit: PASS** — Runtime CI #626 (§98) verifies both profile screens, shared CRM assets/localization, SweetAlert2, Media Library, and absence of DataTables/Chartist. It also verifies no uncaught browser errors. CRM Hub tab/Approve/file-control interactions remain a separate manual acceptance item.

### 11.7. Dynamic Rules — admin save workflow (2026-12-04)

**Correction to the previous entry:** this sequence was initially misclassified as Group Rules. Static source inspection identifies it as the **Dynamic Rules** editor:

- The exact validation text shown by the user is localized as `value_conditions_error` in `admin/class-b2bking-admin.php`.
- The same validation text exists in the read-only `reference-pro` branch, so it is inherited PRO behavior, not a regression introduced by the Core integration.
- The corresponding condition controls (Cart Total Value, Category / Tag Product Value, Product Value) are part of the Dynamic Rule metabox for post type `b2bking_rule`. The Group Rule editor uses a different post type and group-change/order-value fields.

**User-confirmed local runtime observations:**

| Scenario | Result | Evidence / limitation |
|---|---|---|
| Start creating a rule | PASS — editor flow | WordPress displayed “Черновик записи обновлён.” |
| Save/publish with value conditions | PASS after correcting the option combination | B2BKing displayed its compatibility validation while “Apply discount as sale price” was enabled; after the user disabled that option, WordPress displayed “Запись опубликована.” |
| Reopen/update the published rule | PASS — admin save | WordPress displayed “Запись обновлена.” |
| Record appears in a list | User-confirmed | User confirmed it appears; the exact list screen was not independently captured in this chat |

**Validation behavior:** Cart Total Value, Product Value and Category Value conditions are incompatible with “Apply discount as sale price”. This is confirmed as existing PRO validation, also present in `reference-pro`; it is not treated as a Core/PRO integration defect.

**Not yet verified:** actual application of the published Dynamic Rule to a matching product/cart and the resulting price/discount. Do not mark Dynamic Rules functional behavior fully PASS until tested.

**Scope:** user-reported observations from local Herd. Exact tested commit and WordPress/WooCommerce/PHP versions were not recorded.


#### 11.7.1. Dynamic Rules — automated browser acceptance (2026-12-06)

**Browser acceptance: PASS — Runtime CI #476** ([47686225976](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47686225976)), commit `6dda9b81c748da25fd46965dda20128fdea271e8`. **Static CI #1254** ([47686226049](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47686226049)) passed on the same commit.

Disposable WordPress + WooCommerce CI site, administrator browser session, Chromium and 25 temporary Dynamic Rules fixtures. Verified through the browser UI:
- list initial load and real registered admin-ajax response;
- search for a unique fixture, clear filters, and Enabled status filter;
- Grid/List view switching and second-page pagination;
- Add New Rule navigation and editor form initialization;
- visible custom rule-type dropdown selection and rule-name input;
- create a Discount (Percentage) rule through the editor and receive the saved rule ID;
- verify the editor transitions to Edit mode, change the title and save the same rule ID again;
- return to the list and find the updated title;
- select two temporary rules, bulk enable and bulk disable them, and verify the visual states;
- bulk delete the selected rules, confirm the dialog, and verify that both cards disappear after the list reload;
- no uncaught browser JavaScript errors.

The browser fixture seed and cleanup run in CI; cleanup executes even when the browser test fails and removes list fixtures and the rule created by the UI test. Runtime workflow also passed the existing Dynamic Rules HTTP AJAX regression, Price Storage MyISAM, MCP Adapter HTTP transport and plugin deactivate/reactivate stages.

**Still NOT TESTED:** individual UI delete, published rule application on storefront, classic cart/checkout, and variable-product/variation quantity flow. Bulk enable/disable/delete are verified, but this does not prove end-to-end rule functionality.

### 11.8. Group Rules — runtime status

**Status: PARTIALLY VERIFIED in disposable WordPress/WooCommerce CI.** The admin editor/list CRUD flow, AJAX-page lifecycle cleanup, server-side order evaluator, registered order-status handler and scheduled periodic batch are now covered. Local Herd/production acceptance and the HPOS/classic storage matrix remain NOT TESTED.

**Actual Group Rules screens:**
- List: `admin.php?page=b2bking_group_rules_pro`.
- Editor: `admin.php?page=b2bking_group_rule_pro_editor`.
- This is separate from the Dynamic Rules editor/list and must not be counted as Dynamic Rules evidence.

**Browser UI coverage — PASS:**
- Creates an `All Groups → CM CRM Hub Browser Fixture Group` rule using `total_spent >= 100`.
- Verifies the save request and returned Group Rule ID.
- Updates the same record (same ID), returns to the Group Rules list, searches by updated title and confirms the card displays its source scope, target group and condition.
- Deletes the temporary rule through the per-rule UI control and verifies that the card disappears.
- Repeated script evaluation reuses the singleton Group Rules controller.
- Real admin AJAX navigation from the Group Rules editor to the list aborts the prior editor and gold-border controllers, clears its five owned debounce/notification/save-button timers and ignores a deliberately delayed save callback.

**Browser CI evidence:**
- Runtime CI [#822](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49027263861) — SUCCESS on PHP 8.2 and PHP 8.5, 28/28 browser tests per matrix job. Includes editor create/update/list/delete.
- Runtime CI [#830](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49029152770) — SUCCESS on PHP 8.2 and PHP 8.5, 29/29 browser tests per matrix job. Includes the Group Rules stale-save/timer cleanup regression plus the full CRUD flow.
- Static CI #1857 and #1860 passed across PHP 8.2, 8.3, 8.4 and 8.5.

**Server-side runtime coverage — PASS in `tests/runtime/wp-smoke.php`:**
- Creates an isolated B2B customer, target group, completed WooCommerce orders and a published PRO Group Rule.
- Calls the real `apply_group_rules_pro_on_order()` evaluator and verifies that a qualifying completed-order lifetime-spend rule assigns the target group.
- Invokes the registered `woocommerce_order_status_changed` hook and verifies the customer is promoted to the target group.
- Runs `run_periodic_cron_batch()` with an isolated one-user batch and verifies the target-group assignment and per-customer daily throttle marker.
- Rebuilds and verifies the parent account's all-time and recent order index with parent + subaccount completed orders, and confirms that subaccount orders are excluded when parent-account equivalence is disabled.

Runtime #822 and #830 both passed the full PHP 8.2/PHP 8.5 workflow after these assertions.

**Still NOT TESTED / boundaries:**
- Reversal/recalculation when an already-counted order later leaves the configured qualifying status (for example, completed → processing/refunded) is not explicitly asserted by the current fixture.
- Group Rules log output/UI is not independently verified.
- HPOS/classic order-storage matrix and local Herd/manual acceptance remain NOT TESTED.
- The browser CRUD scenario is a UI persistence test; it does not itself place an order. The separate PHP runtime fixture is the evidence for evaluator, order-status hook and cron group transitions.

**Scope:** this section supersedes the previous blanket `NOT TESTED` label for Group Rules; it does not mark every behavior of the module as fully accepted.

#### Group Rules source audit — static only (2026-12-04)

- The unified bootstrap loads `modules/group-rules/class-group-rules-pro.php` and its log class on `plugins_loaded` priority 20 when WooCommerce is active, the Early Access master switch is enabled, and the Group Rules option is enabled.
- The module registers the `woocommerce_order_status_changed` handler, periodic cron, admin menu/assets and authenticated AJAX handlers.
- When initialized, it removes the legacy processing/completed order-status callbacks to avoid running the old and new Group Rules engines twice.
- The PRO module file in `main` has the same blob SHA as `reference-pro`; no Core-removal-specific code difference was found in that module.
- This is source-level confirmation only. It does not establish that the custom Group Rules UI, order index, automatic group transition or log works at runtime.


### 11.9. Payment gateways — source audit (2026-12-04)

**Static review completed; runtime remains NOT TESTED.**

- The central gateway loader checks `WC_PLUGIN_FILE` before including gateway classes.
- Invoice Payment and Purchase Order gateway classes are included when WooCommerce is active. Company Approval is included/registered only when `b2bking_enable_company_approval_setting` is enabled.
- Classic gateway registration uses `woocommerce_payment_gateways`; supported Checkout Blocks integrations are registered through `woocommerce_blocks_loaded` and guarded by the WooCommerce Blocks base class, gateway class and block-file existence checks.
- The Invoice, Purchase Order and Company Approval PHP gateway files have identical blob SHAs in `main` and `reference-pro`.
- The four payment-method Blocks PHP classes (Invoice, Purchase Order, Company Approval and Credit) also have identical blob SHAs in both branches. The Invoice, Purchase Order, Company Approval and Credit checkout JavaScript files exist in `includes/blocks/` and are identical to `reference-pro`.
- Hybrid-mode order list columns have both classic `shop_order` hooks and HPOS `wc-orders` hooks in the Admin class.
- No Core-specific gate or missing Core responsibility was identified in the reviewed gateway registration path. No payment gateway code change is warranted from this static pass.

**Still required on the local WooCommerce site:**
1. Open WooCommerce → Settings → Payments and confirm Invoice Payment and Purchase Order are configurable.
2. Enable each test gateway and confirm it appears in classic checkout.
3. If using Checkout Blocks, repeat availability checks in Blocks checkout.
4. Submit a test order using the configured test gateway; verify order status, order meta and thank-you page.
5. If Company Approval is enabled, verify the subaccount order flow separately.
6. Check both classic and HPOS order edit/list screens if the site uses HPOS.

**Limitations:** no checkout was executed from this repository session; no runtime PASS is claimed. The Credit Blocks adapter is conditional on an existing `B2BKing_Credit_Gateway` class; no class declaration or gateway PHP file for that class was found in the reviewed first-party tree, so that conditional path is not counted as an available gateway without further evidence.

### 11.10. Activation, welcome flow and MCP — source audit (2026-12-04)

**Static review completed; runtime remains NOT TESTED.**

- The plugin bootstrap registers `b2bking_activate()` as the activation hook; it loads `B2bking_Activator` and calls `B2bking_Activator::activate()`.
- Activation registers the main CPTs needed by setup, clears the account-endpoint flush marker for the next request, initializes first-activation metadata and calls `b2bking_set_welcome_redirect_state()`.
- Welcome redirect state is stored per activating user in `b2bking_redirect_to_welcome_page`; the shown counter is capped at two. The Admin constructor registers the `admin_init` redirect callback and a hidden `b2bking_welcome` page. The redirect respects capability checks and skips AJAX, network-admin and bulk-activation contexts.
- The MCP class is included by the plugin bootstrap and calls `B2bking_Mcp::init()` at the end of its file. It registers WordPress Abilities API category/ability hooks; registration is inert when the relevant Abilities API functions are unavailable.
- MCP store status preserves `core_plugin_active: true` as a legacy compatibility alias and adds `core_integrated: true`. The current `main` implementation does not contain the obsolete `core_plugin_inactive` setup check.
- No missing Core dependency was found in the reviewed activation/welcome/MCP call paths.

**Still required on the local site:**
1. Verify first activation redirects to the welcome page once and that the counter/redirect state behaves as intended on a subsequent admin visit.
2. If the WordPress Abilities API/MCP Adapter is installed and MCP is enabled, verify the B2BKing category and abilities register and the store configuration response reports the integrated Core compatibility fields.
3. Confirm setup checks do not report a missing standalone Core.

**Limitations:** source inspection only. No activation cycle, welcome redirect or MCP ability call was executed in this session; no runtime PASS is claimed.

### 11.11. Dynamic Rules — source audit (2026-12-04)

**Static review completed; runtime effect remains NOT TESTED.**

- The plugin bootstrap includes `public/class-b2bking-dynamic-rules.php` through the central `B2bking` constructor. The dynamic-rule implementation file in `main` is byte-for-byte identical by blob SHA to `reference-pro`.
- `B2bking_Dynamic_Rule_Conditions` is loaded and initialized from the main plugin bootstrap. Its shared `b2bking_applied_rules` filter is reached by `B2bking_Globalhelper::get_rules_apply_priority()`; the condition evaluator is therefore connected to the existing rule-priority path.
- The Dynamic Rules editor validation string for value conditions versus “Apply discount as sale price” is present in both `main` and `reference-pro`. It is existing PRO validation, not a Core-removal regression.
- All five direct `B2bking_Dynamic_Rules::method` references found in the central class resolve to declared public static methods. This is a name-resolution check, not runtime execution.
- No Dynamic Rules implementation change was justified by this source comparison.

**Still required:** test the rule published in the admin workflow against a matching product/cart and verify the actual resulting price/discount. The save/publish messages do not prove rule execution.

### 11.12. Bundled modules — source parity audit (2026-12-04)

Compared the current module entry files in `main` with the read-only `reference-pro` branch:

| Module | Source parity |
|---|---|
| Customer Pricing | Identical |
| Dynamic Rules PRO module | Identical |
| Group Rules PRO module | Identical |
| Group Rules log | Identical |
| Price Storage | Identical |
| Registration Files | Identical |
| Early Access | Expected differences only; see below |

The only substantive difference found in `modules/early-access/access.php` removes license key and license email values from the Early Access feedback email content. The main branch still sends feedback type, message, site/WordPress/B2BKing version, user email/role and submission time; feature title remains included when provided. The other difference is a comment updated to remove the obsolete License menu reference. No Core gate or Early Access feature-flow change was found in this file comparison.

**Conclusion:** no additional Core-to-PRO module code transfer was indicated by this parity pass. This does not replace runtime tests for Customer Pricing, Early Access, Registration Files or Price Storage.

#### Group Rules AJAX mutation scope — proactive fix (2026-12-04)

Static review found that the inherited PRO handlers `ajax_save_rule()` and `ajax_delete_rule()` checked the nonce and `manage_woocommerce` capability but did not verify the supplied post ID belonged to `b2bking_grule`. The original `reference-pro` file had the same omission.

In `main`, both handlers now reject missing IDs and records whose post type is not `b2bking_grule` before calling `wp_update_post()` or `wp_delete_post()`. Other Group Rules AJAX handlers were also inspected: toggle, reorder and bulk operations already validate the Group Rules post type; all eight registered AJAX handlers resolve to declared methods and include nonce and capability checks.

- Code commit: `5ee6ff442e8429556a7aa41c882a11538ad87fd2`.
- Static verification after the change: both new type guards are present before the respective mutation calls.
- Runtime: NOT TESTED. The guard rejection paths and normal save/delete behavior still require a local test.

#### Group Rules subaccount order aggregation — proactive fix (2026-12-04)

Static review found that the order-status handler normalizes a subaccount's order to its top parent account, but the initial recent-history rebuild and all-time totals queried only the parent customer ID. Existing subaccount orders could therefore be omitted from a parent's Group Rules thresholds, while later status-change deltas were applied to the parent index.

The Group Rules order index now resolves the parent plus descendant subaccount IDs from `b2bking_subaccounts_list` when `b2bking_enable_parent_account_equivalence` is enabled. A visited-ID set prevents cycles. The same ID set is used for recent-order rebuilds, HPOS SQL totals, classic post-based SQL totals and the WOOCS batched fallback. When parent-account equivalence is disabled, only the current customer ID is included.

- Implementation commits: `bd7ed6a` and `dd97ce6` (final static correction/verification in `dd97ce6`).
- Static verification: all four query paths use the account customer-ID set; the classic SQL argument order matches its placeholders.
- Runtime: NOT TESTED. A qualifying parent/subaccount order scenario must still be exercised locally. No PHP lint or checkout/order runtime test is claimed.

#### Group Rules order-index initialization and date-condition cache — proactive fix (2026-12-04)

Two more inherited consistency issues were found in the same order-index path:

- An initialized index with an empty recent-days map (for an account with no orders in the rolling window) was rebuilt on every evaluation because the fast-path required both `init` and non-empty `days`. It now trusts the explicit `init` marker, including a valid empty map.
- `days_since_first_order` and `days_since_last_order` previously queried only the parent customer ID. They now compare the earliest/latest completed order across the same parent/subaccount ID set used by the order index.
- Order-status changes now invalidate both first/last-order-date transients as well as spent/count transients. The first status-change initialization path also invalidates those caches after rebuilding.

Code commit: `c73ad59`. Static verification confirms the initialized-empty fast path, subaccount-aware date lookup and first/last cache invalidation. Runtime remains NOT TESTED; no PHP lint was run in this session.

#### Group Rules transient invalidation — persistent Object Cache fix (2026-12-04)

The previous invalidation deleted matching transient rows directly from the WordPress options table. That does not reliably evict values held by Redis/Memcached or another persistent Object Cache.

The Group Rules spend/count/first-last-date caches now:
- register each per-user cache key in `b2bking_grpro_transient_keys`;
- remove tracked keys through WordPress `delete_transient()` so both database and object-cache layers are invalidated;
- retain direct SQL cleanup for legacy database transient rows;
- use versioned cache-key prefixes so values left in a persistent cache by older plugin versions are not reused after upgrade.

Code commits: `3ac17ff` and `22364e9`. Static verification confirms all spend/count/date cache writes use the tracking helper; the separate global rules-list cache remains independent. Runtime with a persistent Object Cache is NOT TESTED.

#### Group Rules cron lifecycle — proactive fix (2026-12-04)

The Group Rules module previously registered its deactivation cleanup only when the optional module itself was loaded. If the module/master switch was disabled or WooCommerce was unavailable, the cleanup hook was absent and an already scheduled recurring event could remain in WP-Cron.

- The main plugin now registers an unconditional deactivation cleanup, with a fallback when the optional module class is not loaded.
- An early `init` cleanup removes the Group Rules cron event and batch-state options whenever WooCommerce or the Early Access / Group Rules switches are disabled.
- The module-level conditional deactivation registration was removed to avoid duplicate cleanup hooks.
- The active-module path still schedules the recurring event on `init` after the cleanup check.

Code commits: `801b42b`, `6745375`, `40023ff`. Static verification only; no plugin deactivation/reactivation or cron runtime test is claimed.

### 11.13. Group Rules — legacy CPT interface vs bundled PRO interface (2026-12-04)

**Source audit only; both admin entry points intentionally remain visible during development. No menu, route, CPT or data changes were made in this audit.**

- The legacy WordPress screen is the native CPT list/editor at `edit.php?post_type=b2bking_grule`. It uses the registered `b2bking_grule` post type, the legacy Rule Details metabox and `b2bking_save_group_rules_metaboxes()`.
- The bundled PRO screen is `admin.php?page=b2bking_group_rules_pro`, with its separate editor at `admin.php?page=b2bking_group_rule_pro_editor`. It uses custom templates and AJAX handlers.
- Both interfaces read and write the same `b2bking_grule` posts. The PRO save handler writes both its newer metadata keys and the legacy keys for backward compatibility.
- The legacy metabox exposes only the original condition set (total spent, previous-year/month order value), source group selection including multiple groups, and destination group. The PRO editor exposes a broader condition set (lifetime spend/order count, first/last-order age, rolling windows, previous and current year/quarter/month spend and order count), comparison operators including ranges, a single source-group choice, and a target group. The PRO list also adds filtering, grid/list views, pagination, bulk actions, ordering and a separate log screen.
- **Metadata desynchronization confirmed by source inspection:** the legacy save handler updates only legacy keys such as `b2bking_rule_applies`, `b2bking_rule_howmuch`, `b2bking_rule_agents_who` and `b2bking_rule_who`; it does not synchronize the newer PRO keys (`b2bking_rule_operator`, `b2bking_rule_threshold`, `b2bking_rule_source_groups`, `b2bking_rule_target_group`, etc.). The PRO editor and runtime evaluator read the legacy condition key, but prefer the newer PRO keys for operator, threshold, source group and target group, falling back to legacy values only when the newer values are empty. Consequently, a legacy edit can change the condition while leaving the threshold, operator, source and destination stale in both the PRO editor and rule evaluator. The exact runtime impact still requires a local reproduction.
- The legacy save handler also sets `b2bking_post_status_enabled` to 1 whenever it saves a Group Rule. This behavior should be included in the compatibility review because it may re-enable a rule that was disabled through PRO. The PRO runtime evaluator uses this same flag, so this is not just a display discrepancy: saving a disabled rule through the legacy editor can reactivate it.
- The localized `group_rules_link` still points to the legacy CPT screen. Do not redirect or remove it until all code references and user-facing flows that consume this value have been traced.
- The existing CPT registration, REST base, legacy metabox hooks and old screen are retained for now. No deletion or hiding is justified while the feature set and metadata compatibility are still under audit.

**Next checks:**
1. On the local site, create a test rule in PRO, then open and save it through the legacy editor without changing fields; compare all relevant post meta before/after.
2. Change a shared field (threshold, source group or target group) in the legacy editor, reopen it in PRO and confirm whether the displayed values are stale.
3. Disable a rule in PRO, save it in the legacy editor, and verify whether it becomes enabled again.
4. Confirm how the runtime rule evaluator interprets the old and new metadata keys before choosing a canonical format.
5. Keep both admin entry points visible until these checks and any required compatibility fix are complete.

**Status:** source audit complete; local metadata comparison and runtime behavior NOT TESTED.

### 11.14. Синхронизация Legacy и PRO для Group Rules (2026-12-04)

**Изменения в исходниках внесены; локальная проверка WordPress ещё не выполнена.**

- Старый редактор больше не включает правило автоматически при каждом сохранении. Для нового правила статус по умолчанию устанавливается во включённое состояние только при отсутствии метаполя статуса. Существующее выключенное состояние сохраняется, а значение дублирующего поля PRO синхронизируется с ним.
- При сохранении поддерживаемых Legacy-условий обновляются соответствующие поля PRO: оператор, порог, целевая группа и исходная группа. Поля диапазона и скользящего периода сбрасываются, поскольку старый редактор их не поддерживает.
- Поддерживается выбор нескольких исходных групп в Legacy: список синхронизируется с PRO, а обработчик PRO проверяет членство пользователя в любой из указанных групп. Старые записи с multiple_options также читаются без предварительного пересохранения.
- В PRO-списке отображаются названия всех исходных групп; фильтр по группе учитывает каждую группу из списка.
- Правила с условиями или операторами, которые не поддерживаются Legacy-редактором, защищены от сохранения через него: в метабоксе показывается предупреждение, обработчик не перезаписывает метаданные. Такие правила нужно редактировать в PRO.
- Legacy-обработчик принимает только собственную форму с проверенным nonce и правом `edit_post`; автосохранения, ревизии и сохранения из PRO через `wp_update_post()` не запускают его обработку метаданных.
- При пустом множественном выборе исходных групп правило не применяется ни к одной группе; это состояние не трактуется как «все группы».
- Кеш списка Group Rules сбрасывается после Legacy-сохранения.

**Статическая проверка:** проверены точки записи метаданных Legacy, nonce/capability guard, исключение автосохранений и ревизий, чтение полей в PRO-списке и evaluator, разбор множественного списка групп и защита расширенных условий/операторов.

Кодовые коммиты: `5eb2df1`, `f6d5ac9`, `3c999f2`, `0945825`, `1418490`.

**Runtime: NOT TESTED.** На локальном стенде необходимо проверить: сохранение выключенного правила через Legacy; изменение порога/условия/источника/целевой группы в Legacy и сверку в PRO; правило с несколькими исходными группами; блокировку сохранения расширенного PRO-условия в Legacy.


### 11.15. Различение интерфейсов Group Rules (2026-12-04)

- Нативный CPT-интерфейс и его подписи обозначаются **Group Rules**. Slug `b2bking_grule`, тип записи, REST base, существующие записи и метаданные не меняются.
- Отдельный действующий интерфейс обозначается **Group Rules** в меню и заголовке страницы. Slug `b2bking_group_rules_pro`, редактор, журнал, обработчики и маршруты не меняются.
- Пункты меню не отображаются одновременно при штатной конфигурации: когда `b2bking_early_access_group_rules = yes`, PRO-модуль загружается, а регистрация Legacy CPT устанавливает `show_in_menu = false`; когда значение `no`, PRO-модуль не загружается, а Legacy CPT возвращается в меню. Legacy URL при этом остаётся зарегистрированным и может быть открыт напрямую.
- Изменены только пользовательские подписи; логика регистрации меню, доступы, сохранение и выполнение правил не затрагивались.

**Статус:** исходники и документация обновлены; отображение подписей необходимо подтвердить на локальном стенде.


### 11.16. Customer Pricing / Customer Price Lists — изучение интерфейса (2026-12-04)

**Подтверждено пользователем:** в разделе **B2BKing → Клиенты** у уже существующего тестового покупателя присутствует вкладка **Pricing**. Это подтверждает доступность вкладки, но пока не подтверждает работу Customer Price Lists.

**Предварительно определённые точки интерфейса PRO 5.7.00:**
- B2BKing → Клиенты → профиль покупателя → Pricing;
- профиль пользователя WordPress и карточка товара → Individual prices → Manage.

**Runtime-наблюдение по HTML вкладки (пользователь предоставил DOM 2026-12-04):**
- В DOM присутствует активная панель `.b2bking-crm-tab-pane[data-tab="pricing"]` и контейнер `.b2bking-customer-pricing[data-user-id="1"]`; вкладка не только отображается в меню, но и открывается для покупателя с ID 1.
- Отображается описание индивидуальных согласованных цен и кнопка **Import & Export**.
- Панель импорта/экспорта присутствует в DOM, но скрыта (`display:none`); в ней есть ссылка **Download CSV price list** с nonce-параметром и ссылка **Open Woo importer** на стандартный импортёр WooCommerce. Сами действия не запускались.
- В редакторе присутствуют поле поиска товаров и кнопка **Search**.
- Таблица имеет `data-page="1"` и заголовки **Товар**, **обычная цена (₽)**, **со скидкой (₽)**, **Действия**.
- Вместо строк товаров отображается **No customer-specific prices found.** Следовательно, для этого покупателя на первой странице сейчас не показаны индивидуальные цены; это не доказывает отсутствие цен у других покупателей.
- Никакие цены, записи и настройки не изменялись; кнопки сохранения, очистки, экспорта и импортёр не запускались.

**Текущий runtime-статус на момент первичного осмотра:**
- Pricing tab и её начальная разметка — PASS;
- пустое состояние до загрузки/поиска товаров — PASS как отображение исходного состояния;
- поиск товара и отображение найденного результата — PASS (пользователь подтвердил работу); пагинация отдельно не проверялась;
- редактирование/сохранение/удаление цен и tiers — NOT TESTED на момент этой записи; позднее общий AJAX save/clear handler проверен Runtime CI #340 (§41); раскрытие редактора tiers подтверждено в §11.16.2;
- Custom CSV import/export handlers are covered by Runtime CI #339; browser upload/download, native WooCommerce importer end-to-end and actual storefront application remain NOT TESTED.

**Актуальное состояние:** поиск существующего товара и отображение найденной строки уже подтверждены пользователем; custom CSV import/export handlers дополнительно прошли disposable runtime round-trip (#339, §40). CRM/modal save/delete и browser storefront ещё не проверены; повторять поиск товара не требуется.

**Важно:** сравнение файлов модуля Customer Pricing с `reference-pro` в §11.12 — это только source parity audit. Оно не является runtime-подтверждением Customer Price Lists. Не считать наличие вкладки доказательством работы механизма индивидуальных цен.

#### 11.16.1. Customer Pricing — статическое исследование интерфейса в main

Исследован текущий исходник `modules/customer-pricing/class-customer-pricing.php` (blob `7fd1b1a0821edf48f26040d2b291e3ca4aaab962`) и связанный JS `modules/customer-pricing/customer-pricing.js`.

**Вкладка Pricing в карточке покупателя:**
- пояснение: индивидуальные согласованные цены этого покупателя, применяемые вне группового ценообразования;
- переключатель **Import & Export**;
- в панели импорта/экспорта: ссылка на документацию Customer Price Lists, **Download CSV price list**, **Open Woo importer**;
- поле поиска товаров и кнопка **Search**;
- таблица товаров с колонками **Product**, **Regular Price**, **Sale Price**, **Actions**;
- для каждой найденной позиции: поля Regular Price и Sale Price, кнопка **Tiers** (количество уровней отображается в подписи), **Save**, удаление цен через кнопку ×;
- **Save All** для сохранения всех строк на текущей странице;
- постраничная навигация по 20 товаров;
- если индивидуальных цен нет, выводится пустое состояние с предложением найти товар/добавить индивидуальную цену.

**Уровни цен (Tiers):**
- раскрываемая панель у товара;
- минимальное количество (**Min. Quantity**) и значение цены либо скидки в процентах — зависит от настройки `b2bking_enter_percentage_tiered_setting`;
- **Add Tier** и удаление отдельного уровня;
- уровни передаются вместе с индивидуальными Regular/Sale Price.

**Отдельная точка входа — товар → Individual prices → Manage:**
- открывает модальное окно;
- поиск покупателя через Select2 (минимум 3 символа);
- таблица уже настроенных покупателей с Regular Price, Sale Price и Actions;
- позволяет добавить покупателя к индивидуальной цене товара; предусмотрены **Save**, удаление и **Save All**.

**Технический поток сохранения:**
- вкладка покупателя загружает товары AJAX action `b2bking_crm_pricing_products`;
- сохранение строки/всех строк использует `b2bking_crm_pricing_save`;
- модальное окно товара загружает данные через `b2bking_product_customer_prices`, сохранение — `b2bking_product_customer_price_save`;
- обработчик сохранения проверяет nonce и capability `manage_woocommerce`, затем записывает individual regular/sale prices и tiers, очищает product transients и B2BKing caches;
- в исходном JS Save All показывал сообщение **Saved** после завершения всех запросов независимо от их результата; при сетевой ошибке сохранения отдельной строки статус ошибки также не отображался. Исправлено в commit `a5361aabde4b1ccd43f87f0dde6f3e15ec942148`: общий статус теперь учитывает как `success: false`, так и отклонённые AJAX-запросы; отдельная строка показывает ошибку при сетевом сбое. Это статическое исправление логики интерфейса, не runtime-проверка сохранения цен.
- AJAX-обработчики Customer Pricing ранее принимали произвольные `product_id` и `user_id` после проверки nonce/capability. Исправлено в commit `78cd52d30b4923d88e32977625bc0f43e7f2dcb1`: перед выводом таблицы/модального окна проверяется существование WooCommerce product/variation и пользователя; перед записью индивидуальных цен и tiers выполняются обе проверки. Невалидные ID отклоняются через `wp_send_json_error()` до обращения к метаданным. Это статическая проверка кода; runtime rejection paths не запускались.
- экспорт CSV использует отдельный nonce-protected GET action `b2bking_customer_pricing_export_woo_csv`; импорт открывает стандартный WooCommerce product importer с параметром `b2bking_update_existing=1`.

**Границы подтверждения:** это статическое чтение исходников `main`, а не runtime-проверка стенда. Никакие записи, цены, уровни или настройки не создавались и не изменялись. Фактическое содержимое DOM у тестового покупателя, загрузка товаров/пагинация, корректность CSV и импорт, сохранение/удаление, применение индивидуальных цен на витрине остаются NOT TESTED. Не нажимать Save/Save All/× и не запускать импорт до отдельного разрешения.

#### 11.16.2. Customer Pricing — найденный товар и редактор tiers (2026-12-04)

**Runtime-наблюдения по DOM, предоставленному пользователем:**

- После первоначального пустого состояния в таблице отобразилась строка товара **Товар1** (`product_id=43`) для покупателя `user_id=1`. Это подтверждает, что таблица способна отобразить найденную/загруженную товарную строку; сам процесс ввода поискового запроса и нажатия Search отдельно в этом фрагменте не зафиксирован.
- В строке товара присутствуют пустые поля индивидуальных **Regular Price** и **Sale Price**, кнопки **Tiers**, **Save**, очистки цен (×) и статусный элемент.
- Подсказка для товара показывает `Woo Regular`, `Woo Sale`, `Group Regular` и `Group Sale` как `-`. Это только содержимое подсказки для данной строки; выводы о ценах других товаров или покупателей не делаются.
- После раскрытия **Tiers** отображается редактор уровней: поля минимального количества (`.b2bking-customer-tier-quantity`) и значения (`.b2bking-customer-tier-price`), кнопка удаления уровня (×) и **Добавить уровень**.
- В текущем DOM показана одна пустая строка уровня. Заголовок второго столбца — **% Discount**. Это соответствует отображению процентного режима в данном состоянии интерфейса; сохранение и фактический расчёт скидки не проверялись.
- Пользователь не нажимал **Save**, **Save All**, кнопки удаления или **Добавить уровень**; цены, tiers и настройки не изменялись.

**Результат runtime-проверки:**
- отображение строки товара в Customer Pricing — PASS;
- наличие полей Regular/Sale Price и управляющих действий — PASS (только отображение);
- раскрытие панели tiers и отображение пустой строки уровня — PASS (только отображение);
- ввод/добавление/удаление уровней, сохранение цен и tiers, применение цен на витрине — NOT TESTED;
- CSV export/import — NOT TESTED.

**Дальнейшая работа:** не тратить время на повторный поиск и дополнительные проверки отображения. CRM/modal AJAX save/delete handler subsequently passed Runtime CI #340 (§41); browser Save/Save All/delete flow and storefront application remain unverified. Custom CSV handler import/export round-trip passed Runtime CI #339 (§40); native WooCommerce importer remains open. Исправление отчётности об ошибках сохранения зафиксировано в source code, но его runtime-проверка не проводилась.


#### 11.16.3. Customer Pricing — валидация числовых значений (2026-12-04)

Статический аудит обработчика сохранения выявил, что wc_format_decimal() удаляет посторонние символы из строки. Поэтому некорректный ввод мог быть преобразован в другое число и сохранён вместо отклонения.

Исправлено в modules/customer-pricing/class-customer-pricing.php, commit 1dcc1e7c8721238f3a31ef6834e0dbe0527d3af2:
- Regular/Sale Price принимают пустое значение (удаление соответствующей индивидуальной цены) либо неотрицательное число; нечисловой ввод и строки с посторонними символами отклоняются.
- Для tiers проверяется структура массива; полностью пустая строка редактора пропускается, частично заполненная или некорректная строка отклоняется.
- Минимальное количество tier должно быть строго больше нуля.
- Значение tier должно быть неотрицательным; в процентном режиме значение не может превышать 100%.
- Все значения проверяются до вызова методов записи, поэтому ошибка в tier не приводит к частичному сохранению Regular/Sale Price.
- Локальный десятичный разделитель WooCommerce и точка поддерживаются; сортировка уровней и правило Sale Price <= Regular Price намеренно не навязываются.

Статус: статическая проверка кода; runtime-валидация не запускалась. Цены, tiers и настройки на стенде не менялись. Не проверять сохранение путём ввода данных без отдельного разрешения.


#### 11.16.4. Customer Pricing — поиск при альтернативном Price Storage (2026-12-04)

Статический аудит выявил несовместимость: при включённом альтернативном хранилище список Customer Pricing без поискового запроса использовал объединённый источник `wp_postmeta` + таблицу `b2bking_customer_prices`, а поиск по названию/SKU/ID переключался только на SQL по `wp_postmeta`. Если цена уже перенесена из postmeta в таблицу, поиск мог не находить товар.

Исправлено:
- Customer Pricing теперь использует `B2bking_Price_Storage::query_customer_products()` и при поиске, и при обычной загрузке, когда Price Storage не в стандартном режиме.
- Метод `query_customer_products()` получил необязательный параметр поиска; фильтр по названию, SKU и ID применяется после объединения источников meta и таблицы хранения.
- Стандартный режим хранения и его прежний SQL-путь не изменены.

Код: modules/customer-pricing/class-customer-pricing.php и modules/price-storage/class-b2bking-price-storage.php. Коммиты: aee98a012273961c9898222665c7bd2e05938588 и b2761685254bb780a05be7204a0b3883659b37ce.

Статическая проверка исходников; runtime-тест в режимах Standard/Optimized не запускался. Данные стенда и состояние Price Storage не менялись.


#### 11.16.5. Customer Pricing — статический аудит CSV и Price Storage (2026-12-04)

Проверен экспорт CSV и путь импорта через стандартный WooCommerce importer.

**Экспорт:**
- AJAX endpoint защищён nonce и capability `manage_woocommerce`; проверяется существование пользователя.
- CSV содержит ID, SKU, Name и три пользовательских meta-колонки: regular price, sale price и tiers с суффиксом user ID.
- Значения извлекаются через `get_user_product_prices()` / `get_user_product_tiers()`, а не прямым SQL чтением `wp_postmeta`. В альтернативном Price Storage `default_post_metadata` предоставляет виртуальные значения из таблицы, поэтому сам способ чтения совместим с оптимизированным хранилищем.
- Экспорт включает все существующие товары и вариации, кроме служебных offer/credit products; отсутствие индивидуальных цен выражается пустыми значениями.

**Импорт:**
- UI открывает стандартный WooCommerce product importer с `b2bking_update_existing=1`; JS устанавливает флажок обновления существующих товаров.
- CSV использует формат WooCommerce `Meta: <meta_key>` для трёх ключей индивидуальных цен. В штатном импорте это пользовательские метаданные товара; сопоставление товара выполняется по ID/SKU согласно возможностям импортёра.
- Price Storage bridge подписан на `added_post_meta` и `updated_post_meta`, распознаёт эти три ключа и ставит изменения в очередь; очередь переносит значения в альтернативную таблицу при `shutdown`. Поэтому стандартный importer проходит через штатный мост хранения, а не требует отдельного обработчика CSV.

**Ограничения и статус на дату source audit:** CSV export/import ещё не запускались. Позднее custom B2BKing CSV import/export handlers прошли disposable round-trip в Runtime CI #339 (§40): проверены ID-based product row и product/group regular/sale/tier values. Browser upload/download, native WooCommerce importer end-to-end, SKU/variation matching, blank-cell clearing, large files и Price Storage optimized-mode import bridge остаются NOT TESTED. Никакие live товары/цены не менялись.


#### 11.16.6. Customer Pricing — нулевые индивидуальные цены (2026-12-04)

Проверка валидации из §11.16.3 показала, что значение `0` допустимо для Regular/Sale Price. При дальнейшей ревизии расчёта найдено несоответствие: часть PHP-путей использовала `empty()`, которая считает строку `'0'` пустой. Нулевая индивидуальная цена могла теряться, а код продолжал расчёт с групповой/обычной ценой или групповыми tiers.

Исправлено в:
- `includes/class-b2bking.php` — административные/AJAX price getters, tiers, cart calculation и cart-item display;
- `public/class-b2bking-public.php` — storefront pricing, bundles, variations, tier tables, cart calculation и cart-item display;
- `public/class-b2bking-dynamic-rules.php` — проверка уже установленной индивидуальной цены перед применением fixed-price rule.

В этих путях пустое значение определяется сравнением `=== ''`; сохранённый `'0'` является заданной ценой. В административном AJAX-обработчике добавлен явный маркер наличия индивидуальной цены, чтобы ноль возвращался как результат, а не заменялся групповой ценой. Кэш-маркер `custom_set_price` теперь трактует `false` как отсутствие значения и допускает явную цену `0`.

Коммиты: `66813896e71e3ddd98aa4365c6c7e944755a942a`, `53c4ec8898c2ec4425b59f0b180355e03353edeb`, `023f9591f34f474eda8c26539556d93b86831ab5`.

Статус: статический анализ и проверка обновлённых исходников — выполнены; runtime-проверка нулевых цен не проводилась. Никакие значения Customer Pricing и данные стенда не менялись.


#### 11.16.7. Customer Pricing — статическая матрица приоритетов (2026-12-04)

Проверены точки применения индивидуальных цен, групповых цен, tiers и Dynamic Rules в публичном каталоге и корзине.

- Индивидуальная Regular Price применяется раньше групповых/tiered фильтров. Групповая таблица не должна заменять обычную индивидуальную цену; отдельные customer-specific tiers обрабатываются как собственная таблица покупателя.
- Fixed Price Dynamic Rule выполняется позже индивидуальной и групповой цены. При срабатывании правила он возвращает установленную правилом сумму; это не минимальное сравнение с входящей индивидуальной ценой. Проверка `custom_set_price` сохраняет уже установленную цену, если сохранённое значение совпадает, включая `0` после исправления §11.16.6.
- Customer-specific Sale Price применяется до Dynamic Rule `discount_everywhere`; динамическая скидка рассчитывается позднее от уже отфильтрованной Regular Price и при наличии подходящего правила может сформировать новый Sale Price.
- В корзине индивидуальный пересчёт Customer Pricing имеет приоритет действия `999`, а Dynamic Rule Discount Everywhere — `99999`; последний может установить рассчитанный Sale Price как цену позиции.
- Сравнение скидки с существующей стандартной WooCommerce Sale Price выключено по умолчанию. При включении соответствующий фильтр сравнивает стандартные `_regular_price` / `_sale_price`, а не индивидуальные или групповые meta цены.

Это статическая фиксация текущей унаследованной логики. Она не задаёт окончательную политику CodeMatrix B2B о том, должны ли договорные индивидуальные цены перекрывать Fixed Price / Discount Everywhere. Не менять этот порядок без отдельного решения. Runtime-комбинации цен и Dynamic Rules не проверялись; никакие цены, правила и настройки стенда не менялись.

Подробный разбор точек регистрации хуков и условий см. в аудите, §17.5.

#### 11.16.8. AJAX pricing — приоритет group tiers / Fixed Price Rule (2026-12-04)

Найдено различие между frontend и AJAX-путями: в `wp_doing_ajax()` основной класс регистрировал group-tiered callbacks с приоритетом `9999`, тем же, что у Dynamic Fixed Price Rule. Поскольку group-tiered callback добавлялся позже, он мог заменить фиксированную цену из динамического правила ценой групповой таблицы tiers.

Исправлено в `includes/class-b2bking.php`: шесть фильтров group-tiered pricing для товара/вариации/variation price arrays переведены на `1001`, как на storefront. Согласованный порядок: индивидуальная цена `999` → group tiers `1001` → Fixed Price Rule `9999`. Добавлен поясняющий комментарий рядом с регистрацией.

Коммиты: `15acc07fa49199d352381688615833334c7cb853`, `5b5edfb830f76c0362f8597d132df085fd0bca57`.

Статус: проверены исходники и значения hook priorities; runtime-комбинация group tiers + Fixed Price Rule не тестировалась. Данные стенда и правила не менялись.

#### 11.16.9. Discount Everywhere — request-local custom_set_price (2026-12-04)

Найден дефект: `custom_set_price` используется как маркер уже установленной цены для последующих ценовых фильтров, но общий `global_data` сохраняется в transient на 30 дней. Маркер из предыдущего запроса мог влиять на будущий расчёт, если совпадал с текущим значением цены.

Исправлено в `includes/class-b2bking-global-helper.php`, commit `f6606864a470d56583882a16ab3ee6fbe2d88005`. Маркер теперь request-local: старое значение исключается при чтении общего transient; split-transient mode не загружает legacy marker; сохранение не записывает маркер ни в общий, ни в split transient. Внутри текущего запроса функции продолжают обмениваться значением через `get_global_data()` / `set_global_data()`.

Статическая проверка обеих конфигураций хранения — выполнена; runtime-проверка не запускалась. Прочие ключи общего кэша и сроки их хранения не менялись.

**Зафиксированное расхождение для отдельного решения:** Discount Everywhere на витрине может пересчитать уже существующую индивидуальную/групповую Sale Price от filtered Regular Price. В корзине Customer Pricing сначала ставит цену и маркер, после чего Dynamic Rules при совпадении маркера может сохранить установленную цену и не применять скидку. Не менять приоритет до отдельного определения политики индивидуальной/групповой Sale Price относительно Discount Everywhere.

#### 11.16.10. Discount Everywhere — актуальная сумма корзины в cart-value условиях (2026-12-04)

Найден дефект: Discount Everywhere проверял `cart_total_value` через `$cart->cart_contents_total` в обработчиках `woocommerce_before_calculate_totals`. WooCommerce на этом этапе уже сбрасывает totals, но ещё не пересчитал позиции; актуальная сумма могла быть нулевой. Порядок виден в `WC_Cart::calculate_totals()`: reset totals → `woocommerce_before_calculate_totals` → `WC_Cart_Totals` (https://github.com/woocommerce/woocommerce/blob/trunk/plugins/woocommerce/includes/class-wc-cart.php).

Исправлено в `public/class-b2bking-dynamic-rules.php`: добавлен helper `b2bking_dynamic_rule_get_cart_total_value()`. Он суммирует текущую цену каждой позиции после ценовых фильтров и Customer Pricing, с учётом количества, исключая налог; сохраняет `b2bking_line_total_rules` и добавляет фильтр итоговой суммы. Один снимок хранится request-local на объект корзины; перед Discount Everywhere cart handler снимок обновляется после Customer Pricing.

Helper используется всеми пятью путями Discount Everywhere: получение Sale Price, формирование HTML цены, пересчёт корзины, отображение цены строки корзины и sale badge. База: текущие цены позиций без налогов, доставки, сборов и купонных скидок, до применения самой скидки.

Коммиты: `f11f671d0319ac60bc13a781f6b13de9e7840020`, `32b24dc28595f131abe5e34bcd5776d7cd9a3cd9`, `d9c1f972ccb837e708d479a8d0864f92c5a4d448`.

Статус: статическая проверка пяти путей выполнена; runtime/cart-value сценарии не запускались. Данные тестового магазина не менялись.

#### 11.16.11. Dynamic Rules — валидация howmuch и защита от отрицательной цены (2026-12-04)

Редактор Dynamic Rules отправлял `rule_howmuch` без диапазонной проверки; сервер сохранял `floatval()` напрямую. Исправлена серверная валидация в `modules/dynamic-rules/class-dynamic-rules-pro.php`: для `discount_amount`, `discount_percentage`, `raise_price` и `fixed_price` принимаются только непустые числовые scalar-значения не ниже нуля; процентная скидка ограничена 100%. Повышение цены может превышать 100%; бесплатная фиксированная цена и скидка 100% разрешены.

В `public/class-b2bking-dynamic-rules.php` расчёт скидки фиксированной суммой/процентом ограничен нулём снизу как в Sale Price getter, так и в sale badge; итог после фильтра `b2bking_final_discounted_price` также не может стать отрицательным.

Коммиты: `c1097e16506353e16f1641859dba79d51c97f054`, `015886cf99fee83d0f2e89978a2d85dc2c8f4af8`.

Статус: статическая проверка — выполнена; runtime-сохранение и расчёт цен не тестировались. Данные магазина и действующие правила не менялись.

#### 11.16.12. Discount Everywhere — единый howmuch во всех путях (2026-12-04)

Найдено расхождение: основной расчёт Sale Price использовал фильтр `b2bking_discount_everywhere_howmuch`, но четыре вспомогательных пути после проверки условий повторно читали исходное `b2bking_rule_howmuch` напрямую. Это могло приводить к различию между фактической скидкой и ценой/бейджем, рассчитанными для отображения.

Исправлено в `public/class-b2bking-dynamic-rules.php`, commit `43ecc40411d8134c0b447579afd5df1c5339e231`: HTML цены, cart recalculation, cart-item price display и sale badge больше не перезаписывают отфильтрованное значение сырой метой. Все пути используют одно подготовленное `howmuch` и одинаковую валютную конвертацию.

Статическая проверка пяти методов выполнена: единый фильтр и одна конвертация на метод, повторных прямых чтений метаданных нет. Runtime-проверка не проводилась; правила и данные стенда не менялись.

### 11.17. Group Rules — проверка маршрутов меню и загрузки списка (2026-12-04)

**Source audit plus runtime confirmation (2026-12-04).** The PRO Group Rules list was opened on the local WordPress site. Its AJAX request returned `success: true`, `total_items: 1`, `rules.length: 1`, `total_pages: 1`, and `active_rules: 1`. The user confirmed that the rule is displayed normally.

- PRO module is included from `includes/class-b2bking.php` only when WooCommerce is loaded, Early Access master switch is enabled, and `b2bking_early_access_group_rules` is `yes`.
- Under the same `yes` state, `b2bking_register_post_type_group_rules()` sets the Legacy CPT's `show_in_menu` to `false`. When the option is `no`, the PRO module is not loaded and the Legacy CPT remains in the B2BKing submenu. Therefore, the two menu entries are mutually exclusive in the normal configuration; the Legacy CPT route itself remains registered.
- The PRO list is not read from a transient/cache. Its `ajax_load_rules()` handler queries `b2bking_grule` directly with `post_status = publish`, then applies the selected filters and pagination. The AJAX response includes `total_items` and the returned `rules`.
- The list script posts action `b2bking_group_rules_pro_load_rules` to the admin AJAX endpoint, passing `b2bking.security` as the nonce. The handler validates the backend capability and nonce before running the query.
- Consequently, stale `b2bking_grpro_rules_all` cache is not a cause of an empty PRO admin list: that cache belongs to the runtime evaluator, not this AJAX list handler.
- A source-level cause can only be confirmed after checking the local request/response. In particular, if the AJAX response is successful with `total_items = 0`, inspect the actual `post_status` of the existing `b2bking_grule` records; the PRO list intentionally queries only `publish`. If the response is an error, inspect the response body for capability/nonce failure. If no request is sent, inspect whether the PRO list script initializes and whether `b2bking.security` exists.

The list-loading and display check is complete. No Group Rules records were created, edited, or deleted during the check. After deploying commit `b4f73227b9b6e20a26d51cfec64e38d368260ade` to the local site, the same AJAX request returned `source_group_name: "All Groups"` for rule ID 56, confirming that the all-groups sentinel is now recognized by the list formatter.


### 11.18. Group Rules — обработка режима «Все группы» (2026-12-04)

Статическая проверка сохранения и применения правил выявила несоответствие формата: редактор передаёт и сохраняет строку `all_groups` для режима без ограничения исходной группой, но два обработчика трактовали любое непустое значение как ограничение. `parse_group_ids('all_groups')` возвращает пустой массив; в runtime evaluator это приводило к пропуску правила для всех покупателей. В AJAX-списке вместо «Все группы» отображалось «Группы не выбраны».

Исправлено в `modules/group-rules/class-group-rules-pro.php`, commit `b4f73227b9b6e20a26d51cfec64e38d368260ade`: `all_groups` теперь считается отсутствием ограничения и в формировании списка, и при применении правила к покупателю. Ограничения по конкретным группам и Legacy-формат `multiple_options` сохранены.

Проверены оба изменённых условия и их соответствие формату редактора. Runtime-сценарий автоматического перехода группы после исправления ещё не проверялся. Данные стенда и существующее правило не менялись.


### 11.19. Group Rules — статическая проверка применения и расчёта покупок (2026-12-04)

Проверен runtime evaluator в `modules/group-rules/class-group-rules-pro.php`, включая вызовы по смене статуса заказа, периодический запуск, фильтр исходной группы, выбор целевой группы и расчёт накопленных покупок.

- Правила применяются только к B2B-покупателям (`b2bking_b2buser = yes`). Исходная группа проверяется до расчёта условия; `all_groups` не ограничивает покупателя, `multiple_options` разворачивается в список Legacy-групп.
- Целевая группа извлекается из нового или Legacy meta-поля. Если она не задана, правило пропускается. При совпадении условия группа меняется через штатный `b2bking()->update_user_group()`; при включённой настройке WP roles синхронизируется и роль пользователя.
- По умолчанию в расчёт входят только заказы со статусом `wc-completed`; список статусов расширяется фильтром `b2bking_group_rules_statuses`. При переходе заказа в выбранный статус или из него индекс обновляется и правила для соответствующего B2B-аккаунта оцениваются сразу.
- Первичная инициализация строит дневной индекс за последние 800 дней и отдельно получает all-time сумму/количество заказов без ограничения по периоду. При включённом WOOCS сумма нормализуется по валюте каждого заказа; без WOOCS используется SQL-агрегация для классических таблиц или HPOS.
- При последующих сменах статуса индекс обновляется дельтой суммы и количества. Кэш сумм/количества пользователя сбрасывается после изменения индекса. Заказы дочерних аккаунтов включаются в расчёт родительского аккаунта, если включена эквивалентность parent account.
- Периодический пакет обрабатывает B2B-пользователей партиями; отдельный пользователь проходит периодическую оценку не чаще одного раза в день. При смене статуса заказа дневной throttle не применяется.
- После первого успешного изменения группы обработка следующих правил прекращается по умолчанию. Каскадное применение возможно только через фильтр `b2bking_group_rules_pro_cascade`.
- Обработчики сохранения, включения/выключения, массовых операций и удаления сбрасывают transient кэша списка runtime-правил.

По результатам этой проверки отдельная ошибка в вычислении all-time суммы или в маршруте назначения группы не подтверждена; дополнительных изменений PHP-кода не вносилось. Ограничение по статусам `completed` зафиксировано как текущее поведение, а не как новое продуктовое решение. Runtime-переход группы остаётся NOT TESTED: подходящего тестового B2B-покупателя нет. Существующие учётные записи, заказы и правило №56 не менялись.


### 11.20. Group Rules — серверная валидация сохранения (2026-12-04)

Проверены поля редактора и обработчик `ajax_save_rule()`. До исправления сервер принимал произвольные ключи условий/операторов, преобразовывал некорректный числовой ввод через `floatval()` в ноль и не проверял, существует ли целевая группа. В результате некорректное правило могло сохраниться, но не срабатывать либо ссылаться на несуществующую группу.

Исправлено в `modules/group-rules/class-group-rules-pro.php`, commit `6ff1b89325c2e8c52b49dbf83c4bdc054cfb1efa`:

- разрешены только 18 условий, реально представленных в PRO-редакторе, и пять поддерживаемых операторов;
- одиночный порог проверяется на числовой формат и неотрицательное значение;
- для оператора `between` оба порога обязательны, неотрицательны, а нижняя граница не может превышать верхнюю;
- для rolling-условий период должен находиться в пределах 1–800 дней;
- целевая группа должна существовать, иметь тип `b2bking_group` и статус `publish`;
- при ошибке обработчик возвращает AJAX error и прекращает сохранение до создания/обновления записи и записи метаданных.

Изменения ограничены серверной валидацией. Существующие правила и данные стенда не изменялись. Runtime-проверка сохранения корректного и отклонения некорректного payload ещё не проводилась.

Дополнительно, commit `070543b323a0dc48c241605e44b77aae55546922`: убрано предварительное ограничение rolling-периода через clamp до проверки. Теперь сервер отклоняет значения меньше 1, больше 800 и нечисловой ввод, а не молча превращает их в допустимый период.


### Customer Pricing — storefront tiers: актуальное состояние на 2026-12-05

Source audit обнаружил и исправил ошибку выбора таблицы ступенчатых цен: при наличии индивидуальных tiers основной price filter и таблицы tiers на страницах simple product/variation ранее продолжали читать group tiers или B2C fallback. Теперь индивидуальная таблица выбирается первой; для процентного отображения скидки используется индивидуальная regular/sale base price. Код: `public/class-b2bking-public.php`, commit `bb1d1729fedb0962d2bed67b393f606c86b2b056`; подробности — `docs/CORE-PRO-MERGE-AUDIT.md` §11.16.20.

**Runtime — PARTIAL PASS:** disposable runtime fixtures подтвердили individual tiers и cart recalculation для regular-only simple/variation, sale-only simple и regular+sale variation (Runtime #316/#318); active price under range simple/variation (#315); Dynamic Rules Fixed Price override (#319), Fixed Price + Discount Everywhere (#320), post-Customer-Pricing product_value/cart_total_value conditions (#321), Price Storage read/write/sale-delete/tier-delete/cart/restore (#323–#327), variation tax context (#326) и step-aware fractional tier table (#331). Latest: Static #922 — SUCCESS; Runtime #331 — SUCCESS, 442 PASS / 0 FAIL. Остались NOT TESTED: browser storefront/table/hover/variation selection, Customer Pricing admin save/delete/import/export и additional Discount Everywhere operators. На реальном стенде не менять и не сохранять данные без отдельного разрешения.


### Customer Pricing / Dynamic Rules — приоритет fixed price

**Source audit завершён; дефект приоритета не подтверждён.** Цепочка фильтров: individual fixed price (999) → tier pricing (1001) → Dynamic Rules fixed price (9999). Применимое Dynamic Rules Fixed Price является явным override и заменяет рассчитанную индивидуальную/ступенчатую цену; внутри набора применимых fixed-price rules выбирается минимальная. Отдельный discount_everywhere может сформировать sale price поверх этой regular price. Cart-level percentage fee — отдельный механизм.

**Runtime — PARTIAL PASS:** Runtime CI #319 (47618955706) подтвердил, что Customer Pricing сначала рассчитывает individual tier 42.50, после чего применимое Dynamic Rules Fixed Price rule заменяет итог на 30.00. Static CI #895 также прошёл. Приоритеты фильтров не менялись. Осталось NOT TESTED: Price Storage writes while already optimized, additional Discount Everywhere condition operators, browser storefront display and real product sale-price rendering. Customer Pricing read/cart-tier/restore integration прошла Runtime CI #323. Детали: audit §11.16.21. На реальном стенде ничего не менять и не сохранять без отдельного разрешения пользователя.


### Customer Pricing + Discount Everywhere — уточнение source audit

**Source audit завершён, код не менялся.** Discount Everywhere рассчитывает цену от regular-price filter chain, не от individual Sale Price. Несколько подходящих правил не складывают скидки последовательно — выбирается минимальная кандидатная цена. В корзине Dynamic Rules (priority 99999) после Customer Pricing (priority 999) устанавливает sale price через `set_price()`, поэтому может заменить индивидуальную sale/tier price. Условия `product_value` и `cart_total_value` оцениваются по цене/сумме после Customer Pricing.

**Runtime — PARTIAL PASS:** Runtime CI #320 подтвердил Fixed Price + Discount Everywhere: fixed-price regular base 30.00, затем 20% discount produces 24.00. Runtime CI #321 подтвердил, что product_value и cart_total_value оцениваются после Customer Pricing (50.00 per item; 100.00 cart total). Остались NOT TESTED: Price Storage writes while already optimized, дополнительные condition operators, browser sale-price display и real cart application. Customer Pricing read/cart-tier/restore integration прошла Runtime CI #323. Не менять цены/правила на реальном стенде без разрешения. Подробности: audit §11.16.22.


### Dynamic Rules — сравнение с существующей Sale Price

**Code fix committed:** `includes/class-b2bking.php`, commit `2f69564c8cea06ff110f0b703cd765787e452691`. При включённом фильтре `b2bking_discount_rules_only_larger_than_sale_price` сравнение теперь выполняется в денежных величинах: fixed amount сравнивается как сумма, percentage переводится в сумму от regular price. Учитываются raise-price rules, фильтр значения скидки и WCCS currency conversion. Пустая Sale Price не считается существующей скидкой; нулевая Sale Price учитывается. Деление на ноль исключено.

**Runtime — NOT TESTED:** проверить на тестовом товаре с Regular 100 / Sale 80: amount 15 и percentage 15% должны отсеиваться, amount 25 и percentage 25% — оставаться. Повторить на другом номинале (например, Regular 1000 / Sale 800), затем проверить raise-price и включённый WCCS при наличии. Не менять реальные цены/правила без разрешения пользователя. Автотесты не добавлялись.

### Customer Pricing — active price under range

Source fix committed: `public/class-b2bking-public.php`, commit `5f406427e661f7ad0c7ac4ff2276474e314e6dd7`. Два callbacks (`b2bking_active_price_under_range()` для simple и `b2bking_active_price_under_range_variation()` для variation) теперь учитывают индивидуальные tiers и индивидуальную базовую цену. Если индивидуальная фиксированная цена задана без индивидуальных tiers, групповые/B2C tiers не используются для active-price display. При отсутствии индивидуальных данных остаётся group/B2C fallback.

**Runtime — PARTIAL PASS:** Runtime CI #315 (47617906329) проверил simple и variation callbacks: индивидуальные tiers, индивидуальная фиксированная цена без tiers (групповая таблица скрывается), group-tier fallback при отсутствии индивидуальных данных и сохранение availability_html для variation. Полный runtime workflow: 417 PASS / 0 FAIL. Остались NOT TESTED: sale-only и regular+sale сочетания, percentage tiers, переключение sale-reference filter, фактический browser rendering/variation selection. Не сохранять изменения на стенде без разрешения пользователя.

### Customer Pricing — cart quantity tiers with individual regular-only price

Source fix: `public/class-b2bking-public.php`, commit `4041904759db1ad1d5ec0dd2b046b932430c7d43`. Individual tiers are now evaluated in cart recalculation whether or not an individual Sale Price is set. Previously the tier check was nested under the Sale Price branch, so a regular-only customer price could bypass its individual quantity tiers.

**Runtime — PARTIAL PASS:** Runtime CI #316 (47618210861) проверил individual regular-only + tiers: simple product при quantity 5 применяет tier 42.50; при quantity 4 сохраняет regular price 50.00 и не падает обратно на group sale; variation при quantity 5 применяет tier 42.50. Полный runtime workflow — 420 PASS / 0 FAIL. Остались NOT TESTED: variation ниже порога; individual sale-only + tiers; regular+sale+tiers; включённый Price Storage; browser cart interaction и пересчёт после изменения количества. Не менять реальные цены и не сохранять данные без отдельного разрешения пользователя.


### Customer Pricing — individual cart tiers across variations

Source fix: `public/class-b2bking-public.php`, commit `c78d0f4bb2ace42467ba5be9d7cef3624757b447`. При включённом `Sum Up Variations` индивидуальные tiers теперь должны использовать сумму количеств всех вариаций одного variable product; при выключенной настройке — количество конкретной вариации. В сумму также включается cart line самого родительского товара, если такая строка присутствует. ID нормализуются перед сравнением.

**Runtime — NOT TESTED:** на тестовом variable product задать индивидуальные tiers и проверить две разные вариации, количества которых по отдельности ниже порога, но вместе достигают его; затем проверить каждую вариацию отдельно при выключенной настройке. Дополнительно проверить несколько cart lines одной вариации, строку родительского товара (если допустима WooCommerce), фильтр изменения tier quantity, regular-only и sale-based individual pricing. Не менять реальные цены и не сохранять данные без отдельного разрешения пользователя.

### Customer Pricing — cart composition recalculation guard

Source fix: `public/class-b2bking-public.php`, commit `49fb8abdbfa0ea207a8093997428f461c746eb5c`. Duplicate cart pricing passes are now skipped only when cart item keys, product IDs, variation IDs and quantities are unchanged.

**Runtime — NOT TESTED:** в одном запросном сценарии/последовательности AJAX проверить замену товара другим товаром с тем же количеством, замену вариации при неизменном количестве, удаление одной строки и добавление другой с тем же количеством, а также обычное изменение количества. Проверить, что цена нового состава корзины пересчитывается, а повторный неизменившийся вызов не вызывает нежелательного повторного изменения цены. Не менять реальные цены/правила без разрешения пользователя.

### Customer Pricing — group/B2C cart tiers across variations

Source fix: public/class-b2bking-public.php, commit 9b9556c2018f5a5554bb2541cb146fce41ad322e. В group/B2C cart tier calculation внутренняя итерация больше не меняет текущую строку внешнего цикла. При Sum Up Variations должны учитываться все вариации одного variable product.

**Runtime — NOT TESTED:** проверить корзину с двумя разными вариациями, количества которых вместе достигают group tier threshold; повторить с настройкой выключенной. Проверить несколько cart lines одной вариации с разными cart item keys/дополнительными данными и убедиться, что цена устанавливается каждой правильной строке. Проверить простой товар и compatibility с subscriptions, если используется. Не менять реальные цены/правила без разрешения пользователя.

### Customer Pricing — cart tier quantity display and hover data

Source fix: `public/class-b2bking-public.php`, commit `058a54ccf74c4cda603e443438ba54ee5c3c3924`. При включённом `Sum Up Variations` отображение tier price в cart item и frontend hover quantities должны учитывать все variations одного variable product и строку самого родителя. Вспомогательные пути не меняют итоговую цену, но должны показывать тот же quantity tier context, что и cart calculation.

**Runtime — NOT TESTED:** сравнить tier quantity/цену в корзине и hover-таблице при двух разных variations, когда каждая по отдельности ниже порога, а суммарно порог достигнут; повторить с настройкой выключенной. Проверить строку родительского товара, несколько cart lines одной variation, фильтр `b2bking_cart_item_quantity_tiers`, отсутствие variation в cart context и соответствие отображаемого tier фактической цене позиции.

### Customer Pricing — duplicate cart lines and tier quantity aggregation

Source fix: `public/class-b2bking-public.php`, commit `2afe03de4f9c25b0a23cbf508cb8a7b5b3391d74`. Group/B2C cart recalculation, cart-item tier display and frontend hover data теперь должны складывать количества duplicate cart lines для одного товара/вариации. Quantity filter `b2bking_cart_item_quantity_tiers` должен учитываться.

**Runtime — NOT TESTED:** создать допустимые WooCommerce duplicate cart lines одного simple product и одной variation (различающиеся cart item data); проверить сумму количеств до/после tier threshold, итоговую цену, cart-item price display и hover table. Повторить с `Sum Up Variations` выключенным и включённым для variable product. Проверить, что изменение количества одной строки пересчитывает сумму и что строки не суммируются между разными товарами/вариациями при выключенном `Sum Up Variations`. Не менять реальные цены/правила без разрешения пользователя.

### Dynamic Rules — cart discount with duplicate cart lines

Source fix: `public/class-b2bking-dynamic-rules.php`, commit `7a03e9bc0660e9e9abccc721cbeb288df8548fbd`. В обработчике cart discount вложенный обход не должен менять внешнюю текущую cart line. `product_quantity` для обычного и multiple product rule должен учитывать сумму всех строк того же товара/variation.

**Runtime — NOT TESTED:** настроить discount-everywhere rule с условиями `product_quantity` (greater/equal/smaller) и проверить несколько cart lines одного товара; убедиться, что скидка применяется к правильной строке и количество учитывается суммарно. Повторить с multiple rule, где product включён в список; проверить две разные позиции в корзине, чтобы скидка одной не меняла цену другой. Сверить cart totals, item prices и скидочную строку.

### Dynamic Rules — fixed price multiple rule quantity aggregation

Source fix: `public/class-b2bking-dynamic-rules.php`, commit `4bde1170f944556bf77f64d2423346b9cb028d5b`. Multiple fixed-price rule product condition `product_quantity` должен учитывать все cart lines одного product ID.

**Runtime — NOT TESTED:** создать fixed-price multiple rule с product quantity threshold; проверить две cart lines одного продукта, суммарное количество ниже/равно/выше порога и применённую фиксированную цену. Убедиться, что другие продукты не попадают в сумму.


### Dynamic Rules — multiple Fixed Price для конкретной вариации

- [ ] Создать тестовое multiple Fixed Price rule, нацеленное на конкретную variation.
- [ ] Проверить суммарное количество двух cart lines этой variation ниже, ровно на уровне и выше порога.
- [ ] Добавить другую variation того же variable product и убедиться, что её количество не засчитывается в условие конкретной variation.
- [ ] Проверить multiple rule, нацеленное на родительский variable product: quantity variations суммируется в соответствии с текущим поведением.
- [ ] Сверить цену каждой строки корзины и итог заказа.

Код: `public/class-b2bking-dynamic-rules.php`, commit `cf68b13cd9ca55b8993ac93b0ba5df5dbf188e21`. Ручная проверка не выполнена.


### Dynamic Rules — Required Multiple и Minimum Order: duplicate cart lines

Source fix: `public/class-b2king-dynamic-rules.php`, commit `f35a69aab4b24a68d1648efa7d0d88ed8e706f24`. В трёх обычных Required Multiple обработчиках, двух variation quantity-фильтрах и общем quantity-number обработчике (включая Minimum Order) условие `product_quantity` должно учитывать сумму всех cart lines с совпадающим `product_id`, а не только первую строку.

**Runtime — NOT TESTED:** проверить Required Multiple с условиями `product_quantity` greater/equal/smaller при двух cart lines одного товара; проверить количество ниже, ровно на уровне и выше порога. Повторить для variation-фильтров и Minimum Order. Убедиться, что разные товары не складываются вместе, категория/теговые условия не изменили поведение, сообщение/ограничение Required Multiple и блокировка оформления Minimum Order срабатывают по ожидаемому порогу. Отдельно проверить пустую корзину и корзину с одной строкой. Использовать только тестовые товары и тестовые правила.


### Dynamic Rules — min/max quantity field with duplicate cart lines

Source fix: `public/class-b2king-dynamic-rules.php`, commit `91fda51264e46eb471afcae26dd8ca93a8f6d828`. На странице товара оставшийся `min_value/min_qty` и `max_value/max_qty` должен учитывать сумму всех уже добавленных в корзину совпадающих cart lines. Для variation quantity учитывается по действующему правилу сопоставления parent product ID или variation ID.

**Runtime — NOT TESTED:** на тестовом simple product задать min/max quantity и добавить товар в корзину двумя строками с разными cart item data; проверить остаток min/max на странице товара. Повторить для variable product: одна variation двумя строками, две разные variations при ограничении на родительский товар, конкретная variation при ограничении на неё. Проверить включённый и выключенный фильтр `b2bking_adjust_minmaxstep_qty_already_in_cart`, step, значения на cart/checkout и отсутствие отрицательных/нулевых некорректных остатков. Использовать только тестовые товары.


### Dynamic Rules — single-product quantity conditions and duplicate cart lines

Source fix: `public/class-b2king-dynamic-rules.php`, commit `5596d9bafa0ad7cf212576e1a0959abbe777768b`. В single-product Discount Sale Price, dynamic price display, cart-item price display и sale badge условие `product_quantity` должно учитывать сумму всех совпадающих cart lines. `product_value` использует цену первой совпавшей строки, как и до исправления.

**Runtime — NOT TESTED:** проверить каждый из четырёх путей с simple product и variation, разбитыми на две cart lines; для `product_quantity` проверить greater/equal/smaller ниже, на уровне и выше порога. Отдельно проверить `product_value` при одинаковой цене строк, затем при разных cart item prices: убедиться, что используется цена первой совпавшей строки. Проверить, что соседние товары/вариации не попадают в сумму.


## Dynamic Rules — Required Multiple: variation-specific matching

- [ ] Правило Required Multiple назначено конкретной вариации; условие `product_quantity` должно учитывать все cart lines этой вариации по `variation_id`, включая duplicate lines.
- [ ] Правило Required Multiple назначено родительскому variable product; количество вариаций должно учитываться через родительский `product_id` в соответствии с текущей parent-product логикой.
- [ ] Проверить обычный и multiple-options варианты назначения правила.


## Dynamic Rules — AJAX Required Multiple quantity for variations

- [ ] При AJAX add-to-cart для конкретной вариации правило Required Multiple учитывает уже добавленные cart lines по `variation_id`.
- [ ] Проверить дублирующиеся cart lines одной вариации: их количество должно суммироваться.
- [ ] Убедиться, что фильтр `b2bking_ajax_qty_variable_variation_separately` и поведение для parent variable product не изменились.


### Dynamic Rules — aggregate maximum during cart quantity updates

Automated WordPress/WooCommerce runtime smoke coverage (CI run [47543399462](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47543399462)):

- [x] Classic cart-update validator accepts a replacement quantity when duplicate cart lines together equal the configured maximum.
- [x] Classic cart-update validator rejects a replacement quantity when duplicate cart lines exceed the configured maximum.
- [x] Store API validator accepts a replacement quantity when duplicate cart lines together equal the configured maximum.
- [x] Store API validator rejects a replacement quantity when duplicate cart lines exceed the configured maximum.
- [x] An unrelated product line with a larger quantity is present in the fixture and is not included in the target product total.

The CI test invokes both validation callbacks directly in a real disposable WordPress/WooCommerce installation. It does not simulate a browser cart form submission or an external Store API HTTP request. Variable-product/variation cart-update flows and manual storefront verification remain **NOT TESTED**.


### Automated regression coverage added — Dynamic Rules quantity hardening (2026-12-05)

The following previously completed quantity changes now have WordPress/WooCommerce runtime assertions in `tests/runtime/wp-smoke.php`:

- [x] Dynamic maximum: add-to-cart accepts quantity exactly at the configured maximum and rejects a quantity above it.
- [x] Explicit zero dynamic maximum: add-to-cart is rejected rather than treating zero as unlimited.
- [x] Classic cart-update validation: exact aggregate maximum is accepted; over-limit replacement is rejected across duplicate cart lines.
- [x] Store API cart-update validation: exact aggregate maximum is accepted; over-limit replacement is rejected across duplicate cart lines.
- [x] An unrelated product line is excluded from the target product's aggregate quantity.
- [x] Product-level minimum, maximum and step helpers preserve valid fractional values.
- [x] Product-level metadata helpers reject non-numeric, negative and non-finite stored values.
- [x] Dynamic quantity-input helper returns the fractional product-level minimum and maximum without integer truncation.
- [x] Required Multiple modulo accepts exact fractional multiples and safely rejects inexact, zero-step, infinite-step and non-scalar inputs.

**Evidence:** static CI [47544060180](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47544060180) and full WordPress/WooCommerce runtime CI [47544060189](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47544060189) passed on commit `258db348acb9e7be0d4d945027f51791ec148e88`. Runtime job recorded 277 PASS assertions. The test environment is disposable CI WordPress/WooCommerce with MySQL; no production/test-site customer records were changed.

**Still NOT TESTED by this block:** browser-submitted classic cart form, external Store API HTTP request (the quantity callback is invoked directly), variable-product/variation quantity paths, Required Multiple rule-editor save path, duplicate-cart-line Required Multiple/Minimum Order conditions, and the duplicate-cart-line Dynamic Rules scenarios listed above. Product-level metadata tests call the helper methods with persisted test metadata; they do not submit the real product editor form. Do not mark the broader Dynamic Rules or product-editor acceptance scenarios complete based on these assertions.


### Shared Dynamic Rules condition evaluator — automated runtime coverage (2026-12-05)

- [x] Multi-product Applies To scope sums quantities across selected products and duplicate cart lines.
- [x] Unrelated product lines and free-product child lines are excluded.
- [x] A rule passes at the exact configured threshold and fails after a cart-line quantity change moves the total above it.
- [x] Request-local quantity cache invalidates when cart composition/quantity changes.
- [x] Malformed non-numeric thresholds and non-string condition metadata fail closed.
- [x] Invalid multi-select selectors fail closed.
- [x] Disabling the evaluator does not make a conditional rule unconditional.
- [x] A cart-dependent condition fails closed when no cart is available.

**Evidence:** runtime workflow [47544385577](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47544385577), commit `fd8bdffac77ac41769876d8ee50ad491743b2bfa`; all 287 runtime PASS assertions passed.

**Still NOT TESTED:** category/tag scope against real WooCommerce term assignments, variable-product/variation scope, excluding-multiple-options behavior, all rule consumers that invoke the shared evaluator, and a browser-driven cart update. These require separate targeted scenarios.


## 12. Automated Dynamic Rules variation-scope regression (2026-12-06)

The runtime suite now verifies the shared Applicable Products Total Quantity condition evaluator against a parent product and two child variation IDs:

- Parent-product Applies To includes a simple parent cart line and all child variation lines.
- Variation-specific Applies To aggregates duplicate cart lines for the selected variation only.
- Sibling variations and unrelated products are excluded.
- Exact-threshold pass and a changed threshold fail are both asserted.
- The regression exposed a request-cache defect: the cache key previously omitted Applies To metadata, so retargeting the same rule within one request could reuse the prior scope's total. The key now includes both the Applies To value and its multi-select selector metadata.

**Code/test commit:** `5c71082cacd1f70328d70789e4a27f358ceb9498`  
**Cache fix commit:** `abdc4686fb1660a823173bdc50261c25b080ef46`  
**Static CI:** [47590119649](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47590119649) — success  
**WordPress/WooCommerce runtime CI:** [47590119699](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47590119699) — success, 292 PASS assertions, zero FAIL assertions.

This does not cover Required Multiple or Minimum Order variation behavior, variation AJAX add-to-cart, or browser-driven cart updates; those remain NOT TESTED.


## 13. Product-specific Dynamic Rules discount regression (2026-12-06)

The runtime suite now creates disposable target and unrelated products plus a B2B product-discount rule:

- Two cart lines for the same target product (quantities 2 and 3) satisfy `product_quantity;equal;5`.
- The discount amount is calculated from the target product's line totals only; an unrelated product with its own subtotal is not included.
- Changing the threshold to 6 prevents the discount from being applied.
- The test restores the previous discount-rule ID option, cart object and current user so following BOGO coverage runs in its original context.

**Test commit:** `c492dfc8144fbbc2e227d3c86721deec18aee4c4`  
**Test-isolation correction:** `b1c4bf6808c94f18854d9141c26697754f98298c`  
**Static CI:** [47590470118](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47590470118) — success  
**WordPress/WooCommerce runtime CI:** [47590470169](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47590470169) — success, 297 PASS assertions, zero FAIL assertions.

Category/tag and multiple-product cart-discount conditions, Multiple Fixed Price, Required Multiple and Minimum Order duplicate-line consumers remain NOT TESTED.


## 14. Fixed-price quantity matching regression (2026-12-06)

The runtime suite verifies a simple-product fixed-price rule using the normal WooCommerce product-price filter and the default request cache:

- Two separate cart lines for the target product (quantities 2 and 3) satisfy `product_quantity;equal;5`.
- An unrelated simple product with quantity 10 must not contribute to the target product's quantity.
- The rule applies the configured fixed price of 55.00 to the target product.
- The test creates a real WooCommerce cart before adding items, preserving the normal global cart context.

The test exposed a source defect in `public/class-b2bking-dynamic-rules.php`: when WPML had no original product ID, `$wpml_original_id` was zero, but the cart matching expression compared it to every simple line's zero `variation_id`. The code now performs WPML fallback matching only when the original product ID is greater than zero. The unrelated simple product is therefore excluded from the target product quantity.

**Source fix:** `42ab4caf953c44795bd8533a93e33ae217a8c3a1`  
**Final test commit:** `4f81b31a3219a31ba809f88f0da38f6fe77479ae`  
**Static CI:** [47591532793](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47591532793) — success  
**WordPress/WooCommerce runtime CI:** [47591532813](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47591532813) — success, 301 PASS assertions, zero FAIL assertions.

Multi-product fixed-price rules and variation-specific fixed-price matching remain NOT TESTED.


## 15. Required Multiple duplicate-line condition regression (2026-12-06)

The runtime suite now verifies a Required Multiple rule using multi-product Applies To:

- The rule selects one simple product and uses `product_quantity;equal;5`.
- Two separate cart lines for that product (quantities 2 and 3) must be aggregated.
- An unrelated product line (quantity 10) must not affect the selected product's condition.
- The rule returns the configured step of 4 when the aggregate reaches the exact threshold.

The regression exposed that both Required Multiple multiple-product code paths stopped after the first matching cart line. Both now accumulate quantity across all matching lines instead of assigning the first quantity and breaking.

**Source/test commit:** `bc6309ec34e811b0de9cdeed9da327bf14b1c172`  
**Static CI:** [47591882642](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47591882642) — success  
**WordPress/WooCommerce runtime CI:** [47591882606](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47591882606) — success, 305 PASS assertions, zero FAIL assertions.

Required Multiple category/tag and variation matching, Minimum Order quantity conditions, AJAX variation add-to-cart and browser-driven cart updates remain NOT TESTED.


## 16. Required Multiple variation-specific condition regression (2026-12-06)

The runtime suite verifies a Required Multiple multi-product rule targeting one specific variation:

- The cart contains two lines for variation A (quantities 2 and 3), one sibling variation B line (quantity 4), and an unrelated simple-product line.
- The `product_quantity;equal;5` condition applies the configured step only to variation A.
- A second threshold check at 9 confirms that sibling variation B is not included in variation A's quantity.
- The fixture uses an isolated cart adapter rather than mutating a real `WC_Cart` session, so synthetic variation rows cannot leak into subsequent WooCommerce checkout/BOGO tests.

The source fix in `public/class-b2bking-dynamic-rules.php` now matches selected products against both cart `product_id` and `variation_id`, and aggregates all matching rows in every Required Multiple multi-product branch.

**Source fix:** `b310627206f09424d5d71909aaa3a72c7a0f6e85`  
**Final isolated test commit:** `8cbc8cbcb8d441c2791664e30c3928045255207a`  
**Static CI:** [47592453585](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47592453585) — success  
**WordPress/WooCommerce runtime CI:** [47592453525](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47592453525) — success, 309 PASS assertions, zero FAIL assertions.

Required Multiple AJAX variation add-to-cart, parent-variable inheritance, category/tag scopes, Minimum Order conditions and browser cart updates remain NOT TESTED.


## 17. Fixed-price variable-parent and variation-specific regression (2026-12-06)

The runtime suite now uses an isolated cart adapter containing:

- Two lines for variation A (quantities 2 and 3)
- One sibling variation B line (quantity 4)
- One unrelated simple-product line (quantity 100)

It verifies three cases:

- A fixed-price rule targeting the variable parent aggregates all child variation lines (2 + 3 + 4 = 9), excludes the unrelated product, and applies the parent fixed price.
- A rule targeting variation A aggregates only its duplicate lines (2 + 3 = 5), excluding sibling variation B and the unrelated product.
- Raising variation A's threshold to 9 does not apply the rule, proving sibling variation B is not counted.

**Test commit:** `18c6b2c5f26d0860d31f431a3852c907b893e07a`  
**Static CI:** [47592680721](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47592680721) — success  
**WordPress/WooCommerce runtime CI:** [47592680715](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47592680715) — success, 314 PASS assertions, zero FAIL assertions.

Multi-product Applies To fixed-price rules remain NOT TESTED.


## 18. Multiple-options fixed-price per-product quantity regression (2026-12-06)

The runtime suite verifies a fixed-price rule whose Applies To scope contains two selected simple products:

- Product A appears in two cart lines (quantities 2 and 3); its aggregate reaches the exact threshold 5 and receives the configured fixed price.
- Product B is also selected by the rule but has quantity 4; it must not receive the fixed price just because product A reached 5.
- An unrelated product with quantity 100 is outside the rule scope and must not receive the fixed price.

The test uses an isolated cart adapter and disables only the request cache for this focused matching test.

**Test commit:** `37e9ea50967cb4df275541ea455a5fba5add4274`  
**Static CI:** [47592881721](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47592881721) — success  
**WordPress/WooCommerce runtime CI:** [47592881766](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47592881766) — success, 319 PASS assertions, zero FAIL assertions.

Category/tag fixed-price scopes and additional operator boundaries remain NOT TESTED.


## 19. Multi-select cart-discount quantity regression (2026-12-06)

The runtime suite verifies a discount rule with two selected simple products:

- Product A appears in two separate cart lines (quantities 2 and 3); its aggregate reaches the exact threshold 5 and receives the configured 10% discount.
- Product B is also selected but has quantity 4; it must not receive a discount merely because product A reached the threshold.
- An unrelated product with quantity 100 is outside the rule's selected-products scope and must not receive the discount.
- The test registers the rule in both the discount rule ID list and the group-specific rule index, then restores both options.

**Test commit:** `825e7276f5a6b529f51145fd9d7679d2ae3e4226`  
**Static CI:** [47593413829](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47593413829) — success  
**WordPress/WooCommerce runtime CI:** [47593413941](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47593413941) — success, 323 PASS assertions, zero FAIL assertions.

Category/tag discount scopes and greater/smaller operator boundaries remain NOT TESTED.


## 20. Category/tag multi-select cart-discount duplicate-line regression (2026-12-06)

The runtime suite verifies two separate multi-select discount rules:

- A category rule applies to two products in the same product category; product A is split across two cart lines (2 + 3), product B contributes 4, and an unrelated product is excluded. The scoped total is 9 and the configured 10% discount is applied.
- A tag rule uses the same product/cart scope and applies its configured 5% discount to the scoped total.
- Both fees are asserted by their rule-specific names and exact amounts.

The regression exposed that the category/tag loop marked a product as discounted after its first cart line. Later lines for the same `product_id + variation_id` were skipped, so duplicate-line quantities and subtotals were understated. The implementation now aggregates all duplicate lines for a product within the current taxonomy scope, then marks that product as discounted for subsequent selected taxonomy elements. This preserves the existing protection against discounting one product more than once across overlapping selected categories/tags.

**Source fix:** `65b45a0b5e91adb66de94b0155137ca206751979`  
**Final test commit:** `ed06d78ecd09eb9f3c478f1c886bf785bd1fd209`  
**Static CI:** [47593933108](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47593933108) — success  
**WordPress/WooCommerce runtime CI:** [47593933055](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47593933055) — success, 327 PASS assertions, zero FAIL assertions.

Greater/smaller operator boundary matrices remain NOT TESTED.


## 21. Required Multiple greater/smaller quantity boundaries (2026-12-06)

Using the existing duplicate-line cart (selected product quantities 2 + 3 = 5; unrelated product quantity 10), the runtime suite now verifies strict comparison boundaries:

- `greater;4` passes and returns the configured step.
- `greater;5` fails at equality.
- `smaller;6` passes and returns the configured step.
- `smaller;5` fails at equality.

The request cache is disabled only for these repeated condition mutations so each assertion evaluates the current rule metadata rather than a previous result.

**Test commit:** `1ed574676b03b7be023ac6f5d85f5939815b3aba`  
**Static CI:** [47594107596](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47594107596) — success  
**WordPress/WooCommerce runtime CI:** [47594107612](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47594107612) — success, 331 PASS assertions, zero FAIL assertions.

Required Multiple category/tag scopes and Minimum Order conditions remain NOT TESTED.


## 22. Required Multiple isolated duplicate-line regression (2026-12-06)

An additional real WordPress/WooCommerce runtime fixture revalidates the multi-product Required Multiple path using an isolated `WC_Cart`:

- The selected product is split across two cart lines (quantities 2 and 3).
- An unrelated simple product has quantity 10 and must not contribute to the selected product's condition.
- The exact `product_quantity;equal;5` condition returns the configured step of 4.
- The same fixture verifies strict operator boundaries: greater 4 passes, greater 5 fails, smaller 6 passes, and smaller 5 fails.
- The existing variation-specific regression in the same runtime suite confirms that duplicate lines for variation A are aggregated while sibling variation B is excluded.

**Test commit:** `3484a4a789d1797cf1155bf7f668ffa0277f6188`  
**Static CI:** [47596744466](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47596744466) — success  
**WordPress/WooCommerce runtime CI:** [47596744437](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47596744437) — success, 331 PASS assertions, zero FAIL assertions.

Required Multiple category/tag scopes, Minimum Order conditions, AJAX variation add-to-cart and browser-driven cart updates remain NOT TESTED.

## 23. Required Multiple category/tag scope regression (2026-12-06)

Added disposable WordPress/WooCommerce fixtures for a multi-select Required Multiple rule scoped to one product category and one product tag. Each case uses two matching products with quantities 2 and 3 plus an unrelated product with quantity 10. Assertions check that the category/tag aggregate reaches 5, excludes the unrelated product, and rejects the configured threshold 6.

**Test commit:** `f7e36e3b0d6238f76e1f99737d42ac8fb1399113`  
**WordPress/WooCommerce runtime CI:** [47599615716](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47599615716) — success, run #268. Both category and tag assertions passed.



## 24. Minimum Order cart-total quantity boundary regression (2026-12-06)

Added an isolated WordPress/WooCommerce runtime fixture for a group-scoped Minimum Order rule applying to the whole cart:

- The same product is split across two cart lines with quantities 2 and 3.
- A minimum total quantity of 6 must add an error notice.
- The exact boundary of 5 must not add an error notice.
- The test disables only the Dynamic Rules request cache during the two metadata variants, restores the prior rule-index option, cart, user and notices, and deletes the disposable rule.

**Test commit:** `ae1ce5bd5228619f7ee37e362a849d32cb30c049`  
**WordPress/WooCommerce runtime CI:** [47599615716](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47599615716) — success, run #268. All three Minimum Order assertions passed.


## Runtime follow-up: Price Storage class loading guard (2026-12-06)

The Minimum Order assertions in runtime run #267 all passed. The job then failed after the smoke script attempted to include `B2bking_Price_Storage` and `B2bking_Price_Storage_Job` a second time, although the plugin had already loaded the classes. The smoke test now checks `class_exists(..., false)` before including either file.

**Guard commit:** `2a37986b824b7753f9c8c9f43d94ed05fcca6f23`  
**Static CI:** [47599615730](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47599615730) — success.  
**WordPress/WooCommerce runtime CI:** [47599615716](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47599615716) — success, run #268. The guarded class includes resolved the duplicate declaration; the complete runtime job passed.


## 25. Minimum Order product/category/tag quantity scopes (2026-12-06)

Extended the isolated Minimum Order cart fixture with a second group-scoped rule using multi-select Applies To entries for one product, its category and its tag. The same product is split across two cart lines (2 + 3). The test expects all three scopes to reject quantity 5 when the minimum is 6, then accept the exact minimum boundary 5. It restores the original rule index and removes the temporary rule and taxonomy terms.

**Test commit:** `24727c14a6e933e5f913c006871417fe89320665`  
**CI:** pending; do not count these new assertions as PASS until the runtime workflow succeeds.


## 26. Product editor min/max/step save validation (2026-12-06)

Added direct runtime coverage for the product editor's `b2bking_individual_product_pricing_data_save()` callback using a disposable product:

- Valid fractional minimum (`1.25`) and explicit zero are saved.
- Negative, malformed, non-finite (`1e309`) and array values do not overwrite the previous saved value.
- An explicit empty value clears the setting.
- An omitted field preserves the saved value.
- The test restores the prior POST/REQUEST globals, min/max activation options and product metadata, then deletes the fixture.

**Test commit:** `8dcb48393f4610ee2412a0bbe9970227f58bb27a`  
**CI:** pending; do not count these assertions as PASS until the runtime workflow succeeds.


## Minimum Order scope fixture correction (2026-12-06)

Runtime run #269 reached the new product/category/tag fixture but failed because its isolated `WC_Cart` was populated before assigning it to `WC()->cart`; the product cart-item data was still null when the scoped Minimum Order evaluator read it, even after assigning the disposable cart before `add_to_cart()`. The fixture now also explicitly loads and assigns a cloned `WC_Product` object to each disposable cart line, with a runtime assertion that the product object exists.

**Initial correction:** `d403239d66b83a9bb825cb161dbbe8edd4d67536`  
**Explicit cart-item data correction:** `c5be9149f0cab59cd0ec7e0d6906ab794acffd8c`  
**CI:** pending.


## 27. Required Multiple rule-save quantity validation (2026-12-06)

The rule editor save callback now validates `required_multiple` steps as finite positive numeric scalars. Invalid or omitted values do not overwrite the previously saved `b2bking_rule_howmuch`; valid integer and fractional steps remain accepted. The runtime fixture invokes the real admin save callback against a disposable rule and checks integer 4, fractional 0.5, and rejection/preservation for empty, non-numeric, zero, negative, non-finite and array inputs.

**Source fix:** `7403ad2ed0eeebc182622cb318987591d0508449`  
**Test commit:** `6d2107d994ddd87274dbfe6601e6e5e5194b7039`  
**CI:** pending; do not count these new assertions as PASS until the runtime workflow succeeds.


## Minimum Order quantity evaluator cleanup (2026-12-06)

Runtime run #274 still failed in the product-scope branch at an unused `$cart_item['data']->get_price()` read. Inspection confirmed that all four `$item_price` assignments inside `b2bking_dynamic_minmax_order_amount()` were never read later in the function. Removed these dead dereferences from product and taxonomy quantity evaluation; quantity checks continue to use cart quantities, and value checks continue to use line totals/tax.

**Source fix:** `a909a70e3532a6ecca566cd272a9616ac4b04b01`  
**CI:** pending.


## Minimum Order scoped test fixture isolation (2026-12-06)

Runtime run #275 passed the product editor save-validation assertions and the preceding Dynamic Rules scenarios, then failed the combined Minimum Order product/category/tag assertion. Inspection found that this test block ran before the later cart-total fixture declared `$minmax_rule_id`, `$minmax_rule_option` and `$minmax_group_key`; it also inherited another test's cart. The scope test therefore did not install an independent applicable rule index/cart. This was a test-fixture ordering/isolation defect, not evidence of a production evaluator failure.

The fixture now creates and indexes only its own temporary multi-select rule, installs a dedicated cart with the same product split across quantities 2 + 3, sets the intended B2B test user, and restores the previous rule index, cart, user and global data after assertions.

**Fixture correction:** `626410f0ea5074b86563bd75c14b758b8e9eadaf`  
**Runtime CI:** pending; the corrected assertions remain NOT VERIFIED until the new workflow completes.


## Required Multiple standard-rule save callback correction (2026-12-06)

Runtime run #276 reached the Required Multiple save test and failed its first positive-integer assertion. Inspection showed the earlier validation had been placed in `b2bking_save_group_rules_metaboxes()`, while the test and standard `b2bking_rule` posts use `b2bking_save_rules_metaboxes()`. The standard-rule callback read `rule_what` from POST but still read `rule_howmuch` only through `filter_input()`, which is unavailable for the in-process CLI test. Moved the finite-positive-scalar validation and POST fallback into the standard-rule callback and removed the misplaced Required Multiple validation from the group-rule callback.

**Correction:** `4cd5d7038c67bb36acb4440eabc028654eb4889c`  
**Runtime CI:** pending; integer/fractional acceptance and invalid-input preservation remain unverified.


**Run #276 assertion-level result:** both new product/category/tag assertions passed: all three scopes rejected quantity 5 below 6, and all three accepted the exact boundary 5. The overall runtime job still failed later at the separate Required Multiple save assertion; this does not invalidate the already reported scope assertions.


**Patch-location clarification:** the first follow-up edit still matched the earlier group-rule callback because both handlers contain the same field read; run #277 therefore still tests the misplaced version and is not a verification run for the standard-rule fix. The latest commit explicitly targets the assignment inside `b2bking_save_rules_metaboxes()` and restores the group-rule handler's original read. Commit: `f91d1bf59ced6bd33455ab711bccfe6d4dba16ec`. Await the new runtime run.


## Runtime verification result — run #278 (2026-12-06)

The corrected standard-rule callback and isolated scope fixtures are now verified. Full WordPress/WooCommerce runtime run #278 completed successfully:

- WordPress runtime smoke tests — PASS, including Minimum Order product/category/tag scopes, product editor min/max/step saving, and Required Multiple standard-rule saving (integer/fractional acceptance and invalid-value preservation).
- Price Storage with MyISAM postmeta — PASS.
- MCP Adapter HTTP transport tests — PASS.
- Plugin deactivation/reactivation — PASS.

**Runtime run:** [47600862166](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47600862166)  
**Static checks:** [47600862161](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47600862161) — PASS.

The earlier #275–#277 failures remain documented as test-fixture/callback-target debugging history; run #278 is the successful verification of the corrected main branch.


### Group Rules CI verification update (2026-12-06)

The direct evaluator, registered order-status hook, scheduled periodic batch, and per-customer daily throttle assertions completed successfully in Runtime CI run 47616245691 (commit adf7921485f60c32434b1dfa96b576843b0f2887). Static CI run 47616316107 also passed. Subaccount aggregation is covered by a new expanded fixture and remains pending its own Runtime CI result.


## 28. Customer Pricing tier/cart runtime regression batch (2026-12-06)

Runtime CI #307 (47615967842) passed. The disposable fixture verifies:

- Duplicate cart lines for variation A (2 + 3) aggregate to 5; sibling variation B remains isolated at 2 when Sum Up Variations is disabled.
- With Sum Up Variations enabled, the parent-level quantity 7 is exposed for both child variations and the individual tier is applied to all relevant cart lines.
- b2bking_frontend_data exposes the matching cart_quantities map in both modes.
- The cart-item display callback does not replace a price already calculated by an individual customer tier.
- A cart line changing variation A to B under the same key and quantity triggers recalculation; removing A and adding B under a new key at the same total quantity also triggers recalculation.
- Repeating the callback with unchanged cart identities and quantities preserves the existing custom-price marker, confirming the unchanged-cart guard.

**CI:** Runtime #307 SUCCESS, 407 PASS / 0 FAIL. Static CI #877 for the fixture commit also passed. Browser hover/table rendering, active-price-under-range, tier label correctness in a real browser, and Customer Pricing save/delete/import/export remain NOT TESTED.

## 29. Bulk-order tier quantity aggregation (2026-12-06)

In public/assets/js/public.js, the second pass previously replaced the accumulated product quantity with the current row quantity before adding cart_quantities_cartqty. It now adds the global cart quantity to the accumulated totalQuantity, matching the first pass.

The standalone static regression test asserts that the additive expression exists in both passes and that the overwrite expression does not exist. Static CI #879 (47616316107) and WordPress/WooCommerce Runtime CI #308 (47616245691) passed. This validates source/static guard and the overall runtime workflow, not a real browser bulk-order interaction; that remains NOT TESTED.

## 30. Group Rules parent/subaccount aggregation (2026-12-06)

Runtime CI #309 (47616559457) passed the disposable fixture with a parent B2B customer and linked subaccount. Their completed orders (150 + 75) are both included in the parent's all-time and daily order indexes (2 orders / 225), allowing the configured threshold of 200 to be met. With parent-account equivalence disabled, the account ID resolver returns only the parent account. The same current runtime suite retains the previously verified evaluator, order-status hook, periodic batch and daily throttle assertions.

**CI:** Static #880 (47616559433) — SUCCESS; Runtime #309 — SUCCESS, 412 PASS / 0 FAIL. The Group Rules browser editor CRUD flow was subsequently verified by Static CI #1849 and Runtime CI [#822](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49027263861) — SUCCESS on PHP 8.2 and 8.5, with 28/28 browser tests on each matrix job. The new Playwright scenario creates a disposable `total_spent >= 100` rule targeting the CRM fixture group, updates the same rule ID, searches the list and checks source/target/condition display, then deletes the rule using the per-rule UI control. This closes the editor/list/individual-delete browser gap. It does **not** test the automatic group transition against a real completed customer order in the browser; evaluator, order-status hook, periodic batch and parent/subaccount aggregation remain covered by the separate PHP runtime fixtures above. HPOS/classic storage matrix remains NOT TESTED.


## 31. Customer Pricing active price under range — simple and variation callbacks (2026-12-06)

Runtime CI #315 (47617906329) passed five dedicated assertions. The simple-product callback displays the individual tier price instead of the group tier, suppresses the group tier table when an individual fixed price exists without individual tiers, and restores the group-tier fallback (35.00) when individual pricing is absent. The variation callback displays its individual tier price (42.50), preserves the original availability HTML, and suppresses group tiers for an individual fixed price without tiers.

**CI:** Static #889 (47617906288) — SUCCESS; Runtime #315 — SUCCESS, 417 PASS / 0 FAIL. The existing source fix is verified; no production callback code changed in this test batch. Browser product-page rendering, real variation selection, hover/table interaction and responsive layout remain NOT TESTED.


## 32. Customer Pricing regular-only, sale-only and regular+sale tiers in cart (2026-12-06)

Runtime CI #316 (47618210861) passed three assertions for the regular-only individual pricing path. Simple product at quantity 5 applies the individual tier price 42.50 and clears the stale custom-price marker. At quantity 4, below the first tier, the individual regular price 50.00 remains in control, the group sale price does not replace it, and the prior custom-price marker is preserved. A variation at quantity 5 also applies its individual regular-only tier price 42.50.

**CI:** Runtime #316 (47618210861) — SUCCESS, 420 PASS / 0 FAIL; Static #891 (47618210835) — SUCCESS. Runtime #318 (47618546780) — SUCCESS, 423 PASS / 0 FAIL; Static #893 (47618546763) — SUCCESS. Together these runs cover regular-only simple/variation, sale-only simple (tier reached and below threshold) and regular+sale variation at threshold. Sale-only variation, regular+sale simple product, Customer Pricing + Price Storage optimized-mode read/write/sale-delete/cart/restore is covered by Runtime CI #323/#325; sale-only variation, regular+sale simple product and browser cart interaction remain NOT TESTED.


## 33. Customer Pricing sale-only and regular+sale quantity tiers (2026-12-06)

Runtime CI #318 (47618546780) passed three assertions. A sale-only simple product applies individual tier 42.50 at quantity 5; below the threshold (quantity 4), it applies the fixed individual Sale Price 45.00. A variation with both individual Regular Price 50.00 and Sale Price 45.00 applies the individual tier 42.50 at quantity 5. The cart recalculation callback marks the tier as owner of the final price before the fixed sale-price branch can override it.

**CI:** Static #893 (47618546763) — SUCCESS; Runtime #318 — SUCCESS, 423 PASS / 0 FAIL. Sale-only variation, regular+sale simple product and browser cart interaction remain NOT TESTED; Price Storage optimized-mode integration is covered by Runtime CI #323/#325.


## 34. Customer Pricing tier override by Dynamic Rules Fixed Price (2026-12-06)

Runtime CI #319 (47618955706) verifies the filter precedence using disposable product/customer fixtures: Customer Pricing calculates an individual tier price of 42.50 at quantity 5; an applicable Dynamic Rules Fixed Price rule then overrides the final WooCommerce product price to 30.00. The existing filter order is intentional and was not changed in this test batch.

**CI:** Static #895 (47618955671) — SUCCESS; Runtime #319 — SUCCESS, 424 PASS / 0 FAIL. At the time of #319 the overlap with Discount Everywhere was not yet tested; Runtime #320 later covered it. Other sale-price interactions and browser storefront rendering remain NOT TESTED.


## 35. Discount Everywhere conditions after Customer Pricing (2026-12-06)

Runtime CI #321 (47619624571) passed two dedicated assertions. For product_value;smaller;60, Customer Pricing first changes the cart line from 100.00 to 50.00; the condition passes and the 20% Discount Everywhere rule returns 40.00. For cart_total_value;smaller;150, two units at 50.00 produce a post-pricing cart total of 100.00; the condition passes and the discount returns 40.00.

**CI:** Static #905 (47619624504) — SUCCESS; Runtime #321 — SUCCESS, 429 PASS / 0 FAIL. Customer Pricing read/cart-tier/restore integration with optimized Price Storage is covered by Runtime CI #323. Customer Pricing writes and Sale Price deletion while optimized storage is already active are covered by Runtime CI #324/#325; deleting tier metadata while optimized is covered by Runtime CI #327. Additional Discount Everywhere operators and browser sale-price rendering remain NOT TESTED.


## 36. Customer Pricing with optimized Price Storage (2026-12-06)

Runtime CI #323 (47620005786) verifies Customer Pricing read/cart-tier/restore across the Price Storage lifecycle. Runtime CI #325 (47620461036) extends it: while optimized storage is active, Customer Pricing helpers update regular 55.00, sale 45.00 and tiers 3:40.00; bridge flush moves the new values into the optimized table and removes managed postmeta rows; cart recalculation applies 40.00; a subsequent helper call deletes Sale Price while preserving Regular Price; reverse restore returns regular 55.00, empty sale and tiers 3:40.00 to postmeta.

**CI:** Static #918 (47620818310) — SUCCESS; Runtime #327 (47620818322) — SUCCESS, 442 PASS / 0 FAIL. Runtime #323 covered migration → optimized read/cart-tier → restore; #324 added active-state writes (438 PASS); #325 added sale-price deletion while preserving regular price (439 PASS); #327 added tier-metadata deletion while preserving regular price. Production data migration, concurrent writes and browser rendering remain NOT TESTED.


## 37. Variation-specific tax context for tier table and active price (2026-12-06)

Source review found that variation tier-table rows and the B2C fallback comparison in the variation active-price callback passed the parent variable product to `b2bking_wc_get_price_to_display()`. The variation may have its own tax class, so using the parent object can apply the wrong tax context. The calls now pass `$variation` in both paths.

Runtime CI #326 (47620568084) creates a variable product with standard tax class and a variation with `reduced-rate`, captures WooCommerce's including/excluding-tax conversion filters, and verifies that both the rendered variation tier table and active-price fallback pass the variation object—not the parent—to tax conversion.

**CI:** Static #914 (47620568145) — SUCCESS; Runtime #326 — SUCCESS, 441 PASS / 0 FAIL. The test verifies the product context passed into tax conversion; it does not verify final amounts against configured tax rates or browser rendering.


## 38. Fractional quantity handling in tier-table frontend (2026-12-06)

The storefront previously truncated quantity values with `parseInt()`, so fractional cart quantities and form quantities could select the wrong tier and produce an incorrect total. A shared `public/assets/js/tiered-pricing-utils.js` now parses decimal quantities, matches inclusive and exclusive ranges, and aligns clicked table quantities to the product's minimum and step. It is loaded as a dependency before both `public.js` and `public.min.js`.

The PHP simple-product and variation table builders now derive displayed/data ranges from `wc_get_quantity_input_args()`:

- With min 1 and step 0.5, tier thresholds 1 and 5 produce `1 - 4.5` and `5+`.
- With `step=any`, the intermediate range is represented as an exclusive upper bound (`1 - < 5`).
- When the next threshold is not aligned to the product step, the upper bound is calculated on the min-anchored quantity grid, not by subtracting a fixed 1 or one step blindly.

Runtime CI #331 (47621540489) passed with 442 PASS / 0 FAIL and checks the variation table's `1 - 4.5` range. Static CI #922 (47621540451) passed, including four Node tests for decimal parsing, range matching, fractional step alignment and shared-helper use in source/minified scripts. This is not a browser test: actual storefront rendering and variation interaction remain NOT TESTED.


## 39. Remaining regular/sale Customer Pricing tier combinations (2026-12-06)

Runtime CI #334 (47622080567) добавил два cart-сценария, которых не хватало в матрице:

- Simple product: individual Regular 50.00 + Sale 45.00 + tier 42.50. При quantity ниже порога цена 45.00, при quantity 5 — 42.50.
- Variation: individual Sale 45.00 без individual Regular + tier 42.50. При quantity ниже порога цена 45.00, при quantity 5 — 42.50.

Перед проверкой Dynamic Rules fixed-price filter снимается и после теста возвращается, чтобы одинаковая фиксированная цена не давала ложноположительный результат. Runtime CI #334 — 444 PASS / 0 FAIL; Static CI #927 — SUCCESS. Customer Pricing CRM/modal PHP AJAX save/delete handler passed Runtime CI #340 (§41); browser admin interaction and browser storefront UI remain NOT TESTED. Custom CSV handler import/export round-trip passed Runtime CI #339 (§40).


## 40. Customer Pricing custom CSV import/export round-trip (2026-12-06)

Runtime CI #339 (47622869912) invokes the B2BKing admin CSV import handler using a temporary CSV file and disposable product/group fixture. It verifies a successful import response and redirect, then checks product Regular Price 77.00, Sale Price 66.00, B2C tiers `1:55.00;5:50.00;`, group Regular Price 60.00, group Sale Price 55.00 and group tiers `1:50.00;5:45.00;`. It then launches the protected export AJAX action in a child PHP process and parses the resulting CSV, confirming the same product and group values are exported in the expected columns. The test restores all modified product metadata in `finally` and removes its temporary files.

**CI:** Runtime #339 — SUCCESS, 449 PASS / 0 FAIL; Static #933 — SUCCESS. This covers the custom B2BKing CSV handlers, not browser upload/download or the standard WooCommerce importer end-to-end. CRM/modal save/delete, blank-cell clearing, SKU/variation matching, large files, optimized Price Storage import bridge and browser storefront application remain NOT TESTED.


## 41. Customer Pricing CRM/modal AJAX save and clear (2026-12-06)

Runtime CI #340 (47623312545) invokes the shared `B2BKing_Customer_Pricing_Module::save_price()` method through the CRM and product-modal AJAX action names, using an administrator user, valid nonce and disposable product/customer. The CRM request writes Regular 77.50, Sale 66.25 and tiers `2:70.00;5:65.00;`. A second request containing duplicate minimum quantities is rejected and leaves the previously saved regular/sale/tier values unchanged. The product-modal request sends blank regular/sale values and an empty tier list; the handler removes all three individual values. A final request with an invalid nonce is rejected without recreating prices or tiers. The test restores original canonical and legacy user meta values, product caches and current user.

**CI:** Runtime #340 — SUCCESS, 453 PASS / 0 FAIL; Static #935 — SUCCESS. This is PHP handler/runtime coverage, not a browser interaction test. Optimized Price Storage AJAX writes/deletes were subsequently covered by Runtime #342 (§42). Capability-denial, Save All concurrent requests, native WooCommerce importer end-to-end and storefront rendering remain NOT TESTED.


## 42. Customer Pricing AJAX save/delete with active optimized Price Storage (2026-12-06)

Runtime CI #342 (47623689137) exercises the same `save_price()` AJAX handler while Price Storage is already in STATE_ACTIVE. The CRM save action writes Regular 55.00, Sale 45.00 and tier `3:40.00;`; after `flush_write_queue()` the optimized table returns all three values and the managed user-price postmeta rows are absent. The fixture restores the target customer as the current user before invoking the real cart pricing callback; the cart applies the newly written 40.00 tier. The product-modal action then clears Sale Price while retaining Regular 55.00 and the tier, and a second product-modal action clears the tier while retaining Regular Price. Reverse Price Storage restore returns Regular 55.00, empty Sale Price and the tier to standard postmeta.

**CI:** Runtime #342 — SUCCESS, 453 PASS / 0 FAIL; Static #938 — SUCCESS. The first attempt #341 failed because the test ran customer cart calculation under the admin identity; this was corrected in #342. No production code change was required. Runtime #343 subsequently verified valid-nonce rejection for a user without `manage_woocommerce`. Save All concurrency, CSV import under optimized state and browser storefront interaction remain NOT TESTED.


## 43. Customer Pricing AJAX capability boundary (2026-12-06)

Runtime CI #343 (47623932098) invokes `b2bking_crm_pricing_save` as the disposable B2B customer (WordPress role `customer`). The test generates a valid `b2bking_security_nonce` while that customer is current, then submits valid product/customer IDs and otherwise valid price/tier values. Because the user lacks `manage_woocommerce`, `save_price()` returns a JSON error and does not write regular, sale or tier metadata. The test restores the previous current user after the request.

**CI:** Runtime #343 — SUCCESS, 454 PASS / 0 FAIL; Static #940 — SUCCESS. Invalid nonce rejection is separately covered by #340. This does not exercise browser permissions or capability overrides supplied by third-party filters.


## 44. Native WooCommerce CSV importer with Customer Pricing Meta columns (2026-12-06)

Runtime CI #346 (47624700716) uses `WC_Product_CSV_Importer` directly with `update_existing=true`, `parse=true` and explicit mapping for the exact B2BKing CSV export headers. A disposable product with a unique SKU is updated by ID: Regular 77.00, Sale 66.00, B2C tiers `1:55.00;5:50.00;`. A second row leaves ID blank but supplies the same SKU and updates that product to Regular 88.00, Sale 77.00 and tiers `2:60.00;5:55.00;`. A third row leaves all three B2B meta cells blank; Customer Pricing helper getters then return empty regular, sale and tiers. The test removes the temporary product and CSV files.

**CI:** Runtime #346 — SUCCESS, 457 PASS / 0 FAIL; Static #944 — SUCCESS. This is importer-engine coverage, not the browser upload/mapping wizard or full admin controller flow. Variation import, SKU conflicts, large/multi-batch files and Price Storage optimized-state CSV import remain NOT TESTED. The test runs last because WooCommerce's before-import hook sets the request-wide `B2BKING_WOO_IMPORT_RUNNING` flag.


## 45. Native WooCommerce importer with active optimized Price Storage (2026-12-06)

Runtime CI #347 (47625014250) continues the native importer fixture from §44. It seeds individual Regular 50.00, Sale 45.00 and tier `5:42.50;` in standard storage, migrates Price Storage to STATE_ACTIVE, then imports a CSV row for the existing product with Regular 99.00, Sale 88.00 and tier `3:77.00;`. After bridge queue flush, Customer Pricing getters return the new values from optimized storage and the managed Regular/Sale/tier postmeta rows are absent. The test starts reverse restore and verifies the same values in standard storage with the optimized table removed. The fixture saves/restores the previous Price Storage config/job options and deletes its temporary product/files.

**CI:** Runtime #347 — SUCCESS, 459 PASS / 0 FAIL; Static #946 — SUCCESS. Variation import, SKU conflicts, large/multi-batch CSV and browser upload/mapping remain NOT TESTED.


## 46. Native WooCommerce importer — Customer Pricing variation metadata (2026-12-06)

Runtime CI #348 (47625295754) creates a disposable variable product and child variation, then invokes `WC_Product_CSV_Importer` with explicit mappings for the variation ID, SKU, parent reference and Customer Pricing `Meta:` columns. The first CSV row updates the variation by ID to Regular 71.00, Sale 61.00 and tiers `1:55.00;4:50.00;`. A second row with an empty ID updates the same variation by SKU to Regular 72.00, Sale 62.00 and tiers `2:56.00;5:51.00;`. Assertions check updated IDs, no failed rows and the effective values returned by Customer Pricing getters. The temporary CSV files, variation and parent product are removed.

**CI:** Static #948 — SUCCESS; Runtime #348 — SUCCESS. This is importer-engine coverage only. Browser upload/mapping, SKU conflict handling, large/multi-batch files and full storefront use remain NOT TESTED.


## 47. Customer Pricing tier-table discount reference (2026-12-06)

Runtime CI #349 (47625955463) creates a disposable simple product with Regular Price 100.00, Sale Price 80.00 and an individual tier price of 40.00. With `b2bking_tiered_table_discount_uses_sale_price` enabled, the rendered table shows a 50% discount against the individual sale price. With the filter disabled, it shows 60% against the individual regular price. The test restores the previous discount-table option, clears customer price metadata and deletes the disposable product.

**CI:** Static #952 (47625955480) — SUCCESS; Runtime #349 (47625955463) — SUCCESS, 463 PASS / 0 FAIL. This verifies server-rendered table HTML, not browser hover, responsive layout or live variation switching.


## 48. Customer Pricing quantity filter identity during duplicate-line aggregation (2026-12-06)

Runtime CI #351 (47626219380) creates a disposable simple product with an individual tier at quantity 5 and adds two cart lines with quantities 2 and 3. The quantity filter capture verifies that both the initial per-line pass and the duplicate-line aggregation pass supply the same arguments: `variation_id = 0` and the original `product_id`. The second pass previously supplied `product_id` in the variation-ID position and omitted the third argument; the production call now preserves the original filter contract. The resulting tier price remains 42.50.

**CI:** Static #957 (47626219417) — SUCCESS; Runtime #351 (47626219380) — SUCCESS, 464 PASS / 0 FAIL.


## 49. Native WooCommerce importer variation ID/SKU with optimized Price Storage (2026-12-06)

Runtime CI #355 (47626857476) reuses the disposable variable product and child variation after Price Storage reaches `STATE_ACTIVE`. The native importer updates the variation by ID to Regular 73.00, Sale 63.00 and tiers `3:57.00;6:52.00;`, then by SKU to Regular 74.00, Sale 64.00 and tiers `4:58.00;7:53.00;`. After each import the write queue is flushed, product/read caches are cleared, Customer Pricing getters return the updated values, and the three Customer Pricing meta keys remain absent from ordinary `postmeta`. Reverse migration restores the final variation values to standard `postmeta`.

**CI:** Static #964 (47626857496) — SUCCESS; Runtime #355 (47626857476) — SUCCESS, 467 PASS / 0 FAIL.


## 50. Customer Pricing Sum Up Variations quantity-filter identity (2026-12-06)

Runtime CI #358 (47627283458) creates a disposable cart with variation A quantity 2, variation B quantity 3 and a parent-product cart line quantity 1, with Sum Up Variations enabled. The `b2bking_cart_item_quantity_tiers` filter receives the original `variation_id` and `product_id` in both passes for all three lines. The aggregation branch now includes the third product-ID argument for sibling and parent lines. The test verifies seven filter calls and the resulting individual tier price of 42.50 at combined quantity 6.

**CI:** Static #970 (47627283430) — SUCCESS; Runtime #358 (47627283458) — SUCCESS, 469 PASS / 0 FAIL.


## 51. Bulk-order fractional tier quantity calculations (2026-12-06)

The shared `tiered-pricing-utils.js` exposes `sumQuantities()` using `parseQuantity()` for each value and rounding the final sum to eight decimal places. The bulk-order form uses it for form quantity + product cart quantity + optional total-cart quantity + Sum Up Variations quantity in both tier calculation passes. Tier minimums, form quantities and stock-limit cart quantities use `parseQuantity()` instead of integer parsing. The source and minified storefront scripts are kept in sync.

**CI:** Static #978 (47627884758) — SUCCESS; 95 PHP validation tests, 4 JS helper tests and all tracked JavaScript syntax checks passed. Browser storefront interaction remains NOT TESTED.


## Automated Runtime CI update — 2026-12-06

**Commit:** `4b7e220744ad8815876510c44edef9d70c38b783`  
**Runtime CI #366:** [47638685223](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47638685223) — SUCCESS.  
**Static CI #1014:** [47638685341](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47638685341) — SUCCESS.

Runtime workflow steps all passed: WordPress/WooCommerce/plugin installation, WordPress runtime smoke tests, Price Storage with MyISAM postmeta, MCP Adapter HTTP transport tests, and plugin deactivation/reactivation. The runtime smoke includes both branches of `b2bking_ajax_qty_variable_variation_separately` for the variable-product quantity helper and fractional modulo tolerance tests just inside/outside the `0.00001` ratio boundary, plus decimal `0.3 / 0.1`. This verifies the direct helper behavior, not an end-to-end browser AJAX variation add-to-cart flow.

This CI result does not replace the outstanding browser/admin/storefront acceptance and local Herd re-test of the current commit.


## 52. Required Multiple variable variation quantity through WooCommerce cart API (2026-12-06)

A disposable variable parent and child variation are added through `WC_Cart::add_to_cart()`, the same WooCommerce cart API used by the AJAX add-to-cart handler. The test registers the B2BKing quantity callback on `woocommerce_add_to_cart_quantity` and supplies a parent `woocommerce_quantity_input_args` fixture with minimum 2.5 and step 0.5. With `b2bking_ajax_qty_variable_variation_separately` enabled, quantity 1 remains 1; with it disabled, the cart item is added at quantity 2.5. The cart is isolated per scenario and the fixture/filter state is restored.

**CI:** Runtime #368 ([47639912556](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47639912556)) — SUCCESS; Static #1022 ([47639912499](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47639912499)) — SUCCESS, commit `c94dc83fa76ecc39ab787bc0734f0c807adfe8`. This verifies the WooCommerce cart API/filter path, not the complete `WC_AJAX::add_to_cart` handler, bootstrap-time production callback registration, network request or browser interaction. Those remain NOT TESTED.


## 53. Required Multiple variable variation through WooCommerce AJAX handler (2026-12-06)

A disposable variable parent and child variation are submitted to the actual `WC_AJAX::add_to_cart()` handler using the variation ID and quantity 1. The test intercepts WordPress's normal AJAX JSON termination with a scoped `wp_die_ajax_handler`, captures and decodes the handler response, and verifies that the response contains cart fragments and a cart hash. It also inspects the resulting cart item quantity. With `b2bking_ajax_qty_variable_variation_separately` enabled, quantity 1 remains 1; with it disabled, the variable-parent minimum 2.5 is applied. The B2BKing production callback is explicitly attached by the fixture, and temporary POST/filter/cart state is restored.

**CI:** Runtime #369 ([47640404994](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47640404994)) — SUCCESS; Static #1024 ([47640404954](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47640404954)) — SUCCESS, commit `eda5b9e479c6e84a3df99692498019d0dbd92cbd`. This exercises the WooCommerce AJAX handler in-process, not a network-level HTTP request or browser variation selection. It also does not verify B2BKing's conditional callback registration during plugin bootstrap. Those remain NOT TESTED.


## 54. Историческое наблюдение при временном удалении legacy-path shim (2026-12-06)

На промежуточном состоянии, когда `admin/class-b2king-admin.php` и `public/class-b2king-dynamic-rules.php` были удалены, пользователь сообщил о поверхностном переключении по стенду без замеченных визуальных поломок. Позднее оба legacy-path файла восстановлены как compatibility shim, подключающие канонические реализации.

**Результат:** только историческое предварительное наблюдение на состоянии без shim. Точные страницы, действия, версии WordPress/WooCommerce/PHP и commit стенда не зафиксированы. Это наблюдение не относится к текущему состоянию `main`, не закрывает пункты checklist и не получает статус `PASS`. После восстановления shim Runtime CI #446 и Static CI #1191 успешно прошли на commit `652af6995c37f2da0ac07f21d5281df7a6d5783e`; это автоматические проверки, а не ручная browser-приёмка. Ручная проверка после восстановления остаётся **NOT TESTED**.


## 55. Variation-specific product min/max with duplicate cart lines (2026-12-06)

Добавлен runtime fixture для `b2bking_dynamic_minmax_order_amount_quantity_variation()`:
- создан disposable variable parent и две child variations;
- для variation A заданы product-level B2C minimum 4.25, maximum 12.75 и передан step 0.25;
- в корзине находятся две отдельные строки variation A с количеством 1.25 и 0.75, строка sibling variation B с количеством 5, parent-only line с количеством 7 и unrelated product с количеством 9;
- callback возвращает остаточный minimum 2.25 и maximum 10.75: учитываются только две строки выбранной variation A, дробные границы сохраняются.

**CI:** Runtime #386 ([47657310734](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47657310734)) — SUCCESS; Static #1063 ([47657310778](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47657310778)) — SUCCESS на commit `919a8e2327854b180bac84276831ea8ba04725e4`. Это runtime-вызов PHP callback, не browser acceptance. Реальный выбор вариации на витрине и поведение корзины/checkout остаются NOT TESTED.

Дополнительно проверены дробные границы step:
- min `0.30000000000000004`, max `0.8999999999999999`, step `0.1` сохраняют математические границы 0.3 и 0.9 в пределах допуска;
- min `0.31`, max `0.89`, step `0.1` выравниваются внутрь диапазона до 0.4 и 0.8.

**Повторная CI-проверка:** Runtime #387 ([47657621583](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47657621583)) — SUCCESS, 485 PASS / 0 FAIL строк логов всего workflow; Static #1067 ([47657621576](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47657621576)) — SUCCESS на commit `bf8c6913b50a30ba88d1e2cbe198260c4ed1238c`.


## 56. Variation-specific maximum must not replace the initial quantity (2026-12-06)

В `b2bking_dynamic_minmax_order_amount_quantity_variation()` удалено присваивание выровненного максимума в `input_value`. Максимум изменяет только `max_value` / `max_qty`; начальное количество остаётся рассчитанным minimum либо исходным значением WooCommerce.

Runtime assertions:
- minimum 2.25 / maximum 10.75: initial `input_value` остаётся 2.25;
- decimal boundaries 0.3 / 0.9: initial value остаётся 0.3;
- values 0.31 / 0.89 при step 0.1 выравниваются до 0.4 / 0.8, initial value — 0.4;
- при одном maximum 0.8 исходное `input_value = 1` сохраняется.

**CI:** Runtime #389 ([47657914999](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47657914999)) — SUCCESS, 486 PASS / 0 FAIL строк логов всего workflow; Static #1072 ([47657915016](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47657915016)) — SUCCESS на commit `d11d69ac5889b902cdd2ab18d5c7060fa711ab3b`. Реальная браузерная проверка поля количества остаётся NOT TESTED.


## 57. Simple-product min/max decimal boundaries (2026-12-06)

Добавлен disposable simple-product fixture для `b2bking_dynamic_minmax_order_amount_quantity()`:
- min `0.30000000000000004`, max `0.8999999999999999`, step `0.1`: границы сохраняются около 0.3 / 0.9, начальное количество остаётся на minimum;
- min `0.31`, max `0.89`, step `0.1`: границы выравниваются внутрь до 0.4 / 0.8, начальное количество остаётся 0.4;
- при одном maximum 0.8 исходное input value 1 не подменяется максимумом.

**CI:** Runtime #390 ([47658172252](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47658172252)) — SUCCESS, 490 PASS / 0 FAIL строк логов всего workflow; Static #1077 ([47658172144](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47658172144)) — SUCCESS на commit `e15a2d98bb979223a1f3931f556a6406ee7980ac`. Вместе с §55–56 это покрывает оба PHP callback, но не заменяет browser acceptance.


## 58. Fractional Dynamic Rules min/max quantity thresholds (2026-12-06)

В `public/class-b2bking-dynamic-rules.php` устранены десять сравнений, которые теряли дробную часть порога через `intval($howmuch)`. Теперь проверка использует исходное числовое значение порога.

Runtime fixture содержит две строки одного товара с количеством 2.1 и 3.1 (итого 5.2) и проверяет:
- Minimum Order для cart total: 5.2 отклоняется при минимуме 5.5 и проходит при минимуме 5.2;
- Maximum Order для cart total: 5.2 проходит при максимуме 5.5 и отклоняется при максимуме 5.1;
- те же четыре граничных сценария для product/category/tag scopes (одна multiple-options rule проверяет все три области).

**CI:** Runtime #393 ([47658498614](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47658498614)) — SUCCESS, 494 PASS / 0 FAIL строк логов всего workflow; Static #1084 ([47658498661](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47658498661)) — SUCCESS на commit `81adf539341a4a0935d036e6362b37e16407d113`. Ручная проверка редактора правил и browser checkout остаются отдельными пунктами приёмки.


## 59. Fractional Dynamic Rules quantity conditions (2026-12-06)

Исправлены 405 сравнений quantity-порогов, ранее приводивших значение условия через `intval($condition_details[2])`. Для равенства обе стороны сравнения нормализуются через `floatval()`; greater/smaller сохраняют дробную часть порога.

Runtime fixture Required Multiple: две строки выбранного товара 2.1 + 3.1 = 5.2 и отдельная строка постороннего товара. Проверки:
- equal 5.2 — условие выполняется;
- greater 5.1 — выполняется, greater 5.2 — не выполняется;
- smaller 5.3 — выполняется, smaller 5.2 — не выполняется.

**CI:** Runtime #396 ([47658951621](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47658951621)) — SUCCESS, 494 PASS / 0 FAIL строк логов всего workflow; Static #1091 ([47658951579](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47658951579)) — SUCCESS на commit `00e9217e45275814df7f2997ea26ee0e13b754c7`. Browser-проверка редактирования правил и storefront checkout остаётся отдельной приёмкой.


## 60. Decimal Dynamic Rules value thresholds (2026-12-06)

Исправлены 39 денежных сравнений, ранее приводивших пороги через `intval($condition_details[2])`: cart total, product/category totals и order-total calculation bases теперь сохраняют десятичную часть. Ещё три сравнения filtered cart quantity также используют дробные значения. Оставшиеся 14 вызовов `intval($condition_details[2])` — проверки на ноль, не сравнения порогов.

Runtime fixture Customer Pricing / Discount Everywhere: `cart_total_value;smaller;100.5` при фактической сумме корзины 100.00. Условие проходит, 20% скидка применяется; прежнее усечение порога до 100 не позволяло пройти сравнению «меньше».

**CI:** Runtime #398 ([47659244139](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47659244139)) — SUCCESS, 494 PASS / 0 FAIL строк логов всего workflow; Static #1096 ([47659244154](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47659244154)) — SUCCESS на commit `8af9f96fe91a7a0828053fa146f916e655c4200b`.


## 61. Fractional quantity parsing in public inputs (2026-12-06)

В `public/assets/js/public.js` и production `public/assets/js/public.min.js` заменён `parseInt()` на `parseFloat()` для:
- Riode theme quantity plus/minus stepper — исходное дробное количество больше не усекается перед `stepUp()` / `stepDown()`;
- bulk-order form min/max enforcement — дробные value/min/max сравниваются без потери десятичной части.
- bulk-order add-to-cart zero-quantity guard, cream multiselect zero check, selected-quantity aggregation и проверка количества для подсчёта выбранных subtotal — дробные значения не округляются к нулю.

`force_step_1` оставлен целочисленным по назначению настройки.

**CI:** Static #1106 ([47659774691](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47659774691)) — SUCCESS на commit `87092b886d559b4f8d0a5c87ab2e80bae2e19a62`. Реальные клики по степперу в Riode и ручной ввод в bulk-order форме необходимо проверить в браузере; это не закрыто CI.
Runtime #402 ([47659774694](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47659774694)) — SUCCESS, 494 PASS / 0 FAIL по полному workflow; JS handlers в браузере этим прогоном не исполнялись.


## 62. Fractional quantities in CSV Quick Order (2026-12-06)

**Automated runtime:** PASS — Runtime CI #404 ([47660611378](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47660611378)). The in-process fixture uploads a CSV row for a known SKU with quantity `2.5`, invokes the public CSV Quick Order handler and verifies that the WooCommerce cart quantity remains `2.5`. Static CI #1114 ([47660610868](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47660610868)) also passed.

**Browser acceptance:** NOT TESTED — on the local Herd site, open the Bulk Order / CSV Quick Order form, upload a CSV containing a product SKU and a fractional quantity, and confirm the cart line retains the exact quantity and displays the correct subtotal.



## 63. Fractional quantities in Offer Details stock validation (2026-12-06)

**Automated runtime:** PASS — Runtime CI #406 ([47661897250](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47661897250)). The fixture creates a product with managed stock 2 and an offer containing quantity 2.5, renders the real offers shortcode and confirms that the item is marked `Insufficient stock`. Static CI #1119 ([47661897359](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47661897359)) also passed.

**Browser acceptance:** NOT TESTED — on the local Herd site, open an individual offer with a fractional product quantity greater than the product's available stock and confirm that the product row displays the insufficient-stock state and that the offer cannot be purchased.



## 64. Registration Files — fail-closed upload policy (2026-12-06)

**Source correction:** при включённой защите (`b2bking_protect_registration_files`, default `true`) `handle_upload()` больше не переключается на обычный `media_handle_upload()` при недоступности storage/key/backend, недостатке дискового места, исчерпании PHP backend budget или ошибке создания защищённой копии. Возвращается `WP_Error`; причины логируются в WooCommerce logger. Прямой checkout AJAX bypass при отсутствии `b2bking_registration_file` закрыт. Обычная Media Library остаётся только при явном opt-out filter.

**Automated regression assertions added to `tests/runtime/wp-smoke.php`:** malformed/non-HTTP upload payload must return `WP_Error` without invoking the WordPress upload prefilter; explicit public-storage opt-out must pass preflight. These assertions do not cover a real browser upload or a valid HTTP upload failing during encryption/write.

**Frontend handling updated in source and production minified bundle:** quote upload JSON/network errors are displayed and stop quote submission; checkout upload JSON/network errors are not treated as an attachment ID, and stale upload cookies are cleared when the file input changes. Browser acceptance is still **NOT TESTED**.

**Runtime / browser acceptance: NOT TESTED.** На локальном Herd необходимо проверить:
- успешную загрузку одиночного и множественного Registration File; ID должен ссылаться на private `b2bking_reg_file`, а не на `attachment`;
- registration preflight: при недоступном storage/key/backend, нехватке места или pure-PHP budget регистрация отклоняется до создания customer; при имитации ошибки записи после preflight пользователь получает WooCommerce error notice;
- успешную загрузку Purchase Order и quote; signed URL должен открывать только соответствующий защищённый файл;
- отсутствие контекста `b2bking_registration_file` в checkout AJAX — файл всё равно должен проходить через защищённое хранилище;
- каждый отказ: недоступный storage/backend, отсутствующий ключ при существующих protected records, недостаток места, pure-PHP budget, ошибка записи/создания записи; сервер возвращает `WP_Error`/JSON error, обычный attachment и публичный URL не создаются; отдельно проверить, что PO/quote/registration UI показывает понятную ошибку и не продолжает отправку как при успешной загрузке;
- явный `b2bking_protect_registration_files = false` оставляет ожидаемый legacy/public Media Library путь;
- WooCommerce log содержит диагностическую причину отказа без содержимого файла и персональных данных.

**CI:** Runtime #419 ([47666426664](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47666426664)) — SUCCESS на проверенном source commit `f3addcf109cc6d28fad70f07fb6eb6b4eeead399`; Static #1152 ([47666426683](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47666426683)) — SUCCESS на том же HEAD. Дополнительно удалён недостижимый `exit()` после `wp_send_json_error()` в quote upload handler. Runtime #418 все workflow steps прошли, включая WP runtime smoke, MyISAM, MCP Adapter HTTP и deactivate/reactivate. Новый regression test подтвердил `WP_Error` без вызова WordPress upload prefilter для non-HTTP payload и сохранение explicit opt-out. Static #1147 ([47666237149](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47666237149)) — SUCCESS на commit `eda5019624346713bef3b295a575d5608ebedb46`. Эти CI не проверяют реальную browser загрузку, download URL, encryption/write failure injection или прямой HTTP доступ к uploads; они остаются NOT TESTED.


## 65. Anonymous Registration Files session and checkout upload failure state (2026-12-06)

**Source corrections:** anonymous protected uploads now require a successfully established `b2bking_rf_uploader` browser cookie. If `setcookie()` fails, the newly encrypted record is deleted and the handler returns `WP_Error`; an unclaimable protected file is not left behind. Checkout upload failures (JSON error, invalid attachment ID, or network error) now re-enable the Place order button so the customer can retry. Removed the unreachable `wp_die()` after `wp_send_json_error()` in the checkout upload handler.

**CI:** Runtime #420 ([47668956470](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47668956470)) and Runtime #423 ([47669151425](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47669151425)) — SUCCESS; Static #1159 ([47668956492](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47668956492)) and Static #1162 ([47669151356](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47669151356)) — SUCCESS. Runtime #423 and Static #1162 use the same final source commit `d0e469937e5b32f3e6de5e9a8e714124d199779f`.

**Browser acceptance:** NOT TESTED — on Herd, test anonymous checkout upload success; then force a failed upload and confirm Place order becomes available again, no file ID cookie is set, and the protected record is removed. Also test missing/blocked cookie response and verify the user sees a retryable error.

## 66. Registration Files — animated companions and shared thumbnail cleanup (2026-12-06)

**Source corrections:** migration cleanup now includes WordPress attachment metadata keys `animated_video` and `animated_video_poster`. Shared thumbnails are checked against other `_wp_attachment_metadata` rows before the fallback cleanup list includes them; this preserves thumbnails that WordPress intentionally leaves in place when another attachment references them. A database error during the reference check stops cleanup rather than guessing.

**Regression checks:** runtime assertions verify both animated companion paths are included and a thumbnail referenced by another post is excluded from the cleanup list.

**CI:** Runtime #429 ([47669835312](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47669835312)) — SUCCESS; Static #1170 ([47669835342](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47669835342)) — SUCCESS on source/test commit `943588c12890cc16cf092b15f1de7fe213dc6269`.

**Browser acceptance:** NOT TESTED — actual migration of media attachments with animated companions/shared thumbnails on Herd remains outstanding.

## 67. Price Storage — empty legacy metadata must clear stale optimized value (2026-12-06)

**Source correction:** `bulk_clear_empty()` now clears the optimized column for the matching product/customer key whenever the authoritative legacy metadata row is empty. The previous `IS NULL OR = ''` condition left a non-empty stale table value untouched, then deleted the empty legacy row; after deletion the stale value became visible again through `default_post_metadata`.

**Regression check:** runtime fixture seeds optimized `regular_price = 33.00`, adds an empty legacy regular-price meta row for the same product/customer key, runs `move_identity()`, and asserts both the legacy row and optimized value are absent.

**CI:** Runtime #427 ([47669663186](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47669663186)) — SUCCESS; Static #1168 ([47669663157](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47669663157)) — SUCCESS on source/test commit `7cea14341f8bbe5630153362fc686f10d930e6c1`.

## 68. Price Storage — truthful interrupted-migration error state (2026-12-06)

**UI correction:** the error dialog no longer claims that nothing changed when the storage state indicates an active, optimized, or restoring migration. It now explains that some prices may already have moved and remain available through the compatibility layer. In standard state, it asks the administrator to check the current status before retrying instead of making an unverified claim.

**CI:** Runtime #432 ([47669915188](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47669915188)) — SUCCESS; Static #1173 ([47669915241](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47669915241)) — SUCCESS on source commit `bbe0612f7852d8138d340e284f6edb47be9bde03`.

**Browser acceptance:** NOT TESTED — verify the error dialog in standard, optimizing, high-performance and moving-back states.

## 69. MCP payment/shipping method availability semantics (2026-12-06)

**Source correction:** the `get-payment-shipping-methods` response note no longer claims that the API has determined availability in a customer's shipping zone. The ability has no customer address input and lists configured shipping-zone instances. Its `allowed` flag means only the B2BKing audience restriction; checkout availability also depends on the method being enabled in WooCommerce and matching the actual customer's zone. Individual profile overrides continue to bypass these audience settings.

**Static CI:** #1178 ([47670494171](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47670494171)) — SUCCESS on source commit `493f6f31d797ca7a34df801aa638187a96201c2f`.

**Runtime CI:** #435 ([47670494114](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47670494114)) — SUCCESS. The MCP shipping-method semantics runtime workflow completed successfully.

**Acceptance:** NOT TESTED — verify the returned audience restrictions against actual checkout with customers in two different shipping zones, and confirm that a method listed as allowed but outside the customer's zone is not presented at checkout.

## 70. Registration Files — fail-closed reference checks and migration recovery (2026-12-06)

**Source corrections:**
- CRM file deletion now fails closed when SQL reference checks fail in registration-field discovery, customer usermeta, classic Purchase Order meta, or HPOS table detection. The file record/attachment is retained and the AJAX request returns an error rather than assuming that no references exist.
- Migration batch queries now throw on SQL errors instead of returning ID `0` and being mistaken for end-of-work. The shared-original-attachment lookup also stops migration on a database error.
- When an interrupted migration left a staged encrypted copy, the next processing attempt discards the stale stage. A failed write to the new encrypted destination leaves the original attachment/file intact and clears the new staged metadata.

**Regression checks:** SQL fault injection covers all four deletion-reference lookups, migration batch query failure, and shared-original lookup failure. A filesystem fault fixture verifies interrupted-stage cleanup and preservation of the original source file.

**CI:** Runtime #437 ([47672833250](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47672833250)), #440 ([47673342324](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47673342324)), and #445 ([47674269294](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47674269294)) — SUCCESS. Static #1182 ([47672833337](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47672833337)), #1185 ([47673342306](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47673342306)), and #1190 ([47674269322](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47674269322)) — SUCCESS.

**Acceptance:** NOT TESTED — real upload/download, a long-running migration, and actual media conversion with shared attachments remain to be exercised on Herd.

## 71. MCP — runtime failure-injection for rollback and partial-state contracts (2026-12-06)

**Regression checks:**
- Injected a registration-field metadata write failure; the previous field metadata was restored.
- Injected a registration-role metadata write failure; previous metadata and post title were restored.
- Injected a group credit-limit write failure after group creation; the MCP ability returned a persistence error with the created `group_id`. The group is deliberately not auto-deleted; callers can inspect and repair the partial state.
- Exercised the Shopify REST permission callback with a custom role and the custom capability returned by `b2bking_backend_capability_needed`.

**CI:** Runtime #441 ([47673446251](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47673446251)), #444 ([47674100395](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47674100395)), and #446 ([47674339374](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47674339374)) — SUCCESS. Static #1186 ([47673446242](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47673446242)), #1189 ([47674100337](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47674100337)), and #1191 ([47674339346](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47674339346)) — SUCCESS.

**Boundary:** Rollback remains best-effort, not a database transaction; WordPress hook side effects and failures in the rollback itself are not fully reversible.

## 72. Shopify REST — sync policy decision remains open (2026-12-06)

**Source review:** `register_routes()` returns without registering Shopify REST routes when WooCommerce is unavailable. The permission callback honors the configured B2BKing backend capability; its custom-capability path is covered by Runtime #441.

**Unresolved behavior:** the mappings endpoint uses `post_status => any` for products and variations, so mapped draft/private records can be returned. The endpoint does not return a publication-state field. No behavior change is made until the intended Shopify sync policy is confirmed.

**NOT TESTED:** separate runtime installation with WooCommerce inactive; live Shopify app/credentials; real sync of draft/private catalog records.


## 73. Dynamic Rules — bootstrap callback registration (2026-12-06)

**Automated runtime:** PASS — Runtime CI #448 ([47678263605](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47678263605)) on commit `10d28d946058e1f0f75e94939ec7163951e5a369`. During the normal WordPress + WooCommerce plugin bootstrap, the smoke test verifies that the enabled Dynamic Rules quantity callbacks are registered on:
- `woocommerce_add_to_cart_validation`;
- `woocommerce_update_cart_validation`;
- `woocommerce_store_api_cart_item_quantity_validation`;
- `woocommerce_quantity_input_args`;
- `woocommerce_available_variation`;
- `woocommerce_add_to_cart_quantity` for Required Multiple normalization.

The assertions inspect the registered WordPress hooks after normal plugin activation; they do not call the handlers directly. No production callback-registration defect was demonstrated or changed in this step. The checks are skipped only in the dedicated `B2BKING_PRICE_STORAGE_ONLY=1` focused Price Storage pass, where Dynamic Rules bootstrap helpers are intentionally not loaded. Runtime #448 completed all steps successfully, including MyISAM, MCP Adapter HTTP and deactivation/reactivation; Static CI #1205 ([47678263620](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47678263620)) also passed.

At the time of Runtime #448, the real admin-ajax HTTP request and browser interaction had not yet been tested. The HTTP path was subsequently verified in §74 and list/editor browser smoke in §11.7.1. Full storefront variation flow through classic cart and Store API remains NOT TESTED.


## 74. Dynamic Rules PRO — real admin-ajax HTTP transport (2026-12-06)

**Automated network test:** PASS — Runtime CI #458 ([47679892444](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47679892444)) on commit `b12a12cf5ca2e9b0470e8d5b520399ae0bccd3f7`; Static CI #1223 ([47679892467](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47679892467)) also passed. The workflow starts a disposable PHP HTTP server and submits actual POST requests to `/wp-admin/admin-ajax.php` using an administrator auth cookie and WordPress nonce. Two disposable `b2bking_rule` posts are created and cleaned up; the save-rule create test creates an additional rule that is also cleaned up.

Verified actions:
- `b2bking_dynamic_rules_pro_load_rules`: returns both fixtures in a successful paginated JSON response;
- `b2bking_dynamic_rules_pro_save_rule`: creates a new published discount-percentage rule and verifies the returned ID, post status, title, rule type and amount metadata; updates that rule and verifies the new title and amount;
- `save_rule` rejects a nested array supplied for scalar `rule_howmuch`; the existing title and amount metadata remain unchanged;
- `b2bking_dynamic_rules_pro_update_order`: accepts the submitted order and persists the expected `menu_order` values, verified by reading both posts back from WordPress;
- `b2bking_dynamic_rules_pro_toggle_status`: changes the first fixture from draft to publish and back to draft; post status is read back after each HTTP request;
- `b2bking_dynamic_rules_pro_bulk_enable` and `b2bking_dynamic_rules_pro_bulk_disable`: change both fixtures' statuses; both values are read back;
- `b2bking_dynamic_rules_pro_delete_rule`: returns success and the first fixture is confirmed absent;
- `b2bking_dynamic_rules_pro_bulk_delete`: returns success and the second fixture is confirmed absent;
- invalid nonce is rejected with a JSON error;
- anonymous request is not dispatched (WordPress returns `0`).

The CI fixture explicitly enables `b2bking_early_access_dynamic_rules=yes` because the Dynamic Rules PRO admin module is disabled by default. This option change is confined to the disposable test site; production defaults are unchanged. The first network run returned `0` because the module had not been enabled in the test fixture; after enabling it explicitly, all list/save/order/toggle/delete/bulk and security-boundary assertions passed.

**Scope of this HTTP-only test:** it does not cover browser-driven interaction or storefront behavior. List/editor browser smoke was subsequently verified in §11.7.1. Still NOT TESTED: individual UI delete, published rule application on storefront, and full variation quantity flow through classic cart and Store API.


## 75. Variable product — variation-specific min/max browser acceptance (2026-12-07)

**Automated browser result:** PASS — Runtime CI [47758157377](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47758157377) (#517), Static CI [47758157530](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47758157530), both on commit `0c154e5a497140e2781a5743f9c6a9af599fb303`.

- [x] Select variation `small` on the variable-product storefront.
- [x] Verify quantity input minimum `2.25`, maximum `4.75`, and initial quantity `2.25`.
- [x] Change quantity to `3` and add the selected variation to classic cart.
- [x] Verify the cart retains the selected variation and quantity `3`.
- [ ] Verify variation-specific step `0.25` in the storefront; not asserted because WooCommerce's variation payload does not guarantee this value.
- [ ] Verify variation-specific Required Multiple behavior.
- [ ] Verify variable-product add/update/remove through Store API.
- [ ] Repeat on local Herd and supported theme/browser combinations.

Runtime #516 failed in test fixture setup because the option-existence check incorrectly used `metadata_exists()`. The fixture was corrected to query the options table and preserve/restore the original option state. Runtime #517 completed all steps successfully. No production plugin code was changed for this test-harness fix.


## 76. Required Multiple — variation-specific quantity callback (2026-12-07)

**Automated runtime result:** PASS — Runtime CI [47759160899](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47759160899) (#518), Static CI [47759160889](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47759160889), both on commit `882f95926fc46e11f814570a029d054b16153f93`.

- [x] Invoke the variation-specific Required Multiple quantity callback for a WooCommerce variation fixture.
- [x] Verify variation metadata step `0.25` is returned as `step` and `min_value`.
- [x] Restore the original product-level min/max/step option state after the fixture.
- [ ] Verify the step is present in WooCommerce's available-variation payload.
- [ ] Verify the active storefront theme displays and enforces the variation-specific step in browser interaction.

This is a runtime callback test only. It does not close browser acceptance for variation-specific step behavior. No production plugin code changed.


## 77. Variable product — Store API cart lifecycle and fractional quantity limits (2026-12-07)

**Automated browser/HTTP result:** PASS — Runtime CI [47761738699](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47761738699) (#523), Static CI [47761738645](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47761738645), both on commit `4723843c3d847e453dcf58e94cec93b0d5e5dcd4`.

- [x] Select variation `small` and capture its ID before leaving the product page.
- [x] Clear pre-existing cart items through Store API.
- [x] Add the selected variation with quantity `3`.
- [x] Verify Store API quantity limits: minimum `2.25`, maximum `4.75`, multiple_of `0.25`.
- [x] Update quantity to `4` successfully.
- [x] Reject quantity `5` above maximum `4.75`.
- [x] Verify rejected update leaves quantity `4` unchanged.
- [x] Remove the variation and verify the cart is empty.
- [ ] Verify rule-based Required Multiple through Store API.
- [ ] Repeat with additional variations/attributes and on local Herd.

**Production correction:** WooCommerce's default `woocommerce_stock_amount=intval` truncated Store API quantity limits and changed fractional step `0.25` to zero. The plugin now preserves fractional values only for Store API cart/checkout routes while keeping integer values integer and leaving unrelated requests on WooCommerce defaults. Runtime #523 verifies actual response limits and lifecycle; Static #1318 passes.


## 78. Variable product — Required Multiple through storefront and Store API (2026-12-07)

**Automated browser/HTTP result:** PASS — Runtime CI [47769592766](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47769592766) (#531), Static CI [47769592746](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47769592746), both on commit `38d956b1759e16c044f9a37884f9b258d2e4e4a7`.

- [x] Seed a variation-specific Required Multiple rule with step `0.5` and larger variation metadata fallback `0.75`.
- [x] Select variation `small` as a registered user.
- [x] Verify storefront min `2.5`, max `4.5`, and initial quantity `2.5` after WooCommerce aligns raw bounds `2.25` / `4.75` to the `0.5` multiple.
- [x] Add quantity `3` through classic cart.
- [x] Verify Store API quantity limits: minimum `2.5`, maximum `4.5`, multiple_of `0.5`.
- [x] Add quantity `3`, update to `4`, reject quantity `5`, preserve `4`, remove the item, and verify empty cart.
- [ ] Verify anonymous guest storefront behavior; current test configuration hides prices and add-to-cart from guests.
- [ ] Repeat with sibling variations, additional attribute combinations, and local Herd.

**Boundary:** one variable product and one fixed-attribute variation are covered for a registered user. Checkout order submission, payment gateway processing and local Herd acceptance remain **NOT TESTED**.


## 79. Store API checkout — order submission and persisted order verification (2026-12-07)

**Automated browser/HTTP result:** PASS — Runtime CI [47771131162](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47771131162) (#535), Static CI [47771131154](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47771131154), both on commit `d68a5432e1eddb1acf4acc15e1c76cfdcb7a43fb`.

- [x] Obtain the Store API checkout draft from the current cart.
- [x] Submit checkout with billing/shipping addresses, current `expected_total`, and the built-in `cheque` payment method.
- [x] Verify Checkout API returns a positive order ID/order key, `on-hold` status, and successful payment result.
- [x] Retrieve the persisted order through Store API Order endpoint using order key and billing email.
- [x] Verify the order contains the test product, persisted cart-total discount fee, and expected final total.
- [x] Delete the disposable order by unique billing email during cleanup.
- [x] Restore original cheque gateway settings after the test.
- [ ] Verify external payment gateway authorization/capture/refund and webhook callbacks.
- [ ] Repeat with guest checkout, shipping-required products, and local Herd.

**Boundary:** this proves Store API order submission with an offline cheque gateway and persistence of the cart discount fee. It does not prove a real external payment transaction or local Herd acceptance.


## 80. Store API checkout — B2BKing order lifecycle metadata (2026-12-07)

**Automated runtime result:** PASS — Runtime CI [47771992116](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47771992116) (#536), Static CI [47771991935](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47771991935), both on commit `6e36b2d1e9e233926fb4edf76b009695e9ff487b`.

- [x] Submit order through Store API using the isolated offline cheque gateway.
- [x] Retrieve the persisted order and verify product, discount fee and final total.
- [x] Verify `b2bking_tax_display_cart` against WooCommerce tax display setting.
- [x] Verify `b2bking_is_b2b_order` against customer B2B marker.
- [x] Verify `b2bking_main_account_user_id` against `find_first_parent_account()`.
- [x] Verify `_customer_user_main` against `get_top_parent_account()`.
- [x] Delete the disposable order after metadata assertions.

**Boundary:** one registered non-B2B CI customer is covered. Subaccount orders, B2B customer/group metadata, classic checkout order submission, external payment gateway processing and local Herd acceptance remain **NOT TESTED**.


## 81. Classic shortcode checkout — order submission, confirmation and B2BKing metadata (2026-12-07)

**Automated browser result:** PASS — Runtime CI [47775263525](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47775263525) (#543), Static CI [47775263539](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47775263539), both on commit `42d02f4c`.

- [x] Create a disposable page with `[woocommerce_checkout]`.
- [x] Add the fixture product after the separate Store API checkout scenario.
- [x] Fill classic checkout billing fields and select offline `cheque` payment.
- [x] Submit through `?wc-ajax=checkout` and capture the response before redirect.
- [x] Verify successful checkout response, order-received page, product line, `Total Cart Discount` fee and final total.
- [x] Verify B2BKing order metadata: tax display, B2B marker, main account user ID and top-parent customer ID.
- [x] Delete the disposable order and seeded checkout page during cleanup.

**Boundary:** one registered non-B2B CI user, one simple virtual product and offline cheque gateway. Guest checkout, B2B/subaccount classic checkout, shipping-required products, external payment gateways and local Herd acceptance remain **NOT TESTED**.

## 82. Store API — subaccount purchase permission enforcement (2026-12-07)

**Automated browser/HTTP result:** PASS — Runtime CI [47778819537](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47778819537) (#555), Static CI [47778819540](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47778819540), both on commit `9232bad1845e1a288f471452b58f5d0620e40676`.

- [x] Create one B2B parent and two first-level subaccounts in the same group.
- [x] Authenticate each subaccount through WordPress and access the storefront using a scoped test-only Coming Soon exclusion.
- [x] Denied subaccount (`b2bking_account_permission_buy=no`) receives HTTP 403 with `b2bking_subaccount_checkout_permission_denied` from Store API checkout.
- [x] Allowed subaccount (`b2bking_account_permission_buy=yes`) successfully creates an `on-hold` order through Store API.
- [x] Verify allowed order's B2B group, main account ID and top-parent customer ID metadata.
- [x] Delete disposable orders/users/group and remove the scoped MU-plugin.

**Production correction:** Store API permission validation now runs on `woocommerce_store_api_checkout_update_order_meta` and throws a `RouteException` before payment processing when a subaccount has no purchase permission. Classic checkout validation remains unchanged.

**Boundary:** first-level subaccounts only. Nested subaccount order placement, purchase-approval workflow, external payment processing and local Herd acceptance remain **NOT TESTED**.


## 83. Store API — Company Approval gateway for subaccount order submission (2026-12-07)

**Automated browser/HTTP result:** PASS — Runtime CI [47782014718](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47782014718) (#570), Static CI [47782014721](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47782014721), both on commit `483d4972ec8412e4c011d73c83235e0ab836dbbe`.

- [x] Create a B2B parent and first-level subaccount in one group.
- [x] Enable purchase permission and the parent-approval requirement for the subaccount.
- [x] Add the fixture product and submit Store API checkout with `b2bking-approval-gateway`.
- [x] Verify successful payment handling, order-received redirect and `pcompany` order status.
- [x] Verify the persisted order's customer ID equals the authenticated subaccount ID.
- [x] Verify order status `pcompany` and `b2bking_order_approval_gateway=yes`.
- [x] Verify B2B group, main account ID and top-parent customer ID metadata before cleanup.
- [x] Delete the disposable order and restore the original Company Approval setting.

The initial Runtime #563 failure was caused by the fixture not enabling `b2bking_enable_company_approval_setting`; the gateway is registered conditionally. The workflow now backs up and enables the setting before plugin activation, then restores it during cleanup. Runtime #570 and Static #1393 passed after the additional persisted-order assertions. No production code change was needed.

**Boundary:** the pending approval order submission is covered. Notification delivery, completion of post-approval payment, nested subaccounts, external payment processing and local Herd acceptance remain **NOT TESTED**.


## 84. Company Approval — fractional order total and parent approval action (2026-12-07)

**Automated browser/runtime result:** PASS — Runtime CI [47783904860](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47783904860) (#580), Static CI [47783904925](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47783904925), tested commit `909b252b547e61a9e610f00820a38972cf7d7583`.

- [x] Seed a fractional-price product (`0.50`) and create a Company Approval order as a first-level subaccount.
- [x] Verify the Store API order total is non-zero and below 1.00 in minor units, with `pcompany` status.
- [x] Verify the subaccount cannot approve its own order (`b2bking_approve_order` returns Unauthorized).
- [x] Switch to the parent account and verify the approval AJAX action succeeds.
- [x] Verify cleanup sees the persisted order in `pending` status with `b2bking_order_approval_gateway=yes` and `b2bking_order_approval=yes`.
- [x] Verify disposable order and fractional fixture product are removed.

**Production fix:** three checks that used `intval($order->get_total())` in `includes/class-b2bking.php` and `public/class-b2bking-public.php` now use `floatval($order->get_total())`, preventing fractional non-zero totals from being treated as zero. Runtime #580 and Static #1413 passed.

**Boundary:** parent-side approval is now covered for one first-level subaccount and one fractional total. Notification delivery, payment-page completion/actual payment after approval, nested subaccounts, external gateways and local Herd acceptance remain **NOT TESTED**.


## 85. Company Approval — Pay Now after parent approval (2026-12-07)

**Automated browser result:** PASS — Runtime CI [47789376804](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47789376804) (#582), Static CI [47789376750](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47789376750), tested commit `0e534fa4062e1f0b78ed50eae9f03c999966dfcd`. All 9 Playwright browser tests passed.

- [x] After parent approval, sign back in as the subaccount that owns the order.
- [x] Open the WooCommerce order-details page using the query-based My Account URL used by the CI site.
- [x] Verify the `Pay Now` link is visible and targets the matching WooCommerce `order-pay` URL with the order key.
- [x] Open the order-pay page and verify `form#order_review` is displayed.
- [x] Verify the offline `cheque` payment method is available on the order-pay form.
- [ ] Submit payment and verify the resulting paid order state — intentionally not performed by this test.

The CI site has pretty permalinks disabled; the My Account page resolves through `?page_id=8`. The former `/my-account/view-order/{id}/` test URL therefore landed on the blog homepage. The browser test now uses `?page_id=8&view-order={id}`. This is a test URL correction; no production plugin code changed.

**Boundary:** order-pay handoff and payment form availability are verified. No payment was submitted. Actual payment completion, external gateway processing, notifications, nested subaccounts and local Herd acceptance remain **NOT TESTED**.


## 86. Company Approval — notification event after parent approval (2026-12-07)

**Automated result:** PASS — Runtime CI [47790969820](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47790969820) (#584), Static CI [47790969765](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47790969765), tested commit `88c3d45c1645558034667061418319edceb59b04`. All 9 browser acceptance tests passed.

- [x] Capture the `b2bking_new_message_notification` event during parent approval.
- [x] Verify the event recipient matches the subaccount that owns the order.
- [x] Verify the message contains the approved order number and parent-approval wording.
- [x] Remove the temporary capture listener and captured fixture data during cleanup.
- [ ] Verify actual `wp_mail` dispatch and mail transport acceptance — not covered by this test.
- [ ] Verify inbox delivery — not covered by this test.

**Boundary:** event generation, recipient routing and message content are verified. WordPress `wp_mail` invocation, recipient, subject and body are verified in §87. Actual mail transport acceptance/inbox delivery, payment completion, external gateways, nested subaccount checkout/order placement and local Herd acceptance remain **NOT TESTED**. Direct-parent approval authorization for a pre-seeded nested order is covered in §88.


## 87. Company Approval — WordPress wp_mail dispatch (2026-12-07)

**Automated result:** PASS — Runtime CI [47792248876](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47792248876) (#586), Static CI [47792248978](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47792248978), tested commit `550a90e18f2df0468631fd48089d656cf37b58e2`. All 9 Playwright browser acceptance tests passed.

- [x] Confirm the approval flow invokes WordPress `wp_mail` through WooCommerce's B2BKing new-message email class.
- [x] Capture the `to`, subject and message arguments through `pre_wp_mail` for the disposable approval notification.
- [x] Verify the recipient is the subaccount that owns the order.
- [x] Verify the subject is populated and the message contains the order number and parent-approval wording.
- [x] Short-circuit this test message to prevent external email delivery.
- [ ] Verify SMTP/host mail transport acceptance and inbox receipt — not covered by CI.

**Boundary:** WordPress mail API invocation and message data are verified; actual transport/delivery is not.


## 88. Company Approval — nested subaccount direct-parent authorization (2026-12-07)

**Automated result:** PASS — Runtime CI [47794721408](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47794721408) (#591), Static CI [47794721405](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47794721405), tested commit `6c91468329e2504f33e651e1de392eda5409532b`. All 10 Playwright browser acceptance tests passed.

- [x] Create a second-level nested subaccount under a first-level subaccount.
- [x] Create a disposable pending Company Approval order owned by the nested subaccount.
- [x] Verify the nested subaccount cannot approve its own order.
- [x] Verify the top-level grandparent cannot approve the nested order.
- [x] Verify the immediate parent subaccount can approve the nested order.
- [x] Verify cleanup sees `pending`, `b2bking_order_approval_gateway=yes` and `b2bking_order_approval=yes`.
- [x] Verify notification event and `wp_mail` payload target the nested order owner.
- [ ] Submit checkout as the nested subaccount — not covered; order is pre-seeded in this test.
- [ ] Verify actual payment or email transport delivery — not covered.

The first attempt reused cached account-specific product HTML after switching logins. The test now adds a per-user query parameter to avoid stale nonce reuse. The existing no-purchase fixture also retains its original `buy=no` setting. These are test-fixture corrections; no production plugin code changed.

**Boundary:** nested direct-parent approval authorization is verified for a pre-seeded order. Nested checkout/order placement, actual payment, SMTP/host delivery and local Herd acceptance remain **NOT TESTED**.


## 89. Dynamic Rules — wait for list initialization before UI interaction (2026-12-07)

**Automated result:** PASS — Runtime CI [47797073884](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47797073884) (#593), Static CI [47797073964](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47797073964), tested commit `2577dec8100ae819a9d1fffd48a0ad1f9bee80c4`. All 10 browser acceptance tests passed.

- [x] Register a waiter for the initial Dynamic Rules list AJAX response before navigation.
- [x] Await that response before clicking Add New Rule, entering a search term or using bulk actions.
- [x] Apply the readiness helper to five Dynamic Rules admin-list browser scenarios.
- [x] Verify the create/update/search editor test completes without the previous response timeout.
- [x] Confirm nested Company Approval tests still pass in the same Runtime CI.

The failure was a test timing race, not a confirmed plugin defect: list HTML could be visible before the Dynamic Rules JavaScript had bound the delegated input handler. The test now waits for the initial list AJAX response rather than relying on a fixed delay or visibility alone. No production code changed.


## 90. Company Approval — nested subaccount direct-parent authorization (2026-12-07)

**Automated result:** PASS — Runtime CI [47794721408](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47794721408) (#591), Static CI [47794721405](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47794721405), tested commit `6c91468329e2504f33e651e1de392eda5409532b`. All 10 Playwright browser acceptance tests passed.

- [x] Create a second-level nested subaccount under a first-level subaccount.
- [x] Verify the nested order owner cannot approve its own order.
- [x] Verify the top-level grandparent cannot approve the nested order.
- [x] Verify the immediate parent subaccount can approve the nested order.
- [x] Verify persisted approval status, metadata and notification recipient.
- [ ] Create and submit the nested order through checkout — covered later in §92.

The test used a pre-seeded pending order. It verifies authorization boundaries and notification routing, not nested checkout/order creation. No production code changed.

**Boundary:** nested direct-parent authorization is verified; nested checkout was not covered until §92. Actual payment, mail transport/inbox delivery and local Herd acceptance remain **NOT TESTED**.


## 91. Dynamic Rules — wait for list initialization before UI interaction (2026-12-07)

**Automated result:** PASS — Runtime CI [47797073884](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47797073884) (#593), Static CI [47797073964](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47797073964), tested commit `2577dec8100ae819a9d1fffd48a0ad1f9bee80c4`. All 10 browser acceptance tests passed.

- [x] Register a waiter for the initial Dynamic Rules list AJAX response before navigation.
- [x] Await the response before clicking Add New Rule, entering search or using bulk actions.
- [x] Apply the readiness helper to five Dynamic Rules admin-list browser scenarios.
- [x] Verify create/update/search completes without the prior response timeout.

The failure was a browser-test timing race, not a confirmed production defect. No production code changed.



## 92. Company Approval — nested subaccount Store API checkout and direct-parent approval (2026-12-07)

**Automated browser/runtime result:** PASS — Runtime CI [47800208776](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47800208776) (#599), Static CI [47800208792](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47800208792) (#1453), both SUCCESS on tested commit `aa44e766c472ff2a4705ddaad33bf21124b45508`. All 10 Playwright browser acceptance tests passed.

- [x] Sign in as a second-level nested subaccount and add the fixture product through WooCommerce Store API.
- [x] Submit checkout using `b2bking-approval-gateway` and read the persisted order back.
- [x] Verify the authenticated nested customer, expected line item, non-zero bounded total and `pcompany` status.
- [x] Verify the nested order owner cannot approve the order.
- [x] Verify the top-level grandparent cannot approve the order.
- [x] Verify the immediate parent subaccount can approve the order.
- [x] Retain the retrieved order object for cleanup assertions and verify persisted ownership/status/approval metadata before fixture removal.

The first cleanup implementation attempted a second order lookup after the approval flow. The test now reuses the already retrieved order object for cleanup assertions. This was a test-harness correction; no production plugin code changed. The same Runtime CI passed Dynamic Rules browser acceptance (10/10), Dynamic Rules admin-ajax HTTP, MyISAM Price Storage, MCP Adapter HTTP and deactivate/reactivate checks.

**Boundary:** nested subaccount checkout and direct-parent authorization are verified in CI. Actual payment, external gateway processing, SMTP/host transport and inbox delivery, guest checkout, wider variation/theme matrix and local Herd acceptance remain **NOT TESTED**.

## 93. Required Multiple — aggregate matching cart quantities across product and variation scopes (2026-12-07)

**Automated result:** PASS — Runtime CI [47811361841](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47811361841) (#606), Static CI [47811361735](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47811361735), tested commit `808d547f508f3c19dc03d0eb9d4b5a958c227eff`.

- [x] Aggregate matching duplicate cart lines instead of using only the first matching line in the product quantity callback.
- [x] Verify a parent-product Required Multiple rule on a variation aggregates all matching cart lines, including sibling variations.
- [x] Verify variation-specific scope still excludes sibling variations.
- [x] Verify duplicate product-line aggregation with fractional quantities.
- [x] Verify category and tag scopes aggregate matching products and exclude unrelated products.
- [x] Verify greater/smaller comparison boundaries and Required Multiple rule-save validation.
- [x] Confirm the complete WordPress/WooCommerce runtime smoke suite and Static CI pass.

The runtime test confirms the parent-product callback regression is fixed. The tested runtime suite also passed Dynamic Rules browser acceptance, Dynamic Rules admin-ajax HTTP, MyISAM Price Storage, MCP Adapter HTTP and plugin deactivate/reactivate checks.

**Boundary:** automated CI passed; actual payment, SMTP/host transport and inbox delivery, guest checkout, broader theme/variation matrix and local Herd acceptance remain **NOT TESTED**.


## 94. Dynamic Rules — complete-scope quantity condition on cart-total discount (2026-12-07)

**Automated result:** PASS — Runtime CI [47825932154](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47825932154) (#612), tested commit `289275cf882cfeff9dadcb066c66e4a244cc32fe`.

- [x] Verify quantity 2 passes `selected_products_total_quantity;greater;1` through the condition evaluator.
- [x] Verify the complete cart-total discount callback applies 10% of the current cart subtotal.
- [x] Verify quantity 1 removes the fee after a prior passing cart.
- [x] Verify quantity 2 restores the fee after the failing cart.
- [x] Confirm Dynamic Rules browser acceptance, admin-ajax HTTP, MyISAM Price Storage, MCP Adapter HTTP and deactivate/reactivate checks pass in the same Runtime CI.

The fixed `-20.00` test expectation was invalid for a newly recreated cart with a different subtotal. The assertion now compares the actual fee with 10% of that cart's subtotal. No production code change was required for this regression.

**Boundary:** automated CI passed. Actual payment, email transport/inbox delivery, guest checkout, broad theme/variation matrix and local Herd acceptance remain **NOT TESTED**.


## 95. Standalone installation — separate Core is absent (2026-12-07)

**Automated result:** PASS — Runtime CI [47828264861](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47828264861) (#613) and Static CI [47828265026](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47828265026), both SUCCESS on tested commit `f72b88bdbeec0f84486f4f2b6361ab714fa66e48`.

- [x] Clean WordPress + WooCommerce environment.
- [x] Integrated CodeMatrix B2B plugin active without a separate Core installation.
- [x] Separate Core plugin is neither active nor present in the plugin directory.
- [x] Integrated `b2bking()` bootstrap function and `B2bking` class are loaded.
- [x] Runtime/browser/HTTP checks and deactivate/reactivate pass.

**Boundary:** this is CI installation/bootstrap coverage. Browser confirmation that no Core dependency notice or download/activation prompt appears, opening all admin pages, and local Herd acceptance remain **NOT TESTED**. No production code changed.


## 96. Activation without WooCommerce — Runtime CI #616 (2026-12-07)

**Automated result:** PASS — Runtime CI [47830932066](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47830932066), Static CI [47830932094](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47830932094), both SUCCESS on tested commit `7a23ab2ea2cf8eed653db9dd3846788228fdecd2`.

- [x] Deactivate WooCommerce in the disposable WordPress environment.
- [x] Activate the integrated CodeMatrix B2B plugin while WooCommerce is absent.
- [x] Confirm activation completes without a fatal error and the plugin remains active.
- [x] Confirm the integrated bootstrap function, main class and admin class are available.
- [x] Confirm `WC_PLUGIN_FILE` is undefined.
- [x] Confirm Customer Pricing, Early Access, Dynamic Rules PRO and Group Rules PRO are not loaded.
- [x] Trigger `admin_notices` with the WordPress Screen API loaded and assert the WooCommerce dependency warning is present.

Runtime #614 initially failed because the test manually invoked `admin_notices` without loading the WordPress Screen API required by `get_current_screen()`. The test harness now includes `wp-admin/includes/screen.php`; this was a test-only correction, not a production-code change. Runtime #616 passes the full workflow, including existing browser, HTTP, MyISAM, MCP and reactivation checks.

**Boundary:** automated CI verifies the no-WooCommerce activation/bootstrap guard and dependency notice. Local Herd, every admin page and third-party compatibility remain **NOT TESTED**.


## 97. Admin Dashboard and Reports — Chartist browser acceptance (2026-12-07)

**Automated result:** PASS — Runtime CI [47834787757](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47834787757), Static CI [47834787601](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47834787601), both SUCCESS on tested commit `464e85f2856414c770e04cc946ad2412d9501556`.

- [x] Administrator login succeeds in the disposable WordPress environment.
- [x] `admin.php?page=b2bking_dashboard` responds with HTTP 200.
- [x] `admin.php?page=b2bking_reports` responds with HTTP 200.
- [x] Chartist and Chartist tooltip plugin load on both screens; both script responses return HTTP 200.
- [x] `window.Chartist` is defined after page load on both screens.
- [x] No uncaught browser JavaScript errors on Dashboard or Reports.
- [x] Full browser acceptance suite passes: 12/12 tests (10 Dynamic Rules tests plus 2 admin chart-screen tests).

The test is implemented in `tests/browser/admin-dashboard.spec.cjs`. The Runtime workflow now runs the complete `tests/browser` directory.

**Boundary:** only Dashboard and Reports were checked for Chartist loading and uncaught browser errors. Other admin screens, local Herd and third-party admin compatibility remain **NOT TESTED**.


## 98. Admin profile and WooCommerce order asset scope — Runtime CI #626 (2026-12-07)

**Automated result:** PASS — Runtime CI [47838881353](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47838881353) on tested commit `a646cec72c88271f5e190180db126dcd54dcee72`; Static CI [47838881529](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47838881529) on the same tested commit.

- [x] WordPress profile and user-edit screens return HTTP 200.
- [x] Shared B2BKing admin script and localization load on both screens.
- [x] SweetAlert2 and WordPress Media Library are available; the shared admin/SweetAlert2 assets return HTTP 200.
- [x] Chartist and DataTables are not loaded on the profile screens.
- [x] Legacy WooCommerce order list and HPOS order screen return HTTP 200.
- [x] B2BKing adminglobal.js, Chartist and DataTables are not requested on the WooCommerce order screens.
- [x] No uncaught browser JavaScript errors on any of the four screens.
- [x] Full browser suite passes 16/16 tests using one Playwright worker.

**Boundary:** asset presence/scope is automated. CRM Hub tab switching, approval and file-control interactions still need separate manual acceptance; local Herd and third-party compatibility remain NOT TESTED.


### Automated acceptance — Runtime CI #627 (2026-12-07)

- [x] Unified admin has no separate Core installer/activation prompt: Dashboard notice area and admin menu checked.
- [x] Plugins page has no separate Core row or install link; no request to the separate Core package is observed on Dashboard/Plugins.
- [x] Full Playwright suite: 17/17 passed; Runtime workflow SUCCESS [47840649012](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47840649012), tested commit `9a17863d89926daaabf2970c674697d18e2e8c7d`.

**Boundary:** only the stated UI surfaces and observed requests are covered. Other admin screens and local Herd remain subject to the manual checklist.


## 99. CRM Hub — tabs, notes, customer files and registration approval (2026-12-07)

**Automated result:** PASS — Runtime CI #638 [47881841493](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47881841493), Static CI #1526 [47881841371](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47881841371); tested commit `89bd2b13cf7dab3de4e46ede6987777ed64652cd`.

- [x] CRM Hub tabs switch and the matching content pane becomes active.
- [x] Customer notes save through AJAX and persist after reload.
- [x] WordPress Media Library selection uploads a fixture attachment to the customer.
- [x] The uploaded attachment is still shown in the Files tab after profile reload.
- [x] Download action returns a successful response and the expected file URL.
- [x] Remove action succeeds and removes the file row/customer association.
- [x] Registration approval UI approves the pending fixture customer.
- [x] Complete Playwright browser suite passes 20/20 tests.
- [x] All Runtime workflow steps pass, including Dynamic Rules HTTP, MyISAM Price Storage, MCP Adapter HTTP, deactivate/reactivate and activation without WooCommerce.

**Boundary:** the listed CRM Hub flows are browser-tested in disposable CI. Local Herd and production acceptance, broader permission/security edge cases, all customer data states and third-party compatibility remain **NOT TESTED**.


## 100. Customer Pricing — duplicate variation lines and Sum Up Variations (2026-12-07)

**Automated result:** PASS — Runtime CI #639 [47883825742](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47883825742), Static CI #1532 [47883825784](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47883825784); tested commit `96ad5d96213003b1c739f4abb3900e67cfb444c1`.

- [x] Create a variable parent with two variations and an individual quantity tier for variation A (5 units → 42.50).
- [x] Put variation A into two distinct cart lines with quantity 2 each and sibling variation B into a separate line with quantity 1.
- [x] With Sum Up Variations disabled, verify sibling quantity is excluded, target quantity remains 4 and target price remains 100.00.
- [x] With Sum Up Variations enabled, verify duplicate target lines and sibling variation quantity aggregate to 5 and target price becomes 42.50.
- [x] Retain companion assertions for parent-product cart line handling and variation/parent arguments passed to `b2bking_cart_item_quantity_tiers`.
- [x] Full Runtime workflow and Static CI pass.

**Boundary:** this closes the individual-customer-tier quantity aggregation scenario described above. Group/B2C tier recalculation/display, frontend hover/table behavior, additional variable products/attributes and local Herd remain **NOT TESTED**.


## 101. CRM Hub — exact multiple-option identifier matching (2026-12-07)

**Automated result:** PASS — Runtime CI [47890647024](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47890647024), Static CI [47890646817](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47890646817); tested commit `dcfaae8f705f4456ac989de2dedeb7ec5b03ae57`.

- [x] CRM Hub targeting matches complete `user_<id>` and `group_<id>` list tokens using delimiter-aware regular expressions.
- [x] Regression fixtures prove exact IDs are included and IDs with an extra trailing digit are excluded.
- [x] Registered audience tokens are also matched as complete list entries.
- [x] Static validation and the complete Runtime workflow pass.

**Boundary:** automated query coverage for exact tokens and prefix collisions only; legacy data variants and all production database engines/versions are not exhaustively covered.
