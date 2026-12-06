# Test coverage audit — completed implementation

**Audit date:** 2026-12-05  
**Branch:** `main`  
**Scope:** implementation already present in the unified Core + PRO plugin, including the recent hardening work. This is a coverage audit, not a claim of full product acceptance.

## Verified automated baseline

Latest code/test commit with Dynamic Rules quantity, variation-scope, duplicate-line regular/multi-select/category/tag discounts, fixed-price parent/variation/multiple-options, and Required Multiple duplicate-line/operator-boundary regressions: `3484a4a789d1797cf1155bf7f668ffa0277f6188`.

- Static CI: [47596744466](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47596744466) — success; PHP lint, 92 standalone validation assertions, JavaScript/JSX parsing and JSON validation all passed.
- WordPress/WooCommerce runtime CI: [47596744437](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47596744437) — 331 PASS assertions and zero FAIL assertions; activation, runtime smoke, MyISAM Price Storage, MCP Adapter transport and reactivation steps passed.
- Existing coverage also includes Shopify REST route permissions and pagination, Abilities API registration/authorization, MCP capability and customer resolution, category visibility persistence, role synchronization, customer-price identity handling, Price Storage migration/restore fault injection and concurrent updates, Dynamic Rules fixed price/unpurchasable/cart discount/BOGO, payment/rate restrictions, group assignment propagation, and plugin reactivation. See `docs/TESTING.md` for the exact boundaries of each suite.

## Coverage added for completed quantity changes

The runtime suite now exercises:

- Dynamic maximum quantity on add-to-cart: exact limit accepted, above-limit rejected, explicit zero maximum blocks purchase.
- Classic cart updates and Store API quantity callbacks: exact aggregate limit accepted and over-limit rejected across duplicate cart lines; unrelated product quantity excluded.
- Product-level min/max/step metadata helpers: valid fractional values preserved; malformed, negative and non-finite stored values rejected.
- Dynamic quantity input: fractional minimum and maximum survive without integer truncation.
- Required Multiple modulo: exact/inexact fractional multiples and invalid zero, infinite and non-scalar inputs.
- Shared Applicable Products Total Quantity condition evaluator: multi-product and duplicate-line aggregation, free/unrelated line exclusion, threshold boundaries, malformed conditions/scope fail-closed behavior, disabled evaluator and missing-cart behavior. Parent Applies To includes parent and child-variation cart lines; variation-specific Applies To aggregates duplicate lines for the selected variation and excludes sibling variations/unrelated products. Cache invalidation now also covers changes to Applies To and multi-select selector metadata. Product-specific Dynamic Rules discounts are covered for duplicate target cart lines, unrelated-product subtotal exclusion and exact-threshold rejection. Simple-product fixed-price rules are covered on the default price-filter path for duplicate target lines and unrelated simple-product exclusion. Parent-variable and variation-specific fixed-price rules are covered for parent aggregation, selected-variation duplicate lines, and sibling-variation exclusion. Multiple-options fixed-price rules are covered per selected product, including duplicate-line aggregation and rejection for another selected product below threshold. Multi-select cart discounts are covered for duplicate-line aggregation and per-product threshold isolation. Category and tag discount scopes are covered for duplicate-line aggregation, scoped quantity/value totals and unrelated-product exclusion. Required Multiple multi-product rules are covered for duplicate target-product lines and unrelated-product exclusion. Variation-specific rules are covered for matching variation IDs, summing duplicate lines of the selected variation, and excluding sibling variations.

These are direct WordPress/WooCommerce runtime assertions. Parent-versus-variation Applies To matching and duplicate-line aggregation for the shared condition evaluator are now covered. They do not establish Required Multiple/Minimum Order variation end-to-end behavior, browser form behavior, a network-level Store API request, or the actual product-editor save flow.

## Completed implementation with remaining automated coverage gaps

### Dynamic Rules and quantity handling

The following completed source changes still need dedicated runtime regression scenarios:

1. Duplicate cart lines in cart-discount conditions (`product_quantity`, regular and multiple-product rules), including verifying that discounts affect the correct cart line only. The regular product-specific path is covered for duplicate-line aggregation and unrelated-product exclusion. The multi-select cart-discount path is now covered for per-product duplicate-line aggregation, exact-threshold behavior and exclusion of another selected product below threshold plus unrelated products. Category/tag discount scopes are now covered for duplicate-line aggregation and unrelated-product exclusion; greater/smaller operator boundaries remain NOT TESTED.
2. Fixed-price quantity conditions across duplicate cart lines: simple-product matching, variable-parent aggregation, variation-specific matching and multiple-options per-product matching are now covered, including unrelated-product and sibling-variation exclusion. Category/tag fixed-price scopes and additional operator boundaries remain NOT TESTED.
3. Required Multiple and Minimum Order `product_quantity` conditions across duplicate cart lines; greater/equal/smaller boundaries, unrelated products, category/tag scopes, and variations. Required Multiple multi-product Applies To now has runtime coverage for duplicate simple-product lines, and variation-specific matching is covered for duplicate selected-variation lines with sibling exclusion. Required Multiple simple-product greater/smaller strict boundaries are also covered (greater 4 passes, greater 5 fails, smaller 6 passes, smaller 5 fails). An additional isolated runtime fixture revalidates multi-product Applies To with two duplicate selected-product lines (2 + 3), an unrelated line (10), exact equality at 5 and configured step 4. Required Multiple category/tag scopes have disposable runtime coverage (matching category/tag products quantity 2 + 3, unrelated quantity 10, threshold 5 pass and threshold 6 reject); assertions passed in WordPress/WooCommerce runtime run #268. Minimum Order now has a disposable cart-total quantity boundary fixture (duplicate lines 2 + 3, minimum 6 rejects and exact minimum 5 accepts) in commit `ae1ce5bd5228619f7ee37e362a849d32cb30c049`; **Runtime assertions passed in CI run #267, but the overall job failed immediately afterward when the smoke test redeclared the already-loaded `B2bking_Price_Storage` class.** The test now guards both Price Storage class includes in commit `2a37986b824b7753f9c8c9f43d94ed05fcca6f23`; rerun is pending, so full runtime job is not yet green. Product/category/tag Minimum Order scopes have new disposable runtime assertions in commit `24727c14a6e933e5f913c006871417fe89320665` (one product assigned to all three scopes, quantity 5 rejects minimum 6 and accepts exact minimum 5); **Initial CI run #269 exposed a test-fixture issue**: the isolated cart was populated before being assigned to `WC()->cart`, leaving product data null in the scoped evaluator. The fixture now assigns the cart before adding products in commit `d403239d66b83a9bb825cb161dbbe8edd4d67536`; corrected CI is pending. Other consumers' operator boundary matrices remain NOT TESTED.
4. Required Multiple variation-specific matching, including AJAX add-to-cart and the `b2bking_ajax_qty_variable_variation_separately` behavior. Variation-ID matching, duplicate selected-variation lines and sibling exclusion are now covered by runtime tests. AJAX variation add-to-cart and the `b2bking_ajax_qty_variable_variation_separately` behavior remain NOT TESTED.
5. Min/max quantity fields with duplicate cart lines: simple product, variable parent, same variation in multiple lines, distinct variations, and `b2bking_adjust_minmaxstep_qty_already_in_cart` on/off.
6. Single-product Discount Sale Price, dynamic price display, cart-item price display and sale badge conditions using duplicate cart lines; verify `product_quantity` aggregation and first-matching-line `product_value` behavior.
7. Product-editor save callback for min/max/step now has a disposable runtime fixture in commit `8dcb48393f4610ee2412a0bbe9970227f58bb27a`: fractional and zero values, empty clearing, omitted-field preservation, and rejection of arrays, negative, malformed and non-finite values. **CI is pending for this test commit; do not count it as PASS yet.**
8. PRO Required Multiple rule save now validates a finite positive integer/fractional step and preserves existing metadata for empty, non-numeric, zero, negative, non-finite and array inputs. Runtime coverage was added in commit `6d2107d994ddd87274dbfe6601e6e5e5194b7039`; CI is pending.
9. Floating-point min/max alignment boundaries: exact multiples, values just below/above a step boundary, tiny positive steps and very large ratios.
10. Variation quantity tests for inherited parent minimum, fractional minimum/step, zero maximum, and classic/Store API cart updates.

### Customer Pricing

The source hardening and selected regression tests do not yet constitute storefront acceptance. Remaining dedicated runtime tests include:

- Individual regular-only tiers are covered for simple product (threshold reached and below threshold) and variation (threshold reached) in Runtime CI #316. Sale-only tiers are covered for simple product (threshold reached and below threshold), and regular+sale tiers are covered for variation at threshold in Runtime CI #318. Remaining combinations: sale-only variation, regular+sale simple product and Price Storage integration.
- Individual tiers versus group/B2C fallback and `Sum Up Variations` on/off; duplicate lines of one variation now verify aggregation and per-line price assignment, while sibling variations are excluded or included according to the setting.
- Cart composition changes where product/variation identity changes but quantity does not; removal/addition with the same quantity; unchanged-cart duplicate recalculation guard. Runtime CI #302 passed the regression that changes the variation ID on the same cart-line key while keeping quantity at 5 and verifies that the distinct tier price is recalculated. Runtime CI #304 passed a second scenario that removes variation A and adds variation B under a new key while preserving total quantity 5. Runtime CI #305 passed the unchanged-cart guard regression.
- Cart-item tier labels matching the actual calculated price.
- Frontend localized tier quantities: duplicate variation lines, sibling isolation, and Sum Up Variations aggregation now have dedicated runtime assertions; initial runtime exposed a fixture option-state issue, corrected in the follow-up commit.
- Cart-item display callback preserves the already-calculated price when an individual customer tier applies; Runtime CI #307 passed.
- Percentage tiers and sale-reference settings for active price under range; basic individual-tier/fixed-price/fallback behavior for simple and variable products now has runtime coverage.
- Dynamic Rules fixed-price/discount precedence over individual tiers and existing Sale Price.
- CSV import/export and bulk WooCommerce importer behavior. Do not run these against real customer data or overwrite live prices; use disposable fixtures and explicit test permission.

### Group Rules

The source fixes are not yet backed by a complete runtime suite. Add isolated WordPress tests for:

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
- User profile admin asset scope after the DataTables/Chartist refinement; verify required CRM assets load and unrelated dashboard assets do not.
- WPML product/variation metadata synchronization in a real WPML/WCML test matrix.
- Registration custom-field persistence through submission and approval, including billing-linked fields.
- Customer Pricing editing, tiers save/delete, CSV import/export and storefront application.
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

1. Customer Pricing: cart-item tier labels and actual browser hover/table rendering; separately verify save/delete/import/export on the disposable stand. Active-price-under-range simple/variation callbacks now have runtime coverage.
2. Group Rules: cache invalidation and HPOS/classic storage matrix; browser editor flow. Evaluator, order-status hook, periodic batch and parent/subaccount aggregation already have runtime coverage.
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

Static CI #891 (47618210835) and Runtime CI #316 passed; the complete runtime workflow recorded 420 PASS / 0 FAIL. Individual sale-only and regular+sale tier combinations, variation below-threshold behavior, Price Storage integration and browser cart interaction remain NOT TESTED.


### Customer Pricing price-mode tier matrix — regular-only, sale-only and regular+sale (2026-12-06)

- Runtime CI #316 (47618210861): regular-only simple product at quantity 5 applies tier 42.50; quantity 4 preserves regular 50.00 and does not fall back to group sale; regular-only variation at quantity 5 applies tier 42.50. 420 PASS / 0 FAIL.
- Runtime CI #318 (47618546780): sale-only simple product at quantity 5 applies tier 42.50; quantity 4 applies fixed individual Sale Price 45.00. Regular+Sale variation at quantity 5 applies tier 42.50. 423 PASS / 0 FAIL.
- Static CI #893 (47618546763) — SUCCESS. These runs verify the cart recalculation path and custom-price marker behavior, not browser cart interaction or Price Storage integration. Sale-only variation, regular+sale simple product and Price Storage integration remain NOT TESTED.


### Customer Pricing + Dynamic Rules Fixed Price override (2026-12-06)

Runtime CI #319 (47618955706) passed a combined price-filter assertion. The fixture applies individual Regular Price 50.00 and individual tier 42.50 at quantity 5, confirms Customer Pricing marks the tier result as active, then enables an applicable Dynamic Rules Fixed Price rule of 30.00. The final WooCommerce product price is 30.00, confirming the documented later-filter override. Static CI #895 (47618955671) and Runtime CI #319 passed; 424 PASS / 0 FAIL. Fixed Price + Discount Everywhere overlap remains NOT TESTED.
