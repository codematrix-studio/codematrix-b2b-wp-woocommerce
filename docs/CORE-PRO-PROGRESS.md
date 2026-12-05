

- 2026-12-05: Customer Pricing request hardening: общий AJAX nonce validator проверяет scalar POST nonce до `wp_verify_nonce()`; AJAX ID, поиск, пагинация и price inputs проверяются на корректные типы до преобразования/санитизации. Для страницы списка добавлена верхняя граница, исключающая переполнение offset. CSV export отдельно валидирует GET nonce и customer ID. JS-контракт не менялся. Commits: `3aafce0429a086ab4e47df39ce78592859c551a6`, `d00c888b06dbcc980932f927bc26458e035d791b`. CI pending; malformed request и CSV export вручную не тестировались. Audit §11.16.66.


- 2026-12-05: Global Helper REST request detection: legacy endpoint detection now checks `REQUEST_URI` directly instead of reconstructing a URL from host/port server variables. This removes the incorrect non-ASCII port comparison and avoids depending on optional `SERVER_NAME`/`SERVER_PORT`. Existing REST prefix, `REST_REQUEST`, WooCommerce credentials and filter checks remain unchanged. Commit: `f62a9a1ece8a1f56012d8ee03879007c4ece2053`. CI pending; cross-server manual checks not performed. Audit §11.16.67.


- 2026-12-05: Invoice Payment и Company Approval gateways: `process_payment()` теперь обрабатывает случай, когда `wc_get_order()` не вернул заказ, до обращения к методам объекта. Покупатель получает контролируемое checkout error notice и `result=failure`, вместо PHP fatal. Штатные сценарии не менялись. Commits: `646ce15bc1d63a74d90b5a7976d7aa72f3034274`, `00008b99511f2c31a061d5ff57ae1fa9db6e5867`. CI pending; invalid order ID не проверялся вручную. Audit §11.16.68.
