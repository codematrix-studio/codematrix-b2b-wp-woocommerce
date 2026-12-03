# Core + PRO single-plugin runtime checklist

**Target:** current `main` after Core dependency removal  
**Implementation commits:** `93352d0e0b949b69b6549639b671de681d5b5e54`, `02c36848311f0572fe7ed94b4ead47f4de2acfad`  
**Status:** checklist prepared; runtime tests not yet performed.

This checklist verifies that PRO 5.7.00 now runs as one plugin without a separately installed B2BKing Core 5.2.80.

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
- Confirm the plugin does not show a Core install/activate page or Core dependency notice.
- Confirm no request attempts to download or activate `b2bking-wholesale-for-woocommerce`.
- Confirm the main plugin appears as one installed plugin.

## 3. Admin bootstrap and assets

- Open the main plugin menu and settings.
- Open dashboard, reports, customers, groups, roles, fields, rules, offers, conversations and tools.
- Open an existing group, rule, offer and conversation record.
- Check browser Console and Network for JS errors and missing CSS/JS assets.
- Confirm Chartist dashboard charts load.
- Open WordPress user edit (`user-edit.php`) and profile (`profile.php`) screens; confirm the media library is enqueued and CRM Hub media/file upload controls open and work.
- Confirm the WooCommerce order screens do not receive conflicting B2BKing admin assets.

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
