

- 2026-12-05: Customer Pricing request hardening: общий AJAX nonce validator проверяет scalar POST nonce до `wp_verify_nonce()`; AJAX ID, поиск, пагинация и price inputs проверяются на корректные типы до преобразования/санитизации. Для страницы списка добавлена верхняя граница, исключающая переполнение offset. CSV export отдельно валидирует GET nonce и customer ID. JS-контракт не менялся. Commits: `3aafce0429a086ab4e47df39ce78592859c551a6`, `d00c888b06dbcc980932f927bc26458e035d791b`. CI pending; malformed request и CSV export вручную не тестировались. Audit §11.16.66.
