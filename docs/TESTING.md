# Automated checks and test coverage

## Continuous integration

Workflow: `.github/workflows/php-lint.yml`

Runs on pushes to `main`, pull requests and manual dispatch.

1. **PHP syntax:** runs `php -l` on every tracked `.php` file using PHP 8.2.
2. **Standalone validation tests:** runs `php tests/php/validation-tests.php`.
3. **JavaScript/JSX syntax:** parses every tracked `.js`, `.mjs` and `.cjs` file with esbuild. JSX syntax is enabled for the repository's JavaScript sources.
4. **JSON syntax:** parses every tracked `.json` file.

The test harness is intentionally standalone and does not boot WordPress or WooCommerce. It covers pure input-validation helpers only.

## Current standalone tests

`tests/php/validation-tests.php` contains 78 assertions covering:

- Shopify REST shop identifier validation: empty, non-string, markup, surrounding whitespace and length boundaries.
- Shopify product identifier validation: numeric IDs, opaque GraphQL GIDs, omitted values, invalid types, whitespace and length boundaries.
- Shopify pagination: minimum/maximum, digit strings, zero, overflow, malformed, negative, float and boolean inputs.
- MCP numeric ID normalization: positive integers, leading zeroes, zero, negative, decimal, float, boolean and integer overflow.
- MCP customer resolution: exactly one identifier, valid ID/email, blank/null/conflicting identifiers, overflow IDs, whitespace and email values altered by sanitization.
- MCP capability checks: base read/write capabilities, global write kill switch, per-customer edit permissions, product-edit requirement for customer-specific pricing, and user-list capability, WordPress-role promotion requirements, and Shopify REST endpoint access.
- MCP nonnegative IDs and positive ID-list validation/deduplication.\n- MCP customer group propagation verification is covered by static code review and PHP lint only; the standalone harness does not model the WordPress subaccount hierarchy or database write failures.
- Customer pricing regression coverage for ambiguous numeric user_login suffixes: legacy price/tier reads are skipped, canonical writes remain available, and another user's canonical meta is preserved.

The test harness stubs WordPress functions to test pure validators, capability callbacks and isolated customer-pricing storage helpers. It does not boot WordPress or WooCommerce and does not test real database engines, REST authentication, the Abilities API dispatcher, WooCommerce hooks or storefront pricing.

## Latest verified CI run

- Commit: `4de3a6c80bbd48cddb0dde0eee150576446287f5`
- Result: success.
- PHP files: 110 (includes the test harness).
- JavaScript/JSX files: 35.
- JSON files: 88.
- Standalone validation assertions: 78.
- Run: https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47369632425

## What these checks do not prove

A green run proves syntax validity for the checked source files and success of the listed pure validation tests. It does not prove that the plugin activates, that hooks run in the expected order, that permissions are correct in a live WordPress request, or that WooCommerce checkout, pricing, customer workflows and integrations behave correctly.

The latest WPML visibility persistence change (commit `e8967c96cfeb7511635b3e86091d1cf0d9197b59`) is not yet covered by a confirmed CI run or WPML runtime test.\n\nThe broader runtime plan remains in `docs/CORE-PRO-RUNTIME-CHECKLIST.md`. The current static MCP abilities and Shopify REST review remains tracked as active work in `docs/CORE-PRO-PROGRESS.md`.
