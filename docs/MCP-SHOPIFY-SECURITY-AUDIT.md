# MCP and Shopify REST Security Audit

**Branch:** `main`  
**Initial audit snapshot:** 2026-12-04  
**Subsequent addenda through:** 2026-12-06  
**Scope:** `includes/components/class-b2bking-mcp.php` and `includes/components/class-b2bking-shopify-rest.php`

## Status

This audit began with source-level review and now includes a disposable WordPress/WooCommerce runtime workflow. This document records the MCP/Shopify security audit scope and the specific historical CI evidence available when this audit snapshot was written. It is not the current overall CI status. For current repository-wide Static/Runtime runs and their verified limits, see `docs/TESTING.md` and `docs/CORE-PRO-PROGRESS.md`. The 2026-12-04 run [47387311340](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47387311340) passed 116 assertions for the scenarios listed in this audit; do not treat that count as the latest whole-repository runtime count. A separate shell-based HTTP smoke test uses curl over a real TCP socket and a one-use WordPress Application Password to initialize an MCP session, list tools, discover B2BKing abilities, and revoke the credential. This is not a third-party MCP SDK/client compatibility test, a live Shopify account connection, or a browser checkout.

## Исправленные проблемы MCP

Ниже перечислены проблемы, исправления которых внесены в `main`. Таблица фиксирует source-level изменения; отдельные runtime-проверки перечислены в последующих разделах этого аудита. Наличие runtime-проверок для части сценариев не означает, что каждая строка таблицы прошла самостоятельную проверку.

| Проблема | Исправление | Коммит |
|---|---|---|
| При передаче одновременно `user_id` и `email` функция разрешения клиента могла молча использовать один идентификатор, хотя второй мог указывать на другую учётную запись. | Требуется ровно один идентификатор: `user_id` либо `email`. Неоднозначный запрос отклоняется. | `dedf61f4e50eba38fd2ecdf9d6b41d6f6532bb0d` |
| Некорректный тип входных данных для идентификаторов клиента мог попасть в обработку как scalar или вызвать нежелательное приведение типа. | Добавлена проверка структуры входных данных и типов идентификаторов до поиска пользователя; массивы, объекты и другие неподходящие значения отклоняются. | `e64c8bbc61b8b975542cbc4623de6382c90cf6bb` |
| Отрицательные, нулевые и нецелые значения `user_id` могли некорректно преобразовываться при нормализации (в частности, отрицательный ID через `absint()`). | Разрешены только положительные целые числа и строки, состоящие только из цифр и представляющие положительный ID. Отрицательные, нулевые, дробные, boolean и malformed значения отклоняются до приведения типа. | `aa7184c1b2476fed0cf32e8118cf3197995896ef` |
| JSON Schema клиента использовала `anyOf`, что допускало одновременную передачу `user_id` и `email`, хотя runtime-логика требует ровно один параметр. | `anyOf` заменён на `oneOf`; контракт схемы согласован с проверкой в `resolve_user()`. | `a2a41cb34a35b91c7ad4b32a85a62675cd5a8f91` |
| `set_group_prices()` принимала числовые значения группы через недостаточно строгую проверку и `intval()`; строки с дробями, scientific notation или знаками могли быть преобразованы в другой ID. | Для числового `group_id` принимаются только положительный integer или digit-only строка с положительным значением. Отдельно сохранён токен `b2c`; после нормализации проверяется существование опубликованной группы. | `a2a41cb34a35b91c7ad4b32a85a62675cd5a8f91` |
| MCP-обработчики аудитории, ценовых правил и видимости приводили ID групп, товаров и категорий к integer до проверки; дробные и другие некорректные значения могли превратиться в ID существующего объекта. | Добавлены общие строгие нормализаторы положительных ID; проверки до преобразования применены к `resolve_audience()`, `create_pricing_rule()` и `set_visibility()`. Некорректные элементы отклоняются целиком до записи. | `db4d8a61807aedc0890f75c84273b91e43f60cf9` |
| Фильтры клиентов и ценовых правил преобразовывали `group_id` через `intval()`, а поиск товаров — `category_id`; malformed значения могли совпасть с ID другой группы или категории. | Перед фильтрацией проверяется положительный ID и существование опубликованной группы либо категории товара. Невалидный ID не преобразуется в другой объект. | `f099a02603ba753349bc1abb11a98bb0b08dba1b` |
| Получение видимости преобразовывало переданные списки ID товаров и категорий через `intval()`. | Для обоих типов объектов применяется строгая проверка всего списка; при некорректном элементе запрос отклоняется целиком. | `758baf8ae650b7949ab01e0a8a472b859b48b8d3` |
| Получение цен товаров преобразовывало `product_ids` через `intval()` и обрезало список до 20 элементов; некорректные значения могли указывать на другие товары, а лишние элементы молча игнорировались. | Весь список проверяется как набор положительных целых ID; запрос с некорректным элементом или количеством вне диапазона 1–20 отклоняется. | `841a56e1c39b30bfd5a1982c9f9166c001557838` |

### Результат и границы проверки

- Исправления внесены в `main`; изменения кода находятся в MCP-компоненте.
- Документация обновлена отдельными коммитами, чтобы зафиксировать поведение и ограничения.
- Проверка выполнена по исходному коду и повторному чтению изменённых файлов. Полноценные вызовы через MCP-клиент и тесты на работающем WordPress/WooCommerce стенде ещё не проводились.
- Остальные замечания и вопросы, требующие проверки контракта интеграции, не считаются устранёнными и перечислены отдельно ниже.

## MCP Abilities

### Registration and permissions

- Abilities are registered only when the WordPress Abilities API, B2BKing, WooCommerce, and the B2BKing category are available.
- Abilities are not exposed through the ordinary REST API (`show_in_rest => false`); MCP exposure is explicitly enabled in ability metadata.
- Read and write operations use capability callbacks. Customer-specific operations additionally check `edit_user`; customer listing requires `list_users`; product operations require `edit_products`.
- Write operations can be globally disabled with `b2bking_mcp_write_enabled`; individual abilities can be disabled with `b2bking_mcp_ability_enabled`.
- Destructive/idempotent annotations are supplied when registering abilities. These annotations are metadata, not a replacement for authorization.

### Change made

**Customer identifier ambiguity hardened** in `resolve_user()`:

- Reject non-array input.
- Require exactly one identifier: `user_id` or `email`.
- Reject zero/invalid user IDs and invalid email addresses before lookup.
- Accept only positive integer IDs (or digit-only numeric strings); reject negative values, floats, booleans, and other malformed scalar input before casting. This prevents `absint()` from turning a negative ID such as `-1` into a different, valid account ID.
- Do not silently prefer `user_id` when both identifiers are supplied.

This affects customer read/write abilities that resolve a single user. It prevents a caller from accidentally targeting one account while also supplying a different email address.

### Additional changes made

**Customer identifier schema aligned with runtime validation**:

- Replaced the top-level `anyOf` with `oneOf` for `user_id` and `email`. The schema now requires exactly one identifier, matching `resolve_user()`; supplying both no longer passes schema validation.

**Group price target IDs hardened** in `set_group_prices()`:

- Accept a positive integer or a digit-only positive integer string for numeric `group_id` values.
- Continue to accept the explicit `b2c` token for tiered pricing.
- Reject floats, decimal strings, scientific notation, signed values, and whitespace-padded numeric strings instead of coercing them through `intval()`.
- Check that the normalized positive ID belongs to a published B2BKing group before preparing any writes.

**Strict ID validation extended to group, registration, approval, and rule-management operations**:

- `update_group()` now validates the group ID before loading or updating the group.
- `create_registration_role()` and `update_registration_role()` validate optional group IDs without coercion; the explicit zero value remains supported for the existing “no automatic group” behavior.
- `update_registration_role()`, `update_registration_field()` and `set_rule_status()` reject malformed record IDs before database lookup.
- `assign_customer_group()` and `approve_customer()` accept only the explicit zero value or a positive integer group ID; malformed values are rejected before changing customer state.
- Registration field role lists and checkout audience group IDs are validated before being stored.

**Pricing-rule amount schema aligned with handler validation**:

- The `create-pricing-rule` schema previously accepted `amount: 0` (`minimum: 0`), while the handler rejects zero for rule types that require an amount. The schema now declares an exclusive lower bound above zero, matching the handler's positive-amount requirement. Type-specific upper bounds (percentage discount up to 100 and price increase up to 1000) remain enforced by the handler.
- The `countries` schema for `tax_exemption` previously required at least one item, while the handler treats an omitted or empty list as all available WooCommerce countries. The schema now allows an empty list and its description states this default explicitly; individual country codes remain validated by the handler.

**MCP pagination schemas bounded**:

- All MCP ability schemas that expose `page` now set an explicit maximum of 10000, in addition to the existing minimum of 1.
- A follow-up review found that the customer-specific paged schema variant was missing this maximum; it now uses the same 1–10000 range. This covers customer listing and customer-price listing variants that share that schema.
- Existing `per_page` limits remain unchanged; this closes the previously unbounded page-number input at schema validation.

**Strict ID validation added to audience, pricing-rule, and visibility operations**:

- Added shared normalization for positive integer IDs and digit-only positive integer strings, including protection against integer overflow.
- `resolve_audience()` now rejects malformed group IDs before lookup.
- `create_pricing_rule()` validates single and multiple group IDs, and product/category object IDs, before creating a rule.
- `set_visibility()` validates product/category IDs and group lists before any visibility writes; malformed list elements reject the request instead of being coerced.
- `valid_group()` no longer silently converts malformed values with `intval()`.
- `list_customers()` and `list_pricing_rules()` validate group filters against published B2BKing groups before building queries.
- `search_products()` validates category IDs and returns an empty result for an invalid or missing product category rather than coercing the input.
- `get_visibility()` validates every supplied product/category ID as a positive integer; one malformed list member rejects the request.
- `get_product_pricing()` validates the complete `product_ids` list and rejects malformed IDs or a list outside the documented 1–20 item range instead of coercing or silently truncating it.


### Remaining verification

- Exercise every registered ability through a real MCP client with an administrator, shop manager, user lacking `edit_user`, and user lacking `list_users`.
- Verify that the WordPress Abilities API validates the declared JSON schemas as expected on the minimum supported WordPress version.
- Verify approval email behavior and partial-failure reporting on a disposable pending account.
- Verify parent/subaccount behavior with parent-account equivalence both enabled and disabled.
- Confirm the effective capability when the `b2bking_backend_capability_needed` filter is customized.

### Shopify REST mapping query

- The mappings endpoint previously executed a separate unbounded variation query for every product on the current page. A page of up to 100 products could therefore trigger 100 additional variation queries.
- Variation IDs are now fetched in one query for all parent products on the page and grouped by parent before formatting the response. The response fields and product ordering are preserved.
- The variation lookup still retrieves all variations for those parent products because the endpoint contract returns complete mappings; a hard result cap would risk silently omitting valid Shopify variant mappings. Runtime performance should be measured with large variable-product catalogs.

## MCP registration-field schema review

- Clarified the `vat_countries` schema description: the EU-country default is applied when creating a VAT field without an explicit list, or when enabling VAT on a field whose country list is empty. An explicitly supplied array replaces the stored list; the schema does not claim that an explicit empty array is expanded to EU countries.

## Shopify REST endpoints

Routes are registered under WooCommerce REST namespace `wc/v3`:

- `GET /b2bking/status`
- `GET /b2bking/mappings`

Both use the `manage_woocommerce` capability filtered through `b2bking_backend_capability_needed`. Route registration is skipped unless WooCommerce is active.

### Changes made

- The required `shop` query parameter must be a string containing 1–255 characters, with no leading or trailing whitespace. Sanitization is checked for changes rather than silently applied, so altered values are rejected. Validation is repeated in the callback.
- Pagination now accepts only a positive integer from 1 through 10000. The route does not apply an integer-casting sanitizer before validation: the validator receives the original request value, and the callback repeats the check before casting for direct-invocation safety. This prevents malformed values such as `1abc` from being silently converted to page `1` before validation.
- No assumption was added about whether the shop identifier must be a `myshopify.com` domain or whether Shopify product IDs must be numeric.

### Source-level observations

- The mappings endpoint scopes products by the stored shop meta value and optionally by stored Shopify product ID.
- Results are paginated in batches of 100 products; variation mappings are loaded for each returned product.
- Product queries use `post_status => any`. This includes non-published product records visible to the authorized integration user; confirm this is intentional for the Shopify synchronization workflow.
- The same `post_status => any` setting is used for the variation lookup. Consequently, the endpoint is not restricted to published parent products or published variations; draft/private records can be included when they have matching mapping metadata. This is an unresolved integration-contract question, not a confirmed defect: changing both queries to `publish` could omit mappings intentionally retained for unpublished catalog items, while keeping `any` can expose mappings for non-public catalog records to an authorized integration account. Confirm the intended Shopify sync behavior before changing either status filter.
- The `shop` argument is sanitized and checked for a non-empty value with a maximum length of 255 characters and no surrounding whitespace. Its domain format is deliberately not constrained until the stored integration format is confirmed.
- The optional `product_id` is validated as a string of at most 255 characters without surrounding whitespace. Sanitization is checked for changes rather than silently applied, preserving exact stored identifiers. Its value is not forced to a numeric format because the stored integration format has not yet been confirmed; numeric Shopify IDs and opaque GraphQL GIDs remain possible. The callback repeats validation for direct invocation safety. The filter is applied whenever the value is not the empty string, rather than using PHP `empty()`, so a string identifier such as `"0"` cannot accidentally disable the filter. If the optional parameter is omitted, the callback now normalizes it to an empty string before validation and filtering; it no longer reads an undefined request offset. The literal string `"0"` remains an active filter value.
- Pagination is restricted to a positive integer from 1 through 10000 at both route validation and callback level.
- The endpoint is read-only; no Shopify credentials or secrets are returned by these handlers.
- Variation records are queried by the IDs of products already selected by the shop-scoped product query (`post_parent__in`). The variation lookup therefore inherits shop scope from its parent product; it does not independently compare a shop key on each variation. This is consistent with WooCommerce's parent/variation model, but depends on the integration storing Shopify variant mappings under the correct parent product.
- The permission callback uses the same `b2bking_backend_capability_needed` filter as the plugin's other administration capabilities, with `manage_woocommerce` as its default. The effective capability can therefore be changed by site code; source review alone cannot establish the capability configured on a particular installation.

### Follow-up decisions required before changing behavior

Do not tighten shop-domain or Shopify-ID format validation until the integration's actual stored value format and supported shop-domain formats have been confirmed. Do not change `post_status => any` until it is confirmed whether draft/private products are part of the sync contract.

## Runtime test checklist

- [ ] Confirm routes are absent when WooCommerce is inactive.
- [x] Confirm anonymous and insufficient-capability requests are denied.
- [x] Confirm an authorized administrator can retrieve status.
- [x] Confirm mappings are isolated to the requested shop.
- [x] Confirm optional product filtering and pagination; malformed page values are rejected. Numeric page boundaries 1–10000 are also covered by standalone validator tests.
- [x] Confirm variations are included only when a Shopify variant ID exists.
- [ ] Confirm draft/private product behavior is intentional.
- [x] Verify the WordPress Abilities API category and B2BKing ability registration, execute the read-only guide ability, and check read/write permission callbacks as administrator and Subscriber.
- [x] Install the official MCP Adapter and exercise its default HTTP server session handshake, tools/list, ability discovery and tools/call through WordPress REST dispatch.
- [x] Execute create-group and set-group-prices through MCP as administrator; verify the persisted product meta.
- [x] Assign a normal customer to the test group and remove the assignment through MCP; verify B2B flag and group ID read-back.
- [x] Build a parent → child → grandchild account hierarchy; assign/remove the parent's group through MCP and verify group propagation at both subaccount levels.
- [x] Attempt to change a child subaccount's group directly through MCP; verify the request is denied and inherited group remains unchanged.
- [x] Create a dynamic pricing rule through MCP, disable it, re-enable it and move it to trash; verify each post status.
- [x] Verify individual customer price takes precedence over group price, verify group price in WooCommerce cart subtotal, and execute a 10% all-B2B dynamic discount rule against a real WC_Cart.
- [x] Execute set-visibility through MCP for a real product category and verify the stored term meta.
- [x] Update an allowlisted store configuration setting through MCP, verify the option write, and restore its original value.
- [x] Toggle a guest payment-method restriction through MCP, verify the read-back, and restore the original option.
- [x] Create a temporary WooCommerce shipping zone, toggle its flat-rate shipping restriction through MCP, verify the read-back, and restore the original option.
- [x] Repeat payment and shipping restriction toggles for a specific published B2B group; verify read-back and restore the original group options.
- [x] As a B2B group member, invoke WooCommerce's actual available-payment-gateways and package-rates filters; verify blocked payment and shipping methods are removed.
- [x] Submit a schema-valid set-group-prices call as Subscriber; verify permission denial and unchanged stored price.
- [x] Validate customer price writes through MCP: resolve a real customer by email, verify the stored individual price, and reject an unknown positive user ID.
- [ ] Test an external MCP client with Application Password authentication over a network socket and the remaining mutating abilities.


## MCP customer cache invalidation

- Source review found that `assign_customer_group()` and `approve_customer()` verified the persisted customer state before clearing B2BKing caches. If the verification failed after one or more writes had already succeeded, the ability returned a persistence error while group-dependent cached data could remain stale.
- Both handlers now call `b2bking()->clear_caches_transients( $user->ID )` immediately after the customer metadata/role updates and before the persistence check. This also invalidates cached data on a partial-write failure, while preserving the existing error response and its observed state details.
- This is a source-level correction. Failure injection and live cache behavior still require runtime testing.
- Code commit: `a98a8fede182a53de974c1f341e35a59d154e803`.


## MCP group creation and category visibility

- Reviewed `create_group()`, `update_group()`, and the corresponding B2BKing group admin save handler. The group is created as a published post before its optional credit-limit metadata, optional WordPress role, and category-visibility metadata are written. These operations are not wrapped in a database transaction; a failure after post creation can leave a partially configured group. The existing admin workflow also saves these components through separate WordPress operations, so automatic rollback was not introduced without a defined recovery contract.
- Found that `grant_category_visibility()` incremented its reported grant count regardless of whether `add_term_meta()` succeeded. It now increments only when the metadata insert returns a successful result, so the creation response does not overstate the number of categories granted.
- The helper still does not roll back the group or return a per-category error report when an insert fails. Failure-injection/runtime testing is required before deciding on a broader partial-failure contract.
- Code commit: `bf42058088f2b135b0d3c89902ee3a6f84317ab9`.


## MCP group credit-limit persistence

- `create_group()` and `update_group()` previously returned a normal group result without verifying that the credit-limit metadata write (or removal) was reflected in the stored post metadata.
- Both handlers now read the value back after the write. Creation returns a persistence error with the new group ID if its requested credit limit cannot be verified; update returns a persistence error with the group ID and observed value if the requested value/removal cannot be verified.
- The operation is not transactional: if a group rename succeeds before a credit-limit write fails, the rename remains in place. The error identifies the group so callers can inspect it rather than blindly retrying.
- Code commit: `258b628b2d23f515e22f69050ee52bfacc2dd198`.
- Runtime failure-injection testing remains outstanding.


## MCP customer group assignment and approval review

- Compared `assign_customer_group()` and `approve_customer()` with the corresponding B2BKing admin profile, bulk-group and approval handlers.
- Group assignment writes the B2B/B2C marker and the configured customer-group meta through `update_user_group()`. That helper also propagates the group to subaccounts when parent-account equivalence is enabled and emits `b2bking_user_group_updated`. The MCP handler rejects direct changes to subaccounts when the configured parent-account mode requires changing the parent.
- When optional WordPress-role integration is enabled, the MCP helper removes existing published B2BKing group roles and the configured B2C role before adding the target role. This follows the profile editor's cleanup approach; the default configuration leaves WordPress-role synchronization disabled, as in B2BKing.
- Approval follows the same action hooks and state-update order as the B2BKing approval handler. B2B approval may send the approval email before the final persistence check; the MCP error explicitly warns that the email may already have been sent. B2C approval is restricted to hybrid mode and the configured `b2bking_allow_approve_b2c` filter.
- `clear_caches_transients( $user_id )` also marks commission and dynamic-rule data as changed, clears customer visibility/pricing transients, and includes related parent/subaccount caches when parent-account equivalence is enabled. This is the relevant cache invalidation path for the MCP customer handlers.
- No additional source-level defect was confirmed in these two handlers during this comparison. No behavior change was made. This does not replace runtime tests with parent-account equivalence both enabled and disabled, optional WordPress roles enabled, and simulated metadata-write failures.


## Registration field publication safety

- Confirmed defect: `create_registration_field()` previously inserted the custom field as `publish` before writing its metadata. A failed metadata write could therefore expose an incomplete field on the registration form.
- Changed creation to insert a draft, write each prepared metadata value, and verify both metadata existence and the stored value before publishing. This distinguishes a missing empty-string value from a successfully stored empty string. The initial post title and explicitly supplied sort order are also checked before publication. Metadata verification failure returns the draft field ID and unverified keys; publish failure returns the field ID and observed status. The field cache is cleared only after publication is confirmed.
- Role creation also validates the required approval mode explicitly, inserts a draft and verifies its metadata before publication. Its checks verify metadata existence and serialized values, and it verifies the initial post title and explicitly supplied sort order before publishing.
- `update_registration_field()` now snapshots the previous values of the supplied metadata keys and the post title/order fields before writing. Each metadata write is checked by reading the stored value back; post title and menu order are checked after `wp_update_post()`.
- If a write cannot be verified, the handler attempts to restore only the metadata keys it attempted and, when the post update was attempted, the original post title/order. The error includes failed metadata keys and any values that could not be restored. The field cache is cleared after a failed write/rollback attempt as well as after a successful update.
- Rollback is best-effort, not a database transaction: WordPress hooks or external side effects triggered by metadata/post updates cannot be guaranteed to reverse. No fault-injection or WordPress runtime test was run; verify metadata write failures, unchanged values, missing-vs-empty metadata, and post-update failures on a disposable site.
- `update_registration_role()` now validates the approval enum explicitly, snapshots supplied role metadata and post title/order, verifies each metadata write by read-back, and verifies the post update. On failure it attempts to restore only the values it attempted and reports metadata/post fields that could not be restored.
- The role update follows the same best-effort rollback contract as field updates; it is not an atomic database transaction and cannot reverse arbitrary side effects from WordPress hooks. No runtime or fault-injection test was run for role updates.
- No WordPress runtime or fault-injection test was run. Verify on the supported WordPress/WooCommerce versions that custom fields with draft status are accepted by `wp_update_post()` and that metadata values round-trip as expected before enabling this workflow in production.

## Registration role and field lifecycle

- The public registration handler stores the selected role reference as user meta `b2bking_registration_role = role_{ID}`. At signup it also materializes the applicable approval state and group assignment into customer metadata; manual approval stores its preselected group in `b2bking_default_approval_manual`.
- Updating a role therefore changes the configuration used for future registrations. It does not automatically recalculate the group or approval state of existing customers. Existing customer records retain the role ID reference; renaming a role changes the title shown for that historical reference, while permanently deleting the role can leave the reference without a resolvable title.
- Registration field values are stored separately in user meta under keys based on the field ID, and the customer record keeps a list of collected field IDs. Disabling a field stops it from being offered while preserving its definition and historical values. Permanently deleting the field definition can leave those customer values without the label/type metadata used by the admin registration-data panel.
- The MCP abilities intentionally expose disabling rather than deletion for registration roles and fields. Prefer disabling over deleting when a role or field is no longer used. This lifecycle review is source-based; no destructive deletion test was run.


## Runtime verification — GitHub Actions (2026-12-04)

The latest consolidated disposable WordPress/WooCommerce runtime workflow passed on commit `851b1bd24eef44d7a80f8731cbe7b1c7b343bfd3` (run [47386385562](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47386385562)).

Environment: WordPress 7.1.5, WooCommerce 11.3.1, PHP 8.2.36, MySQL 8.0.46.

116 runtime assertions passed across initial activation and reactivation, WordPress Abilities API registration, the official MCP Adapter 0.7.2 HTTP session/tool flow, Shopify REST routes, MCP write abilities, customer/group pricing, dynamic cart discounts, and payment/shipping restrictions. The adapter was installed only as a disposable CI integration fixture; it is not added as a required plugin dependency. The checks cover anonymous/subscriber permission denial, administrator status/mapping access, shop-scoped products, opaque Shopify product IDs, mapped variations, pagination, MCP session lifecycle, group and customer price writes, category visibility, store configuration, guest/group payment and shipping restrictions, two-level subaccount propagation, dynamic rule lifecycle and a 10% cart discount. Deactivation/reactivation was also confirmed, followed by a successful status request.

The test used synthetic local product/variation records and did not connect to Shopify. It does not establish behavior for a real Shopify app or credentials, draft/private product sync policy, the WooCommerce-inactive route guard, WPML translation behavior, every registered ability, or an external MCP client authenticated with Application Password over a network socket. Those items remain open.


## WordPress Abilities API runtime verification (2026-12-04)

The same runtime run `47378562268` also verified the actual WordPress Abilities API registry on WordPress 7.1.5: `wp_get_abilities()` initialized the category and ability registries; the `b2bking` category and `b2bking/get-guide` and `b2bking/set-group-prices` abilities were registered; the read-only guide ability executed successfully; administrator permissions passed for read/write abilities; Subscriber permissions were denied for both. This verifies the WordPress API integration and permission callbacks, but not an external MCP adapter/transport or a mutating write ability call.


## MCP Adapter HTTP and write-path verification (2026-12-04)

Runtime run [47386385562](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47386385562) passed on commit `851b1bd24eef44d7a80f8731cbe7b1c7b343bfd3`. It installed official MCP Adapter 0.7.2 into the disposable WordPress site and exercised the default MCP HTTP endpoint through WordPress REST dispatch:

- anonymous initialize is rejected;
- administrator and Subscriber complete initialize/session handshakes;
- tools/list exposes the three default MCP meta-tools;
- discovery returns the public B2BKing read and write abilities;
- administrator executes `b2bking/get-guide` over MCP;
- administrator creates a B2B group and writes a group price through MCP; the expected product meta is persisted;
- category visibility is written and verified through MCP;
- an allowlisted store setting and guest/group payment and shipping restrictions are changed, read back, and restored;
- a customer price is written by email; an unknown user ID is rejected;
- customers are assigned/removed from B2B groups; parent → child → grandchild group propagation is verified, and a direct child-subaccount group change is denied;
- a dynamic pricing rule is created, disabled, re-enabled and trashed; group and individual prices are checked, and a 10% all-B2B discount is calculated against a real WooCommerce cart;
- WooCommerce's available-payment-gateways and package-rates filters remove methods blocked for the current B2B group;
- Subscriber submits a schema-valid write request and receives an MCP tool error for insufficient permission; the previously saved price remains unchanged;
- both MCP sessions are terminated cleanly.

The adapter transport and JSON-RPC session lifecycle are exercised in-process through `rest_do_request()`; this is not a network-socket/Application Password test with a separate MCP client. Shopify itself, WPML translation runtime, the remaining untested mutating abilities and full browser checkout/payment capture remain open.


## Customer-specific price ability runtime verification (2026-12-04)

Run 47380542442 additionally verified `b2bking/set-customer-prices` through the MCP Adapter:

- administrator resolved the test customer by email and wrote an individual regular price for a real WooCommerce product;
- the stored value was read back through B2BKing's customer-price helper and matched the requested amount;
- a request using an unknown positive WordPress user ID was rejected before a write.

The customer-price ability therefore has one successful MCP write and one invalid-identifier runtime case. Subaccount/parent-account behavior, customer-specific tiers and the remaining write abilities are not yet covered by this runtime scenario.


## Category visibility write through MCP (2026-12-04)

Run 47380902390 added a real `product_cat` term in the disposable WordPress site, created a B2B group through MCP, called `b2bking/set-visibility` as administrator for that group/category pair, and verified `b2bking_group_{group_id}` term meta equals `1`. The category was then deleted. The runtime suite now has 68 passing assertions. This verifies category visibility persistence through MCP with WPML inactive; translation propagation remains a separate runtime item.


## Store configuration write through MCP (2026-12-04)

Run 47381210774 toggled the allowlisted `tiered_table_discount_column` setting through `b2bking/update-store-configuration`, verified the underlying `wp_options` value, restored the original value through a second MCP call, and verified restoration. The runtime suite now has 72 passing assertions. No persistent setting change remains in the disposable test database.


## Payment-method restriction write through MCP (2026-12-04)

Run 47381586191 selected a real WooCommerce payment gateway from the guest-audience read response, toggled its allowed/blocked state using `b2bking/set-payment-shipping-methods`, verified the changed state through `b2bking/get-payment-shipping-methods`, and restored the original option. The suite now has 77 passing runtime assertions. This covers the guest payment-method path; shipping methods and group-specific method rules remain untested at runtime.


## Customer group assignment and dynamic rule lifecycle through MCP (2026-12-04)

Run 47382111872 verified two additional write paths:

- `b2bking/assign-customer-group` assigns the existing Subscriber test account to the newly created B2B group; B2B flag and group ID are read back. A second MCP call with `group_id: 0` returns the same user to B2C, and the B2B flag/group state are verified as cleared.
- `b2bking/create-pricing-rule` creates a 10% all-B2B rule. `b2bking/set-rule-status` moves it to draft, republishes it, then trashes the temporary rule; each post status is verified.

The suite now has 86 passing runtime assertions. This covers one simple customer without subaccounts and one broad percentage rule; subaccount propagation, overlapping-rule behavior, storefront/cart discount calculation and the remaining rule types still need separate tests.


## Two-level subaccount group propagation through MCP (2026-12-04)

Run 47382733241 created a synthetic parent → child → grandchild account hierarchy in the disposable WordPress database. An MCP call assigned the parent to the test B2B group; read-back confirmed the parent, child and grandchild all received the same group. A second MCP call changed the parent to B2C (`group_id: 0`); all three group values were verified as `no`. A direct attempt to change the child subaccount to B2C was rejected, and its inherited group remained unchanged. The run passed with 93 runtime assertions. This covers two nested subaccount levels; larger/deeper hierarchies remain open.


## Shipping-method restriction write through MCP (2026-12-04)

Run 47383578236 created a temporary WooCommerce shipping zone with a flat-rate instance, read the generated method key through `b2bking/get-payment-shipping-methods`, toggled its guest-audience restriction through `b2bking/set-payment-shipping-methods`, verified the read-back, restored the original state, and deleted the zone. The runtime suite now has 99 passing assertions. This covers guest flat-rate restrictions; group/customer-specific shipping rules remain open.


## Group-specific payment and shipping restrictions through MCP (2026-12-04)

Run 47384019149 additionally used the test B2B group as the audience for both `b2bking/set-payment-shipping-methods` and `b2bking/get-payment-shipping-methods`. It toggled one real payment gateway and one temporary flat-rate shipping instance, verified each changed value through read-back, restored the original group options and verified restoration. The runtime suite now has 109 passing assertions. Group-specific payment/shipping storage is covered; cart/checkout enforcement of those restrictions is still a separate runtime test.


## WooCommerce filter enforcement for group restrictions (2026-12-04)

Run 47384642540 extended the group-specific method test beyond option storage/read-back. With a real test user temporarily assigned to the B2B group and both restrictions blocked, the runtime test invoked `woocommerce_available_payment_gateways` with a payment gateway probe and confirmed B2BKing removed it. It also invoked `woocommerce_package_rates` with a real `WC_Shipping_Rate` instance for the temporary flat-rate zone and confirmed the shipping rate was removed. Test user metadata and the group restrictions were restored afterward. The suite now has 111 passing assertions. This is filter-level WooCommerce enforcement; it is not a browser checkout/session test.


## Product price precedence and dynamic cart discount (2026-12-04)

Run 47386385562 verified the pricing path against the installed WordPress/WooCommerce runtime:

- a customer-specific regular price of 88.75 remains effective when the customer belongs to a group with a 125.50 product price;
- a B2B parent account without an individual price receives the 125.50 group price;
- the group price is reflected in the WooCommerce cart subtotal;
- an MCP-created published 10% all-B2B dynamic rule adds the expected negative cart fee (12.55 for the 125.50 subtotal).

The run passed with 116 runtime assertions. The dynamic rule was then disabled, re-enabled and trashed. This is a real `WC_Cart` calculation in CI, not a browser checkout or full payment capture test.


## Consolidated runtime verification (2026-12-04)

Latest runtime run [47387311340](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47387311340) passed on commit `e9f81d7451b47891ebf35de6508d94e3764b311f`; matching static checks [47387311270](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47387311270) also passed.

The WordPress/WooCommerce runtime suite reports 116 passing assertions. In addition to the previously documented write/read-back and permission checks, it covers:

- payment and shipping restrictions for guests and a specific B2B group, including WooCommerce payment-gateway and shipping-rate filters;
- parent → child → grandchild group propagation and rejection of direct subaccount group changes;
- individual customer price precedence over a B2B group price, group price in the cart subtotal, and a 10% dynamic rule discount in a real `WC_Cart` calculation;
- Shopify REST mapping isolation by shop, variation filtering, opaque product ID filtering, pagination beyond the final page, and malformed page rejection;
- plugin reactivation and restoration of the expected bootstrap, WooCommerce integration, and Shopify route.

The network smoke test in `tests/runtime/mcp-network-smoke.sh` uses a disposable administrator's one-use Application Password and real HTTP requests to WordPress REST and the MCP endpoint. It verifies REST reachability, Application Password authentication, denial of anonymous MCP initialization, authenticated MCP initialization/session creation, initialized notification, tool listing, ability discovery, and revocation of the temporary password. The credential is created and revoked within the disposable CI installation.

The Shopify tests exercise the plugin's REST routes against controlled local test data. They do not authenticate to or exchange data with a live Shopify store. The MCP network smoke test uses curl rather than a third-party MCP SDK. Browser checkout/payment capture and WPML runtime translation propagation are not covered by this run.


## Registration Files reference-query failures fail closed (2026-12-06)

- Found a data-loss risk in CRM file deletion: `field_keys()`, the customer-reference lookup in `in_use()`, classic Purchase Order lookup in `is_po_reference()`, and HPOS table detection treated SQL errors like an empty result. The CRM handler could therefore delete a file without completing all reference checks.
- These lookups now throw on database errors. `crm_remove()` catches the failure, logs a warning and returns an AJAX error without deleting the protected record or attachment. The same fail-closed behavior also protects the scheduled anonymous-upload cleanup path.
- Runtime fault injection replaces each lookup with a missing-table query and verifies that all four methods throw instead of reporting no references.
- Runtime #437 ([47672833250](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47672833250)) — SUCCESS; Static #1182 ([47672833337](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47672833337)) — SUCCESS.

## Registration Files migration query and interrupted-write recovery (2026-12-06)

- `query_int()` now throws on SQL errors. A failed pending/candidate/order lookup can no longer be converted to ID `0` and interpreted as a completed migration.
- The shared-original-attachment lookup in `process()` now checks `$wpdb->last_error` and stops before migrating/deleting an original file if reference detection fails.
- Runtime fault injection verifies both failure paths. A filesystem fixture also simulates a previous staged encrypted copy followed by an unavailable destination (`/dev/null`): the stale staged copy is discarded, the failed new copy is cleaned up, and the original attachment/file remains intact.
- Runtime #440 ([47673342324](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47673342324)) and Runtime #445 ([47674269294](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47674269294)) — SUCCESS; Static #1185 ([47673342306](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47673342306)) and Static #1190 ([47674269322](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47674269322)) — SUCCESS.
- This is controlled fault injection, not a browser acceptance test of real uploads or a long-running migration on the user's Herd site.

## MCP write-failure and permission runtime checks (2026-12-06)

- `update_registration_field()` and `update_registration_role()` already implement best-effort rollback of attempted metadata/post changes. Runtime fault injection now forces a metadata write failure in each handler and verifies that previous metadata and post fields are restored. This confirms the implemented rollback path for those operations; it is not a database transaction and cannot reverse arbitrary WordPress hook side effects.
- `create_group()` intentionally does not delete the newly created group when a later credit-limit write fails. The error returns the new `group_id` and states that the group was created but the credit limit could not be verified. Runtime fault injection confirms this partial-state contract; it does not claim rollback.
- The Shopify REST permission callback was exercised with a custom role/capability supplied by `b2bking_backend_capability_needed`; the custom-capability user was authorized. Default anonymous and Subscriber denial tests remain in place.
- Runtime #441 ([47673446251](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47673446251)), Runtime #444 ([47674100395](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47674100395)), and Runtime #446 ([47674339374](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47674339374)) — SUCCESS; Static #1186 ([47673446242](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47673446242)), Static #1189 ([47674100337](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47674100337)), and Static #1191 ([47674339346](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47674339346)) — SUCCESS.

## Shopify sync contract decisions still open

- The mappings endpoint uses `post_status => any` for parent products and variations. It therefore returns mapped draft/private catalog records to an authenticated user with the configured B2BKing backend capability. The endpoint does not return a separate publication-state field.
- The route registration guard explicitly requires WooCommerce (`WC_PLUGIN_FILE` and `WC()`); source review confirms it returns without registering routes when WooCommerce is inactive. A separate WooCommerce-inactive runtime installation was not run.
- Do not change the draft/private behavior until the intended synchronization contract is confirmed. A live Shopify store/app and the external consumer are not available in this CI environment.
