# Test coverage audit

**Актуально на:** 2026-12-16  
**Ветка:** `main`  
**Scope:** automated coverage of the unified Core + PRO plugin. This document is not a claim of full product acceptance.

## Verified automated baseline

## Group Rules — persistent Redis Object Cache integration (2026-12-30)

The runtime workflow now runs the Group Rules tracked-total transient regression against a real Redis 7 service and the Redis Object Cache drop-in, rather than relying only on the default WordPress object cache. The fixture checks that tracked totals remain readable after a runtime-cache reset and that the parent/subaccount invalidation path clears the persistent values.

- Runtime smoke [#52639553550](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52639553550): **SUCCESS** on PHP 8.2 and 8.5, including the Redis-backed Group Rules scenario.
- WooCommerce order storage [#52639553453](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52639553453): **SUCCESS** for legacy CPT and HPOS on PHP 8.2 and 8.5.
- Static checks [#52639553514](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52639553514): **SUCCESS**.

The test verifies the CI Redis 7 / Redis Object Cache integration. Memcached and Local Herd remain **NOT TESTED**. Full WooCommerce trash/restore UI and HTTP flow also remain **NOT TESTED**; the restore regression currently invokes the storage-specific callback directly.


## Group Rules — parent relationship cache invalidation (2026-12-30)

Runtime regression coverage now verifies invalidation of the subaccount and affected parent order indexes/tracked totals for all three relationship operations: parent reassignment, parent relationship deletion, and relationship addition. The deletion handler reads the former parent ID before WordPress removes the `b2bking_account_parent` metadata.

- Runtime smoke [#52599399191](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52599399191): **SUCCESS** on PHP 8.2 and 8.5.
- Legacy/HPOS matrix [#52599399128](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52599399128): **SUCCESS** for legacy CPT and HPOS on PHP 8.2 and 8.5.
- Static checks [#52599399149](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52599399149): **SUCCESS**.

The order-storage matrix verifies the tested WooCommerce release and both storage backends; it is not a compatibility matrix for every version in the declared support range. The restore regression still invokes the storage-specific callback directly; the full WooCommerce trash/restore UI and HTTP flow remain **NOT TESTED**. Local Herd acceptance remains **NOT TESTED**.

## Group Rules — browser editor lifecycle and CRUD (2026-12-30)

The existing Playwright scenario in `tests/browser/group-rules.spec.cjs` creates a real Group Rule through the admin editor, updates it, reloads the editor to verify persisted values, finds it through the list UI, and deletes it through the UI. The runtime workflow seeds the isolated CRM fixture group required by this scenario, so the test is not skipped.

Runtime/browser workflow [#52599399191](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52599399191) completed successfully on PHP 8.2 and 8.5. Playwright reported **62/62 passed** on both PHP versions, including the Group Rules create/update/reload/list/delete scenario. The same suite also passed the Group Rules editor controller reload, singleton, navigation cleanup, stale-save cleanup, and queued-list-refresh scenarios.

No production code changed for this verification. Local Herd/live-admin acceptance remains **NOT TESTED**.

## Group Rules cache and order lifecycle coverage (2026-12-29)

### WooCommerce order-storage matrix — verified

Workflow [#52571574213](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52571574213) passed the complete runtime smoke suite in all four combinations: legacy CPT/PHP 8.2, legacy CPT/PHP 8.5, HPOS/PHP 8.2, HPOS/PHP 8.5. Each configuration reported **455 PASS / 0 FAIL**. The workflow verifies the active WooCommerce order-storage mode before running the suite.

Static validation [#52571574257](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52571574257) also passed PHP 8.2, 8.3, 8.4 and 8.5.

This matrix is evidence for the tested WooCommerce release and both storage backends; it is not a full compatibility matrix for every WooCommerce version in the declared support range. Full runtime/browser workflow #52571574388 was still running at the time of documentation and is not represented as passed.


Runtime CI #52566163756 passed on PHP 8.2 and 8.5. The added assertions verify published-rule list cache invalidation after WordPress post updates (including status changes), menu-order changes, and permanent deletion; after menu-order mutation, a fresh read confirms the updated ordering. The same fixture covers customer index/tracked-total invalidation after order status transitions, customer reassignment, permanent deletion, and the registered order-restore callback.

**Boundary:** restore coverage invokes the storage-specific callback directly. The actual WooCommerce trash/restore UI and network request remain NOT TESTED. The legacy/HPOS matrix has since passed in both storage modes on PHP 8.2 and 8.5 (run #52599399128).


Текущие последние успешные Static/Runtime workflow и tested commit указаны в [CORE-PRO-PROGRESS.md](CORE-PRO-PROGRESS.md). Ниже сохраняются доказательства по конкретным сценариям: точный workflow run, assertions и границы каждого результата. Этот аудит не является подтверждением полной приёмки продукта.

## Coverage added for completed quantity changes

The runtime suite now exercises:

- Dynamic maximum quantity on add-to-cart: exact limit accepted, above-limit rejected, explicit zero maximum blocks purchase.
- Classic cart updates and Store API quantity callbacks: exact aggregate limit accepted and over-limit rejected across duplicate cart lines; unrelated product quantity excluded.
- Product-level min/max/step metadata helpers: valid fractional values preserved; malformed, negative and non-finite stored values rejected.
- Dynamic quantity input: fractional minimum and maximum survive without integer truncation.
- Required Multiple variable variation quantity: the B2BKing callback is exercised through `WC_AJAX::add_to_cart()`; quantity 1 is preserved when variation-specific handling is enabled and the parent minimum 2.5 is applied when disabled. The JSON fragments/cart hash response is also checked.
- Required Multiple modulo: exact/inexact fractional multiples and invalid zero, infinite and non-scalar inputs; tolerance boundaries just inside/outside `0.00001` and decimal `0.3 / 0.1` passed in Runtime #366.
- Shared Applicable Products Total Quantity condition evaluator: multi-product and duplicate-line aggregation, free/unrelated line exclusion, threshold boundaries, malformed conditions/scope fail-closed behavior, disabled evaluator and missing-cart behavior. Parent Applies To includes parent and child-variation cart lines; variation-specific Applies To aggregates duplicate lines for the selected variation and excludes sibling variations/unrelated products. Cache invalidation now also covers changes to Applies To and multi-select selector metadata. Product-specific Dynamic Rules discounts are covered for duplicate target cart lines, unrelated-product subtotal exclusion and exact-threshold rejection. Simple-product fixed-price rules are covered on the default price-filter path for duplicate target lines and unrelated simple-product exclusion. Parent-variable and variation-specific fixed-price rules are covered for parent aggregation, selected-variation duplicate lines, and sibling-variation exclusion. Multiple-options fixed-price rules are covered per selected product, including duplicate-line aggregation and rejection for another selected product below threshold. Multi-select cart discounts are covered for duplicate-line aggregation and per-product threshold isolation. Category and tag discount scopes are covered for duplicate-line aggregation, scoped quantity/value totals and unrelated-product exclusion. Required Multiple multi-product rules are covered for duplicate target-product lines and unrelated-product exclusion. Variation-specific rules are covered for matching variation IDs, summing duplicate lines of the selected variation, and excluding sibling variations.

These are WordPress/WooCommerce runtime assertions. Parent-versus-variation Applies To matching, duplicate-line aggregation and the Required Multiple variable variation quantity callback through the actual `WC_AJAX::add_to_cart()` handler are covered in-process. The handler's JSON fragments/cart hash and final cart quantity are asserted. A network-level HTTP request, production callback registration during plugin bootstrap, browser form behavior and the actual product-editor save flow remain NOT TESTED. Variable-product Store API cart add/update/remove and fractional quantity limits are covered in §79; variation-specific rule-based Required Multiple through the storefront and Store API is covered in §80; Store API checkout order submission, classic shortcode checkout submission, persisted order totals and B2BKing order lifecycle metadata are covered in §81–§83.

## Completed implementation with remaining automated coverage gaps

### Dynamic Rules and quantity handling

The following completed source changes still need dedicated runtime regression scenarios:

1. Duplicate cart lines in cart-discount conditions (`product_quantity`, regular and multiple-product rules), including verifying that discounts affect the correct cart line only. The regular product-specific path is covered for duplicate-line aggregation and unrelated-product exclusion. The multi-select cart-discount path is now covered for per-product duplicate-line aggregation, exact-threshold behavior and exclusion of another selected product below threshold plus unrelated products. Category/tag discount scopes are now covered for duplicate-line aggregation and unrelated-product exclusion; greater/smaller operator boundaries remain NOT TESTED.
2. Fixed-price quantity conditions across duplicate cart lines: simple-product matching, variable-parent aggregation, variation-specific matching and multiple-options per-product matching are now covered, including unrelated-product and sibling-variation exclusion. Category/tag fixed-price scopes and additional operator boundaries remain NOT TESTED.
3. Required Multiple and Minimum Order `product_quantity` conditions: duplicate-line aggregation, multi-product and variation-specific matching, sibling exclusion, strict greater/smaller boundaries, product/category/tag scopes, Minimum Order cart-total and product/category/tag scopes, product-editor min/max/step saving, and standard Required Multiple rule saving are covered by successful runtime CI #278 (see verification result below). The variable variation quantity callback now passes through `WC_AJAX::add_to_cart()` in Runtime #369. Remaining gaps: network-level AJAX request, production callback registration during plugin bootstrap, floating-point min/max/step alignment boundaries, Variable-specific min/max/step Store API limits and cart add/update/remove are covered in §79. Variation-specific Required Multiple (`0.5` rule overriding `0.75` metadata) is verified through browser storefront and Store API in §80.

4. Required Multiple variation-specific matching and `b2bking_ajax_qty_variable_variation_separately`: variation-ID matching, duplicate selected-variation lines and sibling exclusion are covered. Direct helper branches passed in Runtime #365; the B2BKing quantity callback then passed through the actual `WC_AJAX::add_to_cart()` handler in Runtime #369 for a variable variation (quantity 1 preserved when enabled; parent minimum 2.5 applied when disabled), with JSON fragments/cart hash asserted. Network-level AJAX, bootstrap-time production callback registration and browser-driven variation/cart behavior remain NOT TESTED.
5. Min/max quantity fields with duplicate cart lines: simple product, variable parent, same variation in multiple lines, distinct variations, and `b2bking_adjust_minmaxstep_qty_already_in_cart` on/off.
6. Single-product Discount Sale Price, dynamic price display, cart-item price display and sale badge conditions using duplicate cart lines; verify `product_quantity` aggregation and first-matching-line `product_value` behavior.
7. Product-editor save callback for min/max/step now has a disposable runtime fixture in commit `8dcb48393f4610ee2412a0bbe9970227f58bb27a`: fractional and zero values, empty clearing, omitted-field preservation, and rejection of arrays, negative, malformed and non-finite values. Runtime CI #278 passed the product-editor min/max/step save validation assertions.
8. PRO Required Multiple rule save now validates a finite positive integer/fractional step and preserves existing metadata for empty, non-numeric, zero, negative, non-finite and array inputs. Runtime coverage was added in commit `6d2107d994ddd87274dbfe6601e6e5e5194b7039`; Runtime CI #278 passed the standard-rule save validation assertions.
9. Floating-point modulo tolerance boundaries are covered in Runtime #366 (just inside/outside `0.00001`, plus decimal `0.3 / 0.1`). Floating-point min/max/step alignment boundaries — exact multiples, values just below/above a step boundary, tiny positive steps and very large ratios — remain NOT TESTED.
10. Variation quantity tests for inherited parent minimum, fractional minimum/step, zero maximum, and classic/Store API cart updates.

### Customer Pricing

The source hardening and automated regression tests provide broad PHP/runtime coverage, but they do not constitute storefront or admin-browser acceptance.

- Individual regular-only, sale-only and regular+sale tiers are covered across simple products and variations (#316, #318, #334).
- Individual tiers versus group/B2C fallback, `Sum Up Variations`, duplicate cart lines, cart identity/replacement and unchanged-cart guard are covered (#302, #304, #305, #307).
- Frontend localized tier quantities and cart-item display callback preservation are covered by #307. Browser hover/table rendering and actual storefront interaction remain NOT TESTED.
- The `b2bking_cart_item_quantity_tiers` filter receives consistent variation/product identity arguments in both quantity passes for duplicate simple-product lines (#351) and Sum Up Variations across two child variations plus a parent product cart line (#358). The latter verifies seven calls and the resulting individual tier price.
- Bulk-order quantity totals now preserve fractional form/cart/sum-up quantities and decimal tier thresholds via shared `sumQuantities()` / `parseQuantity()` helpers; both public.js and public.min.js use the helpers. Static CI #978 runs the helper arithmetic tests and checks both shipped scripts.
- Active-price-under-range, variation tax context, fractional quantity ranges and tier helper use in both public scripts are covered by #315, #326 and #331. Browser variation selection and responsive rendering remain NOT TESTED.
- Dynamic Rules Fixed Price precedence and Discount Everywhere post-pricing conditions are covered by #319–#321.
- Optimized Price Storage read/write, sale-price deletion, tier deletion, cart recalculation and restore are covered by #323–#327. CRM/modal AJAX writes and clears while optimized storage is active are covered by #342. Native WooCommerce importer updates simple products in ACTIVE state (#347) and variation by ID/SKU with reverse restore (#355).
- CRM/modal AJAX save/clear, duplicate-tier rejection, invalid nonce and capability denial are covered by #340–#343. Browser Save/Save All/delete interaction and concurrent Save All requests remain NOT TESTED.
- Custom Customer Pricing CSV import/export handlers are covered by #339. Native WooCommerce `WC_Product_CSV_Importer` covers base product ID/SKU updates and blank-cell clearing (#346), active optimized Price Storage writes/restore (#347), and variation ID/SKU updates (#348). Browser upload/mapping/download, SKU conflicts, large files and multi-batch resume remain NOT TESTED.

All import/save tests use disposable fixtures; no live customer prices or production records are changed.

### Group Rules

The source fixes have partial runtime coverage; the following scenarios remain to be added as isolated WordPress tests:

- Legacy and PRO editor synchronization, including preserving disabled state, thresholds/operators and multiple source groups.
- AJAX mutation scope: authorized save/delete succeeds; unrelated post IDs, unauthorized users and malformed requests are rejected.
- Parent/subaccount order aggregation for recent-history rebuild and all-time thresholds.
- Empty order-index initialization, date-condition cache invalidation and first/last order updates.
- Persistent Object Cache invalidation (Redis/Memcached-compatible integration fixture, not only direct options-table behavior).
- Cron event lifecycle when the optional module is disabled or WooCommerce is unavailable.
- HPOS detection and order queries under both legacy posts storage and HPOS.

### Integration, admin and lifecycle

Additional gaps already recorded in `docs/CORE-PRO-RUNTIME-CHECKLIST.md`:

- Classic payment gateway registration and checkout; each enabled gateway's missing-order guard; supported Checkout Blocks registration and test checkout.
- Activation without WooCommerce, welcome redirect/first-run behavior, onboarding notices and MCP status.
- [x] User profile admin asset scope after the DataTables/Chartist refinement; verified together with WooCommerce order screen asset exclusions in §98.
- WPML product/variation metadata synchronization in a real WPML/WCML test matrix.
- Registration custom-field persistence through submission and approval, including billing-linked fields.
- Customer Pricing CRM/modal AJAX save/delete handler is covered by Runtime CI #340–#343; custom CSV handlers by #339; native WooCommerce importer engine by #346–#348. Browser upload/mapping and storefront application remain open.
- Real browser checks for admin UI, frontend quantity inputs, cart/checkout, console errors and missing assets.
- External Store API HTTP request and authenticated MCP client transport. Current MCP runtime suite exercises WordPress REST dispatch in-process and must not be described as an external network test.

## Execution rules

- Add a regression test for each completed fix, not only syntax checks.
- Prefer real disposable WordPress/WooCommerce runtime tests for hooks, metadata, orders, carts and integrations; use isolated unit tests for pure validators and parsers.
- Use only CI fixtures/test records. Never change the user's real prices, rules, customers, orders or production data for test setup.
- Compare inherited behavior against `reference-core` and `reference-pro` where relevant; do not alter the reference branches.
- A test is **PASS** only after the relevant workflow ran successfully. Mark unexecuted scenarios **NOT TESTED**; never infer runtime coverage from source inspection or PHP lint.
- Keep this audit and `docs/CORE-PRO-RUNTIME-CHECKLIST.md` synchronized as tests are added.

## Next test batches

1. Customer Pricing: browser hover/table/variation/cart rendering; browser CRM/modal Save/Save All/delete and CSV upload/download. PHP handlers, tier-table sale-reference calculation and native importer engine (including product/variation ID/SKU, blank-cell clearing and optimized storage) have runtime coverage.
2. Group Rules: browser editor flow; persistent Object Cache integration; full trash/restore UI and HTTP flow. Evaluator, order lifecycle, parent reassignment/addition/deletion invalidation, and HPOS/legacy storage matrix have runtime coverage.
3. Payment gateways in a real browser checkout, registration persistence, WPML product/variation metadata and admin asset scope.
4. Browser-level admin/storefront/cart/checkout checks and external Store API/MCP client transport.

Dynamic Rules duplicate-line consumers, variation-specific quantity behavior, Minimum Order product/category/tag scopes, product editor min/max/step saving and Required Multiple standard-rule saving are covered by the successful runtime run #278.



### Minimum Order scope fixture follow-up (2026-12-06)

Run #275 failed at the combined product/category/tag assertion after earlier runtime assertions passed. The scope test had referenced rule-index variables declared later in the smoke file and inherited a cart from a different test, so it was not isolated. The test now owns its temporary rule index and 2 + 3 cart fixture and restores all prior state. The corrected product/category/tag assertions are **NOT TESTED / pending CI** until the new runtime run succeeds.


### Required Multiple standard-rule save validation follow-up (2026-12-06)

Run #276 showed the test was invoking the standard rule callback, but the previous validation had been added to the separate group-rule callback. The standard `b2bking_rule` save path now has the finite positive scalar validation and CLI-safe POST fallback. Re-run CI before counting the runtime assertions as PASS.


Run #276 individually confirmed the Minimum Order product/category/tag assertions (reject 5 below 6 and accept exact boundary 5). The complete runtime job did not pass because it stopped later in the Required Multiple save test; retain the overall suite as incomplete until that follow-up and the remaining job steps pass.


The first correction attempt still matched the group-rule handler; run #277 does not verify the standard-rule callback. Commit `f91d1bf59ced6bd33455ab711bccfe6d4dba16ec` now explicitly patches the `b2bking_save_rules_metaboxes()` handler. Keep Required Multiple save coverage pending until its new runtime run passes.


### Verification result — runtime run #278 (2026-12-06)

Run #278 completed successfully. This verifies the corrected Minimum Order product/category/tag scopes, product editor min/max/step save validation, Required Multiple standard-rule save validation, Price Storage MyISAM coverage, MCP Adapter HTTP transport tests, and plugin deactivation/reactivation. Static checks also passed. The corresponding earlier failed runs are retained above as debugging history, not as current blockers.

The Customer Pricing cart-tier aggregation/recalculation batch and the principal Group Rules evaluator/order lifecycle batch now have runtime coverage. The remaining work is narrowed to the gaps listed in Next test batches; successful CI smoke assertions do not imply browser or external-service coverage.


- 2026-12-06: Frontend tier quantity localization passed in Runtime CI #307: variation A quantity 5 / sibling B quantity 2 with Sum Up Variations off; combined quantity 7 for both children when enabled.


- 2026-12-06 follow-up: The fixture explicitly sets Sum Up Variations to `no` before isolated-variation assertions. Runtime CI #307 passed both frontend quantity-map assertions and the cart-item display callback assertion.


### Group Rules subaccount order aggregation — runtime regression coverage (2026-12-06)

The runtime fixture now creates a parent B2B customer with a completed order of 150 and a linked subaccount with a completed order of 75. A Group Rule threshold of 200 must promote the parent, proving the evaluator aggregates both customers' paid orders. The same fixture verifies that the rebuilt all-time and daily order indexes include both orders (count 2, total 225), while disabling parent-account equivalence limits the account ID set to the parent. Runtime CI #309 (run 47616559457) passed the expanded fixture: parent + subaccount completed orders are both included in all-time and daily totals (2 orders / 225), and the subaccount is excluded when parent-account equivalence is disabled. Static CI #880 also passed.


### Consolidated verification — 2026-12-06

- **Customer Pricing:** Runtime CI #307 (47615967842) — SUCCESS, 407 PASS / 0 FAIL. Verified duplicate cart lines of one variation, sibling isolation with Sum Up Variations disabled, combined parent quantity when enabled, frontend cart_quantities localization, display callback preservation of an already calculated individual-tier price, variation identity changes, cart-line replacement at unchanged total quantity, and unchanged-cart recalculation guard. This does not verify browser hover/table rendering; active-price-under-range is covered separately in Runtime CI #315.
- **Bulk-order tier quantity:** Static CI #879 (47616316107) — SUCCESS; Runtime CI #308 (47616245691) — SUCCESS. A standalone regression guard confirms both JS passes add the global cart quantity to the accumulated product quantity and neither pass overwrites it. Actual browser interaction remains NOT TESTED.
- **Group Rules:** Runtime CI #308 verifies evaluator, order-status hook, scheduled periodic batch and daily throttle. Runtime CI #309 (47616559457) verifies parent/subaccount order aggregation and account-equivalence off behavior; 412 PASS / 0 FAIL in the complete runtime job. Static CI #880 (47616559433) — SUCCESS. Browser editor and HPOS/classic matrix remain NOT TESTED.


### Active price under range — dedicated runtime verification (2026-12-06)

Runtime CI #315 (47617906329) passed five assertions for the previously modified active-price-under-range callbacks:

- Simple product: an individual tier price (42.50) is displayed instead of the group tier price.
- Simple product: an individual fixed price without individual tiers suppresses the group tier table for this active-price output.
- Simple product: when individual pricing is absent, the group-tier fallback is restored and the active price is 35.00.
- Variation: the individual tier price (42.50) is displayed and the original availability HTML is preserved.
- Variation: an individual fixed price without tiers suppresses group tiers while preserving availability HTML.

Static CI #889 (47617906288) and Runtime CI #315 passed; the complete runtime workflow recorded 417 PASS / 0 FAIL. The same assertions also passed in the immediately preceding Runtime CI #314 before test-log cleanup. Browser rendering, variation selection in a real product page, hover/table interaction and responsive layout remain NOT TESTED.


### Individual regular-only cart tiers — dedicated runtime verification (2026-12-06)

Runtime CI #316 (47618210861) passed three assertions for the cart recalculation fix in commit 4041904759db1ad1d5ec0dd2b046b932430c7d43:

- Simple product, quantity 5: the individual regular-only price list applies its individual tier price 42.50 and clears the stale custom-price marker so the tier-price callback can own the result.
- Simple product, quantity 4: below the tier threshold, the individual regular price 50.00 remains in control; the group sale price does not replace it and the existing custom-price marker is preserved.
- Variation, quantity 5: the individual regular-only price list applies its individual tier price 42.50.

Static CI #891 (47618210835) and Runtime CI #316 passed; the complete runtime workflow recorded 420 PASS / 0 FAIL. Sale-only variation, regular+sale simple product, variation below-threshold behavior and browser cart interaction remain NOT TESTED; Customer Pricing + Price Storage optimized-mode integration is covered by #323/#325.


### Customer Pricing price-mode tier matrix — regular-only, sale-only and regular+sale (2026-12-06)

- Runtime CI #316 (47618210861): regular-only simple product at quantity 5 applies tier 42.50; quantity 4 preserves regular 50.00 and does not fall back to group sale; regular-only variation at quantity 5 applies tier 42.50. 420 PASS / 0 FAIL.
- Runtime CI #318 (47618546780): sale-only simple product at quantity 5 applies tier 42.50; quantity 4 applies fixed individual Sale Price 45.00. Regular+Sale variation at quantity 5 applies tier 42.50. 423 PASS / 0 FAIL.
- Static CI #893 (47618546763) — SUCCESS. These runs verify the cart recalculation path and custom-price marker behavior, not browser cart interaction or Price Storage integration. Sale-only variation and regular+sale simple product remain NOT TESTED; Customer Pricing + Price Storage optimized-mode integration is covered by #323/#325.


### Customer Pricing + Dynamic Rules Fixed Price override (2026-12-06)

Runtime CI #319 (47618955706) passed a combined price-filter assertion. The fixture applies individual Regular Price 50.00 and individual tier 42.50 at quantity 5, confirms Customer Pricing marks the tier result as active, then enables an applicable Dynamic Rules Fixed Price rule of 30.00. The final WooCommerce product price is 30.00, confirming the documented later-filter override. Static CI #895 (47618955671) and Runtime CI #319 passed; 424 PASS / 0 FAIL. Fixed Price + Discount Everywhere base-price overlap is covered by Runtime CI #320 (30.00 → 24.00); product_value/cart_total_value conditions remain NOT TESTED.


### Dynamic Rules Fixed Price override — Runtime CI #319 (2026-12-06)

Runtime CI #319 (47618955706) verifies that an individual Customer Pricing tier price (42.50) is calculated first and then replaced by an applicable Dynamic Rules Fixed Price rule (30.00). Static CI #895 (47618955671) and Runtime CI #319 passed; 424 PASS / 0 FAIL. This is an isolated runtime assertion, not a browser display test. Fixed Price + Discount Everywhere overlap remains NOT TESTED.


### Dynamic Rules Fixed Price + Discount Everywhere (2026-12-06)

Runtime CI #320 (47619348514) passed the combined rule fixture. Individual Regular Price 50.00 and tier price 42.50 are calculated first; Dynamic Rules Fixed Price replaces the regular-price filter-chain result with 30.00. Discount Everywhere then applies 20% to that regular-price base and returns 24.00. This confirms the documented base-price chain and the intentional sale-price override. Static CI #897 (47619348566) and Runtime CI #320 passed; 426 PASS / 0 FAIL. Conditions product_value/cart_total_value are now covered by Runtime CI #321: product_value sees 50.00 after Customer Pricing, cart_total_value sees 100.00 for two units at 50.00; both pass their configured thresholds and produce 40.00 after 20% discount. Customer Pricing + Price Storage optimized-mode integration is covered by Runtime CI #323/#325.


### Discount Everywhere conditions after Customer Pricing (2026-12-06)

Runtime CI #321 (47619624571) passed two assertions against isolated Discount Everywhere rules:

- product_value;smaller;60: the cart line is repriced by Customer Pricing from 100.00 to 50.00; the condition passes and the 20% discount produces 40.00.
- cart_total_value;smaller;150: two units are repriced to 50.00 each; the condition sees a cart total of 100.00, passes and produces 40.00.

Static CI #905 (47619624504) and Runtime CI #321 passed; the full runtime workflow recorded 429 PASS / 0 FAIL. This verifies post-Customer-Pricing cart values for these two conditions. Customer Pricing read/cart-tier/restore integration with optimized Price Storage is covered by Runtime CI #323. Customer Pricing write/update and sale-price deletion while optimized mode is already active are covered by Runtime CI #325. Deleting tier metadata while optimized was subsequently covered by Runtime CI #327; additional condition operators and browser sale-price rendering remain NOT TESTED.


### Customer Pricing + optimized Price Storage — Runtime CI #323 (2026-12-06)

Runtime CI #323 (47620005786) passed the optimized storage integration fixture: optimize/migration activates the table; Customer Pricing reads individual regular price 50.00 and tier string `5:42.50;`; cart tier recalculation returns 42.50; restore returns both values to standard postmeta. Static CI #908 and Runtime CI #323 passed; 436 PASS / 0 FAIL. The first attempt (#322) failed only because the test expected an array while the helper returns the native tier string; the assertion was corrected in #323. At the time of Runtime #323, active optimized-mode writes, sale-price deletion, tier-meta deletion and browser rendering remained NOT TESTED; #324/#325 later covered writes and sale deletion, and #327 later covered tier-meta deletion. Browser rendering remains NOT TESTED.


### Customer Pricing + optimized Price Storage — Runtime CI #325 (2026-12-06)

Runtime CI #325 (47620461036) extends #323 with write and delete operations while Price Storage is already active. The fixture writes Regular Price 55.00, Sale Price 45.00 and tier 3:40.00 through the Customer Pricing helpers, flushes the bridge queue, verifies the values are readable from the optimized table and confirms the corresponding managed postmeta rows are absent. Cart recalculation then applies the newly written tier price 40.00. The helper subsequently clears the individual Sale Price while optimized storage is active; the optimized read returns regular 55.00 and empty sale. Reverse restore returns regular 55.00, empty sale and tier 3:40.00 to standard postmeta.

Static CI #913 (47620461086) and Runtime CI #325 passed; the full runtime workflow recorded 439 PASS / 0 FAIL. Runtime #327 later covered tier metadata deletion while optimized. Customer Pricing admin CRUD/CSV round-trip and browser storefront rendering remain NOT TESTED.


### Variation tax context — Runtime CI #326 (2026-12-06)

Runtime CI #326 (47620568084) verifies that the variation tier table and variation active-price B2C fallback use the variation object for WooCommerce tax conversion rather than the parent variable product. The fixture assigns different tax classes to parent and variation and captures both including/excluding-tax filters. Static CI #914 and Runtime CI #326 passed; 441 PASS / 0 FAIL. This validates the object context, not the final tax amount under configured rates or storefront rendering.


### Customer Pricing optimized tier deletion — Runtime CI #327 (2026-12-06)

Runtime CI #327 (47620818322) verifies that `set_user_product_tiers(..., array())` deletes individual quantity tiers from optimized Price Storage and removes the managed bridge postmeta row while preserving individual Regular Price 55.00. The test then writes the tier again and confirms reverse restore. Static CI #918 (47620818310) and Runtime CI #327 passed; 442 PASS / 0 FAIL.

### Fractional tier table ranges and storefront helper — Runtime CI #331 / Static CI #922 (2026-12-06)

Runtime CI #331 (47621540489) verifies that a variation with WooCommerce min 1 and step 0.5 renders the tier interval as `data-range="1 - 4.5"` for thresholds 1 and 5, while retaining variation-specific tax context. Static CI #922 (47621540451) runs four Node tests covering decimal parsing (including decimal comma), fractional cart + form quantity range matching, min-anchored step alignment and the use of the shared helper by both `public.js` and `public.min.js`. The helper also supports exclusive upper ranges for `step=any`. 442 PASS / 0 FAIL in Runtime CI; four Node tests passed. Actual browser storefront rendering remains NOT TESTED.


### Remaining regular/sale tier combinations — Runtime CI #334 (2026-12-06)

Runtime CI #334 verifies simple product individual Regular + Sale + tier and sale-only variation + tier through the cart pricing callback. Below threshold the individual Sale Price 45.00 applies; at quantity 5 the individual tier price 42.50 applies. Dynamic Rules fixed-price is temporarily removed during these assertions to avoid masking Customer Pricing. Static CI #927 and Runtime CI #334 passed; 444 PASS / 0 FAIL.


### Customer Pricing custom CSV import/export round-trip — Runtime CI #339 / Static CI #933 (2026-12-06)

Runtime CI #339 (47622869912) invokes the B2BKing admin CSV import handler with a disposable product and B2B group. It verifies the successful response/redirect and imported values: product Regular 77.00, Sale 66.00, B2C tiers `1:55.00;5:50.00;`, group Regular 60.00, Sale 55.00 and group tiers `1:50.00;5:45.00;`. It then invokes the protected CSV export AJAX action in a child PHP process and verifies that the exported product row contains the same values in the corresponding group columns. Fixture metadata is restored in a finally block.

Static CI #933 (47622869924) and Runtime CI #339 passed; 449 PASS / 0 FAIL. This verifies the custom import/export handlers, not the browser upload/download flow or the standard WooCommerce importer end-to-end. Blank-cell clearing, SKU/variation matching, large files and Price Storage optimized-state import remain NOT TESTED.


### Customer Pricing CRM/modal AJAX save and clear — Runtime CI #340 / Static CI #935 (2026-12-06)

Runtime CI #340 exercises the shared `B2BKing_Customer_Pricing_Module::save_price()` handler through both registered action names. The CRM action saves Regular 77.50, Sale 66.25 and normalized tiers `2:70.00;5:65.00;`. A request with duplicate minimum quantities is rejected before either prices or tiers are changed. The product-modal action then clears Regular, Sale and tiers using empty values and an empty tier list. A request with an invalid nonce is rejected without creating customer-price metadata. The disposable product's original canonical and legacy user meta values are restored after the test.

Static CI #935 (47623312524) and Runtime CI #340 (47623312545) passed; 453 PASS / 0 FAIL. The test invokes the PHP handler through simulated AJAX dispatch; it does not drive the browser UI. Capability-denial, Save All concurrency, optimized Price Storage AJAX writes, native WooCommerce importer end-to-end and storefront application remain NOT TESTED.


### Customer Pricing AJAX writes through optimized Price Storage — Runtime CI #342 / Static CI #938 (2026-12-06)

Runtime CI #342 extends the direct-helper Price Storage coverage (#323–#327) to the actual shared Customer Pricing AJAX handler. With Price Storage in STATE_ACTIVE, an administrator AJAX save writes Regular 55.00, Sale 45.00 and tier `3:40.00;`; after bridge flush the optimized table returns these values and managed postmeta rows are absent. The test switches back to the target customer before cart recalculation and verifies the 40.00 individual tier is applied. The product-modal AJAX action then clears Sale Price while preserving Regular 55.00 and the tier, and a second modal action clears the tier while preserving Regular Price. Reverse restore returns the final state to standard postmeta.

Static CI #938 (47623689123) and Runtime CI #342 (47623689137) passed; 453 PASS / 0 FAIL. The first attempt (#341) failed because the fixture left the current user as administrator during the customer cart calculation; #342 corrected the test context. This was a test-fixture issue, not a production code change. Capability-denial, Save All concurrency, CSV import under optimized state and browser UI remain NOT TESTED.


### Customer Pricing AJAX capability denial — Runtime CI #343 / Static CI #940 (2026-12-06)

Runtime CI #343 calls the CRM save action as the disposable B2B customer. The request carries a valid nonce created for that same user, but the user does not have `manage_woocommerce`; the handler returns a JSON error and does not create regular price, sale price or tier metadata. This complements the invalid-nonce assertion from #340 and verifies the capability gate independently from nonce validation.

Static CI #940 (47623932078) and Runtime CI #343 (47623932098) passed; 454 PASS / 0 FAIL. This verifies server-side authorization, not browser UI. Save All concurrency, native WooCommerce importer end-to-end and storefront application remain NOT TESTED.


### Native WooCommerce product CSV importer — Customer Pricing Meta columns (Runtime CI #346 / Static CI #944, 2026-12-06)

Runtime CI #346 instantiates WooCommerce's `WC_Product_CSV_Importer` with explicit column mapping matching the B2BKing export headers: `ID`, `SKU`, `Name`, and `Meta: b2bking_regular_price_user_{user}`, `Meta: b2bking_sale_price_user_{user}`, `Meta: b2bking_product_pricetiers_user_{user}`. With `update_existing=true`, the importer updates a disposable product by ID and writes Regular 77.00, Sale 66.00 and tiers `1:55.00;5:50.00;`. A second CSV row with blank ID and the same SKU updates that same product by SKU to Regular 88.00, Sale 77.00 and tiers `2:60.00;5:55.00;`. A third row with blank values clears the effective individual Regular/Sale/tier values; the Customer Pricing getters return empty values. The disposable product and temporary upload files are removed.

Static CI #944 (47624700718) and Runtime CI #346 (47624700716) passed; 457 PASS / 0 FAIL. This exercises the WooCommerce importer engine with the custom Meta columns, not the browser upload/mapping wizard or the complete admin controller flow. SKU conflict, variation import, large files and multi-batch resume remain NOT TESTED. Native importer writes with active optimized Price Storage and reverse restore are covered by Runtime CI #347. The importer scenario runs at the end of the runtime script because WooCommerce fires `woocommerce_product_import_before_import`, which sets the request-wide `B2BKING_WOO_IMPORT_RUNNING` flag.


### Native WooCommerce CSV importer with active Price Storage — Runtime CI #347 / Static CI #946 (2026-12-06)

Runtime CI #347 extends the native importer engine scenario from #346. After seeding individual Customer Pricing values, the fixture migrates Price Storage to STATE_ACTIVE. A native WooCommerce CSV import updates Regular 99.00, Sale 88.00 and tiers `3:77.00;` for the existing product. After `B2bking_Price_Storage::flush_write_queue()`, Customer Pricing getters return the new values from the optimized table and the corresponding managed `wp_postmeta` rows are absent. Reverse restore returns the same Regular/Sale/tier values to standard postmeta and removes the optimized table.

Static CI #946 (47625014215) and Runtime CI #347 (47625014250) passed; 459 PASS / 0 FAIL. The test runs at the end of the runtime script because the WooCommerce importer defines the request-wide B2BKing import flag. Variation import, SKU conflict handling and large/multi-batch CSV remain NOT TESTED.


### Native WooCommerce importer — variation Customer Pricing metadata (Runtime CI #348 / Static CI #948, 2026-12-06)

Runtime CI #348 (47625295754) extends the native importer fixture to a disposable variable product and one child variation. With explicit mapping for `ID`, `SKU`, `Name`, `Parent` and the three Customer Pricing `Meta:` columns, the importer updates the variation by ID to Regular 71.00, Sale 61.00 and tiers `1:55.00;4:50.00;`. A second row with a blank ID updates the same variation by SKU to Regular 72.00, Sale 62.00 and tiers `2:56.00;5:51.00;`. The test checks the importer's updated IDs, absence of failed rows and values returned by Customer Pricing getters; disposable variation, parent product and CSV files are removed.

**CI:** Static #948 (47625295753) — SUCCESS; Runtime #348 (47625295754) — SUCCESS. This covers importer-engine variation updates, not browser upload/mapping, SKU conflicts, large files or multi-batch resume.


### Customer Pricing tier-table discount reference — Runtime CI #349 / Static CI #952 (2026-12-06)

A disposable simple product has Regular Price 100.00, Sale Price 80.00 and an individual tier price of 40.00. With `b2bking_tiered_table_discount_uses_sale_price` enabled, the rendered tier-table discount is 50%; with the filter disabled, the discount is 60%. This verifies that the visible percentage uses the configured individual sale/regular reference rather than a group or B2C base.

**CI:** Static #952 (47625955480) — SUCCESS; Runtime #349 (47625955463) — SUCCESS, 463 PASS / 0 FAIL. The test captures server-rendered HTML; browser hover, responsive layout and live variation switching remain NOT TESTED.


### Customer Pricing quantity filter identity during duplicate-line aggregation — Runtime CI #351 / Static CI #957 (2026-12-06)

The cart-tier pricing path first visits each cart line and then performs a second pass when duplicate lines must be aggregated. The second pass previously passed the product ID as the filter's second argument, whereas the first pass passed variation ID followed by product ID. This was inconsistent for extensions filtering `b2bking_cart_item_quantity_tiers`. The second pass now passes the original cart item's `variation_id` and `product_id`, preserving the filter contract.

A disposable simple product is added twice (quantities 2 and 3) with an individual tier at quantity 5. Runtime CI #351 verifies that all four filter invocations receive variation ID 0 and the same product ID, and that the calculated price remains 42.50.

**CI:** Static #957 (47626219417) — SUCCESS; Runtime #351 (47626219380) — SUCCESS, 464 PASS / 0 FAIL.


### Native WooCommerce importer variation ID/SKU with optimized Price Storage — Runtime CI #355 / Static CI #964 (2026-12-06)

The existing disposable variable product and child variation are imported again after Price Storage reaches `STATE_ACTIVE`. The importer updates the variation by ID to Regular 73.00, Sale 63.00 and tiers `3:57.00;6:52.00;`, then by SKU to Regular 74.00, Sale 64.00 and tiers `4:58.00;7:53.00;`. After each import the write queue is flushed, product/read caches are cleared, helper getters return the new values and the corresponding Customer Pricing meta keys remain absent from ordinary `postmeta`. Reverse migration restores the final variation values to standard `postmeta`.

**CI:** Static #964 (47626857496) — SUCCESS; Runtime #355 (47626857476) — SUCCESS, 467 PASS / 0 FAIL.


### Customer Pricing Sum Up Variations quantity-filter identity — Runtime CI #358 / Static CI #970 (2026-12-06)

A disposable cart contains variation A (quantity 2), variation B (quantity 3) and a parent-product cart line (quantity 1), with Sum Up Variations enabled. The tier callback must receive the original `variation_id` and `product_id` for every line in both the initial and aggregation passes. The aggregation path now supplies the third `product_id` argument for the parent/sibling branch as well. Runtime verifies seven calls (A, B and parent IDs preserved) and the resulting individual tier price 42.50 at combined quantity 6.

**CI:** Static #970 (47627283430) — SUCCESS; Runtime #358 (47627283458) — SUCCESS, 469 PASS / 0 FAIL.


### Bulk-order fractional tier quantities — Static CI #978 (2026-12-06)

The shared tier utility now exposes `sumQuantities()`, which parses each input through `parseQuantity()` and normalizes floating-point noise to eight decimal places. The bulk-order form uses it for form + cart + Sum Up Variations quantities in both calculation passes; fractional tier thresholds use `parseQuantity()` rather than `parseInt()`. The stock-limit handler also preserves decimal cart quantities. Both `public.js` and `public.min.js` were updated.

**CI:** Static #978 (47627884758) — SUCCESS; 95 PHP validation tests, 4 JS helper tests and all tracked JavaScript syntax checks passed. This is code/unit/static coverage, not a browser interaction test.


### Dynamic Rules variable-product AJAX quantity helper and fractional modulo tolerance — Runtime CI #365–#366 (2026-12-06)

A disposable variable product is passed through `B2bking_Dynamic_Rules::b2bking_dynamic_rule_required_multiple_quantity_number()` with a `woocommerce_quantity_input_args` fixture setting parent minimum 2.5 and step 0.5. With `b2bking_ajax_qty_variable_variation_separately` enabled, the helper leaves quantity 1 unchanged; with the filter disabled, it applies the parent minimum 2.5. The test explicitly controls the filter value and confirms the fixture resolves to WooCommerce product type `variable`. The initial failed attempts exposed a strict PHP type assertion in the test (`1` compared with `1.0`); correcting the expected literal fixed the test without a production-code change.

The follow-up adds three `custom_modulo()` boundary assertions: a ratio just inside the `0.00001` tolerance is accepted, one just outside is rejected, and decimal `0.3 / 0.1` is accepted despite binary floating-point representation.

**CI:** Static #1014 ([47638685341](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47638685341)) — SUCCESS; Runtime #366 ([47638685223](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47638685223)) — SUCCESS. This verifies the helper's two filter branches and modulo tolerance boundaries, not the full AJAX variation add-to-cart request or browser cart interaction.


### Required Multiple variable variation through WooCommerce cart API — Runtime CI #368 / Static CI #1022 (2026-12-06)

The test creates a disposable variable parent and child variation, sets a parent quantity minimum of 2.5 and step 0.5 through `woocommerce_quantity_input_args`, and registers the production B2BKing callback on `woocommerce_add_to_cart_quantity`. It then calls `WC_Cart::add_to_cart()`, WooCommerce's cart operation used by its AJAX add-to-cart handler. With `b2bking_ajax_qty_variable_variation_separately` enabled, the variation is added at quantity 1. With the filter disabled, the same cart API path adds it at the parent minimum 2.5. The test isolates cart instances and restores temporary filters and fixtures.

**CI:** Static #1022 ([47639912499](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47639912499)) — SUCCESS; Runtime #368 ([47639912556](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47639912556)) — SUCCESS, commit `c94dc83fa76ecc39ab787bc0734f0c807adfe8`. The test explicitly attaches the callback, so it does not verify B2BKing's conditional bootstrap-time registration. It also does not invoke the complete `WC_AJAX::add_to_cart` handler, issue an HTTP request or exercise browser variation selection. Those remain NOT TESTED.


### Required Multiple variable variation through WooCommerce AJAX handler — Runtime CI #369 / Static CI #1024 (2026-12-06)

A disposable variable parent and child variation are submitted to the actual `WC_AJAX::add_to_cart()` handler using the variation ID and quantity 1. The test intercepts WordPress's normal AJAX JSON termination with a scoped `wp_die_ajax_handler`, captures and decodes the handler response, and verifies that the response contains cart fragments and a cart hash. It also inspects the resulting cart item quantity. With `b2bking_ajax_qty_variable_variation_separately` enabled, quantity 1 remains 1; with it disabled, the variable-parent minimum 2.5 is applied. The B2BKing production callback is explicitly attached by the fixture, and temporary POST/filter/cart state is restored.

**CI:** Runtime #369 ([47640404994](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47640404994)) — SUCCESS; Static #1024 ([47640404954](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47640404954)) — SUCCESS, commit `eda5b9e479c6e84a3df99692498019d0dbd92cbd`. This exercises the WooCommerce AJAX handler in-process, not a network-level HTTP request or browser variation selection. It also does not verify B2BKing's conditional callback registration during plugin bootstrap. Those remain NOT TESTED.


### Variation-specific product min/max with duplicate cart lines — Runtime CI #386 / Static CI #1063 (2026-12-06)

A disposable variable parent with two child variations is used to call `b2bking_dynamic_minmax_order_amount_quantity_variation()` for variation A. Product-level B2C metadata configures variation A minimum 4.25 and maximum 12.75 with step 0.25. The cart contains two separate lines for variation A (1.25 + 0.75), a sibling variation line (5), a parent-only line (7), and an unrelated product line (9). The callback returns remaining min 2.25 and max 10.75, proving that only the two matching variation-A lines are subtracted and that fractional boundaries are preserved.

**CI:** Runtime #386 ([47657310734](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47657310734)) — SUCCESS; Static #1063 ([47657310778](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47657310778)) — SUCCESS, commit `919a8e2327854b180bac84276831ea8ba04725e4`. This directly exercises the PHP callback in the disposable WordPress/WooCommerce runtime. Browser rendering, real variation selection and cart/checkout interaction remain NOT TESTED.


### Variation min/max floating-point boundaries — Runtime CI #387 / Static CI #1067 (2026-12-06)

The variation-specific min/max runtime fixture now covers both floating-point noise at mathematically exact decimal boundaries and values genuinely between step boundaries:

- Minimum `0.30000000000000004`, maximum `0.8999999999999999`, step `0.1` resolve to approximately 0.3 and 0.9 (within the assertion tolerance), rather than incorrectly shifting to adjacent steps.
- Minimum `0.31`, maximum `0.89`, step `0.1` are aligned inward to 0.4 and 0.8 respectively.

**CI:** Runtime #387 ([47657621583](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47657621583)) — SUCCESS, 485 PASS / 0 FAIL log lines across the complete workflow; Static #1067 ([47657621576](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47657621576)) — SUCCESS, commit `bf8c6913b50a30ba88d1e2cbe198260c4ed1238c`. The log-line count includes runtime smoke, MyISAM, MCP transport and reactivation output; it is not an isolated count for these min/max assertions.


### Variation quantity input default with a configured maximum — Runtime CI #389 / Static CI #1072 (2026-12-06)

Source review found that the variation-specific min/max callback assigned the aligned maximum to `input_value`. With minimum 2.25 and maximum 10.75, the product page would therefore initially display 10.75 rather than the minimum. The maximum-alignment branch now updates only `max_value` / `max_qty`; it no longer overwrites the input value selected by minimum handling or the default supplied by WooCommerce.

Runtime regression assertions verify:
- minimum 2.25 and maximum 10.75 keep initial `input_value` at 2.25;
- decimal boundary minimum 0.3 / maximum 0.9 keep initial value at 0.3;
- non-aligned minimum 0.31 / maximum 0.89 align to 0.4 / 0.8 and initial value remains 0.4;
- with maximum only, aligned maximum 0.8 does not replace the caller's initial input value 1.

**CI:** Runtime #389 ([47657914999](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47657914999)) — SUCCESS, 486 PASS / 0 FAIL log lines across the complete workflow; Static #1072 ([47657915016](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47657915016)) — SUCCESS, commit `d11d69ac5889b902cdd2ab18d5c7060fa711ab3b`. Browser rendering and real variation selection remain NOT TESTED.


### Simple-product min/max decimal boundaries — Runtime CI #390 / Static CI #1077 (2026-12-06)

The non-variation `b2bking_dynamic_minmax_order_amount_quantity()` callback now has a disposable simple-product runtime fixture parallel to the variation-specific fixture. It verifies:

- Minimum `0.30000000000000004`, maximum `0.8999999999999999`, step `0.1` resolve to approximately 0.3 and 0.9; the initial input remains at the minimum.
- Minimum `0.31`, maximum `0.89`, step `0.1` align inward to 0.4 and 0.8; the initial input remains 0.4.
- With maximum only, aligned maximum 0.8 does not replace the supplied initial input value 1.

This complements the variation-specific checks and closes the static/runtime coverage gap for decimal alignment in both PHP callbacks. **CI:** Runtime #390 ([47658172252](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47658172252)) — SUCCESS, 490 PASS / 0 FAIL log lines across the complete workflow; Static #1077 ([47658172144](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47658172144)) — SUCCESS, commit `e15a2d98bb979223a1f3931f556a6406ee7980ac`. Browser rendering and production callback registration remain NOT TESTED.


### Fractional Dynamic Rules min/max quantity thresholds — Runtime CI #393 / Static CI #1084 (2026-12-06)

Source review found ten cart quantity comparisons that cast the configured `$howmuch` threshold through `intval()`. This discarded fractional thresholds even though the rule value is parsed as a float and cart quantity aggregation can be fractional. The comparisons now use the parsed numeric threshold directly.

Runtime coverage uses duplicate lines with quantities 2.1 and 3.1 (aggregate 5.2):
- Cart-total Minimum Order: 5.2 is rejected against 5.5 and accepted at 5.2.
- Cart-total Maximum Order: 5.2 is accepted below 5.5 and rejected above 5.1.
- Product, category and tag Minimum Order scopes: 5.2 is rejected against 5.5 and accepted at 5.2.
- Product, category and tag Maximum Order scopes: 5.2 is accepted below 5.5 and rejected above 5.1.

The fixture verifies duplicate-line aggregation and fractional comparisons in the in-process WordPress/WooCommerce runtime. Browser-driven rule editing and checkout acceptance remain separate NOT TESTED items.

**CI:** Runtime #393 ([47658498614](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47658498614)) — SUCCESS, 494 PASS / 0 FAIL log lines across the complete workflow; Static #1084 ([47658498661](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47658498661)) — SUCCESS, commit `81adf539341a4a0935d036e6362b37e16407d113`.


### Fractional Dynamic Rules quantity conditions — Runtime CI #396 / Static CI #1091 (2026-12-06)

A source audit found 405 comparisons in Dynamic Rules quantity conditions that truncated configured thresholds through `intval($condition_details[2])`. The affected values are cart quantity totals, item/product quantities, category/tag quantities and selected-product/category quantity aggregates. These comparisons now preserve the configured numeric threshold; equality compares normalized numeric values on both sides.

The Required Multiple runtime fixture now uses two separate selected-product cart lines with quantities 2.1 and 3.1 (aggregate 5.2), plus an unrelated product. It verifies:
- `product_quantity;equal;5.2` matches the aggregate;
- `greater;5.1` passes and `greater;5.2` rejects the equality boundary;
- `smaller;5.3` passes and `smaller;5.2` rejects the equality boundary.

This directly exercises the Required Multiple quantity-condition evaluator. Other repeated Dynamic Rules handlers were updated consistently by source pattern; their individual browser/admin flows are not thereby considered separately accepted. Browser editing and storefront checkout remain NOT TESTED.

**CI:** Runtime #396 ([47658951621](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47658951621)) — SUCCESS, 494 PASS / 0 FAIL log lines across the complete workflow; Static #1091 ([47658951579](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47658951579)) — SUCCESS, commit `00e9217e45275814df7f2997ea26ee0e13b754c7`.


### Decimal Dynamic Rules value thresholds — Runtime CI #398 / Static CI #1096 (2026-12-06)

A source audit found 39 monetary/value comparisons that truncated configured thresholds through `intval($condition_details[2])` (cart totals, product/category totals and order-total calculation bases). These comparisons now preserve decimal currency values; equality compares normalized floats. Three additional comparisons of filtered cart quantity now preserve fractional thresholds as well. The remaining 14 uses of `intval($condition_details[2])` in this file are zero/nonzero validation checks, not threshold comparisons.

The Customer Pricing / Discount Everywhere runtime fixture configures `cart_total_value;smaller;100.5` while the post-pricing cart total is 100.00. The rule now correctly applies the 20% discount. Before the fix, integer truncation changed the threshold to 100 and the strict smaller-than condition did not pass.

**CI:** Runtime #398 ([47659244139](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47659244139)) — SUCCESS, 494 PASS / 0 FAIL log lines across the complete workflow; Static #1096 ([47659244154](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47659244154)) — SUCCESS, commit `8af9f96fe91a7a0828053fa146f916e655c4200b`.


### Fractional quantity parsing in public inputs — Static CI #1101 (2026-12-06)

The public storefront script used `parseInt()` in the Riode theme plus/minus stepper and in bulk-order form min/max enforcement. These paths could truncate a fractional current quantity or fractional min/max boundary. Both source `public/assets/js/public.js` and production-enqueued `public/assets/js/public.min.js` now use `parseFloat()` for those quantity values. The same correction covers the bulk-order add-to-cart zero-quantity guard, cream multiselect zero check, selected-quantity aggregation and selected-line subtotal eligibility. The separate `force_step_1` setting intentionally retains integer parsing because it explicitly forces whole-number quantities.

**CI:** Static #1106 ([47659774691](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47659774691)) — SUCCESS, commit `87092b886d559b4f8d0a5c87ab2e80bae2e19a62`; PHP, JavaScript/JSX and JSON syntax checks plus standalone validations passed. This is not browser acceptance: real Riode theme behavior, bulk-order input clamping and theme compatibility remain NOT TESTED. Runtime #402 ([47659774694](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47659774694)) — SUCCESS, 494 PASS / 0 FAIL across the complete workflow; it validates the PHP/runtime suite, not browser execution of these JavaScript handlers.


### Fractional quantity in public CSV Quick Order — Runtime CI #404 / Static CI #1114 (2026-12-06)

A source audit found that the public CSV Quick Order handler used `intval($qty)` both to decide whether a CSV row had a nonzero quantity and when calling `WC()->cart->add_to_cart()`. This discarded decimal quantities and skipped values between zero and one. Both operations now use `floatval($qty)`.

The runtime fixture creates a simple product with a known SKU, writes a CSV row with quantity `2.5`, sets the upload request globals, invokes `B2bking_Public::b2bking_handle_file_upload()` in-process, and asserts that the WooCommerce cart contains quantity `2.5`. The test restores request globals and the original cart and removes its temporary file and product.

This verifies the handler's CSV parsing and WooCommerce cart integration in the CI runtime. It does not replace a browser-driven file-upload acceptance test on the storefront.

**CI:** Runtime #404 ([47660611378](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47660611378)) — SUCCESS, 497 PASS / 0 FAIL log lines across the complete workflow; Static #1114 ([47660610868](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47660610868)) — SUCCESS, commit `4ef54a5521d9a09c8742c5f87d4683680d1519ef`.


### Fractional quantity in Offer Details stock validation — Runtime CI #406 / Static CI #1119 (2026-12-06)

The Offer Details format stores product quantity in the second semicolon-separated field. The frontend already renders this value and uses it in subtotal calculations without integer conversion. The stock-availability check was inconsistent: it applied `intval()`, so an offer quantity of `2.5` was compared as `2` against managed stock.

The check now uses `floatval()`. The runtime fixture creates a simple product with managed stock quantity `2`, creates a published Offer Details record for `2.5` units, invokes the actual `b2bking_offers_shortcode_content()` renderer with a scoped query override, and asserts that the rendered output contains `Insufficient stock`. Fixture posts and the prior current user are cleaned up/restored.

This covers the frontend offer-rendering stock boundary in WordPress/WooCommerce runtime. It does not replace browser acceptance of the complete offer UI.

**CI:** Runtime #406 ([47661897250](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47661897250)) — runtime assertions 500 PASS / 0 FAIL log lines; all runtime steps including deactivate/reactivate completed successfully. Static #1119 ([47661897359](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47661897359)) — SUCCESS, commit `9d45a0bc60abcc1225d33f2ad0b8a637ea5de633`.

## Dynamic Rules browser acceptance — individual delete and classic-cart application (2026-12-06)

**CI:** Runtime [47689110682](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47689110682) — SUCCESS; Static [47689110764](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47689110764) — SUCCESS. Both workflows ran against commit `003b209b0a325e26dbdabb129b0cc17bbc4329a3`.

The Playwright suite in `tests/browser/dynamic-rules.spec.cjs` now verifies:
- individual rule deletion from the admin list, including confirmation dialog, actual AJAX response and disappearance of the selected fixture;
- creation of a published cart-total percentage discount through the browser editor;
- adding a simple product to the classic WooCommerce cart;
- rendering of the negative `Total Cart Discount` fee and recalculated order total (15% of subtotal);
- parsing formatted negative monetary values with ASCII hyphen-minus, Unicode minus and en dash.

The runtime job completed all steps: WordPress/WooCommerce smoke, Playwright browser acceptance, Dynamic Rules HTTP actions, MyISAM Price Storage, MCP Adapter HTTP transport and deactivate/reactivate. The latest static job passed PHP syntax, standalone validation, Node tests, JavaScript/JSX syntax and JSON validation.

**Boundaries:** this confirms one simple-product / classic-cart discount path and the tested admin-list interactions. It does not confirm checkout, Store API end-to-end, variable-product/variation quantity behavior, or broad compatibility with third-party themes and plugins. Those remain **NOT TESTED**.


## Dynamic Rules checkout order-review acceptance — Runtime CI #490 / Static CI #1272 (2026-12-07)

**CI:** Runtime [47697136667](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47697136667) — SUCCESS; Static [47697136696](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47697136696) — SUCCESS. Both workflows ran against commit `56e0987eaee082ff6dbd2cfa13cd05095c153d7d`.

The Playwright Dynamic Rules storefront test now continues from the verified classic cart into checkout and checks that the published 15% cart-total discount remains present in the order review. It verifies the checkout subtotal, negative `Total Cart Discount` amount and final total, including equality between the checkout total and the previously asserted cart total.

The test supports both WooCommerce checkout implementations:
- WooCommerce Blocks: `form.wc-block-checkout__form` and the checkout order-summary totals components;
- classic shortcode checkout: `form.checkout` and `#order_review`.

The preceding Runtime CI #489 failed because the first version of the test assumed a `/checkout/` URL and classic checkout markup. The CI site uses plain permalinks and WooCommerce Blocks; the diagnostic snapshot showed the checkout at `?page_id=7` and the expected discount already present. The test was corrected to detect the actual checkout form and assert the matching order-summary selectors. No production plugin code or production defaults were changed to resolve this test-fixture mismatch.

Runtime #490 completed every workflow step successfully: WordPress/WooCommerce smoke, browser acceptance, Dynamic Rules admin-ajax HTTP regression, Price Storage MyISAM, MCP Adapter HTTP transport and deactivate/reactivate. Static #1272 passed PHP syntax, standalone validation, Node tests, JavaScript/JSX syntax and JSON validation.

**Boundaries:** this verifies cart-total discount continuity into checkout order review. It does not submit/place an order, validate payment gateway processing, prove Store API end-to-end behavior, or cover variable-product/variation storefront quantity behavior. Those remain **NOT TESTED**.


## Dynamic Rules Store API end-to-end browser acceptance — Runtime CI #496 / Static CI #1280 (2026-12-07)

**CI:** Runtime [47700789167](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47700789167) — SUCCESS; Static [47700789184](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47700789184) — SUCCESS. Both workflows ran against commit `960356de8a2ee70e4d9ac172ec178f251453665d`.

The Playwright browser acceptance now continues from the published 15% cart-total discount on a simple product through checkout order review and Store API cart operations. The checkout assertion verifies subtotal, negative `Total Cart Discount` fee and final total. The Store API scenario uses the same authenticated browser session and performs:
- `GET /wc/store/v1/cart`: reads the cart and locates the seeded simple product;
- `POST /wc/store/v1/cart/remove-item`: removes the cart line and verifies the cart becomes empty;
- `POST /wc/store/v1/cart/add-item`: re-adds the product; the endpoint correctly returns HTTP `201 Created`;
- verifies the returned cart item quantity, `Total Cart Discount` fee and `totals.total_price` calculation.

In the CI fixture, the item line total is 90.00, the 15% cart-total discount fee is −13.50 and the resulting total is 76.50. This is an end-to-end Store API cart acceptance for the tested simple-product/cart-total-rule path. It does not prove every Store API endpoint, quantity update behavior, variable-product/variation behavior, checkout order submission or payment gateway processing.

The first test version expected HTTP 200 from `add-item`; trace output showed the successful WooCommerce response is HTTP 201 Created. The test assertion was corrected to the documented/observed creation status. A separate earlier failure was caused by the checkout form being hydrated after navigation; the browser test now waits for either the Blocks or classic checkout form before selecting its assertions. No production plugin behavior or defaults were changed for these test-fixture corrections.

Runtime #496 completed all workflow steps successfully: WordPress/WooCommerce smoke, Playwright browser acceptance, Dynamic Rules admin-ajax HTTP regression, Price Storage MyISAM, MCP Adapter HTTP transport and deactivate/reactivate. Static #1280 passed PHP syntax, standalone validation, Node tests, JavaScript/JSX syntax and JSON validation.

**Still NOT TESTED:** variable-product/variation storefront quantity flow; Store API quantity update and broader endpoint matrix; order placement and payment gateway processing; local Herd acceptance.


## Variable product storefront variation acceptance — Runtime CI #508 / Static CI #1294 (2026-12-07)

**CI:** Runtime [47754076898](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47754076898) — SUCCESS; Static [47754076973](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47754076973) — SUCCESS. Both workflows ran against commit `64febd4bd54e550bef8585e7e42f46cb31660619`.

The Playwright test uses a published variable-product fixture with a custom Size attribute and `small` / `large` variations. It verifies:
- the classic `[product_page]` shortcode page loads the variable product;
- selecting `small` populates `variation_id`;
- the add-to-cart button is enabled and no longer has the variation-selection-needed state;
- quantity can be set to `2`;
- the selected variation is added to the cart;
- the classic cart displays the selected variation (the fixture theme renders `small` as part of the product name) and quantity `2`.

Runtime #507 initially failed on two test-harness assumptions, not a demonstrated plugin defect. The diagnostic trace showed the variation was already in the cart; the assertion incorrectly required a separate `Size:` label, while the theme rendered the attribute in the product name. The subsequent Store API test also assumed the shared browser-session cart was empty. Commit `64febd4` corrected the cart assertion and explicitly removes all pre-existing cart items before the isolated Store API test. No production plugin code was changed for these corrections.

Runtime #508 completed every workflow step successfully, including WordPress/WooCommerce smoke, Playwright browser acceptance, Dynamic Rules admin-ajax HTTP regression, Price Storage MyISAM, MCP Adapter HTTP transport and deactivate/reactivate. Static #1294 passed PHP syntax, standalone validation, Node tests, JavaScript/JSX syntax and JSON validation.

**Boundaries:** this verifies one variable-product fixture, one selected variation (`small`), and quantity 2 through the classic cart. It does not verify a broad variation/attribute matrix, variation-specific min/max in a real browser, variable-product Store API operations, order placement, payment gateway processing, or local Herd acceptance. Those remain **NOT TESTED**.


## Variable product variation-specific min/max — Runtime CI #517 / Static CI #1306 (2026-12-07)

**CI:** Runtime [47758157377](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47758157377) — SUCCESS; Static [47758157530](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47758157530) — SUCCESS. Both workflows ran against commit `0c154e5a497140e2781a5743f9c6a9af599fb303`.

The Playwright browser test selects the `small` variation and verifies the actual storefront quantity input has `min=2.25`, `max=4.75`, and initial `value=2.25`. It then changes quantity to `3`, adds the variation to the classic cart, and verifies the cart row shows the selected variation and quantity `3`.

The fixture writes variation-level min/max/step metadata (`2.25`, `4.75`, `0.25`) and temporarily sets `b2bking_disable_product_level_minmaxstep_setting` to `0`. It backs up both the original option value and whether the option existed, then cleanup restores the value or deletes the option if it was originally absent. This prevents persistent changes to the test site's option state.

Runtime #516 initially stopped during fixture seeding: the test called `metadata_exists()` with two arguments and `option` as metadata type. That function requires three arguments and does not inspect `wp_options`. The fixture now checks the option table directly. This was a test-fixture correction; production plugin code was not changed. Runtime #517 passed all steps, including browser acceptance, Dynamic Rules HTTP regression, Price Storage MyISAM, MCP Adapter HTTP transport and deactivate/reactivate. Static #1306 passed all validation steps.

**Boundaries:** one variation and classic-cart quantity persistence are covered. The classic storefront test does not assert the variation step value or rule-based Required Multiple. Variable-product Store API add/update/remove and fractional quantity limits were subsequently covered in §79. Other variation types/attributes, rule-based Required Multiple through Store API, order submission, payment gateway processing, or local Herd acceptance remain **NOT TESTED**.


## Required Multiple variation-specific quantity callback — Runtime CI #518 / Static CI #1310 (2026-12-07)

**CI:** Runtime [47759160899](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47759160899) — SUCCESS; Static [47759160889](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47759160889) — SUCCESS. Both workflows ran against commit `882f95926fc46e11f814570a029d054b16153f93`.

The runtime smoke test invokes `B2bking_Dynamic_Rules::b2bking_dynamic_rule_required_multiple_quantity_variation()` for a WooCommerce variation fixture with variation-level step metadata `0.25`. It asserts that the callback returns `step=0.25` and `min_value=0.25`. The test temporarily enables product-level min/max/step metadata, restores the original option state afterward, and resets B2BKing request cache before/after the assertion.

This extends prior coverage that checked Required Multiple rule conditions for duplicate lines and sibling-variation exclusion, and separately checked callback registration. It now exercises the variation-specific quantity-args callback itself.

**Boundary:** this is an in-process runtime callback assertion, not a browser assertion. Whether WooCommerce includes the returned step in the available-variation payload, and whether the storefront theme exposes/enforces it, remains **NOT TESTED**. No production plugin code was changed.


## Variable product Store API cart lifecycle and fractional quantity limits — Runtime CI #523 / Static CI #1318 (2026-12-07)

**CI:** Runtime [47761738699](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47761738699) — SUCCESS; Static [47761738645](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47761738645) — SUCCESS. Both workflows ran against commit `4723843c3d847e453dcf58e94cec93b0d5e5dcd4`.

The browser test selects variation `small`, captures its variation ID, then uses the real Store API to clear the session cart, add the variation with quantity `3`, update it to `4`, reject an update to `5` above max `4.75`, verify the quantity remains `4`, remove the item, and verify an empty cart. The add response is explicitly checked for `quantity_limits.minimum=2.25`, `maximum=4.75`, and `multiple_of=0.25`, as well as the selected variation attribute.

**Root cause and production correction:** WooCommerce's default `woocommerce_stock_amount` filter is `intval`. Store API `QuantityLimits` normalizes minimum, maximum and multiple_of through `wc_stock_amount()`, which truncated fractional values and turned the `0.25` step into `0`. The resulting API limits were `2`, `4`, and `0`; an otherwise valid update failed with `invalid_quantity` / “must be a multiple of 0”. The plugin now removes the core `intval` filter and applies integer-preserving/fraction-preserving normalization only during Store API cart and checkout REST routes. Integer values remain integers; fractional quantity limits remain fractional. Non-Store-API requests keep WooCommerce's default behavior.

The first browser iteration failed because the test tried to read the variation ID after navigating away from the product page; this was corrected by capturing it before navigation. The following run exposed the actual Store API normalization issue. The production correction and explicit API limit/lifecycle assertions passed in Runtime #523 and Static #1318.

**Boundaries:** one variable product and one fixed-attribute variation are covered. Rule-based Required Multiple via Store API, a broader variation matrix, classic and Store API checkout order submission are now covered in §81–§83; external payment gateway processing and local Herd acceptance remain **NOT TESTED**.


## Variable-product Required Multiple through storefront and Store API — Runtime CI #531 / Static CI #1329 (2026-12-07)

**CI:** Runtime [47769592766](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47769592766) — SUCCESS; Static [47769592746](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47769592746) — SUCCESS. Both workflows ran against commit `38d956b1759e16c044f9a37884f9b258d2e4e4a7`.

The isolated fixture assigns the `small` variation a Required Multiple rule of `0.5` and a larger metadata fallback step of `0.75`. The browser test uses the authenticated registered test user, selects `small`, verifies storefront min `2.5`, max `4.5`, and initial quantity `2.5`, then adds quantity `3` to the classic cart.

The Store API response is checked for `quantity_limits.minimum=2.5`, `maximum=4.5`, and `multiple_of=0.5`, proving the dynamic rule is used instead of the `0.75` variation metadata fallback. The test adds quantity `3`, updates to `4`, rejects `5`, verifies the quantity remains `4`, removes the item, and verifies the cart is empty.

WooCommerce aligns min/max to the configured multiple: raw min `2.25` rounds up to `2.5`; raw max `4.75` rounds down to `4.5`. Earlier failed runs exposed test assumptions: a guest-only rule did not apply to the authenticated browser session, and clearing cookies exposed the B2B guest price restriction (no add-to-cart control). The final fixture uses `all_registered` and retains the registered test session. These were test-context corrections, not production defects.

**Boundaries:** one variable product, one fixed-attribute variation and one registered-user context are covered. Anonymous guest storefront behavior, broader variation/attribute combinations, checkout order submission, payment gateway processing and local Herd acceptance remain **NOT TESTED**.


## Store API checkout order submission and persisted order verification — Runtime CI #535 / Static CI #1337 (2026-12-07)

**CI:** Runtime [47771131162](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47771131162) — SUCCESS; Static [47771131154](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47771131154) — SUCCESS. Both workflows ran against commit `d68a5432e1eddb1acf4acc15e1c76cfdcb7a43fb`.

The browser test extends the published cart-total Dynamic Rule scenario. After confirming the 15% fee and total through the cart and checkout order review, it uses the Store API to retrieve the checkout draft and POST the order with valid billing/shipping addresses, the current cart `expected_total`, and the built-in `cheque` payment method. The isolated fixture enables cheque only for the test and restores the original gateway settings afterward.

The Checkout API response is checked for a positive order ID, order key, `on-hold` status, and successful payment result. The test retrieves the persisted order through the Store API Order endpoint with the order key and billing email, then verifies the product line, persisted discount fee, and total. The disposable order is deleted during cleanup by its unique test billing email.

The first run reached successful order creation and persisted-order total assertions; the only failure was an assertion reading `payment_method` from the Order API response, which does not expose that field. The assertion was moved to the Checkout API response, where the chosen payment method is returned. Runtime #535 and Static #1337 passed.

**Boundaries:** this is order submission through the built-in offline cheque gateway, not an external payment processor. Card authorization/capture/refund, external gateway callbacks, guest checkout, shipping-required products and local Herd acceptance remain **NOT TESTED**.


## Store API checkout — B2BKing order lifecycle metadata — Runtime CI #536 / Static CI #1341 (2026-12-07)

**CI:** Runtime [47771992116](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47771992116) — SUCCESS; Static [47771991935](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47771991935) — SUCCESS. Both workflows ran against commit `6e36b2d1e9e233926fb4edf76b009695e9ff487b`.

After the browser submits the order through Store API and verifies the persisted product, discount fee and total, the WP-CLI cleanup step inspects the disposable order before deletion. It verifies `b2bking_tax_display_cart`, `b2bking_is_b2b_order`, `b2bking_main_account_user_id` and `_customer_user_main` against the active WooCommerce setting and B2BKing customer-account helper results. The cleanup log explicitly reports `PASS: Store API checkout persisted B2BKing order metadata` for order 155, then deletes the order.

This confirms the B2BKing order-processing hooks attached to `woocommerce_store_api_checkout_order_processed` persist the expected metadata for a registered non-B2B customer. It does not cover subaccount orders or B2B customer/group-specific metadata; first-level subaccount Store API purchase permission and parent metadata are covered separately in the subaccount permission section. External payment processing remains NOT TESTED.


## Classic shortcode checkout — order submission, confirmation and B2BKing metadata — Runtime CI #543 / Static CI #1351 (2026-12-07)

**CI:** Runtime [47775263525](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47775263525) — SUCCESS; Static [47775263539](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47775263539) — SUCCESS. Both workflows ran against commit `42d02f4c9f3a966d32593740974bea69d2ae447f`.

The browser test adds the fixture product after the Store API checkout scenario, opens a dedicated page containing `[woocommerce_checkout]`, fills the active billing fields and selects the built-in offline `cheque` gateway. It submits through the classic `?wc-ajax=checkout` endpoint. Playwright captures the AJAX response before the browser follows the immediate redirect, verifies the success result and `order-received` redirect, then checks the semantic confirmation heading and order-details table. The table contains the fixture product, `Total Cart Discount` and resulting total 76.50 (90.00 line total less 13.50 fee).

The Twenty Twenty-Five theme does not expose the legacy `.woocommerce-thankyou-order-received` and `.woocommerce-order-details` wrappers, so assertions use semantic headings and table content. Cleanup finds the classic order by unique billing email, validates `b2bking_tax_display_cart`, `b2bking_is_b2b_order`, `b2bking_main_account_user_id` and `_customer_user_main`, then deletes the order and temporary checkout page. Runtime #543 logged PASS for both Store API and classic orders (IDs 156 and 157).

**Boundaries:** one registered non-B2B CI user, one simple virtual product and offline cheque gateway are covered. Guest checkout, B2B/subaccount classic checkout, shipping-required products, external payment processing, broad theme compatibility and local Herd acceptance remain **NOT TESTED**.


## Store API subaccount purchase permission — Runtime CI #555 / Static CI #1369 (2026-12-07)

**CI:** Runtime [47778819537](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47778819537) — SUCCESS; Static [47778819540](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47778819540) — SUCCESS. Both workflows ran against commit `9232bad1845e1a288f471452b58f5d0620e40676`.

The browser tests authenticate two B2B subaccounts attached to one parent/group. With `b2bking_account_permission_buy=no`, Store API checkout must return HTTP 403 and `b2bking_subaccount_checkout_permission_denied`. With permission `yes`, Store API checkout must return HTTP 200, create an `on-hold` order and return a successful offline cheque payment result. Cleanup verifies the allowed order's group and parent-account metadata.

**Defect and fix:** Runtime #553 exposed that the classic `woocommerce_after_checkout_validation` permission callback did not protect Store API checkout; a denied subaccount received HTTP 200 and an order was created. The plugin now registers `b2bking_store_api_subaccount_checkout_permission_validation` on `woocommerce_store_api_checkout_update_order_meta` when subaccounts are enabled. It throws a Store API `RouteException` (403) for a subaccount without purchase permission, before payment processing. The allowed subaccount remains able to order.

The fixture uses a temporary MU-plugin to exclude only the two test accounts from WooCommerce Coming Soon mode; the global site visibility setting is not modified, and cleanup removes the MU-plugin. Runtime #555 and Static #1369 pass.

**Historical boundary at this checkpoint:** first-level subaccounts only; nested subaccount order placement, approval notifications, post-approval payment, actual external payment processing and local Herd acceptance were not yet covered. Parent-side approval action was subsequently added in the fractional-total regression below.


## Store API Company Approval gateway — subaccount order submission — Runtime CI #570 / Static CI #1393 (2026-12-07)

**CI:** Runtime [47782014718](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47782014718) — SUCCESS; Static [47782014721](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47782014721) — SUCCESS. Both workflows ran against commit `483d4972ec8412e4c011d73c83235e0ab836dbbe`.

The browser fixture creates a B2B parent and first-level subaccount in one group. The subaccount has purchase permission and the parent-approval requirement enabled. It adds the fixture product through Store API and submits checkout using `b2bking-approval-gateway`. The response confirms successful payment handling, an order-received redirect and order status `pcompany`. Cleanup verifies the persisted order belongs to the authenticated subaccount (customer ID equality), has status `pcompany`, and stores `b2bking_order_approval_gateway=yes` plus the expected B2B group and parent-account metadata, then deletes the disposable order.

Runtime #563 initially failed because the fixture had not enabled `b2bking_enable_company_approval_setting`, so the conditionally registered gateway was absent from the Store API payment-method enum. The workflow now saves the original option and enables it before plugin activation; cleanup restores the original value. This is isolated test setup, not a production plugin change. Runtime #570 also validates the approval order's persisted customer ID, `pcompany` status and approval marker.

**Boundaries:** this verifies submission and persistence of a pending approval order, not notification delivery or payment after approval. Nested subaccounts, external payment processing and local Herd acceptance remain **NOT TESTED**.


## Company Approval — fractional total and parent-side approval action — Runtime CI #580 / Static CI #1413 (2026-12-07)

**CI:** Runtime [47783904860](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47783904860) — SUCCESS; Static [47783904925](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47783904925) — SUCCESS. Tested commit: `909b252b547e61a9e610f00820a38972cf7d7583`.

The browser fixture creates a simple product priced at `0.50`, then authenticates as a first-level subaccount and submits Store API checkout through `b2bking-approval-gateway`. Assertions verify a non-zero order total below 1.00 in Store API minor units, the `pcompany` status and the order-received redirect. The subaccount's attempt to call `b2bking_approve_order` is rejected as Unauthorized. After switching to the parent account, the same approval action succeeds. Cleanup checks the persisted order belongs to the subaccount, has transitioned to `pending`, and contains `b2bking_order_approval_gateway=yes` and `b2bking_order_approval=yes`.

**Production fix:** `intval($order->get_total())` truncated fractional totals before zero/non-zero branching. Three checks in `includes/class-b2bking.php` and `public/class-b2bking-public.php` now use `floatval($order->get_total())`. Both CI workflows passed.

**Boundaries:** one fractional price and one first-level subaccount/parent approval path are covered. Notification delivery, completion of payment after approval, nested subaccounts, external gateways and local Herd acceptance remain **NOT TESTED**.


## Company Approval — Pay Now link and order-pay page after parent approval — Runtime CI #582 / Static CI #1420 (2026-12-07)

**CI:** Runtime [47789376804](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47789376804) — SUCCESS; Static [47789376750](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47789376750) — SUCCESS. Both ran against tested commit `0e534fa4062e1f0b78ed50eae9f03c999966dfcd`. All 9 Playwright browser tests passed.

The Company Approval browser scenario now continues beyond the parent approval AJAX action. After switching back to the subaccount that owns the order, it opens the query-based WooCommerce My Account order-details URL, asserts that `a.b2bking_pay_now_link` is visible with text `Pay Now`, and checks that its target contains `order-pay` and the order key. It then opens that target and verifies `form#order_review` plus the available `cheque` payment method.

The query-based URL is required by the CI WordPress setup, where pretty permalinks are disabled and the My Account page is `?page_id=8`. The earlier pretty-permalink test URL resolved to the blog homepage; the test-only URL correction fixes that routing mismatch.

**Boundary:** this proves the customer can reach the WooCommerce order-pay form and that the offline cheque method is offered in this CI environment. No payment is submitted. Payment completion, external gateway authorization/capture/refund, notification delivery, nested subaccount orders and local Herd acceptance remain **NOT TESTED**.


## Company Approval — notification event after parent approval — Runtime CI #584 / Static CI #1425 (2026-12-07)

**CI:** Runtime [47790969820](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47790969820) — SUCCESS; Static [47790969765](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47790969765) — SUCCESS. Both ran against tested commit `88c3d45c1645558034667061418319edceb59b04`. All 9 Playwright browser tests passed.

The fractional Company Approval fixture now installs a temporary, scoped MU-plugin listener for `b2bking_new_message_notification`. The listener captures the notification event only when its recipient is the fixture subaccount. Cleanup checks the recipient email, the order number in the message, and the expected wording indicating approval by the main account. The temporary listener and captured option are removed during cleanup.

This confirms the approval flow triggers the expected notification event with the correct subaccount recipient and order reference. WordPress `wp_mail` invocation, recipient, subject and body are verified separately in Runtime CI #586. The test short-circuits the mail transport; SMTP/host acceptance and inbox delivery remain **NOT TESTED**.

Runtime #584 also passed Dynamic Rules admin-ajax HTTP, MyISAM postmeta Price Storage, MCP Adapter HTTP transport, and plugin deactivation/reactivation smoke tests.


## Company Approval — WordPress wp_mail dispatch — Runtime CI #586 / Static CI #1430 (2026-12-07)

**CI:** Runtime [47792248876](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47792248876) — SUCCESS; Static [47792248978](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47792248978) — SUCCESS. Both ran against tested commit `550a90e18f2df0468631fd48089d656cf37b58e2`. All 9 Playwright browser tests passed.

A temporary MU-plugin adds a `pre_wp_mail` filter scoped to the approval subaccount and the expected parent-approval wording. It captures the `to`, subject and message arguments and returns `true` only for this disposable test email, preventing external dispatch. Cleanup verifies the recipient matches the order-owning subaccount, the subject is populated, and the body contains the approved order number and parent-approval wording.

**Verified:** the approval flow reaches WordPress `wp_mail` with the expected message data. **Not verified:** SMTP/host transport acceptance, provider delivery or inbox receipt. No external email is sent by this test.


## Company Approval — nested subaccount direct-parent authorization — Runtime CI #591 / Static CI #1438 (2026-12-07)

**CI:** Runtime [47794721408](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47794721408) — SUCCESS; Static [47794721405](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47794721405) — SUCCESS. Both ran against tested commit `6c91468329e2504f33e651e1de392eda5409532b`. All 10 Playwright browser tests passed.

A disposable second-level subaccount is created under a first-level subaccount, with a `pcompany` order pre-seeded for the nested user. The browser test verifies that the nested user cannot approve its own order, the top-level grandparent is rejected, and the immediate parent subaccount succeeds. Cleanup checks the order's customer ID, `pending` status, `b2bking_order_approval_gateway=yes`, `b2bking_order_approval=yes`, direct-parent hierarchy metadata, notification event recipient and captured `wp_mail` recipient/subject/body.

The first run exposed fixture/test isolation problems: changing the existing no-purchase subaccount to `buy=yes` invalidated its separate negative checkout test, and a cached product page reused the grandparent's nonce for the next login. Both were corrected in test-only files: the original no-purchase setting is preserved and the product URL is made unique per logged-in fixture user. No production plugin change was needed.

**Boundary:** direct-parent authorization for a pre-seeded nested order is covered. Store API/classic checkout by a nested subaccount, SMTP/host transport delivery, actual payment and local Herd acceptance remain **NOT TESTED**.


## Dynamic Rules — browser list initialization synchronization — Runtime CI #593 / Static CI #1444 (2026-12-07)

**CI:** Runtime [47797073884](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47797073884) — SUCCESS; Static [47797073964](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47797073964) — SUCCESS. Both ran against tested commit `2577dec8100ae819a9d1fffd48a0ad1f9bee80c4`. All 10 Playwright browser tests passed.

The browser suite now waits for the initial Dynamic Rules list-load AJAX response before interacting with the list UI. This is important because the list markup can become visible before `dynamic-rules-pro.js` has registered its delegated search and click handlers. The previous test could fill `#rule_search` before the input handler existed; the resulting AJAX request retained an empty search term and the response waiter timed out. `openDynamicRulesList(page)` registers the response waiter before navigation and resolves only after the initial list request completes. It is used by five list/editor setup scenarios.

**Result:** test synchronization stabilized without changing production JavaScript or PHP. Runtime #593 passed all 10 browser tests, including nested Company Approval authorization.


## Activation without WooCommerce — Runtime CI #616 / Static CI (2026-12-07)

**CI:** Runtime [47830932066](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47830932066) — SUCCESS; Static [47830932094](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47830932094) — SUCCESS. Both ran against tested commit `7a23ab2ea2cf8eed653db9dd3846788228fdecd2`.

The dedicated runtime scenario deactivates WooCommerce, activates the integrated plugin, and checks that activation finishes without a fatal error. It verifies that the integrated bootstrap and admin class are available, `WC_PLUGIN_FILE` is undefined, and the Customer Pricing, Early Access, Dynamic Rules PRO and Group Rules PRO module classes are not loaded. It then invokes the admin notice hook with the WordPress Screen API loaded and asserts that the expected WooCommerce dependency warning is rendered.

The first attempt failed because the test harness had not loaded the Screen API before manually invoking `admin_notices`. Adding `wp-admin/includes/screen.php` corrected the test harness; no production code change was required. The full Runtime workflow also passed its existing runtime, browser, admin-ajax, MyISAM, MCP HTTP and deactivate/reactivate checks.

**Boundary:** this is disposable CI coverage of activation and dependency gating without WooCommerce. It does not establish local Herd acceptance, full admin-page acceptance or third-party compatibility.


## Admin Dashboard and Reports — Chartist browser acceptance — Runtime CI #619 / Static CI #1486 (2026-12-07)

**CI:** Runtime [47834787757](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47834787757) — SUCCESS; Static [47834787601](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47834787601) — SUCCESS. Both ran against tested commit `464e85f2856414c770e04cc946ad2412d9501556`.

Added `tests/browser/admin-dashboard.spec.cjs` and changed the Runtime workflow to execute the complete `tests/browser` directory. The new Playwright tests authenticate as an administrator and open the Dashboard and Reports screens independently. On both screens they assert HTTP 200, successful HTTP 200 responses for Chartist and its tooltip plugin, the presence of `window.Chartist`, and an empty uncaught page-error list.

The full browser acceptance run completed with **12 passed**: the two new admin chart-screen tests and all 10 existing Dynamic Rules browser tests. The same Runtime workflow also passed the existing runtime smoke, Dynamic Rules admin-ajax HTTP, Price Storage/MyISAM, MCP Adapter HTTP, deactivation/reactivation and no-WooCommerce activation checks. Static validation passed on the same tested commit.

**Boundary:** Dashboard and Reports are verified in disposable CI only. This does not establish every admin page, all chart data scenarios, local Herd acceptance or third-party admin compatibility.


## Admin profile and WooCommerce order asset scope — Runtime CI #626 / Static CI #1501 (2026-12-07)

**CI:** Runtime [47838881353](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47838881353) — SUCCESS; Static [47838881529](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47838881529) — SUCCESS. Both ran against tested commit `a646cec72c88271f5e190180db126dcd54dcee72`.

The browser suite now covers four additional admin screens:

- WordPress profile profile.php and user edit user-edit.php?user_id=1: HTTP 200; B2BKing adminglobal.js and localization are available; SweetAlert2 and WordPress Media Library are available; Chartist and DataTables are not requested; no uncaught page errors.
- Legacy WooCommerce orders edit.php?post_type=shop_order and HPOS orders admin.php?page=wc-orders: HTTP 200; B2BKing adminglobal.js, Chartist and DataTables are not requested; no uncaught page errors.

The full Playwright suite passes 16/16 tests with one worker. Serial execution avoids concurrent browser sessions competing for the single-process PHP development server used by the disposable CI environment. The latest Static CI also validates the final asset URL matching logic.

**Boundary:** this closes automated asset-scope coverage for these four screens. It does not prove every CRM Hub control's full user interaction, every admin page, local Herd acceptance or third-party admin plugin compatibility.


## Unified plugin — separate Core installer/activation UI — Runtime CI #627 (2026-12-07)

**CI:** Runtime [47840649012](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47840649012) — SUCCESS; Static CI #1511 — SUCCESS. Tested source commit: `9a17863d89926daaabf2970c674697d18e2e8c7d`.

Added a Playwright test for the unified B2B admin. It checks that the Dashboard notice area and admin menu do not offer separate Core installation/activation, the Plugins screen returns HTTP 200 without a separate Core row or install link, and opening Dashboard/Plugins does not request the separate Core package. The complete browser suite passed **17/17 tests**.

The same Runtime workflow passed the runtime smoke tests, Dynamic Rules browser acceptance, admin-ajax HTTP, MyISAM Price Storage, MCP Adapter HTTP, deactivation/reactivation and no-WooCommerce activation checks.

**Boundary:** the assertion is limited to Dashboard notice/menu, Plugins screen and requests observed on those screens. It does not establish absence of all Core references on every admin page or replace local Herd/manual acceptance.


## CRM Hub — browser acceptance for tabs, notes, files and approval — Runtime CI #638 / Static CI #1526 (2026-12-07)

**CI:** Runtime [47881841493](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47881841493) — SUCCESS; Static [47881841371](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47881841371) — SUCCESS. Both ran against tested commit `89bd2b13cf7dab3de4e46ede6987777ed64652cd`.

Added isolated CRM Hub browser fixtures and Playwright acceptance for the customer profile:

- CRM Hub tabs switch and activate the corresponding pane.
- Customer notes are saved through AJAX and read back after reload.
- A fixture attachment is selected in the WordPress Media Library, associated with the customer, and verified in the Files tab after profile reload.
- The download action returns a successful response containing the expected file URL.
- The remove action returns success and removes the customer-file row/association.
- The pending fixture customer is approved through the registration approval UI.

The complete browser suite passes **20/20 tests**. The Runtime workflow also passes Dynamic Rules admin-ajax HTTP (valid/invalid nonce, list, ordering, create/update, status toggles, bulk actions and deletion), Price Storage with MyISAM postmeta, MCP Adapter HTTP transport, deactivation/reactivation and activation without WooCommerce.

An earlier test attempt tried to read the upload AJAX response body after the JavaScript success callback had already initiated a profile reload. The final test asserts the HTTP response and then verifies persisted file association after navigation; it no longer reads an invalidated response body. No production-code change was required for this correction.

**Boundary:** these are automated disposable-CI checks. Local Herd, production file-storage/security review, broader permission edge cases and third-party compatibility remain **NOT TESTED**.


## Customer Pricing — duplicate variation lines and Sum Up Variations — Runtime CI #639 / Static CI #1532 (2026-12-07)

**CI:** Runtime [47883825742](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47883825742) — SUCCESS; Static [47883825784](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47883825784) — SUCCESS. Both ran against tested commit `96ad5d96213003b1c739f4abb3900e67cfb444c1`.

Extended `tests/runtime/wp-smoke.php` with an actual price-result assertion using a disposable variable product, two variations and an individual tier on variation A (quantity 5, price 42.50). The cart contains two separate variation-A lines (2 + 2) and one sibling variation-B line (1).

- With `b2bking_tiered_sum_up_variations=no`, the target variation remains at quantity 4 and price 100.00; the sibling variation is not counted.
- With `b2bking_tiered_sum_up_variations=yes`, the total quantity reaches 5 and variation A receives the 42.50 tier.
- Existing companion coverage checks parent-product line aggregation and confirms that `b2bking_cart_item_quantity_tiers` receives the expected variation and parent product IDs.

The new runtime assertions pass. The full browser suite passes **20/20 tests**, and the complete Runtime workflow also passes Dynamic Rules admin-ajax HTTP, MyISAM Price Storage, MCP Adapter HTTP, deactivation/reactivation and activation without WooCommerce. Static validation passes.

**Boundary:** this validates individual Customer Pricing tier application in a disposable runtime. It does not close the separate group/B2C tier calculation and frontend display scenarios, hover-table consistency, broad attribute combinations or local Herd acceptance. No production code was changed.


## CRM Hub — exact multiple-option ID matching — Runtime CI #642 / Static CI #642 (2026-12-07)

**CI:** Runtime [47890647024](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47890647024) — SUCCESS; Static [47890646817](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47890646817) — SUCCESS. Tested commit: `dcfaae8f705f4456ac989de2dedeb7ec5b03ae57`.

Changed CRM Hub multiple-option targeting from substring-based `LIKE` checks to delimiter-aware `REGEXP` checks. Runtime regression fixtures verify that exact user/group tokens match while a longer identifier with the same prefix does not. Registered audience tokens are also checked as complete entries. The test fixtures are removed after the assertion.

**Boundary:** this proves the listed exact-token and prefix-collision scenarios in disposable WordPress/WooCommerce CI. It is not a full audit or migration of legacy stored option values and does not cover every production database/version combination.


## Customer Pricing — CRM Save All, persistence and clear — Runtime CI #49661958231 / Static CI #49661958174 (2026-12-15)

**CI:** Runtime [49661958231](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49661958231) — SUCCESS on PHP 8.2 and 8.5; Static [49661958174](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49661958174) — SUCCESS on PHP 8.2, 8.3, 8.4 and 8.5. Tested commit: `7314a46ef8802adf2af7a05d18bf51f8c4628830`.

Added disposable CRM Hub product fixtures and a Playwright scenario that:

- opens the customer's Pricing tab and confirms both fixture products are listed;
- changes two individual regular prices and saves them together through Save All;
- reloads the profile, reopens Pricing and verifies both values persisted;
- clears one individual price, verifies the row disappears, reloads again and confirms the cleared price remains absent while the other price is preserved.

The complete browser suite passed **36/36 tests** on both PHP versions. Runtime checks also passed WordPress/WooCommerce smoke tests, Dynamic Rules admin-ajax, MyISAM Price Storage, MCP Adapter HTTP transport and plugin reactivation. Static validation passed on all four PHP versions.

An initial test attempt exposed two test-environment issues: after profile reload the CRM Hub defaults to Overview, so the Pricing tab must be reopened; and the floating Ubuntu runner image returned HTTP 403 while installing Chromium dependencies. The test now explicitly reopens Pricing, and Runtime CI is pinned to Ubuntu 24.04. No production pricing logic was changed in this package.

**Boundary:** this verifies the CRM editor's Save All and clear lifecycle in disposable CI. Local Herd, live-store acceptance, third-party admin compatibility and production data migration remain **NOT TESTED**.


## Customer Pricing — B2B group and B2C percentage tiers — Runtime CI #49665286840 / Static CI #49665286845 (2026-12-15)

**Test commit:** `7aa2267a29ff6fb05cf9d57bb8e0fe08c89b5ec1`.
**Test file:** `tests/runtime/wp-smoke.php`.

Added a disposable WooCommerce product and isolated cart/user fixtures to verify percentage-based quantity tiers for both audiences:

- B2B group: regular group price 80.00, 25% tier at quantity 5; expected and actual calculated price **60.00**.
- B2C: regular product price 100.00, 10% tier at quantity 5; expected and actual calculated price **90.00**.

The assertions capture and verify the actual return value from `B2bking_Public::b2bking_tiered_pricing_fixed_price()`. The test restores the cart, current user, global pricing data and option, then deletes the temporary product.

**Validation status:** Runtime CI [#49665286840](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49665286840) passed on PHP 8.2 and 8.5; Static CI [#49665286845](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49665286845) passed on PHP 8.2, 8.3, 8.4 and 8.5. The complete Playwright browser suite passed 36/36 on the PHP 8.5 runtime job. No production pricing code changed in this package.

**Boundary:** this verifies the percentage-tier calculation at quantity 5 for one B2B group and B2C customer in disposable runtime fixtures. Other thresholds, sale-price bases, individual customer percentage tiers, variation tiers and live-store/local Herd behavior remain separate coverage items.


## Customer Pricing — B2B group sale-price base in variation tier table — Runtime CI #49668557217 / Static CI #49668557128 (2026-12-15)

**Production fix commit:** `8c7f842c67d0b51195883408c424d81cd0673bc6`.
**Variation regression-test commit:** `4ffa62adb59e3a17b73544921412e77cdfc16901`.
**Test file:** `tests/runtime/wp-smoke.php`.

Added a disposable variable-product variation fixture to verify the frontend tier-table discount percentage when a B2B group has both a regular price and a sale price:

- Group regular price: 80.00.
- Group sale price: 70.00.
- Quantity-tier discount: 25%.
- Expected table percentage: **25%**, calculated from the group sale-price base; the incorrect regular-price comparison would show approximately 34%.

The test calls the variation tier-table method, checks the rendered availability HTML for `25%` and rejects `34%`, then removes the temporary variation and restores the post/query context. The production change makes the sale-price reference default account for a B2B group sale price in both simple-product and variation tier tables, while retaining the existing filter.

**Validation:** Runtime CI [#49668557217](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49668557217) — SUCCESS on PHP 8.2 and 8.5. Static CI [#49668557128](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49668557128) — SUCCESS on PHP 8.2, 8.3, 8.4 and 8.5.

**Boundary:** this covers the specified group sale-price percentage display for a simple product and a variation in disposable CI. Individual customer sale-price combinations, other tier thresholds, third-party price filters and local Herd/live-store acceptance remain separate coverage items / **NOT TESTED**.


## Customer Pricing — individual sale-price base in simple and variation tier tables (2026-12-15)

**Production fix commit:** `6b83a8c0d34a54ccb1c596108010ff7978cd3638`.
**Simple-product regression-test commit:** `5b9c7a13e40aa406638409b85a03e3f78ae7eb97`.
**Variation regression-test commit:** `951c5997d37aee925d8d391b2f5def167ffb7824`.
**Test file:** `tests/runtime/wp-smoke.php`.

The percentage discount shown in the tier table now uses the individual customer's sale price when configured, even if the underlying WooCommerce product or variation is not itself on sale. Added disposable simple-product and variation fixtures with individual regular price 80.00, individual sale price 70.00 and a 25% tier at quantity 5. Both rendered tables must show **25%**, not approximately 34% calculated from the regular individual price. The variation test invokes `b2bking_show_tiered_pricing_table_variation()`; both fixtures clean up their temporary individual-price metadata.

**Validation:** Runtime CI [#49670481065](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49670481065) passed on PHP 8.2 and 8.5; Runtime CI including the variation regression [#49671882032](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49671882032) passed on PHP 8.2 and 8.5. Static CI [#49670480972](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49670480972) and [#49671881929](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49671881929) passed on PHP 8.2, 8.3, 8.4 and 8.5.

**Boundary:** this verifies the discount percentage displayed for one individual regular/sale price pair and one quantity threshold on simple and variation products in disposable CI. It does not establish all threshold combinations, interactions with third-party price filters, live-store behavior or local Herd acceptance; those remain **NOT TESTED**.


## Customer Pricing — individual sale-only price in simple and variation tier tables (2026-12-16)

**Test commit:** `5c0067896976e93531dfb6f4fc229ce8f1a514fc`.
**Test file:** `tests/runtime/wp-smoke.php`.

Extended the individual sale-price tier-table coverage for the case where an individual sale price is configured but the individual regular-price metadata is absent. Separate disposable fixtures verify this for a simple product and a variation. Both rendered tables must display the configured 25% quantity discount rather than calculate the percentage from the product's default price. The fixture removes the individual regular-price metadata before rendering and restores/cleans up temporary metadata and variation state afterward.

**Validation:** Runtime CI [#49748247034](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49748247034) — SUCCESS on PHP 8.2 and 8.5. Static CI [#49748247116](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49748247116) — SUCCESS on PHP 8.2, 8.3, 8.4 and 8.5. No production-code change was made in this package.

**Boundary:** this verifies the sale-only fallback for the specified simple-product and variation tier-table scenarios in disposable CI. Local Herd, live-store behavior and other price-filter combinations remain **NOT TESTED**.


## Customer Pricing — percentage tiers use group and individual sale prices in the cart (2026-12-16)

**Test commit:** `c9d15cc4a42d17a33b8c1e51685c22365a177f64`.
**Test file:** `tests/runtime/wp-smoke.php`.

Added two runtime assertions for the final unit price returned by the actual tier-pricing callback, in addition to the previously covered displayed tier-table percentage:

- B2B group sale price 70.00 with a 25% quantity tier at quantity 5 must return **52.50**.
- Individual customer sale price 70.00 with a 25% quantity tier at quantity 5 must return **52.50**.

Both fixtures use a group/individual regular price of 80.00 and a standard WooCommerce product price of 100.00, so the assertion distinguishes the configured sale-price base from both possible regular-price fallbacks.

**Validation:** Runtime CI [#49778145319](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49778145319) — SUCCESS on PHP 8.2 and 8.5 (successful second attempt; both runtime smoke and browser acceptance passed). Static CI [#49778145276](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49778145276) — SUCCESS on PHP 8.2, 8.3, 8.4 and 8.5.

**Boundary:** this confirms the group and individual sale-price calculations for the configured 70.00 base, 25% tier and quantity 5 in disposable runtime fixtures. Other sale-price/tier combinations, third-party price filters and local Herd/live-store acceptance remain **NOT TESTED**.


## WooCommerce Blocks — variation cart-item quantity metadata without undefined parent variable (2026-12-16)

**Production fix commit:** `946a6ffc95aaa68f1c93a9b942a2647ea947e8b3`.
**Regression-test commit:** `748aa34ca58cc99a8d54a38838584f164158c94e`.
**Source file:** `includes/class-b2bking.php`.
**Test file:** `tests/runtime/wp-smoke.php`.

When WooCommerce builds cart-item data for a variation, `add_custom_cart_item_data()` now resolves the parent product from the supplied parent `$product_id` before calling the variation-specific min/max quantity helper. The variation-specific branch runs only when both the variation and parent product objects were loaded; this removes the previous reference to an undefined `$parent_product`.

The runtime regression invokes the actual `B2bking` plugin instance's cart-item-data method with a disposable variation and empty test cart. It temporarily disables Dynamic Rules calculations so the fixture isolates the parent-product argument, captures PHP warnings, and asserts that no warning mentioning `$parent_product` occurs and an array of cart-item data is returned. The test restores the error handler, filter and cart afterward.

**Validation:** Full Runtime CI [#49779683664](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49779683664) passed on PHP 8.2 and 8.5. For the explicit regression-test commit, full Runtime CI [#49780401080](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49780401080) also passed on PHP 8.2 and 8.5, including browser acceptance. Static CI [#49780401176](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49780401176) passed on PHP 8.2, 8.3, 8.4 and 8.5.

**Boundary:** this covers the variation cart-item-data callback and the previously undefined parent variable in disposable WordPress/WooCommerce CI. Other Blocks quantity behaviors and local Herd/live-store acceptance remain separate / **NOT TESTED**.


## Customer Pricing — sale-based percentage tier prices in variation carts (2026-12-16)

**Test commit:** `7f8767e10e984fbae5ae6828b28c66662c64657c`.
**Test file:** `tests/runtime/wp-smoke.php`.

Extended cart-price assertions from simple products to a disposable WooCommerce variation. With a 70.00 sale-price base and a 25% tier at quantity 5, the actual unit-price callback must return **52.50** for all three cases:

- B2B group sale price, with the group regular price at 80.00.
- Individual customer sale price, with the individual regular price at 80.00.
- Individual sale price only, with no individual regular-price metadata.

The tests call `B2bking_Public::b2bking_tiered_pricing_fixed_price()` with a cart containing the selected variation and quantity 5. They therefore verify the calculated cart price, not only the percentage rendered in the tier table.

**Validation:** Runtime CI [#49781256096](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49781256096) — SUCCESS on PHP 8.2 and 8.5, including browser acceptance. Static CI [#49781255935](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49781255935) — SUCCESS on PHP 8.2, 8.3, 8.4 and 8.5.

**Boundary:** this confirms the three stated sale-price calculations for one variation, threshold and discount in disposable CI. Other price-filter combinations and local Herd/live-store acceptance remain **NOT TESTED**.


## Dynamic Rules — queue list reloads when search/filter changes during an active request (2026-12-16)

**Production fix commit:** `4dead85fd84b947ff5d2d072b3998098f0d796df`.
**Lifecycle regression-test commit:** `d70dfb807fe2108150876079f7b4e24ba96b3b28`.
**Deterministic browser-test commit:** `04cc12c0e9f167adfc3f71b2fd79cb234292abe9`.
**Files:** `modules/dynamic-rules/admin/assets/js/dynamic-rules-pro.js`, `tests/js/dynamic-rules-list-lifecycle.test.js`, `tests/browser/dynamic-rules.spec.cjs`.

The list loader previously returned immediately when `isLoading` was true. A search or filter change arriving while an earlier list request was in flight could therefore be dropped, leaving the old list visible and causing the browser search to wait for a response that was never sent.

The manager now records one pending reload when `loadRules()` is called during an active request. The active request's success/error callbacks do not apply stale list data while a newer reload is queued. Its `complete` callback releases the current request and performs one reload using the latest search/filter input values. Page cleanup resets the pending flag so it cannot leak into a later admin page.

Added source-level lifecycle assertions and a deterministic Playwright reproduction: the test deliberately holds an empty-search AJAX request, enters a new search term while that request is active, verifies that a reload is queued, releases the old request and confirms that a second AJAX request with the new search term completes and displays the matching rule.

**Validation:** Static CI [#49782543851](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49782543851) — SUCCESS on PHP 8.2, 8.3, 8.4 and 8.5. Full Runtime CI [#49782543733](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49782543733) — SUCCESS on PHP 8.2 and 8.5, including the delayed-request browser regression, Dynamic Rules HTTP, Price Storage MyISAM, MCP Adapter HTTP transport, plugin reactivation and activation without WooCommerce.

**Boundary:** this verifies that a queued list refresh is sent after the older request completes for the tested search flow. Other filter combinations and local Herd/live-admin acceptance remain **NOT TESTED**.


## Dynamic Rules — cancel stale loading and entrance-animation timers when a new load starts (2026-12-16)

**Production fix commit:** `cb643f295f0ab9e0ff308cebf204018f111f3313`.
**Regression-test commit:** `da77321be280664bac84237ad28f2cc497c954cc`.
**Files:** `modules/dynamic-rules/admin/assets/js/dynamic-rules-pro.js`, `tests/js/dynamic-rules-list-lifecycle.test.js`.

Two callbacks from a previous list result could overlap a later request: a deferred `hideLoading()` callback could hide the new loading UI, and an uncompleted entrance-animation timer could apply its animation to cards rendered by a subsequent result.

`showLoading()` now cancels both the previous page-owned `loadingTimeout` and `animationTimeout`, clears their references, and only then records the start time of the new loading cycle. The lifecycle regression verifies that both timers are cancelled and reset before the next cycle starts.

**Validation:** Static CI [#49786938510](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49786938510) — SUCCESS on PHP 8.2, 8.3, 8.4 and 8.5. Full Runtime CI [#49787176297](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49787176297) — SUCCESS on PHP 8.2 and 8.5, including browser acceptance and all runtime integration checks.

**Boundary:** this covers cancellation of prior loading and entrance-animation timers when a new Dynamic Rules loading cycle starts. Other overlapping UI animations and local Herd/live-admin behavior remain **NOT TESTED**.


## Dynamic Rules — guard preference storage and validate saved values (2026-12-16)

**Production fix commit:** `01b1d6ed4aa46a666f98aa828e004763bfc9dff7`.
**Regression-test commit:** `dcbef3416f3fa5601a82b68a97ecc91488319a8e`.
**Files:** `modules/dynamic-rules/admin/assets/js/dynamic-rules-pro.js`, `tests/js/dynamic-rules-list-lifecycle.test.js`.

Dynamic Rules previously accessed `localStorage` directly when loading and saving the selected view, filter visibility and page size. A browser that blocks storage access could throw during page initialization or a user interaction. Saved values were also trusted without checking that they matched the available interface options.

Added guarded `getStoredPreference()` and `setStoredPreference()` helpers. Storage read/write exceptions now fall back safely without interrupting the admin UI. The saved view is restricted to `grid` or `list`; saved page sizes are accepted only when they are one of the actual options: 20, 50 or 100.

The regression test executes the actual preference methods in an isolated VM with a `localStorage` getter that throws, confirms safe fallbacks and no uncaught exception, then tests normal storage reads/writes and rejects an unknown view and unsupported page size.

**Validation:** Static CI [#49787545476](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49787545476) — SUCCESS on PHP 8.2, 8.3, 8.4 and 8.5. Full Runtime CI [#49787176297](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49787176297) — SUCCESS on PHP 8.2 and 8.5, including browser acceptance and all runtime integration checks.

**Boundary:** this verifies the guarded preference helpers and allowed values in isolated JS tests and the full Dynamic Rules browser/runtime CI. Local Herd/live-admin acceptance remains **NOT TESTED**.


## Group Rules Pro — guard preference storage and validate persisted values (2026-12-16)

**Production fix commit:** `e0b9afa4e6b4896a5f15ed07aa2ba18f861dc21b`.
**Regression-test commit:** `bce139145793fc3b0863c83fcf7a701afaaeed93`.
**Files:** `modules/group-rules/admin/assets/js/group-rules-pro.js`, `tests/js/group-rules-preference-storage.test.js`.

Group Rules Pro used direct `localStorage` reads/writes for saved view, filter visibility and page size. A browser that blocks storage access could interrupt initialization or a preference interaction, and malformed saved page sizes were accepted without validation.

Added guarded `getStoredPreference()` and `setStoredPreference()` helpers. Storage failures now return safe defaults and do not interrupt the admin UI. The stored view is restricted to `grid` / `list`, and page size to the actual choices 20, 50 and 100.

The regression test executes the actual class methods in an isolated VM with a throwing `localStorage` accessor. It verifies fallback behavior, successful normal persistence, and rejection of invalid view/page-size values.

**Validation:** Static CI [#49788501790](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49788501790) — SUCCESS on PHP 8.2, 8.3, 8.4 and 8.5. Full Runtime CI [#49788467563](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49788467563) — SUCCESS on PHP 8.2 and 8.5, including browser acceptance and full runtime integration checks.

**Boundary:** this covers the Group Rules Pro preference methods and browser/runtime integration in disposable CI. Local Herd/live-admin acceptance remains **NOT TESTED**.


## Group Rules Pro — queue a list refresh when filters change during an active request (2026-12-16)

**Production fix commit:** `8a68daf869e77e2e324bb5c2a50c004389940d68`.
**Regression-test commit:** `f3eca57156754f9298af701bfde16a03bbb0c75a`.
**Files:** `modules/group-rules/admin/assets/js/group-rules-pro.js`, `tests/js/group-rules-list-lifecycle.test.js`.

Group Rules Pro previously returned immediately when a list request was already running. A search or filter change made during that request could be lost, leaving stale results on screen. The manager now sets a single pending-refresh flag, ignores the older request's success/error result while a newer refresh is pending, and starts one new request from the completion handler using the latest search and filter values. Page cleanup resets the flag.

The regression test executes the actual `loadRules()` method in an isolated VM with a controllable AJAX stub. It verifies that the second call is queued rather than sent immediately, the first response does not replace current results, exactly one follow-up request starts after completion with the latest search term, and the second response updates the list.

**Validation:** Runtime CI [#49789381342](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49789381342) — SUCCESS on PHP 8.2 and 8.5. Static CI [#49789449053](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49789449053) — SUCCESS on PHP 8.2, 8.3, 8.4 and 8.5.

**Boundary:** this covers one queued list refresh for a changed search term through the real list-loader method. Other filter combinations and local Herd/live-admin acceptance remain **NOT TESTED**.


## Group Rules Pro — cancel stale loading and entrance-animation timers (2026-12-16)

**Production fix commit:** `9582962a4fefb587624445ce9fc3d13689faeb1a`.
**Regression-test commit:** `59470e48724137f83e7defe9a0817ebf92241be4`.
**Files:** `modules/group-rules/admin/assets/js/group-rules-pro.js`, `tests/js/group-rules-list-lifecycle.test.js`.

Starting a new Group Rules loading cycle now cancels the previous result's deferred loading-hide callback and entrance-animation callback before recording the new cycle's start time. This prevents callbacks owned by an older list result from changing the interface during a newer load.

The lifecycle regression extracts the actual `showLoading()` method and asserts both timer cancellations and reference resets occur before the new loading cycle starts.

**Validation:** Runtime CI [#49789869101](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49789869101) — SUCCESS on PHP 8.2 and 8.5. Static CI [#49789868978](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49789868978) — SUCCESS on PHP 8.2, 8.3, 8.4 and 8.5. The explicit timer-regression test also passed in Static CI [#49862267254](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49862267254) on PHP 8.2, 8.3, 8.4 and 8.5.

**Boundary:** this verifies the order of cancellation operations in the actual loading method and the production fix in disposable CI. Local Herd/live-admin acceptance remains **NOT TESTED**.


## Group Rules Pro — invalidate both owners' caches when an order is reassigned (2026-12-29)

**Regression-test commit:** `000aed9c84fbf1b83b9182e0db0428f866519856`.
**File:** `tests/runtime/wp-smoke.php`.

The runtime smoke suite now creates an order for one customer, seeds stale order-index metadata and tracked spent-total transients for the old and new customers, changes the order owner using the WooCommerce order object, and verifies both customers' Group Rules caches are invalidated. This covers the previous-owner capture and post-save invalidation path; it does not change production code.

**Validation:** Static CI [#52506607980](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52506607980) passed on PHP 8.2–8.5. The WordPress runtime smoke step in [#52506608021](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52506608021) passed on PHP 8.2 and 8.5. The overall runtime workflow remains in the Dynamic Rules browser-acceptance step; its final result is pending.

**Remaining boundary:** explicit separate HPOS-enabled and legacy CPT runtime matrix, order trash/restore/delete invalidation, and local Herd/live-admin acceptance remain **NOT TESTED**.


## 2026-12-30 — CodeMatrix method naming passes 1–2

Post-rename CI validation on the active `main` branch:

| Change set | Static checks | Runtime PHP 8.2 + 8.5 | Legacy/HPOS PHP 8.2 + 8.5 |
|---|---|---|---|
| Pass 1 — three Admin post-type registration methods | `52646684248` SUCCESS | `52646684292` SUCCESS | covered by later run below |
| Pass 2 — three remaining Admin post-type registration methods | `52647981380` SUCCESS | `52647981453` SUCCESS | `52647981500` SUCCESS (all four jobs) |

Both runtime runs include the persistent Redis Group Rules test. The pass 2 storage run completed all four combinations: Legacy PHP 8.2, Legacy PHP 8.5, HPOS PHP 8.2, HPOS PHP 8.5.

The temporary callback diagnostics used to locate a stale Public callback were removed from the workflow before the clean pass 1 run. Local Herd remains NOT TESTED.


## 2026-12-30 — CodeMatrix B2B naming pass 3

Pass 3 renamed three Global Helper methods and updated all discovered consumers in seven PHP files. Two JavaScript source-boundary assertions were updated to the new `clear_rules_caches` name.

| Validation | Run | Result |
|---|---:|---|
| Static checks (after test updates) | `52650255427` | SUCCESS |
| Runtime PHP 8.2 + 8.5 | `52649854272` | SUCCESS |
| Legacy/HPOS PHP 8.2 + 8.5 | `52649854287` | SUCCESS — all four jobs |

The runtime workflow includes the Redis-backed Group Rules integration test. Local Herd remains NOT TESTED.


## 2026-12-30 — CodeMatrix B2B naming pass 4

Five custom-role Admin metabox/columns methods were renamed in `admin/class-b2king-admin.php`; all old names were verified absent from that file. The metabox security JS test was updated to the new `save_custom_role_metaboxes` name.

| Validation | Run | Result |
|---|---:|---|
| Static checks | `52651573570` | SUCCESS |
| Runtime PHP 8.2 + 8.5 | `52651533654` | SUCCESS |
| Legacy/HPOS PHP 8.2 + 8.5 | `52651533596` | SUCCESS — all four jobs |

Local Herd remains NOT TESTED.
