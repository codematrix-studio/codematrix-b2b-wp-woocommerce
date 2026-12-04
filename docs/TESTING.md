# Automated checks and test coverage

## Continuous integration

Workflow: `.github/workflows/php-lint.yml`

Runs on pushes to `main`, pull requests and manual dispatch.

1. **PHP syntax:** runs `php -l` on every tracked `.php` file using PHP 8.2.
2. **Standalone validation tests:** runs `php tests/php/validation-tests.php`.
3. **JavaScript/JSX syntax:** parses every tracked `.js`, `.mjs` and `.cjs` file with esbuild. JSX syntax is enabled for the repository's JavaScript sources.
4. **JSON syntax:** parses every tracked `.json` file.

The test harness is intentionally standalone and does not boot WordPress or WooCommerce. It covers pure input-validation helpers, selected capability callbacks and isolated customer-pricing, category-visibility and role-synchronization helpers with WordPress stubs.

## Current standalone tests

`tests/php/validation-tests.php` contains 85 assertions covering:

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

## Latest verified CI run

- Commit: `06c188ae6030820857c48c087a31212fec3486c5`
- Result: success.
- PHP files: 110 (includes the test harness).
- JavaScript/JSX files: 35.
- JSON files: 88.
- Standalone validation assertions: 85.
- Run: https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47370961690

## What these checks do not prove

A green run proves syntax validity for the checked source files and success of the listed pure validation tests. It does not prove that the plugin activates, that hooks run in the expected order, that permissions are correct in a live WordPress request, or that WooCommerce checkout, pricing, customer workflows and integrations behave correctly.

The WPML visibility persistence change (commit `e8967c96cfeb7511635b3e86091d1cf0d9197b59`) passed CI run 47366158809; WPML runtime remains untested. The category visibility grant fix passed CI run 47369632425; its standalone test simulates term-meta writes with stubs, not a live WordPress database. Pricing rule post verification and group-price meta deletion checks passed CI runs 47369989600 and 47370056552 respectively; these do not simulate failed WordPress post/meta writes. WordPress role synchronization passed CI run 47370484115 with stubbed role/option storage; the real roles API was not booted. Visibility setting initialization passed CI run 47370961690 with stubbed term metadata; no live category/term database was used.

The broader runtime plan remains in `docs/CORE-PRO-RUNTIME-CHECKLIST.md`. The current static MCP abilities and Shopify REST review remains tracked as active work in `docs/CORE-PRO-PROGRESS.md`.
