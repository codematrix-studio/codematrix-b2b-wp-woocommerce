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

`tests/php/validation-tests.php` contains 60 assertions covering:

- Shopify REST shop identifier validation: empty, non-string, markup, surrounding whitespace and length boundaries.
- Shopify product identifier validation: numeric IDs, opaque GraphQL GIDs, omitted values, invalid types, whitespace and length boundaries.
- Shopify pagination: minimum/maximum, digit strings, zero, overflow, malformed, negative, float and boolean inputs.
- MCP numeric ID normalization: positive integers, leading zeroes, zero, negative, decimal, float, boolean and integer overflow.
- MCP customer resolution: exactly one identifier, valid ID/email, blank/null/conflicting identifiers, overflow IDs, whitespace and email values altered by sanitization.
- MCP capability checks: base read/write capabilities, global write kill switch, per-customer edit permissions, product-edit requirement for customer-specific pricing, and user-list capability, WordPress-role promotion requirements, and Shopify REST endpoint access.
- MCP nonnegative IDs and positive ID-list validation/deduplication.

The test harness stubs only the WordPress functions needed to load the classes and exercise these pure validators. It does not test permissions, ability registration, database writes, REST authentication, WooCommerce behavior or runtime hooks.

## Latest verified CI run

- Commit: `7eae7ff0df50f41c2a4617a7c800b131be158c4c`
- Result: success.
- PHP files: 110 (includes the test harness).
- JavaScript/JSX files: 35.
- JSON files: all tracked JSON files.
- Standalone validation assertions: 60.
- Run: https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47356879141

## What these checks do not prove

A green run proves syntax validity for the checked source files and success of the listed pure validation tests. It does not prove that the plugin activates, that hooks run in the expected order, that permissions are correct in a live WordPress request, or that WooCommerce checkout, pricing, customer workflows and integrations behave correctly.

The broader runtime plan remains in `docs/CORE-PRO-RUNTIME-CHECKLIST.md`. The current static MCP abilities and Shopify REST review remains tracked as active work in `docs/CORE-PRO-PROGRESS.md`.
