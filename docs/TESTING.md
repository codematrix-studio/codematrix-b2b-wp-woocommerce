# Automated checks and test coverage

## Continuous integration

Workflows:

- Static checks: `.github/workflows/php-lint.yml`
- WordPress/WooCommerce runtime smoke: `.github/workflows/wp-runtime-smoke.yml`

Runs on pushes to `main`, pull requests and manual dispatch.

1. **PHP syntax:** runs `php -l` on every tracked `.php` file using PHP 8.2.
2. **Standalone validation tests:** runs `php tests/php/validation-tests.php`.
3. **Tiered pricing helper tests:** runs `node --test tests/js/tiered-pricing-utils.test.js`; covers fractional parsing, range matching, min/step alignment and source/minified script integration.
4. **JavaScript/JSX syntax:** parses every tracked `.js`, `.mjs` and `.cjs` file with esbuild. JSX syntax is enabled for the repository's JavaScript sources.
5. **JSON syntax:** parses every tracked `.json` file.

The PHP validation harness is intentionally standalone and does not boot WordPress or WooCommerce. It covers pure input-validation helpers, selected capability callbacks and isolated customer-pricing, category-visibility and role-synchronization helpers with WordPress stubs. The separate runtime workflow installs a fresh WordPress/WooCommerce site against MySQL and runs integration smoke checks.

## Current standalone tests

`tests/php/validation-tests.php` contains 94 assertions covering:

- Shopify REST shop identifier validation: empty, non-string, markup, surrounding whitespace and length boundaries.
- Shopify product identifier validation: numeric IDs, opaque GraphQL GIDs, omitted values, invalid types, whitespace and length boundaries.
- Shopify pagination: minimum/maximum, digit strings, zero, overflow, malformed, negative, float and boolean inputs.
- MCP numeric ID normalization: positive integers, leading zeroes, zero, negative, decimal, float, boolean and integer overflow.
- MCP customer resolution: exactly one identifier, valid ID/email, blank/null/conflicting identifiers, overflow IDs, whitespace and email values altered by sanitization.
- MCP capability checks: base read/write capabilities, global write kill switch, per-customer edit permissions, product-edit requirement for customer-specific pricing, and user-list capability, WordPress-role promotion requirements, and Shopify REST endpoint access.
- MCP nonnegative IDs and positive ID-list validation/deduplication.
- MCP category visibility grant persistence: all category writes are verified and a simulated term-meta write failure is reported.
- MCP WordPress role synchronization: saved role display name is verified and simulated option-update failure is reported.
- MCP visibility setting initialization: missing category defaults are saved and verified, explicit hidden values are preserved, and simulated term-meta failures are reported.
- MCP customer group propagation verification is covered by static code review and PHP lint only; the standalone harness does not model the WordPress subaccount hierarchy or database write failures.
- Customer pricing regression coverage for ambiguous numeric user_login suffixes: legacy price/tier reads are skipped, canonical writes remain available, and another user's canonical meta is preserved.

The test harness stubs WordPress functions to test pure validators, capability callbacks and isolated customer-pricing, term-meta and role-option persistence helpers. It does not boot WordPress or WooCommerce and does not test real database engines, REST authentication, the Abilities API dispatcher, WooCommerce hooks or storefront pricing.

## Latest verified CI runs

- Latest code/test commit: `a0a5c0c6c735b203588aa8c6a148a1ccfe101f1d`.
- Static CI #895: https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47618955671 — SUCCESS.
- WordPress/WooCommerce Runtime CI #319: https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47618955706 — SUCCESS, 424 PASS assertions and zero FAIL assertions.
- Documentation-only commit `e1167ac7d130b8faeabf341bf2c9bf0374caedce` passed Static CI run https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47619181233. Runtime was not rerun for documentation-only changes.

## What these checks do not prove

A green run proves syntax validity for the checked source files and success of the listed pure validation tests. It does not prove that the plugin activates, that hooks run in the expected order, that permissions are correct in a live WordPress request, or that WooCommerce checkout, pricing, customer workflows and integrations behave correctly.

The WPML visibility persistence change (commit `e8967c96cfeb7511635b3e86091d1cf0d9197b59`) passed CI run 47366158809; WPML runtime remains untested. The category visibility grant fix passed CI run 47369632425; its standalone test simulates term-meta writes with stubs, not a live WordPress database. Pricing rule post verification and group-price meta deletion checks passed CI runs 47369989600 and 47370056552 respectively; these do not simulate failed WordPress post/meta writes. WordPress role synchronization passed CI run 47370484115 with stubbed role/option storage; the real roles API was not booted. Visibility setting initialization passed CI run 47370961690 with stubbed term metadata; no live category/term database was used.

The broader runtime plan remains in `docs/CORE-PRO-RUNTIME-CHECKLIST.md`. The current static MCP abilities and Shopify REST review remains tracked as active work in `docs/CORE-PRO-PROGRESS.md`.


## WordPress/WooCommerce runtime smoke tests

Workflow: `.github/workflows/wp-runtime-smoke.yml`

The workflow runs on relevant source/test changes and can also be started manually. It uses a disposable GitHub Actions MySQL service; it does not require a local Docker installation or use the developer's local site.

Runtime scripts:

- `tests/runtime/wp-smoke.php`: activates the plugin alongside WooCommerce and checks the bootstrap, REST route registration, anonymous and insufficient-capability denial, authorized status access, shop-scoped mappings, optional opaque Shopify product ID filtering, variation mapping inclusion, pagination and malformed-page rejection. It also boots the WordPress Abilities API registry, checks B2BKing category/ability registration, executes the read-only guide ability, and verifies administrator/subscriber permission results. A separate step installs the official MCP Adapter as a disposable CI fixture, exercises the default HTTP server's initialize/session, tools/list, discovery and tools/call flow, creates a B2B group and writes a group price as administrator, writes and verifies category visibility, toggles an allowlisted store setting and restores its original value, toggles a guest payment-method restriction and restores its original option, assigns and removes a customer from a B2B group, verifies propagation to a child and grandchild subaccount, rejects direct group changes to a subaccount, creates/disables/re-enables/trashes a dynamic pricing rule, then invokes WooCommerce's actual available-payment-gateways and package-rates filters as a B2B group member to confirm blocked methods are removed. Pricing checks confirm individual price precedence, B2B group price in the cart subtotal, and a published 10% all-B2B dynamic rule fee; the suite also verifies that a Subscriber's valid write attempt is denied without changing the stored price. The test also sets an individual customer price by email, confirms the value through B2BKing's read helper, and verifies that an unknown positive WordPress user ID is rejected. Dynamic Rules coverage directly exercises add-to-cart, classic cart-update and Store API quantity validators. Tests cover exact maximum acceptance, over-maximum rejection, explicit zero maximum, duplicate cart lines, and an unrelated product line that must not affect the target total. Product-level quantity metadata tests cover valid fractional minimum/maximum/step values, invalid stored metadata, and the quantity-input helper's fractional min/max output. Required Multiple modulo tests cover exact and inexact fractional multiples plus zero, infinite and non-scalar invalid inputs. The shared Applicable Products Total Quantity condition evaluator is tested for multi-product scope aggregation, duplicate lines, exclusion of unrelated/free lines, threshold boundaries, malformed condition metadata, invalid scopes, disabled evaluation and missing cart. Variation scope tests verify that a parent-product rule includes its own cart line and child variations, while a variation-specific rule aggregates duplicate lines for that variation only and excludes sibling variations/unrelated products. A regression also verifies that changing Applies To metadata within one request invalidates the quantity cache. Product-specific Dynamic Rules discounts are tested for quantity aggregation across duplicate cart lines, exclusion of unrelated product subtotal, and exact-threshold rejection. Fixed-price product rules are tested on the default price-filter path with duplicate target lines and unrelated simple-product lines; the regression verifies that a zero WPML original-product ID cannot make every simple cart line match. Required Multiple multi-product rules are tested for quantity aggregation across duplicate target lines and exclusion of unrelated products. Variation-specific Required Multiple rules are tested against variation IDs, aggregate duplicate lines for the selected variation, and exclude sibling variations. Fixed-price rules are tested for variable-parent aggregation, variation-specific aggregation, duplicate lines and sibling-variation exclusion. Multiple-options fixed-price rules are tested per selected product: duplicate lines for one product satisfy its threshold while another selected product and an unrelated product do not. Multi-select cart discounts are tested for duplicate-line aggregation, exact per-product thresholds, selected-product isolation and unrelated-product exclusion. Category and tag multi-select discounts are tested for aggregation across duplicate cart lines, scoped quantity/value totals and exclusion of unrelated products.
- `tests/runtime/wp-reactivation-smoke.php`: after deactivation/reactivation, checks that the plugin remains active, the bootstrap and WooCommerce are loaded, the status route is registered and an administrator can read it. It intentionally does not recreate test users/products from the first smoke pass.

Latest verified CI baseline (2026-12-06):

- Latest code/test commit: `eecf671b3e95107047582bc7446108d706e2f557`.
- Runtime CI #347: https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47625014250 — SUCCESS, 459 PASS assertions and zero FAIL assertions. Includes native WooCommerce CSV importer writes while Price Storage is active, bridge flush and reverse restore.
- Static CI #946: https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47625014215 — SUCCESS; four Node tests passed for the shared tiered-pricing helper.
- Optimized Price Storage: write #324 (438 PASS), sale deletion #325 (439 PASS), tier deletion #327 (442 PASS), all successful. Customer Pricing custom CSV import/export handler round-trip passed in #339; CRM/modal AJAX save/clear passed in #340; the same handler's optimized Price Storage write/delete path passed in #342; valid-nonce capability denial passed in #343; the native WooCommerce importer engine ID/SKU/blank-cell path passed in #346; optimized Price Storage write/restore path passed in #347. Browser Save/Save All/delete, upload/download and native WooCommerce importer end-to-end remain untested.
- Standalone validation: 94 assertions, zero failures. Browser storefront interaction remains outside this runtime suite.

The runtime smoke test creates temporary products, variations and a subscriber in the disposable CI database. It does not connect to a real Shopify store and does not verify Shopify credentials/signatures, external MCP client/Application Password authentication over a network socket, WPML, every mutating ability, checkout, cart pricing, or the full admin UI. The MCP transport is exercised through WordPress REST dispatch in-process, including its HTTP session protocol. It is an integration smoke test, not a complete product acceptance test.
