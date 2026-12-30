## 344. Group Rules — subaccount parent relationship deletion invalidation (2026-12-30)

**Branch:** `main`  
**Commit:** `9917a665d7f72048a46c17275393a81ed60970cb`

Fixed cache invalidation when the `b2bking_account_parent` user-meta relationship is deleted. The previous post-deletion callback could no longer reliably resolve the former parent. The handler now uses WordPress's `delete_user_metadata` filter and reads the old parent ID before the metadata row is removed, then invalidates the subaccount and former parent order indexes/tracked totals.

The runtime regression fixture covers parent reassignment, relationship deletion and relationship addition, asserting that stale order-index and tracked-total cache data is cleared for the affected accounts.

**Validation**
- Runtime smoke [#52599399191](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52599399191) — **SUCCESS** on PHP 8.2 and 8.5. Both jobs completed the WordPress/WooCommerce runtime smoke suite and browser acceptance steps.
- Legacy/HPOS matrix [#52599399128](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52599399128) — **SUCCESS** in all four combinations: legacy CPT/PHP 8.2 and 8.5; HPOS/PHP 8.2 and 8.5.
- Static checks [#52599399149](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52599399149) — **SUCCESS**.

**Boundary:** This verifies the registered metadata invalidation behavior in the automated WordPress/WooCommerce runtime harness and both tested order-storage modes. It does not constitute manual Herd acceptance or compatibility coverage for every supported WordPress/WooCommerce version.

---

## 343. WooCommerce legacy/HPOS order-storage compatibility matrix (2026-12-29)

**Workflow:** [WooCommerce order storage compatibility #3](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52571574213)
**Commit:** `c088f042258629c93d0d611e31cfea9096684b6c`

The dedicated GitHub Actions matrix now verifies the actual WooCommerce storage mode after plugin installation and runs the full WordPress/WooCommerce runtime smoke suite in all four configurations:

| Storage | PHP | Result |
|---|---:|---|
| Legacy CPT | 8.2 | SUCCESS — 455 PASS / 0 FAIL |
| Legacy CPT | 8.5 | SUCCESS — 455 PASS / 0 FAIL |
| HPOS | 8.2 | SUCCESS — 455 PASS / 0 FAIL |
| HPOS | 8.5 | SUCCESS — 455 PASS / 0 FAIL |

All four jobs passed. The test harness configures storage after WooCommerce installation, explicitly verifies the active mode, and activates the integrated plugin from its actual directory. A restore-hook test was corrected to dispatch the hook for the selected storage backend rather than checking whether a global WooCommerce action exists.

**Static validation:** [run #52571574257](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52571574257) — SUCCESS on PHP 8.2, 8.3, 8.4 and 8.5.

**Separate full runtime/browser workflow:** [run #52571574388](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52571574388) — still running at the time of this entry; not counted as passed here.

**Boundary:** This confirms the runtime smoke suite against the tested WooCommerce version and both order-storage backends. It does not replace broader version-compatibility testing across the plugin's full declared WooCommerce support range, nor manual Herd/browser acceptance.

---

## 342. Group Rules — published-list cache invalidation and order lifecycle regression coverage (2026-12-29)

**Branch:** `main`
**Test commit:** `8b6ac2840f69fab95025f6162aedeb4126ee4e04`

Extended the Group Rules runtime fixture to cover:
- Published-rule cache invalidation after WordPress post updates, including publication-state changes.
- Cache invalidation after changing a rule's `menu_order` through the WordPress post API, followed by a fresh list read that verifies the new order.
- Permanent rule deletion invalidating the published-rules list cache.
- Order status transitions and customer reassignment invalidating the affected Group Rules customer indexes and tracked totals.
- Order deletion and the restore lifecycle callback invalidating the corresponding customer's cached index and totals.

The restore regression currently invokes the registered storage-specific lifecycle hook directly. It verifies the handler's invalidation behavior, not the full WooCommerce trash/restore UI or HTTP flow.

**Validation status**
- Static checks ([run 52566163875](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52566163875)) — **SUCCESS** across PHP 8.2, 8.3, 8.4 and 8.5.
- WordPress/WooCommerce runtime ([run 52566163756](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52566163756)) — **SUCCESS** on PHP 8.2 and 8.5; 685 PASS / 0 FAIL on PHP 8.5.
- WooCommerce legacy/HPOS storage matrix — separate workflow added; first run exposed CI harness errors, corrected in commit `1bab3fc3`; rerun pending.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 341. JavaScript — regression suite alignment and CI verification (2026-12-19)

**Branch:** `main`
**Head at completion:** `0badcf9faa831a995e148a91be7432058b69fdb5`

Aligned the regression suite with the immutable-binding cleanup completed in stages 339–340. Corrected stale expectations for `const` and `let` in the registration-field handlers, offer selectors, report parsing/export, product variation handlers, sortable-list recovery and toolbar interactions. Corrected the malformed quoted HTML assertion and scoped the toolbar outside-click test to the actual toolbar listener. Added the missing test-section extraction for the placeholder Enter handler.

**Scope:** regression tests only. No production PHP or JavaScript source was changed during this validation repair.

**Test files updated:**
- `tests/js/admin-global-script-declarations.test.js`
- `tests/js/admin-global-ajax-failure-recovery.test.js`
- `tests/js/admin-registration-attachment-download-api-error.test.js`
- `tests/js/admin-reports-export-lifecycle.test.js`
- `tests/js/admin-reports-response-validation.test.js`

**Validation status**
- Static checks #3306 ([run 50529218572](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50529218572)) — **SUCCESS** on PHP 8.2, 8.3, 8.4 and 8.5. Each matrix completed PHP syntax checks, standalone validation, the JavaScript regression suite (**674 passed, 0 failed**), JS/JSX syntax checks and JSON validation.
- WordPress/WooCommerce runtime smoke #1423 ([run 50525073394](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50525073394)) — **SUCCESS** on source commit `a00898d8`. No production source files changed after that source commit.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 340. JavaScript — second-pass immutable snapshots in reports and admin UI (2026-12-19)

**Branch:** `main`
**Head:** `a782c0deb26c5f4a77bb8150475b96fffe4d6aba`

Continued the block-scoped binding audit after stage 339. Converted additional non-reassigned local snapshots to `const` in:
- Admin toolbar/searchbar HTML templates.
- Reports request: selected filters, response split array, parsed-array container, parsed chart series and all displayed metric values.
- Reports export: cached source data, chart/result arrays and export filename. The HTML row buffer remains `let` because it is concatenated incrementally.
- Dashboard chart date calculations: date, month, year and month length; loop index remains `let`.
- Offer PDF custom content objects: all nine conditional content objects now use `const`; `imgobj` and `docDefinition` remain `let` because they are reassigned.
- Stock visibility handlers: selected values and parsed field ID snapshots.
- Subaccount-transfer response message.
- B2C Special Group save: request object reference is `const`, while its checkbox-derived properties continue to be added dynamically.

**Validation invariants:** `admin/assets/js/adminglobal.js` remains free of `var` declarations. The second pass preserves mutable counters, text/HTML buffers, selection-mode flags, chart references and stateful request/timer references as `let`. Regression assertions were added for each touched area, including the mutable report export row and PDF font/object overrides.

**Representative source commits:** `6cc1431de0`, `ad7c7124f1`, `203fd56a6b`, `a96aaf5c6e`, `9edb9a2f38`, `b11930144e`, `683af05262`, `c0916a344e`, `3482180964`, `9260667c2a`, `28c5172e34`, `a00898d8af`.
**Latest test/record commit:** `a782c0deb2`.

**Validation status**
- Static checks #3301 ([run 50525077435](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50525077435)) — **QUEUED** for head `a782c0de).
- Runtime smoke #1423 ([run 50525073394](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50525073394)) — **QUEUED** for the immediately preceding source commit `a00898d8`.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 339. JavaScript — complete block-scoped binding cleanup in admin UI (2026-12-19)

**Branch:** `main`
**Head at completion:** `58ed33ced9c07d8d1dd8413561075029274be1b0`

**Scope:** `admin/assets/js/adminglobal.js` and `tests/js/admin-global-script-declarations.test.js`.

Completed the incremental binding cleanup across:
- Dynamic Rules: visibility selectors, condition parsing/serialization, add/delete handlers, one-time fee and All Products Except filtering.
- Offers: item-row creation, total calculation, hidden-field retrieval, PDF and email actions, modern Select2 selector initialization, selected product/price handling and prepopulation.
- User/registration administration: registration form data update, approval/rejection/deactivation/download actions, billing visibility, bulk group/subaccount operations, role and label quick-edit, shortcode copy controls and registration print snapshots.
- Product administration: tier/variation identifiers, bulk variation price updates and sortable lists with failed-request row restoration.
- Toolbar/search: bulk selection, tag/brand mutual exclusion with checkbox rollback, pagination preference, dashboard refresh and order customer synchronization.
- Charts: reports chart reuses one mutable Chartist reference; dashboard chart series are declared once with `let` and assigned by period branch.
- Module-level admin state: converted the mutable observer, controllers, page generation, report caches, request IDs/handles and timers to `let`; the admin timeout Set binding is `const`.
- Static page configuration (`availableposts`, `pages_have_assets`, `page_css_assets`) is now `const`.

**Result:** a scan of `admin/assets/js/adminglobal.js` found **zero `var` declarations**. Bindings that are reassigned or mutated as scalar state remain `let`; immutable references and configuration are `const`. Regression coverage was extended throughout the existing JS declaration test file, including state-mutability assertions and request/DOM rollback checks. Test-helper identifiers were also scanned for duplicate declarations; none were found.

**Representative source commits:** `93878ad0fd`, `6b3a4480b2`, `3f461e168e`, `fecd25a1b5`, `e3d12c41dd`, `20f20c2e97`, `3b31f7f546`, `173ab5ff5c`, `0baa292e9c`, `04e7e4a2d3`, `63323042bb`, `f729025064`, `2233482f39`, `2d47d1ee68`, `b775db5144`, `5d0e4425d6`.
**Latest test/record commit:** `58ed33ced9`.

**Validation status**
- Static checks #3276 ([run 50524480671](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50524480671)) — **QUEUED** for head `58ed33ce` at the time of this entry.
- WordPress/WooCommerce runtime smoke #1411 ([run 50524473346](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50524473346)) — **QUEUED** at the time of this entry; its head is immediately before the final test-only commit.
- Local Herd/browser acceptance — **NOT TESTED**.
- Admin JS is enqueued directly from `admin/assets/js/adminglobal.js`; no separate minified bundle was regenerated for this source-only admin change.

---

## 338. JavaScript — Admin UI, reporting and offer PDF bindings (2026-12-19)

**Source commits**
- Customer table and CRM references: `cae14c18256ffc3da77822329f37b0cd54e06f7f`, `439fce3080f13e35f6a23349db7778814244689c`, `4fe97182f02681fd42fe4b52232c2848d3129973`.
- Reporting quick links and admin top-menu URL parsing: `4ba471d790eab0b1ec9b0105326ece072d8b4f75`, `a4dc4c6c24f7bb3745fe7ed6a30fca4098b602eb`, `03cc8cabda2f4d350981b5ef06553b1499d2aae1`, `70639aa05ee5bd76b8d97e2650eaf55e300f96eb`, `dac96870d32d5954c5da722212dcbe4e9f91eee7`, `4ca30654dbe7ffc4e4e364f5c4a8c924629282bc`, `d4acb798ad08cf77e32549e24c9b654e8ba39902`.
- Offer PDF generation, email/download and admin page reload/settings handlers: `aba51548adcf69a62c122f6e128541a9c1f75e6b`, `30baf2e6da1ea4e5e5dbfaddeebaf80426df23c0`, `2287f70ad192298ccbd38822e528dd363856c5c9`, `2117c8be61f722aac84b1ce2977ce67f9a05bc08`, `fdadaeb73111571bcf6e57f991d406b5ac510fff`, `64139a6c30fe0d8c0e8189c941706f2afc608218`, `2586dbe05f6ddc508c4493401296d3fb6b5deb2a`, `7aa683a6adec11eab58f9034e8f1c2c64e02bc17`, `15522f25961ed1227b430ca71a51fec9e23f4817`, `aaf34569994f0976fefaf2bc00d5353ac254e7a1`.

**Regression-test work**
Added assertions for immutable customer-table/CRM references, report period date boundaries and mutable day/month formatting, admin top-menu URL parsing, offer PDF inputs/arrays/custom content/font overrides, offer email/download request snapshots, AJAX page reload and logged-out group settings. Updated stale CRM section markers and declaration expectations as the source migrated from `var`/unnecessary `let` to block-scoped declarations. Test maintenance commits include `a0e4611de736821069cc77a8557f9200e087210f`, `525c3772a8fa27fe71dac716876bc0fc87c062f5`, `3ca433fd0160704d512e885af949a731182d3604`, `b9ed020e552219d5071917700055b36da2cba955`, `26a6604ccc925dcc985d689cf414b9019929aaad`, `94ff9e0dbb65409192ee9a3bdecb1ecd4f3ab9aa`, `ac7c485475b74ba77335d36b56948d6946e58c25`, `b4acbffb0062b8a272f8d261640bbbaa3646c49d`, `dce6eb86b5c50f5b98a039e44699233047042f4f`, `767ac9512b354acf6016b27c72ae3636f9d61738`, `01fe9a5595e3efd5efed8d5808d59c0eb876f4db`, `619a2ceed0011310821fe5c2006a5f491e998544`, `5eb55de2db4dcf75525fe0f958495134b52a04ae`, `f0efebfe6cf57a9aa231bc46d96c7df6a2ff9c71`, `866482206edc29fa99a9f4cd9cca243671810a33`, `8dfd9a4891d1df1eb8bee21564527368a17f1549`, `2ffbafccf429b89287258873d0408c323a2b1187`, `035207fe81d2cd35edbccbe5426e52bce5659a1d`, `d532c116ee4122cef45d00e27310d6cbbf2eaba1`, `bfa5436b90c3aeed6bac7f266ebc3db8fe95350d`, `ef6e5f33dc22257e3192ff586bd7b7f05877e96f`, `f56cbcafda91bebc4e13e82178bad6d136ee0981`.

**Validation status**
- Previous static-check runs #3107–#3110 passed for the earlier page-switch/navigation cleanup.
- Newer runs after the customer-table/report/PDF changes are still queued or in progress. Latest visible Static checks #3155 (head `f56cbcaf`) and runtime smoke #1353 (head `aaf34569`) were **QUEUED** at the time of this entry.
- Local Herd/browser acceptance: **NOT TESTED**.

---

## 337. JavaScript — Admin page-switch immutable references (2026-12-19)

**Source commits:** `5ddb437d26942461e6b246a4deff5513f3332af3`, `141055632e2944bbf89136221f75d04d7a1866c8`.
**Regression-test commits:** `e017812947b5d72d900151d2c5ce04af6b165f9d`, `0d0f1a45455ce4d532ee2847634f2afba6993a86`.
**Test-extractor corrections:** `b6585feec3af548083e018a966a599a0cf8d78cf`, `0167c224b4c1abf5dda170b10998142a1734dce0`, `5e377afb8b8c0cb0cdca8ef50092e6fd6e107106`, `fb208b00acaf45facb988ff122cc65e33c09d390`.

Changed seven non-reassigned local bindings in the admin AJAX page-switch flow to `const`: the page-switch request, CSS polling callback, CSS filename/link/load-state snapshots, dashboard preloader markup and navigation response generation snapshot. Mutable navigation slug state remains mutable. No AJAX payload, request ordering, timer behavior, CSS polling condition, DOM update or callback sequencing was intentionally changed.

Updated the related page-switch regression assertions and corrected stale source-section markers in the admin JavaScript tests. The latter had continued to expect previous `var` declarations after the corresponding source bindings had already become `const`.

**Validation status:**
- Static checks #3105 ([run 50515330337](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50515330337)) — **SUCCESS** across PHP 8.2, 8.3, 8.4 and 8.5, including PHP syntax, standalone validation and JavaScript regression tests.
- WordPress/WooCommerce runtime smoke #1331 ([run 50515261069](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50515261069)) — **IN PROGRESS** at this entry.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 336. JavaScript — Bulk Order pagination bindings (2026-12-19)

**Source commits:** `9ca4c3fb0107d0d730b5fe8580d23b62993a3220`, `09a3f76148b0e7f43e53c7f95e9bb5f8b486987e`, `a7bb5b08b88c7f7f3c04d7106803268fdab30b1f`.
**Regression-test commits:** `68020bb86465f4843fe157f919b25a84c1fd4697`, `650aa2e86850886f7e3bd76d48a14757e5241a7e`, `4e1f9b1b650a250141483c0825590bbcb84eee4c`.
**Test-extractor correction:** `794caeed8ca558f87be579c7ac62add415137c75`.
**Production bundle commit:** `2324b654c9f0cf980ed792414c803742ce3db43c` (workflow #225).

In the pagination click handler and `executePaginationLogic()`, changed the click target, form wrapper, jQuery button wrapper, pagination element, attribute values, attribute array, multiselect mode, request payload object, saved pre-request HTML and error-recovery content container to `const`. The payload object and attribute array continue to receive dynamic properties/items. The parsed response and response object were also changed from `let` to `const`; the HTML buffer remains mutable because it is filled while iterating the response.

Added regression assertions for click routing, the failed multi-add guard, pending-request state, payload serialization, saved-HTML restoration, response parsing and HTML assignment. The Cream search clear-handler test extractor was corrected to use its unique `const clearButton` declaration rather than a whitespace-sensitive fragment.

**Validation status:**
- Production bundle workflow #225 — **SUCCESS**; refreshed `public.min.js` committed as `2324b65`.
- Static CI #2935 ([run 50480985487](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50480985487)) — **QUEUED** at this entry.
- Static CI #2936 ([run 50480994335](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50480994335)) — **QUEUED** at this entry.
- Runtime CI #1259 ([run 50480882476](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50480882476)) — **IN PROGRESS**; Runtime CI #1260 ([run 50480985418](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50480985418)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 335. JavaScript — Cream Bulk Order search request and response bindings (2026-12-19)

**Source commits:** `79c8c7cea4f7741fa80a9ebff74daceb172deece`, `de2ea7413a7cfbc5e51794526869da2e5f0d3416`, `cbcbc6c37f51a6b99407293cd5de91073aa232af`, `f0f66f3ab69e38ae715cf2e6acd5620d12643d92`.
**Regression-test commits:** `f524570e3a3e23f4483e0b95e4a095666583de05`, `6333e9ad172555ea88bf61fd602a6f70ced31a83`, `a005b629139f5f692a7f1b67bcbfd9429055d4b8`, `0fe1b1f5f3d5b7613207096ab4dc6d1ccba79481`.
**Production bundle checkpoint:** workflow #219, bundle commit `e85f838e9fbcae69c0dae692edc5d3c430234105`; later final source changes are included in workflow #225 / commit `2324b654c9f0cf980ed792414c803742ce3db43c`.

Completed the Cream search handler's declaration cleanup. The handler now has no remaining `var` declarations. Read-only input, request and response snapshots use `const`; the `html` buffer remains `let` because the AJAX response loop assigns the received HTML to it. The multiselect mode selection is expressed as one equivalent ternary `const`, preserving the same yes/no condition. Dynamic `attr_*` payload properties are still added to the request object.

The tests cover debounce/search-generation tokens, filters, stock/sort values, dynamic attributes, serialized request payload, parsed response map and HTML rendering. A later pagination/cream-search test run exposed a whitespace-dependent extraction bug in the clear-handler test; fixed separately in record 336.

**Validation status:**
- Production bundle workflow #219 — **SUCCESS** on its source revision; the latest combined production bundle is recorded in entry 336.
- Static CI #2920–#2927 — earlier attempts **FAILED** on outdated or malformed test extractors; do not treat those as production-code failures. The clear-handler extraction fix is included in the queued final runs #2935/#2936.
- Runtime CI — latest applicable run #1259 was **IN PROGRESS** at this entry; no pass is claimed.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 334. JavaScript — Bulk Order cart, multiselect and filter handlers (2026-12-19)

**Source commits:** `116d4f8646824bc5d1c022bfd7029480cc3eed2b`, `3c81869782529901a14a31163fbaa71949c1c3ab`, `420d337ea599c02c5ce2f3a74b35f33b737cea78`, `fda5de0e58b13c43dae95eb7898305fabbabc658`, `7824be809a98c9a648d1ef38f15ce986068bc07c`, `0dcb2550fa011de2827a8902229a5c4fadc369cd`.
**Regression-test commits:** `783ff83c06a6f6e2537a0032ec2512f034ea657e`, `289de48576d493a037cce3186c2db05648e3294d`, `2ad1e57ceeb11e8d8b7127d66743c2d95f83be1d`, `9a7378f613afa659a7c0a3f8b6546415945f3f85`, `db50cb5ccacf32c0a24ac96e7ccc45f5f433f95f`, `7a2f505dfd8e43251e81892673fd5b6968683483`.
**Production bundle checkpoint:** workflow #217, bundle commit `2f21c1d9c05fa3ce7af1724b0bb8183a20e689a3`; subsequent source changes are included in workflow #225 / commit `2324b654c9f0cf980ed792414c803742ce3db43c`.

Changed read-only click targets and container/DOM references in the cart, checkout, multiselect, search indicator, search clear and filter selection handlers to `const`; ancestor traversal variables remain `let` because they are advanced through `parentElement`. The delegated filter handler now uses immutable references for selected attribute/category/sort/stock values and lists. Existing activation checks, filter state updates, bubbling input events, search clear/focus behavior and navigation targets remain unchanged.

**Validation status:**
- Static CI #2911 ([run 50480254518](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50480254518)) — **SUCCESS** across PHP 8.2–8.5 for the earlier cart/multiselect changes and corrected regression suite.
- Static CI #2918/#2919 and #2920/#2921 — earlier attempts were **QUEUED/FAILED** on intermediate revisions; the later test run history is recorded in entries 335–336.
- Production bundles were regenerated; latest combined bundle is #225 / `2324b65`.
- Runtime CI #1252/#1253 — in progress at the time of their respective triggers; no runtime pass is claimed here.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 333. JavaScript — Cream multi-add state bindings (2026-12-19)

**Source commit:** `d53e96970190874cee89bdabededb326730d1e77`.
**Regression-test commit:** `5cecc0f8667d8e6bc64d5ff170828504ffff0974`.
**Production bundle commit:** `15f690be4c342dd3293491e477388dfd5db51e67`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Changed the cream plus/minus handler's `quantityInput` DOM reference to `const`. In the selected-product portion of the multi-add handler, changed `classes`, `theme` and `productID` to `let` because fallback/lookup assignments update them, and changed the derived `classList` to `const`. The validity checks, product selection, quantity step actions and dispatched `input` event remain unchanged.

**Validation status:**
- Production bundle workflow #205 — **SUCCESS**; refreshed bundle committed as `15f690b`.
- Static CI #2888 ([run 50479495597](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50479495597)) — **SUCCESS** across PHP 8.2–8.5, including the expanded multi-add regression assertions.
- Runtime CI #1240 ([run 50479483758](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50479483758)) — **IN PROGRESS**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 332. JavaScript — purchase-list product lookup and Cream step controls (2026-12-19)

**Source commit:** `15196eb9fea25a19068f89133496618c8a894877`.
**Regression-test commit:** `dd82e9cade4fe568855ef9ff4de741bea9d0ed6f`.
**Production bundle commit:** `8d35a9958996bb502b4ee2eee9ea5b5f964a9698`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Changed the selected product ID accumulator to `let` and the class-token snapshot to `const`. In the Cream quantity step handler, changed `plusButton`, `minusButton` and `stepButton` to `const`. Added targeted regression assertions for the product-ID lookup, stock lookup and retained stepUp/stepDown plus bubbling `input` event contract.

**Validation status:**
- Production bundle workflow #204 — **SUCCESS**; refreshed bundle committed as `8d35a99`.
- Static CI #2886 ([run 50479432085](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50479432085)) — **SUCCESS** across PHP 8.2–8.5.
- Runtime CI #1239 ([run 50479415846](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50479415846)) — **IN PROGRESS**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 331. JavaScript — final bottom-total DOM binding in Bulk Order totals (2026-12-19)

**Source commit:** `aa0c700723ae0e313f16845a8403a768aef76e31`.
**Regression-test commit:** `179d1da519663493075e7f85044da76d2a123142`.
**Production bundle commit:** `2a8134632eb0dd96d0f720a43cdab4a0e44f0510`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Finished the `calculateBulkOrderTotals()` cleanup by changing the final read-only `bottomTotalElement` DOM reference from `var` to `const`. Added regression assertions for the declaration and the existing asynchronous price-render target. The selector fallback and AJAX callback behavior are unchanged.

**Validation status:**
- Production bundle workflow #203 — **SUCCESS**; refreshed bundle committed as `2a81346`.
- Static CI #2878 ([run 50479179753](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50479179753)) — **SUCCESS** across PHP 8.2–8.5; this run verifies the preceding second-pass batch.
- Static CI #2880 ([run 50479280780](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50479280780)) — **SUCCESS** across PHP 8.2–8.5, including production-bundle verification and the final bottom-total regression test.
- Runtime CI #1238 ([run 50479271013](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50479271013)) — **IN PROGRESS**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 330. JavaScript — bulk-order totals second-pass bindings (2026-12-19)

**Source commit:** `a2fb64856a78ce9db2dfefeb7e97f1b5fb4c0148`.
**Regression-test commit:** `d0793931de43a4b48794980f32dd4153c18367e6`.
**Correction to regression assertion:** `4b44d144c2e017079fe9f59bd73f21d1cb4ff623`.
**Production bundle commit:** `32f1c05d171551ba43cbf063875b18d41bf68fae`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

In the second product-line pass of `calculateBulkOrderTotals()`, changed `classList`, `sumupvarqty` and the accounting subtotal element reference to `const`; changed the tier-price temporary `tempvalue` to `let` because it is normalized conditionally; and changed `currentBulkOrderForm` to `const`. No quantity aggregation, tier selection, subtotal formula, or rendering behavior was intentionally changed.

The initial regression run #2877 exposed an incorrect test expectation: the source obtains the DOM form from `currentline.closest(...)[0]`, not from `currentBulkOrderForm.closest(...)`. The test was corrected without changing production source.

**Validation status:**
- Production bundle workflow #202 — **SUCCESS**; refreshed bundle committed as `32f1c05`.
- Static CI #2877 — initial attempt **FAILED** only on the incorrect assertion described above.
- Static CI #2878 ([run 50479179753](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50479179753)) — **SUCCESS** across PHP 8.2–8.5 after the assertion correction.
- Runtime CI #1237 ([run 50479101183](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50479101183)) — **IN PROGRESS** at the time of entry.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 329. JavaScript — bulk-order subtotal bindings (2026-12-19)

**Source commit:** `c2ec6b89a8b3dd23dbcd32503e4bb2a7aab99d94`.
**Regression-test commit:** `062797edce798de883b1497b2df163cf9b87d565`.
**Production bundle commit:** `7802f07d48393162f9d89f7b86391208e60ab2cc`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

In the first pass of `calculateBulkOrderTotals()`, changed the tier-price temporary `tempvalue` from `var` to `let` because it is normalized conditionally; changed `emptyProductID` from `var` to `let` because the selected product ID is assigned while iterating class tokens; and changed three read-only `subtotalElement` DOM references from `var` to `const`. Added focused regression assertions for all five declaration changes and retained checks for the normalization, selected-product lookup and accounting-subtotal rendering branches. No pricing formula, AJAX payload, callback order, or rendering behavior was intentionally changed.

**Validation status:**
- Production bundle workflow #201 — **SUCCESS**; refreshed bundle committed as `7802f07`.
- Static CI #2873 ([run 50478856781](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50478856781)) — **SUCCESS** across PHP 8.2, 8.3, 8.4 and 8.5, including production-bundle verification and the standalone JavaScript regression suite.
- Runtime CI #1236 ([run 50478842804](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50478842804)) — **IN PROGRESS** at the time of this entry; no runtime result claimed.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 328. JavaScript — bulk-order mode snapshots (2026-12-17)

**Source commit:** `abfe5bbe10edbaaa055216769e48ddb1ce924e0a`.
**Regression-test commit:** `eb2c27df3c72890201063fe9948e74f2daa4e87c`.
**Files:** `public/assets/js/public.js`, `tests/js/public-script-declarations.test.js`; production minified bundle is generated by the existing workflow.

Changed the two bulk-order mode snapshots, `isIndigo` and `isCream`, from `var` to `const`. Both values are read-only after their initial DOM lookups. Added a focused regression test confirming the immutable declarations and the existing Indigo-mode conditional branches. No bulk-order mode detection or rendering behavior was intentionally changed.

**Validation status:** source and regression-test commits pushed to `main`; CI is pending. The preceding accounting-subtotal pass confirmed production bundle generation, but its Static CI run exposed 33 JavaScript test failures across unrelated existing test areas (including stale source-shape expectations and VAT lifecycle extraction). Those failures are being tracked separately and are not attributed to this two-binding change. Local Herd/browser acceptance has not been run.

---

## 327. JavaScript — accounting subtotal helper bindings (2026-12-17)

**Source commit:** `1291d58441250db3ee1c263108dd22a0874374d2`.
**Regression-test commit:** `b0bb4266f1c3bd83785a9925210af1353deb5b5a`.
**Files:** `public/assets/js/public.js`, `tests/js/public-script-declarations.test.js`; production minified bundle is generated by the existing workflow.

In the accounting-subtotal area-scope helper, changed `scopeId` from `var` to `let` because it is initialized from the WeakMap and assigned a new ID when no entry exists. In the formatter, changed the request-generation snapshot `current_request_id` and the `URLSearchParams` payload reference `datavar` from `var` to `const`. Added a focused regression test for the mutable/immutable declarations and verified that the request-generation guard and serialized request body remain present. No request payload, timing, or callback behavior was intentionally changed.

**Validation status:** source and regression-test commits pushed to `main`. Production bundle generation and CI results are pending; local Herd/browser acceptance has not been run.

---

## 326. JavaScript — cream bulk-order variation visibility bindings (2026-12-17)

**Source commit:** `f99d5eab8e43a9ca73d2ce9bf1bbfbf7ba06c3c4`.
**Final regression-test commit:** `1b16568ce1597bf295e265452ee1af83fb9f6490`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

In the cream bulk-order variation-visibility click handler, changed the DOM button, parent product ID, matching variation rows and parent container references to `const`. In the back-to-top click handler, changed its DOM button reference to `const`. Added bounded regression tests for both handlers, including assertions that visibility toggles still add and remove the existing row classes and that the back-to-top action remains present. No runtime behavior was intentionally changed.

**Validation status at entry:**
- Production bundle workflow #143 ([run 50046071107](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50046071107)) — **QUEUED**.
- Static CI #2664 ([run 50046105275](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50046105275)) — **QUEUED**; this run includes the final regression-test commit.
- Runtime CI #1162 ([run 50046071092](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50046071092)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 325. JavaScript — bulk-order save-list handler bindings (2026-12-17)

**Source commits:** `65645c0d5e1cc6bbb40618e75dc8486ea392bf98`, `01e59a1ca67886c28724cd08122bcbe256d14213`, `502f182b0d5d79c0d157ea080340d201f5aea819`.
**Final regression-test commits:** `57c2b36a29545cd5b1f107de31ae9fc8faf181d5`, `fa36b64def20c3278cce9763352054fef748de97`, `ed2afe57f8c1b5981d908e777375f67dd0c4a0b6`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

In the bulk-order save-list handler, changed read-only lookups and snapshots to `const`: `saveButton`, `title`, `selectedProductClass`, `productID`, `quantityField`, `quantity`, `buttonOriginal`, `buttonIcon`, `loader`, `idString`, `price`, `id` and the `URLSearchParams` request object reference `data`. Kept `productString` and `priceListString` mutable because they accumulate serialized values. Added a bounded save-list handler regression test covering all declarations and the price-list append operation.

**Validation status at entry:**
- Production bundle workflow #124 ([run 50043007165](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50043007165)) — **QUEUED**.
- Static CI #2624 ([run 50043025628](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50043025628)) — **QUEUED**.
- Runtime CI #1143 ([run 50043007008](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50043007008)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 324. JavaScript — bulk-order quantity clamp and add-line handlers (2026-12-17)

**Source commits:** `27b9063b5f696c0220a94077bb2accbfae06c422`, `1c9e35b2b2e314789169cf6c683b27e5017d268c`.
**Final regression-test commits:** `b4625164d846b8845d397f0980a4fd58b5345610`, `1e9b92da4fbc931eb65a0e70a146dbeac866eceb`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Started the Bulk order form cleanup. In the Indigo quantity clamp, changed the input reference and parsed `value`, `min` and `max` snapshots to `const`. In the add-line handler, changed `button`, `templateElement`, `insertionPoint` and the generated `template` string to `const`. Added bounded handler extraction and focused declaration tests.

**Validation status at entry:**
- The production build for source commit `1c9e35b2b2e314789169cf6c683b27e5017d268c` was superseded by a newer JS commit and cancelled; the current production build is recorded in entry 325.
- Static CI #2618 ([run 50042825376](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50042825376)) — **QUEUED**.
- Runtime CI #1140 ([run 50042800444](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50042800444)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 323. JavaScript — subaccount approval payload binding (2026-12-17)

**Source commit:** `7e697a9a606e9ec49a155ba53b59fd51c8a70bbb`.
**Final regression-test commit:** `70244cae97ec0ba2ae4199d6e330cfe25e04b3fa`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Changed the remaining approval-order AJAX payload reference `datavar` from `var` to `const`. The object contents remain unchanged; only the local binding is immutable. Added a regression assertion to the bounded Subaccounts approval-handler test. Together with the preceding passes, the Subaccounts section now has no remaining `var` declarations: mutable local state uses `let`, and read-only bindings use `const`.

**Validation status at entry:**
- Production bundle workflow #119 ([run 50042521485](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50042521485)) — **QUEUED**.
- Static CI #2613 ([run 50042548608](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50042548608)) — **QUEUED**.
- Runtime CI #1138 ([run 50042521480](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50042521480)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 322. JavaScript — subaccount order rejection state bindings (2026-12-17)

**Source commit:** `67e908c6819faaf662dc6e702987e51c6df9caee`.
**Final regression-test commit:** `d027eaeb5bc446aa13c3915188b239abe43f1a0d`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

In the subaccount order rejection/cancellation handler, changed `rejectionReason` from `var` to `let` because the prompt result is assigned conditionally. Changed the `URLSearchParams` request payload binding `datavar` to `const`. The regression test now verifies the mutable declaration, the conditional assignment and the immutable request payload reference.

**Validation status at entry:**
- Production bundle workflow #118 ([run 50042351735](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50042351735)) — **QUEUED**.
- Static CI #2610 ([run 50042398105](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50042398105)) — **QUEUED**.
- Runtime CI #1137 ([run 50042351616](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50042351616)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 321. JavaScript — subaccount approval handler bindings (2026-12-17)

**Source commit:** `bf5b47e2a885d0527206f8b93f2c45eede5974b1`.
**Final regression-test commit:** `02b4d4db315865cfcab3523a2f13b402012066e2`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

In the Subaccounts order-approval flow, changed the two purchase-permission lookups, `approveOrderButton`, `orderid` and `approveOrderWasDisabled` to `const`. The prior button-disabled state is retained for error recovery but is not reassigned locally. Added a bounded approval-handler regression test for these five bindings.

**Validation status at entry:**
- Production bundle workflow #116 ([run 50042090830](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50042090830)) — **PENDING**.
- Static CI #2604 ([run 50042090928](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50042090928)) — **QUEUED**; final regression-test run expected after test commit.
- Runtime CI #1135 ([run 50042090822](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50042090822)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 320. JavaScript — update and delete subaccount request bindings (2026-12-17)

**Source commit:** `fb0f4a1492139e71342aecf75e0c1500aee3c588`.
**Final regression-test commit:** `0831f0d0dc22c49ba1fc442f5092eb4614fafdd7`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Finished the update-subaccount handler's custom-field list binding by changing `customfields` to `const`; its per-field `value` remains mutable because it may fall back from an input to a select. In the delete-subaccount handler, changed `deleteSubaccountButton`, `deleteSubaccountButtonOriginal`, the AJAX `datavar` object and `requestBody` to `const`. Added a bounded delete-handler extraction and regression test.

**Validation status at entry:**
- Production bundle workflow #115 ([run 50041973287](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50041973287)) — **PENDING**.
- Static CI #2602 ([run 50041998718](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50041998718)) — **QUEUED**.
- Runtime CI #1134 ([run 50041973207](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50041973207)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 319. JavaScript — subaccount update permissions and payload bindings (2026-12-17)

**Source commits:** `67be278eaa53f538566a7771b6193b72948bb51f`, `45d03dfe5a55f3b3a06a931c5f676c5f36df8539`.
**Final regression-test commit:** `2f7005934e6fa1d1d0dc409fe699bc45b7912ed7`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Continued the update-subaccount handler cleanup. Changed `phone`, all seven permission snapshots, `updateButtonOriginal` and the AJAX `datavar` object reference to `const`. The object continues to receive custom-field properties; the mutable custom-field `value` fallback remains unchanged. Expanded the bounded update-handler regression test to cover all fifteen immutable bindings.

**Validation status at entry:**
- Production bundle workflow #114 ([run 50041852291](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50041852291)) — **QUEUED**.
- Static CI #2599 ([run 50041873352](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50041873352)) — **QUEUED**.
- Runtime CI #1133 ([run 50041852436](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50041852436)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 318. JavaScript — finish create-subaccount permissions; start update handler (2026-12-17)

**Source commits:** `847b73d0e7bdca918b2ef3d59a3ed2d7f1aa18ca`, `94436a493df9236a5f84cbb9c315bcb6f2a03ec9`.
**Final regression-test commit:** `619b451f12d618ec3afebd0410a7ccb01ec8d49e`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Completed the create-subaccount handler's read-only permission snapshots by changing `checkboxViewConversations` and `checkboxViewLists` to `const`. Began the update-subaccount handler cleanup and changed `updateButton`, `subaccountId`, `name`, `lastName` and `jobTitle` to `const`. Added separate bounded tests for create and update handlers.

**Validation status at entry:**
- Production bundle workflow #112 ([run 50041689209](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50041689209)) — **QUEUED**.
- Static CI #2594 ([run 50041711778](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50041711778)) — **QUEUED**.
- Runtime CI #1131 ([run 50041689187](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50041689187)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 317. JavaScript — remaining create-subaccount profile bindings (2026-12-17)

**Source commit:** `972dc22d8c7a0291cf6351a208c4d7ac85561459`.
**Final regression-test commit:** `6bf0ef27da55085751153f0203075565fa74fe02`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Continued the create-subaccount handler cleanup. Changed five read-only bindings to `const`: `jobTitle`, `phone`, and the `checkboxViewOrders`, `checkboxViewSubscriptions` and `checkboxViewOffers` permission snapshots. Extended the focused regression test to cover all fifteen immutable create-handler bindings changed in entries 315–317.

**Validation status at entry:**
- Production bundle workflow #110 ([run 50041527937](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50041527937)) — **QUEUED**.
- Static CI #2589 ([run 50041546089](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50041546089)) — **QUEUED**.
- Runtime CI #1129 ([run 50041527941](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50041527941)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 316. JavaScript — new subaccount request bindings (2026-12-17)

**Source commit:** `93aa95feed6c972d7a00e2f2f8c0d337898b623a`.
**Final regression-test commit:** `142be9b6533e07ce193f39020af0f6b52eccdf27`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Continued the Subaccounts cleanup. In the create-subaccount handler, changed five read-only bindings to `const`: `buttonoriginal`, the AJAX payload object reference `datavar`, `customfields`, `checkboxBuy` and `checkboxBuyApproval`. The payload object is still populated with dynamic custom-field properties; only its local reference is immutable. Kept custom-field `value` mutable because it falls back from input to select. Extended the focused handler regression test to cover all ten immutable bindings changed in entries 315–316.

**Validation status at entry:**
- Production bundle workflow #109 ([run 50041413533](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50041413533)) — **QUEUED**.
- Static CI #2586 ([run 50041436772](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50041436772)) — **QUEUED**.
- Runtime CI #1128 ([run 50041413610](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50041413610)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 315. JavaScript — create subaccount input bindings (2026-12-17)

**Source commit:** `a0c3e05bf05e6c705eaa7e4dd3f126299da07fce`.
**Final regression-test commit:** `ee37da2101f61ea43e25f953b6d54b1a1368455c`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Started the Subaccounts section. In the create-subaccount handler, changed five read-only bindings to `const`: the clicked `createSubaccountButton`, `email`, `password`, `name` and `lastName`. Kept `username` mutable because it is initialized with a sentinel and replaced when username input is enabled. Added a bounded create-subaccount handler extraction and regression assertions for all five immutable bindings.

**Validation status at entry:**
- Production bundle workflow #108 ([run 50041280611](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50041280611)) — **QUEUED**.
- Static CI #2583 ([run 50041318335](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50041318335)) — **QUEUED**.
- Runtime CI #1127 ([run 50041280597](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50041280597)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 314. JavaScript — mutable VAT validation state (2026-12-17)

**Source commit:** `b08cbb48c46f074e722a429b46c4edf1206c46c4`.
**Final regression-test commit:** `8e4467a1f8a5aaec61c0e62f443cb4a9436bee08`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Changed the three remaining mutable bindings in the registration VAT validation handler from `var` to `let`: `vatnumber`, `vatNumberField` and the billing/shipping `countryField`. Each is populated or replaced in conditional branches. Added regression checks for the declarations and their fallback assignments.

**Validation status at entry:**
- Production bundle workflow #107 ([run 50041150982](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50041150982)) — **QUEUED**.
- Static CI #2579 ([run 50041151023](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50041151023)) — **QUEUED**; final regression-test run expected after test commit.
- Runtime CI #1126 ([run 50041151734](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50041151734)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 313. JavaScript — registration submit guard lookups (2026-12-17)

**Source commit:** `c9d13308776aafbc95b63b6f3c789b323dac0426`.
**Final regression-test commit:** `24a32071c0c9c4f3914892805453f8dcc27ae8f0`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Changed the three final registration submit guard lookups to `const`: `submitButton`, `countryContainer` and `countryField`. Added exact declaration checks in the Custom Registration Fields regression test.

**Validation status at entry:**
- Production bundle workflow #106 ([run 50041046859](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50041046859)) — **QUEUED**.
- Static CI #2576 ([run 50041046855](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50041046855)) — **QUEUED**; final regression-test run expected after test commit.
- Runtime CI #1125 ([run 50041046968](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50041046968)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 312. JavaScript — checkout required validation bindings (2026-12-17)

**Source commit:** `5657ff03628c5113c5a643acf76b6231c2811735`.
**Final regression-test commit:** `55b574c5adb02372059f333ea610d0ff66a68482`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

In the Custom Registration Fields checkout-required validation handler, changed `fields` and four branch-local `parent`/`text` bindings from mutable declarations to `const`. These values are read only while the mutable `invalid` flag remains `let`. Added a bounded extraction of the checkout-validation subhandler and assertions for the exact declaration counts.

**Validation status at entry:**
- Production bundle workflow #105 ([run 50040961712](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50040961712)) — **PENDING**.
- Static CI #2573 ([run 50040961733](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50040961733)) — **QUEUED**; final regression-test run expected after test commit.
- Runtime CI #1124 ([run 50040961803](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50040961803)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 311. JavaScript — cookie and delivery-country state scoping (2026-12-17)

**Source commit:** `afebf2b0d92d998bb4bede8e05a4810f32de78b5`.
**Final regression-test commit:** `6e83aa7fb77738aa21bcf00e3c991098f6188c74`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

In Custom Registration Fields, changed mutable `expires` and required-field `invalid` flags from `var` to `let`; both are assigned in later branches. Changed the delivery-country snapshot `selectedCountry`, request-generation snapshot `requestGeneration` and URLSearchParams `datavar` reference to `const`. Added regression assertions for all five declarations and their mutable state updates.

**Validation status at entry:**
- Production bundle workflow #104 ([run 50040802279](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50040802279)) — **QUEUED**.
- Static CI #2570 ([run 50040802198](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50040802198)) — **QUEUED**; final regression-test run expected after test commit.
- Runtime CI #1123 ([run 50040801995](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50040801995)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 310. JavaScript — VAT validation request bindings (2026-12-17)

**Source commit:** `90cd7b5d53317b0062bee6d7a1a5fe569b0925fe`.
**Final regression-test commit:** `a67393e1f1e376836f2529cd7ea08ac18f88434e`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Changed five read-only bindings in the registration VAT validation path to `const`: the resolved `country`, `vatValidationSnapshot`, cookie `date`, `shippingCountryField` and the AJAX `datavar` payload object reference. Kept `countryField` mutable because it falls back from billing country to shipping country when needed. Added focused declarations assertions, including the VAT validation action payload.

**Validation status at entry:**
- Production bundle workflow #103 ([run 50040692127](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50040692127)) — **QUEUED**.
- Static CI #2567 ([run 50040692103](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50040692103)) — **QUEUED**; final regression-test run expected after test commit.
- Runtime CI #1122 ([run 50040692195](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50040692195)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 309. JavaScript — VAT validation field lookup bindings (2026-12-17)

**Source commit:** `f23d49fe5725f89e90e5ee180e1173e4e02527d8`.
**Final regression-test commit:** `25260a3801de34a8bec5915f6d62b03a702ef3b4`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Changed five read-only lookup bindings in the VAT validation click handler to `const`: `vatnumberfieldid`, `vatNumberBlocksField`, `vatnumberblocks`, `registrationVatField` and `containerVatField`. Kept `vatnumber` and `vatNumberField` mutable because the handler selects and assigns them from alternative registration/shipping VAT inputs. Added exact declaration assertions to the registration-section test.

**Validation status at entry:**
- Production bundle workflow #102 ([run 50040581887](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50040581887)) — **QUEUED**.
- Static CI #2564 ([run 50040581948](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50040581948)) — **QUEUED**; final regression-test run expected after test commit.
- Runtime CI #1121 ([run 50040581925](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50040581925)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 308. JavaScript — registration timers and validation generations (2026-12-17)

**Source commit:** `15535b3b87148b065c19b6dabc6c46d1dfe3d8af`.
**Final regression-test commit:** `a2a25981fbcbb5d25c60d88504eb9181a74dcaea`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Changed five persistent mutable state bindings in Custom Registration Fields from `var` to `let`: selected-role state timer, billing-country checkout timer, payment-method checkout timer, VAT-validation generation counter and delivery-country VAT generation counter. All are reassigned or incremented by their respective handlers. Added regression assertions for the block-scoped declarations and generation updates.

**Validation status at entry:**
- Production bundle workflow #101 ([run 50040390511](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50040390511)) — **QUEUED**.
- Static CI #2559 ([run 50040390553](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50040390553)) — **QUEUED**; final regression-test run expected after test commit.
- Runtime CI #1120 ([run 50040390579](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50040390579)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 307. JavaScript — VAT field change handler bindings (2026-12-17)

**Source commit:** `72f5d8e367274a665ba11dcec0105d2c19dca63f`.
**Final regression-test commit:** `b061f7746d2dfaf57a281f0e5d1ba6d18eadc354`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Changed five read-only values in the Custom Registration Fields VAT handlers to `const`: `currentCountry`, `vatInput`, `vatFieldId`, `validateButton` and the `validatedVat` cookie match. Kept `vatnumber`, `vatNumberField` and the billing/shipping `countryField` as mutable state because they are assigned in conditional branches. Extended the focused regression test with exact declaration assertions.

**Validation status at entry:**
- Production bundle workflow #100 ([run 50040308735](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50040308735)) — **QUEUED**.
- Static CI #2556 ([run 50040308634](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50040308634)) — **QUEUED**; final regression-test run expected after test commit.
- Runtime CI #1119 ([run 50040308730](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50040308730)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 306. JavaScript — VAT country comparison bindings (2026-12-17)

**Source commit:** `33fdecff52a9f070126d5995f5b8cb419a9270e6`.
**Final regression-test commit:** `29f9b536f585b3c2f8bc6f7c6abf5d6b5b0ccb0f`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Continued the Custom Registration Fields cleanup. Changed five read-only values to `const`: normalized `vatCountriesValue` and `billingCountryValue` after checkout updates, the VAT country selector string, the event's `vatCountryField` reference and its `previousCountry` snapshot. The current country value remains a separate assignment and is handled in a later pass. Added exact regression assertions for all five declarations.

**Validation status at entry:**
- Production bundle workflow #99 ([run 50040171469](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50040171469)) — **SUCCESS**; generated `public.min.js`.
- Static CI #2553 ([run 50040171431](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50040171431)) — **QUEUED**; final regression-test run expected after test commit.
- Runtime CI #1118 ([run 50040171311](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50040171311)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 305. JavaScript — registration country and checkout listeners (2026-12-17)

**Source commit:** `6baa3927dbb32e383cdf2387ebdbedf9412aebb1`.
**Final regression-test commit:** `3bc35209fe687cbda7c3a5b0b5295ff6b53563e9`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Continued the Custom Registration Fields cleanup. Changed five read-only bindings to `const`: the My Account VAT-country placeholder, the billing-country and payment-method event targets, and the VAT-country list and billing-country values read after WooCommerce's `updated_checkout` event. Added exact declaration checks to the focused registration-section regression test.

**Validation status at entry:**
- Production bundle workflow #98 ([run 50040096587](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50040096587)) — **IN PROGRESS**.
- Static CI #2550 ([run 50040096776](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50040096776)) — **QUEUED**; final regression-test run expected after test commit.
- Runtime CI #1117 ([run 50040096675](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50040096675)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 304. JavaScript — registration role and checkout bindings (2026-12-17)

**Source commit:** `3a9c30bca1af5488962b81568e59c30d21080f11`.
**Final regression-test commit:** `69523637308bfca442378b3836cd030e39297e76`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Continued the Custom Registration Fields cleanup. Changed five read-only values to `const`: `selectedRoleContainer`, the registration VAT `vatCountries` value, My Account `billingCountry`, the captured checkout `selectedCountry`, and the captured `selectedPaymentMethod`. Kept the role-change country lookup as `let` because it is reassigned when the selector value is undefined. Extended the bounded regression test with exact declaration assertions.

**Validation status at entry:**
- Production bundle workflow #97 ([run 50040008797](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50040008797)) — **PENDING**.
- Static CI #2547 ([run 50040008789](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50040008789)) — **QUEUED**; final regression-test run expected after test commit.
- Runtime CI #1116 ([run 50040008812](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50040008812)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 303. JavaScript — registration field setup bindings (2026-12-17)

**Source commit:** `39de50649b0caae6284770407f8e7e505c46f373`.
**Final regression-test commit:** `2f5ff498a2f2bed484cf644d7648554a715799fc`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Started modernizing the Custom Registration Fields section. Changed five read-only bindings to `const`: VAT `optionalLabel` and `requiredMarker`, registration `selectedRoleDropdown` and `selectedValue`, and the delayed callback's `selectedRoleSelector`. Added a bounded section extraction and regression assertions for these five declarations.

**Validation status at entry:**
- Production bundle workflow #96 ([run 50039924943](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50039924943)) — **QUEUED**.
- Static CI #2544 ([run 50039924878](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50039924878)) — **QUEUED**; final regression-test run expected after test commit.
- Runtime CI #1115 ([run 50039924937](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50039924937)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 302. JavaScript — finish offer PDF mutable state scoping (2026-12-17)

**Source commit:** `ceef0fdce10cff9847730c606bdb535d6e7518ff`.
**Final regression-test commit:** `1027ed6b76ff9da334955a58d36852671cda5603`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Changed the last three mutable `var` declarations in the offer PDF handler to `let`: `custom_content_left_1` (overwritten by an offer-specific value), `docDefinition` (replaced for Thai, Japanese and custom-font output), and `leftToPass` (clamped before the loader timeout). Regression assertions verify both the declarations and their later reassignment. The offer-add and offer-download handlers now use `const` for immutable bindings and `let` for the mutable local state touched in these passes.

**Validation status at entry:**
- Production bundle workflow #95 ([run 50039684276](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50039684276)) — **QUEUED**. Earlier workflow #94 was cancelled after a newer source commit triggered #95.
- Static CI #2541 ([run 50039684419](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50039684419)) — **QUEUED**; final regression-test run expected after test commit.
- Runtime CI #1114 ([run 50039684291](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50039684291)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 301. JavaScript — offer PDF mutable state scoping (2026-12-17)

**Source commit:** `b6ff26c104f3b1bdb7dd7b5b45edc16f0fc0524d`.
**Final regression-test commit:** `2f417adc85dfeda65c9e24df5f1f19d7c9013d2f`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Changed five genuinely mutable bindings in the offer PDF handler from `var` to `let`: `thumbnr`, `customtext`, `customtextvendor`, `customtexttitle` and `contentarray`. These values are incremented, normalized or reassigned later in the handler, so they remain mutable. Added regression assertions for the block-scoped declarations and representative updates.

**Validation status at entry:**
- Production bundle workflow #94 ([run 50039591398](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50039591398)) — **QUEUED**.
- Static CI #2538 ([run 50039591850](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50039591850)) — **QUEUED**; final regression-test run expected after test commit.
- Runtime CI #1113 ([run 50039591857](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50039591857)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 300. JavaScript — offer add validation flag scoping (2026-12-17)

**Source commit:** `a379ff478f88b6e029e126b19e41a0612845ee1c`.
**Final regression-test commit:** `762fb3344c1aa7f91d4d2125dbafd477e90ba07b`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Changed the offer-add handler's mutable `hasUnselectedDropdowns` flag from function-scoped `var` to block-scoped `let`. The flag is set to `true` when a required dropdown is empty, so it must not be `const`. Added regression assertions for the `let` declaration, the state update and the absence of the old `var` declaration.

**Validation status at entry:**
- Production bundle workflow #93 ([run 50039489427](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50039489427)) — **QUEUED**.
- Static CI #2535 ([run 50039489531](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50039489531)) — **QUEUED**; final regression-test run expected after test commit.
- Runtime CI #1112 ([run 50039489245](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50039489245)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 299. JavaScript — offer add AJAX payload binding (2026-12-17)

**Source commit:** `12a9f640e5e25aa0aa3851b5d130f2518429d316`.
**Final regression-test commit:** `644429d6ec6adbaf61311cac3df0a7093ce11396`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Changed the offer-add handler's `datavar` binding from `var` to `const`. The object itself remains mutable: the handler adds `product_attributes` and builds request fields from its properties; only the local reference is immutable. Extended the offer-add regression test to cover the binding.

**Validation status at entry:**
- Production bundle workflow #92 ([run 50039410844](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50039410844)) — **QUEUED**.
- Static CI #2532 ([run 50039410803](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50039410803)) — **QUEUED**; final regression-test run expected after test commit.
- Runtime CI #1111 ([run 50039410935](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50039410935)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 298. JavaScript — offer add handler immutable references (2026-12-17)

**Source commit:** `82551cea3233c36fe6ffc80a812804c1df429abc`.
**Final regression-test commit:** `f112ee27b09ef434ca4ee5bb01a24101b8751904`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

In the offer-add click handler, changed five read-only bindings to `const`: `offerButton`, `productAttributes`, `productId`, `originalAttributeName` and `offerButtonOriginal`. The `productAttributes` object remains mutable through property updates; only its binding is immutable. Existing mutable validation state and request payload construction were left unchanged. Added these names to the handler-specific regression test.

**Validation status at entry:**
- Production bundle workflow #91 ([run 50039301458](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50039301458)) — **QUEUED**. Earlier build #90 was cancelled after a newer source commit triggered build #91.
- Static CI #2529 ([run 50039301246](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50039301246)) — **QUEUED**; final regression-test run expected after test commit.
- Runtime CI #1110 ([run 50039301440](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50039301440)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 297. JavaScript — offer PDF elapsed-time binding (2026-12-17)

**Source commit:** `30e9b5c7951486e24027542fb21afa1c61969016`.
**Final regression-test commit:** `a72dc092c83e8bf774dd1e574938ca6482728b9d`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Changed `differenceTime` to `const` in the PDF download completion callback. The elapsed-time calculation is read-only; `leftToPass` remains mutable because it is clamped to a minimum positive delay before scheduling the loader reset. Added `differenceTime` to the bounded immutable-binding regression test.

**Validation status at entry:**
- Production bundle workflow #90 ([run 50039214290](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50039214290)) — **QUEUED**.
- Static CI #2526 ([run 50039214136](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50039214136)) — **QUEUED**; final regression-test run expected after test commit.
- Runtime CI #1109 ([run 50039214212](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50039214212)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 296. JavaScript — offer PDF image and callback bindings (2026-12-17)

**Source commit:** `ab1ad725af66948629e620a867db74d9ae0ff53b`.
**Final regression-test commit:** `ca93b3b0d9ce6e0c61b99572f690ed655fecb726`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Changed five read-only bindings in the offer PDF path to `const`: both `imgToExport` declarations (the logo and individual thumbnail are scoped in separate functions), recursive helper object `newObj`, the PDF callback timestamp `finaltime`, and the `for...in` iteration binding `key`. Object property writes to `newObj` remain unchanged. Extended the regression test to cover the two image references, helper object, timestamp and immutable loop binding.

**Validation status at entry:**
- Production bundle workflow #89 ([run 50039049138](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50039049138)) — **QUEUED**.
- Static CI #2523 ([run 50039048984](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50039048984)) — **QUEUED**; final regression-test run expected after test commit.
- Runtime CI #1108 ([run 50039048937](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50039048937)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 295. JavaScript — finish offer PDF custom content bindings (2026-12-17)

**Source commit:** `2864b81577165e07f88d16aa3a6b3360932aa538`.
**Final regression-test commit:** `7dd28ee3f60f51b143831b5d825311e883968e61`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Converted the remaining four block-local `custom_content` declarations from `let` to `const`, completing all nine conditional blocks in the offer PDF handler. Also changed `custom_content_left_2` to `const`. Kept `custom_content_left_1` mutable because an offer-specific setting can overwrite its value. Updated the regression test to require exactly nine `const custom_content` declarations and zero `let custom_content` declarations.

**Validation status at entry:**
- Production bundle workflow #88 ([run 50038925751](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50038925751)) — **QUEUED**.
- Static CI #2520 ([run 50038925779](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50038925779)) — **QUEUED**; final regression-test run expected after test commit.
- Runtime CI #1107 ([run 50038925785](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50038925785)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 294. JavaScript — offer PDF custom content block bindings (2026-12-17)

**Source commit:** `db8f733545752953919251a8f00927eaca5a5552`.
**Final regression-test commit:** `689f85f6b1fbb6b60001ba462ebd339637507247`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Changed the first five of nine block-local `custom_content` declarations in the offer PDF handler from `let` to `const`. Each declaration is inside a separate conditional block and is only read before being inserted into `contentarray`. Kept the remaining four `let` declarations unchanged for a separate pass. The regression test now checks that the handler contains exactly five `const custom_content` declarations and four remaining `let custom_content` declarations.

**Validation status at entry:**
- Production bundle workflow #87 ([run 50038851368](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50038851368)) — **IN PROGRESS**.
- Static CI #2517 ([run 50038851382](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50038851382)) — **QUEUED**; final regression-test run expected after test commit.
- Runtime CI #1106 ([run 50038851387](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50038851387)) — **QUEUED**.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 293. JavaScript — offer PDF custom text settings (2026-12-17)

**Source commit:** `e1f2da395b93d4bce5b923e6a81ee4ae38edb5f2`.
**Final regression-test commit:** `b31b77cc23cf448eb2c94f8620327dece937cad3`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Continued the offer PDF download handler cleanup. Changed five read-only configuration bindings to `const`: `custom_content_after_logo_left_2`, `custom_content_after_logo_center_1`, `custom_content_after_logo_center_2`, `custom_content_center_1` and `custom_content_center_2`. The per-offer `custom_content_left_1` override remains mutable because it is replaced when a matching offer-specific value exists. Added these names to the focused regression test.

**Validation status at entry:**
- Production bundle workflow #86 ([run 50038747907](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50038747907)) — **IN PROGRESS**.
- Static CI #2514 ([run 50038747832](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50038747832)) — **QUEUED**; final regression-test run expected after test commit.
- Runtime CI #1105 ([run 50038747972](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50038747972)) — **IN PROGRESS** on PHP 8.2 and 8.5.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 292. JavaScript — offer PDF content bindings (2026-12-17)

**Source commit:** `fabab455970c0ade223a23133b03291b50c26aae`.
**Final regression-test commit:** `a0ca4637c604eb5dc9c193afddcef9c6f05c0319`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Continued the offer PDF download handler cleanup. Changed five read-only bindings to `const`: row `tempvalues` (still populated with `.push()`), image object `imgobj`, PDF table `bodyarray` (still populated with `.push()`), `mention_offer_requester` and `custom_content_after_logo_left_1`. The replaceable `customtexttitle` and `contentarray` remain mutable. Extended the focused declaration test with these five names.

**Validation status at entry:**
- Production bundle workflow #85 ([run 50038657109](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50038657109)) — **IN PROGRESS**.
- Static CI #2511 ([run 50038657048](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50038657048)) — **QUEUED**; final regression-test run expected after test commit.
- Runtime CI #1104 ([run 50038657044](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50038657044)) — **IN PROGRESS** on PHP 8.2 and 8.5.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 291. JavaScript — offer PDF thumbnail bindings (2026-12-17)

**Source commit:** `c196c81fca9a30ab018a04e3c7e1b5b7279efa27`.
**Final regression-test commit:** `c20231ce9b0946fae7a9a0f58aebd547e15bc519`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Continued the offer PDF download handler cleanup. Changed five read-only bindings to `const`: the mutable-by-content thumbnail array reference `thumbnails` (the array is still populated with `.push()`), the thumbnail field value `field`, parsed `itemsArray`, per-thumbnail `idimg` and extracted thumbnail `datau`. The thumbnail index `thumbnr` remains mutable because it is incremented and reset. Extended the bounded regression test to cover these five additional declarations.

**Validation status at entry:**
- Production bundle workflow #84 ([run 50038572473](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50038572473)) — **IN PROGRESS**.
- Static CI #2508 ([run 50038572378](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50038572378)) — **QUEUED**.
- Runtime CI #1103 ([run 50038572617](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50038572617)) — **IN PROGRESS** on PHP 8.2 and 8.5.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 290. JavaScript — offer PDF image preparation bindings (2026-12-17)

**Source commit:** `66b34042200887f6346ac4f810829b7a1bf4d622`.
**Final regression-test commit:** `ba64c81df865b10650bb6162d9244ede27ae713a`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Continued the offer PDF download handler cleanup. Changed five read-only bindings to `const`: `logodatasrc`, `logodatasrcth`, the image-export `canvas`, `imageDataUrl` and `dataURL`. Canvas dimensions, DOM image sources and thumbnail state remain intentionally mutable where they are properties or reassigned values. Extended the bounded regression test to cover all ten immutable setup/image bindings from entries 289–290.

**Validation status at entry:**
- Production bundle workflow #83 ([run 50038436495](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50038436495)) — **SUCCESS**; generated `public.min.js`.
- Static CI #2505 ([run 50038436305](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50038436305)) and #2506 ([run 50038452998](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50038452998)) — **IN PROGRESS**.
- Runtime CI #1102 ([run 50038436445](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50038436445)) — **IN PROGRESS** on PHP 8.2 and 8.5.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 289. JavaScript — offer PDF download handler setup bindings (2026-12-17)

**Source commit:** `1111f83c4ec179f4a28dc57a35e9bccf6f7de9e2`.
**Final regression-test commit:** `5ba41e819f5a8a5a0cfb769b5937104a883d8457`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

In the offer PDF download click handler, changed five read-only local bindings to `const`: `offerDownloadButton`, `buttondownload`, `initialclicktime`, `logoimg` and `offernr`. The mutable thumbnail counter, image references that are reassigned, custom text normalization and PDF document state were left unchanged. Added a bounded regression test for the five declarations.

**Test correction:** the first assertion draft used over-escaped dynamic regular expressions. Replaced those assertions with direct declaration-string checks in final test commit `5ba41e819f5a8a5a0cfb769b5937104a883d8457`; no production JS changes were made by that correction.

**Validation status at entry:**
- Production bundle workflow #82 ([run 50038182273](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50038182273)) — **SUCCESS**; generated `public.min.js`.
- Static CI #2501 ([run 50038182351](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50038182351)), #2502 ([run 50038201340](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50038201340)) and final test run #2503 ([run 50038245347](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50038245347)) — **PENDING** at the time of this entry.
- Runtime CI #1101 ([run 50038182368](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50038182368)) — **IN PROGRESS** on PHP 8.2 and 8.5.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 288. JavaScript — offer add handler immutable bindings (2026-12-17)

**Source commit:** `a76b3e31572d3a8cec3ad8f058b7060cf009d338`.
**Final regression-test commit:** `0ccf83f9fc051f08f8a45da97df1f61559200e90`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

In the `Offers` add-to-cart handler, changed five local bindings to `const`: `offerId`, both `selectedValue` declarations, `attributeId` and `parts`. Each is read-only within its respective callback/scope. Mutable state and object updates remain unchanged. Added a focused regression test for the exact declaration count and names.

**Validation status:**
- Production bundle workflow #81 ([run 50035405124](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50035405124)) — **SUCCESS**; generated `public.min.js`.
- Static CI #2499 ([run 50035431516](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50035431516)) — **SUCCESS** on PHP 8.2, 8.3, 8.4 and 8.5; all matrix jobs passed, including regression tests and production-bundle verification.
- Runtime CI #1100 ([run 50035404922](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50035404922)) — **IN_PROGRESS** on PHP 8.2 and 8.5 at the time of this entry.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 287. Public JavaScript — custom quote field identifiers (2026-12-17)

**Source commit:** `40fc7b5b2f866915c41eb144cb9d84faffa39793`.
**Final regression-test commit:** `9df7519169e0260e51ad2b4ead2d896fcd824b6f`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Changed four one-time local bindings in the custom quote submission handler from `let` to `const`: `requiredidssplit` and three `id` values used to address custom fields/file inputs. The mutable checkbox `value`, request payload object properties, and upload counter remain unchanged. The regression test verifies the immutable split binding, exactly three immutable field IDs, and absence of a mutable `let id` declaration in the handler.

**Test correction:** an intermediate test version had over-escaped regular expressions and failed in Static CI #2495 ([run 50035088220](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50035088220)). The assertions were corrected in final test commit `9df7519169e0260e51ad2b4ead2d896fcd824b6f`; production code was not changed as part of the test correction.

**Validation status:**
- Production bundle workflow #80 ([run 50035071479](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50035071479)) — **SUCCESS**; rebuilt `public.min.js`.
- Static CI #2496 ([run 50035210930](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50035210930)) — **SUCCESS** on PHP 8.2, 8.3, 8.4 and 8.5; all matrix jobs passed, including JavaScript regression tests and exact production-bundle verification.
- Runtime CI #1099 ([run 50035071463](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50035071463)) — **IN PROGRESS** on PHP 8.2 and 8.5 at the time of this entry.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 286. Public JavaScript — no-file quote vendor collections and values (2026-12-17)

**Source commits:** `b17ce5c38cda73185bf1f82e8ab34be04d4135fd` (five vendor arrays), `27c5c18bf8d78b5b6f86d526ea10feb9b86406f1` (five vendor values).
**Final regression-test commit:** `627151b42a878d735e91ffd67d2b1e5739fce0cd`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

In the no-attachment branch of custom quote submission:
- Changed five vendor collection arrays (three `vendors`, two `vendors2`) from `var` to `const`. Their contents remain mutable through the existing `.push()` calls.
- Changed five callback-local `value` bindings from `let` to `const`; these values are read and appended to the corresponding arrays, not reassigned.
- Added regression assertions scoped to the no-file branch, checking all five arrays, all five immutable value bindings, and their existing collection operations.

**Validation status at this entry:**
- Production bundle workflow #79 ([run 50034860612](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50034860612)) — **SUCCESS**.
- Static CI #2491 ([run 50034910411](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50034910411)) — **SUCCESS** on PHP 8.2, 8.3, 8.4 and 8.5; all four matrix jobs passed, including JavaScript regression tests and production-bundle verification.
- Runtime CI #1098 ([run 50034860566](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50034860566)) — **IN_PROGRESS** on PHP 8.2 and 8.5 at the time of this entry.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 285. Public JavaScript — quote upload vendor collection bindings (2026-12-17)

**Source commit:** `ba197af6813fad475a11e2b2dbae670c06550e36`.
**Initial test commit:** `e6db7c3e018751b274c233dfcdacb152c0146c14`.
**Corrected test commit:** `4e716d148b6831afb4e1ac877baa44c00e42aefc`.
**Files:** `public/assets/js/public.js`, `tests/js/public-script-declarations.test.js`.

Changed five temporary vendor collection arrays in the custom quote upload response path from `var` to `const`: three `vendors` and two `vendors2` declarations. Their references are not reassigned; the arrays remain mutable through existing `.push()` calls. The test was scoped to the upload branch and checks the exact declaration counts and retained collection operations.

**Test correction:** the first new assertion used over-escaped regular expressions and failed in Static CI #2483 ([run 50034064831](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50034064831)). The production JavaScript declarations were not implicated. The regex literals were corrected in test commit `4e716d148b6831afb4e1ac877baa44c00e42aefc`.

**Validation status at this entry:**
- Production bundle workflow #77 ([run 50034043188](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50034043188)) — **SUCCESS**; generated `public.min.js`.
- Static CI #2484 ([run 50034214794](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50034214794)) — **SUCCESS** on PHP 8.2, 8.3, 8.4 and 8.5; all four matrix jobs passed, including JavaScript regression tests and production-bundle verification.
- Runtime CI #1096 ([run 50034043337](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50034043337)) — **IN_PROGRESS** on PHP 8.2 and 8.5 at the time of this entry.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 284. Public JavaScript — custom quote attachment upload bindings (2026-12-17)

**Source commit:** `019e61ff595c8417059b9b1228f82daf7b7d442a`.
**Regression-test commit:** `26592fe5478c36cc20cb6f459c65253e31fccfbf`.
**Generated-bundle commit:** `569ddc34850589cb2e11b4b8872b83e65bc6364b`.
**Files:** `public/assets/js/public.js`, `public/assets/js/public.min.js`, `tests/js/public-script-declarations.test.js`.

Changed five local declarations in the custom quote attachment-upload path from `var` to `const`: `nroffiles`, `fd`, `file`, `individual_file` and `contentType`. The FormData object remains mutable through its existing `.append()` calls; the file counter `currentnr` and other mutable state were left unchanged. Extended the bounded quote-handler regression test to assert all five declarations and retain the upload/property-update checks.

**Validation status at this entry:**
- Production bundle workflow #76 ([run 50033345782](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50033345782)) — **SUCCESS**; refreshed `public.min.js` from the current main source.
- Static CI #2479 ([run 50033364079](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50033364079)) — **SUCCESS** on PHP 8.2, 8.3, 8.4 and 8.5; all four matrix jobs passed, test commit `26592fe5478c36cc20cb6f459c65253e31fccfbf`. This run validates the source/tests before the generated-bundle commit; do not treat it as a byte-parity check of the later generated-bundle commit.
- Runtime CI #1095 ([run 50033345758](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50033345758)) — **IN_PROGRESS** on PHP 8.2 and 8.5 at the time of this entry.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 283. Public JavaScript — custom quote request payload bindings (2026-12-17)

**Source commit:** `e51a8263184ad0d517510a1f2c71fe9b53ca6e4e`.
**Regression-test commit:** `afe7ae21f41697d36bb0d379f10b4378b42a3641`.
**Files:** `public/assets/js/public.js`, `tests/js/public-script-declarations.test.js`.

Changed five more declarations in the custom quote submission handler to `const`: `quotefileids`, `quotetextidssplit`, `quotecheckboxidssplit`, `quotefileidssplit` and `datavar`. The payload object itself remains mutable: existing code still adds custom-field values, file upload responses and vendor values to its properties. The test now checks both immutable bindings and the retained property-update paths.

**Validation status:**
- Production bundle workflow #75 ([run 50032926532](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50032926532)) — **SUCCESS**; regenerated `public.min.js` (commit `342414c`).
- Static CI #2476 ([run 50032991375](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50032991375)) — **SUCCESS** on PHP 8.2, 8.3, 8.4 and 8.5, tested commit `afe7ae21f41697d36bb0d379f10b4378b42a3641`.
- Runtime CI #1094 ([run 50032926508](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50032926508)) — **IN_PROGRESS** on PHP 8.2 and 8.5 at the time of this entry.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 282. Public JavaScript — immutable bindings in custom quote submission (2026-12-17)

**Source commit:** `f49c754eea3c0b27a18cb4a5c865d40400e3fbc5`.
**Regression-test commit:** `98d9b3937008e0744d2c51286e53bfeea6373326`.
**Files:** `public/assets/js/public.js`, `tests/js/public-script-declarations.test.js`.

Changed five local bindings in the custom quote submission handler from `var` to `const`: `quoteButton`, `requiredids`, `checkboxfield`, `quotetextids` and `quotecheckboxids`. These references are not reassigned. Mutable values and the request/upload logic were left unchanged. Added a focused regression test that checks the five bindings in the bounded custom-quote handler section.

**Validation status:**
- Production bundle workflow #74 ([run 50031749440](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50031749440)) — **SUCCESS**; refreshed `public.min.js`.
- Static CI #2472 ([run 50031817187](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50031817187)) — **SUCCESS** on PHP 8.2, 8.3, 8.4 and 8.5. Production-bundle verification and all standalone JavaScript regression tests passed in all four jobs.
- Runtime CI #1093 ([run 50031749511](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50031749511)) — **IN PROGRESS** on PHP 8.2 and 8.5 at the time of this entry.
- Local Herd/browser acceptance — **NOT TESTED**.

---

## 281. Public JavaScript — поэтапная модернизация локальных объявлений (2026-12-17)

**Исходный код:** `public/assets/js/public.js`.
**Основные source commits:** `6008917633dde69fcc0e7f4bd8e9d5b928853cc0` (variation helper), `d2f8519dbbea46766f126bd60668e2036668d0c4` (responsive table sizing), `1ff9d2c4144e21f29a936a41b1232d6ec1cd5cd4` (conversation message), `58156b1ce198b83b98d74ca13815c2b4cba89c4c` and `dceb382343a019b17ace8d1015eac5ed39d911e9` (conversation panel), `f0ca4bccdc494e83f4b769ca6952e40e308265e4` (new inquiry), `4307ccc0a85010a949006b7dcc2345a6b85309f7` (Dokan), `95d352a21c6e9f5f7d919f6c7080f71430cad725` (WCFM), `8d40d00ea78c915967a893c9a34fdcd70f6c43e3` (MarketKing).
**Regression tests:** `tests/js/public-script-declarations.test.js`; latest test commit `9b5b1553045f5f517204b2096e130ab776fd51e7`.
**Generated production bundle:** `public/assets/js/public.min.js`, refreshed by commit `be641a31b1d118a309c842a718ad27645a885be5`.

This pass changes only local declaration scope where the binding is not reassigned: mutable values remain `let`, immutable references use `const`. Covered areas include variation class handling, responsive table sizing, theme quantity integrations, conversation message/panel/new-inquiry handlers and quote vendor checks for Dokan, WCFM and MarketKing. Existing WordPress/WooCommerce selectors, event contracts and integration behavior were not intentionally changed. Regression tests were added or updated to protect the declaration changes and existing button-recovery expectations.

**Test-boundary correction:** commit `7a0b969277203970ab3e2f9e8dc81c23c6af83f9` scopes Dokan, WCFM and MarketKing extraction to the `Request a custom quote` handler before searching for each integration marker. The prior tests used `source.split(marker)` against the whole file, so the first matching comment could come from an unrelated earlier section. Production JavaScript was not changed by this correction.

**Validation status:** Initial Static CI #2463 ([run 50028244292](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50028244292)) exposed the over-broad test extraction. After the correction, Static CI #2469 ([run 50030397443](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50030397443)) — **SUCCESS** on PHP 8.2, 8.3, 8.4 and 8.5, tested commit `7a0b969277203970ab3e2f9e8dc81c23c6af83f9`. Production-bundle parity verification, PHP syntax, standalone PHP validation, all JavaScript regression tests, JavaScript/JSX syntax and JSON validation passed in all four jobs. Runtime CI was not required for this test-only correction; local Herd/browser acceptance remains **NOT TESTED**.

**Next step:** continue the next small `public.js` modernization block, preserving the current test boundaries and running Static CI after the change.

---
## 280. Dynamic Rules browser acceptance — reuse the authenticated test session (2026-12-16)

**Test fix commit:** `c3ce4295b4418d89038c1d0bbb84290c832577b3`.
**Test file:** `tests/browser/dynamic-rules.spec.cjs`.

The browser test for reloading the Dynamic Rules editor performed a second WordPress login even though the shared `beforeEach` hook had already authenticated the browser and verified the logged-in session. The duplicate login/navigation was unnecessary and caused a flaky timeout on PHP 8.2.

Removed only the redundant login sequence. The test now asserts that it is already on an authenticated `/wp-admin/` URL before opening the editor. The substantive assertions for the editor root, active controllers and absence of JavaScript errors remain in place.

**Validation status:** Static CI run #49619780878 passed. Runtime CI run #49619780822 passed on both PHP 8.2 and PHP 8.5. Both runtime jobs completed WordPress/WooCommerce installation, runtime smoke tests, Dynamic Rules Playwright browser acceptance, Dynamic Rules HTTP checks, Price Storage with MyISAM postmeta, MCP Adapter HTTP transport tests, activation without WooCommerce, and deactivation/reactivation checks. Local Herd acceptance has not been run.

---

## 279. Save cart as a purchase list — verify creation and response before showing success (2026-12-15)

**PHP source commit:** `7b3473a26934e09f1a272a41bedb1c57aff4ff4c`.
**JavaScript source commits:** `c8819c9a802eaefa77d2125fa3a49f1289728ae6` and `682415c5549937317dde1b19371530d5126cccfe`.
**Regression-test commit:** `1f750342af642749ab6463f97f35994a0d855cbf`.
**Test file:** `tests/js/public-save-cart-purchase-list-response.test.js`.

The save-cart handler previously treated any HTTP-success response as a successful save and ignored the response body. WordPress nonce errors can be returned as JSON while retaining HTTP 200, so the frontend could mark the list as saved even though no list had been created. The PHP endpoint also reported `success` when the cart was empty and did not check whether `wp_insert_post()` had actually created a post.

1. The endpoint now rejects an empty cart and an empty title after WordPress unslashing/sanitization.
2. The endpoint requests a `WP_Error` result from `wp_insert_post()` and rejects both errors and non-positive IDs before writing metadata or firing the creation action.
3. Successful creation returns the numeric list ID. The frontend accepts only a positive safe integer before updating the buttons or firing the existing `b2bking_saved_purchase_list` event. The event signature was preserved.
4. Added regression tests for response validation, failure recovery, and the PHP endpoint contract.

**Validation status:** Static CI #2244 passed on PHP 8.2, 8.3, 8.4 and 8.5 for the source changes. Static CI #2245 passed on PHP 8.2, 8.3, 8.4 and 8.5 including the new regression tests. Production bundle workflow #56 succeeded and regenerated `public.min.js`. Runtime CI #982 was still running on PHP 8.2 and 8.5 at the time of this update. Local Herd acceptance has not been run.

## 278. Subaccount switching — do not report success when account verification fails (2026-12-15)

**PHP source commit:** `a2a3ee31eb298990951408b09bb843fdf4e3c06b`.
**JavaScript source commit:** `3c7b2c046968bacfaff906ed6d9a58cc49683591`.
**Regression-test commits:** `dd1c6ead6103a05e14fc8110c0ebe520474eb673` and `64bac2ca8751e130907f4001e02188ed88f715c8`.
**Test file:** `tests/js/public-subaccount-switch-response.test.js`.

The login-as-subaccount and return-to-agent endpoints previously echoed `success` even when the account relationship or switch-cookie verification failed. The frontend redirected after any HTTP-success response without inspecting the application response.

1. The PHP login endpoint now verifies that the target account exists, the current account is permitted to access it, and the target is not an administrator before changing the current user and authentication cookie.
2. The return-to-agent endpoint now verifies the account relationship, registration date and signed switch cookie before changing the current user.
3. Both endpoints return explicit JSON errors for rejected requests and emit `success` only after the switch operation has been performed.
4. Both browser handlers require the exact `success` response before redirecting and restore the buttons on failure.
5. Regression tests cover both browser response contracts and the server-side rejection branches.

**Validation status:** Static CI #2238, #2239 and final corrected run #2241 passed on PHP 8.2, 8.3, 8.4 and 8.5. Production bundle workflow #54 succeeded. Runtime CI #982 was still running on PHP 8.2 and 8.5 at the time of this update. Local Herd acceptance has not been run.

## 277. Purchase-list update and deletion — validate application responses before navigation (2026-12-15)

**JavaScript source commit:** `82cfdbeda5f809898f65d46c5b028fbb9cee1ef3`.
**Regression-test commit:** `9590a90811e7c9760b77058f7a0217e221a13532`.
**Test file:** `tests/js/public-purchase-list-response-validation.test.js`.

The update and delete handlers previously treated HTTP status 200 as proof that the operation succeeded. The corresponding PHP endpoints can return `wp_send_json_error()` for an invalid nonce, missing login or unauthorized list while the HTTP response remains successful. The browser could therefore redirect or reload after a failed operation.

1. Deletion now requires the exact `success` response before redirecting to the purchase-list page.
2. Updating a list now requires the response to match the expected positive list ID before reloading.
3. Unexpected application responses use the existing failure path, restoring the original button icon and clearing the pending marker.
4. Added regression tests for both response contracts, button recovery and the PHP endpoints' success/error output.

**Validation status:** Static CI #2236 and #2237 passed on PHP 8.2, 8.3, 8.4 and 8.5. Production bundle workflow #53 succeeded and regenerated `public.min.js`. Runtime CI #982 was still running on PHP 8.2 and 8.5 at the time of this update. Local Herd acceptance has not been run.

## 276. Add offer to cart — require an explicit server confirmation (2026-12-15)

**Source commit:** `c5c795b57164e31db64571ac04bf7328883d94bc`.
**Production bundle commit:** `a157070b6fd02d1c32252c29d5637a1f0d33b56b`.
**Regression-test file:** `tests/js/public-offer-add-response-validation.test.js`.

The offer-add frontend previously redirected to the cart after any HTTP-success response without inspecting the response body. The PHP endpoint returned a JSON error for an invalid nonce, but it also emitted `success` after the offer-access check even when that check failed.

1. The PHP endpoint now returns a JSON error and stops when the current account is not permitted to access the requested offer.
2. The frontend reads the response body and redirects only when the trimmed response is exactly `success`.
3. Unexpected application responses use the existing failure path, which restores the offer button for retry.

Added three regression tests for response validation, button recovery, and the PHP endpoint's denied-access response contract.

**Validation status:** Static CI #2233 passed on PHP 8.2, 8.3, 8.4 and 8.5. Production bundle workflow #52 succeeded and regenerated `public.min.js`. Runtime CI #976 passed on both PHP 8.2 and 8.5, including WordPress/WooCommerce installation, runtime smoke tests, Playwright Dynamic Rules browser acceptance, Dynamic Rules HTTP requests, Price Storage with MyISAM postmeta, MCP Adapter HTTP transport, deactivation/reactivation, and activation without WooCommerce. Local Herd acceptance has not been run.

## 275. Quote request submission — reject invalid AJAX redirect responses (2026-12-15)

**Source commits:** `d143c34712fe0b54423976b4c60c983942594954` (initial change), `78923291c553c15360c6daa23bc890ed78869e0f` (syntax correction).
**Regression-test commits:** `8425ccb52d03baae35a81fa5ee123bd7d476cc66` (initial tests), `1788017f6df3927a76477e8bb4bcf71be962385c` (new test marker correction), `a16125bece80ab3a8cb23f929d1a79cf2438dbd8` (update existing quote-failure test markers).
**Test file:** `tests/js/public-quote-request-response-validation.test.js`.

Both quote-request flows (with attachments and without attachments) previously treated any HTTP-success response as a valid conversation URL. The PHP `b2bkingrequestquotecart()` endpoint returns a WordPress JSON error on nonce failure and returns the configured redirect URL only after processing the request. A JSON error or unexpected body could therefore be passed to `window.location` or trigger a success reload.

1. Both response handlers now require a non-empty string containing an absolute HTTP(S) URL.
2. The URL is parsed before any success notification, reload or redirect.
3. Invalid and JSON-shaped responses enter the existing failure path, which restores the quote-request button.
4. Existing configurable redirect behavior and the PHP endpoint response contract remain unchanged; custom HTTP(S) redirect URLs are still supported.

Added three regression tests covering both frontend response handlers, success-navigation ordering, and the PHP endpoint's nonce-error/redirect response contract.

**Validation status:** Static CI #2231 passed on PHP 8.2, 8.3, 8.4 and 8.5 after regression-test marker corrections; Static CI #2232 also passed. Production bundle workflow #51 succeeded. Runtime CI #975 passed on PHP 8.2 and 8.5. Local Herd acceptance has not been run.

## 274. New conversation inquiry — validate the AJAX redirect response (2026-12-15)

**Source commit:** `4859212db9d74fec0b145c35a2bcb3b65e9acf02`.
**Regression-test commit:** `9ae62418a7f51c61fe7068267aa107ce2efce826`.
**Test file:** `tests/js/public-inquiry-response-validation.test.js`.

The new-inquiry frontend handler previously assigned every HTTP-success response directly to `window.location`. The PHP `b2bkingsendinquiry()` endpoint returns a WordPress JSON error when nonce verification fails, but returns a URL string after the normal request path. The JSON error could therefore be mistaken for a redirect destination, leaving the customer without a clear retry path.

1. The client now rejects empty, non-string and JSON-shaped responses before navigation.
2. The returned URL is parsed relative to the current page and accepted only when its origin matches the current site, preventing an unexpected cross-origin redirect.
3. Invalid responses flow through the existing catch handler, which restores the original inquiry button markup.
4. The PHP endpoint and its existing success response format are unchanged.

Added four regression tests for response validation, same-origin URL enforcement, button recovery, and the PHP endpoint's nonce-error/success response contract.

**Validation status:** Static CI #2222 passed on PHP 8.2, 8.3, 8.4 and 8.5. Production bundle workflow #49 succeeded. Runtime CI #973 passed on PHP 8.2 and 8.5. Local Herd acceptance has not been run.

## 227. Quote request submission — restore the button after a network failure (2026-12-14)

**JavaScript source commit:** `eebd3a854d1b7b2e946e7bde7c2146a28fd8316b`.
**Localized message commit:** `e38902d54bcddf529a8acd44d71c411f1fd3ee55`.
**Unit regression test commit:** `ce1f7a2a3c2ae2312b79659ff12e6d9983e71df1`.
**Production bundle commit:** `3595f6fe930497b4189c57c4528b73a6f4303eaa`.

The no-attachment quote-request path disabled the submit button and replaced its text before sending the request, but unlike the attachment-upload path it did not handle a rejected fetch or a non-success HTTP response. A network failure could therefore leave the button disabled with its loading text, preventing the customer from retrying.

Added a rejection handler to the final quote-request fetch chain. On network or HTTP failure it calls the existing button reset helper and displays a new localized `quote_request_failed` message. The PHP localization array supplies the text through the existing `b2bking_display_settings` object. The successful redirect/response behavior is unchanged.

Added `tests/js/public-quote-request-failure.test.js` to verify that the no-file request has its own failure handler and that the handler resets the button with the localized message.

**Validation status:** Static CI #2031 passed all 111 JavaScript tests on PHP 8.2, 8.3, 8.4 and 8.5. Production build workflow #24 succeeded and regenerated `public.min.js`. Runtime CI #908 is still running on PHP 8.2 and 8.5. Local Herd network-failure acceptance has not been run.

## 226. Quote request email validation — accept longer top-level domains (2026-12-14)

**Source commit:** `6924ace63cf6a975207e3c1c37a92219131922e3`.
**Unit regression commit:** `49f61ffafd9510e9f224bf8ef82571d519466523`.
**Production bundle commit:** `bb17357c590ab1b5fc1d60e88fe017376806ffca`.

The custom quote request validator used a regular expression that limited the email domain's top-level label to 2–4 alphanumeric characters. This rejected otherwise valid addresses with longer modern top-level domains even though the field is rendered as an HTML `type="email"` input.

The validator now uses the browser's native `checkValidity()` result for the rendered email field, while preserving the existing logged-in B2B flow where the email field is not rendered. It also confirms that the value being validated still matches the current field value.

Added four regression tests in `tests/js/public-quote-email-validation.test.js`: accept a browser-valid long top-level domain, reject a browser-invalid address, preserve the no-field B2B flow, and reject a stale value that differs from the current field.

**Validation status:** Static CI #2027 passed all 110 JavaScript tests on PHP 8.2, 8.3, 8.4 and 8.5. Production build workflow #23 succeeded and regenerated `public.min.js`. Runtime CI #907 passed on PHP 8.2 and 8.5. Local Herd browser acceptance has not been run.

## 225. Subaccount update — restore the original button after a failed request (2026-12-14)

**Source commit:** `b6d51b66091ef606134e8e9c594b9c8695f33d60`.
**Unit regression commit:** `50cdaf16a8ea388fcd9567badc565d4338d41dd3`.
**Production bundle commit:** `9a649ceadb0d9667fabebd16b82a874001deb85a`.

The subaccount update handler replaced the button icon with a loader before sending AJAX. Its failure callback removed the loader, but did not restore the icon that had already been removed. After a network or HTTP failure, the user could retry but the button remained visually incomplete.

The handler now captures the exact button element and its original `innerHTML` before showing the loader. On failure it restores that markup only when the captured button remains connected. It does not write into a detached/replaced element or a new button rendered by a later checkout/page update.

Added two regression tests to `tests/js/public-subaccount-create-response.test.js`: restore the exact original markup after failure, and do not mutate a detached button.

**Validation status:** Static CI #2023 passed the source change on PHP 8.2–8.5. Static CI #2024 passed all 106 JavaScript tests on PHP 8.2, 8.3, 8.4 and 8.5. Production build workflow #22 succeeded and regenerated `public.min.js`. Runtime CI #906 is still running on PHP 8.2 and 8.5. Local Herd and a live subaccount-update failure/retry acceptance remain outstanding.

## 224. Subaccount creation — make the maximum-account error branch reachable (2026-12-14)

**Source commit:** `3916cc7ddb8604ee6dd60c5bae9c4f5064c8ce6b`.
**Unit regression tests:** `tests/js/public-subaccount-create-response.test.js`.
**Production bundle commit:** `dcd392474cdb9684d743d6572f14dd93c4f2056a`.

The subaccount creation response handler checked `response.startsWith('error')` before checking the exact `error_maximum_subaccounts` response. The generic condition therefore caught the maximum-account response first, making the dedicated message branch unreachable.

Moved the exact maximum-account check before the generic error prefix check. The dedicated limit message is now shown and the button markup is restored; all other server errors continue to use the generic account-creation error message. Removed two debug `console.log` calls, including one that printed submitted custom-field values to the browser console.

The PHP callback confirms the response contract: it returns the exact `error_maximum_subaccounts` token for the limit case, and returns `error` followed directly by the WordPress error message for other creation failures. Regression tests cover both branches, success redirect behavior and absence of the removed debug logging.

**Validation status:** Static CI #2022 passed all 104 JavaScript tests on PHP 8.2, 8.3, 8.4 and 8.5. Production build workflow #21 succeeded and regenerated `public.min.js`. Runtime CI #905 is still running; Runtime CI #906 is the newer run covering the subsequent subaccount-update button fix on PHP 8.2 and 8.5.

## 223. Checkout delivery country VAT check — ignore stale AJAX responses and delayed refreshes (2026-12-14)

**Source commit:** `44ed0f79913657c67c63e7035623036e2581754d`.
**Unit regression commit:** `d2b251f60c0174eec572eca209aa5be22433a9f4`.
**Production bundle commit:** `21b0f5f2b156d1eaeb4d821bd9bb75a8e88f341d`.

The delivery-country VAT check listened to changes in `#shipping_country` and triggered WooCommerce's `update_checkout` event 250 ms after any successful AJAX response. If the country changed again before an earlier response returned, that stale response could still schedule an unnecessary checkout refresh. A response could also arrive after WooCommerce replaced the field, or the country could change during the 250 ms delay.

Added a request generation and captured the exact shipping-country field and value. The AJAX success/error callbacks now act only while the generation, connected field, current value and current DOM field identity all match. The delayed 250 ms callback repeats the same checks immediately before triggering `update_checkout`. The existing action, request payload, delay and WooCommerce event remain unchanged; stale failures are ignored rather than logged as current errors.

Added five standalone tests in `tests/js/public-delivery-country-vat-lifecycle.test.js`: out-of-order responses, value changes without a second event, replacement of the country field, a country change during the delayed refresh, and stale/current request failure handling.

**Validation status:** Static CI #2015 passed on PHP 8.2, 8.3, 8.4 and 8.5; all 94 JavaScript tests passed. Production build workflow #20 succeeded and regenerated `public.min.js`. Runtime CI #904 passed on PHP 8.2 and 8.5. Local Herd and a live shipping-country checkout acceptance remain outstanding.

## 222. Checkout registration VAT validation — suppress responses made stale by VAT/country changes (2026-12-14)

**Source commit:** `0a578e80436f637e2ef96d98b579ba01cda1070d`.
**Unit regression commit:** `80b42fea68216c1bf497ae15eb30299aa5650bd5`.
**Production bundle commit:** `945074cc6737112fdcdfaf4609949b423f5ead29`.

The registration VAT validation request could finish after the shopper changed the VAT number or billing country. Its late response could then write validation cookies or UI state for values that were no longer in the form. The same issue applied when checkout replaced the original field or another validation request superseded the first one.

Added a monotonically increasing validation generation and a snapshot of the VAT number, country and originating field elements. Success and error callbacks now verify that the snapshot remains current before changing validation state. Editing the VAT field, changing the relevant country or resetting validation invalidates any pending response. Current-request failures restore the validation button; stale failures do not modify the current form.

Added six standalone regression tests in `tests/js/public-vat-validation-lifecycle.test.js` covering current snapshots, changed VAT numbers, changed countries, detached fields, superseded/explicitly invalidated generations, and guards around response/error callbacks.

**Validation status:** Static CI #2013 passed on PHP 8.2, 8.3, 8.4 and 8.5. Production build workflow #19 succeeded and regenerated `public.min.js`. Runtime CI #903 passed on PHP 8.2 and 8.5. A live local checkout validation remains outstanding.

## 221. Bulk-order accounting subtotals — scope formatter requests to the actual DOM row/form (2026-12-14)

**Source commit:** `1c567013a04060ff9ca8c5e9975e96bd90d7c268`.
**Unit regression commit:** `f3b0a934c254f999be2c01a3006c8594eb6706d7`.

The accounting subtotal formatter already maintained a debounce timer and request generation for each logical `areaId`. However, bulk-order product line subtotals used only `line_subtotal_{productID}` as the key. The PHP output supports multiple classic bulk-order forms on one page, and each form may contain the same product ID. Those two different subtotal elements therefore shared one formatter timer/generation: typing in or recalculating one form could cancel or suppress the other form's formatted price.

Extended `b2bking_format_price_via_ajax()` with an optional DOM scope element. A `WeakMap` assigns a stable scope ID to that actual target element and combines it with the existing logical `areaId`. The original area-level behavior remains unchanged for legacy callers without a DOM scope. Formatted-price callbacks now also verify that the scoped element is still connected.

Bulk-order line subtotal calls now scope to their exact subtotal element; the classic/Indigo bottom total scopes to the current form's total element; the Cream bottom total scopes to its rendered total element. This isolates identical product IDs in separate forms and prevents callbacks from writing into detached rows.

Added five unit tests covering two forms with the same product ID, replacement of a pending timer for the same element, ignored response for a detached target, suppression of an older in-flight response on the same element, and unchanged legacy area-level debouncing when no DOM scope is supplied.

**Validation status:** Static CI #2008 passed the source change on PHP 8.2–8.5. Production build workflow #18 passed and regenerated `public.min.js`. Static CI #2009 failed only because the standalone `vm` harness omitted the browser-provided `URLSearchParams`; the test environment was corrected in `f449cc7a`. Static CI #2011 then passed all five scoped-formatter tests and the full standalone JS suite on PHP 8.2, 8.3, 8.4 and 8.5. Runtime CI #902 is in Browser Acceptance on both PHP matrices. Local multi-form bulk-order acceptance remains outstanding.

## 220. WooCommerce Blocks checkout — serialize payment-method session updates (2026-12-14)

**Source commit:** `9f2bc91b7eefc218e321caa46bc97d00d8e9bdc6`.
**Unit regression commits:**
- `083fb6ad17023afee0c90339f1fe165f76ebdc23` — initial three serialization/coalescing tests.
- `8d94eff3f03b87789103f3d4deb6858bd35901dc` — update the older native-event regression to assert the queue-based handler.
- `b3917506d7f569fb3b6891417f8bb70fa51e9369` — correct the unit harness scope when extracting the queue from the outer checkout branch.

The Store API / WooCommerce Blocks payment-radio handler previously sent a session update request immediately for every `change`. If a shopper moved quickly through payment methods, requests could reach the PHP callback in a different order from the UI selections. The callback simply writes `chosen_payment_method` to WooCommerce session, so a late older request could restore a method the shopper had already left.

The client now serializes these session updates. While one request is in flight, subsequent changes replace a single pending value; when the current request finishes, only the latest pending method is sent. Intermediate choices are coalesced, so the final session write for one page is made by the latest selected method and requests from that page do not race one another. Before sending a pending request, the queue checks that the radio is still connected and remains the selected Blocks payment method. Store API cart/checkout resolutions are invalidated only after the latest request completes; stale request completions do not invalidate current state.

Added three unit tests for rapid A→B→C changes (only A then C are sent), failed in-flight requests (the latest pending method still proceeds), and a detached/deselected pending radio. Updated the pre-existing native-event test to assert the queue's event-target handling, generation and pending-state contracts.

**Validation status:** Production build workflow #17 passed and regenerated `public.min.js`. Static CI #2001–#2004 failed only in test extraction/old-marker harness code; the queue source itself passed syntax checks. The harness and legacy native-event assertions were corrected. Static CI #2005 passed all standalone validation and JavaScript regression tests on PHP 8.2, 8.3, 8.4 and 8.5. Runtime CI #901 passed SUCCESS on both PHP 8.2 and 8.5 matrices, including Browser Acceptance, Dynamic Rules HTTP, Price Storage/MyISAM, MCP Adapter transport and activation/deactivation checks. Local live Checkout Blocks payment switching remains outstanding.

## 219. Order-pay checkout — prevent stale payment-method fee responses from replacing the latest review fragment (2026-12-14)

**Source commits:**
- `c20fd2029cb95146e4eee84dd1647b795981c8bc` — request generation and order-review root identity guard.
- `1adcde2209a1ec89a399567e90fe7a5e058318b3` — verify the selected payment radio still matches the captured request before applying its response.

**Unit regression commits:**
- `5362530d4876ff194be7918599a6b4ec88c9bdba` — three initial reverse-response/root lifecycle tests.
- `399c90c22deaca86cf3079ae04c1fb8488760e03` — add selected-radio-change coverage and complete the fake DOM for `document.querySelector`.

On the WooCommerce **Pay for order** screen, `refreshmethods()` sends a request to recalculate payment-method fees and then replaces the `#order_review` fragment with the response. There was no request generation or root-identity check. If the shopper changed payment method again before the first response returned, an older response could arrive last and restore the previous fragment/radio state. A replaced `#order_review` root could also receive a response from the old screen.

Added an incrementing request generation and captured the current `#order_review` element for each calculation. Success/error callbacks act only when the captured request is still the newest and the same connected root remains in the document. The response guard also compares the currently selected payment radio with the method captured by the request, so a selection change made by another script cannot allow an older fragment to overwrite the current method. Older responses cannot replace the latest fragment or re-enable the button for a stale page. Current-request failures re-enable **Place order** and emit a warning instead of leaving it disabled.

Added four unit tests with controlled network promises: two payment-method responses resolving in reverse order, a response arriving after WooCommerce replaces `#order_review`, a selected-radio change without re-running this script's click handler, and a refresh call after the root is absent.

**Validation status:** Static CI #1994 passed the initial source change across PHP 8.2–8.5. Production build workflow #15/#16 passed and regenerated `public.min.js`. Static CI #1998 initially failed because the selected-radio guard added `document.querySelector()` but the first test harness did not implement it; the harness was completed in `399c90c2`, and Static CI #1999 passed all four tests on PHP 8.2, 8.3, 8.4 and 8.5. Runtime #900 passed SUCCESS on both PHP 8.2 and 8.5 matrices, including Browser Acceptance, Dynamic Rules HTTP, Price Storage/MyISAM, MCP Adapter transport and activation/deactivation checks. Local Herd and a real Pay for order browser flow remain outstanding.

## 218. WooCommerce checkout — debounce stale country and payment-method refreshes (2026-12-14)

**Source commit:** `c23770dc4abc38d85f8a84d924bfed47fb466e91`.
**Unit regression commits:** `c3da4c22389220e4757d226ce2e1ceed50c2e4af`, `5c97d05bb04c1e8b16b7820e44e76c6be2ca8cf7`.

The public checkout script scheduled an independent `update_checkout` timeout every time the billing-country or payment-method field changed. Rapid country changes could queue multiple 1.75-second refreshes; payment-method changes could queue several 250 ms refreshes. A callback could also trigger a checkout update after WooCommerce had replaced the originating field through a checkout-fragment refresh.

Added separate timers for billing country and payment method. A new change clears only the pending timer for that same field type. At callback time the script verifies that the original field is still connected, still has the captured value and remains the selected/current DOM element. For payment radios it additionally verifies that the captured radio is still checked and is still the selected radio in the current checkout DOM.

The plugin option controlling payment-method refresh remains respected; the original 1.75-second country and 250-ms payment-method delays are unchanged. Both callbacks continue to trigger WooCommerce's standard `update_checkout` event.

Added six unit tests covering rapid changes, timer replacement, changed values, replaced DOM nodes, payment radio deselection and the disabled plugin option. The standalone test harness retains both delegated `change` listeners on the persistent body; its first version overwrote the first handler, which was corrected in `5c97d05b`.

**Validation status:** Static #1988 passed the source change across PHP 8.2–8.5. Static #1989 failed only because the first test harness overwrote one of the two `change` listeners; Static #1990 passed the corrected six-test suite on all four PHP versions. Production build workflow #14 passed and committed the regenerated `public.min.js`. Runtime #898 passed SUCCESS on both PHP 8.2 and 8.5 matrices, including Browser Acceptance, Dynamic Rules HTTP, Price Storage/MyISAM, MCP transport, deactivation/reactivation and activation without WooCommerce. Local Herd and live WooCommerce acceptance remain outstanding.

## 217. WooCommerce checkout — guard delayed billing-state required flag after registration-role changes (2026-12-14)

**Source commit:** `c6082384c2b5bde7d33c8ad52884e5ebc7e29601`.
**Unit regression commit:** `3d2e45609cf2b4997d8e7e4af2d51fc8d74d22da`.

`showHideRegistrationFields()` delayed setting the selected registration role's `#billing_state` field to `required` by 225 ms. If a shopper changed registration role before that callback fired, the old callback could mark a field in the now-hidden role container as required.

The selected-role callback now has its own tracked timer. Each new evaluation clears the previous selected-role timer and captures the current dropdown node/value. At callback time it checks that the dropdown is still connected, its value is unchanged, the exact selected-role container still exists and is connected, and each target billing-state field is still connected and contained in that same role container. This prevents an obsolete role callback from adding a required flag to hidden or replaced fields.

Added four standalone tests with a controllable timer/DOM harness: switching roles clears the old timer and only marks the new role required; changing the dropdown value without reinitializing suppresses the stale callback; detaching the dropdown suppresses it; and detached role containers/fields are not updated.

**Validation status:** Static #1986 passed the source change on PHP 8.2–8.5. Static #1987 passed all four unit tests on all four PHP versions. Production build workflow #13 passed and regenerated `public.min.js`. Runtime #897 passed SUCCESS on both PHP 8.2 and 8.5 matrices, including Browser Acceptance and the remaining runtime checks. Local Herd and live WooCommerce acceptance remain outstanding.

## 216. Public bulk-order search — isolate debounce and response state per input (2026-12-14)

**Source commit:** `afb22cdc3e35bdfd27244e47f698861ff796b68c`.
**Unit regression commit:** `e85217b8409bd0476ae6b76253c15bfb1dea78c5`.
**Production bundle commit:** `6e810e04b9da0ca7bf18d7687b873fc8c747fbf8`.

The classic bulk-order, Indigo and Cream product-search handlers shared one `latestSearchTime` and one `ignoreTime` flag. Typing into one row/form could therefore suppress a valid response for a different row/form, even though those searches target separate result containers. Each handler also used an untracked 400/600 ms timeout; a removed/replaced search row could still start a request and later mutate a detached result container.

Replaced the shared timestamp gate with a `WeakMap` keyed by the actual search input. Each input now owns its own request generation and debounce timer:
- a new input event clears only that input's pending timer and advances only that input's generation;
- simultaneous searches in separate bulk-order rows/forms remain independent;
- responses and error callbacks update/render only while the input and containing row are still connected, the captured generation remains current, and the input value still matches the request value;
- clearing/replacing a row invalidates pending work from its former input without cancelling unrelated searches.

The search payloads, server AJAX action, 400/600 ms debounce intervals, price/stock maps and rendered result formats are unchanged.

Added `tests/js/public-bulkorder-search-lifecycle.test.js` with six Node tests covering independent rows, per-input generation invalidation, debounce cancellation, detached DOM, value changes and the three classic/Indigo/Cream call sites.

**Validation status:** Static CI #1981 passed the source change; Static CI #1982 passed all six new unit tests on PHP 8.2, 8.3, 8.4 and 8.5. Production build workflow #12 passed and regenerated `public/assets/js/public.min.js` as `6e810e04`. Runtime #895 had 34/35 browser tests pass because the then-current Early Access test interacted with a visually hidden checkbox; it was unrelated to the bulk-order search code. Runtime #896 passed SUCCESS on both PHP matrices with 35/35 browser tests each, followed by the remaining runtime checks. This also validates the bulk-order per-input search changes in the full WordPress/WooCommerce runtime suite. Local Herd and live WooCommerce acceptance remain outstanding.

## 215. Early Access — guard delayed UI callbacks and AJAX responses after page replacement (2026-12-14)

**Source commits:**
- `99edf2260ebb8add35aa8dc01d4dc36bdeb2070b` — add page-generation, connected-root checks and a registry for page-owned timers; guard toggle, feature-info and feedback callbacks.
- `42fbdeda13c446cb4c305a1612dd07e5a9aecc14` — call the Early Access cleanup hook when the admin AJAX loader leaves the Early Access screen.

**Regression-test commits:**
- `cd0bf9f885d4e156a09ed50b07421a1a6146e140` — six standalone unit tests for page identity, timeout cleanup and stale callback guards.
- `c6dff5b197460d6016b748d823f442bbb71e5302` — delayed-toggle browser regression; ensure the test changes the checkbox state even when the seeded feature is already enabled.

The Early Access manager is a singleton and its delegated document listeners intentionally survive AJAX page swaps. The remaining gap was page-owned work: category/card animation timers and asynchronous toggle, feature-info and feedback callbacks could still update old controls, notifications or page statistics after the Early Access root had been removed.

Added a page generation and root identity to the manager, plus a registry for all delayed UI callbacks. Moving to a new root or leaving Early Access clears the old generation's timers and resets its feature/link state. Delayed animation/feedback callbacks run only while their captured generation and root remain current.

Feature-toggle mutations and feedback submissions are not aborted: the server operation is allowed to finish. Their success/error/complete callbacks now check the captured root and originating element before changing the page. Feature-info responses use the same guard before opening a modal. The admin AJAX loader calls the cleanup hook when the page no longer contains the Early Access container.

The browser regression delays a real feature-toggle AJAX response, removes the Early Access root, invokes page cleanup, then releases the response and verifies that no notification/statistics/feature UI callback runs and no old page timers remain.

**Validation status:** Static CI #1972/#1973 passed the source and AJAX-loader changes; Static #1979/#1980 passed all six unit tests on PHP 8.2, 8.3, 8.4 and 8.5. Runtime #893/#894 initially failed because the browser test interacted with a visually hidden checkbox. The test now clicks the visible `label.b2bking-toggle-switch` (`2a4606f0`). Static #1984 passed. Runtime #896 passed SUCCESS on PHP 8.2 and 8.5, including 35/35 browser tests in each matrix and the full runtime checks. Local Herd and live WooCommerce acceptance remain outstanding.

## 214. Customer Pricing — guard late AJAX callbacks after CRM navigation or modal replacement (2026-12-14)

**Source commits:**
- `86c19f5089b85bf6af07f5a63245e7ad8c296321` — add DOM-connected checks for CRM product-list responses, price-save callbacks and save-all completion; add a product-modal generation and popup-identity guard.
- `65ed7e2224c2b180503d0ca5703e5955f076a382` — close only the module-owned SweetAlert popup when the Customer Pricing script is re-evaluated and advance the modal generation.
- `aaf4babe46f59a7e40959167438a2eff5280ee3c` — compare late modal responses against the shared `window` generation, so callbacks from an older script closure are invalidated after re-evaluation.

**Standalone regression commits:**
- `354f1602f555a7c8e4556b30fdad18424a4b7a42` — initial stale-response tests.
- `2dbed987beeb9bc4090af88f4c051bac648aff09` — assert the shared modal generation.
- `6dad5adf61c0ba72043fbbbffc07c2e811fb4130` — fix the test's guard-order assertion to match the shared-generation check.

The Customer Pricing script already aborted its previous delegated event controller when re-evaluated and its CRM product-list loader already used a per-wrapper request ID. The remaining gap was response callbacks that still referenced DOM removed by the admin AJAX shell:
- CRM list success/failure handlers could update a detached wrapper if that wrapper had left the document while the request was in flight.
- Individual price-save success/failure callbacks and the Save All completion callback could update detached row/button/status nodes.
- The product pricing SweetAlert callback could receive a response after its modal had been closed or replaced by a second product modal, and then write the first product's markup into the currently open popup.

Added `isConnectedPricingElement()` checks before CRM list and row/status updates. Save-all requests are still allowed to finish; the completion handler changes the button/status only if both elements are still connected. Individual price-save mutations are not aborted, so the server-side price update can finish, but detached row callbacks no longer manipulate stale UI.

Product modal requests now capture a monotonically increasing modal generation and the exact popup element. Success/failure callbacks update SweetAlert only when the generation is still current, the captured popup remains connected and is still the active popup. Re-evaluating Customer Pricing closes only a popup carrying this module's `b2bking-crm-swal-popup` class and advances the generation so a previous request cannot update a later modal.

Added five standalone tests covering the CRM wrapper request guards, detached row save callbacks, save-all completion, stale/closed product modals and module reload cleanup.

**Validation status:** Static #1957 passed the initial source change across PHP 8.2–8.5. Static #1959 exposed a test-only mismatch in the modal guard assertion; after switching the implementation to the shared `window` generation, #1963/#1964 still failed on stale assertion text/order. Static #1965 passed all five Customer Pricing lifecycle tests on PHP 8.2, 8.3, 8.4 and 8.5. Runtime #886 passed PHP 8.5 in full; PHP 8.2 passed Browser Acceptance and is completing HTTP/runtime checks. Runtime #887 tests the source/test set and Runtime #888 tests the shared-generation follow-up; both are still running. Local Herd and live WooCommerce acceptance remain outstanding.

## 213. Dynamic and Group Rules browser regressions — use explicit module initializers and wait on page-owned work (2026-12-14)

**Browser-test commits:**
- `666f8edf604172920ba8c1a0c7bad44b9c3b2dee` — Dynamic Rules list wait and exported-initializer call.
- `95c1e460d394f2c37d82a85944e708621e223df5` — Group Rules exported-initializer call.

Two browser tests were using assumptions that were not reliable in the WordPress admin shell:
- The Dynamic Rules list test waited for global Playwright `networkidle`, but WordPress/WooCommerce can continue background requests after the page-owned search and list load are complete. The test now waits for the actual manager state: no pending `searchTimeout`, no active `loadRules` request, and the page loading class removed.
- The Dynamic/Group singleton tests injected the module file and expected a second jQuery document-ready callback to invoke `reinitialize()`. The production AJAX loader uses the module's public initializer directly. The tests now reload the actual module file, then invoke `window.b2bkingDynamicRulesProInitialize()` or `window.b2bkingGroupRulesProInitialize()`, and verify that the existing manager, page generation and event controller remain unchanged.

These tests now exercise the same public entry point used by `adminglobal.js`, rather than relying on jQuery ready to replay after the document has already become ready.

**Validation status:** Static #1954 and #1955 passed on PHP 8.2, 8.3, 8.4 and 8.5. Runtime #884 and #885 both passed in full on PHP 8.2 and PHP 8.5, including Browser Acceptance, Dynamic Rules HTTP, Price Storage/MyISAM, MCP Adapter transport, deactivation/reactivation and activation without WooCommerce. The earlier #871/#872 runs had 31/34 browser tests pass and exposed the synchronization assumptions corrected here. Local Herd and live WooCommerce acceptance remain outstanding.

## 212. Admin AJAX module loader — expose public initializers for IIFE-scoped Rules and Early Access managers (2026-12-14)

**Module source commits:**
- `dc02087a1c52a9634bb2ed8bfffc6b96a0c4ca10` — Group Rules load-state flags (later moved to the module footer).
- `e49d11def49f8b67da1b547a5335996c5559f7ec` — Dynamic Rules load-state flags (later moved to the module footer).
- `148ccc05a155f9f3676d74f1bc475131ff3c23f0` — Early Access load-state flags (later moved to the module footer).
- `69e9ff8d26fb5c2b4bfeec88dcc3760f4be3d371` — export Group Rules initializer.
- `9b70271f9dce834ac9ce7c8503750ebfce1d0b6a` — export Dynamic Rules initializer.
- `b90f8b4a40ca15e240b5e5ad31cb867689c7644f` — export Early Access initializer.
- `fb1261f1a2f35dccb722ae33874ca9e6fe6b3ef0` — switch admin AJAX loaders to public initializers and in-flight/loaded guards.
- `544f8fa7440ece6dcbb9d1fef6c7cf618cc30413`, `4fbd34c03aee0b8c6bf17c18fad9e4f2b58c17c2`, `4a79c210e0808f4f105dc722276e7cc6d92ece2d` — move each `ScriptLoaded` flag to the point after its public initializer is exported.

**Test commits:**
- `9a0ed93fb6f1c07c5c6eb31f8969104ddf2e84dc` — first public-initializer contract tests.
- `55fa59388c441c9aefcf48268f4ec7cc7cb3ae6c` — align tests to the public loader contract.
- `485a4110015c9f45c51f2e242f8b9704e3df9070` — assert that loaded flags appear only after the public initializer exports.
- `666f8edf604172920ba8c1a0c7bad44b9c3b2dee`, `95c1e460d394f2c37d82a85944e708621e223df5` — browser tests call the same public initializers used by the admin loader.

The Group Rules and Dynamic Rules manager classes are declared inside module IIFEs. They are intentionally not global class identifiers, so `typeof B2BKingGroupRulesPro` or `new B2BKingGroupRulesPro()` from `adminglobal.js` is not a valid cross-file contract. The same boundary applies to the Early Access manager class.

Each module now exports a narrow function on `window`:
- `b2bkingGroupRulesProInitialize`
- `b2bkingDynamicRulesProInitialize`
- `b2bkingEarlyAccessInitialize`

The Rules initializers find the current root, reuse the existing manager through its `reinitialize()` method when possible, create the manager only when no instance exists, and clean up page-owned work when the root is absent. Early Access similarly reuses its existing manager and refreshes page data without registering document listeners again.

Each module also exposes `ScriptLoading` and `ScriptLoaded` flags for the admin loader. The `ScriptLoading` flag prevents a second AJAX request while the module is being fetched. The `ScriptLoaded` flag is set only after the public initializer has been exported; it is deliberately not set at the top of the file, so a runtime error before the export does not leave a false-positive "loaded" state. The loader also checks for a normal enqueued script element before starting a duplicate AJAX fetch. AJAX success calls the module public initializer; AJAX error clears the in-flight flag so a later page visit can retry.

**Validation status:** Static #1940/#1941/#1942 passed the module flag/export changes on PHP 8.2–8.5. Static #1949 passed the first public-initializer tests; Static #1950/#1951 passed the loaded-flag ordering changes. Static #1952 is validating the loader rewrite; #1953–#1955 cover the final test and browser-test updates. Runtime #876–#880 are older runs from the intermediate loader states; #881–#883 validate module flags/exports and #884/#885 validate the latest browser test synchronization. Local Herd and live WooCommerce acceptance remain outstanding.

## 211. Admin AJAX module loader — preserve singleton instances for Rules and Early Access managers (2026-12-14)

**Source commits:**
- `6f3ddb2d64572822e56fce273b29d073940bb371` — reuse Group Rules and Dynamic Rules singleton instances from the AJAX loader; use `reinitialize()` for existing managers.
- `6dde35b8d091129cea3ceec1665f4186abd8bf57` — avoid requesting Early Access a second time from the AJAX success callback before its own document-ready initializer has run.

**Test commits:**
- `66eba5915a8000396e4e080e7ff2b29055218aea` — add loader regression tests.
- `a76816e2a9f5463705756e8383ae19fac8424783` — narrow the constructor assertion to B2BKing manager classes; the earlier regular expression also matched the legitimate `new URLSearchParams()` in the editor helper.
- `3cb2310e48a28015b05faacefcf9d866843f7a4d` — verify that Early Access success only refreshes an existing manager and does not start a second script request.

The first loader correction removed direct `new B2BKing…` calls and tried to reuse the manager globals. A further scope audit showed that the manager classes are declared inside their own IIFEs and are not visible as identifiers in `adminglobal.js`. The final implementation therefore uses explicit module-owned public initializer functions and load-state flags; see §212. The initial attempt and its browser failures are retained in the history rather than presented as a completed fix.

Early Access also needed its loader success callback to avoid re-requesting the script before the module's document-ready callback had installed the manager. That race is fixed in the final public-initializer contract.

Added standalone tests for module exports, loader call paths, duplicate-request guards and the ordering of the loaded-state flag. The individual editor loaders continue to call their own root-aware idempotent initialization functions.

**Validation status:** Static #1932/#1934/#1935/#1938 passed on PHP 8.2–8.5 for their respective intermediate changes. The initial Static #1933 and #1936/#1937 failures were test-only regex issues and were later corrected. The first Runtime #871/#872 attempts failed their browser gate: 31/34 tests passed, with failures in the Dynamic Rules filter test's global `networkidle` wait and the Dynamic/Group singleton tests' reliance on repeated jQuery-ready callbacks. Those browser tests were corrected in §213. Current loader validation is running in Runtime #881–#885. Local Herd and live WooCommerce acceptance remain outstanding.

## 210. Reports page — cancel stale report-data requests on filters and AJAX navigation (2026-12-14)

**Source commit:** `789ad016643af57e1a9aa37a0556385abfe7ed8e`.
**Initial standalone test commit:** `4fc06f088c12c4944a5145a978e73369d4086cd9`.
**Test correction:** `ea5f6e716cc93b92dcce8ab212e9306a5f2e6aba`.

`reports_set_chart()` issued the read-only `b2bking_reports_get_data` request without tracking it. If an administrator changed filters quickly or navigated away before the response arrived, the callback could update report totals and invoke Chartist rendering against a different AJAX page.

The request is now tracked in `b2bkingReportsDataRequest`. A new filter request aborts the previous report read; `initialize_elements()` aborts the outstanding report request when a new page generation begins. Each callback captures the current page generation and `AbortController`, then checks both page identity and request identity before touching the DOM or updating CSV-export data. The chart retry is already managed by the page-owned timeout registry in §209.

Added standalone tests for page identity, filter-request replacement, navigation cancellation and the stale-response guard before report DOM updates.

**Validation status:** Static CI #1929 passed the source change across PHP 8.2–8.5. Static #1930 failed only because the helper test assumed the wrong source order; the range correction is `ea5f6e71`, and Static #1931 passed all four PHP jobs. Runtime #870 passed in full on PHP 8.2 and PHP 8.5, including Browser Acceptance, HTTP/runtime checks, Price Storage/MyISAM, MCP Adapter transport, deactivation/reactivation and activation without WooCommerce. Local Herd and live WooCommerce acceptance remain outstanding.

## 209. Admin AJAX page lifecycle — cancel page-owned delayed callbacks on reinitialization (2026-12-14)

**Source commit:** `d93b1eb7d194ddbf9a01257032773b60579a7f2d`.
**Standalone regression commit:** `94fc12e45b3b0b27dd53a84648f76f8cca09b8df`.

The admin initializer already aborted its delegated native-event controller when `initialize_elements()` ran again after AJAX page navigation, but several delayed callbacks created during initialization were still independent timers. They could run after the old content had been replaced, affecting dashboard/reports visibility, chart retries, Select2 option visibility or Offer product selector initialization.

Added a page-generation counter and a registry of page-owned timeout IDs. `scheduleAdminPageTimeout()` captures the current generation and controller; the callback runs only if both are still current and the controller is not aborted. `initialize_elements()` advances the generation and clears the previous page's registered timeouts before aborting the old controller and creating the next one.

Migrated the dashboard/reports reveal and failsafe delays, chart retries, category text reset, Dynamic Rules Select2 option delay, and Offer selector/MutationObserver delays to the page scheduler. A separate, one-shot CRM status-label reset remains intentionally independent because it belongs to the global CRM notification and only updates its own temporary status node.

Added standalone tests for normal callback execution, timer cancellation, stale-generation suppression, aborted-controller suppression and the cleanup order in `initialize_elements()`.

**Validation status:** Static CI #1927 passed the source change across PHP 8.2–8.5. Static CI #1928 passed the standalone tests across all four PHP versions. Runtime #869 passed in full on PHP 8.2 and PHP 8.5, including the complete WordPress/WooCommerce runtime smoke. Local Herd and live WooCommerce acceptance remain outstanding.

## 208. Group Rules search browser flow — open collapsed filters before filling the search input (2026-12-13)

**Browser-test commits:**
- `496f8a255e988e385753dea26b60f8241d0523aa` — temporary diagnostic instrumentation around the search event/controller path.
- `a9f383568cc610ce822d10fc3554f70a771079dd` — use the actual filter-toggle UI before searching.

The existing Group Rules editor CRUD browser test navigates back to the list and then filled `#rule_search` immediately. The filter panel is collapsed by default: `.b2bking_grulespro_filters` starts at `max-height: 0` and only receives `.show-filters` after the user activates `#filter_toggle`. The test was therefore interacting with a clipped control instead of following the UI path available to a user.

The test now clicks `#filter_toggle`, waits for `.b2bking_grulespro_filters.show-filters`, asserts that `#rule_search` is visible, and only then fills the search term and waits for the corresponding list AJAX response. No production search handler or filter visibility behavior was changed.

Runtime #867's temporary diagnostic revision contained a test-only spelling mistake in its global manager reference (`b2king` instead of `b2bking`) and is not treated as validation of the final search test. The corrected user-flow test is in Runtime #868.

**Validation status:** Static CI #1924 passed across PHP 8.2, 8.3, 8.4 and 8.5. Runtime #868 passed in full on both PHP 8.2 and PHP 8.5, including the Group Rules search flow, all 34 browser tests, Dynamic Rules admin-ajax, Price Storage/MyISAM, MCP Adapter HTTP transport, deactivation/reactivation and activation without WooCommerce. Local Herd and live WooCommerce acceptance remain outstanding.

## 207. Dynamic Rules list — page-generation cleanup, stale-response guards and AJAX navigation regression (2026-12-13)

**Source commits:**
- `f64b637332c4f6b2d307f1a66f5fad506a944390` — add active root, page generation, timeout registry, tracked read request, `reinitialize()` and `cleanupPage()`.
- `a6f8e1cd0e19d0bc8ab56b867a209fac6b2d8ab0` — connect manager initialization and cleanup to `b2bking_ajax_page_loaded`.
- `a5f1f011fcd1eafc6ade0fb10514b4e6b9485f4c` — generation-guard status, individual-delete and list-load AJAX callbacks; track and abort only the read-only list request on page exit.
- `98212bb1f72916d880eb19853ec283f05a7eb274` — route order debounce, search debounce, loading completion and entrance animation through the page timeout registry.
- `593fd83817d3872600fb155a99f9ce41694d17a6` — generation-guard bulk enable/disable/delete callbacks and page-own the bulk-toolbar close timer.

**Regression-test commits:**
- `a673ee06b2c18176a28e4392821fd1dcb766daf8` — add standalone lifecycle checks; #1916/#1917 exposed one matcher mistake in the standalone test only.
- `252dd87710d5984ee2d20a54f264ffeba0ae55de` — correct the tracked-request cleanup matcher; Static CI #1918 passed all seven lifecycle tests on PHP 8.2, 8.3, 8.4 and 8.5.
- `276f0ed7786cf2ef49a616b0fb097d1f106b8269` — add real browser test that navigates from the Dynamic Rules list to Group Rules and checks that the old manager releases root, controller, timers and generation.
- `b8b1df6b0976c1b78da7e11793f954c3f986adb4` — correct the existing same-page singleton browser test so it asserts the same manager, same active controller and unchanged page generation instead of waiting for a duplicate `load_rules` response.

The Dynamic Rules list had only a singleton initializer and event-controller replacement. It did not know when its root was replaced by the admin AJAX page switch. Consequently, a previous list request, mutation callback, search/order debounce, delayed loading completion, entrance animation or bulk-toolbar timeout could continue operating after the new screen had replaced the list.

Added the same explicit page-generation model already used by Group Rules. The manager records its current root, generation, active state, registered timeout IDs and the current read-only `load_rules` request. Same-root script re-evaluation returns without recreating listeners or issuing another list request. When the AJAX shell leaves Dynamic Rules, the lifecycle handler invalidates the generation, clears page-owned timers, aborts the read-only list request, aborts its native listener controller, releases the root and removes page-owned body state.

Status/delete/order/bulk mutations already sent to the server are intentionally not aborted. Their success/error callbacks capture the old generation and do nothing after the page has changed. The list-read request is safe to abort because it only retrieves current state and does not mutate server data.

All list-owned delayed behavior now uses `schedulePageTimeout()`: search debounce, order debounce, delayed loading completion, entrance animation and bulk-toolbar cleanup. The standalone suite asserts lifecycle ownership, cleanup order, request tracking, stale-callback guards and that no raw page-specific `setTimeout` bypasses the registry.

The new browser regression opens the real list page, registers a delayed callback, calls the real `page_switch('group_rules_pro')`, and verifies the old controller is aborted, root released, generation advanced, timer registry emptied and callback not run.

**Validation status:** Static CI #1909–#1913 passed for the five source commits across PHP 8.2, 8.3, 8.4 and 8.5. Static CI #1918 passed the final standalone lifecycle suite; Static CI #1919 passed the corrected browser regression suite across all four PHP versions. Runtime #859–#863 exposed test-only assumptions: the Group Rules test's 1-second timer could elapse before slow AJAX navigation, and the Dynamic Rules same-page singleton test incorrectly expected a duplicate list request. Both were corrected; #864/#865 still used the pre-correction singleton test. Runtime #866 passed Browser Acceptance on PHP 8.2 and PHP 8.5, including the corrected same-page singleton test and the real Dynamic Rules page-exit cleanup regression; PHP 8.5 also passed the full runtime checks. Runtime #867's diagnostic test revision had a test-only typo in its global manager name. The final Group Rules search test now opens the collapsed filter panel before filling the search field; Runtime #868 passed in full on PHP 8.2, and its PHP 8.5 job is still running Browser Acceptance. Local Herd and live WooCommerce acceptance remain outstanding.

## 206. WooCommerce Blocks Purchase Order — ignore upload responses after the payment-method component unmounts (2026-12-13)

**Source commit:** `9eb757e188d21cc5118334404a100ceddc29d5bc`.
**Standalone regression commits:**
- `34d25cf69629d50a4e1e3ee54991f893a091ea46` — add three tests for unmount invalidation, stale upload responses and preservation of the in-flight server request.
- `f9c76175acad3696a627c6278d5ae26308d24acc` — refine the cleanup block extraction in the standalone test.
- `210a17e22d23b99c4a75617ff63747628af7f964` — make the test locate the unmount callback directly, rather than slicing from the wrong `useEffect` boundary.

The Purchase Order Checkout Block already used `uploadRequestRef` to ignore responses from an older file selection or a user-removed file. It did not advance that request generation when the React payment-method component itself unmounted (for example, when checkout switched to another payment method). A pending upload could therefore complete and call `setAttachmentId`, `setIsUploading` or `setUploadError` on a component that no longer exists.

Added a separate mount-lifetime `useEffect` cleanup which increments `uploadRequestRef.current`. The existing success and error callbacks already compare their captured request ID with the current ref, so both now return before any state update after unmount.

The cleanup deliberately does not abort the `fetch()` request. A server-side upload that has already started is allowed to finish; only the stale component callbacks are ignored. This avoids cancelling the upload transport and leaving server-side handling dependent on browser abort timing.

Added three standalone regressions:
- The component's unmount cleanup increments the request generation.
- Both upload success and error callbacks compare their captured generation before touching state.
- Cleanup does not introduce an `AbortController`/`abort()` on the in-flight upload.

**Validation status:** Static CI #1903, #1905 and #1906 passed across PHP 8.2, 8.3, 8.4 and 8.5, including all three Purchase Order lifecycle assertions. Runtime #858 passed on PHP 8.2; its PHP 8.5 browser gate failed in the separate Group Rules test's 1-second timer probe, not in Purchase Order. Runtime #866 passed the complete browser suite and remaining runtime checks on PHP 8.5; PHP 8.2's browser gate was blocked by a Group Rules search test that filled a collapsed filter panel, not by Purchase Order. Runtime #868 has since passed in full on PHP 8.2. These Purchase Order checks remain source-level assertions; a browser-level checkout payment-method switch during an active upload is NOT TESTED end-to-end. Local Herd and live WooCommerce acceptance remain outstanding.
## 205. Storefront country selector — delegate Select2 popup scroll handling across checkout fragment replacement (2026-12-13)

**Source commit:** `88e18eb73848332d8cf689eb8f1df95fd82697a0`.
**Standalone regression commit:** `438e4d006cb1723820d33f481b0d59524bb8d35f`.
**Production bundle commit:** `4606010d7ea2d7c1527ac162629eaa40321afe27`.

The country-selector popup scroll fix used a direct `select2:open` listener on the selects present when `public.js` first ran. WooCommerce can replace checkout fields and country selectors during fragment refresh, leaving a replacement select without this popup fix.

Moved the handler to delegated jQuery handling on the persistent `body`, scoped to `.b2bking_country_field_selector select`. Added the `b2bkingCountrySelectorScroll` namespace and replace the plugin's own binding before registering it. The existing scroll cleanup (`scroll.select2` on the selector's ancestor chain and window) is preserved.

Added a standalone regression in `tests/js/public-native-event-targets.test.js` that verifies delegation, event namespace, both scroll cleanup calls and removal of the direct select binding.

The production builder regenerated `public.min.js`; the marker `b2bkingCountrySelectorScroll` is present in both source and production files.

**Validation status:** Static CI #1898 and #1899 passed across PHP 8.2, 8.3, 8.4 and 8.5. Production Build #11 passed and published the refreshed bundle; the marker `b2bkingCountrySelectorScroll` is present in both `public.js` and `public.min.js`. Runtime CI #857 passed in full on PHP 8.2 and PHP 8.5, including Browser Acceptance, Dynamic Rules admin-ajax, Price Storage/MyISAM, MCP Adapter HTTP and activation/deactivation checks. Local Herd and live WooCommerce acceptance remain outstanding.

## 204. Group Rules list — verify same-page singleton re-evaluation and cleanup on real AJAX navigation (2026-12-13)

**Source commits:**
- `a02c8bdbd9bf391cc696250d12573fc58e09455e` — page root, generation, controller, timeout registry and page cleanup.
- `91f013b12cf1c545fb640110b7bd37cdbef0099f` — guard list reads and status/delete mutation callbacks by page generation; abort the read-only list request on exit.
- `e14915497a88e48e6480ea9f8e543c30f8f37b12` — route search debounce, order updates, loading hide, entrance animation and bulk-toolbar timeouts through the page-generation scheduler.
- `04c59038e7ca4bf886ab95adb6ccea922ab63baa` — guard bulk mutation callbacks and clean up page-owned work when the AJAX shell leaves Group Rules.

**Browser regression commits:**
- `ea4b00fb4fbc44d9b7299a1e32432f38d578ef3a` — verify a repeated same-page script evaluation reuses the same controller and does not reset the active generation/controller.
- `dfd0a4d0c76f25fa2c24683de415e48d9e3422d1` — navigate from the real Group Rules list to Dynamic Rules and verify the old root, listeners, timeout registry and generation are released.

The Group Rules list controller now treats the displayed list as a page-owned generation. Every list read and rule mutation captures the generation and ignores success/error/complete callbacks after that page has been replaced. Search, ordering, loading-state, entrance-animation and bulk-action callbacks are registered in a central timeout set and cancelled by `cleanupPage()`. Exiting the screen increments the generation, aborts the active read-only `load_rules` request, aborts the list's `AbortController`, clears page timers and removes page-owned body classes. Rule mutations already sent to the server are not cancelled; only stale callbacks from the departed page are ignored.

The first singleton regression expected a second `load_rules` response after reinjecting the script. That expectation was wrong: when the same root and active controller are still present, `reinitialize()` deliberately returns without binding listeners or issuing a duplicate list request. Runtime #850–#854 each had 31/32 browser tests pass; the only failure was that incorrect `waitForResponse` expectation. The test was corrected to spy on `reinitialize()` and assert same instance, same active event controller and unchanged generation.

A second browser regression now exercises the actual AJAX navigation from Group Rules to Dynamic Rules, registers a page-owned timeout, and asserts that the old controller is aborted, the generation advances, the root is released, the timer registry is empty and the callback never executes.

**Validation status:** Static CI #1896 and #1897 passed across PHP 8.2, 8.3, 8.4 and 8.5. Runtime CI #855 passed in full on PHP 8.2 and PHP 8.5; both jobs passed the corrected same-page singleton regression and all HTTP/runtime checks. Runtime CI #856 also passed in full on PHP 8.2 and PHP 8.5; both jobs passed 33/33 browser tests, including the real Group Rules page-exit cleanup regression, and all subsequent HTTP/runtime checks. Local Herd and live WooCommerce acceptance remain outstanding.

## 203. Browser login fixture — submit WordPress credentials synchronously to avoid Chromium autofill races (2026-12-13)

**Helper commit:** `24bd37491c67d40b70cdb1db52f993933f94ae22`.
**Admin Dashboard test commit:** `e4f5d06621854f63d81f946fa132bbe35318d913`.
**Dynamic Rules test commit:** `629f54d86004c091f566afcc97a0483d4efaf811`.

The username-first/password-last sequence reduced but did not eliminate intermittent login failures. Runtime #841/#842 still captured the WordPress login page with `#user_login=admin` and an empty `#user_pass`; the affected failures occurred in the admin-notice, Registration Files and Dynamic Rules late-save tests before their feature-specific assertions ran.

Added `tests/browser/helpers/admin-login.js`. It opens the real `wp-login.php`, uses the native `HTMLInputElement.value` setter for both username and password in one synchronous browser task, then calls the real form's `requestSubmit()` with the normal WordPress submit button. Playwright awaits the redirect and verifies the `wordpress_logged_in_` cookie. The browser still performs the normal WordPress login POST and receives its standard authentication cookie; only the autofill-sensitive sequence is made deterministic.

The Admin Dashboard suite now uses this helper in its shared `beforeEach`. Removed four redundant per-test logins which were navigating back to `wp-login.php` after the test had already been authenticated. The Dynamic Rules stale-save regression now uses the same helper.

**Validation status:** Static CI #1887/#1888/#1889 passed across PHP 8.2, 8.3, 8.4 and 8.5. Runtime #847/#848/#849 are exercising the helper and updated browser suites on PHP 8.2 and PHP 8.5. Local Herd and live WooCommerce acceptance remain outstanding.

## 202. Dynamic Rules Editor — cancel page-owned delayed callbacks and card-number animation frames on AJAX navigation (2026-12-13)

**Source commits:**
- `a626fa6dd4f573663efd05ed9e8d75a9e44b8a22` — add persistent page-owned timeout registry and cleanup.
- `73d34fec804d16e2bde2cf61b587cf2191f8ba40` — route 22 editor-owned delayed callbacks through the page-generation scheduler; keep the global bootstrap fallback and save-button restore as explicitly tracked timers.
- `d9e2d8591a5df988e2ccf3a8c20835d1fccdeb86` — guard card numbering's double-`requestAnimationFrame` work by editor generation and retain/cancel both frame IDs.

**Regression-test commits:**
- `b940f379e4238bc500aff299bf9e712c345743f5` — add standalone assertions for timeout registration, cleanup, frame cancellation and the two intentionally dedicated raw timeout handles.
- `a419d1f5314e12f36fa33d6c9e4c63a4922500ac` — extend the late-save browser test with a long-lived editor timeout and assertions that navigation clears the timer list, restore timeout and both card-number frame IDs, and prevents the old callback from running.

Beyond save callbacks, Dynamic Rules Editor had delayed preview refreshes, Select2 reinitialization/retry work, form visibility updates, toast animation, and other callbacks scheduled by raw `setTimeout`. A callback could therefore run after AJAX navigation had replaced the editor, even when the event listeners and save callbacks were already protected.

Added `scheduleDynamicRuleEditorTimeout()`, which records each page-owned timeout and captures the current editor generation. The callback runs only if the same generation still owns the connected editor root. A matching cancel helper removes a timer from both the central registry and preview-retry list. Leaving/replacing the editor clears the whole registry, the preview retry list, the separately tracked save-button restore timeout, and both card-number animation-frame requests.

The two remaining direct timeout handles have distinct cleanup paths: the global 500 ms bootstrap fallback is replaced on each script evaluation and checks for a current editor before initializing Select2; the save-button restore timeout is stored on `window`, generation-guarded and explicitly cleared by page cleanup. Other editor-owned timeouts now use the central scheduler.

Card-number updates now capture the editor generation and check it before both animation-frame callbacks touch card DOM. The two frame IDs and pending flag persist across script evaluation and are reset/cancelled when the editor is left.

The browser regression creates a delayed callback on the real editor, navigates to Group Rules through the actual AJAX page switch, and verifies that the old editor controller is aborted, the generation is advanced, the timeout registry is empty, both frame IDs and the restore timeout are cleared, and the delayed callback never runs.

**Validation status:** Static CI #1882/#1883/#1884 passed for the timer source changes. Static CI #1885/#1886 passed the standalone and browser regressions across PHP 8.2, 8.3, 8.4 and 8.5. Runtime #843 passed fully on PHP 8.2 and PHP 8.5 after the initial timeout registry change; Runtime #844 passed fully on both versions after the scheduler migration. Runtime #845/#846 are exercising the frame guard and explicit cleanup regression. Local Herd and live WooCommerce acceptance remain outstanding.

## 201. Dynamic Rules Editor — ignore late save responses after AJAX navigation leaves the editor (2026-12-13)

**Source commit:** `60435bf991d5d9050184662fad44071a6130f9f9`.
**Browser regression commit:** `f7dc84441e60cd3b2641fc17f7d8dc905aa3ee83`.
**Standalone regression follow-up:** `4dc8b1dd8d3313aa97ce30260b52213bc812c75e`, with assertion correction in `a6e0fce36d8e263219598b97eec6300e203843db`.

Dynamic Rules `saveRule()` previously allowed an AJAX success callback to update the current URL with the returned rule ID, replace the page heading/button labels, show a success notification and restore old buttons even after the admin AJAX shell had navigated to a different screen. The same stale-page risk existed in its error and complete callbacks. Group Rules already had a generation-based guard for this scenario, but Dynamic Rules did not.

Added a persistent editor generation and a current-root check. Leaving or replacing the Dynamic Rules editor increments the generation, releases the page's submitting guard and cancels a pending delayed button restore. Each save captures its generation; success, error and complete callbacks now return before touching DOM/URL/state when that generation no longer owns the connected editor root. A pending restore-button timeout is tracked and cleared during cleanup.

The server-side save request is deliberately not aborted. If the server has already received the save, it is allowed to complete; only callbacks belonging to the departed page are ignored. A subsequent visit to the list loads the current server state as usual.

Added a Playwright regression that fills the real Dynamic Rules editor, intercepts its save AJAX callback, switches through the real `page_switch('group_rules_pro')`, then invokes the delayed success and complete callbacks. It asserts that the old controller is aborted, generation advances, the submission guard is released, the new page URL is not changed to `rule_id=987654`, and no stale success notification is inserted.

Added standalone assertions for the generation and root guard, save callback checks, cleanup of the submitting flag and pending restore timeout, and guarded delayed restore.

**Validation status:** Static CI #1875/#1876/#1878 passed across PHP 8.2, 8.3, 8.4 and 8.5. Static #1877 failed only because the standalone test expected a direct `window = setTimeout` assignment; the implementation stores the timer ID first and then mirrors it to `window`. The assertion was corrected in `a6e0fce3`; #1878 passed all four PHP jobs. Runtime #843 and #844 passed fully on PHP 8.2 and PHP 8.5, including the stale-save source guard and the browser regression. Earlier #841/#842 browser-gate failures were separate WordPress login-fixture races in the admin notice, Registration Files and stale-save tests; the synchronous login helper and removal of duplicate dashboard login blocks are recorded in §203 and are being rerun as #847–#849. Local Herd and live WooCommerce acceptance remain outstanding.

## 200. Browser test fixtures — stabilize WordPress login against Chromium autofill (2026-12-13)

**Test commits:**
- `256faee47fc0d28ad79920714214f728d8b2759a` — Admin Dashboard tests (four login flows).
- `45272073b12c02bc6eaf738a05ebb181c0a9a436` — Dynamic Rules tests (two login flows).
- `edd0f823dec1d9d7e8e25fbe36fe5eed6dde2967` — Group Rules tests (four login flows).
- `a025382e41ee2e597582ab2ab42c32ea9b9a47a8` — Early Access test (one login flow).

Runtime #832 exposed one remaining intermittent login fixture: in the admin AJAX page-switch regression, the test filled `#user_pass` first and then `#user_login`. Chromium autofill could run after the username update and clear the already-filled password, so the subsequent submit stayed on `wp-login.php` until the 25-second `waitForURL` timeout. The code under test and the page-switch response guard were not the failure.

Reordered the fixture interactions consistently to fill username first and password last across all four browser spec files. The page-switch test continues to await the navigation and submit concurrently; only the autofill-sensitive input order changed.

**Validation status:** Static CI #1870/#1871/#1872 passed across PHP 8.2, 8.3, 8.4 and 8.5. Runtime #838 passed fully on PHP 8.2 and PHP 8.5. Runtime #837 passed Browser Acceptance on both PHP versions; PHP 8.5 completed successfully, while PHP 8.2 was finishing Price Storage/MyISAM. Runtime #839 passed fully on PHP 8.2 and passed Browser Acceptance on PHP 8.5, with the final activation-without-WooCommerce check still running. Runtime #840 passed PHP 8.2 and passed Browser Acceptance on PHP 8.5, with its final HTTP/runtime checks still running. The earlier #832 PHP 8.2 login failure is retained as a historical fixture failure; the corrected username-first/password-last sequence is confirmed in #837–#840. Local Herd and live WooCommerce acceptance remain outstanding.

## 199. Dynamic Rules Editor — keep Select2-owned events when replacing editor change handlers (2026-12-13)

**Source commit:** `0ef4d76a3e436d08ecc57f0f1f03d074e36f56b6`.
**Standalone regression commit:** `0e48d6ff197432c0f50b6ee531f0737369f1793a`.

Four selector handlers in `dynamic-rule-pro-editor.js` used `.off('change').on('change', ...)`. An unnamespaced `.off('change')` removes every jQuery handler for that event type on the element, not only the plugin's callback; that can also remove Select2's own `change.select2` integration or another extension's listener.

Replaced the broad removal with the dedicated `change.b2bkingDynamicRuleEditor` namespace for country, multiple-options, specific-user and content selectors. Reinitialization now replaces only this plugin's own listener and leaves unrelated Select2/WooCommerce listeners untouched.

Added `tests/js/editor-script-reload-state.test.js` to assert all four namespaced bindings exist and no unnamespaced `.off('change')` remains in this editor script.

**Validation status:** Static CI #1867 and #1868 passed across PHP 8.2, 8.3, 8.4 and 8.5. Runtime #836 passed in full on PHP 8.2 and PHP 8.5, including the Select2 namespace and editor state tests. Local Herd and live WooCommerce acceptance remain outstanding.

## 198. Dynamic Rules and Group Rules individual editors — preserve controllers across script re-evaluation (2026-12-13)

**Source commits:**
- `6d445b48e907fc1487892fbb8dc24bfa282dad94` — preserve Dynamic Rules editor root, eight AbortControllers and replace its fallback timer.
- `2e777418f49cdb503fb63cef1c4d0b1834f8db42` — preserve Group Rules editor root, listener controllers, request generation and pending debounce/notification timers; remove a second declaration that reset the gold-border controller.

**Browser regression commits:**
- `149ff830f83bcfda08eda74ccb71d9d5edb381b2` — reinject the actual Dynamic Rules Editor script and verify root/controller identity and active signals are retained.
- `9b77af978ac3b82b12e7045f061ff86b933a8fee` — perform the same regression for Group Rules and verify its stale-response generation is not reset.

Both editor scripts declared page state with global `var ... = null` assignments. A second evaluation therefore discarded references to the controllers that still owned document-level listeners. The listeners themselves were not removed; cleanup could no longer reach them. Group Rules also reset its generation token and all tracked timer handles, and contained a second gold-border controller declaration later in the file.

The state declarations now initialize from their existing `window` values, preserving the old controllers and timer IDs across a script reload. Dynamic Rules also tracks its 500 ms fallback check and cancels the prior pending copy before scheduling another. Group Rules now has only one gold-border controller declaration.

The browser regressions open the real individual editor page, retrieve the enqueued source URL from Resource Timing, inject the same script a second time, and assert that the root, controller identities, active signals and Group Rules generation remain unchanged. This tests repeated evaluation without forcing navigation away from the editor.

**Validation status:** Static CI #1863/#1864/#1865/#1866 passed across PHP 8.2, 8.3, 8.4 and 8.5. Runtime #833 passed fully on PHP 8.2 and 8.5; #834 passed fully on PHP 8.2 and 8.5 with 30/30 browser tests per job; #835 passed fully on PHP 8.2 and 8.5 with 31/31 browser tests per job, including both editor reload tests and Group Rules CRUD/stale-save tests. Runtime #832 failed only on PHP 8.2 because the separate admin page-switch test entered a WordPress login autofill race; its PHP 8.5 job passed. Login order was corrected in §200 and rerun as #837–#839. Local Herd and live WooCommerce acceptance remain outstanding.

## 197. Group Rules admin — browser acceptance for create, update, list and individual delete (2026-12-13)

**Browser test commit:** `d6721c42187cbab6042ec4d4e9b5d71737361ee1`.

Added a full UI-level Playwright regression in `tests/browser/group-rules.spec.cjs`, using the disposable published B2B fixture group created by the runtime workflow. The test opens the actual Group Rules editor and:
- creates an `All Groups → CM CRM Hub Browser Fixture Group` rule with condition `total_spent >= 100`;
- verifies the save request and returned rule ID;
- changes the name and updates the same rule ID (rather than creating a second record);
- returns to the real Group Rules list, searches for the updated title, and verifies the rendered card shows the source scope, target group and condition;
- accepts the confirmation dialog and deletes the record using the actual per-rule delete button;
- has a finally-cleanup fallback that calls the same authenticated delete AJAX action only if an earlier assertion leaves the test-created rule behind.

This closes the browser editor/list/individual-delete gap recorded in the Group Rules runtime checklist. It is a CRUD/editor test, not a browser simulation of a real customer completing an order and being automatically moved between groups. The evaluator, order-status hook, scheduled batch, daily throttle and parent/subaccount aggregation remain separate PHP runtime coverage; HPOS/classic storage matrix remains NOT TESTED.

**Validation status:** Static CI #1849 passed across PHP 8.2, 8.3, 8.4 and 8.5, including browser test syntax and all standalone JS regressions. Runtime CI [#822](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49027263861) — **SUCCESS** on PHP 8.2 and PHP 8.5. Both matrix jobs passed all 28/28 browser tests, including this create/update/list/delete flow, then passed Dynamic Rules admin-ajax, Price Storage/MyISAM, MCP Adapter HTTP, deactivation/reactivation and activation without WooCommerce.

## 196. Admin AJAX navigation — discard stale page responses and cancel superseded navigation work (2026-12-13)

**Source commits:**
- `dc38d871e325d6e5e9f2784f524fd2ae023c9e2e` — add page-switch request generations, abort the previous jqXHR, reject stale success callbacks, and guard delayed dashboard rendering/CSS polling/after callbacks.
- `6837e97a01e044d1c8ab0b64441627aca5f32303` — clear loading, CSS and render timers through their actual closure variables when a new navigation starts.

**Regression-test commits:**
- `2f00702e21e6964e9ede2fa2ee6825f831558033` — add five standalone JS assertions covering request order, timer cleanup, stale response rejection and guarded after callbacks.
- `be09e73e33fd6c6d4260ab34e379c5962ddec313` — add a Playwright test that starts two page switches, resolves the second response first, then deliberately invokes the first success callback after abort and verifies that the stale page is not rendered.
- `73ab81a66ee4bb166585645640fdd3200beeb2f4` — replace the over-escaped timer regex assertion with direct assertions against the expected cleanup fragments.

The admin AJAX loader previously allowed overlapping `page_switch()` calls to race. A slower first request could return after a later navigation and replace the current `#wpbody-content`; its 7-second loading timeout, 100 ms CSS poll, delayed dashboard render and navigation `action.after` callback could also outlive the page for which they were scheduled.

Each navigation now receives a monotonically increasing request ID. Starting a newer navigation aborts the previous jqXHR, clears the three page-switch timers, and removes the previous overlay/preloader. The success callback returns before any page-state or DOM mutation when its request ID is stale. Dashboard/report rendering, CSS polling and navigation after-callbacks re-check the same request ID before changing the page.

**Validation status:** Static CI #1839/#1840 and #1843 passed; #1843 covered PHP 8.2, 8.3, 8.4 and 8.5, all standalone JS tests, PHP validation, JS/JSX syntax, JSON and production bundle parity. Static #1841/#1842 failed only in the first standalone test version because the timer assertion regex was over-escaped; direct assertions replaced it in `73ab81a6`. Runtime CI #818 passed in full on PHP 8.2 and 8.5 with 26/26 browser tests on each job and all HTTP/runtime checks. Runtime #820 passed in full on PHP 8.2 and 8.5 with 27/27 browser tests on each job, including the late-response page-switch regression and all HTTP/runtime checks. Runtime #819's PHP 8.5 job passed; its PHP 8.2 job had a single timeout in the Registration Files login helper, not in the page-switch scenario. The login helper was stabilized in `aea61257`; Runtime #821 then passed in full on PHP 8.2 and 8.5, including Browser Acceptance and all HTTP/runtime checks. Local Herd and live WooCommerce acceptance remain outstanding.

## 195. Compatibility metadata and PHP verification matrix (2026-12-12)

**Source/config commits:**
- `c78f3f00f64e458942a9f790be54315637f03a92` — update plugin header to `WC tested up to: 11.3.2`.
- `37811415b1cc4c601863064cc05dbc8dbc987760` — expand Static CI to PHP 8.2, 8.3, 8.4 and 8.5.
- `b1d5119c1563a57db059be16a5bac220264238dd` — expand full WordPress/WooCommerce Runtime CI to PHP 8.2 and 8.5.
- `dc62ce47f1cf07b3584108a575b78151e3892dd3` — document the verified matrix and limits in `docs/TESTING.md`.

The successful Runtime #810 log confirmed the then-current stable stack: WordPress 7.2, WooCommerce 11.3.2 and PHP 8.2.36. The plugin header now reports WooCommerce 11.3.2 as the highest tested release.

The CI matrix was expanded:
- **Static:** PHP 8.2, 8.3, 8.4 and 8.5 each run all tracked PHP syntax checks, the standalone PHP validation harness, all standalone JS regression tests, JS/JSX syntax, JSON checks and bundle validation.
- **Full runtime:** PHP 8.2 and PHP 8.5 each install current stable WordPress and WooCommerce and run the complete runtime smoke, Browser Acceptance, admin-ajax, Price Storage/MyISAM, MCP Adapter and activation/deactivation checks.

Static CI #1830/#1831/#1832/#1834 passed across PHP 8.2, 8.3, 8.4 and 8.5. Runtime CI #815 passed the full WordPress 7.2/WooCommerce 11.3.2 suite on PHP 8.2. Runtime CI #816 passed the full WordPress/WooCommerce runtime suite on both PHP 8.2 and PHP 8.5, including Browser Acceptance, admin-ajax, Price Storage/MyISAM, MCP Adapter, activation/deactivation and activation without WooCommerce.

**Compatibility boundary:** No new minimum PHP or WordPress version is declared. The plugin header still has no `Requires PHP` / `Requires at least` fields. The inherited `WC requires at least: 5.0.0` value is not backed by a runtime test against WooCommerce 5.0; it remains unchanged pending a deliberate oldest-supported-version test. Passing static PHP syntax checks also does not by itself establish runtime compatibility for PHP 8.3/8.4.

## 194. Classic bulk-order form — enforce quantity min/max/step on dynamically inserted rows (2026-12-12)

**Source commit:** `279522bd9fb6e33adcde16e27c94eadc7cb31f83`.
**Regression test commit:** `f88f671e23785eb6fd06da911c73c00cf42a0a77`.

The classic bulk-order quantity constraint code iterated over the quantity inputs present at initial page load and attached a direct `input` listener to each element. Product rows added later by the bulk-order interface were not part of that initial NodeList, so those new quantity fields could miss the `min/max/step` normalization.

Replaced the per-input listener loop with one delegated `document.body` input handler. It accepts only `.b2bking_bulkorder_form_container_content_line_qty_classic`, then applies the same existing `parseFloat`, NaN fallback, step rounding and min/max clamp to the actual `event.target`. No server payload, WooCommerce cart behavior or quantity arithmetic was changed.

Added a standalone JS regression confirming the delegated listener, selector, calculation formula and removal of the direct per-input listener.

**Validation status:** Static CI #1821/#1822 passed: 13/13 standalone JavaScript tests and 95/95 PHP validation tests, plus syntax and bundle checks. Production build workflow #10 passed and refreshed `public.min.js`. Runtime #813 had 25/26 browser tests pass; its only failure was the shared admin-login fixture because Chromium autofill cleared the password after the username was changed. Filling username first and password last corrected the fixture. Runtime #814 passed in full, including 26/26 browser tests and all runtime checks. Runtime #816 also passed the complete PHP 8.2/8.5 matrix; see §195. Local Herd and live WooCommerce acceptance remain outstanding.

## 193. Production JS build — retry publishing from the latest main after concurrent pushes (2026-12-12)

**Workflow commit:** `21fd4d97f46f80df68f095df481f81c07adafc50`.

Build workflow #6 successfully compiled `public.min.js` but its push was rejected with a non-fast-forward error because another commit reached `main` while the bundle was being generated. The build workflow now retries publication up to three times. Before each attempt it fetches the current `origin/main`, resets its disposable runner checkout to that head, rebuilds `public.min.js` from the current `public.js`, and pushes the resulting generated-asset commit.

This avoids publishing a stale bundle and avoids rebasing a generated asset over unrelated concurrent changes. The application source is never reset or changed by this workflow; only the generated bundle is committed.

**Validation status:** Build workflows #7/#8/#9/#10 passed after the retry logic was added. Static CI #1815 passed on the workflow commit, including production bundle parity. Static #1821/#1822 also passed the current workflow and bundle checks. Build #6 was the single rejected push that prompted this retry logic.

## 192. Storefront purchase lists — delegate delete/update actions across DataTables redraws (2026-12-12)

**Source commit:** `9098e00980a710c62e99d37833319231bacb0598`.
**Formatting follow-up:** `02d88e748f88cc692339e04f592c501703727456`.
**Regression tests commit:** `389359c2dd271792516bb4ee456550c5a378ade3`.

The purchase-list page initializes the DataTable before wiring the delete and update buttons. Those two actions were attached directly to the buttons present at initial page load. If DataTables redraws or recreates row elements, the newly rendered buttons may not carry those direct listeners.

Moved both actions to delegated `document.body` click listeners. Each callback uses `event.target.closest()` to find the matching delete/update button, then keeps the existing confirmation, quantity validation, product collection, loader, AJAX action, error handling and navigation behavior.

Added two standalone JavaScript regression tests to verify that:
- Delete remains delegated from `document.body`, resolves the actual button through `closest()`, and keeps the `b2bking_purchase_list_delete` request.
- Update remains delegated from `document.body`, resolves the actual button through `closest()`, and keeps the `b2bking_purchase_list_update` request.

**Validation status:** Static CI #1816/#1817 passed for the source and formatting commits. Static CI #1818 passed the delete/update regressions: 12/12 standalone JS tests and 95/95 PHP validation tests, plus syntax and bundle checks. Production builds #8/#9 passed. Runtime #811 and #812 are both confirmed SUCCESS, including Browser Acceptance, Dynamic Rules admin-ajax, Price Storage/MyISAM, MCP Adapter, activation/deactivation and activation without WooCommerce.

## 191. Checkout — delegate shipping-country VAT validation across WooCommerce fragment replacement (2026-12-12)

**Source commit:** `03557badfdd97782329293ff2dba53d679bc8295`.
**Regression test commit:** `0a73a44f159045f2819cc98537958aaf770af06f`.

The VAT delivery-country check had a direct `change` listener on the current `#shipping_country` element. WooCommerce can replace checkout fields during `updated_checkout`, leaving the replacement shipping-country select without the listener.

Replaced the direct element binding with a delegated `document.body` change listener scoped to `#shipping_country`. The existing `differentdeliverycountrysetting` condition, AJAX action, nonce/security field, delivery-country value and scheduled `update_checkout` refresh remain unchanged.

Added a standalone regression asserting that the listener is delegated from the persistent body and that the old direct `shippingCountryField.addEventListener` binding is absent.

**Validation status:** Static CI #1813/#1814 passed. Runtime CI #810 passed in full on the source commit. The production build triggered for this source initially failed to push because `main` advanced concurrently; the retry mechanism is documented in §193, and build #7 published the current bundle successfully. Local Herd/live WooCommerce acceptance remain outstanding.

## 190. Checkout — preserve create-account toggle after WooCommerce replaces checkout fragments (2026-12-12)

**Source commit:** `f78848c5ac08f86a986ab9671f7793f8cf3d033f`.
**Regression test correction:** `b8af2181c73f846f2293500e1840af448fecd9f2`.
**Production bundle build:** workflow #5.

The create-account registration-field toggle used to bind `change` directly to the `#createaccount` checkbox present on the first checkout render. When WooCommerce replaces checkout fragments, the new checkbox may not have that listener.

Moved the listener to `document.body` delegation, matching `event.target` against `#createaccount` and calling the existing `showHideCheckout()`. The field-visibility and required-field logic itself is unchanged.

Added a standalone JavaScript regression verifying the body-level delegated listener, target selector, callback and absence of the old direct checkbox binding.

**Validation status:** Static CI #1812 passed, including 9/9 standalone JS tests and 95/95 PHP validation tests. Production build workflow #5 passed and refreshed `public.min.js`. Runtime CI #809 passed in full on the source commit. Local Herd/live WooCommerce acceptance remain outstanding.

## 189. Static CI — defer public bundle parity until the generated asset commit (2026-12-12)

**Workflow commit:** `481a9d6249e17b12458d91b196e8dc8f827adf67`.

The production bundle workflow and Static CI are both triggered by a push that changes `public/assets/js/public.js`. They run independently. In Static CI #1803/#1804, the parity check ran before the asynchronous build workflow had committed the matching `public.min.js`, so it compared the new source with the previous production bundle and failed at the byte comparison.

Adjusted the Static CI step:
- It always compiles the current `public.js` with esbuild.
- If `public.js` did not change in the current commit, it performs the byte-for-byte comparison with `public.min.js`.
- If `public.js` changed in the current commit, it records that the dedicated build workflow will commit the generated bundle. Static CI then performs the mandatory parity comparison on that generated-bundle commit.

This keeps the production bundle check strict while avoiding a race between two independent workflows.

**Validation status:** Static CI #1806 passed, including byte-for-byte public bundle parity after the generated asset commit and the full standalone JavaScript test suite. The earlier #1803/#1804 failures were the workflow race described above. Local Herd and live WooCommerce acceptance remain outstanding.

## 188. Storefront public.js — use event.target in native input and Blocks payment handlers (2026-12-12)

**Source commits:**
- `55653b7cf89cdb7f9271827dfcab3786237e2d08` — replace jQuery-style `this` references in four native handlers.
- `39e1cf70113a3e1fda93de24902b0d92257bea8d` — preserve the existing `parseQuantity()` normalization for cart-wide quantity.

**Production bundle commit:** `6c2dfd19b8dd26d02945d6f8e44aec2715577c62`.

During the storefront event review, four native `addEventListener` callbacks were found to read `this` as though they were jQuery delegated `.on()` callbacks. In native listeners, `this` points to the registration target, not the matching input element. Consequently, these callbacks could read from `document`/`document.body` instead of the changed field.

Corrected the callbacks:
- Bulk-order stock/quantity calculation now captures `event.target` as `quantityField` and uses it for the value, max attribute, parent row and stock-limit feedback.
- Cream quantity-to-multiselect synchronization uses the actual changed quantity field.
- Cream checkbox multiselect recalculation uses the actual changed checkbox.
- Checkout Blocks payment-method synchronization sends the selected payment radio's value from `event.target`.

The existing numeric parsing and sum helpers are preserved. The Indigo add-to-cart callback was not changed: its inner function is explicitly called with `.call(eventButton)`, so its `this` binding is intentional.

Added `tests/js/public-native-event-targets.test.js`, covering all four handlers and guarding against a reintroduction of jQuery-style `this` inside native callbacks. The standalone test step now runs all `tests/js/*.test.js` files.

**Validation status:** Static CI #1806 passed all standalone JavaScript tests, PHP syntax, JS/JSX syntax, JSON validation and production bundle parity. The standalone JS run reported 8 passed, 0 failed; the PHP validation harness reported 95 passed, 0 failed. Production build workflow #4 passed and committed the refreshed `public.min.js`. Runtime #807 and #808 both passed in full; #808 includes the follow-up cart quantity parser restoration and completed with 26/26 browser tests plus HTTP admin-ajax, Price Storage/MyISAM, MCP Adapter, deactivation/reactivation and activation without WooCommerce. Local Herd/live WooCommerce acceptance remain outstanding.

## 187. GitHub Actions — migrate workflow actions to Node 24-compatible releases (2026-12-12)

**Workflow commits:**
- `359c17eb9d1d69fb08ace552a2cb7fbb3b227148` — production JS build workflow.
- `8411081e8c31fb67e80cc5f9889f02b91b59effc` — static checks workflow.
- `5cf136a7a90d5918be211c14f47bd0c56575aa8d` — runtime smoke workflow.

Runtime logs had emitted GitHub Actions warnings that `actions/checkout@v4`, `actions/setup-node@v4` and `actions/upload-artifact@v4` were being forced from Node 20 to Node 24. Updated the three workflows to:
- `actions/checkout@v7`;
- `actions/setup-node@v7`;
- `actions/upload-artifact@v7`.

The Playwright runner's configured Node.js version was changed from 20 to 22; the static and production-build workflows remain on Node 22. PHP stays at 8.2. No application/runtime PHP versions, dependencies or test logic were changed in this CI-only update.

**Validation status:** Production JS build workflow #2/#4 passed on the upgraded actions. Static CI #1798/#1799/#1800 passed; Runtime CI #806 passed in full, including browser acceptance, HTTP actions, Price Storage/MyISAM, MCP Adapter and activation/deactivation checks. Runtime #808 is also using this workflow generation and has passed WordPress setup, plugin activation, runtime smoke and Browser Acceptance; its remaining HTTP/runtime steps are in progress. Local Herd and live WooCommerce acceptance remain outstanding.

## 186. Storefront and Checkout Blocks — review script lifecycle before further event migration (2026-12-12)

**Reviewed sources:** `public/class-b2bking-public.php`, `public/assets/js/public.js`, `public/assets/js/tiered-pricing-utils.js`, and the five PHP/JS registration pairs under `includes/blocks/`.

The review found two distinct loading models:

- Storefront `public.js` is enqueued through the single `wp_enqueue_scripts` callback under the WordPress handle `b2bking_public_script`. It is a full-page frontend script, not part of the admin AJAX page loader. Its body-delegated listeners intentionally handle dynamic WooCommerce fragments; blindly adding a global singleton guard or aborting handlers on checkout refresh could prevent replaced controls from being initialized.
- Checkout payment scripts are registered through WooCommerce Blocks' `get_payment_method_script_handles()` contract, with stable WordPress script handles and the documented Block dependencies. The Purchase Order component uses React `useEffect` and returns its `unsubscribe()` cleanup for `onPaymentProcessing`. These are WooCommerce Blocks/React lifecycles, not duplicate admin DOM bindings.

The small `includes/blocks/fields.js` registration is currently commented out in the public enqueue method and has no standalone event handlers. The active gateway scripts register their payment methods through `wcBlocksRegistry.registerPaymentMethod`; they are loaded by the WooCommerce Blocks registry rather than the admin AJAX loader.

The targeted review of native storefront handlers subsequently found callbacks that used jQuery-style `this` even though native `addEventListener` binds `this` to the registration target (`document`/`body`). Those four callbacks were corrected in §188 using explicit `event.target` references. The Indigo button callback was audited separately: its inner function is intentionally invoked with `.call(eventButton)`, so its `this` is the clicked control and it was left unchanged.

**Decision:** do not apply the admin-AJAX cleanup controller to storefront or Checkout Blocks scripts. Fix lifecycle or event-context defects narrowly, with tests for the relevant frontend interaction.

## 185. Global admin notices — prevent duplicate delegated handlers on AJAX script reload (2026-12-12)

**Source commit:** `b35116240baec268ac296a408c6b7835b5151e9c`.
**Browser regression commits:**
- `09f4983b42f8ddadf9b56c808de202a85448ed8b` — initial reload regression.
- `ac7872550a429292702269faf3bc0e7085d5bfba` — instrument the native listener API actually used by the source.

`admin/assets/js/adminnotice.js` registers 13 delegated click handlers on the stable `document.body` for onboarding, review, WooCommerce activation and feature-help notices. Those handlers remain valid when the admin AJAX loader replaces page content, but a later script evaluation could attach another copy and repeat dismissal requests.

Added `window.b2bkingAdminNoticeHandlersBound` inside the jQuery-ready callback. The first evaluation registers the delegated listeners; later evaluations return without adding duplicates. The handlers continue to work for notices inserted on subsequent AJAX screens because they delegate from the persistent `document.body` and do not capture page-specific state.

Added a Playwright regression that opens the admin dashboard, obtains the real script URL from Resource Timing, instruments `document.body.addEventListener`, reinjects `adminnotice.js`, and asserts that the second evaluation adds zero extra click listeners.

**Validation status:** Static CI #1791/#1792/#1796 passed. Runtime CI #802 passed with 25/25 browser tests. Runtime CI #803 passed with 26/26 using the initial regression. After confirming that the source uses 13 native `document.body.addEventListener('click', ...)` handlers, the test was tightened to count those exact registrations directly in `ac787255`. Runtime CI #805 passed with 26/26 browser tests and all runtime steps, including the corrected native-listener assertion. Local Herd and live WooCommerce acceptance remain outstanding.

## 184. Registration Files — browser regression for AJAX cleanup and detached modal removal (2026-12-12)

**Browser regression commit:** `1c0411881190bf863524d5516dd4dbfb5fb1ab84`.

Added a Playwright lifecycle regression to `tests/browser/admin-dashboard.spec.cjs`. The test creates the minimum Registration Files wizard markup and localized idle state on a disposable admin page, loads the real `modules/registration-files/registration-files.js` from the plugin, and verifies three things:

- Re-evaluating the script aborts the previous controller and creates a new active controller.
- Re-evaluating the same page retains the detached modal rather than removing valid page UI.
- Removing the Registration Files root and loading the script again aborts the prior controller and removes the old modal appended to `body`.

The fixture does not start a real migration or call the `start`/ `run_step` endpoints; this test isolates only the client-side listener/modal lifecycle. The server-slice continuation behavior remains covered by source-level guards and still needs a dedicated runtime migration fixture for full end-to-end acceptance.

**Validation status:** Static CI #1789 passed. Runtime CI #801 passed in full with 25/25 browser tests and all remaining WordPress/WooCommerce runtime checks. The Registration Files browser test confirms controller replacement and detached-modal cleanup, but intentionally does not start a real migration or test continuation of a live server migration slice. That server-side behavior remains NOT TESTED end-to-end. Local Herd and live WooCommerce acceptance remain outstanding.

## 183. Registration Files — stop page-owned listeners, polling and runner requests on AJAX reload (2026-12-12)

**Source commits:**
- `81577828059deb71ef830156c8950e1cd04bbe11` — add runtime controller, event cleanup, polling cleanup and detached-modal cleanup.
- `b5aaaea975213ecf054c87a66bf4105bad351394` — allow an in-flight server migration slice to finish during page cleanup; do not abort its AJAX request.
- `2485af5ae9ce8479978bcbc60c5213dc5075aa2e` — mark the old page instance inactive and ignore late status/start/runner callbacks.

The Registration Files migration wizard moves its modal to `body`, registers click/keydown handlers and runs a three-second status poll. When the migration continues in the browser (for example, when Action Scheduler is unavailable or stalled), `runStep()` also schedules another slice using a 300 ms timeout.

Added `window.b2bkingRegistrationFilesRuntime` with a cleanup method. A repeated script evaluation aborts the previous event controller, clears polling and the pending runner timeout, and removes the old detached modal when the replacement page no longer contains the Registration Files root.

**Important server-task behavior:** cleanup does not abort an in-flight `run_step` request. The already-started server slice is allowed to finish. The previous page instance is marked inactive, so its response cannot update removed DOM or schedule another slice. A replacement page resumes monitoring through the normal status flow. This avoids interrupting an individual migration slice while still preventing the old page from continuing its browser runner.

All four direct modal/document listeners use the current controller signal.

**Validation status:** Static CI #1781/#1783 passed. Runtime CI #796/#797/#798/#799 passed the Registration Files source/browser stages; their overall workflows were blocked by the Price Storage test's outdated visibility assertion, corrected in §182. Runtime #800 passed the full suite. Runtime #801 passed in full after the dedicated Registration Files AJAX cleanup regression was added. Runtime #821 also passed in full on PHP 8.2 and 8.5 after the login helper was stabilized; both browser jobs and all subsequent HTTP/runtime checks succeeded. The dedicated client-lifecycle test does not start a real migration or verify continuation of a live server migration slice; that remains NOT TESTED end-to-end. Local Herd and live WooCommerce acceptance remain outstanding.

## 182. Price Storage — clean up page handlers and background timers on AJAX script reload (2026-12-12)

**Source commits:**
- `c997ddc20129bdae6f7e08ba67191192e384b634` — event/timer cleanup controller.
- `59efb9011bbfe736a20be8770a341fef94912dea` — ignore late responses after page cleanup.

**Browser regression commits:**
- `e7b1bde9650b7e1ce3936c77f02a5e4933242b75` — initial reload regression.
- `a87c17aed2f7c6ada692bfa3902aaed383c667b4` — correct assertion for the collapsed tools section.

The Price Storage tools script registered direct handlers on the notice, action buttons, modal, `document` and `window`. It also created a polling interval and a recurring browser-runner timeout. A second script evaluation could leave the previous listeners and timers running alongside the new instance; the detached modal could also remain in `body` after AJAX navigation left the tools screen.

Added a page runtime controller with a cleanup method. A new evaluation aborts the previous event controller, clears its polling interval and pending browser-runner timeout, and removes the old detached modal when the replacement screen no longer contains the Price Storage root. When the same screen is re-evaluated, its existing modal is preserved and receives a fresh listener set.

All notice/modal/document/window event listeners now use the current controller signal. Recurring browser-runner timeouts are tracked so cleanup can cancel them.

Added a Playwright regression on **Tools → Cache & System**: reload the actual Price Storage script from its Resource Timing URL and verify that the previous controller is aborted and the replacement controller remains active.

**Validation status:** Static CI #1778/#1779 passed. Runtime CI #794 passed in full for the initial cleanup. Runtime CI #800 passed in full with the collapsed-section assertion correction and the stale-response guards: all 24 browser tests, Dynamic Rules HTTP, Price Storage/MyISAM, MCP Adapter HTTP, deactivation/reactivation and activation without WooCommerce succeeded. Earlier #795/#798/#799 browser-gate failures were caused by the outdated visibility assertion in the Price Storage test; #800 contains the corrected test. Local Herd and live WooCommerce acceptance remain outstanding.

## 181. Browser regression tests — locate AJAX-injected scripts through Resource Timing (2026-12-12)

**Test commits:**
- `5c539e531126fcc5597e45fd88cb0068f125a6a1` — Dynamic Rules script URL lookup.
- `4aaebb0c9a4c4cd68acb64e2f1bf823466725633` — Group Rules script URL lookup.
- `7dbe2c59296ac78afa936470c440dc7700e1143e` — Early Access script URL lookup.

The first versions of the singleton browser regressions used `page.locator('script[src*=...]')` to retrieve the script URL for reinjection. Runtime traces showed that the admin AJAX loader executes dynamically requested scripts without leaving a corresponding `<script>` element in the document. The controller could be present and functioning while the test's DOM locator waited until timeout.

Updated all three tests to retrieve the already-requested file URL from `performance.getEntriesByType('resource')`, which records network resources independently of whether the loader retains a script element in the DOM. The tests still re-inject the exact loaded URL and assert controller identity/abort behavior; they do not bypass the production loader or mock the controller.

**Validation status:** Static CI #1774/#1775/#1776 passed. Runtime CI #792 passed with the Group Rules singleton regression. Runtime CI #793 passed all 23 browser tests and the full WordPress/WooCommerce runtime suite, including Dynamic Rules, Group Rules, Early Access and Customer Pricing reload regressions. Earlier #791 failed because it still contained the old Group Rules DOM script-tag lookup; the subsequent #792 used Resource Timing and passed. Local Herd/live acceptance remain outstanding.

## 180. Customer Pricing — replace delegated document listeners on script reload (2026-12-12)

**Source commit:** `b983fcd7a883e6050b10a63170b30e4dfd2a90ae`.
**Browser regression commit:** `0e9221e77642cde04f23517b72ad11990ae72ec2`.

Customer Pricing is enqueued across B2BKing admin pages, profile/user-edit screens and product screens. Its script registered a set of native delegated listeners directly on `document` and subscribed to the CRM tab lifecycle event without a namespace. If the admin AJAX loader evaluated the file again, these handlers could accumulate and repeat saves, searches, pagination, tier actions or panel toggles.

Each evaluation now aborts the previous `b2bkingCustomerPricingEventController` before binding the current set of delegated native listeners with the new controller signal. The CRM tab listener is namespaced and replaced with `off/on` on every evaluation. `initCrmPricing()` still runs after each script load, allowing newly inserted CRM pricing containers to fetch their initial data while existing loaded containers remain guarded by their `b2bking-loaded` flag.

Added a Playwright regression on the CRM fixture profile: it records the old controller, deliberately reinjects `customer-pricing.js`, and verifies that the previous signal is aborted and a fresh controller owns the current document handlers.

**Validation status:** Static CI #1772 passed. The Customer Pricing reload regression was included in Runtime #793 and passed within its 23/23 browser tests and full runtime SUCCESS. Local Herd/live acceptance remain outstanding.

## 179. Early Access admin — reuse manager after AJAX script reload (2026-12-12)

**Source commits:**
- `8f485b5d7612aeab5e881f96c78158e61620c8fa` — add singleton manager and page reinitialization.
- `b6c0092ae894c475897ca3da9acf7c9e36f587c1` — reset the page-derived feature/link state before reinitializing.

**Browser regression commit:** `5ea80fceee3374d43fd0283b1298feaac9d1f0ff`.

The Early Access script used to instantiate `B2BKingEarlyAccessManager` unconditionally in its document-ready callback. The class constructor registers multiple delegated `document` listeners and a separate navigation-interception listener. If the admin AJAX loader requested `access.js` again when returning to the Early Access screen, the script replaced `window.B2BKingEarlyAccess` with a new manager while leaving all listeners from the prior instance active.

The initializer now reuses the existing global manager and calls `reinitialize()` instead of constructing another instance. Reinitialization clears and refreshes the localized feature/link state and replays card animation for the replacement markup; it does not register another set of document listeners.

Added `tests/browser/early-access.spec.cjs` to open the Early Access admin page, deliberately inject `access.js` a second time, and assert that the manager object remains identical.

**Validation status:** Static CI #1767/#1768/#1769 passed. Runtime #793 passed the Early Access singleton regression within the 23/23 browser tests and complete runtime workflow. Earlier failures were caused by the obsolete DOM script-tag lookup in the regression test. Local Herd/live acceptance remain outstanding.

## 178. Group Rules admin — prevent duplicate controller instances on AJAX script reload (2026-12-12)

**Source commit:** `94fc5ad7216f8b0ee66c0eaa4e5cf895312e5b0a`.
**Browser regression commit:** `99d635e45cb294760aedb17ec04191c4da6aee78`.

The Group Rules management script had the same initialization pattern as Dynamic Rules: every evaluation of `group-rules-pro.js` created a new `B2BKingGroupRulesPro` instance and installed another document-level set of delegated handlers. Since the admin AJAX loader can request the script again after the normal enqueue, repeated page visits could duplicate actions and leave multiple controllers active.

The initializer now stores one instance in `window.b2bkingGroupRulesProInstance`. A repeated script evaluation reuses that object and calls `reinitialize()` rather than constructing a second controller.

Added `tests/browser/group-rules.spec.cjs`: it opens the Group Rules page, records the controller object, deliberately injects the script again, waits for the reload AJAX request, and asserts that the controller identity is unchanged.

**Validation status:** Static CI #1764/#1765 passed. Runtime #792 passed with the Group Rules singleton regression and full runtime checks. The same regression also passed in the full Runtime #793 suite. Earlier #784/#785 failures were stale DOM script-tag lookups in the test harness. Local Herd/live acceptance remain outstanding.

## 177. Dynamic Rules admin — prevent duplicate controller instances when AJAX reloads the script (2026-12-12)

**Source commit:** `382d350664eb27a5c6ac996651af9c127309d29a`.
**Browser regression commit:** `96966b469b014c5c496e1a030b4daeee5a5e19d8`.

The Runtime #776 Playwright trace and network log showed that `dynamic-rules-pro.js` was loaded twice on the same Dynamic Rules page: once through the normal WordPress enqueue and again through the admin AJAX loader. The bottom-of-file document-ready callback created a fresh `B2BKingDynamicRulesPro` each time. Each instance registered its own document-level click handler for `#bulk_actions`; a single click could therefore run `toggleBulkActions()` more than once and start competing `slideDown/slideUp` animations.

The initializer now stores the controller in `window.b2bkingDynamicRulesProInstance`. On a subsequent script evaluation, it reuses the existing controller and calls `reinitialize()` instead of constructing another instance. The existing instance therefore retains one AbortController-owned event set.

The browser bulk-selection test now explicitly injects the Dynamic Rules script a second time and asserts that the controller object remains identical. The toolbar wait no longer depends on jQuery's internal `:animated` flag; it waits until the toolbar reaches its content height and the rule-card grid geometry is stable.

**Validation status:** Static CI #1761/#1762 passed. Runtime #782 passed the full existing suite. The final Dynamic Rules singleton regression passed in Runtime #793 as part of its 23/23 browser tests and full runtime SUCCESS. Earlier #783/#791 failures were stale script-tag lookups in the regression test, not failures in the controller fix. Local Herd/live acceptance remain outstanding.

## 176. Admin Customer DataTable — bind document handlers to the page controller (2026-12-12)

**Source commit:** `dd83009c91f50d25c45a438ae5921d66f32a94fb`.

The Customer DataTable search, page-length and export/column-visibility handlers were attached directly to `document` inside `initialize_elements()`. Unlike the separate customer-table row/CRM click listener (which already has a document-level once-only guard), these three listeners were registered again whenever AJAX navigation initialized the admin page. Each callback also captured the DataTable instance created during that initialization.

Attached all three listeners to `b2bkingAdminEventsController.signal`. When the next page is initialized, old handlers are aborted and the new screen binds callbacks to its current DataTable instance. The DataTables `draw` event remains on the DataTable instance; this change does not replace DataTables events with native DOM events.

**Validation status:** Static CI #1759 was queued for this commit. Runtime CI has not yet appeared in the commit's run list at the time of this entry. Local Herd and live WooCommerce acceptance remain outstanding.

## 175. Admin global JavaScript — scope outside-click handler to the page lifecycle (2026-12-12)

**Source commits:**
- `ef4be5e2727d162e4f447128c4ac26e6f8ca0869` — attach the toolbar-settings outside-click listener to the current `b2bkingAdminEventsController`.
- `43f0353ea840baf40059047c9eb96c99016dfeb7` — preserve the original target-ID condition while retaining lifecycle cleanup.

The outside-click listener for the admin toolbar settings was registered directly on `document` inside `initialize_elements()`, but was not owned by the controller added in §172. It could therefore remain active after AJAX navigation and duplicate when the same admin screen was reopened.

The listener now uses `b2bkingAdminEventsController.signal`, so it is aborted before the next page initialization. The original target-ID behavior is retained; the change is limited to listener lifecycle management.

**Validation status:** Static CI #1756 and #1757, and Runtime CI #779 and #780, were triggered for these source commits and are in progress. Local Herd and live WooCommerce acceptance remain outstanding.

## 174. Admin global JavaScript — replace persistent jQuery delegations during AJAX reinitialization (2026-12-12)

**Source commit:** `c12e6983b9c5e08034f1f95d17061493f3c6482e`.

Found two jQuery subscriptions on stable nodes inside `initialize_elements()`. Since the initializer runs again after AJAX page navigation, both could accumulate as the same page was revisited:

- Offer product selector `change` handling was delegated from `body`. It remains a jQuery event because Select2 dispatches jQuery change notifications, but now uses its own namespace and explicitly replaces the previous delegated binding before registering.
- WooCommerce `woocommerce_variations_loaded` was bound on `document`. It remains a jQuery lifecycle integration and now uses a namespace with an explicit off/on replacement.

This is separate from the native delegated-event `AbortController` introduced in §172: that controller owns native listeners only and cannot remove jQuery-managed subscriptions.

**Validation status:** Static CI #1754 and Runtime CI #778 were triggered for this source change and are in progress. Local Herd and live WooCommerce acceptance remain outstanding.

## 173. Group Rules editor — consolidate gold-border field listeners (2026-12-12)

**Source commit:** `53dbdfa8ee33f88bce603f5ad237ea3fa7e36a21`.

In `modules/group-rules/admin/assets/js/group-rule-pro-editor.js`, `bindGoldBorderEvents()` attached direct listeners to the rule-name and existing condition fields, then also attached delegated listeners to condition fields. Existing condition controls therefore ran the same gold-border check twice; dynamically added controls ran it once.

Replaced the direct per-element bindings plus separate condition delegation with one delegated native listener set for:
- the rule-name field;
- existing condition inputs/selects;
- condition inputs/selects inserted later by the editor.

The existing `AbortController` continues to own the listener set, so rebinding still aborts the previous listeners. No Select2 lifecycle event, AJAX request, preview calculation, or rule-save behavior was changed.

**Validation status:** Static CI #1752 passed. Runtime CI #777 is in progress. Local Herd and live WooCommerce acceptance remain outstanding.

## 172. Admin global JavaScript — scope delegated listeners to each AJAX page initialization (2026-12-12)

**Source commit:** `ca3ac88209f0dcdaf8eb3d5454eaa18aef1f093b`.

The main admin initializer `initialize_elements()` is called on initial load and again after the plugin replaces `#wpbody-content` during AJAX navigation. The shared native delegated-event helper was registering new `document.body` listeners on every call without releasing those registered for the previous page. This could retain callbacks and closure state from a prior page, and cause repeated handling after returning to a screen.

Added one `AbortController` for the delegated native listeners owned by `initialize_elements()`. Each new initialization aborts the previous controller before binding the replacement page's listeners. The helper attaches each delegated listener with the controller's signal. CRM Hub's separately guarded one-time listeners and external jQuery/Select2 integrations remain outside this controller.

**Validation status:** Static CI #1749 passed. Runtime CI #775 is in progress. Runtime CI #774 is also in progress for the preceding Dynamic Rules browser-test synchronization fix. Local Herd and live WooCommerce acceptance remain outstanding.

## 171. Dynamic Rules bulk-selection browser test — wait for toolbar layout transition (2026-12-12)

**Test commits:** `02c211eeeae1d4b47d10713b51b0697e917b94c1` and `da98a98a83459c7f4f45a2c689b0bdceea771074`.

The repeated browser failures initially appeared to be layout timing. Trace analysis of Runtime #776 revealed a deeper cause: `dynamic-rules-pro.js` was requested twice during one page load (the normal enqueue and a second AJAX script request). Each evaluation constructed a new `B2BKingDynamicRulesPro` instance and registered another document-level handler for `#bulk_actions`. A single click therefore triggered competing toolbar toggles and overlapping `slideDown/slideUp` animations. This explains why the toolbar remained in a partial-height animated state and why checking jQuery `:animated` never resolved.

The earlier geometry waits were compensating for that duplicate-controller bug and are superseded by §177. Runtime #776 failed with 19/20 browser tests passing; its bulk-selection test timed out inside the `:animated` wait. The source now enforces a singleton controller, and the updated test deliberately reloads the script to prove that no second instance is created. Local Herd/live acceptance remain outstanding.

## 170. Dynamic Rules editor — cleanup on AJAX page replacement (2026-12-12)

**Source commit:** `6c98f48ef3bcfca1bedf76a63426c275f5331bab`.
**Browser regression commit:** `8037ba5fb7896639296c3906d9a009ae1889820e`.

The editor subscribes to the plugin's `b2bking_ajax_page_loaded` lifecycle event. Previously, when navigation replaced the editor with another admin page, the handler did nothing if the new page was not a Dynamic Rules editor. That left editor-owned document/window listeners active and body-level UI detached from the removed editor.

Added `cleanupRuleIndividualEditor()` to abort the search, card, price-tier, info-table, editor, custom-dropdown, content-removal and gold-border controllers; remove the dropdown and detached help-tip nodes appended to `body`; and unregister the namespaced Select2/gold-border document listeners. AJAX page-load handling now cleans the previous editor instance before optionally initializing a newly loaded editor page.

Added a Playwright regression to simulate AJAX replacement and assert that the body-level custom dropdown and dropdown controller are removed.

**Validation status:** Static CI #1744 passed for the source change; Static CI #1745 passed for the browser regression. The AJAX-cleanup browser assertions in the editor initialization test passed in Runtime #773, but the overall Runtime #772/#773 runs failed because the separate bulk-selection browser test timed out. Runtime #774 is rerunning the suite with a layout-stability wait added after the bulk toolbar animation. Local Herd/live acceptance remain outstanding.

## 169. Dynamic Rules browser acceptance — wait for rule-card entrance transitions (2026-12-12)

**Test commit:** `397621bbf0d3dc80b19b3e6812bb48b8db06b9ad`.

The Browser Acceptance trace showed that the bulk-action test attempted to click a rule selection area while the rule cards were still transitioning from their initial `opacity/transform` state. The UI had enabled bulk actions correctly; Playwright could not complete the click because the card was not stable.

Added `waitForRuleCardEntranceAnimations()` to wait until every card reaches its final opacity and vertical position before the bulk-selection interaction. This synchronizes the test with the existing UI animation rather than forcing a click through an unstable element.

**Validation status:** Static CI #1742 passed. Runtime CI #771 completed with 19/20 browser tests passing; the remaining bulk-selection test still timed out on the second selection-area click. The entrance-transition wait alone did not account for the separate `slideDown(200)` toolbar animation shifting the card grid. A second synchronization fix is recorded in §171 and is being tested in Runtime CI #774.

## 168. Dynamic Rules editor — native gold-border and Select2 choice-removal events (2026-12-12)

**Source commits:**
- `43b6e3e1` — `modules/dynamic-rules/admin/assets/js/dynamic-rule-pro-editor.js`.
- `d0a63760` — preserve Select2 source-select notifications.

Changes:
- [x] Replace the document-delegated jQuery `mousedown` listener for removing an item from the Select2 content selector with a native capture-phase listener.
- [x] Preserve `preventDefault()` and `stopImmediatePropagation()` so Select2 does not open/focus and scroll the page before a selected item is removed.
- [x] Add an `AbortController` for the removal listener so the binding can be replaced safely on editor reinitialization.
- [x] Replace duplicate direct/delegated jQuery gold-border listeners for ordinary form inputs with native delegated `input`, `change`, and `keyup` listeners.
- [x] Keep select-source notifications on jQuery because Select2 can emit jQuery-only change events; retain a namespaced Select2-container change listener.

No AJAX payload, rule-save behavior, search behavior, or Select2 selection contract was intentionally changed.

**Validation status:** Static CI #1740 and #1741 passed. Runtime CI #769 and #770 completed with 19/20 browser tests passing; the sole failure in both was the independent bulk-selection test timing out while the toolbar animation shifted the card grid. The later synchronization fix is recorded in §171 and is under Runtime CI #774. Local Herd and live WooCommerce acceptance remain outstanding.

## 167. Production JavaScript — verify minified bundle matches source in CI (2026-12-12)

**Workflow commit:** `c44df73a60488f6174023191ef0b870a7f8bb7ad`.

Added a Static CI step that runs the same `esbuild --minify` command against `public/assets/js/public.js` and compares the generated output byte-for-byte with `public/assets/js/public.min.js`. This prevents source and production bundles from silently diverging again.

**Validation status:** Static CI #1738 completed its production-bundle comparison, PHP syntax, validation harness, tiered-pricing helper tests, JavaScript syntax and JSON checks successfully. Local Herd/live acceptance remain separate.

## 166. Production JavaScript — keep public.min.js synchronized with public.js (2026-12-12)

**Workflow commit:** `58f47b1b1f3d59bc0159caccc63892afbc33f885`.
**Generated bundle commit:** `6556c5798fcf3e1eb30b12154d1c87853f764212`.

The enqueue logic in `public/class-b2bking-public.php` selects `public/assets/js/public.min.js` whenever `B2BKING_FILE_RELEASE` is not `DEV`; the default in `b2bking.php` is `PROD`. The public source had been migrated to native event listeners while the production minified file still contained the older jQuery event code. That meant the migration was not reaching the default production path.

Added `.github/workflows/build-public-js.yml`, which rebuilds `public.min.js` from `public.js` with esbuild on source changes and commits the generated bundle. The first build completed successfully; the refreshed bundle now contains the native event listeners from the source.

**Validation status:** Build workflow #1 completed successfully; Static CI #1737 passed on the workflow commit. A separate byte-for-byte source/bundle comparison was added in §167.

## 165. Dynamic Rules and Group Rules — remove obsolete jQuery namespace cleanup (2026-12-12)

**Source commits:**
- `43018ab2` — `modules/dynamic-rules/admin/assets/js/dynamic-rules-pro.js`.
- `68d918ff` — `modules/group-rules/admin/assets/js/group-rules-pro.js`.

Both management scripts now rely on their existing per-instance `AbortController` to remove native listeners when rebinding. Removed the leftover `$(document).off('.b2bkingGroupRulesPro')` calls: neither script registers jQuery handlers in these files after the native-event migration, so the calls were redundant. This also removes the misleading Group Rules namespace cleanup from the Dynamic Rules script.

No AJAX, rendering, filtering, bulk-action, or rule-evaluation logic was changed.

**Validation status:** Static CI #1733/#1734 passed. Runtime CI #766 failed at the browser acceptance gate; Runtime CI #767 was still running at the latest check. The separate browser-test correction is recorded in commit `e59ed4bf`; its Runtime CI #768 is in progress. Local Herd and live WooCommerce acceptance remain outstanding.

## 164. Admin global JavaScript — settings and legacy rule controls (2026-12-12)

**Source commit:** `0c9033d529882b37c77b06d8b6436ccf43091df5`.

Updated event handling in `admin/assets/js/adminglobal.js`:

- [x] Move ordinary settings inputs (checkboxes, radios, color/text inputs and textareas) to delegated native `change` and `input` listeners.
- [x] Keep settings `select` controls on jQuery notifications so Select2-backed fields continue to mark settings as changed.
- [x] Move the legacy Dynamic Rules rule-type selector's product/category visibility update to a native listener; keep the Applies To Select2 event on jQuery.
- [x] Split legacy Dynamic Rules condition refreshes by event source: plain rule/tax controls and the tax-shipping container use native events; customer-group and Applies To Select2 controls retain jQuery `change` notifications.
- [x] Move rule-type-dependent One Time Fee and All Products Except visibility updates to a native delegated listener.
- [x] Move the WooCommerce variation bulk-edit `#field_to_edit` listener to native delegation scoped to `.wc-metaboxes-wrapper`.

The changes preserve the existing callback bodies and AJAX behavior. Select2-generated changes are deliberately left on jQuery; Chartist, DataTables, WordPress Media Backbone, and WooCommerce lifecycle/custom events are not part of this migration.

**Validation status:** Static CI #1731 passed. Runtime CI #765 failed at the browser acceptance gate (19 of 20 browser tests passed; the bulk-action browser test timed out). The follow-up browser-test correction is recorded in `tests/browser/dynamic-rules.spec.cjs` at commit `e59ed4bf`; Runtime CI #768 is exercising that updated test. The preceding scope-fix commit `cc4eaf02` passed Static CI #1730; its Runtime CI #764 also failed at the browser acceptance gate. Local Herd and live WooCommerce acceptance remain outstanding.

## 124. Public JavaScript — offer PDF download (2026-12-11)

**Source commit:** `39cfe34c1a09407586ed08e51a5c39d251d41265`.

Converted the offer PDF download click handler to native delegated event handling:

- [x] Resolve dynamically rendered download controls through `event.target.closest('.b2bking_offer_download')`.
- [x] Preserve the matched download button as the original jQuery delegated callback context for the button container, offer ID, loader, and completion state.
- [x] Preserve the nested offer-row `.each()` callbacks and their own `this` context while collecting PDF table data.
- [x] Keep PDF generation, image lazy-loading, RTL text handling, custom fonts, download filename, and minimum loader display timing unchanged.

This completes migration of the plugin-owned jQuery event registrations identified in `public/assets/js/public.js`. Remaining jQuery event registrations are intentional integration points: Select2's `select2:open`, WooCommerce's `updated_checkout`, `show_variation`, and `added_to_cart`. Programmatic `.click()` calls are not event registrations.

**Validation status:** Source commit created. Static and Runtime CI for this batch are pending. Local Herd and live WooCommerce acceptance remain outstanding.

## 123. Public JavaScript — quote requests, offers and checkout validation (2026-12-11)

**Source commits:** `19128947a81bd73384a5160219c21796800e83cd` and `56dfb4b1ffdca639d6705f648047889b82821d57`.

Converted five plugin-owned event registrations to native delegated listeners:

- [x] Custom quote request submission. The matched button supplies the shortcode/product-page context and product value, preserving the previous delegated `this` behavior.
- [x] Add offer to cart. The matched offer button is retained for ID, container and loader operations. Nested dropdown iteration callbacks retain their own `this`.
- [x] VAT country change. Uses a delegated native `change` listener and a `dataset` cache initialized through the same native API, preserving the previous-country comparison.
- [x] VAT number/custom VAT field change. Uses the matched input for ID and value checks, including Blocks checkout custom-field IDs.
- [x] Classic checkout required-field validation. Delegates clicks for `form.woocommerce-checkout #place_order`, retaining support for dynamically rendered checkout controls.

The offer validation branch explicitly preserves jQuery's former `return false` behavior by calling `preventDefault()` and `stopPropagation()`. AJAX actions, request payloads, validation messages, and checkout update events remain unchanged. Select2 and WooCommerce lifecycle events remain on jQuery.

**Validation status:** Source commits created. Static and Runtime CI for the final source commit are pending. Local Herd and live WooCommerce acceptance remain outstanding.

## 122. Public JavaScript — bulk-order search and variation listeners (2026-12-11)

**Source commits:** `f2ab5a4364141565b357612871322da69dd174e9` and `0dc75d2838deee68224a479453d57e9769f260d3`.

Converted five plugin-owned event registrations to native browser listeners:

- [x] Bulk-order product live-search input: retains the matched input, row lookup, debounce timing, AJAX payload and result rendering.
- [x] Shipping-country VAT exemption change: binds the existing handler to the current shipping-country field when present.
- [x] Indigo classic bulk-order search input: delegated native input handling retains the existing debounce, search request and results rendering.
- [x] Cream bulk-order search input: delegated native input handling retains the existing debounce, filters, attributes and AJAX search behavior.
- [x] Bulk-order variation selector change: delegates native `change` events and calls the existing variation visibility calculation.

The product live-search conversion explicitly replaces jQuery's delegated `this` with the matched input. WooCommerce's `updated_checkout`, `show_variation` and `added_to_cart` lifecycle integrations remain on jQuery. No AJAX endpoint, request field, debounce interval or result-rendering logic was intentionally changed.

**Validation status:** Source commit created. Static and Runtime CI for this batch are pending. Local Herd and live WooCommerce acceptance remain outstanding.

## 121. Public JavaScript — subaccount management and bulk-order navigation (2026-12-11)

**Source commit:** `4d7bd38b6b9d488637c478fa7d7125ef017d768c`.

Converted five plugin-owned click registrations to native delegated DOM listeners:

- [x] Subaccount update action.
- [x] Subaccount deletion action.
- [x] Order approval action.
- [x] Bulk-order pagination.
- [x] “Shop as customer” subaccount login.

The pagination handler continues to pass the same jQuery-wrapped container and clicked button to the existing `executePaginationLogic()` function. Its one-time `b2bking_multiadded_item_cart` event subscription remains on jQuery because it is a plugin custom event. Existing confirmation prompts, AJAX payloads, validation, redirects and loading UI are preserved. The login handler reads the matched button's value explicitly rather than relying on jQuery's delegated `this` context.

**Validation status:** Source commit created. Static and Runtime CI for this batch are pending. Package 120 CI was still running at the time of this entry; local Herd and live WooCommerce acceptance remain outstanding.

## 120. Public JavaScript — conversations, VAT validation and subaccount creation (2026-12-11)

**Source commits:** `bc839f31fea788639e032fd1a4a7c1aec7467a6b` and `d1fca74b253cc3a693e8d2271940cde3ee81defe`.

Converted five plugin-owned delegated click registrations from jQuery to native `document.body.addEventListener('click', ...)` listeners:

- [x] Conversation message submission.
- [x] New conversation / inquiry submission.
- [x] Opening the custom quote request form.
- [x] VAT number validation at checkout registration.
- [x] New subaccount creation.

Each listener checks the matching control with `event.target.closest(...)`, retaining delegated behavior for dynamically inserted controls. The guard does not introduce shared callback state. The existing callback bodies, AJAX endpoints and payloads, validation rules, loading states, redirects, and WooCommerce checkout refresh integration remain unchanged. No callback relied on jQuery's delegated `this` value in this batch.

**Validation status:** Source commit created. Static and Runtime CI for this commit are pending. Runtime CI for package 119 is still running; its Static CI passed. Local Herd and live WooCommerce acceptance remain outstanding.

# CodeMatrix B2B — сводный статус технической подготовки Core / PRO

**Актуально на:** 2026-12-07  
**Рабочая ветка:** `main`. Последние успешные CI ниже относятся к указанному тестированному commit, а не автоматически к текущему HEAD.  
**Последний успешный Runtime CI:** #626 [47838881353](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47838881353), SUCCESS на tested commit `a646cec72c88271f5e190180db126dcd54dcee72`. Полный Runtime Smoke, все 16 Playwright browser tests (Dashboard, Reports, WordPress profile/user-edit, legacy/HPOS order screens и Dynamic Rules), Dynamic Rules admin-ajax HTTP, Price Storage/MyISAM, MCP Adapter HTTP, deactivate/reactivate и activation without WooCommerce прошли. **Static CI for the tested source commit:** #1501 [47838881529](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47838881529), SUCCESS на том же tested commit `a646cec72c88271f5e190180db126dcd54dcee72`. Реальная доставка email, реальная оплата и внешние payment gateways, guest checkout, широкая theme/variation compatibility matrix и локальная Herd-приёмка остаются NOT TESTED.

**Последний Runtime CI с подсчётом логов:** #406, [47661897250](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47661897250), 500 PASS / 0 FAIL по строкам workflow log (runtime smoke, Offer Details stock boundary, MyISAM, MCP transport и reactivation; не отдельный счётчик одного сценария)  
**Static CI на runtime source commit:** [47686226049](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47686226049) (#1254), SUCCESS на commit `6dda9b81c748da25fd46965dda20128fdea271e8`.

Legacy-path shim-файлы временно удалялись коммитами `dd410b2` и `b287763`; на этом промежуточном состоянии пользователь сообщил о поверхностном переключении по стенду без замеченных визуальных поломок. Старые пути восстановлены корректными shim-файлами в коммитах `f715442` и `63acebe`; они подключают актуальные канонические реализации. После восстановления выполнены Runtime CI #446 и Static CI #1191 на commit `652af6995c37f2da0ac07f21d5281df7a6d5783e` — оба SUCCESS. Повторная ручная browser-проверка после восстановления не проводилась.

## Текущий статус

Объединение Core и PRO в один самостоятельный плагин выполнено. Текущий этап — исправление ошибок, проверка интегрированных функций и устранение технических рисков. Общий числовой счётчик готовности не используется: конечный набор приёмочных сценариев ещё не зафиксирован, а статические, runtime и browser-проверки имеют разные границы.

## Приоритет текущей работы

Сначала выполняется разбор существующего исходного кода и исправление подтверждённых дефектов продукта. Не расширять тестовую матрицу ради количества; добавлять только точечные regression checks для подтверждённых исправлений. После исправлений — необходимые проверки изменённых сценариев.

В рамках текущего прохода:
- добавлен реальный HTTP/network regression для Dynamic Rules PRO: `load_rules` возвращает обе fixture в пагинированном JSON; `save_rule` создаёт новое published rule и обновляет существующее с проверкой post/meta; вложенное значение вместо scalar `rule_howmuch` отклоняется без изменения ранее сохранённых title/meta; `update_order` меняет и сохраняет menu_order; `toggle_status` переводит draft → publish → draft; bulk enable/disable меняет оба post status; single delete и bulk delete физически удаляют fixture. Неверный nonce отклоняется, anonymous request не диспетчеризуется. В тестовом окружении включается опция `b2bking_early_access_dynamic_rules=yes`, поскольку модуль по умолчанию отключён; это не изменение production default. Runtime #458 и Static #1223 прошли на commit `b12a12cf5ca2e9b0470e8d5b520399ae0bccd3f7`. Позднее Browser Runtime #472/#474/#476 и Static #1242/#1248/#1254 прошли; Runtime #476 и Static #1254 подтверждены на commit `6dda9b81c748da25fd46965dda20128fdea271e8`. Проверены список, поиск, фильтры, Grid/List, пагинация, открытие редактора, UI create/update, bulk enable/disable/delete, individual UI delete и storefront-применение опубликованного cart-total правила к простому товару на classic cart. Последние проверки подтверждены Runtime CI `47689110682` и Static CI `47689110764` на commit `003b209b0a325e26dbdabb129b0cc17bbc4329a3`. На момент этих исторических проверок checkout и variable-product/variation flow ещё не были покрыты; последующие browser/checkout результаты зафиксированы в §§75–85;
- добавлена проверка фактической регистрации Dynamic Rules quantity callbacks при обычном WordPress/WooCommerce bootstrap: проверяются `woocommerce_add_to_cart_validation`, `woocommerce_update_cart_validation`, Store API quantity validation, quantity input, variation и Required Multiple normalization. Это regression assertion на hooks, не исправление подтверждённого дефекта production callback. Runtime #448 и Static #1205 прошли на commit `10d28d946058e1f0f75e94939ec7163951e5a369`; реальный admin-ajax HTTP/network flow позднее подтверждён Runtime #458; browser list/editor, UI create/update, bulk enable/disable/delete, individual UI delete и применение опубликованного cart-total правила к простому товару на classic cart подтверждены Runtime CI `47689110682` на commit `003b209b0a325e26dbdabb129b0cc17bbc4329a3`; Static CI `47689110764` на том же commit успешен. Checkout и variable-product/variation flow остаются NOT TESTED;
- восстановлены compatibility-shim файлы `admin/class-b2king-admin.php` и `public/class-b2king-dynamic-rules.php`; каждый старый путь подключает соответствующий канонический файл `class-b2bking-*.php` через `require_once`. Внешние потребители старых путей в доступном репозитории не обнаружены, но сторонние установки недоступны для проверки. Точечная проверка содержимого и путей выполнена; Runtime CI #446 и Static CI #1191 после восстановления прошли на commit `652af6995c37f2da0ac07f21d5281df7a6d5783e`; ручная browser-проверка остаётся NOT TESTED;
- исправлен расчёт максимальных значений трёх Chartist-графиков и закреплён порядок загрузки Chartist/tooltip;
- исправлена очистка legacy activation options при uninstall: общий префикс `pluginactivation_` больше не удаляется без привязки к email и ключу B2BKing.
- uninstall теперь удаляет записи собственных CPT во всех стандартных статусах, а не только опубликованные.

- исправлено удаление Registration Files из CRM: общий attachment ID не удаляется, пока на него остаются ссылки из других профилей или Purchase Order.
- закрыт legacy migration edge case, когда один attachment ID одновременно используется регистрационным полем и Purchase Order: миграция сохраняет оба назначения и shared-доступ для PO.
- добавлена и успешно выполнена runtime-проверка variation-specific min/max: две строки одной вариации суммируются, sibling variation, parent line и unrelated product исключаются; дробные min/max `2.25` / `10.75` при step `0.25` подтверждены Runtime CI #386. Browser-проверка поля количества остаётся NOT TESTED.
- в той же вариационной ветке проверены decimal floating-point границы: `0.30000000000000004` и `0.8999999999999999` при step `0.1` корректно нормализуются к математическим границам `0.3` / `0.9`; невыравненные `0.31` / `0.89` округляются внутрь допустимого диапазона до `0.4` / `0.8`. Runtime CI #387 и Static CI #1067 прошли.
- исправлен дефект variation-specific min/max: при выравнивании максимума обработчик больше не перезаписывает `input_value` максимальным количеством. При наличии minimum начальное значение остаётся на выровненном minimum; при одном maximum сохраняется исходное значение WooCommerce. Регрессии подтверждены Runtime CI #389 и Static CI #1072.
- исправлена потеря дробной части порогов Dynamic Rules Minimum/Maximum Order: десять сравнений больше не приводят `$howmuch` через `intval()`. Добавлены проверки дробного количества `5.2` против min/max `5.5` и `5.1` для cart total и product/category/tag scopes. Runtime CI #393: 494 PASS / 0 FAIL; Static CI #1084 прошёл.
- исправлена потеря дробных порогов в условиях Dynamic Rules: 405 сравнений quantity-агрегатов (`cart_contents_count`, item/product/category quantity и суммарные количества) больше не усекают threshold через `intval()`. Required Multiple runtime fixture с двумя строками 2.1 + 3.1 проверяет equal 5.2, greater 5.1/5.2 и smaller 5.3/5.2. Runtime CI #396: 494 PASS / 0 FAIL; Static CI #1091 прошёл.
- исправлено усечение дробных денежных порогов Dynamic Rules: 39 сравнений сумм/стоимостей переведены с `intval()` на `floatval()`, ещё три сравнения отфильтрованного количества также сохраняют дробную часть. Runtime-проверка Discount Everywhere: корзина 100.00 проходит `cart_total_value smaller 100.50`. Runtime CI #398: 494 PASS / 0 FAIL; Static CI #1096 прошёл. Оставшиеся 14 `intval($condition_details[2])` — проверки значения на ноль, не сравнительные пороги.
- исправлена потеря дробного количества в public quantity inputs: theme Riode stepper, bulk-order min/max enforcement, проверка нулевого количества перед add-to-cart, cream multiselect и суммирование выбранных количеств теперь используют `parseFloat()`; изменены исходный `public.js` и production `public.min.js`. Настройка `force_step_1` намеренно оставлена целочисленной. Static CI #1106 прошёл; browser-проверка реальных тем и bulk-order form остаётся NOT TESTED.
- исправлена потеря дробного количества при загрузке CSV Quick Order: проверка нулевого количества и аргумент `WC()->cart->add_to_cart()` используют `floatval()`. Runtime fixture загружает CSV с SKU и количеством `2.5`, вызывает `B2bking_Public::b2bking_handle_file_upload()` и подтверждает `2.5` в корзине. Runtime CI #404: 497 PASS / 0 FAIL; Static CI #1114 прошёл. Это in-process runtime-проверка обработчика, не браузерная проверка загрузки файла.
- исправлена проверка складских остатков в Offer Details: количество из `b2bking_offer_details` теперь приводится через `floatval()`, поэтому предложение на 2.5 единицы при остатке 2 корректно помечается как `Insufficient stock`. Runtime fixture создаёт товар с управляемым остатком 2 и предложение 2.5, затем вызывает реальный shortcode рендеринга и проверяет предупреждение. Runtime CI #406: 500 PASS / 0 FAIL; Static CI #1119 прошёл. Проверка рендеринга выполнена в WordPress runtime, не в браузере.
- Registration Files migration cleanup дополнена проверкой animated video/poster companions; shared thumbnail теперь исключается из ручной очистки, если на него ссылается другое вложение. Это сохраняет файлы, которые WordPress сам намеренно не удаляет. Runtime CI #429 и Static CI #1170 прошли.
- исправлен Price Storage migration edge case: пустое legacy meta-значение теперь очищает соответствующую непустую ячейку оптимизированной таблицы до удаления legacy meta. Ранее условие пропускало очистку, после чего stale price мог снова стать видимым. Добавлен runtime regression с существующим table value `33.00` и пустым legacy meta; Runtime CI #427 и Static CI #1168 прошли.
- уточнена семантика MCP `get-payment-shipping-methods`: поле `allowed` сообщает только ограничение B2BKing для аудитории; фактическая доступность shipping method дополнительно зависит от зоны конкретного покупателя и проверяется на checkout. Сам API перечисляет настроенные экземпляры зон и без адреса не может определить зону покупателя. Static CI #1178 прошёл; Runtime CI для этого commit ещё выполняется.
- исправлен fail-open при удалении Registration Files: SQL-ошибки в проверках ссылок пользовательских полей, customer meta, classic PO и HPOS теперь запрещают физическое удаление файла; migration batch/shared-attachment SQL errors также останавливают текущий проход, не завершая миграцию преждевременно. Fault-injection подтверждён Runtime CI #437/#440, Static #1182/#1185; interrupted staging + write failure сохраняет исходный файл, Runtime #445 / Static #1190.
- проверены MCP write failure paths: injected failure в обновлении registration field и registration role восстанавливает предыдущие значения; failure credit-limit после создания group возвращает `group_id` и явную partial-persistence ошибку. Custom `b2bking_backend_capability_needed` проверен для Shopify REST. Runtime #441/#444/#446 и Static #1186/#1189/#1191 прошли.
- исправлен текст ошибки Price Storage: при уже начавшейся/активной миграции интерфейс больше не утверждает, что ничего не изменилось; сообщение объясняет, что часть цен могла быть перемещена и остаётся доступной через compatibility layer. Runtime CI #432 и Static CI #1173 прошли; browser visual acceptance остаётся NOT TESTED.
- исправлен сценарий анонимной защищённой загрузки: если browser-session cookie не удалось установить, защищённый файл удаляется и возвращается `WP_Error`, вместо создания файла, который пользователь не сможет забрать при следующем запросе; `setcookie()` теперь проверяется по результату;
- исправлена ошибка checkout UI: при JSON-ошибке, некорректном ID или сетевом сбое загрузки кнопка Place order снова разблокируется; удалён недостижимый `wp_die()` после `wp_send_json_error()` в checkout upload handler. Runtime CI #420/#423 и Static CI #1159/#1162 прошли на соответствующих commits; browser acceptance остаётся NOT TESTED.
- удалён недостижимый `exit()` после `wp_send_json_error()` в quote upload handler: JSON error sender уже завершает AJAX request; Runtime CI #419 и Static CI #1152 прошли на одном текущем HEAD `f3addcf109cc6d28fad70f07fb6eb6b4eeead399`.
- закрыт fail-open fallback в Registration Files: при включённой защите недоступность storage/key/backend, недостаток места, лимит pure-PHP backend, нестандартные overrides или ошибка создания защищённой копии теперь приводят к `WP_Error`, а не к публичному Media Library attachment. Checkout AJAX больше не обходит защищённое хранилище при отсутствии контекста загрузки. Явный opt-out через `b2bking_protect_registration_files = false` сохранён. Изменения: `7ec895a`, `418175e`. Автоматизированный runtime regression для malformed upload и opt-out прошёл в CI #418; реальные HTTP upload/download, fault injection backend/storage/encryption и browser acceptance ещё не выполнены; см. §64 runtime checklist. Дополнительно исправлена передача ошибок в quote и checkout frontend: JSON/network failures не принимаются за file URL/ID, quote request не отправляется после неудачной загрузки, checkout cookie создаётся только при положительном ID. Дополнительно регистрационная форма проверяет готовность защищённого хранилища до создания пользователя; непредвиденный post-registration upload failure выводится через WooCommerce error notice. Browser acceptance остаётся NOT TESTED.

Нейминг и массовое переименование остаются отложенными до завершения технической подготовки.

## Состояние по областям

| Область | Подтверждено | Остаётся |
|---|---|---|
| **Dynamic Rules / quantity** | Runtime bootstrap подтвердил регистрацию production quantity callbacks для add-to-cart, classic cart update, Store API, quantity input, variation и Required Multiple; реальный HTTP `admin-ajax.php` `load_rules`, `save_rule` create/update, `update_order`, `toggle_status`, single delete и bulk enable/disable/delete проверены с чтением/изменением/удалением fixture; nested scalar input rejection, invalid nonce и anonymous boundary проверены; `WC_AJAX::add_to_cart()` handler проверен для variable variation в обоих режимах parent minimum; fractional min/max thresholds и simple/variation min/max/step decimal alignment проверены. Browser Runtime CI `47689110682`: list/search/filters/Grid/List/pagination, editor, create/update, bulk actions, individual UI delete и storefront cart-total discount для простого товара. Runtime #523/#531: variable variation classic cart + Store API add/update/reject/remove, fractional min/max/step and variation-specific Required Multiple through browser and Store API. Runtime #535/#536/#543: Store API and classic checkout order submission, persisted discount fee/total and B2BKing order metadata. | Parent-side approve/reject action and notification delivery after a pending Company Approval order; nested subaccount orders; external payment gateway processing; broader variation/attribute matrix; guest storefront and local Herd acceptance. |
| **Customer Pricing** | Индивидуальные цены и tiers, Sum Up Variations, duplicate lines, regular/sale modes, Dynamic Rules precedence, Price Storage, CRM AJAX, CSV handlers и native WooCommerce importer — конкретные CI runs перечислены в coverage audit. | Реальный browser storefront/admin acceptance; Save All concurrency; большие и многоэтапные CSV; SKU conflicts; внешние интеграции. |
| **Group Rules** | Evaluator, order lifecycle, periodic batch, daily throttle и parent/subaccount order aggregation покрыты runtime CI. | Browser editor; полная HPOS/classic matrix; persistent object cache и дополнительные lifecycle-сценарии. |
| **Bulk-order** | Fractional-safe quantity aggregation и decimal tier thresholds в source и minified JS; Static CI #978. | Browser interaction и реальный storefront пересчёт tier price. |
| **Price Storage** | Disposable runtime migration/restore, MyISAM, Customer Pricing bridge и обновления при активном storage покрыты указанными CI. | Production migration, длительная фоновая обработка и конкурентная нагрузка на реальной БД. |
| **Registration Files / checkout** | Fail-closed storage; quote/checkout error propagation; registration preflight and user notice; runtime regression for malformed upload (no Media Library fallback) and explicit opt-out. | Successful real upload/download, encryption/write failure injection, migration, live checkout/quote/registration, Blocks and subaccount browser acceptance. |
| **Core/PRO bootstrap, admin** | Удалена отдельная Core dependency; runtime activation/reactivation и ряд административных интеграций проверены в CI. Историческое поверхностное наблюдение было сделано только на промежуточном состоянии без legacy-path shim и не считается проверкой текущего `main`; после восстановления shim ручная browser-проверка остаётся NOT TESTED. | Полный browser admin acceptance, WooCommerce-off/third-party plugin matrix и воспроизводимая локальная приёмка с зафиксированными версиями/commit. |
| **MCP / Shopify** | Избранные REST permissions, Abilities API, MCP Adapter transport и WooCommerce operations покрыты runtime. | Живой Shopify account; сторонний MCP SDK/client compatibility; полный набор mutating abilities и внешние интеграции. |




## 75. Dynamic Rules — browser acceptance списка, UI create/update и bulk actions (2026-12-06)

**Automated browser acceptance:** PASS — Runtime CI [47689110682](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47689110682) на commit `003b209b0a325e26dbdabb129b0cc17bbc4329a3`; Static CI [47689110764](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47689110764) также SUCCESS на том же commit.

Playwright запускает реальный Chromium против disposable WordPress + WooCommerce сайта, авторизуется administrator session и использует временные Dynamic Rules fixtures (25 записей, чередование publish/draft). Проверены:
- первичная загрузка списка через зарегистрированный admin-ajax action;
- поиск уникального fixture по названию;
- раскрытие панели фильтров, очистка поиска и фильтр Enabled;
- переключение Grid/List;
- переход на вторую страницу пагинации;
- переход Add New Rule в editor;
- видимый custom dropdown типа правила, выбор Discount (Percentage), обновление скрытого form select;
- ввод названия правила и отсутствие uncaught browser JavaScript errors;
- создание нового Discount (Percentage) rule через Save в редакторе, получение rule ID и переход формы в Edit mode;
- изменение названия и повторное сохранение того же rule ID;
- возврат в список и подтверждение поиска обновлённого названия;
- выбор двух временных правил и bulk enable, затем bulk disable с проверкой состояний карточек;
- bulk delete с подтверждением, реальным AJAX response и проверкой исчезновения обеих записей;
- individual UI delete с подтверждением, AJAX response и проверкой исчезновения записи из списка;
- создание опубликованного cart-total Discount (Percentage) rule через браузерный редактор;
- добавление простого товара в classic cart и проверка отрицательной fee-строки Total Cart Discount (15%) и пересчитанного order total. Парсер суммы в тесте учитывает обычный дефис, Unicode minus и en dash.

Тесты синхронизируются с реальными AJAX responses и завершением loading state; временные fixtures и созданное UI-тестом правило очищаются независимо от результата browser test. В CI отдельно продолжают проходить HTTP Dynamic Rules regression, Price Storage MyISAM, MCP Adapter HTTP и deactivate/reactivate. Последний тестовый коммит `003b209b` исправил разбор отрицательной суммы в browser assertion для разных типографских знаков минуса; production code в этом проходе не менялся.

**Browser acceptance PASS (Runtime CI #496):** проверены classic cart, checkout order review и Store API end-to-end. После применения опубликованного 15% cart-total discount rule на простом товаре тест проверяет перенос скидки в checkout (WooCommerce Blocks в CI; classic checkout поддерживается тестом), а затем выполняет Store API `GET /cart`, `POST /cart/remove-item` и `POST /cart/add-item`. Подтверждены успешные ответы, восстановление позиции в корзине, fee `Total Cart Discount` −13,50 и итог 76,50 при line total 90,00. Для `add-item` корректный HTTP status — 201 Created. Runtime #496 завершил также HTTP Dynamic Rules regression, Price Storage MyISAM, MCP Adapter HTTP transport и deactivate/reactivate; Static #1280 прошёл на том же commit `960356de8a2ee70e4d9ac172ec178f251453665d`. Это не проверка размещения заказа или платёжного шлюза. **Still NOT TESTED:** variable-product/variation storefront quantity flow.

## Ближайшая последовательность

1. Проверка variation-specific min/max в браузере завершена: min/max, initial quantity и сохранение выбранного количества в classic cart подтверждены Runtime #517. Runtime callback variation-specific Required Multiple проверен в #518: step/min_value `0.25` формируются. Перед браузерной приёмкой ещё нужно проверить, передаёт ли WooCommerce этот шаг в variation payload и отображает ли его storefront.
2. Закрывать подтверждённые пробелы Customer Pricing, Group Rules, checkout и admin UI; новые тесты добавлять только для конкретных поддерживаемых сценариев и обнаруженных рисков.
3. Store API variable-product cart lifecycle и variation-specific Required Multiple закрыты для одной вариации: min/max/step, add/update/over-limit rejection/remove подтверждены Runtime #523 и #531. Store API order submission через Company Approval gateway для first-level subaccount подтверждён Runtime #570: проверены `pcompany`, `b2bking_order_approval_gateway=yes`, customer ID и parent/group metadata. Следующий приоритет — реальное approve/reject действие родительского аккаунта и уведомления, вложенные subaccount orders, внешние платёжные шлюзы и расширение матрицы вариаций/атрибутов; локальная Herd-приёмка остаётся обязательной.
4. Провести локальную приёмку на Herd и совместимость на согласованных версиях WordPress/WooCommerce.
5. После исправлений и приёмки — очистка зависимостей, модернизация JavaScript, затем стабилизация.
6. Только после завершения технических этапов возвращаться к неймингу и подготовке релиза.

## Правила статуса

- PASS ставится только после успешного соответствующего workflow/assertion.
- Static analysis, runtime integration, network test, browser test и local acceptance учитываются раздельно.
- Не проверенный сценарий обозначается **NOT TESTED**.
- Успех соседнего сценария не закрывает непроверенный путь.
- Документированные подробности CI и assertions находятся в [TEST-COVERAGE-AUDIT.md](TEST-COVERAGE-AUDIT.md) и [TESTING.md](TESTING.md).
- Подробная история исправлений — в [CORE-PRO-MERGE-AUDIT.md](CORE-PRO-MERGE-AUDIT.md). Этот файл является текущей сводкой и не дублирует хронологический журнал.

## Связанные документы

- [Индекс документации](DOCS-INDEX.md)
- [Runtime checklist](CORE-PRO-RUNTIME-CHECKLIST.md)
- [Coverage audit](TEST-COVERAGE-AUDIT.md)
- [Testing guide](TESTING.md)
- [Merge audit](CORE-PRO-MERGE-AUDIT.md)

## 76. Variable product — storefront variation selection and classic cart (2026-12-07)

**Browser acceptance:** PASS — Runtime CI [47754076898](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47754076898) (#508) на commit `64febd4bd54e550bef8585e7e42f46cb31660619`; Static CI [47754076973](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47754076973) (#1294) — SUCCESS на том же commit.

Playwright использует опубликованный variable product fixture с атрибутом Size и вариациями `small` / `large`. Проверяется выбор `small`, заполнение `variation_id`, доступность кнопки добавления, установка количества `2`, добавление в корзину и отображение выбранной вариации вместе с количеством `2` в classic cart. Для страницы товара используется classic `[product_page]` shortcode, чтобы тестировать storefront variation flow без зависимости от block-theme product template.

В первом прогоне Runtime #507 диагностика подтвердила, что вариация фактически добавлялась в корзину; тест ошибочно ожидал отдельную строку `Size:`, хотя тема включала атрибут в название позиции. Дополнительно Store API test ошибочно предполагал пустую общую browser-session корзину. В commit `64febd4` исправлено ожидание фактического названия вариации и добавлена очистка всех исходных cart items перед изолированным Store API сценарием. Это исправления browser test; production code плагина не менялся.

Runtime #508 завершил SUCCESS все workflow steps: WordPress/WooCommerce smoke, Playwright browser acceptance, Dynamic Rules admin-ajax HTTP regression, Price Storage MyISAM, MCP Adapter HTTP transport и deactivate/reactivate. Static #1294 также SUCCESS.

**Границы:** проверен один variable product fixture и одна выбранная вариация `small` с количеством 2 через classic cart. Не проверены полная матрица типов/атрибутов вариаций, variation-specific min/max в браузере, Store API add/update/remove для variable products, checkout order submission, платёжный шлюз и локальная приёмка на Herd.


## 77. Variable product — variation-specific min/max in storefront (2026-12-07)

**Browser acceptance:** PASS — Runtime CI [47758157377](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47758157377) (#517) on commit `0c154e5a497140e2781a5743f9c6a9af599fb303`; Static CI [47758157530](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47758157530) (#1306) — SUCCESS on the same commit.

The isolated variable-product fixture assigns the `small` variation its own quantity metadata: minimum `2.25`, maximum `4.75`, step `0.25`. The fixture temporarily disables the product-level min/max/step exclusion setting and restores its original existence/value during cleanup.

Playwright selects `small` and verifies the storefront quantity input exposes min `2.25`, max `4.75`, and initial value `2.25`. It then enters quantity `3`, adds the variation to the classic cart, and verifies the cart row contains the selected variation and quantity `3`.

Runtime #516 failed before browser acceptance because the fixture called `metadata_exists()` with an invalid two-argument signature and the wrong metadata type (`option`). The fixture was corrected to query the options table for existence before backing up the original option. No production plugin code was changed for this correction. Runtime #517 and Static #1306 both passed.

**Boundaries:** this verifies variation-specific storefront min/max and quantity persistence for one variable-product fixture and one variation through the classic cart. It does not verify step `0.25`, variation-specific Required Multiple, sibling variations, Store API variable-product operations, checkout order submission, payment, or local Herd acceptance. Those remain **NOT TESTED**.


## 78. Required Multiple — variation-specific quantity callback (2026-12-07)

**Runtime regression:** PASS — Runtime CI [47759160899](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47759160899) (#518) on commit `882f95926fc46e11f814570a029d054b16153f93`; Static CI [47759160889](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47759160889) (#1310) — SUCCESS on the same commit.

The runtime smoke test now invokes `B2bking_Dynamic_Rules::b2bking_dynamic_rule_required_multiple_quantity_variation()` for a real WooCommerce variation fixture. With variation-specific step metadata `0.25` and product-level min/max/step enabled only inside the isolated test, the callback must return both `step=0.25` and `min_value=0.25`. The fixture restores the original `b2bking_disable_product_level_minmaxstep_setting` option value or deletes the option if it was originally absent. The test resets the B2BKing request cache around the callback.

This is an in-process WordPress/WooCommerce callback test. It does not prove the variation payload sent to the browser includes the step or that the active theme renders/enforces it. Browser step acceptance remains **NOT TESTED**. No production plugin code was changed.


## 79. Variable product — Store API cart lifecycle and fractional quantity limits (2026-12-07)

**Browser/HTTP acceptance:** PASS — Runtime CI [47761738699](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47761738699) (#523), Static CI [47761738645](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47761738645), both on commit `4723843c3d847e453dcf58e94cec93b0d5e5dcd4`.

The Playwright scenario selects variation `small` in the storefront and retains its variation ID before navigating away. It then exercises the WooCommerce Store API in the same browser session:

- clear pre-existing cart lines;
- add the selected variation with quantity `3` using `POST /cart/add-item`;
- verify the cart response identifies the `small` variation and exposes `quantity_limits.minimum=2.25`, `maximum=4.75`, `multiple_of=0.25`;
- update the line to quantity `4` successfully;
- reject quantity `5` because it exceeds the configured maximum;
- verify the rejected update leaves quantity `4` unchanged;
- remove the variation and verify the cart is empty.

**Production fix:** WooCommerce registers `woocommerce_stock_amount` with `intval` by default. Store API `QuantityLimits` runs min, max and multiple values through `wc_stock_amount()`, so fractional values were truncated (`2.25` → `2`, `4.75` → `4`, `0.25` → `0`). The zero `multiple_of` caused WooCommerce to reject even a valid integer update with “must be a multiple of 0”. The plugin now scopes decimal-preserving stock-amount normalization to Store API cart and checkout REST routes: integer values remain integers, fractional values remain fractional, and unrelated routes retain WooCommerce defaults. The browser test asserts the actual returned limits and the full add/update/reject/remove lifecycle.

The first test iteration also exposed and corrected a test-only locator timing issue: the selected variation ID must be captured before navigating away from the product page. No test-only failure was treated as a production defect without inspecting the actual API response. Runtime #523 and Static #1318 passed.

**Boundaries:** one variable product and one fixed-attribute variation are covered. The test does not verify a broad variation/attribute matrix, rule-based Required Multiple behavior through Store API, checkout order creation/submission, payment gateway processing, or local Herd acceptance. These remain **NOT TESTED**.


## 80. Variable product — Required Multiple through storefront and Store API (2026-12-07)

**Browser/HTTP acceptance:** PASS — Runtime CI [47769592766](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47769592766) (#531), Static CI [47769592746](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47769592746), both on commit `38d956b1759e16c044f9a37884f9b258d2e4e4a7`.

The browser fixture creates a Required Multiple rule (`0.5`) for the `small` variation and sets a larger variation metadata step (`0.75`). The rule applies to registered users. The Playwright scenario retains the authenticated test user, selects `small`, verifies storefront min `2.5`, max `4.5`, and initial quantity `2.5`, then adds quantity `3` to the classic cart.

The same browser session exercises the Store API and verifies `quantity_limits.minimum=2.5`, `maximum=4.5`, and `multiple_of=0.5`. It adds quantity `3`, updates to `4`, rejects `5`, confirms the rejected update leaves `4` unchanged, removes the variation, and verifies an empty cart. This confirms the rule's `0.5` step is used instead of the larger `0.75` metadata fallback through the real cart/Store API path.

WooCommerce aligns bounds to the configured multiple: raw variation min `2.25` rounds up to `2.5`, and raw max `4.75` rounds down to `4.5`. The storefront and Store API assertions now reflect these compatible limits.

Test iterations clarified the execution context: browser `beforeEach` authenticates the admin user; a guest-only rule did not apply in that session, and clearing cookies hid prices/add-to-cart for guests in this B2B test configuration. The final fixture targets `all_registered` and retains the authenticated session. This result therefore verifies a registered user, not an anonymous guest. Earlier failed assertions were test-context/expected-boundary corrections; no production code change was required for this Required Multiple test.

**Boundaries:** one variable product, one fixed-attribute variation, and a registered user are covered. Guest storefront, broader variation/attribute combinations, checkout order creation/submission, payment gateway processing, and local Herd acceptance remain **NOT TESTED**.


## 81. Store API checkout — order submission and persisted order verification (2026-12-07)

**Browser/HTTP acceptance:** PASS — Runtime CI [47771131162](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47771131162) (#535), Static CI [47771131154](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47771131154), both on commit `d68a5432e1eddb1acf4acc15e1c76cfdcb7a43fb`.

The existing cart-total Dynamic Rule browser scenario now continues past checkout order review and submits the cart through the Store API. The isolated fixture enables WooCommerce's built-in cheque gateway, backing up and restoring its original settings. The browser obtains the checkout draft, submits billing/shipping addresses, a unique test billing email, `payment_method=cheque`, and `expected_total` from the current Store API cart.

The checkout response confirms a created order (`order_id`, `order_key`), status `on-hold`, and `payment_result.payment_status=success`. The test then retrieves that order through the public Store API Order endpoint using its order key and billing email. It verifies one persisted product line, the cart-total discount fee, and that the persisted order total equals the cart total submitted with `expected_total`.

Cleanup deletes only the disposable order matching `cm-browser-checkout@example.test` and restores the previous `woocommerce_cheque_settings`. The first run passed order creation and persisted-order totals; its only failure was an assertion reading `payment_method` from the Order API response, which does not expose that field. The test now asserts the selected method from the Checkout API response. Runtime #535 and Static #1337 pass.

**Boundaries:** this verifies Store API order submission and offline cheque gateway acceptance only. It does not verify external payment processor integration, card authorization/capture/refund, guest checkout, other payment gateways, shipping-required products, or local Herd acceptance. These remain **NOT TESTED**.


## 82. Store API checkout — B2BKing order lifecycle metadata (2026-12-07)

**Runtime regression:** PASS — Runtime CI [47771992116](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47771992116) (#536), Static CI [47771991935](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47771991935), both on commit `6e36b2d1e9e233926fb4edf76b009695e9ff487b`.

The Store API checkout browser test already submits an order with the built-in cheque gateway, retrieves the persisted order, and verifies product, discount fee and total. The cleanup step now also validates the B2BKing order lifecycle metadata before deleting the disposable order:

- `b2bking_tax_display_cart` matches the active WooCommerce cart tax-display setting;
- `b2bking_is_b2b_order` matches the customer's B2B marker (`no` for the registered CI admin);
- `b2bking_main_account_user_id` matches `B2bking_Globalhelper::find_first_parent_account()`;
- `_customer_user_main` matches `B2bking_Globalhelper::get_top_parent_account()`.

Runtime #536 explicitly logged `PASS: Store API checkout persisted B2BKing order metadata` for the created order, then deleted it. The test therefore exercises the Store API checkout order-processed hooks and verifies the resulting metadata rather than inferring hook execution from order creation alone. Static #1341 also passed.

**Boundaries:** one registered non-B2B customer/order and the Store API path are covered. Subaccount orders, actual B2B customers/groups, classic shortcode checkout submission is covered by Runtime #543; subaccount/B2B customer-specific metadata, external payment processing and local Herd acceptance remain **NOT TESTED**.


## 83. Classic shortcode checkout — order submission, confirmation and B2BKing metadata (2026-12-07)

**Browser/HTTP acceptance:** PASS — Runtime CI [47775263525](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47775263525) (#543), Static CI [47775263539](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47775263539), both on commit `42d02f4c9f3a966d32593740974bea69d2ae447f`.

The browser test creates a disposable page containing `[woocommerce_checkout]`, re-adds the fixture product after the separate Store API checkout, fills the enabled billing fields, selects the offline `cheque` gateway and submits through `wc-ajax=checkout`. Playwright captures the AJAX response before navigation, verifies `result=success` and the `order-received` redirect, then checks the semantic confirmation heading and order-details table. The persisted order contains the fixture product, `Total Cart Discount` fee and total 76.50 (90.00 line total less 13.50 fee).

Cleanup queries the Store API and classic checkout orders by their unique billing emails. It verifies B2BKing order metadata on the classic order (`b2bking_tax_display_cart`, `b2bking_is_b2b_order`, `b2bking_main_account_user_id`, `_customer_user_main`) before deleting it; it also removes the temporary checkout page. Runtime #543 logged PASS for both checkout orders (IDs 156 and 157); Static #1351 passed.

Initial browser iterations exposed harness assumptions only: the optional company field is disabled, classic checkout redirects immediately after its AJAX response, and the Twenty Twenty-Five block theme renders order confirmation without legacy `.woocommerce-*` wrappers. The fixture now uses enabled fields, captures the response before redirect and asserts semantic page content.

**Boundaries:** one registered non-B2B CI user, one simple virtual product and the offline cheque gateway are covered. Guest checkout, B2B/subaccount classic checkout, shipping-required products, external payment processing, broader theme compatibility and local Herd acceptance remain **NOT TESTED**.

## 84. Store API — subaccount purchase permission enforcement (2026-12-07)

**Browser/HTTP acceptance:** PASS — Runtime CI [47778819537](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47778819537) (#555), Static CI [47778819540](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47778819540), both on commit `9232bad1845e1a288f471452b58f5d0620e40676`.

The browser suite creates one B2B parent and two first-level subaccounts in the same group. The denied subaccount has `b2bking_account_permission_buy=no`; the allowed subaccount has the permission set to `yes`. Both accounts authenticate through WordPress and access the storefront through a test-only, per-user WooCommerce Coming Soon exclusion. The site's global visibility options are not changed; the temporary MU-plugin is removed during cleanup.

**Defect found:** before the production correction, the denied subaccount could POST `/wc/store/v1/checkout` and receive HTTP 200 with an `on-hold` order. The existing `woocommerce_after_checkout_validation` callback only protects classic checkout and does not run for Store API requests.

**Production correction:** when subaccounts are enabled, the plugin now also hooks `woocommerce_store_api_checkout_update_order_meta`. The callback checks the order customer, and if the customer is a subaccount without `b2bking_account_permission_buy`, throws WooCommerce Store API `RouteException` with HTTP 403 and code `b2bking_subaccount_checkout_permission_denied`. This happens before payment processing. Subaccounts with purchase permission continue through checkout normally.

**Verified:** denied subaccount receives HTTP 403 and no completed order; allowed subaccount receives HTTP 200, `on-hold` order and successful offline cheque payment result. Cleanup validates the allowed order's B2B group, `b2bking_main_account_user_id` and `_customer_user_main` parent-account mappings before deleting it. Runtime #555 and Static #1369 passed.

**Historical boundary at this checkpoint:** one parent, one denied first-level subaccount and one allowed first-level subaccount were covered. Nested subaccount order placement, approval notifications and post-approval payment remained **NOT TESTED** at that time. Parent-side approval action was subsequently covered in §86; notification delivery and payment completion remain open.


## 85. Store API — Company Approval gateway for a subaccount order (2026-12-07)

**Browser/HTTP acceptance:** PASS — Runtime CI [47782014718](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47782014718) (#570), Static CI [47782014721](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47782014721) (#1393), both on commit `483d4972ec8412e4c011d73c83235e0ab836dbbe`.

The browser fixture creates a B2B parent and a first-level subaccount in the same group. The subaccount has `b2bking_account_permission_buy=yes` and `b2bking_account_permission_buy_approval=yes`. It authenticates as that subaccount, adds the fixture product through Store API, and submits checkout with `payment_method=b2bking-approval-gateway`.

The Store API response confirms successful payment handling, a redirect to the order-received page and order status `pcompany`. Cleanup retrieves the persisted order, verifies that its customer is the authenticated subaccount and checks `b2bking_order_approval_gateway=yes` together with the expected B2B parent/group metadata before deleting the disposable order.

The first attempt (Runtime #563) exposed a test-fixture omission: `b2bking_enable_company_approval_setting` was not enabled, so the conditionally registered gateway was absent from Store API's allowed payment methods. The fixture now enables this option and cleanup restores its original state. No production plugin code change was needed. Runtime #570 and Static #1393 passed on commit `483d4972ec8412e4c011d73c83235e0ab836dbbe`. Cleanup additionally verifies the order's persisted customer ID equals the authenticated approval subaccount, the status is `pcompany`, and `b2bking_order_approval_gateway=yes`.

**Boundaries:** one first-level subaccount and one pending-company-approval order are covered. Approval notifications, actual payment-page completion/payment after approval, nested subaccounts, external payment processing and local Herd acceptance remain **NOT TESTED**.


## 86. Company Approval — fractional order total and parent approval action (2026-12-07)

**Automated result:** PASS — Runtime CI [47783904860](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47783904860) (#580), Static CI [47783904925](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47783904925) (#1413), tested commit `909b252b547e61a9e610f00820a38972cf7d7583`.

A fractional-price fixture product (`0.50`) is purchased by a first-level subaccount through Store API using `b2bking-approval-gateway`. Browser acceptance verifies the resulting order total is non-zero and below 1.00 (Store API minor units), order status is `pcompany`, and the order-received redirect is present. The subaccount's own `b2bking_approve_order` AJAX request is rejected as Unauthorized. The parent account then invokes the same approval action successfully. Cleanup verifies the persisted order belongs to the subaccount, its status has transitioned to `pending`, and both `b2bking_order_approval_gateway=yes` and `b2bking_order_approval=yes` are stored.

The production defect was that approval/payment branching compared `intval($order->get_total())` to zero, truncating fractional totals. Three checks in `includes/class-b2bking.php` and `public/class-b2bking-public.php` now use `floatval($order->get_total())`. Runtime #580 and Static #1413 passed. No claim is made about completing payment after approval.

**Boundaries:** this covers one fractional total, one first-level subaccount and the parent approval AJAX action. Notification delivery, payment-page completion/actual payment after approval, nested subaccounts, external gateways and local Herd acceptance remain **NOT TESTED**.


## 87. Company Approval — Pay Now после подтверждения родителем (2026-12-07)

**Automated browser result:** PASS — Runtime CI [47789376804](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47789376804) (#582), Static CI [47789376750](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47789376750) (#1420), both SUCCESS on tested commit `0e534fa4062e1f0b78ed50eae9f03c999966dfcd`. All 9 Playwright browser acceptance tests passed.

The fractional-total Company Approval scenario now continues after the parent approval action: the test signs back in as the subaccount that owns the order, opens its WooCommerce order-details page using the site's query-based My Account URL, verifies the visible `Pay Now` link and its order-pay URL/order key, then opens the WooCommerce order-pay page. It verifies `form#order_review` is present and the offline `cheque` gateway is available. This confirms the post-approval payment handoff is exposed to the customer in this CI setup.

The test deliberately does **not** submit the payment. It does not establish payment completion, external gateway processing, notifications, nested subaccount behavior or local Herd acceptance. The browser test URL was adjusted from a pretty-permalink path to the query-based account URL because the CI WordPress site has pretty permalinks disabled; this is a test routing correction, not a production plugin change.


## 88. Company Approval — notification event after parent approval (2026-12-07)

**Automated result:** PASS — Runtime CI [47790969820](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47790969820) (#584), Static CI [47790969765](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47790969765) (#1425), both SUCCESS on tested commit `88c3d45c1645558034667061418319edceb59b04`. All 9 Playwright browser acceptance tests passed.

The fractional Company Approval browser scenario now captures the `b2bking_new_message_notification` action generated by the parent approval flow. Cleanup asserts that the event recipient is the subaccount's email address and that the notification message contains the approved order number and the expected parent-approval wording. The capture is scoped to the disposable CI fixture and does not send external mail.

The same Runtime #584 also passed Dynamic Rules admin-ajax HTTP checks, Price Storage with MyISAM postmeta, MCP Adapter HTTP transport tests and WordPress/WooCommerce deactivation/reactivation smoke checks.

**Boundary:** event generation, recipient routing and order reference are verified. WordPress `wp_mail` invocation, recipient, subject and body are covered separately in §89. Actual mail transport acceptance/inbox delivery, payment submission/completion, external gateways, nested subaccount order placement/checkout and local Herd acceptance remain **NOT TESTED**. Nested direct-parent approval authorization is covered in §90.


## 89. Company Approval — WordPress wp_mail dispatch (2026-12-07)

**Automated result:** PASS — Runtime CI [47792248876](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47792248876) (#586), Static CI [47792248978](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47792248978), both SUCCESS on tested commit `550a90e18f2df0468631fd48089d656cf37b58e2`. All 9 Playwright browser acceptance tests passed.

The scoped CI `pre_wp_mail` filter captures only the Company Approval email addressed to the disposable subaccount and matching the expected approval wording. Cleanup verifies recipient, non-empty subject, order number and parent-approval message. The filter returns `true` for this one test message so no external email is sent. The browser/runtime log confirms: `parent approval notification reaches wp_mail with the subaccount recipient and approved order message`.

This proves that the approval flow reaches WordPress `wp_mail` with the expected email data. It does **not** prove SMTP/host transport acceptance or inbox delivery because the CI filter intentionally short-circuits the actual transport.


## 90. Company Approval — nested subaccount direct-parent authorization (2026-12-07)

**Automated result:** PASS — Runtime CI [47794721408](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47794721408) (#591), Static CI [47794721405](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47794721405), both SUCCESS on tested commit `6c91468329e2504f33e651e1de392eda5409532b`. All 10 Playwright browser acceptance tests passed.

The test fixture creates a second-level nested subaccount beneath an existing first-level subaccount and a disposable `pcompany` order owned by the nested user. Browser acceptance verifies three authorization outcomes against `b2bking_approve_order`: the nested order owner cannot approve its own order; the top-level grandparent cannot approve the nested order; the immediate parent (itself a subaccount) can approve it. Cleanup verifies the order is now `pending`, both approval metadata values are persisted, the child-to-parent and grandparent hierarchy is correct, and the approval notification event plus WordPress `wp_mail` payload are addressed to the nested order owner.

The first attempt exposed two test-isolation issues, not a confirmed production defect: the existing no-purchase fixture had been changed to allow buying, and the browser reused a cached product page with the previous account's nonce after switching sessions. The permission change was removed; each login now loads a unique query URL to avoid reusing cached account-specific nonce markup. No production plugin code changed.

**Boundary:** this validates nested-order approval authorization and notification routing using a pre-seeded order. It does **not** test checkout/order creation by a nested subaccount, actual payment, SMTP/host delivery or local Herd acceptance.


## 91. Dynamic Rules — wait for initial list AJAX before browser interaction (2026-12-07)

**Automated result:** PASS — Runtime CI [47797073884](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47797073884) (#593), Static CI [47797073964](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47797073964), both SUCCESS on tested commit `2577dec8100ae819a9d1fffd48a0ad1f9bee80c4`. All 10 Playwright browser acceptance tests passed.

The earlier intermittent `Create and update a Dynamic Rule through the browser editor` timeout was caused by a browser-test race: the test interacted with the list before `dynamic-rules-pro.js` finished initializing and registering its input/click handlers. The trace showed the search request still carried `search=` after the test had filled the field, because the input event happened before the handler was bound.

Added `openDynamicRulesList(page)`: it registers a waiter for the initial `b2bking_dynamic_rules_pro_load_rules` response before navigation and awaits that response before allowing test interactions. Applied to the list, Add New Rule, create/update, bulk-action and storefront-rule setup scenarios. This replaces timing assumptions with an observable application-ready condition.

No production plugin code changed. Runtime #593 passed the complete browser suite (10/10), nested Company Approval assertions and all remaining HTTP/transport/reactivation checks.


## 92. Company Approval — nested subaccount Store API checkout and direct-parent approval (2026-12-07)

**Automated browser/runtime result:** PASS — Runtime CI [47800208776](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47800208776) (#599), Static CI [47800208792](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47800208792) (#1453), both SUCCESS on tested commit `aa44e766c472ff2a4705ddaad33bf21124b45508`. All 10 Playwright browser acceptance tests passed.

The browser test signs in as a second-level nested subaccount, adds a fractional-approval fixture product through WooCommerce Store API, submits checkout using `b2bking-approval-gateway`, and reads the persisted order back. It verifies the authenticated nested customer, one expected line item, non-zero bounded total, successful approval-gateway result and `pcompany` status. The test then verifies that the nested order owner cannot approve the order, the top-level grandparent cannot approve it, and the immediate parent subaccount can approve it. Runtime cleanup retains the nested order reference and checks persisted order ownership, status and approval metadata before deleting fixtures.

The first cleanup implementation attempted a second order lookup after the approval flow; the test now retains the already retrieved order object and reuses it for cleanup assertions. This was a test-harness correction; no production plugin code changed. The same Runtime CI passed Dynamic Rules browser acceptance (10/10), Dynamic Rules admin-ajax HTTP, MyISAM Price Storage, MCP Adapter HTTP and deactivate/reactivate checks.

**Boundary:** nested subaccount checkout and direct-parent authorization are verified in CI. Actual payment, external gateway processing, SMTP/host transport and inbox delivery, guest checkout, wider variation/theme matrix and local Herd acceptance remain **NOT TESTED**.

## 93. Required Multiple — aggregate matching cart quantities across product and variation scopes (2026-12-07)

**Automated result:** PASS — Runtime CI [47811361841](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47811361841) (#606), Static CI [47811361735](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47811361735), both SUCCESS on tested commit `808d547f508f3c19dc03d0eb9d4b5a958c227eff`.

The Required Multiple audit found first-match quantity handling in the product quantity callback used by parent-product rules on variations. The callback now accumulates every matching cart line rather than stopping after the first match. The runtime regression verifies the parent-product rule sees the aggregate quantity across duplicate lines and sibling variations. The same runtime run also passed the existing Required Multiple checks for duplicate product lines with fractional quantities, category/tag aggregation, variation-specific scope (excluding sibling variations), comparison boundaries and rule-save validation. The runtime suite, Dynamic Rules browser acceptance, admin-ajax HTTP, MyISAM Price Storage, MCP Adapter HTTP and deactivate/reactivate checks all passed.

This follows the earlier Required Multiple fixes for variation-specific and parent-scope quantity loops. No unrelated naming or release work was included.

**Boundary:** automated WordPress/WooCommerce runtime and static checks passed. Actual payment, SMTP/host transport and inbox delivery, guest checkout, wider theme/variation matrix and local Herd acceptance remain **NOT TESTED**.


## 94. Dynamic Rules — cart-total discount re-evaluates complete-scope quantity conditions (2026-12-07)

**Automated result:** PASS — Runtime CI [47825932154](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47825932154) (#612), tested commit `289275cf882cfeff9dadcb066c66e4a244cc32fe`. Static CI [47823507713](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47823507713) (#1470) passed on the preceding diagnostic-test commit; production source was unchanged between those checks.

- [x] Verify the quantity evaluator reads the current cart quantity.
- [x] Verify `filter_rules()` retains a cart-total rule when `selected_products_total_quantity;greater;1` passes.
- [x] Verify the complete cart-total discount callback applies 10% to the current cart subtotal at quantity 2.
- [x] Verify quantity 1 rejects the discount after a previous passing cart.
- [x] Verify returning to quantity 2 restores the discount.
- [x] Confirm Runtime CI passes Dynamic Rules browser acceptance, admin-ajax HTTP, Price Storage/MyISAM, MCP Adapter HTTP and deactivate/reactivate checks.

The earlier regression assertion incorrectly hard-coded a `-20.00` fee while the recreated cart's actual subtotal differed from the preceding baseline cart. The assertion now derives the expected fee from the current cart subtotal. This was a test expectation correction; no production Dynamic Rules code changed. The test now checks the full callback path rather than only the condition evaluator.

**Boundary:** automated runtime/browser checks passed. Actual payment, external gateway processing, SMTP/host delivery and inbox delivery, guest checkout, broad theme/variation compatibility and local Herd acceptance remain **NOT TESTED**.


## 95. Standalone installation — separate Core is absent (2026-12-07)

**Automated result:** PASS — Runtime CI [47828264861](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47828264861) (#613) and Static CI [47828265026](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47828265026), both SUCCESS on tested commit `f72b88bdbeec0f84486f4f2b6361ab714fa66e48`.

- [x] Install WordPress and WooCommerce in the disposable CI environment.
- [x] Install and activate the integrated CodeMatrix B2B plugin without installing a separate Core package.
- [x] Assert the separate `b2bking-wholesale-for-woocommerce/b2bking.php` plugin is not active.
- [x] Assert the separate Core plugin directory is absent from `wp-content/plugins`.
- [x] Assert the integrated bootstrap function `b2bking()` and main `B2bking` class are loaded.
- [x] Run the full existing runtime/browser/HTTP checks and verify plugin deactivation/reactivation.

The added assertions are test-only; production plugin code did not change. The run confirms the integrated plugin's autonomous installation path in CI. It does not yet verify every admin page, absence of a Core dependency notice/download prompt in the browser, local Herd behavior, payment completion or external mail delivery.


## 96. Activation without WooCommerce — dependency guard and module bootstrap (2026-12-07)

**Automated result:** PASS — Runtime CI [47830932066](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47830932066) (#616), Static CI [47830932094](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47830932094), both SUCCESS on tested commit `7a23ab2ea2cf8eed653db9dd3846788228fdecd2`.

- [x] Deactivate WooCommerce in the disposable WordPress environment while keeping the integrated plugin installed.
- [x] Activate the integrated plugin with WooCommerce absent; activation completes without a fatal error.
- [x] Confirm the integrated bootstrap function/class and `B2bking_Admin` are available.
- [x] Confirm `WC_PLUGIN_FILE` is undefined in the no-WooCommerce scenario.
- [x] Confirm Customer Pricing, Early Access, Dynamic Rules PRO and Group Rules PRO module classes are not loaded.
- [x] Invoke the admin notice hook with the WordPress Screen API loaded and assert the WooCommerce dependency warning is rendered.
- [x] Confirm the complete Runtime workflow and Static validation pass.

The first attempt (#614) failed in the test harness because the manually invoked `admin_notices` hook lacked the WordPress Screen API; `get_current_screen()` therefore failed. The harness now explicitly loads `wp-admin/includes/screen.php`. This was a test setup correction, not a production-code fix. Runtime #616 and Static CI both pass on the corrected commit.

**Boundary:** CI confirms activation, early bootstrap/module gating and the admin notice in the disposable WordPress environment. It does not verify local Herd, every admin page, external plugin compatibility or production behavior.


## 97. Admin Dashboard and Reports — Chartist browser acceptance (2026-12-07)

**Automated result:** PASS — Runtime CI #619 [47834787757](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47834787757), Static CI #1486 [47834787601](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47834787601), both SUCCESS on tested commit `464e85f2856414c770e04cc946ad2412d9501556`.

A dedicated Playwright spec, `tests/browser/admin-dashboard.spec.cjs`, was added and included in the runtime browser suite. It logs in as the WordPress administrator and opens both `admin.php?page=b2bking_dashboard` and `admin.php?page=b2bking_reports`.

- [x] Dashboard responds with HTTP 200.
- [x] Reports responds with HTTP 200.
- [x] Chartist and Chartist tooltip plugin requests are observed and both return HTTP 200 on each screen.
- [x] `window.Chartist` is defined after page load.
- [x] No uncaught browser JavaScript errors occur on either screen.
- [x] Full Playwright browser suite passes: 12 tests total, including the 10 existing Dynamic Rules acceptance tests.
- [x] Static CI validates the new `.cjs` test file and the complete tracked JS/JSX set.

The workflow now runs the complete `tests/browser` directory rather than naming only `dynamic-rules.spec.cjs`. This verifies the previously reported Chartist loading concern on the two primary chart screens.

**Boundary:** Dashboard and Reports asset loading is browser-verified in disposable CI. This does not establish manual acceptance of every admin screen, all chart data states, local Herd behavior or third-party admin plugin compatibility.


## 98. Admin profile and WooCommerce order asset scope — browser acceptance (2026-12-07)

**Automated result:** PASS — Runtime CI #626 [47838881353](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47838881353) and Static CI #1501 [47838881529](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47838881529), both on tested commit `a646cec72c88271f5e190180db126dcd54dcee72`.

The Playwright suite was expanded to 16 tests and configured for one worker to avoid concurrent browser sessions competing for the disposable local PHP/WordPress server.

- [x] profile.php and user-edit.php?user_id=1 return HTTP 200.
- [x] Both profile screens expose the shared B2BKing admin script and localization, SweetAlert2 and WordPress Media Library.
- [x] The shared admin and SweetAlert2 script responses return HTTP 200.
- [x] Chartist and DataTables assets are not loaded on either profile screen.
- [x] No uncaught browser JavaScript errors occur on the profile screens.
- [x] Legacy WooCommerce order list and HPOS wc-orders screen return HTTP 200.
- [x] WooCommerce order screens do not request B2BKing adminglobal.js, Chartist or DataTables.
- [x] The complete Playwright suite passes: 16/16 tests using one worker.

This closes the previous NOT TESTED status for the asset-scope refinement 202caa93f556b89fa87a49e20a76f43aff44fd5c. The tests verify asset loading/scope and uncaught JS errors; they do not replace manual interaction checks for every CRM Hub tab, approval action or file control.

**Boundary:** profile and order asset scope is browser-verified in disposable CI. Local Herd, every admin screen, third-party admin plugin compatibility and full manual CRM Hub interaction remain NOT TESTED.


## 99. Unified plugin — no separate Core installer or activation prompt (2026-12-07)

**Automated result:** PASS — Runtime CI #627 [47840649012](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47840649012), Static CI #1511; tested source commit `9a17863d89926daaabf2970c674697d18e2e8c7d`.

The Playwright suite now contains 17 tests. The added test, `Unified B2B admin has no separate Core installer or activation prompt`, verifies the Dashboard notice area, admin menu and Plugins screen:

- [x] No notice prompts the administrator to install or activate a separate B2BKing Core plugin.
- [x] No separate Core / Install Core / Activate Core menu item is present.
- [x] The Plugins screen responds with HTTP 200 and does not list `b2bking-wholesale-for-woocommerce`.
- [x] No separate-Core installation link is present on the Plugins screen.
- [x] No request to the separate Core plugin package is observed while opening Dashboard and Plugins.
- [x] Full browser acceptance suite passes: 17/17 tests.
- [x] All Runtime workflow steps pass, including runtime smoke, Dynamic Rules browser acceptance, admin-ajax HTTP, MyISAM Price Storage, MCP Adapter HTTP, deactivate/reactivate and activation without WooCommerce.

**Boundary:** this closes the tested Dashboard/menu/Plugins UI scope for separate-Core installer prompts and package requests. It does not prove absence of every possible Core-related string or behavior on every admin screen, nor replace local Herd/manual acceptance.


## 100. CRM Hub — browser acceptance for tabs, notes and customer files (2026-12-07)

**Automated result:** PASS — Runtime CI #638 [47881841493](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47881841493) and Static CI #1526 [47881841371](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47881841371), both SUCCESS on tested commit `89bd2b13cf7dab3de4e46ede6987777ed64652cd`.

The Playwright browser suite now passes **20/20 tests**. CRM Hub coverage includes:

- [x] Switch through the CRM Hub tabs and verify the selected tab/pane state.
- [x] Save customer notes through AJAX and verify they persist after reload.
- [x] Select a fixture attachment from the WordPress Media Library and upload it to the customer.
- [x] Verify the uploaded file remains associated with the customer after the profile reload and reopening the Files tab.
- [x] Download the associated file and verify the returned URL.
- [x] Remove the customer-file association through AJAX and verify the row disappears.
- [x] Approve the pending CRM fixture customer through the registration approval UI.
- [x] Confirm no uncaught browser JavaScript errors in the CRM Hub interaction tests.

The upload test now checks the persisted Files-tab row after the profile reload instead of attempting to read the AJAX response body after navigation. The browser run confirms the complete upload/download/remove scenario; this test-harness correction did not require a production-code change.

The same Runtime workflow also passed runtime smoke, Dynamic Rules browser acceptance, Dynamic Rules admin-ajax HTTP (including nonce rejection, save/update, ordering, status toggles and deletion), Price Storage/MyISAM, MCP Adapter HTTP, deactivate/reactivate and activation without WooCommerce.

**Boundary:** CRM Hub interactions are automated in disposable WordPress/WooCommerce CI for the listed flows. This does not replace manual acceptance on local Herd, testing every CRM data state, media permission edge cases, third-party compatibility or full production file-storage/security review.


## 101. Customer Pricing — duplicate variation lines and Sum Up Variations (2026-12-07)

**Automated result:** PASS — Runtime CI #639 [47883825742](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47883825742) and Static CI #1532 [47883825784](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47883825784), both SUCCESS on tested commit `96ad5d96213003b1c739f4abb3900e67cfb444c1`.

Extended the existing Customer Pricing runtime regression scenario with a real WooCommerce variable-product fixture. An individual tier is configured for variation A at quantity 5 with unit price 42.50. The cart contains two separate lines of variation A (2 + 2) and one line of sibling variation B (1):

- [x] With `b2bking_tiered_sum_up_variations=no`, the target variation quantity remains 4, sibling variation B is excluded, and the price remains 100.00.
- [x] With `b2bking_tiered_sum_up_variations=yes`, duplicate target-variation lines and sibling variation quantity aggregate to 5, and the target variation receives the 42.50 tier.
- [x] Existing companion assertions continue to verify the parent-product line and preserve variation/parent IDs passed to `b2bking_cart_item_quantity_tiers`.
- [x] Runtime smoke passes; full Runtime workflow passes, including 20/20 browser tests and all HTTP, MyISAM, MCP, activation/deactivation checks.
- [x] Static CI passes.

This was a test-only extension; production PHP/JS was not changed.

**Boundary:** one variable parent, two variations and one individual customer tier are covered in the disposable WordPress/WooCommerce runtime. Group/B2C tier display, frontend hover/table behavior, more complex cart-item data and local Herd remain separate coverage items.


## 102. CRM Hub — exact ID matching for multiple-option targeting (2026-12-07)

**Automated result:** PASS — Runtime CI [47890647024](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47890647024) and Static CI [47890646817](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/47890646817), tested commit `dcfaae8f705f4456ac989de2dedeb7ec5b03ae57`.

CRM Hub quote-rule targeting previously used SQL `LIKE` matching for serialized multiple-option values. This could treat a shorter identifier as a substring of a different identifier (for example, `user_3` matching `user_30`). The query now uses delimiter-aware `REGEXP` matching for complete `user_<id>` and `group_<id>` tokens, as well as the registered/B2C/B2B audience tokens.

- [x] Exact user token is matched.
- [x] Exact group token is matched.
- [x] A longer user ID sharing the shorter ID prefix is excluded.
- [x] A longer group ID sharing the shorter ID prefix is excluded.
- [x] Fixtures are cleaned up after the runtime assertion.
- [x] Static validation and the full Runtime workflow pass.

**Boundary:** the regression covers the helper query and exact-token/prefix-collision cases in disposable WordPress/WooCommerce CI. It does not constitute a migration or audit of every legacy stored value or every production database/version combination.


## 103. Public JavaScript — migrate remaining AJAX calls to Fetch API (2026-12-09)

**Static validation:** PASS — Static CI [48138883419](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/48138883419) (#1581), tested commit `98a19d5ab8dee34fc948d3d8473c3dd6bf2e6128`.

Completed the remaining direct jQuery AJAX calls in `public/assets/js/public.js`:

- [x] Quote request submission, including both attachment and no-attachment flows.
- [x] Quote attachment upload using native `FormData` with Fetch API.
- [x] Bulk-order stock-quantity lookup; array payloads retain jQuery-compatible `$.param()` serialization.
- [x] Indigo bulk-order product search; nested pagination data is serialized compatibly.
- [x] Purchase-list batch product search; array payload serialization is preserved.
- [x] WooCommerce Blocks payment-method update; cart and checkout data resolutions are invalidated after the request settles.
- [x] Order-pay payment-fee refresh; JSON response handling and order-key parameters are preserved.

A repository scan of `public/assets/js/public.js` now finds no direct `$.post`, `$.ajax`, `jQuery.post`, `jQuery.ajax`, `$.get`, `$.getJSON`, `$.getScript`, `.load()` or `XMLHttpRequest` calls. The file still uses jQuery for DOM traversal, event delegation, theme integrations and WooCommerce compatibility; this pass intentionally does not remove those dependencies.

Static CI confirms JavaScript/JSX syntax validation passes across tracked files. Runtime CI #680 was triggered for the same commit and was still running at the time this entry was written.

**Boundary:** this completes the direct jQuery AJAX migration in `public.js`; it does not establish manual acceptance of every quote, bulk-order, purchase-list or payment-method flow on local Herd. Those browser scenarios still require targeted runtime coverage and local acceptance.

## 104. Public JavaScript — native DOM interactions for conversations, checkout and bulk-order layout (2026-12-09)

**Source commit:** `7fae86ae14948bed05a037acc8dc354e7f3f4b52`.

Replaced jQuery with native browser APIs in the following public UI interactions:

- [x] New-conversation panel: delegated click handling now uses `addEventListener()` / `closest()` and native `style.display` updates.
- [x] Open/close inquiry flow: the inquiry button, conversation list, pagination and new-conversation panel retain their previous display states.
- [x] Conversation history: initial scroll-to-bottom now uses `getElementById()` and native `scrollTop` / `scrollHeight`.
- [x] Checkout registration fields: the create-account checkbox uses a native change listener; registration sections and required attributes are updated through DOM APIs. If the checkbox is absent, the previous behavior (show fields) is preserved.
- [x] Cream bulk-order responsive classes: breakpoint classes are toggled with `classList.toggle()`; resize handling uses `window.addEventListener()`. A missing sizing element now exits safely instead of throwing.

The changes are limited to these plugin-owned UI interactions. Theme integrations, Select2, WooCommerce events/Blocks and other third-party compatibility paths remain on jQuery intentionally.

**Validation status:** Runtime CI #680 [48138883265](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/48138883265) passed in full before this source commit. CI for commit `7fae86a` has not yet been confirmed; the five changes therefore remain pending post-commit static/runtime validation and local Herd acceptance.


## 105. Public JavaScript — registration VAT UI and subaccount panels (2026-12-09)

**Source commit:** `af5bdca7d76cb5a91e0d8c58b13bc1174e61d552`.

Converted five plugin-owned public UI areas to native DOM APIs while retaining WooCommerce's own event hooks:

- [x] Registration country requirement: `addCountryRequired()` now sets the required attribute through native selectors.
- [x] Registration country validation: delegated click handling checks the visible country selector and prevents submission when the placeholder value remains selected.
- [x] Subaccount creation panel: opening the panel now uses delegated native click handling and DOM display updates.
- [x] Subaccount creation panel: closing it restores the account list and creation button through native DOM updates.
- [x] VAT field visibility and required state: one native helper now handles both initial registration-field evaluation and WooCommerce's `updated_checkout` refresh. It toggles visibility classes and required attributes and inserts the required marker without duplicating it.

The existing WooCommerce checkout lifecycle event and Select2/theme integrations remain on jQuery. The change does not alter subaccount creation requests or VAT validation requests.

**Validation status:** post-commit Static and Runtime CI are pending. Local Herd and live WooCommerce checkout acceptance remain separate checks.


## 106. Public JavaScript — cream bulk-order controls (2026-12-09)

**Source commit:** `746a7060736b711222be40aa8b76477bfb82a056`.

Converted five plugin-owned bulk-order control behaviors to native DOM APIs:

- [x] Quantity increment button: uses the native input `stepUp()` method and dispatches a bubbling `input` event so existing totals, stock and selection handlers continue to run.
- [x] Quantity decrement button: uses `stepDown()` and the same bubbling input event contract.
- [x] Cream order-form cart close control: adds the existing `hidden` class and preserves event propagation/default prevention behavior.
- [x] Cream search input icon state: toggles the existing show/hide classes based on the current field value.
- [x] Cream search clear control: clears the field, dispatches the input event, and restores focus.

The conversion leaves product search, cart requests, WooCommerce cart-fragment events, totals calculation, and theme integrations unchanged. Native event delegation also supports controls inserted after initial page load.

**Validation status:** Static and Runtime CI were triggered by the source and test changes; results are pending. The Playwright login setup was also adjusted to populate the password before the username because Chromium autofill had copied the password into the username field, preventing the admin-screen tests from starting.


## 107. Public JavaScript — bulk-order filters and selection reset (2026-12-09)

**Source commit:** `585fe31f71c1300768aad62d02ed0c76cdee61a4`.

Converted five plugin-owned bulk-order interactions to native delegated DOM handlers:

- [x] Clear all selected products: unchecks each cream-form selection checkbox and continues to call the existing `activate_multiselect()` updater.
- [x] Attribute filter selection: updates the hidden attribute value, dispatches the Indigo search input event, and preserves the selected-item underline.
- [x] Category filter selection: updates the category field, dispatches the search input event, and preserves the selected-item underline.
- [x] Sort-order filter selection: updates the existing value attribute, dispatches the search input event, and updates the selected-item underline.
- [x] In-stock filter selection: updates the existing value attribute, dispatches the search input event, and updates the selected-item underline.

Filter handling uses one delegated click listener so dynamically rendered list items are supported. Product search and request logic remain unchanged; existing listeners continue to receive bubbling native `input` events.

**Validation status:** Static and Runtime CI are triggered by this source commit. The earlier Runtime CI failure on commit `af5bdca` was isolated to the Playwright login fixture; the login sequence was corrected in test commit `475f148`, and its rerun is still in progress.

## 108. Public JavaScript — bulk-order quantity, image preview and price display (2026-12-09)

**Source commit:** `f9f0a648044660d54db5fcba8935853dcdde9f77`.

Converted five plugin-owned storefront behaviors to native DOM APIs:

- [x] Classic bulk-order quantity enforcement: native input listener reads the existing min/max/step attributes, rounds to the nearest step and clamps the result.
- [x] Bulk-order product image preview: delegated native mousemove handling updates the existing preview image and its position relative to the product container.
- [x] Bulk-order product image preview close: a capture-phase native mouseleave listener hides the preview; capture preserves the non-bubbling mouseleave behavior when delegated from document.
- [x] Elementor account cleanup: removes the hidden WooCommerce account container with native selectors.
- [x] Tiered price range placement: moves the existing range markup into its matching empty price element and safely skips missing source/target elements.

The changes preserve the existing selectors, CSS classes, quantity rules and rendered price markup. WooCommerce lifecycle events, theme integrations and third-party hooks remain on jQuery where compatibility requires them.

**Validation status:** Source commit created. Static CI and Runtime CI for this commit are pending; the preceding Runtime CI run for source commit `585fe31` completed successfully, while an earlier run exposed a transient admin-login navigation timeout in the browser fixture. Local Herd acceptance remains outstanding.

## 109. Public JavaScript — purchase lists, bulk-order navigation and tiered quantity selection (2026-12-09)

**Source commit:** `c4890fa4138da846112140fdb5f270990b4d9c0b`.

Converted five plugin-owned storefront interactions to native DOM APIs:

- [x] Bulk-order back-to-top control: delegated native click handling scrolls the page to the top smoothly.
- [x] Initial Indigo search: dispatches a bubbling native `input` event to matching search fields.
- [x] Purchase-list price-list download: reads the existing list identifier class and navigates to the same authenticated download endpoint.
- [x] Purchase-list product row: delegated native click handling opens the row's existing `data-url` in a new tab.
- [x] Clickable tiered-price table: reads the selected range, uses the existing quantity parsing/alignment helpers, respects min/max/step, and dispatches bubbling `input` and `change` events to the quantity field.

The existing URL endpoint, security parameter, quantity helper API and storefront event contract are preserved. Missing range data, quantity inputs or helper availability now exit safely rather than causing a browser exception.

**Validation status:** Source commit created. Static and Runtime CI for this batch are pending; previous Runtime CI for batch 108 completed its runtime job successfully. Local Herd and live WooCommerce acceptance remain outstanding.

## 110. Public JavaScript — cream/Indigo bulk-order controls (2026-12-09)

**Source commit:** `0d3deb2d6bb7e6bbcc142589394963030c2fa2e0`.

Converted five plugin-owned bulk-order interactions to native delegated DOM handlers:

- [x] Cream variation visibility: toggles variation-row classes, button state, label state and the existing three-level parent container state.
- [x] Cream product-name select click: prevents the select interaction from bubbling into the enclosing bulk-order row handler.
- [x] Indigo quantity min/max enforcement: clamps entered values using the existing input attributes.
- [x] Bulk-order new line: reads the existing HTML template, applies the same price/display substitutions and inserts it before the existing insertion container.
- [x] All handlers use delegated native events where controls or rows can be rendered dynamically.

No AJAX behavior, product selection logic, template markup or CSS class contract was changed. WooCommerce variation lifecycle events and third-party integration hooks remain on jQuery intentionally.

**Validation status:** Source commit created. Static and Runtime CI for this batch are pending. Local Herd acceptance remains outstanding.


## 111. Public JavaScript — subaccount permissions and bulk-order product controls (2026-12-09)

**Source commits:** `5599fd0f63595c119645894210049521366c467f` and `5407d1a68b9ef952ab4ec5a047347185b2da25a8`.

Converted five plugin-owned storefront interactions from jQuery to native DOM APIs:

- [x] Subaccount edit close: delegated click handling returns to the existing subaccounts endpoint.
- [x] Subaccount purchase/approval permission: the approval option is shown or hidden from the current purchase-permission checkbox state, including initial page setup.
- [x] Bulk-order quantity integer enforcement: the existing `force_step_1` setting removes fractional input values using a delegated native input listener.
- [x] Bulk-order live-search selection: the selected product name, product ID class, clear control, quantity defaults, stock/quantity-rule attributes, product URL and delayed readonly/search visibility behavior are preserved.
- [x] Bulk-order selected-product reset: clears the product and quantity fields, removes selection/URL classes and constraints, removes the clear button, and recalculates totals under the same quote-setting condition.

The conversions preserve existing selectors, endpoints, product metadata arrays, totals calculation and delegated support for dynamically rendered bulk-order rows. WooCommerce lifecycle events, theme integrations and third-party hooks remain on jQuery intentionally.

**Validation status:** Static CI for source commit `5599fd0` passed. Static CI for source commit `5407d1a` is running; Runtime CI for both source commits is running. Local Herd acceptance remains outstanding.


## 112. Public JavaScript — product-page purchase-list controls (2026-12-09)

**Source commit:** `3ba2e427e636a5c2265bb0e56ea843f1240a6039`.

Converted the five product-page purchase-list UI behaviors to native DOM APIs:

- [x] Purchase-list selector change: clears the status message, refreshes button/field state and focuses the new-list title field when creating a list.
- [x] New-list title input: clears stale status and updates the add button's label/disabled state.
- [x] Enter key in the new-list title: prevents form submission and activates the existing add button.
- [x] Initial page setup: initializes each purchase-list widget through native selectors.
- [x] Add product to purchase list: collects quantity and variation attributes, sends the existing authenticated AJAX request through Fetch, handles JSON/text responses, creates a new option group/list option when needed, and restores the existing success/error UI.

The endpoint, action name, security value, product/variation identifiers, request fields and user-facing messages are retained. The module now uses native DOM traversal, attributes, focus, option creation and delegated events; no jQuery is needed for these five interactions.

**Validation status:** Source commit created. Static and Runtime CI have not yet been confirmed for this commit. Runtime CI for batch 111 remains in progress; local Herd and live WooCommerce acceptance remain outstanding.


## 113. Public JavaScript — tiered-pricing quantity event listeners (2026-12-09)

**Source commit:** `c2485c8273a4902366144163b91b51f1e18866b0`.

Replaced the four delegated jQuery event paths for tiered-price highlighting with native delegated DOM events:

- [x] Quantity input: refreshes the highlighted price range while the customer types.
- [x] Quantity input change: refreshes the highlighted range after the field is committed.
- [x] Quantity select change: refreshes the highlighted range for select-based quantity controls.
- [x] Variation selector change: recalculates the displayed tier after a product variation changes.

The listeners are consolidated into native `input` and `change` handlers on `document.body`, retaining the existing setting gate and calls to `setHoverColorTable()`. The tiered-pricing calculation helper and WooCommerce variation lifecycle remain unchanged in this pass.

**Validation status:** Source commit created. Static and Runtime CI are pending. Local Herd and live WooCommerce acceptance remain outstanding.

## 114. Public JavaScript — theme quantity controls (2026-12-09)

**Source commit:** `5fe69548c1e2f3371a74ff29ef2638dd01a798d4`.

Converted five theme-integration quantity handlers from jQuery to native delegated DOM events:

- [x] Amedeo quantity decrement: reads the existing minimum and step data attributes and prevents decrementing below the minimum.
- [x] Riode plus button: preserves the existing step-aware increment sequence and emits a bubbling native `input` event.
- [x] Riode minus button: preserves the existing step-aware decrement sequence and emits a bubbling native `input` event.
- [x] Porto plus button: uses the native step API, prevents the theme's default click behavior and excludes the WooCommerce variations table.
- [x] Porto minus button: uses the native step API, prevents the theme's default click behavior and excludes the WooCommerce variations table.

The theme-specific body-class gates and selectors remain intact. Native event delegation continues to support dynamically inserted quantity controls; the unrelated Riode add-to-cart quantity synchronization, Divi/Greenshift hooks and WooCommerce lifecycle events remain unchanged.

**Validation status:** Source commit created. Static and Runtime CI are pending. Local Herd and live theme/WooCommerce acceptance remain outstanding.

## 115. Public JavaScript — Riode, Divi and Greenshift quantity integrations (2026-12-09)

**Source commit:** `c0426973d7ed189abacf0f20591e42645e31f90e`.

Converted five theme-owned quantity integration handlers to native delegated DOM events:

- [x] Riode add-to-cart button: copies the quantity input value into the existing `data-quantity` attribute.
- [x] Riode plus control: synchronizes the adjacent add-to-cart button's `data-quantity` value.
- [x] Riode minus control: synchronizes the adjacent add-to-cart button's `data-quantity` value.
- [x] Divi plus/minus controls: dispatch a bubbling native `input` event on the quantity field.
- [x] Greenshift add/sub controls: dispatch a bubbling native `input` event on the quantity field.

The theme body-class gates, selectors and existing quantity-to-cart data contract are preserved. Delegation remains on the body so dynamically inserted product controls continue to work. No WooCommerce core event or third-party script was modified.

**Validation status:** Source commit created. Static and Runtime CI are pending. Local Herd and live theme/WooCommerce acceptance remain outstanding.

## 116. Public JavaScript — checkout country and payment-method listeners (2026-12-09)

**Source commit:** `f50bc3e3f8e08a69630fa9c7ed66fed20b64e599`.

Converted five plugin-owned checkout change-listener paths to native delegated DOM events:

- [x] Registration role selector: refreshes the visibility and required state of role-specific registration fields.
- [x] Registration country selector: refreshes country-dependent registration and VAT field state.
- [x] Billing country selector for registration fields: refreshes the same registration-field state.
- [x] Billing country checkout refresh: preserves the 1,750 ms delay before requesting WooCommerce checkout recalculation.
- [x] Payment method checkout refresh: preserves the plugin setting gate and 250 ms delay before recalculation.

The WooCommerce country-to-state initialization remains triggered through its existing jQuery integration, and the `update_checkout` lifecycle event remains a jQuery event for compatibility. Only the plugin-owned DOM change listeners were converted; the registration field rendering logic and checkout AJAX lifecycle were not rewritten.

**Validation status:** Source commit created. Static and Runtime CI are pending. Local Herd and live checkout acceptance remain outstanding.

## 117. Public JavaScript — Cream filter panels and order-pay listeners (2026-12-09)

**Source commit:** `954b09e1172e307e5aeb3143d89db7c5bd7ff8fe`.

Converted five plugin-owned DOM event registrations to native browser APIs:

- [x] Cream category/filter panel toggle: native delegated click handling updates the panel classes, icon, button background and first/second sidebar visibility.
- [x] Cream attribute panel toggle: native delegated click handling updates the corresponding icon, classes, background and sidebar visibility.
- [x] Cream panel mutual exclusion: opening one panel closes the other using the existing icon state and panel controls.
- [x] Floating bulk-order button scroll tracking: native passive `scroll` listener calls the existing visibility updater.
- [x] Floating bulk-order button resize tracking: native `resize` listener calls the existing visibility updater.
- [x] Order-pay payment-method click: native delegated click handling calls the existing `refreshmethods()` function when payment-method rules are enabled.

The panel markup, selectors, CSS classes, display settings and existing calculation functions are retained. The initial floating-button visibility check and delayed payment-rule initialization remain unchanged. WooCommerce lifecycle events and Blocks cart/store integrations are intentionally left intact.

**Validation status:** Source commit created. Static and Runtime CI are pending. Local Herd and live WooCommerce acceptance remain outstanding.

## 118. Public JavaScript — bulk-order and Blocks payment event listeners (2026-12-09)

**Source commit:** `3b1e0ad7163e5c6d11d1b5036aa2bc9a89c2b84f`.

Converted five plugin-owned event registrations to native browser listeners while preserving the existing callback logic:

- [x] Classic bulk-order add-to-cart button: native click listeners are attached to the existing buttons.
- [x] Classic bulk-order quantity field: delegated native `input` listener retains the existing quantity limits, totals and stock-message logic.
- [x] Cream bulk-order quantity field: delegated native `input` listener retains checkbox synchronization and multiselect recalculation.
- [x] Cream multiselect checkbox: delegated native `input` listener retains selected-row state and totals recalculation.
- [x] WooCommerce Blocks payment method: delegated native `change` listener retains the AJAX update and cart/checkout store invalidation.

The existing jQuery calls inside the callbacks remain unchanged where they still support DOM traversal and WooCommerce integration. No endpoint, request payload, validation rule, selector, or calculation function was changed.

**Validation status:** Source commit created. Static and Runtime CI for this commit are pending; local Herd and live WooCommerce acceptance remain outstanding.

## 119. Public JavaScript — bulk-order cart actions (2026-12-11)

**Source commits:** `66f453ed`, `61dddbd3`, `8d02c12f`.

Converted five plugin-owned delegated click handlers to native `document.body.addEventListener('click', ...)` listeners:

- [x] Cream bulk-order “add selected” action.
- [x] Indigo bulk-order product “add to cart” action.
- [x] Cream order-form cart navigation.
- [x] Cream order-form cart-icon navigation.
- [x] Cream order-form checkout navigation.

The existing AJAX requests, stock and quantity validation, product attribute checks, cart state updates, CSS classes, and destination URLs were retained. The Indigo handler explicitly preserves the matched button as the callback's `this` context; the navigation handlers use the matched element rather than the delegated listener's body context. Existing jQuery DOM helpers and WooCommerce custom events remain in place where they are still used by the callback logic.

**Validation status:** CI for the final source commit is pending. Local Herd and live WooCommerce acceptance have not been run.


## 120. Public JavaScript — conversation, quote and account actions (2026-12-11)

**Source commits:** `bc839f31`, `d1fca74b`.

Converted five plugin-owned delegated handlers to native DOM event listeners:

- [x] Conversation message submission.
- [x] New conversation / inquiry submission.
- [x] Opening the custom quote request form.
- [x] VAT number validation during checkout registration.
- [x] New subaccount creation.

Delegation and matched-element behavior were retained.

## 121. Public JavaScript — subaccount and bulk-order actions (2026-12-11)

**Source commit:** `4d7bd38b`.

Converted five plugin-owned delegated handlers:

- [x] Subaccount update and deletion.
- [x] Order approval.
- [x] Bulk-order pagination.
- [x] Subaccount login through “Shop as customer”.

Pagination keeps the jQuery-wrapped container/button required by the existing pagination function. The `b2bking_multiadded_item_cart` integration event remains on jQuery.

## 122. Public JavaScript — search and variation controls (2026-12-11)

**Source commits:** `f2ab5a43`, `0dc75d28`.

Converted five plugin-owned handlers:

- [x] Bulk-order product live search.
- [x] Shipping-country VAT exemption change.
- [x] Indigo classic search input.
- [x] Cream search input.
- [x] Bulk-order variation selector.

Callback context and search input value handling were preserved. WooCommerce lifecycle events remain unchanged.

## 123. Public JavaScript — quote, offer and checkout handlers (2026-12-11)

**Source commits:** `19128947`, `56dfb4b1`.

Converted five plugin-owned handlers:

- [x] Custom quote request submission.
- [x] Add offer to cart.
- [x] VAT country change.
- [x] VAT number / custom VAT field change.
- [x] Classic checkout required-field validation.

The conversion preserves matched-button context, nested iteration context, validation cancellation and previous-country caching behavior.

## 124. Public JavaScript — offer PDF download (2026-12-11)

**Source commit:** `39cfe34c`.

Converted the remaining plugin-owned offer PDF download handler to native delegated click handling. The matched button context and nested iteration callbacks are preserved. PDF generation, image loading, RTL text handling, fonts, filename and loader timing were not changed.

The remaining jQuery event registrations in `public.js` are intentional integration points for Select2 and WooCommerce lifecycle events; programmatic `.click()` calls are not event registrations.

## 125. Admin JavaScript — first admin notice handlers (2026-12-11)

**Source commit:** `fb56472c601725a41d7bb251d0c0acbec2003984`.

Converted five plugin-owned delegated click handlers in `admin/assets/js/adminnotice.js`:

- [x] Onboarding notice dismissal.
- [x] Temporary review notice dismissal.
- [x] Permanent review notice dismissal.
- [x] WooCommerce activation notice dismissal.
- [x] Groups-and-rules help notice dismissal.

Native `closest()` delegation preserves dynamically rendered notice support. AJAX requests retain the existing WordPress action and nonce fields and use URL-encoded POST bodies. Temporary and permanent review notices still remove the same ancestor element immediately. The remaining notice handlers are queued for subsequent batches.

**Validation status:** Package 124 static CI passed. Runtime CI for packages 123 and 124 was still running at the last check. Package 125 CI has not yet been checked. Local Herd and live admin acceptance have not been run.


## 126. Admin JavaScript — help notice handlers (2026-12-11)

**Source commit:** `66afa833a594d30e7db454497b7078b0158f77d7`.

Converted five more delegated click handlers in `admin/assets/js/adminnotice.js`:

- [x] Quote-field help notice.
- [x] Groups help notice.
- [x] Conversations help notice.
- [x] Offers help notice.
- [x] Rules help notice.

The handlers use native body-level delegation and a shared URL-encoded WordPress AJAX helper. Existing action names and nonce value are preserved. Three notice handlers remain for the next batch.

**Validation status:** CI started for source commits 125 and 126. Local Herd and live admin acceptance have not been run.


## 127. Admin JavaScript — role and field help notices (2026-12-11)

**Source commit:** `f4cae2a08b6be128a6d222c7b2a8e52fa3d21f96`.

Converted two delegated click handlers in `admin/assets/js/adminnotice.js`:

- [x] Roles help notice.
- [x] Registration-fields help notice.

Both use the shared native-event AJAX helper introduced in package 126. The customer help notice is the final remaining handler in this file.

**Validation status:** CI started for source commit 127. Local Herd and live admin acceptance have not been run.


## 128. Admin JavaScript — customer help notice (2026-12-11)

**Source commit:** `8913ff409f25dcb2c83d90ac71de815037da2bd1`.

Converted the final delegated click handler in `admin/assets/js/adminnotice.js` (customer help notice) to native event delegation and the shared URL-encoded AJAX helper. All 13 notice handlers in this file now use native DOM event listeners. WordPress AJAX action names and nonce data are retained.

**Validation status:** CI started for source commit 128. Local Herd and live admin acceptance have not been run.


## 129. Admin JavaScript — settings and notice controls (2026-12-11)

**Source commit:** `d64110e663255551faf76d0b7df2c6816d31e613`.

Converted five plugin-owned event registrations in `admin/assets/js/admin.js`:

- [x] Close control for admin messages (the existing Semantic UI transition remains unchanged).
- [x] Guest-access restriction setting change.
- [x] Admin settings form submission.
- [x] Order-form theme setting change.
- [x] Global product-visibility setting change.

Existing callbacks and their jQuery-based DOM helpers remain intact. Static controls are bound directly; the message close control uses delegated native click handling. No WordPress media, Semantic UI, or accordion integration events were changed.

**Validation status:** CI started for source commit 129. Local Herd and live admin acceptance have not been run.


## 130. Admin JavaScript — search and conditional settings (2026-12-11)

**Source commit:** `835e5bb99bc1ea195fddf97194783849306f97ed`.

Converted five plugin-owned listeners in `admin/assets/js/admin.js`:

- [x] CAPTCHA provider change.
- [x] Settings search Enter-key handling.
- [x] Settings search input handling.
- [x] Plugin operating-mode change.
- [x] Registration logged-in-user setting change.

The search continues to use the same matching and focus logic; the input value is read directly from the native event target. Existing jQuery calls that update related radio controls and trigger their change integrations remain unchanged.

**Validation status:** CI started for source commit 130. Local Herd and live admin acceptance have not been run.


## 131. Admin JavaScript — email settings and setting blocks (2026-12-11)

**Source commit:** `98cc802ba8cf90e5c1dd5d6561637222821a2691`.

Converted five plugin-owned event registrations in `admin/assets/js/admin.js`:

- [x] Custom email editor toggle change.
- [x] Reset custom email content to its default.
- [x] Email title toggle propagation control on mousedown.
- [x] Email title toggle previous-state capture on mousedown.
- [x] Settings option block click.

The reset and setting-block callbacks retain the existing jQuery helpers. The setting-block action still triggers jQuery `change` events on the related controls, preserving integrations that listen for those synthetic events. Email title checkbox change handlers remain on jQuery because the existing title-toggle click path invokes them with jQuery `.trigger('change')`.

**Validation status:** CI started for source commit 131. Local Herd and live admin acceptance have not been run.


## 132. Admin global JavaScript — page navigation handlers (2026-12-12)

**Source commit:** `2bf1c4aa7c8bfce5e62c8f6c9127e9f74e88ce1e`.

Converted ten plugin-owned delegated click handlers in `admin/assets/js/adminglobal.js` into one native delegated body listener with explicit selector-to-action mapping:

- [x] Navigate to B2C users.
- [x] Navigate to logged-out users.
- [x] Navigate to groups.
- [x] Return to group-rule list.
- [x] Return to conversations list.
- [x] Return to offers list.
- [x] Return to dynamic-rules list.
- [x] Return to registration-roles list.
- [x] Return to registration-fields list.
- [x] Open group editing from the group row.

The AJAX page-loading setting gate, `preventDefault()`, page-switch targets and delayed back-link insertion are preserved. The listener uses `closest()`, so dynamically inserted navigation links continue to work.

**Validation status:** CI started for source commit 132. Local Herd and live admin navigation acceptance have not been run.


## 133. Admin global JavaScript — customer table and Rules Pro actions (2026-12-12)

**Source commits:** `58797b3f` (initial migration), `33297b3f` (scope correction), `6dfc89db` (remove duplicate search-toggle handler).

Converted ten plugin-owned click handlers in `admin/assets/js/adminglobal.js` to native event delegation:

- [x] Customer approval badge navigation.
- [x] Customer CRM panel opening.
- [x] Customer-table search toggle.
- [x] Open group-rules log.
- [x] Edit a group rule, preserving the `rule_id` URL parameter.
- [x] Add a group rule.
- [x] Return from group-rule log/editor.
- [x] Add a dynamic rule.
- [x] Return from the dynamic-rule editor.
- [x] Edit a dynamic rule, preserving the `rule_id` URL parameter.

The customer-table listener is bound once and remains scoped to the table controls; Rules Pro navigation is registered independently so it works on all relevant admin pages, not only when the customers table is present. The AJAX page-loading gate, native link navigation for inner approval links, CRM modal/AJAX flow and existing CRM-loaded jQuery custom event are preserved.

**Validation status:** Source and documentation commits are recorded. CI status has not yet been confirmed. Local Herd and live WordPress admin acceptance have not been run.


## 134. Admin global JavaScript — DataTables and admin menu (2026-12-12)

**Source commits:** `3d00d7d7` (customer DataTables controls), `61eba0f4` (dashboard selector and top-level menu), `bca2c541` (comment cleanup).

Converted ten plugin-owned event handlers in `admin/assets/js/adminglobal.js`:

- [x] Customer-table search input keyup.
- [x] Customer-table page-length selector change.
- [x] Open/close the export dropdown.
- [x] Trigger CSV/PDF export from the export menu.
- [x] Close the export dropdown on outside click.
- [x] Toggle individual DataTables columns from the generated visibility menu.
- [x] Open/close the column-visibility dropdown.
- [x] Close the column-visibility dropdown on outside click.
- [x] Dashboard period selector change.
- [x] Top-level CodeMatrix/B2BKing admin menu navigation, including post-type links.

DataTables row-length handling remains delegated because its control is recreated during redraws. The one-time menu listener preserves the AJAX-navigation setting gate, allowed page/post-type checks, active menu classes and focus behavior. The DataTables `init.dt` lifecycle hook and DataTables API callbacks remain unchanged.

**Validation status:** Source and documentation commits are recorded. CI status has not yet been confirmed. Local Herd and live WordPress admin acceptance have not been run.


## 135. Admin global JavaScript — reports, stock and special-group settings (2026-12-12)

**Source commit:** `9526bf467720352f04c6cc726c19ed244b54e68d`.

Converted ten plugin-owned event handlers in `admin/assets/js/adminglobal.js`:

- [x] Open the reports export-format dialog.
- [x] Apply report quick-date links (this month, last month, this year, last year).
- [x] Refresh reports when either date field changes.
- [x] Refresh reports when the report-period selector changes.
- [x] Update variable-product B2B stock fields when separate-stock selection changes.
- [x] Update simple-product B2B stock fields when separate-stock selection changes.
- [x] Recheck simple-product stock fields when the WooCommerce Inventory tab is opened.
- [x] Clear plugin caches.
- [x] Save B2C special-group payment/shipping settings.
- [x] Save logged-out-user special-group payment/shipping settings.

Added a small delegated-listener helper that calls each callback with the matched element as `this`, retaining the previous jQuery delegated-handler context. Existing AJAX actions, nonces, report calculations, notifications and settings serialization remain unchanged.

**Validation status:** Source and documentation commits are recorded. CI status has not yet been confirmed. Local Herd and live WordPress admin acceptance have not been run.


## 136. Admin global JavaScript — offer and product settings (2026-12-12)

**Source commit:** `1c4d31b3fa81cbb654330feb0319b74df8156064`.

Converted ten plugin-owned event handlers in `admin/assets/js/adminglobal.js`:

- [x] Email an offer, including the existing confirmation and optional PDF attachment flow.
- [x] Navigate to creating an offer from a quote.
- [x] Download an offer PDF.
- [x] Add a user to the product-category visibility list.
- [x] Update product-visibility options when the override changes.
- [x] Show or hide the multiple-sales-agents selector.
- [x] Validate dynamic-rule value conditions before publishing.
- [x] Update user-level shipping/payment visibility when its override changes.
- [x] Show or hide registration-field user choices based on field type.
- [x] Update custom-field billing/VAT mapping controls when the billing connection changes.

These callbacks use the shared delegated-listener helper, which preserves the matched element as callback `this`. Existing PDF generation, Select2 access, validation cancellation, AJAX requests and UI updates remain unchanged.

**Validation status:** Source and documentation commits are recorded. CI status has not yet been confirmed. Local Herd and live WordPress admin acceptance have not been run.


## 137. Admin global JavaScript — registration actions and admin tools (2026-12-12)

**Source commit:** `568f115df3e937e2c6c23ca02767a2e73076d13d`.

Converted ten plugin-owned click handlers in `admin/assets/js/adminglobal.js`:

- [x] Approve a customer registration.
- [x] Reject a customer registration.
- [x] Deactivate a customer account.
- [x] Download registration attachments using the configured download mode.
- [x] Switch between price-import methods.
- [x] Download the plugin price list.
- [x] Download the WooCommerce-formatted price list.
- [x] Download the troubleshooting file.
- [x] Bulk-assign users to a customer group.
- [x] Bulk-assign a category.

The shared delegated helper preserves the matched element as callback `this`. Confirmation dialogs, validation, AJAX action names/nonces, redirect behavior and generated download links remain unchanged.

**Validation status:** Source and documentation commits are recorded. CI status has not yet been confirmed. Local Herd and live WordPress admin acceptance have not been run.


## 138. Admin global JavaScript — subaccounts and product selection (2026-12-12)

**Source commit:** `605252db8e1431e4ebc6c94a80de365f0a39b680`.

Converted ten plugin-owned click handlers in `admin/assets/js/adminglobal.js`:

- [x] Bulk-convert selected accounts into subaccounts.
- [x] Bulk-convert subaccounts into regular accounts.
- [x] Transfer subaccounts between parent accounts.
- [x] Update a user's registration data.
- [x] Select all products in the backend product selector.
- [x] Select simple products only.
- [x] Select all variations.
- [x] Select all categories.
- [x] Clear product selections.
- [x] Copy all product/variation IDs into the rule field.

The existing confirmation flows, AJAX payloads, Select2 destroy/reinitialize behavior and jQuery-triggered `change` events inside the callbacks remain unchanged. WooCommerce's delegated bulk-variation `#field_to_edit` handler is intentionally untouched.

**Validation status:** Source and documentation commits are recorded. CI status has not yet been confirmed. Local Herd and live WordPress admin acceptance have not been run.


## 139. Admin global JavaScript — product tiers and shortcode tools (2026-12-12)

**Source commit:** `3928dbb20fcf69f45d64ef71e915842176727e60`.

Converted ten plugin-owned event handlers in `admin/assets/js/adminglobal.js`:

- [x] Add a tiered-pricing row to a simple product.
- [x] Add a custom-pricing row to a simple product.
- [x] Add a tiered-pricing row to a product variation.
- [x] Print customer registration data.
- [x] Copy all simple-product and variation IDs into a rule field.
- [x] Copy all variation IDs into a rule field.
- [x] Clear the product/variation ID rule field.
- [x] Open the registration-form shortcode reference.
- [x] Copy a registration-form shortcode from the modal.
- [x] Copy a bulk-order shortcode from the modal.

The tier and ID controls retain their existing DOM insertion and Select2/jQuery change-notification behavior. Shortcode icons are bound natively after their respective SweetAlert modal is opened; the existing clipboard selection and copy-tooltip trigger remain intact.

**Validation status:** Source and documentation commits are recorded. CI status has not yet been confirmed. Local Herd and live WordPress admin acceptance have not been run.


## 140. Admin global JavaScript — shortcode and quick-edit fields (2026-12-12)

**Source commit:** `2afc09a7d49da267732b0a0c8fd0641de2d6134c`.

Converted ten plugin-owned event handlers in `admin/assets/js/adminglobal.js`:

- [x] Toggle login-form inclusion in a registration shortcode.
- [x] Open the bulk-order shortcode reference.
- [x] Open placeholder quick-edit mode.
- [x] Save a placeholder on focusout.
- [x] Submit placeholder editing on Enter.
- [x] Update the placeholder preview while typing.
- [x] Open registration-role quick-edit mode.
- [x] Close role editing on focusout.
- [x] Submit role editing on Enter.
- [x] Save the selected registration role on change.

The shortcode toggle is bound natively after its modal is opened. Quick-edit events use delegated native listeners so dynamically rendered registration-field rows remain supported; existing AJAX save routines, focus/blur behavior and keyboard cancellation remain intact.

**Validation status:** Source and documentation commits are recorded. CI status has not yet been confirmed. Local Herd and live WordPress admin acceptance have not been run.


## 141. Admin global JavaScript — label editing and list toolbar (2026-12-12)

**Source commit:** `3fe19e098b3a54e718cffe10adc7e9035d4de991`.

Converted ten plugin-owned event handlers in `admin/assets/js/adminglobal.js`:

- [x] Open registration-field label quick-edit mode.
- [x] Save a label on focusout.
- [x] Submit label editing on Enter.
- [x] Update the label preview while typing.
- [x] Duplicate a registration field.
- [x] Synchronize the admin list search input with WordPress's search field.
- [x] Open/close the custom list-toolbar settings tab.
- [x] Close toolbar settings when clicking outside.
- [x] Change the posts-per-page setting.
- [x] Clear the post search and submit the standard WordPress search.

Delegated native handlers preserve matched-element callback context for dynamically rendered list controls. Existing field-save/duplicate AJAX actions, keyboard handling, WordPress search submission and toolbar state classes remain unchanged.

**Validation status:** Source and documentation commits are recorded. CI status has not yet been confirmed. Local Herd and live WordPress admin acceptance have not been run.


## 142. Admin global JavaScript — list toolbar and group pricing (2026-12-12)

**Source commit:** `cfaddf98b49048bac16c40a3e8a0df93fcd7aa02`.

Converted ten plugin-owned event handlers in `admin/assets/js/adminglobal.js`:

- [x] Select all listed B2B objects from the custom toolbar.
- [x] Clear all selected objects from the custom toolbar.
- [x] Enable selected objects.
- [x] Disable selected objects.
- [x] Refresh dashboard data.
- [x] Enforce mutual exclusivity between Tags and Brands search modes.
- [x] Refresh content search when product/category/tag/brand filters change.
- [x] Expand/collapse an individual group-pricing panel.
- [x] Expand all group-pricing panels in the current scope.
- [x] Collapse all group-pricing panels in the current scope.

The callbacks retain the existing jQuery-triggered checkbox `change` and switch `click` notifications, DataTables-independent toolbar state updates, localStorage keys and jQuery slide animation. The Tags/Brands confirmation cancellation explicitly preserves the previous prevent-default and propagation-stop behavior.

**Validation status:** Source and documentation commits are recorded. CI status has not yet been confirmed. Local Herd and live WordPress admin acceptance have not been run.


## 143. Admin global JavaScript — dynamic rules and offer rows (2026-12-12)

**Source commit:** `5966fd82a13645d099e546e3b592ee3661632d3e`.

Converted ten plugin-owned event handlers in `admin/assets/js/adminglobal.js`:

- [x] Add a dynamic-rule condition.
- [x] Delete a dynamic-rule condition.
- [x] Update the hidden conditions payload when condition fields change.
- [x] Add an offer line item.
- [x] Delete an offer line item.
- [x] Recalculate offer totals and hidden offer data when item fields change.
- [x] Show/hide the automatic-approval group selector when a role setting changes.
- [x] Switch the dynamic-rule product selector between Select2 search and text input.
- [x] Switch a new offer row between modern product search and text input.
- [x] Switch existing offer product selectors between modern search and text input.

Dynamic row actions remain delegated, while generated toggle buttons receive native listeners directly. Existing condition numbering, hidden-field serialization, Select2 initialization/destruction, offer totals and UI visibility logic are preserved.

**Validation status:** Source and documentation commits are recorded. CI status has not yet been confirmed. Local Herd and live WordPress admin acceptance have not been run.


## 144. Admin JavaScript — settings accordion and media buttons (2026-12-12)

**Source commit:** `9f88badcae7bb27685bcf8873e6fb767c8500e26`.

Converted seven plugin-owned event handlers in `admin/assets/js/admin.js`:

- [x] Expand/collapse all secondary settings sections.
- [x] Update accordion button state and persist an individual section's state.
- [x] Toggle an email-title section while preserving the existing jQuery `change` notification for its checkbox.
- [x] Open the WordPress media picker for the white-label logo.
- [x] Open the WordPress media picker for the white-label icon.
- [x] Open the WordPress media picker for the offers logo.
- [x] Open the WordPress media picker for the offers image.

The accordion's synthetic clicks now use native `.click()` dispatch, which still bubbles through jQuery listeners. WordPress Media's Backbone `frame.on('select')` callbacks are intentionally unchanged.

**Validation status:** Source and documentation commits are recorded. CI status has not yet been confirmed. Local Herd and live WordPress admin acceptance have not been run.


## 145. Customer pricing module — CRM customer-pricing interactions (2026-12-12)

**Source commit:** `183549001922552c6f28b542b3ae1691dbbcf0db`.

Converted ten delegated event handlers in `modules/customer-pricing/customer-pricing.js`:

- [x] Open/close the customer-pricing import/export panel.
- [x] Run a customer-pricing search from the button.
- [x] Debounce search input and reload the first page.
- [x] Run the search on Enter.
- [x] Navigate customer-pricing pages.
- [x] Save a customer's product price.
- [x] Clear a customer's product prices and tiers.
- [x] Open/close the tier-pricing panel.
- [x] Add a customer-price tier.
- [x] Remove a customer-price tier.

Added a local delegated native-event helper that preserves the matched element as callback `this`. CRM lifecycle custom events remain on jQuery, as they are shared integration events. Existing AJAX calls, debounce delay, tier calculations and panel animations are unchanged.

**Validation status:** Source and documentation commits are recorded. CI status has not yet been confirmed. Local Herd and live CRM acceptance have not been run.


## 146. Early Access module — feature controls and feedback modal (2026-12-12)

**Source commits:** `e7fee96b` (native event migration), `e014abe3` (preserve locked-toggle cancellation).

Converted ten plugin-owned event handlers in `modules/early-access/access.js`:

- [x] Switch feature categories.
- [x] Enable/disable a feature.
- [x] Open feature information.
- [x] Open safety information.
- [x] Switch header utility tabs.
- [x] Close the modal from its close control.
- [x] Close the modal by clicking its backdrop.
- [x] Close modals with Escape.
- [x] Submit the feedback form.
- [x] Cancel the feedback form.

The native delegation helper passes the matched element explicitly to handlers that previously relied on jQuery `event.currentTarget`. The locked-feature branch retains both default prevention and propagation stopping. The separate admin-navigation interception remains on jQuery pending a dedicated compatibility review.

**Validation status:** Source and documentation commits are recorded. CI status has not yet been confirmed. Local Herd and live Early Access modal acceptance have not been run.


## 147. Dynamic Rules Pro — filters and bulk toolbar (2026-12-12)

**Source commit:** `0c1153bd898099c77c27486512f6233c3896b7e1`.

Converted ten event handlers in `modules/dynamic-rules/admin/assets/js/dynamic-rules-pro.js`:

- [x] Search both supported rule-search fields.
- [x] Apply rule-type, target, customer-group and status filters.
- [x] Change the items-per-page setting.
- [x] Clear filters.
- [x] Open/close bulk actions.
- [x] Open/close filter controls.
- [x] Update the selected state of an individual rule checkbox/card.
- [x] Select all rules.
- [x] Enable selected rules.
- [x] Disable selected rules.

Added an instance-scoped `AbortController` so native delegated listeners can be removed when the component rebinds, matching the old namespaced jQuery cleanup behavior. Existing AJAX loading, debounce, filter state, localStorage and bulk operations are unchanged. The checkbox selection-area and bulk-delete handlers remain for a subsequent compatibility pass.

**Validation status:** Source and documentation commits are recorded. CI status has not yet been confirmed. Local admin acceptance has not been run.


## 148. Dynamic Rules Pro — rule cards, toggles and pagination (2026-12-12)

**Source commit:** `ea0a7c53dc2b489891a10ffc8f81a7c9eccc2dba`.

Converted ten event handlers in `modules/dynamic-rules/admin/assets/js/dynamic-rules-pro.js`:

- [x] Toggle a rule card's selection area.
- [x] Toggle a rule from grid view.
- [x] Toggle a rule from list view.
- [x] Handle list-view checkbox changes.
- [x] Handle clicks on the list-view toggle slider.
- [x] Delete a rule from either view.
- [x] Open rule editing from the rule title.
- [x] Dismiss an inline message.
- [x] Navigate to the first page.
- [x] Navigate to the previous page.

Checkbox updates now dispatch bubbling native `change` events, so the migrated native checkbox listener and any external jQuery listeners both receive the state change. Existing `preventDefault`, `stopImmediatePropagation`, rule-state updates and pagination behavior are retained.

**Validation status:** Source and documentation commits are recorded. CI status has not yet been confirmed. Local admin acceptance has not been run.


## 149. Dynamic Rules Pro — remaining list controls and editor action grid (2026-12-12)

**Source commits:** `a24218d7` (`dynamic-rules-pro.js`), `a091ae23` (`dynamic-rule-pro-editor.js`).

Converted ten plugin-owned event handlers across the Dynamic Rules Pro screens:

- [x] Delete a rule from the list.
- [x] Switch between grid and list views.
- [x] Navigate to the next page.
- [x] Navigate to the last page.
- [x] Navigate to a selected pagination page.
- [x] Update the rule preview when the rule name is edited (input/change/keyup).
- [x] Select an Applies To action-grid option.
- [x] Select a quantity/value action-grid option.
- [x] Select a payment-method min/max option.
- [x] Select a payment amount/percentage option.

The list component continues to use its instance-scoped `AbortController`. The editor now aborts its previous native listeners before rebinding after AJAX page loads. Action-grid controls dispatch bubbling native `change` events to the hidden selects, so existing jQuery listeners on those selects still receive updates.

**Validation status:** Source and documentation commits are recorded. CI status has not yet been confirmed. Local admin acceptance has not been run.


## 150. Group Rules Pro — filters, selection and bulk toolbar (2026-12-12)

**Source commit:** `60ab862afce039f637e2e1c5bea4e0edc9f78b4d`.

Converted ten event handlers in `modules/group-rules/admin/assets/js/group-rules-pro.js`:

- [x] Search both supported group-rule search fields.
- [x] Apply source-group, target-group, condition and status filters.
- [x] Change the items-per-page setting.
- [x] Clear filters.
- [x] Open/close bulk actions.
- [x] Open/close filter controls.
- [x] Update the selected state of an individual group-rule checkbox/card.
- [x] Toggle selection by clicking the rule selection area.
- [x] Select all group rules.
- [x] Enable selected group rules.

Added an instance-scoped `AbortController` to mirror the Dynamic Rules Pro listener lifecycle. The selection-area handler now dispatches a bubbling native `change` event after updating the checkbox, so the migrated checkbox listener and external jQuery listeners receive the same state change.

**Validation status:** Source and documentation commits are recorded. CI status has not yet been confirmed. Local admin acceptance has not been run.


## 151. Group Rules Pro — rule cards and status actions (2026-12-12)

**Source commit:** `53ff0da15cbbe737920e3f8b5dc9baece7f7a57e`.

Converted ten event handlers in `modules/group-rules/admin/assets/js/group-rules-pro.js`:

- [x] Disable selected group rules.
- [x] Delete selected group rules.
- [x] Switch between grid and list views.
- [x] Toggle a group rule from grid view.
- [x] Toggle a group rule from list view.
- [x] Handle list-view checkbox changes.
- [x] Handle clicks on the list-view toggle slider.
- [x] Delete a group rule from either view.
- [x] Open group-rule editing from the rule title.
- [x] Open the group-rule log page when AJAX page loading is disabled.

The checkbox slider now dispatches a bubbling native `change` event, so the native checkbox handler and any jQuery listeners receive the updated state. Existing status AJAX requests, loading guards, and propagation/default-prevention behavior are preserved.

**Validation status:** Source and documentation commits are recorded. CI status has not yet been confirmed. Local admin acceptance has not been run.


## 152. Group Rules Pro — pagination and editor form controls (2026-12-12)

**Source commits:** `462bce1f` (`group-rules-pro.js`), `4b649102` (`group-rule-pro-editor.js`).

Converted ten plugin-owned event handlers:

- [x] Dismiss a group-rule status message.
- [x] Navigate to the first page.
- [x] Navigate to the previous page.
- [x] Navigate to the next page.
- [x] Navigate to the last page.
- [x] Navigate to a selected pagination page.
- [x] Update the group-rule preview when the rule name changes (input/change/keyup).
- [x] Refresh visibility and preview when the condition type changes.
- [x] Refresh visibility and preview when the operator changes.
- [x] Select a target customer group from the group-option grid.

The editor uses its own `AbortController` and aborts old native listeners before rebinding. Existing jQuery handlers for the remaining editor controls are unchanged.

**Validation status:** Source and documentation commits are recorded. CI status has not yet been confirmed. Local editor acceptance has not been run.


## 153. Group Rule Pro Editor — condition inputs, save and feedback (2026-12-12)

**Source commit:** `2e2afbe546930dcfab429f3515d96d1853adbc4c`.

Converted ten event handlers in `modules/group-rules/admin/assets/js/group-rule-pro-editor.js`:

- [x] Refresh preview when rolling-day input changes (input/change/keyup).
- [x] Refresh preview when threshold fields change (input/change/keyup).
- [x] Update source-group selection when radios/checkboxes change.
- [x] Submit the group-rule editor form.
- [x] Save from the top save button while retaining native form validation.
- [x] Cancel group-rule editing.
- [x] Dismiss the editor status message.
- [x] Open the affected-customers information.
- [x] Update the gold-border state for the rule-name field.
- [x] Update the gold-border state for condition controls already present at initialization.

Separate AbortControllers manage editor-form listeners and gold-border listeners. The delegated jQuery gold-border listener remains for dynamically added condition controls.

**Validation status:** Source and documentation commits are recorded. CI status has not yet been confirmed. Local editor acceptance has not been run.


## 154. Dynamic Rule Pro Editor — payment, tax and condition controls (2026-12-12)

**Source commit:** `56a492ef118fc766341debfedfbf8db79952ad61`.

Converted ten event handlers in `modules/dynamic-rules/admin/assets/js/dynamic-rule-pro-editor.js`:

- [x] Refresh the preview when payment amount/percentage changes.
- [x] Select a payment discount/surcharge action.
- [x] Refresh validation and preview when the payment-method name changes.
- [x] Refresh preview when the tax shipping-rate value changes.
- [x] Refresh validation and preview when the tax name changes.
- [x] Refresh preview when taxable status changes.
- [x] Update hidden condition data when condition fields change.
- [x] Add a dynamic-rule condition.
- [x] Submit the dynamic-rule form.
- [x] Save from the top save button.

The payment discount/surcharge action now dispatches a bubbling native `change` event to its hidden select. Existing jQuery listeners on that select continue to receive the event. The editor's AbortController still owns listener cleanup on reinitialization.

**Validation status:** Source and documentation commits are recorded. CI status has not yet been confirmed. Local editor acceptance has not been run.


## 155. Dynamic Rule Pro Editor — tax options and card controls (2026-12-12)

**Source commit:** `a0d0b27d7cec1aaf6209e51c0e4bc7dfbcec4e7d`.

Converted ten event handlers in `modules/dynamic-rules/admin/assets/js/dynamic-rule-pro-editor.js`:

- [x] Refresh preview when payment-method min/max changes.
- [x] Refresh preview when quantity/value selection changes.
- [x] Refresh preview when the rule's required condition changes.
- [x] Show/hide tax shipping controls when the tax-display option changes.
- [x] Show/hide shipping-rate controls when tax shipping changes.
- [x] Refresh preview while the "how much" value is edited (input/change/keyup).
- [x] Toggle a checkbox by clicking its enclosing toggle group.
- [x] Cancel dynamic-rule editing.
- [x] Dismiss the editor message.
- [x] Open the affected-customers information.

The toggle-group handler now dispatches a bubbling native `change` event after changing the checkbox, preserving notifications to the native editor listener and external jQuery listeners.

**Validation status:** Source and documentation commits are recorded. CI status has not yet been confirmed. Local editor acceptance has not been run.


## 156. Dynamic Rule Pro Editor — countries, cards and repeatable rows (2026-12-12)

**Source commits:** `f5ba79ea` (native event migration), `459def45` (remove obsolete references).

Converted ten event handlers in `modules/dynamic-rules/admin/assets/js/dynamic-rule-pro-editor.js`:

- [x] Select all EU countries.
- [x] Select all non-EU countries.
- [x] Keep Tags and Brands search modes mutually exclusive.
- [x] Expand/collapse a rule card from its toggle button.
- [x] Expand/collapse a rule card from its header.
- [x] Add a price-tier row.
- [x] Remove a price-tier row.
- [x] Refresh the preview when price-tier values change.
- [x] Add an information-table row.
- [x] Remove an information-table row.

Separate AbortControllers own search-mode, card, price-tier and information-table listeners. Existing Select2 country updates still use jQuery `change` notifications; dynamic row controls remain delegated. The Tags/Brands confirmation cancellation retains default prevention and propagation stopping.

**Validation status:** Source and documentation commits are recorded. CI status has not yet been confirmed. Local editor acceptance has not been run.


## 157. CRM and rule editors — remaining modal, save and dynamic controls (2026-12-12)

**Source commits:**
- `2e101ff5` — customer-pricing bulk save, tier input and product modal.
- `eb036b8d` — Early Access admin navigation interception.
- `d87acbb5` — dynamic gold-border updates for Group Rule conditions.
- `8113ac97` — Dynamic Rule bottom save, search-type filters and new-condition buttons.

Converted ten plugin-owned event handlers across four module scripts:

- [x] Update customer-price tier controls while typing.
- [x] Save all customer prices in the CRM table.
- [x] Save all customer prices in the product modal.
- [x] Open the product's customer-pricing modal.
- [x] Intercept legacy/new admin-menu navigation for Group Rules and Dynamic Rules.
- [x] Update gold-border state for dynamically added Group Rule conditions.
- [x] Save a Dynamic Rule from the bottom save button.
- [x] Refresh content search when search-type filters change.
- [x] Remove a dynamically created Dynamic Rule condition.
- [x] Add another Dynamic Rule condition from the first condition row.

Early Access now uses native delegated navigation interception with the same redirect and cancellation behavior. Group Rule gold-border listeners share the existing AbortController. New Dynamic Rule condition rows bind native click handlers directly to their own controls; Select2 lifecycle events remain jQuery-based.

**Validation status:** Source and documentation commits are recorded. CI status has not yet been confirmed. Local module acceptance has not been run.


## 158. Dynamic Rule Pro Editor — custom rule-type dropdown (2026-12-12)

**Source commits:** `d1fb875f` (native dropdown events), `5939d5c8` (cleanup when leaving the editor).

Converted ten event handlers in `modules/dynamic-rules/admin/assets/js/dynamic-rule-pro-editor.js`:

- [x] Refresh the editor when the selected rule type changes.
- [x] Open/close the custom rule-type dropdown.
- [x] Select a rule type from the dropdown.
- [x] Filter options while typing.
- [x] Handle Escape/Enter in the search input.
- [x] Keep search-input clicks from closing the dropdown.
- [x] Close the dropdown when clicking outside.
- [x] Open the dropdown with Enter/Space from the button.
- [x] Select an option with Enter.
- [x] Reposition the dropdown on window scroll/resize.

Selection now dispatches a bubbling native `change` event to the original select, and clearing search dispatches a native `input` event. Existing jQuery listeners on the select still receive the change. An AbortController owns the dropdown listeners; it is retained when the dropdown is already initialized and aborted when the editor select is removed.

**Validation status:** Source and documentation commits are recorded. CI status has not yet been confirmed. Local custom-dropdown acceptance has not been run.


## 159. Dynamic Rule Pro Editor — rule selectors, condition fields and help tips (2026-12-12)

**Source commits:** `84a087f2` (`dynamic-rule-pro-editor.js`), `b10186e4` (`group-rules-pro.js` cleanup).

Converted nine plugin-owned event handlers and removed one no-op handler:

- [x] Refresh editor state when Applies To changes.
- [x] Refresh preview when the customer-group selector changes.
- [x] Refresh preview when currency changes.
- [x] Refresh preview when payment method changes.
- [x] Refresh preview when shipping method changes.
- [x] Update hidden condition data from newly created condition fields.
- [x] Update hidden condition data from the second condition-row creation path.
- [x] Show a rule-type help tip on mouseenter.
- [x] Hide the help tip on mouseleave.
- [x] Remove the empty create-first-rule click handler; the control is an ordinary navigation link.

The migrated selectors are standard controls, not Select2 fields; Select2-specific change and lifecycle handlers remain untouched. Newly created condition controls now use native direct listeners, and the unused Group Rules handler was removed rather than replaced with another no-op listener.

**Validation status:** Source and documentation commits are recorded. CI status has not yet been confirmed. Local editor acceptance has not been run.


## 160. Dynamic Rule Pro Editor — final generated-condition listener (2026-12-12)

**Source commit:** `55e8909169e61c3c9bd7e8cd8fdf6fd79791bb70`.

Converted the final plugin-owned direct click handler for removing a generated Dynamic Rule condition row to a native listener attached to the newly created button. Row removal and hidden-condition serialization are unchanged.

The remaining jQuery event registrations in the reviewed editor scripts are retained where they are tied to Select2 custom events, WordPress/WooCommerce lifecycle events, or shared jQuery custom events. No conversion is made where native listeners would miss jQuery-only events.

**Validation status:** Source and documentation commits are recorded. CI status has not yet been confirmed. Local editor acceptance has not been run.


## 161. Admin global JavaScript — status switches and bulk-list selection (2026-12-12)

**Source commits:** `d881e1e1` (event migration), `8b232f57` (native checkbox dispatch cleanup).

Converted ten event handlers in `admin/assets/js/adminglobal.js`:

- [x] Disable AJAX admin loading from the recovery overlay.
- [x] Apply hover styling to the recovery-overlay disable button (mouseenter/mouseleave).
- [x] Apply hover styling to recovery-overlay links (mouseenter/mouseleave).
- [x] Mark group payment/shipping settings as changed when method checkboxes change.
- [x] Update registration-field status and persist changes when status switches change.
- [x] Persist required-field status when its switch changes.
- [x] Synchronize the bulk-select button when the WordPress list header/footer checkbox changes.
- [x] Update selected-row styling and bulk-toolbar state when a plugin row checkbox changes.

Bulk checkbox updates now dispatch bubbling native `change` events, and bulk status operations use native checkbox `.click()`. This keeps the migrated listeners active while still notifying jQuery listeners attached by WordPress or third-party code.

**Validation status:** Source and documentation commits are recorded. CI status has not yet been confirmed. Local admin acceptance has not been run.


## 162. Admin JavaScript — mutation observer and native setting notifications (2026-12-12)

**Source commits:**
- `04785636` — replace deprecated offer-row `DOMNodeInserted` with a scoped `MutationObserver`, and migrate the registration-role selector.
- `f484c6f5` — migrate email checkbox synchronization, media-field change notifications and the initial settings-tab click.
- `10b67038` — guard the email-title checkbox dispatch when the control is absent.

Converted ten event/notification paths:

- [x] Observe inserted offer rows with `MutationObserver` and reinitialize their product selectors.
- [x] Update registration-field role options with a native change listener.
- [x] Synchronize email-title and email-panel checkboxes with native change listeners.
- [x] Dispatch a bubbling native change event when the email-title toggle changes.
- [x] Dispatch native change events after choosing the white-label logo or icon.
- [x] Dispatch native change events after choosing the offers logo or image.
- [x] Switch to the main settings tab using native click dispatch.

The MutationObserver disconnects before reinitialization and watches only for newly inserted offer-row markers. WordPress Media Backbone `frame.on('select')` handlers remain unchanged. Native change events still bubble through jQuery listeners attached to the settings controls.

**Validation status:** Source and documentation commits are recorded. CI status has not yet been confirmed. Local WordPress admin acceptance has not been run.


## 163. Admin global JavaScript — delegated helper scope correction (2026-12-12)

**Source commit:** `3f1ba092714665d412fcd0b5d43b59af2c8c2f98`.

Moved `addNativeDelegatedHandler()` from the local scope of `initialize_elements()` to the shared `document.ready` scope. The helper is used by reports, product tools, registration screens, rule editors and list controls that initialize outside `initialize_elements()`.

The runtime smoke test caught this scope mismatch in Dashboard and Reports. The correction makes the helper available to all migrated admin-page initializers. The new commit's static and WordPress/WooCommerce runtime workflows are running; results are not yet final.

**Validation status:** Awaiting CI results for commit `3f1ba092`.


## 228. Quote request with attachments — recover after quote submission failure (2026-12-14)

**Source commit:** `ef8d958f6d220c1ea5d074e28209ff1148d502f8`.
**Test commit:** `093415fca07852183cb268aa2ef3f70c494354d2`.
**Test file:** `tests/js/public-quote-request-failure.test.js`.

The attachment upload already handled rejected upload requests, but the subsequent AJAX request that creates the quote conversation was started without returning or catching its promise. A network error or non-2xx response at that stage therefore left the quote button in its loading/disabled state and could produce an unhandled rejection.

Added a catch to that second request. On failure it now restores the quote button and displays the localized `quote_request_failed` message. The upload request's existing error handling and successful redirect/reload behavior are unchanged.

Added a regression assertion that the post-upload quote submission chain has its own failure recovery.

**Validation status:** Static checks #2033 passed on PHP 8.2, 8.3, 8.4 and 8.5. Production build #25 passed. Runtime smoke test #910 passed on PHP 8.2 and 8.5. Local acceptance has not been run.


## 229. Cream bulk-order pagination — restore previous page after request failure (2026-12-14)

**Source commit:** `170c4f0ccf9d700e275a0a7f9a1ea55cd56bf012`.
**Test commit:** `37e10ddf7ef4a4e73b0fe60ccd1ad1b669116b00`.
**Test file:** `tests/js/public-cream-pagination-failure.test.js`.

The Cream bulk-order pagination handler replaced the current product list with a loader before requesting the next page. The request chain had no failure handler, so a network error or non-2xx response could leave the loader visible and hide the previously rendered page.

The handler now snapshots the current page HTML before showing the loader. On request failure it logs a warning and restores the snapshot only when the content container is still connected to the document. Successful pagination behavior is unchanged.

Added a regression test for snapshot-before-loader and guarded restoration.

**Validation status:** Static checks #2037 passed on PHP 8.2, 8.3, 8.4 and 8.5. Production build #26 passed. Runtime smoke test #911: PHP 8.2 passed; PHP 8.5 failed in an unrelated Group Rules browser test (`tests/browser/group-rules.spec.cjs`, search-response timeout). 34 of 35 browser tests passed. The failure is outside the pagination code changed here; investigate the existing Group Rules test separately. Local acceptance has not been run.

## 230. Bulk-order mass add — restore loader after stock lookup failure (2026-12-14)

**Source commit:** `2a2b67cc8d4e43a6b08acd7411d2ffd288a30663`.
**Test commit:** `2b8673fc6f482728e776ee3fc60657f492f7cb0d`.
**Test file:** `tests/js/public-bulk-order-stock-lookup-failure.test.js`.

The bulk-order “add selected” flow displayed a loading icon before requesting the available stock quantities. If that first request failed, the promise chain had no failure handler and the loading icon remained visible.

Added a catch to the stock-lookup request chain. On failure it logs a warning, restores the normal add-selected icon and hides the loader. The separate request that actually adds products already has its own recovery and remains unchanged.

**Validation status:** Static checks #2040 passed on PHP 8.2, 8.3, 8.4 and 8.5. Production build #27 passed. Runtime smoke test #912: PHP 8.2 passed; PHP 8.5 failed in two unrelated existing browser tests (`tests/browser/dynamic-rules.spec.cjs`, login navigation/form-state) and completed the remaining 33 of 35 tests. No failure points to the bulk-order stock lookup change; investigate browser-suite state isolation separately. Local acceptance has not been run.

## 231. Single bulk-order add — restore button after stock lookup failure (2026-12-14)

**Source commit:** `56fd2f3362585842a98ac4b816bdcbbb3cd4aba8`.
**Test commit:** `5bd51c3be79102dc69b0e39ea197abb82c56f44a`.
**Test file:** `tests/js/public-single-bulk-order-stock-lookup-failure.test.js`.

The single-product bulk-order add handler replaced the button content with a loader before checking available stock. Its request catch only logged the error, leaving the button stuck on the loader after a network or HTTP failure.

The handler now snapshots the original button content before showing the loader. If stock lookup fails, it restores that content only while the original button remains connected to the document. The successful stock-check and add-to-cart paths are unchanged.

**Validation status:** Static checks #2045 passed on PHP 8.2, 8.3, 8.4 and 8.5. Runtime smoke test #913 passed on PHP 8.2 and 8.5. Production build #28 passed and regenerated `public.min.js`. Local acceptance has not been run.


## 232. Public account and purchase-list actions — restore controls after request failures (2026-12-14)

**Source commit:** `3e45a574c748619f9e771537a4ad3834a3a2768f`.
**Regression test commit:** `d361a59c05a190a0ccd7a692a3e65d454dce56f0`.
**Test file:** `tests/js/public-action-button-failure-recovery.test.js`.
**Production bundle:** Build #29 succeeded and regenerated `public.min.js`.

Covered eight public actions whose failure handlers previously logged an error without consistently restoring the control needed for retry:

1. Sending a message in an existing conversation — restore the original button markup.
2. Starting a new conversation — restore the original button markup and scope the loader to the clicked button.
3. Adding an offer to the cart — restore the original offer button markup.
4. Deleting a subaccount — restore the original delete button markup and scope the loader to that button.
5. Deleting a purchase list — replace the loader with the original icon.
6. Updating a purchase list — replace the loader with the original icon.
7. Logging in as a subaccount — restore the button's previous disabled state.
8. Saving the current cart as a purchase list — prevent duplicate submissions while pending and restore the previous disabled state on failure.

DOM restoration is guarded by the original control's connection state so a failed request does not write into a detached/replaced element. Successful navigation and server request payloads remain unchanged.

**Validation status:** Static checks #2052 passed on PHP 8.2, 8.3, 8.4 and 8.5; all 123 JavaScript regression tests passed, including the eight new recovery tests. Production build #30 passed and regenerated `public.min.js`. Runtime smoke test #915 is still running on PHP 8.2 and 8.5. Local Herd acceptance has not been run.


## 233. Public order/account actions — duplicate-request guards and retry recovery (2026-12-14)

**Source commits:** `475d0ccef67343cee29faf4f60badf5f099eb300`, `679084bbbb3ae559f80f12945400ebe187c746e3`, `0ad9aef89582546deca9f875e4bb836212d439dc`.
**Regression tests:** `bd25c0777b73a667761ead5d558673459109ea25`; compatibility fixtures updated in `f2fe01eed92bcc34b6bbec22cceb60ccf979f661`.
**Test file:** `tests/js/public-order-account-retry-guards.test.js`.

Eight public action flows were hardened:

1. Subaccount creation — scope the loader and restoration to the clicked button; suppress duplicate submissions.
2. Order approval — disable while pending and restore its previous state after a failed request.
3. Order rejection/cancellation — same pending guard and failure recovery.
4. Return to agent — prevent duplicate requests and restore the button after failure.
5. Classic bulk-order add-to-cart — scope the loader/success state to the clicked form and restore its original markup on failure.
6. Subaccount update — prevent duplicate requests and clear the pending marker when restoring the button after failure.
7. Product-page add-to-list — ignore repeated clicks while the request button is disabled.
8. Purchase-list deletion — prevent duplicate requests, retain confirmation cancellation behavior, and clear the pending marker after a failed request.

The purchase-list deletion recovery also clears the pending marker independently of whether an icon was present, avoiding a permanently locked button.

**Validation status:** Static checks #2058 passed on PHP 8.2, 8.3, 8.4 and 8.5. All 131 JavaScript regression tests passed, including the eight new tests. Production build #33 passed and regenerated `public.min.js`. Runtime smoke test #918: PHP 8.5 passed; PHP 8.2 failed one existing browser test in `tests/browser/group-rules.spec.cjs` (`Group Rules list aborts page handlers and timers when AJAX navigation leaves the list`): a delayed callback from the previous Group Rules page ran after navigation. The other 34 of 35 browser tests passed, and all Dynamic Rules HTTP actions plus the WooCommerce-dependency checks passed. The failed test is in Group Rules, not in the public order/account handlers changed in this batch. Investigate this existing Group Rules lifecycle test separately. Local Herd acceptance has not been run.


## 234. Public bulk-order and purchase-list actions — duplicate guards and retry recovery (2026-12-14)

**Source commits:** `319a6debbd5964fcb07137bda51d37d03e1a90cb`, `539ea541970d0ea8d0d7573d5b0c17e58ccd7f69`, `0425e890db4a23a0b8e268fc529beb62a4209ea2`, `81db648f60cd98864cd9c7e2a581bdf033aa00dc`.
**Regression test commits:** `50e0e46278c04092f5cfc250bf91b5285140ec63`, `32d927a3add7bfcc46bd9f7f1865ae230160b5b0`, `bc94ce1881e7bfc3df1c02295cdc4f8325839ec0`.
**Test file:** `tests/js/public-order-account-retry-guards.test.js`.

Eight public action paths were hardened:

1. Subaccount deletion — prevent duplicate requests and clear the pending marker after a failed request so the action can be retried.
2. Classic bulk-order list saving — prevent duplicate submissions and restore the original button markup and pending state after success or failure.
3. Purchase-list update — prevent a second update while the first request is pending.
4. Cream multi-add — prevent repeated clicks while stock lookup and cart submission are in progress; release the guard on stock-lookup failure, cart failure, and success.
5. Single bulk-order add — prevent duplicate clicks across stock lookup and cart submission; release the guard after stock outcomes, success, or failure. Keep the button locked while the shared cart queue is still occupied.
6. Cream pagination — prevent duplicate page requests, release the guard after success/empty results/failure, and render the empty-result state instead of leaving the loader visible.
7. Product-page add-to-purchase-list — track the in-flight request explicitly and release the marker after success or failure.
8. Purchase-list initial price/stock batch lookup — catch network and non-2xx failures rather than leaving an unhandled promise rejection.

**Validation status:** Static checks passed on PHP 8.2, 8.3, 8.4 and 8.5 (all 4 jobs successful); the PHP validation suite executed 99 tests with 0 failures, and all 139 JavaScript tests passed, including the eight new regression tests. Production JavaScript build passed and regenerated `public.min.js`. WordPress/WooCommerce runtime smoke tests #49367166194 passed on PHP 8.2 and PHP 8.5. Plugin installation, runtime smoke tests, Dynamic Rules browser acceptance, CRM Hub browser acceptance, and remaining HTTP/reactivation/no-WooCommerce checks passed on both PHP versions. The earlier static failures were test assertion mismatches; the test boundaries and expected pending guard were corrected before the successful static run. Local Herd acceptance has not been run.


## 235. Cream bulk-order multi-add — validate stock results and release auto-pagination waiters (2026-12-14)

**Source commits:** `2bff74d09cc4e4c5054d86ed73a7fa326139f638`, `3f57c1054254696297e4dc1f00b8548d1e362873`.
**Regression test commits:** `3582350c28d8055e917a0b925d0fa57989bef90b`, `9e4729174f628c618898594dc2e7b0798b81e0cd` (corrected assertion).
**Test file:** `tests/js/public-bulk-order-multi-add-outcomes.test.js`.

Hardened the Cream bulk-order multi-add flow around changing stock and automatic pagination:

1. An empty addable selection now releases the automatic-pagination waiter asynchronously, so the listener can attach before the completion event fires.
2. The stock response must contain a valid object map; missing, array-shaped or otherwise invalid maps fail through the existing recovery path.
3. Every requested product must be present in the response with a finite numeric quantity; incomplete server responses no longer fall through as an undefined stock value.
4. Only products that actually pass stock eligibility are included in the bulk cart payload. Non-addable products are not serialized as `null`.
5. When no selected product remains addable, the cart request is skipped, the loader and pending marker are restored, and pagination receives a completion event.
6. The original clicked Add Selected button is passed through the cart request and its pending marker is cleared on the same element after success/failure, rather than looking up a potentially replaced global button.
7. Invalid quantity/attribute state releases the one-shot pagination waiter with a failure outcome without advancing the page.
8. Stock lookup and cart submission failures also release the waiter with a failure outcome; automatic pagination now advances only after a successful multi-add completion.

**Validation status:** Static checks passed on PHP 8.2, 8.3, 8.4 and 8.5 (all 4 jobs successful). The PHP validation suite executed 99 tests with 0 failures; all 151 JavaScript tests passed, including the new multi-add outcome tests. Production JavaScript build passed for source commit `3f57c105` and regenerated `public.min.js`. WordPress/WooCommerce runtime smoke test #49369245858 passed on PHP 8.2 and 8.5. Plugin installation, browser acceptance, Dynamic Rules HTTP actions, Price Storage with MyISAM postmeta, MCP Adapter HTTP transport, reactivation and activation without WooCommerce all passed on both PHP versions. The first static run exposed one overly narrow test regex; the assertion was corrected in test commit `9e472917`, and the next static run passed. Local Herd acceptance has not been run.


## 236. Admin global AJAX — recover navigation, CRM panel, module loading and Reports failures (2026-12-14)

**Source commits:** `e5cbc59f0a954bd94a2eebce6491e31dd574c30b`, `429c6da5bbe3ddc3963fa194b115e380e98f3a24`.
**Regression test commit:** `84a29fec5b7aeae65e33b5ab9a0c465e3f160277`.
**Test file:** `tests/js/admin-global-ajax-failure-recovery.test.js`.

Eight administrative AJAX paths now handle request failures without leaving stale loading UI or silently presenting an incomplete operation:

1. AJAX page navigation — ignore failures from superseded requests, clear page-specific timers, remove the overlay and reveal the previously rendered page.
2. CRM panel — replace the loading state with an error message when the request fails, but only update the same SweetAlert popup that initiated the request.
3. Group Rules Pro main script — clear the loading flag and report the load failure while its page container is still active.
4. Group Rule Pro editor script — report a failed editor script request while the editor remains open.
5. Dynamic Rules Pro main script — clear the loading flag and report the load failure while its page container is active.
6. Dynamic Rule Pro editor script — report a failed editor script request while the editor remains open.
7. Early Access script — clear the loading flag and report a failed module request while the feature page remains active.
8. Reports data request — clear the stored request reference after failure and ignore aborted/stale responses after a filter change or page navigation.

Added a shared administrative request-error reporter for module loading and request diagnostics. CRM modal failures use a popup-instance guard so a late response cannot overwrite a different dialog.

**Validation status:** Static checks passed on PHP 8.2, 8.3, 8.4 and 8.5; 99 PHP validation tests and all 159 JavaScript regression tests passed. Runtime smoke test #49372069311 passed on PHP 8.5. On PHP 8.2, WordPress/WooCommerce and HTTP smoke checks passed, but one of 35 browser tests failed in a test-login helper: the login field contained the configured password value while the test expected `admin`; the other 34 browser tests passed. This is a test-fixture/login-field failure, not a reported plugin assertion failure. The repeat runtime run #49373276936 passed on both PHP 8.2 and PHP 8.5. The initial PHP 8.2 browser-login mismatch did not reproduce in the repeat run. Local Herd acceptance has not been run.


## 237. Admin global AJAX — shared request-error handling and settings recovery (2026-12-14)

**Source commits:** `59ec066fd7ab6769d1e5f16105a34f21f1995de6`, `1ef14c721136467fb81454e3d45ed0c311d72509`, `d7ca331e9fbdff017af0002a5a8dc9ac5d53aa3a`.
**Regression test commit:** `fea0fabdf24e99e3657a28fc5c64360586665bc6`.
**Test file:** `tests/js/admin-global-ajax-failure-recovery.test.js`.

Added the previously referenced but missing `showB2BKingAdminRequestError()` helper. It uses localized error text, avoids exposing raw transport/server details, and falls back to a WordPress admin notice if SweetAlert is unavailable.

Seven request paths now report recoverable failures through that helper:

1. WordPress inline-edit admin script loading.
2. WordPress common admin script loading.
3. Cache clearing.
4. B2C special-group settings save.
5. Logged-out special-group settings save.
6. Bulk user-to-group assignment.
7. Bulk category assignment.

The five `$.post()` failure chains were corrected and then checked by the repository-wide JavaScript parser.

**Validation status:** Static checks #49373277383 passed on PHP 8.2, 8.3, 8.4 and 8.5. The PHP validation suite executed 99 tests with 0 failures; all 165 JavaScript regression tests passed. JavaScript/JSX syntax and tracked JSON validation passed. Runtime smoke test #49373276936 passed on both PHP 8.2 and PHP 8.5, including browser acceptance. Local Herd acceptance has not been run.


## 238. Admin global AJAX — registration, subaccount and variation actions (2026-12-14)

**Source commit:** `3812c6c9bbd58333f8111aff4f74878fe2076b1b`.
**Regression test commit:** `7d2d7744e7d7e55077479d1bcde83b608a621019`.
**Test file:** `tests/js/admin-global-ajax-failure-recovery.test.js`.

Added failure recovery to eight administrative actions:

1. Approve a pending registration.
2. Reject a pending registration.
3. Deactivate a user.
4. Download a protected registration attachment.
5. Convert accounts to subaccounts in bulk.
6. Restore subaccounts as regular accounts in bulk.
7. Apply a bulk variation-price update.
8. Toggle whether a registration field is required — on request failure, restore both the checkbox state and its preview marker to the previous value.

**Validation status:** Static checks #49373607152 passed on PHP 8.2, 8.3, 8.4 and 8.5. The PHP validation suite executed 99 tests with 0 failures; all 170 JavaScript regression tests passed. JavaScript/JSX syntax, tracked JSON validation and production-bundle verification passed. The runtime run #49373276936 was triggered before this source commit and therefore does not validate these eight additional paths. Local Herd acceptance has not been run.


## 239. Admin registration fields — restore optimistic UI and report save failures (2026-12-14)

**Source commit:** `b11d898a87ca956c66c2c9f288fdf48aa873170e`.
**Regression test commit:** `faeb277e56b48922bca230528cbf732454f09aa6`.
**Test file:** `tests/js/admin-global-ajax-failure-recovery.test.js`.

Eight registration-field and admin preferences paths now recover from failed requests:

1. Registration data update — report transport failures and remove the diagnostic log that printed submitted custom-field values.
2. Registration field enable/disable — restore the previous checkbox, row opacity and status label when saving fails.
3. Dynamic Rules cache refresh after a successful field status update — report the separate cache invalidation failure.
4. Registration field placeholder save — restore the old preview placeholder and reopen the editor with the user's edited text preserved.
5. Registration field role save — restore the previous role label and keep the selector available for retry.
6. Registration field label save — restore the old label preview and preserve the attempted text in the editor.
7. Registration field duplication — report a failed duplication request rather than silently doing nothing.
8. Posts-per-page preference save — report failures instead of leaving the selected preference apparently applied.

**Validation status:** The combined static run #49374979029, which contains this batch and the next batch, passed on PHP 8.2, 8.3, 8.4 and 8.5. All 186 JavaScript regression tests and 99 PHP validation tests passed; JS/JSX syntax, JSON validation and production-bundle verification passed. Runtime smoke test #49374422970 passed on both PHP 8.2 and PHP 8.5, including browser acceptance. Local Herd acceptance has not been run.


## 240. Admin global AJAX — page reload, offer email, dashboard and order customer (2026-12-14)

**Source commit:** `996ad1a3e0e86f90d0b5217b6707b9a4a863b30e`.
**Regression test commit:** `7163b182fca7a2e8456e5ed27eedcca91fa5f826`.
**Test file:** `tests/js/admin-global-ajax-failure-recovery.test.js`.

Eight admin paths now surface request failures and/or restore the prior UI state:

1. AJAX page reload — remove the blocking overlay and display an error while retaining the previously rendered page.
2. Send offer email with generated PDF — report a failed email request.
3. Send offer email without PDF — report a failed email request.
4. Refresh dashboard data — report request failure instead of silently leaving stale dashboard data.
5. Change the customer on a backend WooCommerce order — report a failed save; remove the console logging of customer identifiers.
6. Synchronize the existing order customer on page load — report a failed sync.
7. Confirm switching Tags/Brands — restore both checkboxes to their previous states when the save fails.
8. Save Tags/Brands without a conflicting option — likewise restore the prior checkbox states on failure.

**Validation status:** Static run #49374979029 passed on PHP 8.2, 8.3, 8.4 and 8.5: 99 PHP validation tests and all 186 JavaScript regression tests passed, with JS/JSX syntax, tracked JSON and production-bundle checks successful. Runtime run #49374978996 passed on PHP 8.2. On PHP 8.5, 34 of 35 browser tests passed; `tests/browser/dynamic-rules.spec.cjs:496` timed out waiting for the expected AJAX search response after the updated rule name was entered. The failure is in the Dynamic Rules browser test path; it has not been established as an unrelated flake. Local Herd acceptance has not been run.


## 241. Admin Select2 — recover remote user, content and product search failures (2026-12-14)

**Source commit:** `2aecfa58f3296e2a5256e5ac5c9a61f88562e5fb`.
**Regression test commit:** `9b23e8dabfbbadbac6b553687e454ccdb2c83cd1`.
**Test file:** `tests/js/admin-global-ajax-failure-recovery.test.js`.

Added a shared Select2 AJAX transport that preserves the original success and failure callbacks and returns the original abortable jqXHR. It suppresses notifications for deliberate request aborts, while real network failures are shown through the shared admin error helper.

Applied the transport to four search paths:

1. Product Category Visibility and subaccount-transfer user dropdowns.
2. Dynamic Rules user selector.
3. Dynamic Rules product/category/tag/brand content selector.
4. Offer product selector.

**Validation status:** Static run #49375662825 passed on PHP 8.2, 8.3, 8.4 and 8.5. All 194 JavaScript regression tests and 99 PHP validation tests passed; repository-wide JS/JSX syntax, tracked JSON and production-bundle checks passed. Runtime smoke test #49375662787 passed on PHP 8.2 and PHP 8.5, including browser acceptance. Local Herd acceptance has not been run.


## 242. Admin recovery controls — disable-AJAX setting and offer product prepopulation (2026-12-14)

**Source commits:** `2afa054e6ce5e00060d52df2f7d39aab28e2b007`, `002f9ea2bd59e7e08348c29ff761e801f511cdff`, `80bc9d3f6be3eec547014d1e1ba84e44ce491382`, `a1dae8f4c1f2b153ace9c801c4869934acf287b7`.
**Regression test commits:** `a58c3e6ee2b9e34a5caa440bb3247946f35d3147`, `08141936a68c9cb6cf00ed95fddbb88ebe627c43`, `4b1540a24a956fe513b5794d319cec62a62b9cd8`, `473ca8494ce4ed11f93ca51df6f186102e8bfe70`.
**Test file:** `tests/js/admin-global-ajax-failure-recovery.test.js`.

1. The disable-AJAX recovery button now restores its original label and becomes enabled again if saving the setting fails; duplicate clicks are blocked while the request is pending.
2. Offer product exact-ID prepopulation reports genuine lookup failures.
3. Deliberately aborted lookups do not display an error.
4. A late failure is ignored if the selector was removed or the stored product value changed while the lookup was in flight.

**Validation status:** Static run #49377381893 passed on PHP 8.2, 8.3, 8.4 and 8.5. All 199 JavaScript regression tests and 99 PHP validation tests passed; JS/JSX syntax, tracked JSON and production-bundle checks passed. Runtime run #49376180550 passed on both PHP 8.2 and PHP 8.5, including all WordPress/WooCommerce, HTTP, browser and teardown steps. Local Herd acceptance has not been run.


## 243. Admin sortable ordering — roll back the visual row order when persistence fails (2026-12-14)

**Source commit:** `0f81273eb9931d9e0caa07b006998ee14d2d3f5c`.
**Regression test commit:** `90fb7281a910bdb7b9e3475098e895458fef1a53`.
**Test file:** `tests/js/admin-global-ajax-failure-recovery.test.js`.

The sortable lists for custom fields, quote fields and custom roles now snapshot their original row elements at drag start. A successful save releases the snapshot. If the AJAX save fails, the original row elements are put back in their previous order and the admin error helper displays a recoverable message. This prevents the page from showing a newly arranged order that the server did not persist.

**Validation status:** Static run #49378084631 passed on PHP 8.2, 8.3, 8.4 and 8.5. All 202 JavaScript regression tests and 99 PHP validation tests passed; JS/JSX syntax, tracked JSON and production-bundle checks passed. Runtime run #49378084709 passed on both PHP 8.2 and PHP 8.5, including WordPress/WooCommerce runtime smoke tests, browser acceptance, HTTP checks, and activation/deactivation checks. Local Herd acceptance has not been run.

## 244. Checkout VAT safety and Dynamic Rules settings recovery (2026-12-15)

**Source commits:** `ac135aa28ee1a45230e87a12248bcd0f5fd7dd48`, `a83668218eaf21cefb6e731296f2dc7daa517e7b`.
**Regression-test commits:** `436ecc169e08ec469a0e1edbdb70395c7c26c2a1`, `622414f4eb8c70374997fd354cf2edfb52e1f944`.
**Production bundle commit:** `35afef921fec01cd8181323e0469100d793079ee`.

1. The WooCommerce `updated_checkout` VAT visibility handler now safely normalizes missing or null VAT-country and billing-country values before checking eligibility. An absent VAT-country field preserves the existing visibility state; a configured field with a missing billing country hides VAT instead of throwing a JavaScript error. The jQuery WooCommerce custom event remains in place.
2. Dynamic Rules Tags/Brands setting failures now ignore deliberately aborted requests and detached checkbox elements. Real failures restore both previous checkbox states and use the shared admin request-error notification.
3. Updated the related regression tests to use the actual source-section marker and the shared error-notification helper. Added four focused tests for missing/null and eligible/ineligible checkout VAT values.

**Validation status:** Static run #49455381758 passed on PHP 8.2, 8.3, 8.4 and 8.5. All 210 JavaScript regression tests passed; PHP syntax, standalone PHP validation, JavaScript/JSX syntax, tracked JSON validation and production-bundle verification passed. Runtime smoke test #49455372630 passed on both PHP 8.2 and PHP 8.5, including WordPress/WooCommerce smoke tests, Dynamic Rules browser acceptance, HTTP checks, MyISAM price-storage checks, MCP Adapter transport tests, and activation/deactivation checks. Local Herd acceptance has not been run.

## 245. Variation quantity constraints — fractional steps and safe bounds (2026-12-15)

**Source commit:** `08d0d233c4353a6d3eb174a590f967c2fe383ca1`.
**Regression-test commits:** `400d33c2e11c5b712b916c985b789b2ef7d788fb`, `6f002793e9a8913990588fb862b931ff36ed060b`.
**Test file:** `tests/js/public-variation-quantity-steps.test.js`.
**Production build:** workflow run #49459383844 passed.

The WooCommerce `show_variation` quantity handler now uses the shared quantity utilities to parse localized/fractional values and align the current quantity to the variation's minimum and step. It checks the rounded-up value against the maximum, falls back to the last valid lower step when necessary, and normalizes missing or invalid constraints without mutating WooCommerce's variation object. The handler now applies step/min/max/value first and emits one `change` event after all constraints are ready.

**Validation status:** Static run #49459420644 passed on PHP 8.2, 8.3, 8.4 and 8.5. All 215 JavaScript regression tests passed; PHP syntax, standalone PHP validation, JavaScript/JSX syntax, tracked JSON validation and production-bundle verification passed. Runtime smoke test #49459383943 is still running on PHP 8.2 and PHP 8.5; final result has not yet been confirmed. Local Herd acceptance has not been run.

## 246. WooCommerce cart fragments — remove duplicate added-to-cart retries (2026-12-15)

**Source commit:** `ec2694f737f763d48af1b4c60056dd5d1636dc8e`.
**Regression-test commits:** `ec2811ddc7fbf5bb1e88679c8e35ebc7334810e9`, `1756c0d9faad789e7358b844bf130787d816d6d6`.
**Test file:** `tests/js/public-added-to-cart-fragment-refresh.test.js`.
**Production build:** workflow run #49459616070 passed.

Removed the plugin's extra `added_to_cart` listener, which scheduled four additional `wc_fragment_refresh` events. Both custom order-form add paths already refresh cart fragments directly and still emit the optional WooCommerce `added_to_cart` event when its compatibility setting is enabled. WooCommerce retains ownership of its standard event handling; the plugin no longer stacks four duplicate refresh requests on top of the direct refresh. The remaining active jQuery event hooks in `public.js` are Select2's namespaced `select2:open` and WooCommerce's `updated_checkout` and `show_variation`; these are retained because their integrations emit jQuery events.

**Validation status:** Static run #49459691573 passed on PHP 8.2, 8.3, 8.4 and 8.5. All 218 JavaScript regression tests passed; PHP syntax, standalone PHP validation, JavaScript/JSX syntax, tracked JSON validation and production-bundle verification passed. Runtime smoke test #49459616095 is still running on PHP 8.2 and PHP 8.5. Local Herd acceptance has not been run.

## 247. Admin settings — safe session storage access (2026-12-15)

**Source commit:** `8e8b323c6e0032f87c3c149f7e0516735b5d2a22`.
**Regression-test commit:** `3570579a10d7c2d052ee80e37e975e16a6d3544f`.
**Test file:** `tests/js/admin-session-storage-safety.test.js`.

1. Wrapped the settings accordion state and post-save notice reads/writes/removals in guarded session-storage helpers. Browsers that deny access to `window.sessionStorage`, or throw from individual storage methods, no longer interrupt admin initialization or settings form submission.
2. Invalid JSON saved for accordion state now skips restoration safely rather than aborting the rest of the admin script.
3. Added four focused regression tests covering blocked storage access, storage-method exceptions, normal persistence behavior, and malformed accordion JSON.

**Validation status:** Static run #49460156190 passed on PHP 8.2, 8.3, 8.4 and 8.5. All 222 JavaScript regression tests passed; PHP syntax, standalone PHP validation, JavaScript/JSX syntax, tracked JSON and production-bundle checks passed. Runtime run #49460122134 is still running on PHP 8.2 and PHP 8.5; no failures have been reported in the completed steps. Earlier runtime runs #49459383943 and #49459616095 also remain partially active on browser acceptance for at least one matrix job. Local Herd acceptance has not been run.

## 248. Admin notices — handle dismissal request failures (2026-12-15)

**Source commit:** `374c0317cb1637bbd7a9e8ae4d354b65a7ab24b2`.
**Regression-test commit:** `de1248b544381b4f7cce48fcc36123cbf97c393d`.
**Test file:** `tests/js/admin-notice-dismissal-failure.test.js`.

1. Consolidated all admin-notice dismissal AJAX calls into the existing `sendNoticeDismissal()` helper. The helper now sends requests with explicit same-origin credentials, checks the HTTP response status, and catches network/HTTP failures.
2. Failure reporting uses a guarded console warning; a rejected request no longer becomes an unhandled promise rejection. Existing notice-dismissal selectors and immediate visual dismissal behavior are unchanged.
3. Added four regression tests for request payload/nonce and credentials, network rejection, non-success HTTP responses, and ensuring all dismissal actions use the shared helper.

**Validation status:** Static run #49460375806 passed on PHP 8.2, 8.3, 8.4 and 8.5. All 226 JavaScript regression tests passed; PHP syntax, standalone PHP validation, JavaScript/JSX syntax, tracked JSON and production-bundle checks passed. Runtime run #49460351144 is still running on PHP 8.2 and PHP 8.5; completed steps have not reported failures. Local Herd acceptance has not been run.

## 249. CRM Hub — report attachment-operation failures safely (2026-12-15)

**Source commit:** `40e1469cccbd915a0838dfe869e6e88b9a5a36e1`.
**Regression-test commit:** `4e8dcec908cfce481723071784cd1d808d61f093`.
**Test file:** `tests/js/admin-crm-file-failure-recovery.test.js`.

1. CRM registration-attachment downloads now reject unsuccessful HTTP responses and empty download URLs instead of silently doing nothing.
2. CRM file downloads/previews and deletions now validate both the HTTP response and the WordPress AJAX success payload. Failed requests are reported through the shared admin request-error notification. A file row is removed only after a successful response and only while the row remains connected to the document.
3. CRM file uploads now report failed AJAX responses rather than returning silently. Failures during the subsequent Files-panel refresh also reach the shared error notification.
4. The upload refresh checks that the original CRM popup is still active before replacing its contents, preventing a late response from updating a different popup.
5. Added five focused regression tests for HTTP/API validation, safe row removal, failure reporting, and stale-popup protection.

**Validation status:** Static run #49462554923 passed on PHP 8.2, 8.3, 8.4 and 8.5. All 226 JavaScript regression tests passed; PHP syntax, standalone PHP validation, JavaScript/JSX syntax, tracked JSON and production-bundle checks passed. Runtime run #49462554996 is still running on PHP 8.2 and PHP 8.5; no failures have been reported in its completed steps. Previous runtime run #49460351144 for package 248 passed on both PHP 8.2 and PHP 8.5. Local Herd acceptance has not been run.

## 250. Admin settings form — guard active-tab lookup (2026-12-15)

**Source commit:** `a7221acb34330c946a41dcdf0b437ff8c99210e3`.
**Regression-test commit:** `acbc08106d44d01775e00892e4d3c6b176b44e82`.
**Test file:** `tests/js/admin-settings-form-tab-guard.test.js`.

The settings form submit handler previously dereferenced the hidden current-tab input and the active menu item without checking that either element existed. The handler now copies the active tab only when both elements and the tab identifier are present. Missing or incomplete tab markup no longer throws during submission; accordion state and the post-save notice marker are still recorded.

Added four focused tests covering missing input, missing active tab, normal tab transfer, and an active item without a tab identifier.

**Validation status:** Static run #49462704749 passed on PHP 8.2, 8.3, 8.4 and 8.5. All 235 JavaScript regression tests passed; PHP syntax, standalone PHP validation, JavaScript/JSX syntax, tracked JSON and production-bundle checks passed. Runtime run #49462687378 is still running on PHP 8.2 and PHP 8.5; no failures have been reported in completed steps. Local Herd acceptance has not been run.

## 251. Admin email settings — validate test-email AJAX success payload (2026-12-15)

**Source commit:** `f3abc388d47261773cd1140ebb7f631494f0609e`.
**Regression-test commit:** `d7f23728dbb5652d03ab3512cf82dd65e95471f6`.
**Test file:** `tests/js/admin-test-email-response.test.js`.

The test-email handler previously treated any HTTP 200 JSON response as success, even when WordPress returned `wp_send_json_error()` with an application-level failure payload. The client now requires `result.success === true` before showing the success message. Error, empty, malformed, or unexpected JSON responses use the localized failure message; the submit button is restored in every path.

The server implementation was checked: it returns WordPress `wp_send_json_success()` on successful delivery and `wp_send_json_error()` when delivery fails or validation/permissions reject the request.

Added five regression tests covering a successful response, localized success fallback, HTTP 200 with `success: false`, malformed JSON, and network/HTTP failures.

**Validation status:** Static run #49463322608 passed on PHP 8.2, 8.3, 8.4 and 8.5. All 240 JavaScript regression tests passed; PHP syntax, standalone PHP validation, JavaScript/JSX syntax, tracked JSON and production-bundle checks passed. Runtime run #49463305200 is still running on PHP 8.2 and PHP 8.5; no failures have been reported in completed steps. Runtime run #49462554996 for package 249 passed on both PHP 8.2 and PHP 8.5. Package 250 runtime run #49462687378 was still running browser acceptance checks at the latest check. Local Herd acceptance has not been run.

## 252. Registration field toggles — handle WordPress JSON errors (2026-12-15)

**Source commit:** `baf00d1fb80852fa6dd88f91c5d6e66803e90c6a`.
**Regression-test commit:** `ba26b06476a09cb868aed928a4e08f785781d83e`.
**Test file:** `tests/js/admin-registration-toggle-api-error.test.js`.

The PHP handlers for registration-field status, required status, and rule-cache refresh return the plain string `success` when successful, but use `wp_send_json_error()` for nonce or capability failures. Such JSON errors can be delivered through jQuery's success callback with HTTP 200, so transport-level `.fail()` handlers alone were insufficient.

1. The main registration-field status toggle now restores the previous checkbox, row opacity, and enabled/disabled post-state label when the response is an application-level error.
2. The required-field toggle restores its previous checkbox value and the preview's required marker when WordPress returns an error payload.
3. Rule-cache refresh reports application-level failures separately. It does not roll back the field status because the primary field update has already succeeded.
4. Existing network/HTTP `.fail()` recovery remains unchanged.

Added five regression tests covering both toggle rollback paths, cache-refresh failure reporting, transport-error handling, and the PHP response contract.

**Validation status:** Static run #49463643716 passed on PHP 8.2, 8.3, 8.4 and 8.5. All 245 JavaScript regression tests passed; PHP syntax, standalone PHP validation, JavaScript/JSX syntax, tracked JSON and production-bundle checks passed. Runtime run #49463610973 is still running on PHP 8.2 and PHP 8.5; no failures have been reported in completed steps. Runtime run #49462687378 for package 250 passed on both PHP 8.2 and PHP 8.5. Runtime run #49463305200 for package 251 remains in browser acceptance at the latest check. Local Herd acceptance has not been run.

## 253. Registration field inline editors — handle WordPress JSON errors (2026-12-15)

**Source commit:** `274380e5635c6b885326d436c67762ddc8eaebe7`.
**Regression-test commit:** `01c6314102f97df21555f34fee5ffe77be94795b`.
**Test file:** `tests/js/admin-registration-editor-api-error.test.js`.

The inline editor saves for registration-field placeholder, role and label previously treated only the plain `success` string as success, but did not handle a WordPress `wp_send_json_error()` response in the AJAX success callback. The server returns JSON errors for nonce and capability failures while retaining the plain `success` response for successful updates.

1. Placeholder save now restores the visible placeholder preview and keeps the attempted text in the editor so the user can retry.
2. Role save restores the previous role label and reopens the role selector.
3. Label save restores the previous label preview, keeps the attempted text in the editor and restores the edit/duplicate controls.
4. Each path reports the application-level error through the shared admin request-error notification. Existing transport-level `.fail()` recovery remains in place.

Added five regression tests covering the three rollback paths, preserved transport handling, and the PHP response contracts.

**Validation status:** Static run #49463830902 passed on PHP 8.2, 8.3, 8.4 and 8.5. All 250 JavaScript regression tests passed; PHP syntax, standalone PHP validation, JavaScript/JSX syntax, tracked JSON and production-bundle checks passed. Runtime run #49463798626 is still running on PHP 8.2 and PHP 8.5; no failures have been reported in completed steps. Runtime run #49462687378 for package 250 passed on both PHP 8.2 and PHP 8.5. Runtime runs #49463305200 and #49463610973 for packages 251 and 252 were still in browser acceptance at the latest check. Local Herd acceptance has not been run.

## 254. Admin list preferences and dashboard refresh — handle JSON errors (2026-12-15)

**Source commit:** `1ce71cdee4675229cd8a0708ef207f69cd82daf9`.
**Regression-test commit:** `06c5b246a43a635aa2ea566723fc0a152e1f41f5`.
**Test correction commits:** `234c26d877ebd7474c156fe893ab932b98fc8ffa`, `8920ebc561cbb80d10f658af35e7044237b51c75`.
**Test file:** `tests/js/admin-preference-api-error.test.js`.

The posts-per-page preference and dashboard refresh PHP handlers return plain `success` on completion, but return `wp_send_json_error()` for nonce or capability failures. Both JavaScript handlers previously reloaded only for the success string and silently ignored application-level JSON errors delivered in the AJAX success callback.

Both handlers now show the localized admin request-error notification for application-level failures, while retaining the existing transport-level `.fail()` handlers. The page reload still occurs only after a plain `success` response.

Added five regression tests for the two application-error branches, their PHP response contracts, transport handling, and distinct request contexts. The test assertions were adjusted to allow the intentionally multiline notification calls.

**Validation status:** Static run #49464100917 passed on PHP 8.2, 8.3, 8.4 and 8.5. All 255 JavaScript regression tests passed; PHP syntax, standalone PHP validation, JavaScript/JSX syntax, tracked JSON and production-bundle checks passed. Runtime run #49463970246 is still running on PHP 8.2 and PHP 8.5; no failures have been reported in completed steps. Previous runtime run #49462687378 for package 250 passed on both PHP 8.2 and PHP 8.5. Local Herd acceptance has not been run.

## 255. Registration field duplication — handle WordPress JSON errors (2026-12-15)

**Source commit:** `4bbad9749155012d813a95391930e6ff54eaee18`.
**Regression-test commit:** `ab348c27e79f64c690789d14793597b3c5ff27b4`.
**Test file:** `tests/js/admin-registration-field-duplicate-api-error.test.js`.

The registration-field duplication handler previously showed the success toast and reloaded the page for every AJAX success callback, without checking the response body. The PHP `b2bkingduplicatefield()` handler returns `wp_send_json_error()` for nonce or capability failures, which can arrive through the success callback with HTTP 200.

The client now requires the plain `success` response before showing the duplicated message or reloading the page. Application-level JSON errors are reported through the shared admin request-error notification; the existing transport-level `.fail()` handler remains separate.

Added five regression tests covering success-only reload behavior, WordPress JSON errors, transport failures, request payload preservation, and the PHP response contract.

**Validation status:** Static run #49464380861 passed on PHP 8.2, 8.3, 8.4 and 8.5. All 260 JavaScript regression tests passed; PHP syntax, standalone PHP validation, JavaScript/JSX syntax, tracked JSON and production-bundle checks passed. Runtime run #49464361390 is running on PHP 8.2 and PHP 8.5; its latest checked jobs were still initializing containers and had no reported failures. Runtime run #49463970246 for package 254 remains active in Dynamic Rules browser acceptance on PHP 8.2 and PHP 8.5. Local Herd acceptance has not been run.

## 256. Admin cache clearing — handle WordPress JSON errors (2026-12-15)

**Source commit:** `764a5e83cfe3c160b4f93a5359db1a756767789b`.
**Regression-test commit:** `defdb5c1e4bad1c814d46c4120944c23e6a4710a`.
**Test file:** `tests/js/admin-cache-clearing-api-error.test.js`.

The cache-clearing UI previously showed the success dialog for any HTTP 200 response. The PHP `b2bkingclearcaches()` handler returns `wp_send_json_error()` for invalid nonces and insufficient permissions, while returning the plain `success` string only after clearing B2BKing transients.

The client now shows the success dialog only for the plain `success` response. Application-level JSON errors use the shared admin request-error notification; the existing transport-level `.fail()` handler remains unchanged. The initial in-progress toast is retained.

Added four regression tests for success-only notification, WordPress JSON errors, transport failures, and the PHP response contract.

**Validation status:** Static run #49464592605 passed on PHP 8.2, 8.3, 8.4 and 8.5. All 264 JavaScript regression tests passed; PHP syntax, standalone PHP validation, JavaScript/JSX syntax, tracked JSON and production-bundle checks passed. Runtime run #49464574080 is running on PHP 8.2 and PHP 8.5; its jobs are at WordPress/WooCommerce setup and smoke-test stages, with no failures reported in completed steps. Runtime run #49464361390 for package 255 is also still running on PHP 8.2 and PHP 8.5. Local Herd acceptance has not been run.

## 257. Bulk admin actions — handle WordPress JSON errors (2026-12-15)

**Source commits:** `a3d8de403ea69b4f6675272cb3c0e228e296fa1c`, `37426f536ac147dbdbfe8e63779826086b0e1df6`.
**Regression-test commit:** `acdc246b9682010a88180f0312877d011c8800e4`.
**Test file:** `tests/js/admin-bulk-actions-api-error.test.js`.

Four bulk admin operations previously displayed success dialogs for every HTTP 200 response, although their PHP handlers return `wp_send_json_error()` on nonce or capability failures:
1. Assigning all users to a customer group.
2. Setting product/category visibility in bulk.
3. Assigning selected accounts as subaccounts.
4. Restoring selected subaccounts as regular accounts.

Each operation now shows its success dialog only after the plain `success` response. WordPress JSON errors use the shared admin request-error notification. Existing transport-level `.fail()` handling and the original request payloads remain unchanged.

Added six regression tests covering all four JSON-error branches, the separate transport-failure callbacks, and the matching PHP response contracts.

**Validation status:** Static run #49464910816 passed on PHP 8.2, 8.3, 8.4 and 8.5. All 270 JavaScript regression tests passed; PHP syntax, standalone PHP validation, JavaScript/JSX syntax, tracked JSON and production-bundle checks passed. Runtime run #49464886568 for these changes is still running on PHP 8.2 and PHP 8.5; the latest checked jobs were in WordPress/WooCommerce setup and smoke-test stages with no reported failures. Earlier runtime runs #49464850712 (bulk action behavior commit) and #49464574080 (package 256) are also still in progress; package 256 remains at Dynamic Rules browser acceptance in both PHP matrix jobs. Local Herd acceptance has not been run.

## 258. Registration approval actions — handle WordPress JSON errors (2026-12-15)

**Source commit:** `5f1e6c6a847a53aa83e0c26437032357abe89a75`.
**Regression-test commits:** `f09c3c7810307dd79f9433165abb611dd7620716`, `825a699f49a3d90e7e60504006635aa0eac9766f`.
**Test file:** `tests/js/admin-registration-actions-api-error.test.js`.

The admin actions for approving, rejecting and deactivating user registrations previously navigated away immediately for every HTTP 200 response. Their PHP handlers can return `wp_send_json_error()` for invalid nonces, capability failures, or unauthorized users; rejection can also terminate without the expected success string when the account is no longer pending.

1. Approval now reloads the page only after the plain `success` response.
2. Rejection now follows the configured redirect only after the plain `success` response.
3. Deactivation now reloads only after the plain `success` response.
4. Each application-level error uses the shared admin request-error notification. Existing transport-level `.fail()` callbacks remain intact.

Added seven regression tests covering the three success-only navigation paths, three JSON-error paths, transport-failure handling, and all three PHP response contracts. The approval test now scopes its error assertion to the AJAX callback, not the earlier required-group validation branch.

**Validation status:** Static run #49465289217 passed on PHP 8.2, 8.3, 8.4 and 8.5. All 278 JavaScript regression tests passed; PHP syntax, standalone PHP validation, JavaScript/JSX syntax, tracked JSON and production-bundle checks passed. Runtime run #49465183965 is still running on PHP 8.2 and PHP 8.5; no failures have been reported in its completed steps. Earlier runtime runs for packages 255 and 257 also remain active; the Dynamic Rules browser acceptance stage has been unusually slow. Local Herd acceptance has not been run.

## 259. Registration attachment downloads — validate AJAX URL responses (2026-12-15)

**Source commits:** `4767e4ad2433e07216b7db1f5a51e1de44f284fd`, `acb9fa66b1afbc6684c69e1ed4cb4696921caef3`.
**Regression-test commit:** `84ffdce2356fbb4ffa8c7dae5994a23ba1ddb470`.
**Test file:** `tests/js/admin-registration-attachment-download-api-error.test.js`.

The registration-attachment download path expected every HTTP 200 response to be a URL string and immediately called `url.split()`. The PHP handler can instead return a WordPress JSON error object for an invalid nonce or insufficient permissions, or an empty response when the attachment URL is unavailable.

The client now verifies that the response is a non-empty HTTP(S) URL before creating or clicking a download link. Invalid JSON, empty or non-HTTP URL values are reported through the shared admin request-error notification and return without touching the DOM. The filename is extracted without query/fragment data, and the unrelated `revokeObjectURL()` call was removed because the response is a normal server URL rather than a Blob URL. Transport failures remain handled by the existing `.fail()` callback.

Added five regression tests for URL validation, application-level errors, safe filename extraction, transport failure handling, and the PHP response contract.

**Validation status:** Static run #49465684433 passed on PHP 8.2, 8.3, 8.4 and 8.5. All 283 JavaScript regression tests passed; PHP syntax, standalone PHP validation, JavaScript/JSX syntax, tracked JSON and production-bundle checks passed. Runtime run #49465605287 is still running on PHP 8.2 and PHP 8.5; its latest checked jobs were in WooCommerce installation and WordPress runtime smoke-test stages, with no failures reported in completed steps. Runtime run #49465183965 for package 258 is still in Dynamic Rules browser acceptance on both PHP 8.2 and PHP 8.5. Local Herd acceptance has not been run.

## 260. Offer email submission — handle WordPress JSON errors (2026-12-15)

**Source commit:** `0fd5dbb579b552f33b9451eb123931372b495d1f`.
**Regression-test commit:** `76cb924d2b7805bdc4cb66b96d67e3f19a0ce346`.
**Test file:** `tests/js/admin-offer-email-api-error.test.js`.

The admin offer-email action supports sending with or without a generated PDF. Both AJAX success callbacks previously displayed the “email sent” success dialog without checking the response body. The PHP handler returns `wp_send_json_error()` for invalid nonces or insufficient permissions and emits the plain `success` string only after processing recipients.

Both paths now show the success dialog only for the plain `success` response. Application-level JSON errors use the shared admin request-error notification; existing transport-level `.fail()` handlers remain separate. PDF generation and the request payload, including `pdfdata`, are unchanged.

Added five regression tests covering PDF and non-PDF success handling, application-level JSON errors, transport failures, and the PHP response contract.

**Validation status:** Static run #49465941877 passed on PHP 8.2, 8.3, 8.4 and 8.5. All 288 JavaScript regression tests passed; PHP syntax, standalone PHP validation, JavaScript/JSX syntax, tracked JSON and production-bundle checks passed. Runtime run #49465909500 is still running on PHP 8.2 and PHP 8.5; both jobs were at WooCommerce installation at the latest check, with no failures reported in completed steps. Runtime run #49465605287 for package 259 remains at Dynamic Rules browser acceptance on both PHP 8.2 and PHP 8.5. Runtime run #49465183965 for package 258 passed on both PHP 8.2 and PHP 8.5. Local Herd acceptance has not been run.

## 261. Order customer synchronization — report nonce/API errors (2026-12-15)

**Source commit:** `c69051974e790044a11960e62af3e3787ed9fd46`.
**Regression-test commit:** `1e4a8c4bc3352121efadf23f0c54095b8bc8623c`.
**Test file:** `tests/js/admin-order-customer-api-error.test.js`.

The WooCommerce order-customer synchronization handler `b2bkingsaveordercustomer()` returns `wp_send_json_error()` when nonce verification fails, but on success it updates the current admin user's `b2bking_backend_customer_order_search` meta and returns an empty response body rather than a success string.

Both the customer-change request and the initial synchronization request now detect a WordPress JSON error response and display the shared admin request-error notification. They deliberately preserve the server's existing empty success response and do not require a new success payload. Transport-level `.fail()` handling remains separate.

Added five regression tests covering both JSON-error paths, the empty success-response contract, transport errors, and the PHP handler implementation.

**Validation status:** Static run #49466293142 passed on PHP 8.2, 8.3, 8.4 and 8.5. All 293 JavaScript regression tests passed; PHP syntax, standalone PHP validation, JavaScript/JSX syntax, tracked JSON and production-bundle checks passed. Runtime run #49466270506 is still running on PHP 8.2 and PHP 8.5; its latest checked jobs were at WordPress/WooCommerce installation and PHP setup, with no failures reported in completed steps. Runtime run #49465909500 for package 260 and #49465605287 for package 259 remain in browser acceptance on PHP 8.2 and PHP 8.5. Local Herd acceptance has not been run.

## 262. Admin AJAX page reload — reject JSON errors before replacing page content (2026-12-15)

**Source commit:** `b68a9f39b44adddcb08ec64324da8545253c46fb`.
**Regression-test commit:** `3ee42f48d7906a5843500d5d159954363bb358a8`.
**Test file:** `tests/js/admin-page-reload-api-error.test.js`.

The `ajax_page_reload()` handler previously inserted every HTTP 200 response into `#wpbody-content` as HTML. Its PHP endpoint `b2bking_get_page_content()` can instead return a WordPress JSON error for nonce or capability failures, and an empty body for an unsupported/empty page response. Those responses should not replace the working admin page or leave its loading overlay active.

1. The client now accepts only a non-empty string response before replacing `#wpbody-content`.
2. JSON error objects, other non-string responses, and empty strings remove the blocking overlay, show the shared admin request-error notification, and return without changing page content or running reinitialization.
3. Valid HTML responses retain the existing DOM replacement, `b2bking_ajax_page_loaded` event, and admin initialization flow.
4. The transport-level `.fail()` path remains unchanged.

Added five regression tests covering JSON-error rejection, valid HTML reinitialization, unexpected/empty responses, transport failure cleanup, and the PHP endpoint's response contract.

**Validation status:** Static run #49466654479 passed on PHP 8.2, 8.3, 8.4 and 8.5. All 298 JavaScript regression tests passed; PHP syntax, standalone PHP validation, JavaScript/JSX syntax, tracked JSON and production-bundle checks passed. Runtime run #49466629616 is still running on PHP 8.2 and PHP 8.5; both jobs were at WooCommerce/plugin installation at the latest check with no failures reported in completed steps. Runtime run #49466270506 for package 261 remains in Dynamic Rules browser acceptance on both PHP versions. Runtime run #49465909500 for package 260 passed on PHP 8.2; PHP 8.5 is still completing HTTP checks. Local Herd acceptance has not been run.

## 263. Registration data update — validate WordPress JSON responses before VAT parsing (2026-12-15)

**Source commit:** `1cc0c196d5df06356b793d8644467a4180743d21`.
**Regression-test commits:** `c5f47e79c0bf62aaf88531caa070f76ec9aca64e`, `8594e8e350c0b641c296dd23d309ef1d4ff6ddff`, `0a750f371cbbe718e75a4e8f543060c21245c9fb`.
**Test file:** `tests/js/admin-registration-data-update-api-error.test.js`.

The registration-data editor response handler previously called `response.startsWith('vatfailed')` without checking the response type. The PHP `b2bkingupdateuserdata()` endpoint can return a WordPress JSON error object for nonce/capability failures, causing a JavaScript type error inside the success callback instead of showing a useful notification.

1. The client now validates that the response is a string before VAT parsing. Non-string responses use the shared admin request-error notification and return immediately.
2. The existing `vatfailed` response format and VIES warning flow are preserved, including the endpoint's trailing `success` text.
3. The success dialog is shown only for the exact plain `success` response. Other unexpected strings produce an error notification instead of a false success.
4. The transport-level `.fail()` handler remains unchanged.

Added six regression tests for response type validation, JSON errors, VAT validation failures, plain success, unexpected strings, transport failures, and the PHP response contract. The test's unexpected-response assertion was narrowed to the fallback branch after the initial CI run exposed a test-boundary issue; the follow-up run passed.

**Validation status:** Static run #49467367433 passed on PHP 8.2, 8.3, 8.4 and 8.5. All 304 JavaScript regression tests passed; PHP syntax, standalone PHP validation, JavaScript/JSX syntax, tracked JSON and production-bundle checks passed. Runtime run #49466975029 for this code is still running on PHP 8.2 and PHP 8.5; both jobs were in Dynamic Rules browser acceptance at the latest check, with no failures reported in completed steps. Runtime run #49466629616 for package 262 passed on PHP 8.2; PHP 8.5 had reached browser diagnostics upload at the latest check. Local Herd acceptance has not been run.

## 264. Admin reports — validate AJAX payload before rendering (2026-12-15)

**Source commit:** `bc7e87e60c0e8ae4cd3c4ab9cae8fbbcd6aacbe5`.
**Regression-test commits:** `6c430a4d05bc6b2d8b1fd744a10865d81c8e0145`, `fd3ec5e14efcdc35c9322727ec067d6aa5f2ec9f`.
**Test file:** `tests/js/admin-reports-response-validation.test.js`.

The reports endpoint can return a WordPress JSON error object even when the HTTP request itself succeeds. The reports UI previously assumed every response was a delimited string and immediately called `split('*')`, then parsed selected JSON fragments without checking that they were arrays.

1. Added a shared report-response error path that releases the tracked request, hides the loader, restores report opacity, and shows the shared admin request-error notification.
2. The callback now rejects non-string responses and payloads with fewer than 16 segments before changing report DOM.
3. All eight JSON chart/export segments are parsed and verified as arrays before summaries, charts, or export snapshots are updated. The expected delimited response format and existing page-generation/request-identity guards remain unchanged.
4. Added seven regression tests for WordPress JSON errors, short responses, malformed/non-array data, valid payload rendering, transport failures, and the PHP endpoint response contract. A follow-up test-only correction aligned the assertion with the shared indexed parsing loop.

**Validation status:** Static run #49468168286 passed on PHP 8.2, 8.3, 8.4 and 8.5. All 311 JavaScript regression tests passed; PHP syntax, standalone PHP validation, JavaScript/JSX syntax, tracked JSON and production-bundle checks passed. Runtime run #49467890208 passed on both PHP 8.2 and PHP 8.5, including WordPress/WooCommerce runtime smoke tests, Dynamic Rules browser acceptance, HTTP/API checks, MyISAM Price Storage, MCP Adapter transport, and activation/deactivation checks. Local Herd acceptance has not been run.

## 265. CRM panel — validate AJAX HTML response (2026-12-15)

**Source commit:** `3fa2b927681934532e31c8227e4057cfe0cc0603`.
**Regression-test commits:** `5e39f2114d10b32fb78e6caac5131130b7ee800d`, `42d8af917eaa35ba1dae3826d8fd84ef91967e05`.
**Test file:** `tests/js/admin-crm-panel-response-validation.test.js`.

The CRM panel PHP endpoint returns `wp_send_json_error()` for an invalid nonce or insufficient capability, while the success path returns rendered HTML. The renderer also returns an empty string when the requested user no longer exists. The original JavaScript callback passed every HTTP 200 response directly into SweetAlert's `html` option.

The callback now checks that the original CRM popup is still active and that the response is a non-empty string before updating HTML. JSON errors and empty/non-string responses are rendered as text inside the current popup, the loading state is cleared, and the CRM-loaded event is not fired. Valid HTML responses retain the existing panel update lifecycle.

Added six regression tests for stale-popup protection, JSON error handling, empty/non-string responses, successful HTML lifecycle, and both PHP endpoint/renderer response contracts. The first static run exposed an incorrect test-only section boundary; it was corrected to match the actual next class method.

**Validation status:** Static run #49470521874 passed on PHP 8.2, 8.3, 8.4 and 8.5. All 317 JavaScript regression tests passed; PHP syntax, standalone PHP validation, JavaScript/JSX syntax, tracked JSON and production-bundle checks passed. Runtime run #49470416899 is still running on PHP 8.2 and PHP 8.5; both jobs have reached the WordPress runtime smoke-test stage, with no failures reported in completed steps. Local Herd acceptance has not been run.

## 266. Admin reports export — invalidate stale data during filter refresh (2026-12-15)

**Source commit:** `42e872dfca199d5f852c4be68c4e364ddf91cc64`.
**Regression-test commit:** `0f71340f5b8c278bfcc6d80f8e8bdba1481c3827`.
**Test file:** `tests/js/admin-reports-export-lifecycle.test.js`.

The reports export button previously used `latest_reports_data` even while a newer date/filter request was still loading. That could export a previous filter's values under the newly selected date range, or attempt to parse the initial empty-string value before the first report response arrived.

1. The export snapshot now starts as `null` and is invalidated immediately whenever a new reports request begins, before an older request is aborted.
2. The export button rejects missing or incomplete snapshots before opening the format picker.
3. The CSV/PDF format validator checks the snapshot again before starting export, covering the case where a filter refresh begins while the picker is already open.
4. A new snapshot is stored only after the response's delimited structure and all required JSON arrays have passed validation.

Added five focused regression tests for initial availability, request-start invalidation, pre-dialog rejection, in-dialog revalidation, and the validated-response assignment lifecycle.

**Validation status:** Static run #49470727257 passed on PHP 8.2, 8.3, 8.4 and 8.5. All 322 JavaScript regression tests passed; PHP syntax, standalone PHP validation, JavaScript/JSX syntax, tracked JSON and production-bundle checks passed. Runtime run #49470707035 is still running on PHP 8.2 and PHP 8.5; both jobs were at WooCommerce/plugin installation at the latest check, with no failures reported in completed steps. Runtime run #49470416899 for package 265 remains in Dynamic Rules browser acceptance on both PHP versions. Local Herd acceptance has not been run.

## 267. Admin AJAX page switch — reject JSON errors before rendering (2026-12-15)

**Source commit:** `0b0736d93e207a132659f9c67cd153bf300bbada`.
**Regression-test commit:** `efc843c900fe96615405c24f2540d6dd2717cb1f`.
**Test file:** `tests/js/admin-page-switch-response-validation.test.js`.

The AJAX page-switch handler shares the `b2bking_get_page_content` endpoint with the separate `ajax_page_reload()` flow. The PHP endpoint returns WordPress JSON errors for invalid nonces and failed capability checks, but the page-switch callback previously inserted any HTTP-success response into the admin content and continued changing page state.

The callback now validates that the response is a non-empty string before updating `old_page_slug`, replacing page content, or changing body classes. Invalid JSON/non-string or empty responses remove the blocking navigation overlay, show the shared admin request-error notification, and return without replacing the current page. The request identity guard still runs first, so responses from superseded navigation requests remain ignored. The loading timeout is cleared before handling the invalid response.

Added five regression tests covering stale-request ordering, JSON/empty-response rejection, error cleanup, timer handling, and the PHP endpoint's nonce/capability/HTML response contract.

**Validation status:** Static run #49470912644 passed on PHP 8.2, 8.3, 8.4 and 8.5. All 327 JavaScript regression tests passed; PHP syntax, standalone PHP validation, JavaScript/JSX syntax, tracked JSON and production-bundle checks passed. Runtime run #49470890619 is still running on PHP 8.2 and PHP 8.5; both jobs were at WooCommerce/plugin installation at the latest check, with no failures reported in completed steps. Earlier runtime runs for packages 265 and 266 remain in Dynamic Rules browser acceptance on both PHP versions. Local Herd acceptance has not been run.

## 268. Checkout registration fields — restore visibility after WooCommerce fragment refresh (2026-12-15)

**Source commit:** `3f622154d54a25c1fe4fb25cdd35ba55df8437d6`.
**Regression-test commit:** `30fe5397c332f1dad174719b0d1cc3480973eadb`.
**Test file:** `tests/js/public-checkout-registration-fields-refresh.test.js`.

The registration-fields visibility logic ran on initial checkout render and when the delegated `createaccount` checkbox changed, but it was not called after WooCommerce replaced checkout fragments. The existing comment described this refresh case, while the handler was missing.

1. Registered `showHideCheckout` on WooCommerce's jQuery `updated_checkout` event, delegated from `document.body`.
2. Kept the handler inside the existing checkout/registration-toggle condition; VAT-validation checkout mode is unchanged.
3. Preserved the current create-account checkbox behavior and required-attribute handling.
4. Added three regression tests for fragment refresh registration, conditional registration, and unchanged visibility/required-state behavior.

**Validation status:** Awaiting the automatically triggered static and runtime CI workflows. No local Herd acceptance has been run.

## 269. Subaccounts — validate create/update AJAX responses before success (2026-12-15)

**Source commit:** `ff85e4b69d41c52ce7bee5fd302bf8fe24528351`.
**Regression-test commit:** `1a46a8dee71730a36947ddc11f7450c0b5fb84b5`.
**Test file:** `tests/js/public-subaccount-response-validation.test.js`.

The create-subaccount endpoint can return WordPress JSON errors for nonce or authorization failures, while its normal legacy response is plain text (new user ID or an `error...` string). The client called `response.startsWith()` without validating the type, so a JSON error object could throw in the success callback and leave the submit button stuck.

The update-subaccount endpoint also returns the updated subaccount ID as plain text on success, but the client redirected after any HTTP 200 response without checking the body. A WordPress JSON error could therefore be mistaken for a successful update.

1. Creation now rejects non-string responses before checking legacy error prefixes, shows the existing generic account error, and restores the button/pending state.
2. Update now reads the response body and redirects only when its trimmed value exactly matches the requested subaccount ID.
3. Unexpected update responses flow through the existing catch path, which restores the button and clears the pending marker.
4. Added four regression tests for non-string create errors, preserved legacy create responses, exact update success matching, and update failure recovery.

**Validation status:** Awaiting CI for static and runtime checks. Local Herd acceptance has not been run.


## 270. Subaccount deletion — validate the AJAX success response (2026-12-15)

**Source commit:** `e425a310f87003dcd7303e6bf6cdf07607b21efd`.
**Initial regression-test commit:** `d6a487a4fa2d50234a9ac3cd1bc3634064d6772a`.
**Corrected regression-test commit:** `76cc11a1ba5f00dfbb8fb023290aa923b0c4ac38`.
**Test file:** `tests/js/public-subaccount-response-validation.test.js`.

The frontend previously redirected after any HTTP 200 response from `b2bkingrejectuser`. The PHP endpoint returns WordPress JSON errors for invalid nonces and failed authorization checks, but returns the plain-text `success` marker only after the deletion path completes. As a result, an application-level error could be mistaken for a successful deletion.

1. The client now reads the response body after checking the HTTP status.
2. Redirect occurs only when the trimmed response is exactly `success`.
3. Unexpected/JSON responses use the existing catch path, restoring the delete button and clearing its pending marker so the user can retry.
4. Added two regression tests for exact success matching and failure-state recovery.

**Validation status:** The initial test commit exposed over-escaped regular expressions in the new test file; the assertions were rewritten as direct string checks. Static CI run #49479922051 passed after the correction. Local Herd acceptance has not been run.


## 271. Order approval/rejection — validate AJAX success before navigation (2026-12-15)

**Source commit:** `c2f2ed877a8d1426414a7f0d09eab06560f1fd16`.
**Regression-test commit:** `c83a1418f70c002c2ce470d9fb7649745a060fc1`.
**Test file:** `tests/js/public-order-approval-response-validation.test.js`.

The frontend approval and rejection handlers previously navigated/reloaded after any HTTP 200 response. Their PHP endpoints return WordPress JSON errors for invalid nonces, missing orders, or failed parent-account authorization, and emit the plain-text `success` marker only after the order action is processed. This could make an application-level failure look like a completed approval or cancellation.

1. Both handlers now read the response body and accept only the trimmed plain-text `success` marker.
2. Payment redirect/reload behavior remains unchanged after confirmed approval; reload remains unchanged after confirmed rejection.
3. Unexpected/JSON responses flow through existing catch handlers, restoring the original button disabled state.
4. Added five regression tests covering response validation, navigation ordering, failure recovery, and the PHP endpoint response contract.

**Validation status:** Static CI run #49480005866 is queued. Local Herd acceptance has not been run.


## 272. Conversation messages — validate AJAX response before reload (2026-12-15)

**Source commit:** `48e2ad3f8dcf13e419aff9b3955c3597a222c6e9`.
**Regression-test commit:** `9f1cf4eedeabbb32b3edbe2e09dfe5f5b3766cd8`.
**Test file:** `tests/js/public-conversation-message-response-validation.test.js`.

The frontend message-sending handler previously reloaded the conversation page after any HTTP 200 response. The PHP `b2bkingconversationmessage()` endpoint returns a WordPress JSON error for an invalid nonce, but its successful path intentionally returns an empty response body. An application-level error could therefore be mistaken for a successful message submission.

1. The client now reads the response body before deciding whether to reload.
2. Only the endpoint's expected empty success response triggers the reload; non-empty responses, including WordPress JSON errors, use the existing catch path.
3. The catch path continues to restore the original send button so the user can retry.
4. Added four regression tests for response validation, the empty-body success contract, button recovery, and the PHP endpoint implementation.

**Validation status:** Awaiting static and runtime CI for this package. Local Herd acceptance has not been run.


## 273. WooCommerce Blocks payment method — refresh stores only after successful session update (2026-12-15)

**Source commit:** `2065d06fd7eb6b748c860b93d516eadadc9ef392`.
**Regression-test commit:** `36db750a65cf64f1bb7d0f367e4700a743ea41bb`.
**Test file:** `tests/js/public-blocks-payment-method-update-success.test.js`.

The Blocks checkout payment-method handler invalidated the cart and checkout Store API resolutions in its `finally` block regardless of whether the AJAX request succeeded. On a network or HTTP failure, this could refresh checkout state even though the WooCommerce session had not accepted the selected payment method.

1. Added a per-request success flag, initially false.
2. Set the flag only after the AJAX response passes the HTTP success check.
3. Cart and checkout Store API resolutions are now invalidated only for the latest request when that request succeeded.
4. Kept error logging, in-flight queue release, and processing of the latest pending payment-method choice unchanged.
5. Added three regression tests for success tracking, guarded Store API invalidation, and queue recovery after failure.

**Validation status:** Awaiting static and runtime CI for this package. Local Herd acceptance has not been run.



## 274. Checkout delivery-country VAT — validate the AJAX success payload (2026-12-15)

**Frontend fix commit:** `f433835a472c653e0fae9a038cd9bcc399cedc19`.
**Regression-test commit:** `e2e47a18799d4068d57174e651cbd8274ed2390d`.
**Test synchronization fix:** `ce78f6d75aad74e5c0ac9a8eaa2f0e137553c023`.
**Test assertion correction:** `9367803b8ba5f91749988f49aef0db4a3b57fb90`.
**Production bundle commit:** `ac0745dbf124fb13a07adf8796cabcbea5af2c49`.
**Test file:** `tests/js/public-delivery-country-vat-lifecycle.test.js`.

The delivery-country VAT frontend previously treated every HTTP 200 response as a successful check and scheduled a checkout refresh. The PHP `b2bkingcheckdeliverycountryvat()` handler returns the plain-text `success` marker after applying VAT rules, but returns a WordPress JSON error for an invalid nonce. HTTP status alone therefore did not distinguish success from an application-level error.

1. The frontend now reads the response body and schedules `update_checkout` only when the trimmed body is exactly `success`.
2. Existing request-generation and delivery-country freshness guards remain in place.
3. Added a regression test proving that an HTTP 200 nonce-error JSON response does not schedule a checkout refresh.
4. Updated the asynchronous test helper to wait for the complete `response.text()` Promise chain and corrected the warning assertion to inspect the error argument.
5. The production minified bundle was regenerated by the repository workflow.

**Validation status:** Static CI run #49613028282 passed on PHP 8.2, 8.3, 8.4 and 8.5, including the standalone JavaScript regression suite and production-bundle consistency check. The earlier failed static runs were caused by the test helper/assertion issues corrected above. The separate runtime smoke run for the earlier source commit passed on PHP 8.5 but reported a Dynamic Rules browser-acceptance failure on PHP 8.2; this was not in the delivery-country VAT test path and remains a separate item to investigate. Local Herd acceptance has not been run.


## 275. Customer Pricing — CRM Save All and clear lifecycle (2026-12-15)

**Test/fixture commit:** `39c33e36474a97d6e8dc34f108502b287f1efd75`.
**Browser test correction:** `24bfcdc25ff062dcf16d71e940263ef3e4d9441c`.
**Runtime runner stabilization:** `7314a46ef8802adf2af7a05d18bf51f8c4628830`.
**Test file:** `tests/browser/admin-dashboard.spec.cjs`.
**Fixture files:** `tests/runtime/wp-crm-hub-browser-seed.php`, `tests/runtime/wp-crm-hub-browser-cleanup.php`.

Added two disposable WooCommerce products with customer-specific prices seeded through the Price Storage API. The browser scenario exercises CRM Hub Pricing for one customer:

1. Change the individual regular prices for both products and save them together with Save All.
2. Reload the profile, reopen Pricing and verify that both individual prices persist.
3. Clear the first product's individual price, verify the row is removed, reload and confirm that the cleared price stays absent while the second price remains unchanged.

The initial failure was in the test sequence: the CRM Hub resets to Overview after profile reload, so the test had to activate Pricing again before clearing a price. Runtime CI then passed on PHP 8.2 and 8.5; the complete Playwright suite passed 36/36 on both. Static CI passed on PHP 8.2, 8.3, 8.4 and 8.5. Runtime CI was pinned to Ubuntu 24.04 after the floating runner image failed Chromium dependency installation with HTTP 403.

**Validation status:** Runtime CI [#49661958231](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49661958231) passed on PHP 8.2 and 8.5. Static CI [#49661958174](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49661958174) passed on all four PHP versions. Local Herd and live-store acceptance have not been run. No production pricing code changed in this package.


## 276. Customer Pricing — verify B2B group and B2C percentage tiers (2026-12-15)

**Test commit:** `7aa2267a29ff6fb05cf9d57bb8e0fe08c89b5ec1`.
**Test file:** `tests/runtime/wp-smoke.php`.

Added isolated runtime assertions for percentage-based quantity tiers:

- B2B group regular price 80.00 with a 25% tier at quantity 5 returns 60.00.
- B2C regular product price 100.00 with a 10% tier at quantity 5 returns 90.00.

The test now stores and checks the actual return values from the pricing method rather than relying on an unrelated fixture variable. The temporary product, cart, current user, global pricing data and option are restored/removed by the fixture.

**Validation:** Runtime CI [#49665286840](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49665286840) — SUCCESS on PHP 8.2 and 8.5. Static CI [#49665286845](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49665286845) — SUCCESS on PHP 8.2, 8.3, 8.4 and 8.5. Playwright browser suite — 36/36 passed on PHP 8.5. No production pricing code changed. Local Herd/live-store acceptance has not been run.


## 277. Customer Pricing — B2B group sale-price base in variation tier table (2026-12-15)

**Production fix commit:** `8c7f842c67d0b51195883408c424d81cd0673bc6`.
**Variation regression-test commit:** `4ffa62adb59e3a17b73544921412e77cdfc16901`.
**Test file:** `tests/runtime/wp-smoke.php`.

The tier-table discount percentage now uses the B2B group's sale price as its reference when one is configured, for both simple products and variations. Added a disposable variation regression fixture with group regular price 80.00, group sale price 70.00 and a 25% quantity-tier discount. The rendered table must show 25%, not the incorrect ~34% produced by comparing against the regular group price.

**Validation:** Runtime CI [#49668557217](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49668557217) passed on PHP 8.2 and 8.5. Static CI [#49668557128](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49668557128) passed on PHP 8.2, 8.3, 8.4 and 8.5. Local Herd and live-store acceptance have not been run.


## 278. Customer Pricing — individual sale-price base in simple and variation tier tables (2026-12-15)

**Production fix commit:** `6b83a8c0d34a54ccb1c596108010ff7978cd3638`.
**Simple-product regression-test commit:** `5b9c7a13e40aa406638409b85a03e3f78ae7eb97`.
**Variation regression-test commit:** `951c5997d37aee925d8d391b2f5def167ffb7824`.
**Test file:** `tests/runtime/wp-smoke.php`.

The individual customer's configured sale price is now used as the base for percentage discounts in the tier table even when the underlying WooCommerce product/variation is not on sale. Disposable simple-product and variation fixtures use individual regular price 80.00, sale price 70.00 and a 25% tier at quantity 5; both tables must display 25%, not approximately 34%.

**Validation:** Runtime CI [#49670481065](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49670481065) and [#49671882032](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49671882032) passed on PHP 8.2 and 8.5. Static CI [#49670480972](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49670480972) and [#49671881929](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49671881929) passed on PHP 8.2, 8.3, 8.4 and 8.5. Local Herd and live-store acceptance have not been run.


## 279. Customer Pricing — individual sale-only price in simple and variation tier tables (2026-12-16)

**Test commit:** `5c0067896976e93531dfb6f4fc229ce8f1a514fc`.
**Test file:** `tests/runtime/wp-smoke.php`.

Added two isolated runtime cases for an individual sale price configured without an individual regular-price value:

1. Simple product: remove the individual regular-price metadata, retain the individual sale price and tier rule, then verify that the rendered table shows the expected 25% discount.
2. Variation: repeat the same sale-only setup for a disposable variation and verify the same percentage.

The assertions ensure the tier-table percentage uses the configured individual sale price rather than falling back to the product's default price. Temporary metadata, global pricing state and the variation fixture are cleaned up.

**Validation:** Runtime CI [#49748247034](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49748247034) — SUCCESS on PHP 8.2 and 8.5. Static CI [#49748247116](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49748247116) — SUCCESS on PHP 8.2, 8.3, 8.4 and 8.5. No production-code change was made in this package. Local Herd and live-store acceptance have not been run.


## 280. Customer Pricing — verify sale-price percentage tiers in the cart (2026-12-16)

**Test commit:** `c9d15cc4a42d17a33b8c1e51685c22365a177f64`.
**Test file:** `tests/runtime/wp-smoke.php`.

Added final cart-price assertions for percentage-based quantity tiers using configured sale prices:

1. B2B group sale price 70.00 and 25% discount at quantity 5 return unit price **52.50**.
2. Individual customer sale price 70.00 and 25% discount at quantity 5 also return unit price **52.50**.

This complements the earlier tier-table HTML assertions: it checks the actual price returned by the pricing callback, not only the displayed percentage.

**Validation:** Runtime CI [#49778145319](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49778145319) passed on PHP 8.2 and 8.5 on its successful second attempt, including runtime smoke and browser acceptance. Static CI [#49778145276](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49778145276) passed on PHP 8.2, 8.3, 8.4 and 8.5. Local Herd and live-store acceptance have not been run.


## 281. WooCommerce Blocks — variation cart-item data resolves its parent product (2026-12-16)

**Production fix commit:** `946a6ffc95aaa68f1c93a9b942a2647ea947e8b3`.
**Regression-test commit:** `748aa34ca58cc99a8d54a38838584f164158c94e`.
**Files:** `includes/class-b2bking.php`, `tests/runtime/wp-smoke.php`.

Fixed the variation branch of `add_custom_cart_item_data()`: it now loads the variable parent from the supplied parent product ID before invoking the variation-specific min/max helper. The previous code passed `$parent_product` without assigning it, causing an undefined-variable warning when WooCommerce built cart-item data for a variation.

Added an isolated runtime regression that calls the actual method on the `B2bking` plugin instance with a disposable variation and empty cart. Dynamic Rules calculations are temporarily disabled so the test focuses on the parent-product argument. The test captures PHP warnings and asserts that no warning mentioning `$parent_product` is emitted, while the method returns cart-item data. State is restored after the call.

**Validation:** Full Runtime CI [#49779683664](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49779683664) passed on PHP 8.2 and 8.5. Full Runtime CI for the explicit regression-test commit [#49780401080](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49780401080) also passed on PHP 8.2 and 8.5, including browser acceptance. Static CI [#49780401176](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49780401176) passed on PHP 8.2, 8.3, 8.4 and 8.5. Local Herd/live-store acceptance has not been run.


## 282. Customer Pricing — verify sale-based percentage-tier prices for variations in the cart (2026-12-16)

**Test commit:** `7f8767e10e984fbae5ae6828b28c66662c64657c`.
**Test file:** `tests/runtime/wp-smoke.php`.

Extended cart-price coverage to a disposable WooCommerce variation. The actual tier-pricing callback must return unit price **52.50** for a 70.00 sale-price base with a 25% discount at quantity 5 in each of these cases:

1. B2B group sale price, with group regular price 80.00.
2. Individual customer sale price, with individual regular price 80.00.
3. Individual sale price only, with no individual regular-price metadata.

The fixture puts the variation in an isolated cart at quantity 5 and calls `b2bking_tiered_pricing_fixed_price()`. This checks the resulting cart price and complements the existing variation tier-table percentage tests.

**Validation:** Runtime CI [#49781256096](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49781256096) passed on PHP 8.2 and 8.5, including browser acceptance. Static CI [#49781255935](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49781255935) passed on PHP 8.2, 8.3, 8.4 and 8.5. Local Herd and live-store acceptance have not been run.


## 283. Dynamic Rules — preserve search/filter refreshes during an active list request (2026-12-16)

**Production fix commit:** `4dead85fd84b947ff5d2d072b3998098f0d796df`.
**Lifecycle regression-test commit:** `d70dfb807fe2108150876079f7b4e24ba96b3b28`.
**Deterministic browser-test commit:** `04cc12c0e9f167adfc3f71b2fd79cb234292abe9`.
**Files:** `modules/dynamic-rules/admin/assets/js/dynamic-rules-pro.js`, `tests/js/dynamic-rules-list-lifecycle.test.js`, `tests/browser/dynamic-rules.spec.cjs`.

Fixed a race in the Dynamic Rules list: when a search or filter refresh arrived during an active AJAX list request, `loadRules()` previously returned without scheduling another request. The UI could remain on the stale results and a browser search could wait indefinitely for its expected response.

The manager now sets a single `pendingLoad` flag when a list reload is requested while another is active. The old request's success/error callbacks skip stale results when this flag is set. In `complete`, the manager clears the old request state and performs one fresh load using the latest field values. Page cleanup clears the flag.

The JS lifecycle test now verifies the queued state and replay path. A deterministic Playwright scenario holds the first empty-search request, changes the search input while it is in flight, then releases the first request and confirms that the follow-up AJAX request contains the new term and returns the matching rule.

**Validation:** Static CI [#49782543851](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49782543851) passed on PHP 8.2, 8.3, 8.4 and 8.5. Full Runtime CI [#49782543733](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49782543733) passed on PHP 8.2 and 8.5, including the delayed-request Playwright test, Dynamic Rules admin-ajax HTTP, MyISAM Price Storage, MCP Adapter HTTP transport, deactivation/reactivation and activation without WooCommerce. Local Herd/live-admin acceptance has not been run.


## 284. Dynamic Rules — cancel stale loading and entrance-animation timers (2026-12-16)

**Production fix commit:** `cb643f295f0ab9e0ff308cebf204018f111f3313`.
**Regression-test commit:** `da77321be280664bac84237ad28f2cc497c954cc`.
**Files:** `modules/dynamic-rules/admin/assets/js/dynamic-rules-pro.js`, `tests/js/dynamic-rules-list-lifecycle.test.js`.

Fixed two overlapping-timer cases in the Dynamic Rules list. A delayed hide callback from the previous request could hide the next loading state too early, and a pending entrance animation could be applied to cards rendered by a newer list result.

Every new `showLoading()` cycle now cancels the previous `loadingTimeout` and `animationTimeout`, clears both references and only then records the new start time. The lifecycle regression verifies that both prior timers are cancelled and reset before the next cycle begins.

**Validation:** Static CI [#49786938510](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49786938510) passed on PHP 8.2, 8.3, 8.4 and 8.5. Full Runtime CI [#49787176297](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49787176297) passed on PHP 8.2 and 8.5, including browser acceptance and all runtime integration checks. Local Herd and live-store acceptance have not been run.


## 285. Dynamic Rules — make saved preferences safe when localStorage is blocked (2026-12-16)

**Production fix commit:** `01b1d6ed4aa46a666f98aa828e004763bfc9dff7`.
**Regression-test commit:** `dcbef3416f3fa5601a82b68a97ecc91488319a8e`.
**Files:** `modules/dynamic-rules/admin/assets/js/dynamic-rules-pro.js`, `tests/js/dynamic-rules-list-lifecycle.test.js`.

Replaced unguarded preference reads/writes with `getStoredPreference()` and `setStoredPreference()`, which catch browser storage-access exceptions so a blocked `localStorage` cannot interrupt the Dynamic Rules admin page. Stored view is now restricted to `grid` and `list`; stored items-per-page is accepted only for the options actually rendered by the interface (20, 50, 100). Invalid values fall back to the defaults.

The JS regression executes the actual preference methods in a VM with a `localStorage` accessor that throws, then verifies the UI state falls back without throwing. It also checks normal persistence and invalid stored values.

**Validation:** Static CI [#49787545476](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49787545476) passed on PHP 8.2, 8.3, 8.4 and 8.5. Full Runtime CI [#49787176297](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49787176297) passed on PHP 8.2 and 8.5, including browser acceptance and the complete runtime integration sequence. Local Herd and live-store acceptance have not been run.


## 286. Group Rules Pro — guard saved preferences when localStorage is blocked (2026-12-16)

**Production fix commit:** `e0b9afa4e6b4896a5f15ed07aa2ba18f861dc21b`.
**Regression-test commit:** `bce139145793fc3b0863c83fcf7a701afaaeed93`.
**Files:** `modules/group-rules/admin/assets/js/group-rules-pro.js`, `tests/js/group-rules-preference-storage.test.js`.

Replaced direct Group Rules Pro preference reads/writes with guarded `getStoredPreference()` / `setStoredPreference()` methods. A browser-blocked `localStorage` now falls back safely instead of interrupting page initialization or preference changes. Saved view is restricted to grid/list, and page size to the actual select options 20/50/100.

Added a VM regression test using a throwing `localStorage` accessor; it also verifies normal persistence and rejects invalid stored values.

**Validation:** Static CI [#49788501790](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49788501790) passed on PHP 8.2, 8.3, 8.4 and 8.5. Full Runtime CI [#49788467563](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49788467563) passed on PHP 8.2 and 8.5, including browser acceptance and all runtime integration steps. Local Herd and live-store acceptance have not been run.


## 287. Group Rules Pro — queue list refreshes while an earlier request is active (2026-12-16)

**Production fix commit:** `8a68daf869e77e2e324bb5c2a50c004389940d68`.
**Regression-test commit:** `f3eca57156754f9298af701bfde16a03bbb0c75a`.
**Files:** `modules/group-rules/admin/assets/js/group-rules-pro.js`, `tests/js/group-rules-list-lifecycle.test.js`.

Fixed the Group Rules Pro list loader so search/filter refreshes are not dropped when an AJAX list request is already active. A single `pendingLoad` flag records the need to refresh; the older response is not rendered while that flag is set; the completion handler starts one follow-up request using the latest filter inputs. Page cleanup resets the pending state.

Added a VM regression around the actual `loadRules()` method with a controllable AJAX stub. It checks queuing, suppression of stale results, exactly one follow-up request, and rendering of the response for the latest search term.

**Validation:** Runtime CI [#49789381342](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49789381342) passed on PHP 8.2 and 8.5. Static CI [#49789449053](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49789449053) passed on PHP 8.2, 8.3, 8.4 and 8.5. Local Herd/live-admin acceptance has not been run.


## 288. Group Rules Pro — cancel stale timers when a new loading cycle starts (2026-12-16)

**Production fix commit:** `9582962a4fefb587624445ce9fc3d13689faeb1a`.
**Regression-test commit:** `59470e48724137f83e7defe9a0817ebf92241be4`.
**Files:** `modules/group-rules/admin/assets/js/group-rules-pro.js`, `tests/js/group-rules-list-lifecycle.test.js`.

A new Group Rules Pro loading cycle now cancels the previous cycle's deferred loading-hide and entrance-animation timers before recording the new start time. This prevents an old result's delayed callbacks from changing the interface while a newer result is loading.

Added a lifecycle assertion against the actual `showLoading()` method, checking that both timer IDs are cancelled and cleared before the new cycle begins.

**Validation:** Runtime CI [#49789869101](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49789869101) passed on PHP 8.2 and 8.5. Static CI [#49789868978](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49789868978) passed on PHP 8.2, 8.3, 8.4 and 8.5; the explicit timer-regression test also passed in Static CI [#49862267254](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49862267254) on all four PHP versions. Local Herd/live-admin acceptance has not been run.

## 289. Group Rules Pro — start a fresh loading cycle for every list request (2026-12-16)

**Production fix commit:** `df5e861b43f8ed7af9a186df8ca3780139124145`.
**Regression-test commit:** `82cf67505cc547e3654189284a351f14cf06646f`.
**Files:** `modules/group-rules/admin/assets/js/group-rules-pro.js`, `tests/js/group-rules-list-lifecycle.test.js`.

The list loader previously checked the legacy server-rendered `#rules_loading` element before deciding whether to call `showLoading()`. The script actually manages a separate `.b2bking_group_rules_pro_loading_container`, so the legacy element did not reliably describe the active loading state. A new request could therefore skip the fresh loading cycle and leave delayed callbacks from the preceding result active.

Every newly started AJAX list request now starts a fresh loading cycle. The existing `showLoading()` method cancels the previous loading-hide and entrance-animation timers. A queued refresh still waits for the active request to complete and starts its own cycle only when the follow-up request begins.

The lifecycle regression counts loading-cycle starts: one for the initial request, none for a refresh queued behind it, and a second one when the queued request actually starts.

**Validation:** Static CI [#49875752086](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49875752086) passed on PHP 8.2, 8.3, 8.4 and 8.5. Full Runtime CI [#49875744694](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49875744694) passed on PHP 8.2 and 8.5, including browser acceptance. Local Herd and live-admin acceptance have not been run.


## 290. Group Rule editor — escape dynamic text in the preview (2026-12-16)

**Production fix commit:** `6eaeb17c4773e1d7819929a6ce27c9a86b823e7a`.
**Regression-test commit:** `11d1878dc6771f262469aed4bcabd0720da40fac`.
**Test-fixture correction commit:** `adb5fdef016a6aa9c12c79fa554b386f471bcc8e`.
**Files:** `modules/group-rules/admin/assets/js/group-rule-pro-editor.js`, `tests/js/group-rule-pro-editor-preview.test.js`.

The Group Rule editor builds a preview string and inserts it with jQuery `.html()`. Rule names and customer-group labels were included in that HTML without escaping. Although the PHP template correctly emitted group names as text, the preview renderer could turn that text back into active markup.

Added `escapeGroupRuleEditorPreviewText()` and applied it to every dynamic text value inserted into the preview while preserving the intended `<strong>` formatting. Added a VM regression with HTML-like payloads in both the rule name and target-group label. The test fixture also supplies the rolling-period translation strings that the preview's condition-label map reads during initialization.

**Validation:** Static CI [#49876536027](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49876536027) passed on PHP 8.2, 8.3, 8.4 and 8.5, including the preview-injection regression test. Full Runtime CI [#49876339240](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49876339240) passed on PHP 8.2 and 8.5, including browser acceptance. Local Herd and live-admin acceptance have not been run.

## 291. Group Rules Pro — roll back rule post fields when metadata persistence fails (2026-12-16)

**Production fix commit:** `2a38edc4f12ec1b588eda061a542bd17c429d75e`.
**Runtime regression-test commit:** `4f1475c76cb4d9110313cae96f226c73abe83593`.
**Files:** `modules/group-rules/class-group-rules-pro.php`, `tests/runtime/wp-smoke.php`.

The editor updates an existing rule's post title and publishes it before writing the current and legacy metadata set. The metadata writer already snapshots and restores metadata when any write fails, but the post row was not restored. A failed update could therefore leave the rule with a changed title or status even though the save request returned an error.

The handler now snapshots the existing rule's original title and status before updating the post. If metadata persistence fails, it restores the metadata snapshot and then restores the original post title/status. A new rule is still deleted on a failed metadata save. If restoring the existing post itself fails, the AJAX response reports that separately instead of claiming the entire record was restored.

The runtime regression creates a disposable draft Group Rule, changes its title and status, forces an update of `b2bking_rule_name` to fail through WordPress's `update_post_metadata` filter, verifies that `persist_rule_meta()` reports failure and then asserts that the previous metadata, title and draft status are restored.

**Validation:** Static CI [#49877401209](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49877401209) passed on PHP 8.2, 8.3, 8.4 and 8.5. Runtime smoke tests in [#49877401310](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49877401310) passed on PHP 8.2 and 8.5; browser acceptance was still running at the time of this update. Local Herd/live-admin acceptance has not been run.

## 292. Group Rules Pro — reject partially numeric destination IDs (2026-12-16)

**Production fix commit:** `4cb9ccf49e320eafae94ebeea1dade1e131a1ad2`.
**Runtime regression-test commit:** `a454b05059f8de5fec4a78ff027381ff5758d797`.
**Files:** `modules/group-rules/class-group-rules-pro.php`, `tests/runtime/wp-smoke.php`.

The save handler previously passed the destination group value through the legacy `parse_group_id()`, which removes `group_` and then casts the result to an integer. Inputs such as `group_123abc` could therefore be interpreted as group ID 123 and pass the existence check.

Added a strict `get_valid_group_id()` parser for the save endpoint. It accepts a positive decimal ID with or without the optional `group_` prefix, normalizes leading zeroes and rejects suffixes, zero, overflow and non-scalar request values. The legacy parser remains unchanged for existing stored data and evaluator compatibility.

The runtime regression covers valid prefixed/numeric IDs and rejects partially numeric strings, zero, integer overflow and arrays.

**Validation:** Static CI [#49877720269](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49877720269) passed on PHP 8.2, 8.3, 8.4 and 8.5, including the target-ID regression. Runtime smoke tests in [#49877720246](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49877720246) passed on PHP 8.2 and 8.5; browser acceptance was still running at the time of this update. Local Herd/live-admin acceptance has not been run.

## 293. Group Rule editor — escape the save-success notification text (2026-12-17)

**Production fix commit:** `ee0160b7a9a9e8c71027c3d60e39c597d8c0ca99`.
**Regression-test commit:** `385e2217f088c92557c387c0c55d2fcfa287470e`.
**Files:** `modules/group-rules/admin/assets/js/group-rule-pro-editor.js`, `tests/js/group-rule-pro-editor-preview.test.js`.

The editor's save-success notification assembled HTML by concatenating the localized `grpro_rule_saved_successfully` string directly into a `<span>`. A translation containing markup could therefore be interpreted as HTML even though the rule preview itself already escaped dynamic text.

The notification now passes the localized string through `escapeGroupRuleEditorPreviewText()` before HTML insertion. Added a VM regression that supplies an HTML-like translation value, executes the actual notification renderer and verifies that the raw markup is absent while its escaped text is present.

**Validation:** Static CI [#49916392669](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49916392669) passed on PHP 8.2, 8.3, 8.4 and 8.5. The complete WordPress/WooCommerce runtime workflow [#49916392711](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49916392711) passed on PHP 8.2 and 8.5, including PHP smoke tests, Group Rules/Dynamic Rules browser acceptance, admin-AJAX HTTP checks, MyISAM Price Storage, MCP Adapter HTTP transport, deactivation/reactivation and activation without WooCommerce. Local Herd/live-admin acceptance has not been run.

## 294. Group Rules Pro — sanitize formatted threshold HTML (2026-12-17)

**Production fix commit:** `c1c5ab6c54eec03e87f66bd2c0a80b9fadd9ddf7`.
**Runtime regression-test commit:** `e09d39a40db6596c8914aa2da52a74abc97467b1`.
**Files:** `modules/group-rules/class-group-rules-pro.php`, `tests/runtime/wp-smoke.php`.

The Group Rules list intentionally inserts `threshold_formatted` as HTML so WooCommerce's `wc_price()` markup can display correctly. When WooCommerce formatting was unavailable, the backend returned the raw threshold value; malformed legacy metadata could therefore reach the HTML template without sanitization.

Added `sanitize_threshold_display()` to preserve allowed price markup while applying WordPress KSES filtering to the final display value. Non-scalar values are rejected. A runtime regression verifies that WooCommerce amount/`bdi` markup remains available while an event-handler attribute and script tag are removed.

**Follow-up fix:** `fa8677ba2df129289ac34348330a4c8701b5e78a` explicitly adds the safe `bdi` element (with only its `dir` attribute) to the standard post allow-list before calling `wp_kses()`. The first runtime attempt showed that the default allow-list in the CI WordPress environment did not retain this WooCommerce price wrapper.

**Validation:** Static CI [#49916392669](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49916392669) passed on PHP 8.2, 8.3, 8.4 and 8.5. The complete WordPress/WooCommerce runtime workflow [#49916392711](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49916392711) passed on PHP 8.2 and 8.5, including PHP smoke tests, Group Rules/Dynamic Rules browser acceptance, admin-AJAX HTTP checks, MyISAM Price Storage, MCP Adapter HTTP transport, deactivation/reactivation and activation without WooCommerce. Local Herd/live-admin acceptance has not been run.

## 295. Group Rules Pro — keep legacy and current status metadata in sync (2026-12-17)

**Production fix commit:** `cd71907fbdf9ec03fd76707084710aaea3ba2f90`.
**Runtime regression-test commit:** `fb99fc070651285f97e7416969b0edbeea8120ba`.
**Test fixture-order correction commit:** `823d8b79230b77142f225b7f33dfbfbfa82d4b06`.
**Files:** `modules/group-rules/class-group-rules-pro.php`, `tests/runtime/wp-smoke.php`.

The individual status-toggle endpoint previously wrote the legacy `b2bking_post_status_enabled` and current `b2bking_rule_enabled` metadata keys independently, then reported success without checking either write. If one metadata update failed, the list and the evaluator could read different enabled states.

The endpoint now updates both keys through the existing `persist_rule_meta()` operation. It verifies the writes and restores the previous metadata snapshot when either update fails; the endpoint reports an error instead of returning false success. The test creates an isolated published rule, forces the second metadata write to fail, and verifies that both status values remain at their original disabled state.

**Validation:** Static CI [#49916392669](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49916392669) passed on PHP 8.2, 8.3, 8.4 and 8.5. The complete WordPress/WooCommerce runtime workflow [#49916392711](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49916392711) passed on PHP 8.2 and 8.5, including PHP smoke tests, Group Rules/Dynamic Rules browser acceptance, admin-AJAX HTTP checks, MyISAM Price Storage, MCP Adapter HTTP transport, deactivation/reactivation and activation without WooCommerce. Local Herd/live-admin acceptance has not been run.


## 296. Group Rules Pro — make bulk status changes atomic and reload actual state after errors (2026-12-17)

**Production commits:** `fb60ba1045c971ca9e9250cad7a3dbae1ab81c4a` (server-side bulk transaction), `4442dd19f91857575c290ad4b110d59b36246bb5` (admin UI refresh).
**Regression-test commits:** `245dd60389027bcbce4a2d34003c6cc36f6769af` (WordPress runtime rollback test), `3b22f0097fbe91ea87a2c68b4322b56ddd2a9ec5` (JavaScript failure-path test).
**File:** `modules/group-rules/class-group-rules-pro.php`, `modules/group-rules/admin/assets/js/group-rules-pro.js`, `tests/runtime/wp-smoke.php`, `tests/js/group-rules-list-lifecycle.test.js`.

Bulk enable/disable previously updated each rule's compatibility metadata independently. A later failed write could leave earlier rules changed and could leave the failing rule with conflicting metadata, while the endpoint still returned success.

Added a bulk status persistence operation that validates all selected Group Rule posts, snapshots both status keys for every selected rule before writing, verifies each update, and restores every selected key if any write fails. The AJAX handlers now return an error and distinguish a successful rollback from a failed rollback.

The admin UI previously forced all selected controls to the opposite state on failure. That was incorrect for a mixed selection and for transport errors where the server may already have committed the request. It now reloads the list from the server after either kind of failure. Added runtime rollback coverage for a failure on a later selected rule and JavaScript coverage for failed responses and transport errors in both bulk actions.

**Validation:** Static CI [#49916392669](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49916392669) passed on PHP 8.2, 8.3, 8.4 and 8.5. The complete WordPress/WooCommerce runtime workflow [#49916392711](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49916392711) passed on PHP 8.2 and 8.5, including PHP smoke tests, Group Rules/Dynamic Rules browser acceptance, admin-AJAX HTTP checks, MyISAM Price Storage, MCP Adapter HTTP transport, deactivation/reactivation and activation without WooCommerce. Local Herd/live-admin acceptance has not been run.


## 297. Group Rules Pro — roll back a partially failed drag-and-drop order update (2026-12-17)

**Production fix commit:** `d96bdfd5fef67fcca5c29b1e1f9d2f6407d9fb21`.
**Runtime regression-test commit:** `3cbdbab5315011c92f74132ffb353940aa32e869`.
**Files:** `modules/group-rules/class-group-rules-pro.php`, `tests/runtime/wp-smoke.php`.

The order endpoint validated the complete submitted list before updating records, but ignored the return value from each direct SQL `menu_order` update. A database error on a later row could therefore leave earlier rules reordered while the endpoint still reported success.

Moved persistence into `persist_rule_order()`. It snapshots the original position of every selected Group Rule, verifies each SQL update result, and restores all original positions if an update fails. Post caches are cleared after both successful writes and rollback attempts. The endpoint reports whether rollback was successful instead of returning a false success.

Added a runtime regression with two disposable rules. A WordPress query filter deliberately makes the second SQL update fail after the first succeeds; the test verifies that both original positions are restored.

**Validation:** Static CI [#49916392669](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49916392669) passed on PHP 8.2, 8.3, 8.4 and 8.5. The complete WordPress/WooCommerce runtime workflow [#49916392711](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49916392711) passed on PHP 8.2 and 8.5, including PHP smoke tests, Group Rules/Dynamic Rules browser acceptance, admin-AJAX HTTP checks, MyISAM Price Storage, MCP Adapter HTTP transport, deactivation/reactivation and activation without WooCommerce. Local Herd/live-admin acceptance has not been run.


## 298. Group Rules Pro — report partial failures during bulk deletion (2026-12-17)

**Backend commit:** `0f7888c426d729e3578d5fd5d999c0dfc28e0424`.
**Runtime regression-test commit:** `5add3b56fd08cf64e08a94b9f7be2219fc8e6e69`.
**Admin UI commit:** `6de5da52d3fbdcaeb558f6e49c3da41b36c19d42`.
**JavaScript regression-test commit:** `621a209efca3e225c56abdda5acef415bea850d6`.
**Files:** `modules/group-rules/class-group-rules-pro.php`, `modules/group-rules/admin/assets/js/group-rules-pro.js`, `tests/runtime/wp-smoke.php`, `tests/js/group-rules-list-lifecycle.test.js`.

The bulk-delete endpoint previously ignored the return value of `wp_delete_post()` and skipped records that were missing or not Group Rules, then unconditionally returned success. A failed deletion in the middle of a selection could therefore leave records in place while the administrator saw a successful result.

Added `delete_group_rules()` to validate every selected ID and post type, collect deleted and failed IDs, and invalidate the list cache whenever at least one record was actually removed. The endpoint now reports a partial failure instead of false success. The admin UI reloads the authoritative list after a failed response or transport error because some deletions may already have completed.

The runtime regression forces WordPress to refuse deletion of one selected Group Rule, verifies the other selected rule is removed and the failure is reported, then verifies successful cleanup and rejects an ordinary post. The JavaScript regression verifies list refresh after both a partial-failure response and a transport error.

**Validation:** Static CI [#49916392669](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49916392669) passed on PHP 8.2, 8.3, 8.4 and 8.5. The complete WordPress/WooCommerce runtime workflow [#49916392711](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49916392711) passed on PHP 8.2 and 8.5, including PHP smoke tests, Group Rules/Dynamic Rules browser acceptance, admin-AJAX HTTP checks, MyISAM Price Storage, MCP Adapter HTTP transport, deactivation/reactivation and activation without WooCommerce. Local Herd/live-admin acceptance has not been run.



## 299. Admin assets — make the shared script dependency graph explicit (2026-12-17)

**Production commits:**
- `fd29b39f6b0f6840b95ccae581d50b1cfd170376` — Tippy depends on Popper.
- `91f39ebea4360649852738d9724d231dc07daa2a` — Semantic UI depends on jQuery; `b2bking_admin_script` depends on jQuery and Semantic UI.
- `71f2992538b08cda514d9968932f65496b8ed550` — shared admin script dependencies are built from the handles actually enqueued on the current screen.
- `85ff67fbfe77be43f7fec77267c5d81ec2b4f216` — global admin notice script depends on jQuery.

**Browser regression-test commits:** `b90c366e27b038fcbab839f4309c70afca3d4336`, `6053e17257a71e74ee95d49217f7f02d8ae7d37c`, `dde0f8b6401856620d8faba0717dd3f845461735`, `6d63f980992aa28a0ea38b426e19fd69b617fcf3`, `babf8950ac689598389597d06923e54e54330378`, `65338e52d34d84ae1f861e0ff133c401cd4dfe78`.
**Runtime regression-test commit:** `fdfd3cc9d91bb953fcc5030b816cc9259347302a`.
**Files:** `admin/class-b2bking-admin.php`, `tests/browser/admin-dashboard.spec.cjs`, `tests/runtime/wp-smoke.php`.

The first dependency review found several places where enqueue-call order was relied on without declaring the WordPress script dependency. Tippy requires the global Popper object; Semantic UI and the main B2BKing admin script require jQuery; the shared admin script uses SweetAlert2, Popper/Tippy, Select2 and, on B2BKing screens, Chartist tooltip; the global admin notice script starts through jQuery.

The final shared dependency builder, `get_global_admin_script_dependencies()`, only includes handles actually enqueued for the current screen. SweetAlert2 is omitted on the existing conflict/compatibility screens, Select2 is omitted on the Welaunch single-variations screen, and Chartist tooltip remains limited to B2BKing admin screens. Runtime tests cover the normal profile, a B2BKing screen without SweetAlert2, and the Welaunch screen without Select2. This avoids adding a dependency on a handle that the same screen intentionally skips.

Browser regressions verify Popper executes before Tippy, jQuery and Semantic UI execute before `admin.js`, shared UI libraries are available before `adminglobal.js`, and jQuery is present before `adminnotice.js`. The profile-page Select2 assertion accepts the real WooCommerce `wc-select2`/`selectWoo` handles and the bundled compatible file names instead of assuming the CodeMatrix copy is always the active script.

**Compatibility decisions:** no UI library was removed or replaced. Chartist remains available on B2BKing AJAX navigation shells because Dashboard/Reports content may be inserted without a full page reload. WooCommerce-provided Select2 handles are accepted rather than overwritten. Plugin Update Checker remains stored as an unused bundled library; its old license/updater integration remains removed, and the library is not part of this asset cleanup.

**Validation:** Static CI [#49936030918](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49936030918) passed PHP 8.2, 8.3, 8.4 and 8.5. Full WordPress/WooCommerce runtime CI [#49936030908](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49936030908) passed on PHP 8.2 and 8.5, including all 40 browser tests, Dynamic Rules HTTP, MyISAM Price Storage, MCP Adapter HTTP, reactivation and activation without WooCommerce. Local Herd/live-admin acceptance has not been run.

**Status:** first admin-asset dependency-graph pass complete. The wider third-party dependency inventory and repo-wide JavaScript modernization remain open. No mass rename or broad library removal was performed.


## 300. Admin assets — declare direct dependencies for module and dashboard scripts (2026-12-17)

**Production commits:**
- `4b771f1e2d5bd3f58e61ff78ba43467392207b0e` — Dynamic Rules list declares jQuery UI Sortable and SweetAlert2.
- `262cf52d403ac3f5eb9cffed21251762fba1c6ec` — Dynamic Rule editor declares Select2.
- `cd224b277151c299fce9367268ac6d0e535f99b4` — Group Rules list declares jQuery UI Sortable and SweetAlert2.
- `f6f69bf669d9af6ad4f0a34037b5e7ab53a349d6` — dashboard Semantic UI and `admin.js` declare jQuery and Semantic UI dependencies.

**Runtime regression-test commits:** `d2af280240defb6da2e9edb6dfc59a52cd0b605a`, `605b949712d347ac3f448ee05d465d3cb8f4ea96`, `463527ba8ec1058241aeae80c4bdde9c40d7beca`.
**Files:** `modules/dynamic-rules/class-dynamic-rules-pro.php`, `modules/group-rules/class-group-rules-pro.php`, `admin/class-b2bking-admin.php`, `tests/runtime/wp-smoke.php`.

The wider admin-asset scan found three additional missing direct dependencies. The Dynamic Rules and Group Rules list scripts call SweetAlert2 and jQuery UI Sortable but declared only jQuery. The Dynamic Rule editor initializes Select2 fields without declaring the Select2 handle. The older top-level dashboard enqueue path also loaded Semantic UI and `admin.js` without declaring their jQuery/Semantic UI requirements.

Added explicit dependencies to the scripts that consume those libraries. Runtime smoke now invokes the module enqueue methods, reads their registered WordPress script handles, and verifies the direct dependency arrays. It also invokes the dashboard resource enqueue method and checks the Semantic UI and `admin.js` dependency chain. The test loads module class files only when their classes are absent, avoiding duplicate declarations when the normal plugin bootstrap has already included them.

**Validation:** Static CI [#49986152111](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49986152111) passed on PHP 8.2, 8.3, 8.4 and 8.5. Full WordPress/WooCommerce runtime CI [#49986152038](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49986152038) completed successfully on PHP 8.2 and 8.5, including the new dependency assertions, browser acceptance, admin-AJAX, MyISAM Price Storage, MCP Adapter HTTP, reactivation, and activation without WooCommerce. Local Herd/live-admin acceptance has not been run.

**Status:** module and dashboard dependency corrections are implemented and runtime-smoke verified. Continue the wider third-party dependency inventory before starting mass JavaScript modernization. No libraries were removed or replaced.


## 301. Customer Pricing — modernize local state declarations (2026-12-17)

**Production commit:** `e305b76ed16e1d0140d4064d7c89df33319dcfe1`.
**Regression-test commits:** `3cc7059ae336836938f5ddb53357671f43b2102f`, `82ae488447ac8d4b9d24b095ec2443f5c81a868c`.
**Files:** `modules/customer-pricing/customer-pricing.js`, `tests/js/customer-pricing-lifecycle.test.js`.

Replaced all 40 function-scoped `var` declarations in the Customer Pricing admin script with block-scoped declarations. Immutable local bindings use `const`; only the product-modal generation counter and the save-all completion state (`allSucceeded`, `remaining`) use `let` because their values are incremented or changed by asynchronous callbacks.

Updated the lifecycle regression tests to assert the `const` modal/search bindings and to prevent new `var` declarations from being introduced in this module. Existing coverage for detached DOM, stale modal responses, search debounce cleanup and completion of save requests remains in place.

**Validation:** Static CI [#49986961589](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49986961589) passed on PHP 8.2, 8.3, 8.4 and 8.5, including all JavaScript regression tests. Full WordPress/WooCommerce runtime CI [#49986871960](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49986871960) completed successfully on PHP 8.2 and 8.5, including browser acceptance and all remaining HTTP/lifecycle checks. Local Herd/live-admin acceptance has not been run.

**Status:** first narrow JavaScript modernization pass complete. Continue module-by-module; do not mass-convert the large global admin or public bundles in one change.


## 302. Tiered Pricing — modernize the shared fractional-quantity utility (2026-12-17)

**Production commit:** `40d1e30c4c2a1c7544a2dac81eecb6e3ca3905af`.
**Regression-test commits:** `245cbd97505c4a318bd3fb3576235b1e821148c6`, `48e2bbb51eafd274316774827d831d384bf256da`, `62f181adebc3278a018d1fe34e411605d2870d20`.
**Files:** `public/assets/js/tiered-pricing-utils.js`, `tests/js/tiered-pricing-utils.test.js`.

Converted all 15 function-scoped `var` declarations in the shared tier utility to block-scoped declarations. Immutable intermediate values use `const`; only the running total and loop index use `let`. The module remains UMD/CommonJS-compatible and preserves its four exported helper names and calculation behavior.

Added a regression test that prevents `var` declarations from returning and verifies the two mutable bindings. Existing tests continue to cover localized fractional parsing, range matching, and minimum/step alignment.

**Validation:** Static CI [#49987307818](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49987307818) passed on PHP 8.2, 8.3, 8.4 and 8.5, including the full JavaScript regression suite. Full WordPress/WooCommerce runtime CI [#49987144500](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49987144500) completed successfully on PHP 8.2 and 8.5, including browser acceptance and all HTTP/lifecycle checks. Local Herd/live-admin acceptance has not been run.

**Status:** this small shared helper is modernized. Continue with isolated admin modules before attempting the large `adminglobal.js` or `public.js` files.


## 303. Registration Files — modernize module state and preserve migration lifecycle (2026-12-17)

**Production commit:** `91e7d328ea4f3ce9d98af32ac6517c8a061d78aa`.
**Regression-test commit:** `35b574efed36a1853f7cedf0cd8b472d760c7516`.
**Files:** `modules/registration-files/registration-files.js`, `tests/js/registration-files-lifecycle.test.js`.

Converted all 26 local `var` declarations in the Registration Files admin module to `const`/`let`. Configuration, request references, event controller and DOM bindings are constant; the active status, polling/runner flags, timers, in-flight request reference, detached modal and page-active flag remain mutable.

Added lifecycle regression coverage for the explicit state bindings, timer/listener cleanup, and the intentional non-abort policy for an in-flight server migration slice. The runner still ignores completion callbacks after the page has detached and does not schedule another slice.

**Validation:** Static CI [#49987634540](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49987634540) passed on PHP 8.2, 8.3, 8.4 and 8.5, including all JavaScript regression tests. Full WordPress/WooCommerce runtime CI [#49987593317](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49987593317) completed successfully on PHP 8.2 and 8.5, including browser acceptance and all HTTP/lifecycle checks. Local Herd/live-admin acceptance has not been run.

**Status:** Registration Files is modernized and static-regression verified. Runtime/browser validation remains in progress.


## 304. Price Storage — modernize local state and retain lifecycle guarantees (2026-12-17)

**Production commit:** `c55862c6edbeb35ae3e3c31fb6da4c94af6cbfa4`.
**Regression-test commit:** `7f103d08fa12688a9a1b31483c3dfb7dc50135e1`.
**Files:** `modules/price-storage/price-storage.js`, `tests/js/price-storage-lifecycle.test.js`.

Converted all 52 local `var` declarations in the Price Storage admin module to `const` and `let`. The active migration state, polling/browser-runner flags, timer handles, detached modal, previous state, count labels/bounds and page-active flag remain mutable; configuration, controller, DOM references and per-callback values are constant.

Extended the lifecycle regression test to prohibit `var` declarations and assert the intended mutable bindings. Existing checks for delayed notice scrolling, page-generation guards and cleanup remain in place. No request behavior or timer lifecycle was changed.

**Validation:** Static CI [#49987821524](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49987821524) passed on PHP 8.2, 8.3, 8.4 and 8.5. Full WordPress/WooCommerce runtime CI [#49987815224](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49987815224) completed successfully on PHP 8.2 and 8.5, including browser acceptance, admin-AJAX, MyISAM Price Storage, MCP Adapter HTTP, reactivation, and activation without WooCommerce. Local Herd/live-admin acceptance has not been run.

**Status:** Price Storage is modernized and static-regression verified; runtime/browser validation is still in progress.


## 305. Admin dashboard — modernize local declarations in admin.js (2026-12-17)

**Production commit:** `2a7879225152db102935e4a76654d35b575e2cf9`.
**Regression-test commits:** `0d1e8e08c5100fe186d0a3d969e0396b2088857f`, `74e2f786e0f6d5985863c009d78a8edbfa986bab`.
**Files:** `admin/assets/js/admin.js`, `tests/js/admin-script-declarations.test.js`.

Replaced all 70 local `var` declarations with `const` or `let`. Five bindings that are reassigned remain mutable: the restored accordion state, email toggle prior state, settings-search focus target, search target collection, and accordion title resolved per match. Other local references and response values use `const`. The script's jQuery, Semantic UI, WordPress Media and tab interactions were not otherwise changed.

Added a regression test to prohibit `var` declarations and verify representative immutable/mutable bindings. Existing dashboard browser coverage continues to verify that jQuery and Semantic UI load before `admin.js`.

**Validation:** Static CI [#49988588980](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49988588980) passed on PHP 8.2, 8.3, 8.4 and 8.5, including the complete JavaScript regression suite. Runtime CI [#49988305224](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/49988305224) passed WordPress/WooCommerce runtime smoke on PHP 8.2 and 8.5; both jobs are currently in browser acceptance. Local Herd/live-admin acceptance has not been run.

**Status:** local declarations modernized and static-regression verified. Runtime/browser validation remains in progress.


## 329. Custom quote — clarify local binding mutability (2026-12-17)

**Production commit:** `47ec2a8da7e4b427ccc720ef3a2ba9dfb1bd0ea1`.
**Regression-test commit:** `d1f0d98808d7179c72fbeb07798edca330fb8047`.
**Files:** `public/assets/js/public.js`, `tests/js/public-script-declarations.test.js`.

В обработчике отправки запроса коммерческого предложения переменная `location` переведена с `var` на `let`, поскольку значение меняется в зависимости от места вызова. В `validateEmail()` ссылка на DOM-поле `emailField` переведена на `const`: сама ссылка не переназначается. Логика проверки email и отправки запроса не менялась.

Добавлен регрессионный тест на оба объявления. Проверка полного JS-набора после предыдущего прохода выявила 31 сбой из 390 тестов; среди причин есть устаревшие структурные ожидания в тестах и несоответствия в VAT lifecycle assertions. Runtime CI предыдущего прохода также завершился ошибкой; причины требуют отдельного разбора. Эти изменения пока не объявляются прошедшими CI.

**Локальная проверка:** Herd/browser acceptance не запускались.


## 330. Custom quote upload counter and JS test alignment (2026-12-17)

**Production commit:** `5a8492f26167023cbb32ad117c55a5ba007cb66c`.
**Test commits:** `0fe55483463282b7543c4baf57278fb712dbdd9f`, `95fb1cc06fc8a3e32d5d15e6d90f74e0846fab9e`, `abbd22106d15cc48e44be4a3f60cb263350e7d66`, `77e93d92db7bbc7fcd711bd402e751da65eb494e`, `3615dfbe4ccff98752859a5f0430c97cd419ea49`.
**Files:** `public/assets/js/public.js`, `tests/js/public-script-declarations.test.js`, `tests/js/public-registration-required-fields.test.js`.

Счётчик загрузки вложений `currentnr` переведён с `var` на `let`, поскольку он увеличивается в процессе обработки файлов. В тестах исправлены ошибочные регулярные выражения и границы извлечения участков исходника; обновлены проверки, которые ссылались на прежние объявления `var`, прежний разделитель Greenshift и старое форматирование ключей MIN/MAX. В тесте регистрации обновлён маркер таймера после его перевода на `let`. Проверка `selectedValue` не должна принимать закомментированное старое объявление за действующее.

На момент записи CI для последней группы тестовых изменений ещё не завершён. Предыдущий запуск подтвердил, что после исправления синтаксиса тестового файла остаются отдельные устаревшие ожидания в тестах регистрации и интеграций; часть из них исправлена этим проходом. Не заявлять набор тестов успешным до завершения CI.

**Локальная проверка:** Herd/browser acceptance не запускались.


## 331. Registration, checkout and VAT lifecycle test markers (2026-12-17)

**Test commits:** `4b7b4af51b087c6f8c99531482089e120cb74b89`, `59881c9593efd8dc9eea5e2e599a64bc59f4d1b3`.
**Files:** `tests/js/public-registration-required-fields.test.js`, `tests/js/public-vat-validation-lifecycle.test.js`, `tests/js/public-checkout-refresh-lifecycle.test.js`.

Тестовые harness-маркеры таймера регистрации, VAT generation и checkout refresh приведены к фактическим объявлениям `let` в `public/assets/js/public.js`. Это исправляет ситуацию, когда тест искал старое объявление `var` и завершался до проверки поведения callback. В предыдущем CI были также обнаружены отдельные устаревшие проверки в тестах bulk-order и других обработчиков; они остаются в списке разбора.

**CI:** запуск для последнего коммита ещё не получен/не завершён на момент записи. Результат не объявляется успешным.
**Локальная проверка:** Herd/browser acceptance не запускались.



## 332. Public JavaScript regression suite — align lifecycle and binding tests with current source (2026-12-17)

**Test commits:** `cefa919430e300bbf0f809fd2489f81dbf6a8559`, `727a91ef1cbf408f573c18407b8986f24a11dc12`, `20f405d070c33c39821c6772fe559b38ada99fc6`, `79974ec86538439dc1b95a0d3c8d382ae0e4cac5`, `13f2b994c7b11f6481c286d105cd6f7350e18904`, `20b11ca88e1d0aed03e8b73aafc5852e9d256c65`, `fabf51a3287bfcfa0399ea18d5d48c6c8449e93c`, `477e67fdc4752da4e4e06dfdbb77a0fc16fa2e81`, `80d3764abb47cd631e7ab87f74d96c7cd54d758f`.
**Files:** `tests/js/public-action-button-failure-recovery.test.js`, `tests/js/public-order-account-retry-guards.test.js`, `tests/js/public-bulkorder-search-lifecycle.test.js`, `tests/js/public-vat-validation-lifecycle.test.js`, `tests/js/public-script-declarations.test.js`, `tests/js/public-native-event-targets.test.js`.

После CI-разбора устаревшие тестовые маркеры приведены к фактическим `const`/`var` объявлениям в `public/assets/js/public.js`. Lifecycle-тест bulk-order search теперь извлекает актуальный helper и реальные границы всех трёх поисковых обработчиков. Проверка immutable bindings ограничена конкретным product-search handler, чтобы объявления из соседних обработчиков не давали ложных срабатываний. Проверки VAT snapshot и event.target учитывают действующие объявления и проверяют сам снимок элемента, а не конкретное ключевое слово объявления.

Производственный `public.js` в этом проходе не менялся: исправлялись только неверные ожидания и границы регрессионных тестов. Поведение обработчиков не ослаблялось.

**Validation:** Static CI [#50054702980](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50054702980) passed on PHP 8.2, 8.3, 8.4 and 8.5. All standalone validation tests, the complete JavaScript regression suite, JavaScript/JSX syntax checks and tracked JSON validation passed.

**Локальная проверка:** Herd/browser acceptance не запускались.



## 333. Bulk-order quantity handling — clarify mutable and immutable bindings (2026-12-17)

**Production commits:** `fb4803d0271e00cff0dd5fc85b84d0c07a660946`, `3eda3995f2ac77f363398472483e247122b95cea`.
**Regression-test commits:** `14ca973bf88a9a24d6c71852eb543552f4b46273`, `059b7fcd1896c0a8bd35da30ff1e411c632ee42a`.
**Files:** `public/assets/js/public.js`, `tests/js/public-script-declarations.test.js`.

В расчёте количества bulk-order переменные приведены к фактической изменяемости: `productID` и `cartQuantity` используют `let`, список классов и рассчитанное количество корзины — `const`. В helper суммирования связанных вариаций `variationClass` использует `let`, так как значение определяется внутри цикла. Логика ограничения остатков, суммирования количества и расчёта итогов не менялась.

Добавлен регрессионный тест, который проверяет объявления в ограниченных фрагментах helper и обработчика количества, а не ищет совпадения по всему большому файлу.

**Validation:** Static CI [#50055061178](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50055061178) passed on PHP 8.2, 8.3, 8.4 and 8.5, including the full standalone JavaScript regression suite, PHP syntax, JavaScript/JSX syntax and JSON checks.

**Локальная проверка:** Herd/browser acceptance не запускались.



## 334. Bulk-order template and request bindings (2026-12-17)

**Production commit:** `c914211ab26ce3da8b27bff85df942276eae79fb`.
**Regression-test commits:** `4ec3bd6fa18ba469bd1e0aad282cac7c48a67654`, `927ce503b14be3a3111d973338c45506727daa82`, `37bc8485411b2edd50983af93549b43e52552be0`.
**Files:** `public/assets/js/public.js`, `tests/js/public-script-declarations.test.js`.

В подготовке строки цены для новой строки bulk-order `pricetextvar` переведена на `let`, поскольку она переназначается настройками accounting subtotals и quote. В сохранении списка `productString` переведена на `let`, поскольку накапливает выбранные товары. В обработчике поиска товара объект параметров AJAX `datavar` переведён на `const`: объект создаётся один раз и передаётся в URLSearchParams без переназначения.

Добавлены регрессионные проверки фактической изменяемости всех трёх переменных. CI выявил неверную границу тестового фрагмента: объявление `pricetextvar` находится перед комментарием обработчика добавления строки, поэтому исходный фрагмент его не включал. Первая корректировка границы также не захватила объявление. В коммите `37bc8485411b2edd50983af93549b43e52552be0` граница перенесена на следующий маркер — добавление HTML-шаблона — чтобы тест включал инициализацию цены вместе с последующими переназначениями. Производственный JavaScript в этих исправлениях не менялся.

**Validation:** Minification workflow for production `public.js` passed ([#50057320769](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50057320769)). Initial Static CI [#50057460143](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50057460143) failed because the test fragment omitted the declaration. After correcting the extraction boundary, Static CI [#50058112969](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50058112969) passed on PHP 8.2, 8.3, 8.4 and 8.5. Documentation commit Static CI [#50058174146](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50058174146) also passed on all four PHP versions.

**Локальная проверка:** Herd/browser acceptance не запускались.


## 335. Cream bulk-order multi-add — scoped state bindings (2026-12-17)

**Production commit:** `5bdbe96368b1259aac12015b786301564ab37553`.
**Regression-test commit:** `3555cdcb550c6add249babf698440f9038664c9f`.
**Files:** `public/assets/js/public.js`, `tests/js/public-script-declarations.test.js`.

В обработчике массового добавления Cream bulk-order переменные приведены к фактической изменяемости: ссылка на нажатую кнопку и ссылки на массивы выбранных товаров используют `const`; локальная кнопка каждой строки также использует `const`; флаг `stop_general` использует `let`, поскольку меняется при ошибках валидации. Сами массивы остаются изменяемыми через `push()` — неизменность ссылки не ограничивает содержимое. Порядок проверки атрибутов, проверка остатков, запрос доступного количества и восстановление состояния кнопки не менялись.

Добавлен отдельный тест на ограниченный фрагмент именно этого обработчика. Он проверяет типы объявлений и фактические операции с флагом и массивами.

**Validation:** Production Static CI [#50060827214](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50060827214) passed on PHP 8.2, 8.3, 8.4 and 8.5; JS minification [#50060827272](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50060827272) passed. Initial test-only CI [#50060826942](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50060826942) выявил слишком широкую проверку имени `button`: внутри того же обработчика есть отдельное объявление с таким именем во вложенном callback. Проверка уточнена до точного инициализирующего выражения в коммите `71825c643adc8a1d18b351b421302998360d1e04`; повторный Static CI [#50060946504](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50060946504) passed on PHP 8.2, 8.3, 8.4 and 8.5. WordPress/WooCommerce runtime smoke test [#50060827158](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50060827158) ещё выполняется. Static CI документационного коммита [#50060985911](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50060985911) также выполняется.

**Локальная проверка:** Herd/browser acceptance не запускались.


## 341. Cream multiselect — guard invalid quantities and subtotals (2026-12-21)

**Production file:** `public/assets/js/public.js`.
**Regression tests:** `tests/js/public-script-declarations.test.js`.

В подсчёте выбранных строк Cream multiselect невалидное, пустое, нулевое или отрицательное количество больше не передаётся в сумму как `NaN` или отрицательное значение. При расчёте суммы выбранных товаров дополнительно проверяется конечность subtotal. Это предотвращает повреждение счётчика и итоговой суммы при временно пустом/некорректном поле количества или отсутствующем значении subtotal. Нормальный расчёт положительных количеств и цен не меняется.

**Validation:** ожидается запуск Static CI и production minification после коммита. Herd/browser acceptance не запускались.


## 342. Cream multiselect — reject non-finite quantities in totals (2026-12-21)

**Production file:** `public/assets/js/public.js`.
**Regression tests:** `tests/js/public-script-declarations.test.js`.

Расчёт суммы выбранных позиций теперь проверяет не только положительность количества, но и его конечность. Значение `Infinity` больше не позволяет добавить subtotal в сумму; парсер приведён к `Number.parseFloat`. Проверка subtotal сохранена. Обычные положительные числовые значения обрабатываются как прежде.

**Validation:** CI запускается после коммитов; локальный Herd/browser acceptance не запускался.


## 343. Cream bulk-order — clear selection for invalid quantities (2026-12-21)

**Production file:** `public/assets/js/public.js`.
**Regression tests:** `tests/js/public-script-declarations.test.js`.

Обработчик изменения количества Cream bulk-order теперь снимает выделение строки при пустом, некорректном, нулевом или отрицательном значении. Ранее снималось только при точном нуле, поэтому некорректное количество могло оставить checkbox выбранным, несмотря на исключение этой строки из счётчиков и итогов. Проверка использует конечное положительное числовое значение.

Добавлены регрессионные проверки нового условия. Поведение для положительного количества и пересчёт итогов не менялись.

**Validation:** CI ожидает запуска после коммитов; Herd/browser acceptance не запускался.


## 344. Cream multiselect — narrow the quantity-count regression test (2026-12-21)

**Regression-test commit:** `c87dfffb70c766610326778da79fa4294cffc23b`.
**Files:** `tests/js/public-script-declarations.test.js`.

Исправлена устаревшая граница извлечения `get_cream_active_items_nr()`: тест ранее искал прежнюю сигнатуру `get_cream_active_items_total()` без аргумента, тогда как фактическая функция принимает `bulkOrderScope`. Из-за этого тестовый фрагмент не заканчивался на границе helper и мог находить проверяемые выражения в последующем коде файла. Теперь фрагмент ограничен реальным объявлением следующей функции, а assertions дополнительно проверяют наличие локальной области и отсутствие выхода в следующий helper.

Производственный JavaScript в этом проходе не менялся.

**Validation:** Static CI [#50782850594](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50782850594) passed on PHP 8.2, 8.3, 8.4 and 8.5.

**Локальная проверка:** Herd/browser acceptance не запускались.


## 345. Cream bulk-order — dispatch native input events for programmatic deselection (2026-12-21)

**Production files:** `public/assets/js/public.js`, generated `public/assets/js/public.min.js`.
**Production commits:** `86ae7e9347f7607d666e7304bbf030620956cd6e`, `bc60da2b32be9d8809bf2f0da1dd1f6fa9c85950`.
**Regression-test commits:** `9e155a85c01c85578f0e11520a2c79da8321df94`, `62d7a401705063039f14ad2ee17936d6dc5481cf`.

Исправлены программные снятия выделения Cream checkbox в четырёх сценариях: успешное одиночное добавление товара, успешное массовое добавление, команда «снять все выделения» и скрытие несовпадающих вариаций. Вместо jQuery `.trigger('input')` используется изменение `checked` и всплывающее нативное событие `input`, которое гарантированно достигает обработчика `document.addEventListener('input', ...)`. В сценариях массового снятия события отправляются только для реально отмеченных checkbox.

Обновлены регрессионные проверки: добавлены assertions для одиночного добавления и снятия выделения при скрытии вариаций; существующие тесты приведены к фактической сигнатуре цикла. Дополнительно исправлена граница извлечения функции в тесте, чтобы assertions не захватывали соседние обработчики.

**Validation:**
- Static CI [#50783804624](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50783804624) passed on PHP 8.2, 8.3, 8.4 and 8.5.
- Production minification [#50783775860](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50783775860) passed; generated bundle committed as `bcfbf1fdd3315d44f79b8ccaa50110c0b8bbd883`.
- WordPress/WooCommerce runtime smoke tests passed on PHP 8.2 and 8.5. The full runtime workflow [#50783775903](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50783775903) is still running its Playwright acceptance steps.
- Local Herd/manual browser acceptance was not run.


## 346. Cream bulk-order — verify isolation between multiple forms (2026-12-21)

**Files reviewed:** `public/assets/js/public.js`, `tests/js/public-script-declarations.test.js`.
**Production code:** no changes required in this pass.

Проверена изоляция нескольких Cream/bulk-order блоков на одной странице. Счётчик выбранных позиций и сумма работают с переданным `bulkOrderScope`; `activate_multiselect()` обновляет кнопку массового добавления, переключатель auto-add, подпись счётчика и окно корзины внутри той же области. Нижняя сумма выбирается через `scope.querySelector()`, а её состояние и оформление — через `jQuery(scope)`. Плавающая кнопка также получает локальные элементы активной формы.

Для пересчёта вариаций используется текущая строка `currentline` и найденная через неё `currentBulkOrderForm`; второй проход и нижний итог ограничены текущей формой. Подсчёт количества других вариаций также ограничен ближайшей формой, когда она присутствует. Существующие регрессионные тесты проверяют scoping этих helpers, контролов и итогов; повторное изменение production-кода не потребовалось.

**Validation:** Static CI [#50784073540](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50784073540) passed on PHP 8.2, 8.3, 8.4 and 8.5. Full runtime workflow [#50783775903](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50783775903) remains in Playwright acceptance for Dynamic Rules / CRM Hub; WordPress/WooCommerce runtime smoke steps themselves passed on PHP 8.2 and 8.5.


## 347. Cream quantity handler — lock in explicit state refresh (2026-12-21)

**Regression-test file:** `tests/js/public-script-declarations.test.js`.
**Test commit:** `b3c12bf206924d6e57352f52db8823af0bc1a48e`.

В повторном аудите проверены оставшиеся вызовы jQuery `.trigger('input')` в Cream quantity handler. Они используются только при синхронизации checkbox с введённым количеством. После смены состояния обработчик явно вызывает `activate_multiselect(bulkOrderScope)`; для строк с суммируемыми вариациями отдельно вызывает `calculateBulkOrderTotals()`. Поэтому эти вызовы не являются пропущенным обновлением счётчиков или цены, в отличие от программных снятий выделения в остальных обработчиках, для которых ранее добавлена нативная отправка события.

Регрессионный тест теперь прямо проверяет оба пути обновления: активацию multiselect и пересчёт суммируемых вариаций.

**Final verification:** Static CI [#50785867917](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50785867917) passed on PHP 8.2, 8.3, 8.4 and 8.5. Each matrix job passed all 14 steps. Standalone validation tests: 100 passed, 0 failed. JavaScript regression tests: 777 passed, 0 failed. Production bundle verification and syntax checks passed.


## 348. Cream bulk-order — add full browser acceptance for multi-form selection and cart submission (2026-12-21)

**Browser test:** `tests/browser/cream-bulk-order.spec.cjs`.
**Fixture seed/cleanup:** `tests/runtime/wp-cream-bulk-order-browser-seed.php`, `tests/runtime/wp-cream-bulk-order-browser-cleanup.php`.
**Workflow:** `.github/workflows/wp-runtime-smoke.yml`.
**Test commits:** `3597992149f850ab71ac479b59a8c80ae4d0bb69`, `6a3e844d2f0a3864891835f3a241cf70e4a45d64`, `0e05e97a1718b2966934fa7f3e0f9321676b7bfb`, `5bdbc73d4bed4aaee7d87589ae4426d215527de1`.

Добавлен полноценный Playwright acceptance-сценарий Cream bulk-order на реальном WordPress + WooCommerce стенде. Seed создаёт три одноразовых товара и страницу с двумя независимыми Cream-формами; cleanup удаляет страницу/товары и восстанавливает исходные значения затрагиваемых настроек даже при неуспешной browser-проверке.

Сценарий проверяет загрузку товаров реальным `b2bking_ajax_search`, соответствие строк идентификаторам товаров, независимость выбранного состояния между двумя формами, действие Clear All только внутри активной формы, снятие выделения при нулевом количестве, а также массовое добавление двух выбранных товаров через реальные stock-lookup и bulk-add AJAX actions. После добавления тест читает WooCommerce Store API cart и подтверждает количество Alpha = 2 и Beta = 3.

Для CI-установки WordPress без pretty permalinks используются query URL для страницы fixture и `?rest_route=/wc/store/v1/cart` для Store API. Это не изменяет production-поведение сайта и позволяет проверить корзину без зависимости от rewrite rules.

**Validation:**
- Static CI [#50795366004](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50795366004) passed on PHP 8.2, 8.3, 8.4 and 8.5.
- WordPress/WooCommerce Runtime [#50795366123](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50795366123) passed on PHP 8.2 and 8.5; both jobs passed all 28 steps with zero failures.
- Playwright browser acceptance: 42/42 passed on PHP 8.2 and 42/42 passed on PHP 8.5. Cream bulk-order is test 20/42 in both runs.
- Runtime smoke, fixtures seed/cleanup, Dynamic Rules HTTP, MyISAM Price Storage, MCP transport, deactivation/reactivation and activation without WooCommerce all passed.
- Production JavaScript was not changed in this pass. Local Herd/manual acceptance was not run.


## 349. Cream cart-icon — synchronize repeated counters across multiple shortcode forms (2026-12-21)

**Production source:** \`public/assets/js/public.js\`.
**Generated bundle:** \`public/assets/js/public.min.js\`.
**Browser acceptance:** \`tests/browser/cream-bulk-order.spec.cjs\`.
**Static regression:** \`tests/js/public-script-declarations.test.js\`.
**Fixture option lifecycle:** \`tests/runtime/wp-cream-bulk-order-browser-seed.php\`, \`tests/runtime/wp-cream-bulk-order-browser-cleanup.php\`.

Обнаружен дефект нескольких Cream shortcode на одной странице в режиме cart icon. PHP-шаблон повторяет \`id="b2bking_bulkorder_cream_filter_cart_text"\` для каждой формы, тогда как одиночное и массовое добавление использовали jQuery ID selector \`$('#b2bking_bulkorder_cream_filter_cart_text')\`, обновлявший только первый найденный элемент. В остальных формах счётчик оставался устаревшим.

Исправление:
- Добавлен \`get_cream_cart_icon_count(bulkOrderScope)\`: сначала читает счётчик из активной формы, проверяет числовое значение и возвращает безопасный fallback.
- Добавлен \`set_cream_cart_icon_count(value)\`: синхронизирует все cart-icon индикаторы на странице через \`querySelectorAll\`.
- Оба пути добавления — \`orderformaddmultiple\` и \`orderformadd\` — используют общие helpers; одиночный путь получает scope от кнопки через ближайший \`.b2bking_bulkorder_container_final\`.
- Разметка и CSS селекторы не менялись; существующий формат количества и дробных значений сохранён.

Browser fixture временно включает \`b2bking_order_form_creme_cart_button_setting=carticon\` и восстанавливает исходное значение при cleanup. Playwright проверяет две независимые Cream-формы: после bulk-add Alpha ×2 и Beta ×3 оба счётчика показывают 5; затем после single-add Gamma ×1 из второй формы оба показывают 6. WooCommerce Store API подтверждает конечные количества Alpha = 2, Beta = 3, Gamma = 1.

**Validation:**
- Static CI [#50797914330](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50797914330) passed on PHP 8.2, 8.3, 8.4 and 8.5.
- Runtime CI [#50797914328](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50797914328) passed on PHP 8.2 and 8.5; both jobs passed all 28 steps with zero failures.
- Playwright browser suite: 42/42 passed on PHP 8.2 and 42/42 passed on PHP 8.5, including both bulk-add and single-add cart-icon assertions.
- Production bundle workflow [#50797170280](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50797170280) passed and committed generated bundle \`6b8edc2af55e6652675268078576c4108a75f6aa\`.
- No local Herd/manual storefront acceptance was performed in this pass.


## 350. Cream View Cart — scope close action to the owning shortcode form (2026-12-21)

**Production source:** \`public/assets/js/public.js\`.
**Generated bundle:** \`public/assets/js/public.min.js\`.
**Browser acceptance:** \`tests/browser/cream-bulk-order.spec.cjs\`.
**Static regression:** \`tests/js/public-script-declarations.test.js\`.

Найдено повторное межформенное воздействие: делегированный обработчик \`b2bking_cream_view_cart_close\` закрывал все элементы \`#b2bking_cream_view_cart\` на странице через глобальный \`document.querySelectorAll\`. Исправлено: обработчик находит ближайший \`#b2bking_cream_view_cart\` от нажатого крестика и скрывает только эту кнопку.

Browser acceptance поднимает две реальные Cream-формы, показывает обе кнопки View Cart через добавление товаров в разные формы, затем последовательно закрывает каждую кнопку. После закрытия первой вторая обязана оставаться видимой; после закрытия второй обе должны быть скрыты. Событие крестика отправляется через Playwright \`dispatchEvent('click')\`: обычный pointer click в headless CI не мог дождаться геометрической стабильности вложенного span из-за динамического repositioning кнопки, что не относилось к проверяемому обработчику.

**Validation:**
- Static CI [#50801613801](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50801613801) passed on PHP 8.2, 8.3, 8.4 and 8.5.
- Runtime CI [#50801613823](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50801613823) passed on PHP 8.2 and 8.5; both jobs passed all 28 steps with zero failures.
- Playwright browser suite: 42/42 passed on PHP 8.2 and 42/42 passed on PHP 8.5; Cream multi-form cart-icon, bulk/single add, and per-form View Cart close scenario passed.
- Production bundle workflow [#50799642921](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50799642921) passed; generated minified source contains the scoped close handler.
- No local Herd/manual storefront acceptance was performed in this pass.

## 351. Frontend DataTables — load only on Purchase Lists surfaces (2026-12-21)

**Production source:** public/class-b2bking-public.php, enqueue_public_resources().
**Fixtures:** tests/runtime/wp-cream-bulk-order-browser-seed.php, tests/runtime/wp-cream-bulk-order-browser-cleanup.php.
**Browser acceptance:** tests/browser/cream-bulk-order.spec.cjs.
**Static regression:** tests/js/public-script-declarations.test.js.

Раньше DataTables enqueue-ился для каждого залогиненного B2B-пользователя, даже если на публичной странице отсутствовала таблица. В собственном frontend-коде DataTables используется только для #b2bking_purchase_lists_table.

Изменение:
- Default load разрешён только для настроенного WooCommerce My Account Purchase Lists endpoint или страницы, содержимое которой содержит shortcode [b2bking_purchaselists].
- Существующий filter b2bking_load_datatables сохранён как override для сторонних интеграций.
- Добавлены fixture pages: обычная публичная страница и страница с Purchase Lists shortcode; cleanup удаляет обе страницы и восстанавливает опцию включения Purchase Lists.
- Browser acceptance проверяет отсутствие DataTables на обычной странице, наличие скрипта и реальную инициализацию DataTable на Purchase Lists странице.

**Validation:**
- Static CI [#50803733117](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50803733117) passed on PHP 8.2, 8.3, 8.4 and 8.5.
- Runtime CI [#50803726962](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50803726962), attempt 2, passed on PHP 8.2 and 8.5; both jobs passed all 28 steps.
- Browser suite: 43/43 passed on PHP 8.2 and 43/43 passed on PHP 8.5. DataTables loading-scope scenario is test 21/43 in both jobs.
- PHP 8.2 attempt 1 hit one unrelated, timing-sensitive Group Rules delayed-callback test after the DataTables scenario had passed; rerunning only the failed job (attempt 2) passed.
- No local Herd/manual storefront acceptance was performed in this pass.


## 352. Third-party / vendor dependency inventory and security triage (2026-12-21)

**Audit document:** docs/THIRD-PARTY-DEPENDENCIES.md.

Создан отдельный реестр vendored frontend-библиотек и ресурсов: DataTables 1.13.8, Buttons 1.7.1, JSZip 3.1.3, pdfmake 0.2.8, Popper 2.11.7, Select2 4.0.13, Semantic UI 2.4.1, SweetAlert2 11.7.20, Chartist 0.11.0, chartist-plugin-tooltip 0.0.17, Plugin Update Checker namespace v5p0 и локальные/внешние шрифты.

Security triage:
- Chartist 0.11.0 входит в affected range CVE-2024-45435 (Chartist 1.0.0–1.3.0); upstream fix отмечен в 1.3.1. Планировать отдельное обновление с проверкой tooltip compatibility и Dashboard/Reports charts.
- JSZip 3.1.3 входит в диапазоны CVE-2021-23413 и CVE-2022-48285. Новый CVE-2026-152875 касается 3.8.0–3.10.2; не обновлять автоматически до 3.10.2, пока не определена исправленная версия и не пройдены export regressions.
- pdfmake 0.2.8 не входит в опубликованный для CVE-2026-155673 диапазон 0.3.8–0.3.16; это не является общей гарантией отсутствия других уязвимостей.
- Уточнить лицензирование Material Design Iconic Font и рассмотреть self-hosting Nunito Sans, который сейчас запрашивается с fonts.gstatic.com.
- Vendored Plugin Update Checker loader не найден по прямым ссылкам из основных entrypoints/code search; считать кандидатом на дополнительную проверку, но не удалять без проверки dynamic update path.

В этом проходе сторонние библиотеки не обновлялись. Реестр содержит версии, точки загрузки, найденные license files/headers, известные advisory и последующие действия. Полный SCA всех vendor bundles, локальная Herd-приёмка и ручная проверка всех export formats остаются отдельными задачами.



## 353. Chartist admin assets — defer JavaScript until Dashboard/Reports are opened (2026-12-21)

**Production files:** admin/class-b2bking-admin.php, admin/assets/js/adminglobal.js.
**Browser acceptance:** tests/browser/admin-dashboard.spec.cjs.
**Static regression:** tests/js/admin-script-declarations.test.js.

Chartist и tooltip plugin раньше загружались на всех B2BKing admin screens, хотя вызовы Chartist.Line в собственном adminglobal.js выполняются только на Dashboard/Reports. Простое ограничение enqueue по текущему URL было бы несовместимо с внутренней AJAX-навигацией B2BKing: Dashboard/Reports могут быть вставлены без полной перезагрузки страницы.

Реализовано:
- Для прямого открытия Dashboard/Reports Chartist и chartist-plugin-tooltip остаются штатными WordPress script handles с явной dependency-цепочкой.
- На остальных B2BKing admin screens оба JavaScript handles больше не enqueue-ятся.
- Chartist CSS пока остаётся доступным на B2BKing admin screens, чтобы AJAX-переход мог сразу отобразить график без отдельной CSS-загрузки.
- Добавлены локализованные chartisturl/chartisttooltipurl и singleton loader в adminglobal.js. При AJAX-переходе loader загружает Chartist core, затем tooltip plugin; Dashboard/Reports initialization и data request продолжаются только после проверки соответствующих globals.
- При ошибке загрузки preloader снимается, страница остаётся доступной, показывается штатное admin error notice.
- Существующие прямые Dashboard/Reports tests сохранены; добавлен browser test для Settings → AJAX Dashboard, который подтверждает отсутствие Chartist при открытии Settings, загрузку обоих scripts по требованию и фактическое появление SVG-графика.

**Validation:**
- Static CI [#50807976994](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50807976994) passed on PHP 8.2, 8.3, 8.4 and 8.5.
- Runtime CI [#50807968300](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50807968300) passed on PHP 8.2 and 8.5; both jobs passed all 28 steps with zero failures.
- Playwright browser suite: 44/44 passed on PHP 8.2 and 44/44 passed on PHP 8.5. Added AJAX Chartist test passed in both environments.
- Chartist remains at vendored version 0.11.0; this pass only narrows loading. Upgrade to upstream patched 1.3.1+ remains a separate security task because the repository’s vendored tooltip plugin compatibility and production distribution need independent validation.
- No local Herd/manual admin acceptance was performed in this pass.

## 354. Chartist 0.11.0 — backport upstream CVE-2024-45435 prototype guard (2026-12-21)

**Vendored bundle:** admin/assets/dashboard/chartist/chartist.min.js.
**Browser acceptance:** tests/browser/admin-dashboard.spec.cjs.
**Static regression:** tests/js/admin-script-declarations.test.js.
**Upstream source commit:** chartist-js/chartist@5a24b933d2ab4a97c30a24e9fa1da21c9c8083f1.

Vendored Chartist 0.11.0 contains a recursive Chartist.extend() merge that can recurse into inherited __proto__ and constructor.prototype objects. The official upstream CVE-2024-45435 fix adds an inherited-property guard: obtain Object.getPrototypeOf(target) and skip source keys present in that prototype.

A targeted backport of that guard was applied to the existing 0.11.0 minified bundle. Existing Chartist version and legacy constructor API were deliberately preserved; this is not an upgrade to Chartist 1.x/2.x and does not claim broader coverage for unrelated Chartist advisories.

Browser regression:
- Opens the real Dashboard where the vendored Chartist bundle is loaded.
- Passes JSON-derived __proto__ and constructor.prototype payloads into Chartist.extend.
- Verifies neither payload creates a property on Object.prototype.
- Verifies the library remains version 0.11.0 and Chartist.Line stays available for the legacy dashboard code and tooltip plugin.

**Validation:**
- Static CI [#50811725744](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50811725744) passed on PHP 8.2, 8.3, 8.4 and 8.5.
- Runtime CI [#50811714817](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50811714817) passed on PHP 8.2 and 8.5; both jobs passed all 28 steps.
- Playwright: 45/45 passed on PHP 8.2 and 45/45 on PHP 8.5, including the two prototype-pollution regression payloads, Dashboard/Reports and lazy Chartist AJAX-load tests.
- The old API and vendored tooltip plugin remain in place; a full upstream Chartist version migration is still open.
- No local Herd/manual admin acceptance was performed in this pass.


## 355. JSZip — disable default loading for built-in CSV/PDF exports (2026-12-21)

**Production source:** admin/class-b2bking-admin.php (load_global_admin_resources() and load_customers_resources()).
**Browser acceptance:** tests/browser/admin-dashboard.spec.cjs.
**Static regression:** tests/js/admin-script-declarations.test.js.
**Dependency/security record:** docs/THIRD-PARTY-DEPENDENCIES.md.

The repository's built-in Customers and Reports DataTables configurations use CSV/PDF/Print/column-visibility actions; none configures the Buttons excelHtml5 action. The vendored Buttons HTML5 bundle uses JSZip only for the Excel/XLSX action (new JSZip(), file/folder, generateAsync). No project-owned loadAsync() or ZIP-reading use was found.

Both B2BKing admin enqueue paths had loaded JSZip unconditionally:
- shared load_global_admin_resources() for B2BKing admin screens;
- separate load_customers_resources() for the Customers page.

Both now build the HTML5 Buttons dependency list without JSZip by default (dataTablesButtons, vfsfonts). An extension can opt in with b2bking_load_jszip; if that filter returns true, the JSZip file is enqueued and added to the dependency list. The vendored JSZip 3.1.3 file remains in the package for backwards compatibility with opt-in XLSX extensions; it is not removed or upgraded.

Browser acceptance on the real Customers admin screen verifies:
- no request for jszip.min.js;
- window.JSZip is undefined;
- DataTables initializes;
- CSV and PDF export actions trigger actual downloads with the expected extensions.

**Validation:**
- Static CI [#50817115891](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50817115891) passed on PHP 8.2, 8.3, 8.4 and 8.5.
- Runtime CI [#50817116080](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/50817116080) passed on PHP 8.2 and 8.5; both jobs passed all 28 steps.
- Playwright browser suite: 46/46 passed on PHP 8.2 and 46/46 passed on PHP 8.5, including the JSZip unloaded / CSV-PDF download scenario.
- The b2bking_load_jszip=true opt-in branch is statically guarded but a third-party XLSX extension has not been separately exercised in Runtime CI.
- No local Herd/manual export acceptance was performed in this pass.

**Security interpretation:** the default built-in CSV/PDF path no longer downloads or executes JSZip 3.1.3. The old advisory exposure remains for extensions that explicitly opt in to the vendored JSZip file. Do not replace it blindly with 3.10.2 while CVE-2026-152875 has no patched release.


## 356. Registration Files — quote attachment lifecycle, protected storage and legacy URL compatibility (2026-12-29)

**Production commits:** `ef0081a9d3`, `4ee4e8e278`, `4ea445ddc2`, `e750cdaefa`, `af53d2e511`, `1dd1677515`, `3c5c681b9e`.
**Regression-test and compatibility commits:** `21d2fb824e`, `6b18ed12bd`, `d42c3a5eb0`, `4c55eb9b8d`, `b1b178cfa6`, `a6a7eaa7cf`, `ec93ca5a1c`, `7446348215`, `0abb6ec19d`, `640572013e`, `672faada24`, `250550a65b`, `d365b408bb`.

The active `modules/registration-files/class-b2king-registration-files.php` implementation was audited and updated for the complete quote-file lifecycle:
- Verified quote uploads are associated with the resulting conversation only after the message is saved.
- Abandoned public-media and protected-storage quote uploads receive cleanup tracking; pending uploads are eligible for cleanup after the configured two-day period.
- Deleting a quote conversation removes its associated quote attachments in both protected CPT and ordinary WordPress attachment storage modes.
- Protected storage creates Apache `.htaccess` and IIS `web.config` deny rules when those files do not already exist; existing server configuration is not overwritten.
- Existing legacy quote attachment URLs are deliberately preserved. Older conversation messages and already-sent emails may contain direct WordPress media URLs; migrating those files to signed protected URLs would invalidate those links. Legacy quote files are therefore excluded from automatic migration until a redirect/transition strategy exists.
- The active class was distinguished from an unused similarly named legacy file; tests target the active implementation.

**Security and compatibility boundaries:**
- Protected shared URLs are bearer links with HMAC signatures and no expiry; possession of the link grants access. Removing the file or rotating the site key invalidates the old link.
- When the protection setting is disabled, ordinary public WordPress media URLs remain the intentional fallback.
- Apache/IIS deny rules do not configure Nginx. Nginx deployments need a separate deny rule for the protected storage directory; direct access to encrypted ciphertext may otherwise remain possible.
- The encryption key is stored in the WordPress database. Backups must include both database and uploads; loss of the key can make protected files unreadable. Encryption at rest does not protect against compromise of both database and uploads.

**Validation:**
- Static CI [#52479351283](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52479351283) — SUCCESS on PHP 8.2, 8.3, 8.4 and 8.5.
- WordPress/WooCommerce runtime smoke [#52480704913](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52480704913) — SUCCESS on PHP 8.2 and 8.5, tested source commit `5eaf5631cf`; this runtime revision includes the preceding Registration Files changes.
- Local Herd/manual production-server configuration and Nginx deny-rule acceptance — NOT TESTED.

## 357. Dynamic Rules — persistent sale-price card interaction (2026-12-29)

**Production commits:** `4d3286c3f0`, `1a26aecef9`, `5eaf5631cf`.
**Regression-test commits:** `b455ba4f70`, `a4f23eeec4`, `bafb9b8d78`, `53bcffbf01`.

The sale-price checkbox card is inserted as part of the Dynamic Rules editor lifecycle, including AJAX-driven editor rendering. Its click/keyboard behavior was moved from the PHP template's inline script into the persistent `modules/dynamic-rules/admin/assets/js/dynamic-rule-pro-editor.js` asset so the handler remains available after AJAX insertion.

The persistent script delegates card clicks, ignores clicks on the nested toggle and help tip, synchronizes the `.is-active` state with the checkbox, and supports Space/Enter when the card itself has keyboard focus. The handler dispatches a bubbling `change` event so existing checkbox-dependent behavior remains connected. The PHP template retains semantic/keyboard attributes but no longer owns the inline handler.

**Validation:**
- WordPress/WooCommerce runtime smoke [#52480704913](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52480704913) — SUCCESS on PHP 8.2 and 8.5, tested source commit `5eaf5631cf`.
- Static CI [#52482094222](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52482094222) — SUCCESS on PHP 8.2, 8.3, 8.4 and 8.5, tested commit `53bcffbf01`. Changes after the runtime-tested source commit were regression-test-only.
- Local Herd/manual keyboard and pointer acceptance — NOT TESTED.


## 358. Dynamic Rules — sale-price checkbox persistence across editor reloads (2026-12-29)

**Regression-test commit:** `ef0715839f3e8d91e975cb67877ff41a9682c4e4`.
**Browser test:** `tests/browser/dynamic-rules.spec.cjs`, scenario `Create and update a Dynamic Rule through the browser editor`.

The browser scenario now verifies persistence in both directions using a real WordPress/WooCommerce editor flow:
- The sale-price checkbox starts enabled; the test disables it before saving the new rule.
- After creation, the editor is reloaded and the disabled state must be restored.
- The test enables the checkbox, updates the rule, reloads again and verifies that the enabled state and updated rule name both persist.

No production PHP or JavaScript changed in this pass; the change closes a browser-regression coverage gap for the existing save/meta/template-restore path.

**Validation:**
- Static CI [#52485990560](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52485990560) — SUCCESS on PHP 8.2, 8.3, 8.4 and 8.5.
- WordPress/WooCommerce Runtime CI [#52485990666](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52485990666) — SUCCESS on PHP 8.2 and 8.5; all workflow steps passed.
- Playwright browser suite: 62/62 passed on PHP 8.2 and 62/62 on PHP 8.5, including the new create/update/reload persistence assertions.
- Runtime workflow also completed its HTTP-level Dynamic Rules admin-ajax and CRUD checks, Price Storage MyISAM smoke, MCP Adapter HTTP transport checks, deactivation/reactivation and activation-without-WooCommerce checks.
- Local Herd/manual editor acceptance — NOT TESTED.


## 359. Dynamic Rules — sale-price card keyboard interaction regression test (2026-12-29)

**Regression-test commit:** `150d64e1215110fdfa55c9fc9b9a7fa6b462cf6a`.
**Browser test:** `tests/browser/dynamic-rules.spec.cjs`, scenario `Create and update a Dynamic Rule through the browser editor`.

The existing browser scenario now checks the sale-price card's keyboard interaction in addition to pointer interaction: Space toggles the checkbox off, Enter toggles it back on, and clicking the card toggles it off again before the persistence assertions. This exercises the existing production JavaScript keyboard handler; no production PHP or JavaScript changed in this pass.

**Validation:**
- Static CI [#52489110386](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52489110386) — SUCCESS on PHP 8.2, 8.3, 8.4 and 8.5.
- WordPress/WooCommerce Runtime CI [#52489110241](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52489110241) — SUCCESS on PHP 8.2 and 8.5; runtime smoke checks and all workflow steps passed.
- Playwright browser suite: 62/62 passed on PHP 8.2 and 62/62 on PHP 8.5, including the new Space/Enter/pointer assertions.
- Local Herd/manual keyboard and pointer acceptance — NOT TESTED.


## 360. Group Rules — invalidate order indexes and totals after customer reassignment (2026-12-29)

**Regression-test commit:** `000aed9c84fbf1b83b9182e0db0428f866519856`.
**Runtime test:** `tests/runtime/wp-smoke.php`, Group Rules order lifecycle section.

Added a WooCommerce runtime regression for changing the customer on an existing top-level order. The test seeds stale `b2bking_user_order_info` metadata and tracked spent-total transients for both the previous and new customer, saves the reassigned order through the WooCommerce order API, and asserts that both accounts' indexes, tracked-key metadata and transients are invalidated. This specifically exercises the `woocommerce_before_order_object_save` / `woocommerce_update_order` lifecycle and the persisted-owner lookup used to identify the previous customer. No production PHP or JavaScript changed.

**Validation:**
- Static CI [#52506607980](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52506607980) — SUCCESS on PHP 8.2, 8.3, 8.4 and 8.5.
- WordPress/WooCommerce Runtime CI [#52506608021](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52506608021) — the WordPress runtime smoke-test step passed on PHP 8.2 and 8.5, including the new regression. The overall workflow is still running in the Dynamic Rules Playwright browser-acceptance step; final workflow/browser result is pending.
- Explicit HPOS-on versus legacy CPT storage matrix — NOT TESTED as a separate matrix. The test uses WooCommerce order APIs and the production persisted-owner lookup selects the active storage mode.
- Local Herd/manual acceptance — NOT TESTED.


## 361. Group Rules — browser editor CRUD and persisted-state acceptance (2026-12-30)

**Browser test:** `tests/browser/group-rules.spec.cjs`, scenario `Group Rules editor creates, updates, lists and deletes a real rule through the browser`.

Verified the existing browser scenario against a disposable published CRM fixture group. It creates a rule in the real admin editor, updates it, reloads the editor and checks persisted rule fields, searches for the updated rule in the list, and deletes it through the list UI. The same browser suite exercises Group Rules editor/list controller lifecycle and queued search refresh. No production PHP or JavaScript changed in this verification.

**Validation:** WordPress/WooCommerce Runtime CI [#52599399191](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52599399191) — SUCCESS on PHP 8.2 and 8.5. Playwright reported **62/62 passed** on both PHP versions; the Group Rules editor CRUD scenario ran as test 62/62 and was not skipped because the CRM fixture group was seeded.

**Boundary:** this verifies the tested CI WordPress/WooCommerce environment and browser flow. Local Herd/live-admin acceptance remains **NOT TESTED**.


## 362. Group Rules — persistent Redis Object Cache integration verified (2026-12-30)

**Test commit:** `1df3251875d0e26e0f28ff1f12ff9942fad314f0`.
**Test file:** `tests/runtime/wp-group-rules-object-cache.php`.

The runtime workflow starts Redis 7 as a service, installs the Redis Object Cache drop-in, and runs the Group Rules tracked-total transient test against the persistent object cache. The regression verifies transient persistence across a runtime-cache reset and the parent/subaccount invalidation behavior. Numeric transient values are compared by numeric value after retrieval, avoiding a strict PHP type assumption for Redis-backed serialization.

**Validation**
- Runtime smoke [#52639553550](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52639553550) — **SUCCESS** on PHP 8.2 and 8.5; both runtime jobs completed, including Redis-backed Group Rules coverage.
- Legacy/HPOS matrix [#52639553453](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52639553453) — **SUCCESS** for both storage modes on PHP 8.2 and 8.5.
- Static checks [#52639553514](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52639553514) — **SUCCESS** on PHP 8.2–8.5.

**Boundary:** Redis 7 with Redis Object Cache is verified in CI. Memcached and Local Herd remain **NOT TESTED**. Full WooCommerce trash/restore UI and HTTP flow remain **NOT TESTED**; the restore regression invokes the storage-specific callback directly.


## 363. PRO 5.7.00 — full class inventory and historical method cross-reference (2026-12-30)

**Documents:** `docs/PRO-PHP-METHOD-CROSS-REFERENCE.md`, `docs/PRO-NAMING-MIGRATION-AUDIT.md`, `docs/NAMING-STANDARD.md`.

Recorded the 37-class PRO inventory (1,620 method declarations) and all 174 class-scoped method mappings from the earlier CodeMatrix Core reference. Static comparison found 164 declarations in their mapped PRO classes, two methods relocated to another PRO class, and eight methods absent from the mapped class. Two Settings entries have no new target name recorded in the historical map. The full register and exact file/class mapping are in `PRO-PHP-METHOD-CROSS-REFERENCE.md`.

The audit also records the three parallel Core-named source copies that need bootstrap/load-path verification before renaming or deletion. No production source was changed in this pass. The agreed independent-product decision is now explicit in the naming standard: no B2BKing compatibility wrappers or aliases; platform-required WordPress/WooCommerce contracts remain.

**Boundary:** class/method declarations and historical mappings are inventoried. Per-method call-chain/signature review for all 174 entries, classification of eight absent methods, and PRO-only platform-contract review remain open. Local Herd acceptance remains NOT TESTED.


## 364. PRO 5.7.00 — historical method consumer scan across all classes (2026-12-30)

**Documents:** `docs/PRO-PHP-METHOD-CROSS-REFERENCE.md`, `docs/PRO-METHOD-CONSUMER-REFERENCES.md`.

Scanned all 37 active PRO class files for the 174 class-scoped historical Core method mappings. The register contains 167 unique historical method identifiers; 159 have literal occurrences in the PRO class files, producing 619 occurrences. Thirty-seven identifiers appear in more than one class file and need class-scoped call-chain review. The eight names with no occurrence anywhere in the 37 scanned class files are listed in the cross-reference document.

The three similarly named Core source copies were also checked against the active bootstrap: they are not loaded by the current plugin bootstrap. No production code changed.

**Boundary:** this is a literal-reference/navigation scan, not a semantic call graph. Signature, visibility, static usage, hook/callback contracts and the eight absent methods still need contextual review. No B2BKing compatibility wrappers are to be introduced.


## 365. CodeMatrix B2B naming pass 1 — Admin registration methods (2026-12-30)

**Files:** `admin/class-b2bking-admin.php`, `public/class-b2bking-public.php`, `includes/class-b2bking-activator.php`.

Renamed three Admin post-type registration methods:
- `b2bking_register_post_type_custom_role` → `register_post_type_custom_role`
- `b2bking_register_post_type_customer_groups` → `register_post_type_customer_groups`
- `b2bking_register_post_type_dynamic_rules` → `register_post_type_dynamic_rules`

Updated Admin hook registrations, Public callbacks and Activator calls. Preserved PRO `public static` declarations. Verified zero old-name occurrences in all three updated files; no compatibility wrappers were added.

**Validation:** clean runtime `52646684292` SUCCESS on PHP 8.2/8.5; static `52646684248` SUCCESS. Redis-backed Group Rules tests are included in runtime.

## 366. CodeMatrix B2B naming pass 2 — remaining Admin registration methods (2026-12-30)

**Files:** `admin/class-b2bking-admin.php`, `public/class-b2bking-public.php`, `includes/class-b2bking-activator.php`.

Renamed:
- `b2bking_register_post_type_custom_field` → `register_post_type_custom_field`
- `b2bking_register_post_type_offer` → `register_post_type_offer`
- `b2bking_register_post_type_conversation` → `register_post_type_conversation`

Updated all discovered references in Admin, Public and Activator. Preserved PRO staticness. Verified zero old-name occurrences in all three updated files; no B2BKing wrappers/aliases were introduced.

**Validation:** static `52647981380` SUCCESS; runtime `52647981453` SUCCESS on PHP 8.2/8.5; storage compatibility `52647981500` SUCCESS in all four Legacy/HPOS × PHP combinations. Redis Group Rules integration passed in both runtime jobs.

**Next:** continue with the next class/method group from `PRO-PHP-METHOD-CROSS-REFERENCE.md`, preserving PRO-specific signatures and checking all consumers before each rename. Local Herd remains NOT TESTED.


## 367. CodeMatrix B2B naming pass 3 — Global Helper methods (2026-12-30)

**Commit:** `d5fd99aa8d75036b11873b01ea708c97321421a9`.

Renamed:
- `b2bking_wc_get_price_to_display` → `wc_get_price_to_display`
- `b2bking_has_taxonomy` → `has_taxonomy`
- `b2bking_clear_rules_caches` → `clear_rules_caches`

Updated all discovered references across seven files: Global Helper, Core, Admin, Public, Dynamic Rules, Dynamic Rule Conditions and Group Rules. Verified zero old-name occurrences in all seven files. Preserved method signatures and visibility/staticness. Updated two JS tests that used the old method name as a source boundary/assertion.

**Validation:** runtime `52649854272` SUCCESS on PHP 8.2/8.5; storage compatibility `52649854287` SUCCESS across Legacy/HPOS × PHP 8.2/8.5; static `52650255427` SUCCESS. Redis-backed Group Rules integration passed.

**Progress:** nine of the 174 historical mappings have now been renamed in three small passes. Next step: select the next bounded group from the cross-reference register, inspect consumers and signatures, then rename without preserving B2BKing wrappers. Local Herd remains NOT TESTED.


## 368. CodeMatrix B2B naming pass 4 — custom-role Admin methods (2026-12-30)

**Code commit:** `985ed922e9d279a73fabb200792eb5466b03378d`.
**Test commit:** `5ad910014d0a7487b26759d4270209266fb855c9`.
**Files:** `admin/class-b2bking-admin.php`, `tests/js/admin-metabox-save-security.test.js`.

Renamed five custom-role methods: `b2bking_custom_role_metaboxes` → `custom_role_metaboxes`; `b2bking_custom_role_settings_metabox_content` → `custom_role_settings_metabox_content`; `b2bking_save_custom_role_metaboxes` → `save_custom_role_metaboxes`; `b2bking_add_columns_custom_role_menu` → `add_columns_custom_role_menu`; `b2bking_columns_custom_role_data` → `columns_custom_role_data`. Updated Admin hook registrations, metabox callback and security regression test. Verified zero occurrences of the five old method identifiers in the Admin source. No B2BKing wrappers were added.

**Validation:** runtime [#52651533654](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52651533654) — SUCCESS on PHP 8.2/8.5; Legacy/HPOS [#52651533596](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52651533596) — SUCCESS across both storage modes and PHP versions; static [#52651573570](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52651573570) — SUCCESS on PHP 8.2–8.5.



## 368. CodeMatrix B2B naming pass 4 — custom-role Admin methods (2026-12-30)

**File:** `admin/class-b2king-admin.php`.

Renamed five methods:
- `b2bking_custom_role_metaboxes` → `custom_role_metaboxes`
- `b2bking_custom_role_settings_metabox_content` → `custom_role_settings_metabox_content`
- `b2bking_save_custom_role_metaboxes` → `save_custom_role_metaboxes`
- `b2bking_add_columns_custom_role_menu` → `add_columns_custom_role_menu`
- `b2bking_columns_custom_role_data` → `columns_custom_role_data`

The consumer scan showed two occurrences per method, all in the same Admin class file. Verified zero old-name occurrences after rename. The JS metabox-security test was updated to the new save-method name.

**Validation:** static `52651573570` SUCCESS; runtime `52651533654` SUCCESS on PHP 8.2/8.5; Legacy/HPOS `52651533596` SUCCESS across all four jobs.

**Progress:** 14 of 174 historical mappings renamed in four bounded passes. Local Herd remains NOT TESTED.


## 369. CodeMatrix B2B naming pass 5 — customer-group Admin methods (2026-12-30)

**Code commit:** `bd3a97c54de658c77199333054f76dd06b170aa2`.
**Test commit:** `7cd4e195235dc258b370bc06a988e9bae84060b8`.
**Files:** `admin/class-b2bking-admin.php`, `tests/js/admin-metabox-save-security.test.js`.

Renamed five customer-group methods: `b2bking_groups_metaboxes` → `groups_metaboxes`; `b2bking_group_payment_shipping_metabox_content` → `group_payment_shipping_metabox_content`; `b2bking_group_users_metabox_content` → `group_users_metabox_content`; `b2bking_group_rules_metabox_content` → `group_rules_metabox_content`; `b2bking_save_groups_metaboxes` → `save_groups_metaboxes`. Updated hook registrations, three metabox callbacks and the shared metabox-save security test. Consumer scan showed these identifiers were confined to the Admin class. No B2BKing wrappers were introduced.

**Validation:** runtime [#52652479485](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52652479485) — SUCCESS on PHP 8.2/8.5; Legacy/HPOS [#52652479423](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52652479423) — SUCCESS across both storage modes and PHP versions; static [#52652485399](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52652485399) — SUCCESS on PHP 8.2–8.5.



## 370. CodeMatrix B2B naming pass 6 — Dynamic Rules Admin methods (2026-12-30)

**Code commit:** `a82ca1b041610077844b316047de4d08aeb3edc2`.
**Test commits:** `b62fe0468fe1fe5f7b453c853ee06ad223b39d78`, `3636654618c607379fc1daadfe61e4b21a3931a5`.
**Files:** `admin/class-b2bking-admin.php`, `tests/js/admin-metabox-save-security.test.js`, `tests/runtime/wp-smoke.php`.

Renamed five Dynamic Rules Admin methods: `b2bking_rules_metaboxes` → `rules_metaboxes`; `b2bking_rule_details_metabox_content` → `rule_details_metabox_content`; `b2bking_save_rules_metaboxes` → `save_rules_metaboxes`; `b2bking_add_columns_rule_menu` → `add_columns_rule_menu`; `b2bking_columns_rule_data` → `columns_rule_data`. Updated hook registrations, metabox callback, JS security test and three direct runtime fixture calls. The first runtime run exposed the three stale fixture calls; all were corrected before final validation.

**Validation:** final runtime [#52653948328](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52653948328) — SUCCESS on PHP 8.2/8.5; Legacy/HPOS [#52653948299](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52653948299) — SUCCESS across both storage modes and PHP versions; static [#52653948311](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52653948311) — SUCCESS on PHP 8.2–8.5.



## 371. CodeMatrix B2B naming pass 7 — offer metaboxes and group columns (2026-12-30)

**Code commit:** `5e7b5d3044f064e294064ccd59f5e5254d85c531`.
**File:** `admin/class-b2bking-admin.php`.

Renamed five methods: `b2bking_offer_details_metabox_content` → `offer_details_metabox_content`; `b2bking_offer_customtext_metabox_content` → `offer_customtext_metabox_content`; `b2bking_offer_access_metabox_content` → `offer_access_metabox_content`; `b2bking_add_columns_group_menu` → `add_columns_group_menu`; `b2bking_columns_group_data` → `columns_group_data`. Updated all three offer metabox callbacks and both group-column callback references. Consumer scan showed all five identifiers confined to the Admin class; no additional test references were found. Verified zero old-name occurrences in the Admin source. No B2BKing wrappers were introduced.

**Validation:** runtime [#52655229075](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52655229075) — SUCCESS on PHP 8.2/8.5; Legacy/HPOS [#52655229054](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52655229054) — SUCCESS across both storage modes and PHP versions; static [#52655229066](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52655229066) — SUCCESS on PHP 8.2–8.5.



## 372. CodeMatrix B2B naming pass 8 — user profile and category visibility methods (2026-12-30)

**Code commit:** `e0513c8a93955bda550a5a3723760013056c95af`.
**Test commit:** `4d032dad3d194a7fbfcd38641b2d3fdb2bf97fa3`.
**Files:** `admin/class-b2bking-admin.php`, `tests/js/admin-profile-bulk-save-security.test.js`.

Renamed five Admin methods: `b2bking_show_user_meta_profile` → `show_user_meta_profile`; `b2bking_save_user_meta_customer_group` → `save_user_meta_customer_group`; `b2bking_add_columns_user_table` → `add_columns_user_table`; `b2bking_retrieve_group_column_contents_users_table` → `retrieve_group_column_contents_users_table`; `b2bking_enable_visibility_settings_add_category` → `enable_visibility_settings_add_category`. Updated profile/user-table/category hooks and the two direct method references in the profile bulk-save security test. The similarly named `b2bking_show_user_meta_profile_demo` method was deliberately excluded by exact-identifier replacement.

**Validation:** runtime [#52656424156](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52656424156) — SUCCESS on PHP 8.2/8.5; Legacy/HPOS [#52656424148](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52656424148) — SUCCESS across both storage modes and PHP versions; static [#52656629040](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52656629040) — SUCCESS on PHP 8.2–8.5.



## 373. CodeMatrix B2B naming pass 9 — category and product visibility methods (2026-12-30)

**Code commit:** `257fa57beffdfdc48bebd1570f867826db18ee77`.
**File:** `admin/class-b2bking-admin.php`.

Renamed five methods: `b2bking_enable_visibility_settings_edit_category` → `enable_visibility_settings_edit_category`; `b2bking_save_category_visibility_meta_settings` → `save_category_visibility_meta_settings`; `b2bking_product_visibility_metabox` → `product_visibility_metabox`; `b2bking_product_dynamic_rules_metabox_content` → `product_dynamic_rules_metabox_content`; `b2bking_product_visibility_metabox_content` → `product_visibility_metabox_content`. Updated all category-visibility and product-metabox hook/callback references. Consumer scan found no references outside Admin and no test/runtime fixture references. Exact identifier replacement avoided touching longer neighboring names. No B2BKing wrappers were introduced.

**Validation:** runtime [#52657788886](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52657788886) — SUCCESS on PHP 8.2/8.5; Legacy/HPOS [#52657788952](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52657788952) — SUCCESS across both storage modes and PHP versions; static [#52657788980](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52657788980) — SUCCESS on PHP 8.2–8.5.



## 374. CodeMatrix B2B naming pass 10 — registration setting callbacks (2026-12-30)

**Code commit:** `845261384b80487dd21b58c63a3c274e5ebbe032`.
**Test commit:** `33fe050895e894ff1ea79367b73931fbcc21f404`.
**Files:** `admin/class-b2bking-settings.php`, `tests/js/admin-settings-method-naming.test.js`.

Renamed two Settings API render methods:
- `b2bking_approval_required_all_users_setting_content` → `render_approval_required_all_users_setting_content`
- `b2bking_registration_at_checkout_setting_content` → `render_registration_at_checkout_setting_content`

Updated both `add_settings_field()` callback references. Existing setting IDs, option names and stored values remain unchanged. Added a regression test for declarations, callback references and absence of the old identifiers. No B2BKing compatibility wrappers were introduced.

**Validation:** pending CI.


## 375. CodeMatrix B2B naming pass 11 — Settings descriptions and tab helpers (2026-12-30)

**Code commit:** `bdbce814d8f1ff4b5e4c0c0af9621c2d66a837ce`.
**Test commits:** `e71ce92d7c63eca8875cca045b47051e692d144b`, `b6a451fab010e7adce89b8b633ab1bd4997f85d1`, `ea827906b5b4e697527ed5ec9729f84c3146e183`.
**Files:** `admin/class-b2bking-settings.php`, `tests/js/admin-settings-method-naming.test.js`.

Renamed five Settings methods:
- `b2bking_registration_roles_dropdown_setting_description` → `registration_roles_dropdown_setting_description`
- `b2bking_approval_required_all_users_setting_description` → `approval_required_all_users_setting_description`
- `b2bking_registration_at_checkout_setting_description` → `registration_at_checkout_setting_description`
- `b2bking_isactivetab` → `is_active_tab`
- `b2bking_current_tab_setting_content` → `render_current_tab_setting_content`

Updated the three description callbacks, all tab-template calls and the hidden current-tab callback reference within the Settings class. Settings API IDs, option names and stored values were left unchanged. Expanded the Settings naming regression test to cover all seven renamed methods from passes 10 and 11.

**Validation:** static checks [#52729478138](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52729478138) — **SUCCESS** on PHP 8.2, 8.3, 8.4 and 8.5. Runtime [#52729383672](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52729383672) and Legacy/HPOS [#52729383658](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52729383658) remain in progress. The separate runtime validation for pass 10 [#52728765552](https://github.com/codematrix-studio/codematrix-b2b-wp-woocommerce/actions/runs/52728765552) also remains in progress; it is not recorded as passed.

## 376. CodeMatrix B2B naming pass 12 — registration role dropdown callback (2026-12-30)

**Code commit:** `598d474f36ad09a2559b523cfcf70ecf06e390a2`.
**Test commit:** `66bb3af60793f18243d9cc99411f52ac1991230c`.
**Files:** `admin/class-b2bking-settings.php`, `tests/js/admin-settings-method-naming.test.js`.

Renamed `b2bking_registration_roles_dropdown_setting_content` to `render_registration_roles_dropdown_setting_content`. Updated the corresponding `add_settings_field()` callback and method declaration. The Settings API field ID, option name and stored value remain unchanged. Extended the Settings naming regression test to assert absence of the old identifier and presence of the new method/reference. No B2BKing compatibility wrapper was introduced.

**Validation:** pending CI.


## 377. CodeMatrix B2B naming pass 13 — Admin menu and Settings entry methods (2026-12-30)

**Code commit:** `b4b22d5e5dc59883bacffdc4f9d04ab50eff44ba`.
**Test commit:** `4adc9075f510df702f1aab18892e9fc318a08c81`.
**Files:** `admin/class-b2bking-admin.php`, `tests/js/admin-settings-method-naming.test.js`.

Renamed four Admin methods: `b2bking_settings_page` → `register_admin_menu`, `b2bking_action_links` → `filter_plugin_action_links`, `b2bking_settings_init` → `initialize_plugin_settings`, and `b2bking_settings_page_content` → `render_settings_page`. Updated the exact two references for each identifier (registration/callback and declaration). Added regression coverage against the Admin class. WordPress menu slugs, plugin file paths, filter names, option names and stored values were not changed.

**Validation:** CI pending.


## 378. CodeMatrix B2B naming pass 14 — Admin welcome, tools and reports callbacks (2026-12-30)

**Code commit:** `1e4cb94c630f1b249acf47319171429fb062a149`.
**Test commit:** `f88f171364a2c704d22cec072bf9e3538038dbff`.
**Files:** `admin/class-b2bking-admin.php`, `tests/js/admin-settings-method-naming.test.js`.

Renamed four Admin methods: `b2bking_maybe_redirect_to_welcome_page` → `maybe_redirect_to_welcome_page`, `b2bking_welcome_page_content` → `render_welcome_page`, `b2bking_tools_page_content` → `render_tools_page`, and `b2bking_reports_page_content` → `render_reports_page`. Updated the two exact occurrences of each method and extended the Admin naming regression test. WordPress admin hook names, menu slugs and persisted data identifiers were not changed.

**Validation:** CI pending.


## 379. CodeMatrix B2B naming pass 15 — Admin customer and user page callbacks (2026-12-30)

**Code commit:** `cdce7c63b8c9fd9e4edfdd9aeb4960a0c542a630`.
**Test commit:** `eb2f829d13838d960f20c0c40c4be2c6e9324c7b`.
**Files:** `admin/class-b2bking-admin.php`, `tests/js/admin-settings-method-naming.test.js`.

Renamed four page callbacks: `b2bking_customers_page_content` → `render_customers_page`, `b2bking_groups_page_content` → `render_groups_page`, `b2bking_b2c_users_page_content` → `render_b2c_users_page`, and `b2bking_logged_out_users_page_content` → `render_logged_out_users_page`. Updated both the menu callback and method declaration for each. Regression coverage extended. Admin menu slugs and stored data identifiers unchanged.

**Validation:** CI pending.


## 380. CodeMatrix B2B naming pass 16 — Admin notification methods (2026-12-30)

**Code commit:** `934c413915c86f388dfbc618d95fbe0f400c953e`.
**Test commit:** `4a787b4a4921a385888916bcbab478abe066e01b`.
**Test assertion correction:** `b5837af982dd19be57f867d09e11f467a58e5902`.
**Files:** `admin/class-b2bking-admin.php`, `tests/js/admin-settings-method-naming.test.js`.

Renamed three notification methods: `b2bking_onboarding_notification` → `show_onboarding_notice`, `b2bking_review_notification` → `show_review_notice`, and `b2bking_private_store_deactivated_notification` → `show_private_store_deactivated_notice`. Updated the hook references (including the intentionally commented review hook) and declarations. Extended regression coverage. No WordPress hook names or persisted identifiers changed.

**Validation:** CI pending on this commit. Earlier static CI exposed an escaping error in the newly added Admin regression assertion; replaced the dynamic regex assertions with direct identifier/declaration checks in `b5837af`. The current workflow will validate that correction together with this pass.

381. **Naming pass 17 — private Admin helper methods.** Renamed four private helpers in `admin/class-b2bking-admin.php`: `b2bking_is_undecoded_compact_product_request` → `is_undecoded_compact_product_request`, `b2bking_compact_product_request_error` → `get_compact_product_request_error`, `b2bking_product_post_input` → `get_product_post_input`, and `b2bking_is_welcome_page` → `is_welcome_page`. Updated all exact internal references and added regression coverage. Private visibility and behavior are unchanged. Production commit: `95fb60a1dc7870141445a91057dfb59af79f9805`; test commit: `8a8b8e021fd2ec714685fae273582e3954d4f584`.
