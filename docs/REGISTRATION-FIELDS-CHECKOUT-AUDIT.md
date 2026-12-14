# Registration fields and Checkout audit

**Branch:** `main`  
**Initial audit:** 2026-12-04  
**Last updated:** 2026-12-06  
**Initial method:** source review. Later addenda include selected WordPress/WooCommerce Runtime CI fault-injection for Registration Files and migration recovery (see the dated entries and [CORE-PRO-PROGRESS.md](CORE-PRO-PROGRESS.md)). These automated checks do not constitute live checkout/browser acceptance, real user upload/download acceptance, or verification of the shared-attachment scenario described in §19–20.

## Confirmed correction

### Select option value/label mapping in WooCommerce Checkout Blocks

The classic registration form interprets a choice written as `value:label` by using the first segment as the submitted option value and the second segment as the displayed label. The Checkout Blocks registration adapter previously reversed these two values when building the `options` array. As a result, a choice such as `gb:Great Britain` could submit `Great Britain` instead of `gb` in the Blocks checkout.

The Blocks adapter now preserves the classic form contract:

- option key: first segment (`gb`);
- option `value`: first segment (`gb`);
- option `label`: second segment (`Great Britain`).

Choices without a colon continue to use the same text for both label and value.

- Code commit: `a2c3f6503e8d996853d91ef589252852611a94a4`.
- Runtime verification against the supported WooCommerce Blocks versions remains outstanding.

## Source-level lifecycle observations

### Classic registration

- Enabled, published registration fields are rendered in the classic form.
- Field values are stored under user-meta keys based on the field ID; the collected field IDs are also stored in `b2bking_custom_fields_string`.
- Checkbox selections are stored separately per option; file fields store attachment IDs, with optional multiple-file metadata keys.
- Billing connections additionally populate their corresponding billing/user metadata. VAT has its own normalization and VIES-related handling.
- Registration role selection is checked again when saving: the submitted role must refer to a published, enabled, selectable custom role. The selected role reference is stored in `b2bking_registration_role`, and role approval/group configuration is applied to the new account.

### WooCommerce Checkout Blocks

- The adapter registers only field types supported by its current Blocks mapping: text, select, and checkbox. Radio is represented as select; number, email, and telephone are represented as text. File fields and other unsupported types are skipped by this adapter.
- Fields are filtered by enabled status, billing inclusion, audience/group visibility, and the optional custom-mapping filter.
- Submitted values are saved to the custom-field user-meta key in the Blocks validation callback. VAT fields additionally run the Blocks-specific VIES validation path.
- Order metadata is handled separately through `woocommerce_store_api_checkout_order_processed`, because the Store API does not run the classic `woocommerce_checkout_update_order_meta` hook.

### Open questions for the next pass

- Compare custom billing connections and `custom_mapping` writes between classic checkout and Blocks, including whether WooCommerce's own additional-checkout-field storage fully covers each mapping contract.
- Source-level guest account timing is now traced: Blocks validation runs before Store API customer processing, and the new post-processing callback copies order values only after a customer ID exists. Dedicated checkout runtime scenarios remain untested.
- Verify how disabled fields, historical values, and field labels/types are represented in the admin customer-registration panel.
- Review file upload return handling at every registration call site, including `WP_Error` results, without changing the dedicated Registration Files security implementation until the complete flow is understood.
- Exercise text, textarea, checkbox, select, radio, file, VAT, country/state, and custom billing mappings on a real classic and Blocks checkout.

These items remain source-review/runtime follow-ups; they are not recorded as confirmed defects until the relevant contracts and execution paths are established.

## Confirmed correction

### Registration file upload error handling

`B2bking_Registration_Files::handle_upload()` explicitly returns `int|WP_Error`. The classic registration save handler previously passed the result directly to `wp_update_post()` and stored it in user meta without checking the return type. A failed upload could therefore reach the attachment-author update and customer metadata write as though it were a valid attachment ID.

The single-file and multiple-file registration paths now:

- reject `WP_Error`, non-integer, and non-positive upload results before attempting to update the attachment;
- call `wp_update_post()` with error reporting enabled;
- store attachment IDs in customer metadata only after the author update succeeds;
- fire `b2bking_registration_file_upload_failed` with the error/result, user ID, and registration field ID when upload or author assignment fails.

This prevents an upload error object or invalid ID from being stored as the customer's registration-file value. The hook allows an installation to provide its own logging or notification. It does not retroactively cancel the already-created customer account or provide a built-in frontend error notice.

- Code commit: `a0dcbd8670b3aed784f6becb1b1cf164af0e97e0`.
- Runtime tests for failed uploads, failed attachment-author updates, and multiple-file uploads remain outstanding.

## Confirmed correction

### Checkbox values in the administrator's customer-registration editor

The admin panel displayed each saved checkbox choice as a text input, but all inputs shared one scalar name. The JavaScript collected only the first input, and the AJAX handler wrote only the field's base marker rather than the per-option user-meta keys used by registration. Consequently, editing checkbox registration data in the customer profile could not reliably preserve or update all selected choices.

The editor now submits each displayed choice with its original option index. The AJAX handler updates or deletes the corresponding `b2bking_custom_field_{ID}_option_{index}` metadata and maintains the base field marker used by the admin panel. If no checkbox input was rendered for a field, the handler leaves that field unchanged. Non-checkbox fields now also skip absent or non-scalar values instead of attempting to sanitize a missing POST value.

- Admin UI commit: `79e38cae032678f697d788584edb284e74ccc264`.
- Admin JavaScript commit: `c696fc296415c61754e3dce7e6bfc7ccfc97da26`.
- AJAX handler commit: `9416369142c2e89c4f2fb0378c977e7a57a813a6`.
- Runtime verification with multiple selected options, clearing all options, and mixed field types remains outstanding.

## Confirmed correction

### Custom billing mappings from Checkout Blocks

The Blocks adapter can register fields whose billing connection is `custom_mapping` when `b2bking_show_custom_mapping_fields_billing` is enabled. The shared order-save handler previously read those values only from `INPUT_POST`. Store API checkout fields are carried in order metadata instead, so the custom-mapping branch could miss the submitted value and fail to copy it to the configured customer user-meta key.

The order-save handler now falls back to the simplified custom-field order meta created from the Blocks billing metadata earlier in the same function. It then stores both the B2BKing custom-field value and the configured custom user-meta mapping for the order's customer. The classic checkout POST path remains supported.

- Code commit: `8bc2275f6fc2e1806d0ec622143360c8a2f3ce21`.
- Runtime verification is still required for both classic checkout and Store API guest/account checkout, including a configured custom mapping and an order with no customer account.

### Custom user-meta mappings in the administrator's customer editor

The customer editor's AJAX handler previously updated the B2BKing field value but did not update the target user-meta key configured for a `custom_mapping` field. Classic registration and checkout mapping code write both values. The admin editor now also updates the configured mapped key when a non-checkbox custom-mapped field is edited; an empty mapping key is ignored.

- Code commit: `1e706897cc9586d755fccfe4e682ba8447a15b1a`.
- Runtime verification against a real customer profile remains outstanding.

## Confirmed correction

### Guest Checkout Blocks: persist non-mapped custom fields to the new customer

The Blocks field validation callback runs before Store API customer processing. For logged-out checkout, `get_current_user_id()` is therefore zero when the callback attempts to write the B2BKing user-meta value. WooCommerce subsequently creates or associates the customer before firing `woocommerce_store_api_checkout_order_processed`, but the previous B2BKing order handler only copied custom-mapped fields to user meta. Enabled billing fields with `billing_connection = none` could remain on the order without being saved to the new customer profile.

A Store API-only callback now runs after the existing order-meta handler. It checks for a real order customer ID, loads enabled published billing custom fields with `billing_connection = none`, and copies only values actually present on the order to the matching B2BKing user-meta keys. Existing logged-in validation writes, custom-mapping behavior, and classic checkout handling are unchanged.

- Code commit: `315c5ce6a1b5d8e52d6d9e9598b53ad2ac2d1acc`.
- Runtime verification remains required for guest checkout with account creation enabled, guest checkout without account creation, and logged-in checkout. The no-account guest path should not write customer user meta because no customer ID exists.


## Confirmed correction

### Guest Checkout Blocks: persist VAT custom fields

The first guest-checkout persistence callback covered only fields with `billing_connection = none`. The Blocks adapter also registers VAT fields, and the order-meta handler normalizes their values and stores the canonical `vat_number` order meta. Without including VAT fields in the customer-copy step, a guest who creates an account during checkout could have a VAT number on the order but not in the new customer profile.

The callback now includes enabled billing VAT fields, normalizes the copied field value, and copies the canonical order `vat_number` and any submitted VAT `bis` value when present. It does not mark VAT as validated; that status remains governed by the existing validation flow.

- Code commit: `46a29a02b4ffd1444f32848c2910ab90b0967947`.
- Runtime verification for guest VAT checkout and VIES outcomes remains outstanding.


The guest Checkout Blocks persistence correction (including VAT) passed the repository's Static checks and WordPress/WooCommerce runtime smoke workflows on commit `46a29a02b4ffd1444f32848c2910ab90b0967947`. The generic runtime smoke workflow does not submit real checkout orders, so guest/account/VAT behavior still requires dedicated runtime coverage.


## Follow-up correction

### Guest Checkout Blocks: include VAT fields in the customer-copy query

A follow-up source review found that the callback added for VAT persistence still queried only billing_connection = none. Its VAT normalization and vat_number/bis copy branch was therefore unreachable. The callback query now explicitly selects both none and billing_vat connections while retaining the enabled, published, billing-field restrictions. The VAT copy path is now selected by the query, but a real guest checkout/VIES scenario still needs runtime verification.

- Code commit: e999ae0b0a1f7a55f2bfd21883c969310af0b243.
- Runtime verification remains outstanding.


## Guest Checkout Blocks: persist VIES status for newly created customers

The Blocks VAT validator runs before Store API creates a guest customer. Its existing success branch only writes `b2bking_user_vat_status` when a user is already logged in, so a guest who passes the same validation could receive the VAT number in the new profile without the corresponding `validated_vat` status. The validator now stores a short-lived checkout-session marker only when its existing validation result is accepted; the post-order customer-copy callback consumes and clears that marker and writes the status for the newly created customer when a VAT field was actually copied. The marker is reset before each guest VAT validation, and is consumed even if the order has no customer ID. The existing handling of accepted VIES service timeouts is preserved because the current validator treats those outcomes as accepted (`valid = 1`).

- Code commit: 950d736c7b3750425986e2fce8941818b8c2aa23.
- CI and dedicated real Store API checkout verification are pending.


Implementation refinement: the guest checkout-session validation marker is keyed by custom-field ID rather than stored as one scalar value. This prevents a second VAT field's validation callback from erasing the successful result for another field; the order callback consumes the per-field map once and applies status only to the matching copied field.

- Refinement code commit: 8c05cb905785838b5eb7a725f926a25e800fe0ab.


CI result for the per-field VIES session-marker refinement (`8c05cb905785838b5eb7a725f926a25e800fe0ab`): Static checks (run 421) and WordPress/WooCommerce runtime smoke test (run 115) both completed successfully. The smoke workflow is not a real Store API checkout test; guest account creation, multiple VAT fields, and VIES outcomes still require dedicated runtime verification.


## Administrator customer-registration panel: enabled and historical fields

Source review of `admin/class-b2bking-admin.php` confirms the panel builds its editable field list from custom fields that are both published and enabled (`b2bking_custom_field_status = 1`). It further limits displayed field connections to `none`, `billing_vat`, and `custom_mapping`. For accounts awaiting approval, fields with an empty saved value are omitted. For ordinary existing accounts, enabled supported fields are included in the editor even when their current value is empty.

The panel resolves the displayed field title first and falls back to the configured field label. Checkbox values are rendered from their per-option user-meta keys; the earlier checkbox editor correction preserves the option indexes on save. File fields are handled separately and are included only when their IDs are present in `b2bking_custom_fields_string` and a file value exists.

**Observed limitation, not changed:** disabled or unpublished registration fields are excluded from this panel even if the customer still has historical user-meta values for them. This is the current source behavior; whether historical values should remain visible/editable after a field is disabled is a product decision, not treated as a confirmed defect in this pass. No runtime/admin-browser test was run.


## Classic checkout: VAT secondary (BIS) value persistence

Source audit found a concrete metadata-key defect in `b2bking_save_checkout_entered_billing_fields()`: when the secondary VAT value `b2bking_custom_field_{ID}bis` was present in the posted checkout data, the callback wrote it to the primary user-meta key `b2bking_custom_field_{ID}`. This could overwrite the primary VAT value and leave the secondary value unavailable to later reads. The write now targets the matching `...{ID}bis` key. The order-meta path already stores the secondary value under its own key. Code correction: `c565e6af7282309d078ddb38900548ab05988b45`. Static checks (run 428) and WordPress/WooCommerce runtime smoke test (run 116) completed successfully. The smoke workflow is not a real classic checkout test; live checkout validation remains pending.


## Checkout Blocks: restore saved customer values as default field values

Source audit found a hard-coded `return 4567` at the start of the `woocommerce_get_default_value_for_b2bking/b2bking_custom_field_{ID}` filter callback in `b2bking_custom_woocommerce_billing_fields_blocks()`. This returned the same debug value for every field and made the following `get_user_meta()` lookup unreachable. The hard-coded return was removed so the callback can return the current user's saved custom-field value again. The change is limited to this stray early return; guest checkout and Blocks field rendering still require runtime verification.

- Code commit: 5a0447b03d7c2e295b2c798f6e91ed1b9cba1c9d.
- CI: Static checks (run 431) and WordPress/WooCommerce runtime smoke test (run 117) completed successfully.
- The smoke workflow does not execute a real Checkout Blocks order; runtime verification with Checkout Blocks remains pending.


## Checkout Blocks: saved defaults for B2B subaccounts

A further review of the active Blocks registration class found that the field-registration routine resolves `$user_id` to the top-level account when `b2bking_subaccounts_use_same_fields` is enabled, and uses that resolved ID to load the field value. However, the `woocommerce_get_default_value_for_...` callback independently used `get_current_user_id()`, so editable fields could be prefilled from the subaccount instead of the same top-level account used by the rest of the registration routine. Both the active Blocks implementation and the legacy Blocks fallback now capture and use the already-resolved `$user_id` in that default-value callback. This change affects default-value lookup only; submitted-value ownership and write behavior were not changed.

- Active Blocks code commit: `6ae624a4938ebbbed0cdfc700aa55b50e04e1dd0`.
- Legacy fallback code commit: `992042849aa1c76214703063ff248521f4206f85`.
- CI: Static checks (runs 434 and 435) and WordPress/WooCommerce runtime smoke tests (runs 118 and 119) completed successfully.
- Dedicated subaccount Checkout Blocks runtime verification remains pending.


## Checkout Blocks: persist submitted values to the resolved subaccount owner

The active Blocks registration routine resolves `$user_id` to the top-level account when `b2bking_subaccounts_use_same_fields` is enabled. The default-value callback had already been aligned with that resolved ID, but the `woocommerce_blocks_validate_location_address_fields` callback still wrote the submitted field and successful VIES VAT data to `get_current_user_id()`. For a subaccount checkout, this could save the submitted value and validated VAT status to the subaccount instead of the parent account whose values were loaded into the fields. The callback now captures and consistently uses the resolved `$user_id` for the submitted custom field, VAT base value, BIS value, `vat_number`, and `b2bking_user_vat_status`. Guest behavior is not changed: the resolved ID remains `0` for logged-out checkout and the existing order-processing transfer remains responsible for the created customer.

- Code commit: `42b832ce5dc8609948e587ddd2ea91b54e1944be`.
- CI and runtime verification of a subaccount Blocks checkout: pending.


### Active Checkout Blocks implementation: same resolved-owner correction

The same ownership mismatch was present in the primary Blocks implementation (`includes/blocks/class-b2bking-blocks-checkout-fields-registration.php`), not only in the legacy fallback. Its validation callback saved the submitted field and successful VIES VAT data to `get_current_user_id()` even though the field registration had resolved `$user_id` to the top-level account for subaccounts. The active callback now captures and uses that resolved `$user_id` for the field value, VAT base/BIS values, `vat_number`, and `b2bking_user_vat_status`. The earlier legacy fallback correction remains in place.

- Active implementation code commit: `346e04f43e6599e6cf2f2abffd157ae43a14eae6`.
- Legacy fallback code commit: `42b832ce5dc8609948e587ddd2ea91b54e1944be`.
- CI and actual subaccount Blocks checkout verification: pending.


## Multiple VAT fields — VIES persistence

- Fixed the active WooCommerce Blocks validator, the legacy Blocks fallback, and the classic checkout VIES validator: a successful validation now writes the value and BIS value to the field ID being validated, rather than querying all VAT fields and writing to the first result (vat_field[0]).
- The shared compatibility meta (vat_number) and b2bking_user_vat_status are still updated as before. With multiple VAT fields, the shared vat_number remains a single legacy value; each custom field retains its own value under its field-specific meta key.
- This is a code-path correction. A live checkout with two separately configured VAT fields is still required for runtime verification.


## Shared subaccount profile persistence

- The Blocks order-to-profile transfer now resolves the order customer to the top-level account when b2bking_subaccounts_use_same_fields is enabled, matching the account used when fields are loaded and validated.
- Classic checkout profile persistence now applies the same parent-account resolution and writes field/BIS metadata to the resolved profile ID (rather than always writing to the order customer ID).
- This prevents a subaccount checkout from splitting shared custom-field values between the parent profile and the subaccount profile. Order metadata remains attached to the order/customer as before.
- Live checkout verification for a logged-in subaccount remains pending.


## VAT value lookup isolation

- Updated get_user_vat_number(): when callers request a specific VAT field ID, the helper no longer falls through to another configured VAT field if that field is empty.
- For multiple configured VAT fields, an empty requested field now returns empty instead of borrowing another field's VAT value or the shared legacy vat_number. Legacy fallback remains available when zero or one VAT field is configured.
- This prevents one company's/registration field's VAT number from appearing in a different VAT field. Live UI verification remains pending.


## Classic checkout subaccount validation alignment

- The classic billing-field registration callback already resolves shared subaccounts to the parent for reading defaults; its incidental field-value write now uses that same resolved user ID instead of get_current_user_id().
- Classic checkout VIES validation now resolves the same parent account and writes the validated VAT field, BIS value, shared vat_number, and status there. This closes the remaining classic-checkout split-write path.
- Live classic checkout verification with a logged-in subaccount remains pending.


## Custom-mapping checkout persistence

- The shared order-meta callback also persists custom-mapping checkout fields to user meta. It previously used the order customer ID directly and evaluated field-group visibility against the current subaccount.
- It now resolves the order customer to the top-level account when shared subaccount fields are enabled, uses that same account for group visibility, and keeps that resolved ID for custom-mapping user-meta writes. Guest orders without a customer account still do not create user-meta records.
- Live checkout verification for custom-mapping fields on a logged-in subaccount remains pending.


## 19. Защита общих attachment ID при удалении из CRM

В `B2bking_Registration_Files::crm_remove()` после удаления ID из метаданных текущего клиента запись файла удалялась без проверки оставшихся ссылок. Если один attachment ID был сохранён у нескольких клиентов или одновременно использовался в заказе как Purchase Order document, удаление из одной карточки могло удалить сам файл для остальных ссылок.

Исправление: после очистки метаданных текущего клиента вызывается существующая проверка `in_use()`. Защищённая запись или обычный attachment удаляется физически только если оставшихся ссылок в registration file fields и Purchase Order metadata больше нет. Если ссылка остаётся, файл сохраняется.

Это исправление защищает данные при разделяемом ID. Runtime-проверка сценария с двумя клиентами и общей ссылкой ещё не выполнялась.


## 20. Миграция одного legacy attachment ID для Registration и Purchase Order

Закрыт edge case из CORE-PRO-MERGE-AUDIT §17.38–§17.39. Если один legacy attachment ID одновременно указан в registration file field и `po_document_attachment_id`, миграция теперь определяет PO-ссылку и использует контекст `shared`. В результате:
- запись шифруется один раз и сохраняет оба исходных назначения;
- Registration Files по-прежнему используют manager-only download URL;
- PO получает signed shared URL;
- повторная регистрация может принять shared record;
- общий ID считается в migration total один раз, а не два.

Проверки на реальной базе с общим ID и на обоих типах order storage ещё не запускались.


## 21. Classic checkout: protect delayed billing-state required state after a registration-role change

`showHideRegistrationFields()` previously scheduled a 225 ms callback that marked the selected role's `#billing_state` input required. The callback captured the role name but did not verify that the registration-role dropdown still selected that role when the callback ran. A shopper could change registration role before the delay elapsed; the previous role callback could then mark a hidden role's billing-state field required.

The checkout script now keeps a dedicated timer ID for the selected-role billing-state callback. Each call to `showHideRegistrationFields()` clears the previous selected-role timer. The callback checks that the captured dropdown is still connected, that its current value equals the captured role, that the corresponding role container still exists and is connected, and that each billing-state field is still connected and contained in that exact role container.

The all-roles billing-state rule remains a separate 125 ms operation; this correction only guards the role-specific 225 ms callback.

- Source commit: `c6082384c2b5bde7d33c8ad52884e5ebc7e29601`.
- Unit test commit: `3d2e45609cf2b4997d8e7e4af2d51fc8d74d22da`.
- Static CI #1986 and #1987 passed on PHP 8.2–8.5.
- Production `public.min.js` build workflow #13 passed.
- Runtime checkout/browser acceptance is in progress; the generic runtime smoke suite does not yet simulate a real shopper rapidly changing the classic registration role.

## 22. Classic checkout: debounce stale billing-country and payment-method refresh callbacks

The classic checkout script used to queue a new delayed `update_checkout` event on every billing-country or payment-method change. Country refreshes used 1.75 seconds, while payment-method refreshes used 250 ms. Rapid changes could therefore queue redundant refreshes; a callback could also fire after WooCommerce had replaced the originating checkout field.

Added separate debounce timers for billing country and payment method. Each new change replaces only the prior timer for that same field type. The delayed callback triggers WooCommerce refresh only if the captured element remains connected, still has the captured value, and is still the current DOM field. Payment-method refresh also verifies that the captured radio remains checked and is still the selected payment radio.

The original 1.75-second and 250-ms delays are unchanged, and the payment-method refresh remains controlled by `enable_payment_method_change_refresh`. Both continue to emit WooCommerce's standard `update_checkout` event.

- Source commit: `c23770dc4abc38d85f8a84d924bfed47fb466e91`.
- Initial test commit: `c3da4c22389220e4757d226ce2e1ceed50c2e4af`; its isolated harness initially replaced one of the two delegated `change` listeners.
- Corrected test harness commit: `5c97d05bb04c1e8b16b7820e44e76c6be2ca8cf7`.
- Unit coverage: six timer tests for rapid changes, changed values, replaced DOM fields, payment-radio deselection, and the disabled setting.
- Static CI #1988 and #1990 passed on PHP 8.2–8.5.
- Production `public.min.js` build workflow #14 passed.
- Runtime CI #898 is in progress. A real live checkout and Checkout Blocks customer flow remain separate acceptance tasks.

