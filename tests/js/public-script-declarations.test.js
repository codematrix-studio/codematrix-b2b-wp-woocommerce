'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../public/assets/js/public.js'),
  'utf8'
);

const publicPhpSource = fs.readFileSync(
  path.resolve(__dirname, '../../public/class-b2bking-public.php'),
  'utf8'
);

const accountingSubtotalState = source.split('function b2bking_format_price_via_ajax')[0];
const vatPreferenceHelper = source.split('function b2bking_get_vat(){')[1].split('// Blocks Cart')[0];
const themeIntegrationSetup = source.split('// Интеграции с темами')[1].split('// Amedeo:')[0];
const amedeoHandler = source.split('// Amedeo:')[1].split('// Riode:')[0];
const riodeStepHandler = source.split('// Riode: сохраняем шаг поля')[1].split('// Porto:')[0];
const portoHandler = source.split('// Porto:')[1].split('// Riode: синхронизируем')[0];
const riodeCartSyncHandler = source.split('// Riode: синхронизируем количество')[1].split('// Riode: обновляем data-quantity')[0];
const riodeButtonSyncHandler = source.split('// Riode: обновляем data-quantity')[1].split('// Divi:')[0];
const diviHandler = source.split('// Divi:')[1].split('// Greenshift:')[0];
const greenshiftHandler = source.split('// Greenshift:')[1].split('const isIndigo')[0];
const variationClassHelper = source.split('function line_has_sumup_variations(line)')[1].split('function set_table_size_classes()')[0];
const tableSizingHelper = source.split('function set_table_size_classes()')[1].split('// Устанавливаем CSS-классы')[0];
const conversationMessageSection = source.split('/* Conversations START */')[1].split('// Переключение панели создания обращения')[0];
const conversationPanelHandler = source.split('// Переключение панели создания обращения')[1].split('// On clicking "Send inquiry" button')[0];
const quoteRequestVendorSection = source.split('/* Request a custom quote START*/')[1].split('// show hidden elements above the button')[0];
const dokanQuoteVendorCheck = quoteRequestVendorSection.split('// If DOKAN addon exists')[1].split('// If WCFM addon exists')[0];
const wcfmQuoteVendorCheck = quoteRequestVendorSection.split('// If WCFM addon exists')[1].split('// If MarketKing addon exists')[0];
const marketKingQuoteVendorCheck = quoteRequestVendorSection.split('// If MarketKing addon exists')[1];
const offersAddHandler = source.split('/* Offers START*/')[1].split('// offer download')[0];
const offersDownloadHandler = source.split('/* Offers START*/')[1].split('// offer download')[1].split('/* Offers END */')[0];
const quoteSendHandler = source.split('/* Request a custom quote START*/')[1].split('/* Request a custom quote END*/')[0];
const quoteUploadVendorSection = quoteSendHandler.split('if (currentnr === nroffiles){')[1].split('// no files')[0];
const quoteNoFileVendorSection = quoteSendHandler.split('// no files')[1].split('quote_button_loader();')[0];
const customRegistrationFieldsSection = source.split('/* Custom Registration Fields START */')[1].split('/* Custom Registration Fields END */')[0];
const checkoutRequiredValidation = customRegistrationFieldsSection.split('// Validate visible custom required fields before the classic checkout is submitted.')[1].split('// force select a country on registration')[0];
const vatValidationClickHandler = customRegistrationFieldsSection
  .split('// VALIDATE VAT AT CHECKOUT REGISTRATION')[1]
  .split('function createCookie(name, value, days)')[0];
const subaccountsSection = source.split('/* Subaccounts START */')[1].split('/* Subaccounts END */')[0];
const subaccountSwitchHandlers = source
  .split('// Subaccounts Login as Sub')[1]
  .split('/* Purchase Lists START */')[0];
const purchaseListsClickHandlers = source
  .split('/* Purchase Lists START */')[1]
  .split('// purchase lists data table')[0];
const purchaseListBatchSearchHandler = source
  .split('// if this is a purchase list')[1]
  .split("document.body.addEventListener('click', function(event) {")[0];
const indigoPurchaseListLoadingHandler = source
  .split('if (isIndigo !== undefined){')[1]
  .split('// Plus/minus controls use native DOM and preserve the input event contract.')[0];
const tieredTableClickHandler = source
  .split('// Выбор диапазона ступенчатой цены устанавливает количество в форме товара.')[1]
  .split('function setHoverColorTable')[0];
const tieredQuantityInputHandlers = source
  .split('// Обновляем подсветку ступенчатой цены при изменении количества.')[1]
  .split('function setHoverColorTable(quantity = \'no\')')[0];
const tieredPriceHoverFunction = source
  .split("function setHoverColorTable(quantity = 'no')")[1]
  .split("function b2bkingGetRangePriceText")[0];
const tieredRangePriceTextHelper = source
  .split('function b2bkingGetRangePriceText')[1]
  .split('/* Purchase Lists END */')[0];
const checkoutRegistrationVisibilityHelper = source
  .split('function showHideCheckout(){')[1]
  .split('// Переносим диапазон ступенчатой цены внутрь пустого ценового поля.')[0];
const tieredRangePriceInsertionHandler = source
  .split('// Переносим диапазон ступенчатой цены внутрь пустого ценового поля.')[1]
  .split('// Support Required Multiple Quantity Step for Individual Variations')[0];
const variationRequiredMultipleHandler = source
  .split('// Support Required Multiple Quantity Step for Individual Variations')[1]
  .split('// WooCommerce handles its own added_to_cart event.')[0];
const blocksPaymentMethodUpdateHandler = source
  .split('// Serialize Store API payment-method session updates.')[1]
  .split('function refreshmethods()')[0];
const paymentMethodSharedState =
  "let b2bkingOrderPayRefreshGeneration = 0;" +
  source
    .split("let b2bkingOrderPayRefreshGeneration = 0;")[1]
    .split('function b2bking_send_pending_blocks_payment_method_update()')[0];
const orderPayRefreshMethodsHandler = source
  .split('function refreshmethods(){')[1]
  .split('// Normalize classic bulk-order quantities')[0];
const classicBulkOrderQuantityNormalizer = source
  .split('// Normalize classic bulk-order quantities, including rows inserted after initial render.')[1]
  .split('// Увеличение изображения товара в bulk-order форме.')[0];
const indigoImageMousemoveHandler = source
  .split('// Увеличение изображения товара в bulk-order форме.')[1]
  .split('// Capture нужен, потому что mouseleave не всплывает до document.')[0];
const indigoImageMouseleaveHandler = source
  .split('// Capture нужен, потому что mouseleave не всплывает до document.')[1]
  .split('// bulk variations table hide show variations')[0];
const bulkVariationVisibilityHelper = source
  .split('function set_table_visible_variations()')[1]
  .split("if (b2bking_display_settings.bulkorder_is_product === 'yes')")[0];
const creamBulkOrderQuantityIndicator = source.split('function orderformaddmultiple(additions, addSelectedButton)')[1].split('const newqtyaddable = qtyaddable-qty;')[0];
const creamFilterPanelToggleHelper = source
  .split('function toggleCreamFilterPanel(button, type){')[1]
  .split("document.body.addEventListener('click', function(event){")[0];
const creamActiveItemsCountHelper = source
  .split('function get_cream_active_items_nr(bulkOrderScope){')[1]
  .split('function get_cream_active_items_total(bulkOrderScope){')[0];
const creamQuantityInputHandler = source
  .split("if (!event.target.matches('.b2bking_bulkorder_form_container_content_line_qty_cream')) return;")[1]
  .split("\n\t\t\tdocument.addEventListener('input', function(event){")[0];
const creamActiveItemsTotalHelper = source
  .split('function get_cream_active_items_total(bulkOrderScope){')[1]
  .split('function activate_multiselect(bulkOrderScope){')[0];
const creamCartIconCounterHelpers = source
  .split('function get_cream_cart_icon_count(bulkOrderScope){')[1]
  .split("document.body.addEventListener('click', function(event){")[0];
const creamFiltersClickHandler =
  "const button = event.target.closest('.b2bking_orderform_filters');" +
  source
    .split("const button = event.target.closest('.b2bking_orderform_filters');")[1]
    .split("document.body.addEventListener('click', function(event){")[0];
const creamAttributesClickHandler =
  "const button = event.target.closest('.b2bking_orderform_attributes');" +
  source
    .split("const button = event.target.closest('.b2bking_orderform_attributes');")[1]
    .split('// Native search icon state and clear control for the cream order form.')[0];
const purchaseListProductPageStateHelper = source
  .split('// Обновляет состояние добавления товара в список покупок на странице товара.')[1]
  .split('// Выбор списка, ввод названия нового списка и Enter обрабатываются делегированно.')[0];
const purchaseListProductPageChangeHandler = source
  .split('// Выбор списка, ввод названия нового списка и Enter обрабатываются делегированно.')[1]
  .split("document.body.addEventListener('input', function(event){")[0];
const purchaseListProductPageSection = source
  .split('// Выбор списка, ввод названия нового списка и Enter обрабатываются делегированно.')[1];
const purchaseListProductPageInputHandler = purchaseListProductPageSection
  .split("document.body.addEventListener('input', function(event){")[1]
  .split("document.body.addEventListener('keydown', function(event){")[0];
const purchaseListProductPageKeydownHandler = source
  .split("document.body.addEventListener('keydown', function(event){", source.indexOf("// Выбор списка, ввод названия нового списка"))
  .join("document.body.addEventListener('keydown', function(event){")
  .split('// Инициализируем состояние всех блоков списка покупок')[0];
const purchaseListProductPageAddClickHandler = source
  .split('// Инициализируем состояние всех блоков списка покупок на странице товара.')[1]
  .split('// Tiered Pricing Table Active Color Hover Script')[0];
const subaccountLoginHandler = subaccountSwitchHandlers
  .split('// when clicking shop as customer')[1]
  .split("document.addEventListener('click', function(event){")[0];
const returnAgentHandler =
  "const returnAgentButton = event.target.closest('#b2bking_return_agent');" +
  subaccountSwitchHandlers
    .split("const returnAgentButton = event.target.closest('#b2bking_return_agent');")[1];
const bulkOrderSection = source.split('/* Bulk order form START */')[1].split('/* Bulk order form END */')[0];
const sumUpVariationHelper = source
  .split('function get_sumupvar_qty_other_elements(textinputparent)')[1]
  .split('// on product or quantity change, calculate totals')[0];
const bulkOrderQuantityStockHandler = source
  .split('// on product or quantity change, calculate totals')[1]
  .split('function getIdsInForm(formElement)')[0];
const bulkOrderProductSearchHandler = bulkOrderSection
  .split("const productSearchField = event.target.closest('.b2bking_bulkorder_form_container_content_line_product')")[1]
  .split('// on click add to cart')[0];
const bulkOrderQtyClampHandler = bulkOrderSection.split('/* Ограничиваем количество в Indigo bulk-order по min/max. */')[1].split('// On clicking "new line"')[0];
const bulkOrderPriceTemplateState = bulkOrderSection.split('// Добавление строки из HTML-шаблона bulk-order.')[0];
const bulkOrderAddLineHandler = bulkOrderSection.split('// Добавление строки из HTML-шаблона bulk-order.')[1].split("// on click 'save list'")[0];
const bulkOrderSaveListHandler = bulkOrderSection.split("// on click 'save list' in bulk order form")[1].split('// Each bulk-order product search input owns its own debounce timer')[0];
const bulkOrderProductSelectionHandler = bulkOrderSection.split('// Выбор найденного товара в строке bulk-order без jQuery.')[1].split('// Сброс выбранного товара в строке bulk-order.')[0];
const bulkOrderProductClearHandler = bulkOrderSection.split('// Сброс выбранного товара в строке bulk-order.')[1].split('// on click add to cart')[0];
const bulkOrderAddCartHandler = bulkOrderSection.split('// on click add to cart')[1].split('function get_sumupvar_qty_other_elements')[0];
const bulkOrderCreamMultiAddHandler = bulkOrderSection.split('// add to cart button MULTIPLE addition')[1].split('function orderformaddmultiple')[0];
const bulkOrderSearchStateHelpers = bulkOrderSection.split('// Each bulk-order product search input owns its own debounce timer')[1].split('// При включённом режиме целых значений убираем дробную часть количества.')[0];
const bulkOrderVariationQuantityHelper = bulkOrderSection.split('function get_sumupvar_qty_other_elements')[1].split('// on product or quantity change, calculate totals')[0];
const bulkOrderQuantityChangeHandler = bulkOrderSection.split('// on product or quantity change, calculate totals')[1].split('function getIdsInForm(formElement)')[0];
const bulkOrderGetIdsHelper = bulkOrderSection.split('function getIdsInForm(formElement)')[1].split('function calculateBulkOrderTotals()')[0];
const bulkOrderTotalsFirstPass = bulkOrderSection
  .split('function calculateBulkOrderTotals()')[1]
  .split('const bulkOrderProductFields = currentBulkOrderForm')[0];
const bulkOrderTotalsFunction = bulkOrderSection
  .split('function calculateBulkOrderTotals()')[1]
  .split("// if this is indigo order form")[0];
const bulkOrderTotalsSecondPass = bulkOrderSection
  .split('function calculateBulkOrderTotals()')[1]
  .split("// if this is indigo order form")[0]
  .split('const bulkOrderProductFields = currentBulkOrderForm')[1];
const bulkOrderPurchaseListProductDataHandler = bulkOrderSection
  .split("console.warn('CodeMatrix B2B: purchase-list product data lookup failed.', error);")[1]
  .split('// Plus/minus controls use native DOM and preserve the input event contract.')[0];
const bulkOrderPlusMinusHandler = bulkOrderSection
  .split('// Plus/minus controls use native DOM and preserve the input event contract.')[1]
  .split('// add to cart button MULTIPLE addition')[0];
const bulkOrderAddMultipleCartHandler = bulkOrderSection
  .split('function orderformaddmultiple(additions, addSelectedButton)')[1]
  .split('// add to cart button')[0];
const bulkOrderSingleIndigoAddHandler = bulkOrderSection
  .split('// add to cart button\n')[1]
  .split('function stock_order_form_add(qtyaddable')[0];
const bulkOrderStockAddHandler = bulkOrderSection
  .split('function stock_order_form_add(qtyaddable')[1]
  .split('function orderformadd(datavar')[0];
const bulkOrderCartNavigationHandlers = bulkOrderSection
  .split('// cream order form go cart')[1]
  .split('// search indigo form')[0];
const bulkOrderCreamSearchIndicatorHandler = bulkOrderSection
  .split('// Native search icon state and clear control for the cream order form.')[1]
  .split("document.body.addEventListener('click', function(event){")[0];
const bulkOrderCreamSearchClearHandler =
  "const clearButton = event.target.closest('.b2bking_bulkorder_cream_search_icon_clear');" +
  bulkOrderSection
    .split("const clearButton = event.target.closest('.b2bking_bulkorder_cream_search_icon_clear');")[1]
    .split('// Native delegated filter selection for the Indigo/Cream bulk-order form.')[0];
const bulkOrderNativeFilterSelectionHandler = bulkOrderSection
  .split('// Native delegated filter selection for the Indigo/Cream bulk-order form.')[1]
  .split('// search cream form')[0];
const bulkOrderCreamSearchHandler = bulkOrderSection
  .split('// search cream form')[1]
  .split('// pagination')[0];
const bulkOrderPaginationClickHandler = bulkOrderSection
  .split('// pagination')[1]
  .split('function executePaginationLogic')[0];
const bulkOrderPaginationLogic = bulkOrderSection
  .split('function executePaginationLogic(mainthisparent, clickedButton)')[1]
  .split('// Переключение видимости вариаций в cream bulk-order.')[0];
const bulkOrderVariationVisibilityHandler = bulkOrderSection.split('// Переключение видимости вариаций в cream bulk-order.')[1].split('// Возврат к началу bulk-order списка.')[0];
const bulkOrderBackTopHandler = bulkOrderSection.split('// Возврат к началу bulk-order списка.')[1].split('// Запускаем первый поиск стандартным DOM-событием.')[0];
const createSubaccountHandler = subaccountsSection.split('// On clicking "Create new subaccount"')[1].split('// On clicking "Update subaccount"')[0];
const updateSubaccountHandler = subaccountsSection.split('// On clicking "Update subaccount"')[1].split('// Возврат к списку субаккаунтов из формы редактирования.')[0];
const deleteSubaccountHandler = subaccountsSection.split('// on clicking delete user, run same function as reject user')[1].split('// Показываем настройку согласования заказов только при разрешённой покупке.')[0];
const subaccountApprovalHandler = subaccountsSection.split('// Показываем настройку согласования заказов только при разрешённой покупке.')[1].split("document.addEventListener('click', function(event){")[0];


test('checkout registration timer is initialized before the first visibility callback', () => {
  const registrationSection = source.split('/* Custom Registration Fields START */')[1]
    .split('/* Custom Registration Fields END */')[0];
  const timerDeclaration = registrationSection.indexOf(
    'let b2bkingRegistrationSelectedRoleStateTimer = null;'
  );
  const initialVisibilityCall = registrationSection.indexOf('showHideRegistrationFields();');

  assert.notEqual(timerDeclaration, -1, 'Selected-role timer declaration must exist');
  assert.notEqual(initialVisibilityCall, -1, 'Initial registration visibility callback must exist');
  assert.ok(
    timerDeclaration < initialVisibilityCall,
    'The timer must be initialized before showHideRegistrationFields() first accesses it'
  );
  assert.equal(
    (registrationSection.match(/let b2bkingRegistrationSelectedRoleStateTimer = null;/g) || []).length,
    1,
    'Selected-role timer must have one declaration'
  );
});

test('Cream multi-add handler scopes selected controls and loader state to the clicked form', () => {
  for (const declaration of [
    "const eventButton = event.target.closest('#b2bking_cream_add_selected.active');",
    "const bulkOrderContainer = eventButton.closest('.b2bking_bulkorder_container_final');",
    "const bulkOrderScope = bulkOrderContainer || document;",
    "const selectedCartIcon = bulkOrderScope.querySelector('.b2bking_cream_add_selected_cart_icon');",
    "const selectedLoaderIcon = bulkOrderScope.querySelector('.b2bking_cream_add_selected_loader_icon');",
    "$(bulkOrderScope).find('.b2bking_cream_select_checkbox').each(function (index) {"
  ]) {
    assert.ok(bulkOrderCreamMultiAddHandler.includes(declaration));
  }
  assert.equal(bulkOrderCreamMultiAddHandler.includes("jQuery('.b2bking_cream_select_checkbox')"), false);
  assert.equal(bulkOrderCreamMultiAddHandler.includes("$('.b2bking_cream_add_selected_cart_icon')"), false);
  assert.equal(bulkOrderCreamMultiAddHandler.includes("$('.b2bking_cream_add_selected_loader_icon')"), false);

  for (const name of ['eventButton', 'bulkOrderContainer', 'bulkOrderScope', 'selectedCartIcon', 'selectedLoaderIcon', 'multiple_add', 'multiple_productids']) {
    assert.ok(bulkOrderCreamMultiAddHandler.includes('const ' + name + ' ='));
    assert.ok(!bulkOrderCreamMultiAddHandler.includes('var ' + name + ' ='));
    assert.ok(!bulkOrderCreamMultiAddHandler.includes('let ' + name + ' ='));
  }
  assert.ok(bulkOrderCreamMultiAddHandler.includes('let stop_general = false;'));
  assert.ok(bulkOrderCreamMultiAddHandler.includes('stop_general = true;'));
  assert.ok(bulkOrderCreamMultiAddHandler.includes('multiple_add.push([button, qty, productID]);'));
  assert.ok(bulkOrderCreamMultiAddHandler.includes('multiple_productids.push(productID);'));
  assert.ok(bulkOrderCreamMultiAddHandler.includes('orderformaddmultiple(additions, eventButton);'));
  assert.ok(bulkOrderCreamMultiAddHandler.includes('const quantities_addable = response && response.data;'));
  assert.ok(bulkOrderCreamMultiAddHandler.includes("hasOwnProperty.call(quantities_addable, productID)"));
});

test('bulk order search helpers use correctly scoped state bindings', () => {
  assert.ok(bulkOrderSearchStateHelpers.includes('const b2bking_bulkorder_search_states = new WeakMap();'));
  assert.ok(!bulkOrderSearchStateHelpers.includes('var b2bking_bulkorder_search_states ='));
  assert.ok(bulkOrderSearchStateHelpers.includes('let state = b2bking_bulkorder_search_states.get(input);'));
  assert.ok(bulkOrderSearchStateHelpers.includes('state = {requestId: 0, timerId: null};'));
  assert.ok(bulkOrderSearchStateHelpers.includes('const timerId = window.setTimeout(function(){'));
  assert.ok(!bulkOrderSearchStateHelpers.includes('var timerId = window.setTimeout'));
});

test('bulk-order add-to-cart serializes and validates only the clicked form', () => {
  for (const declaration of [
    "const bulkOrderForm = bulkorderAddButton.closest('.b2bking_bulkorder_form_container');",
    "const bulkOrderContainer = bulkorderAddButton.closest('.b2bking_bulkorder_container_final');",
    "const bulkOrderScope = bulkOrderForm || document;",
    "const quantityRulesField = (bulkOrderContainer && bulkOrderContainer.querySelector('#b2bking_purchase_list_quantity_rules')) ||",
    "const invalidQuantity = quantityRulesField",
    "bulkOrderScope.querySelector('.b2bking_bulkorder_form_container_content_line_qty:invalid')",
    "bulkOrderScope.querySelectorAll('.b2bking_bulkorder_form_container_content_line_product')"
  ]) {
    assert.ok(bulkOrderAddCartHandler.includes(declaration));
  }
  assert.equal(
    bulkOrderAddCartHandler.includes("document.querySelectorAll('.b2bking_bulkorder_form_container_content_line_product')"),
    false
  );
});

test('bulk-order product search scopes IDs to the form and filters to its outer container', () => {
  assert.ok(bulkOrderSection.includes('function getIdsInForm(formElement)'));
  assert.ok(bulkOrderGetIdsHelper.includes("formElement.closest('.b2bking_bulkorder_form_container')"));
  assert.ok(bulkOrderGetIdsHelper.includes("bulkOrderForm.querySelectorAll('.b2bking_bulkorder_form_container_content_line_product')"));
  assert.ok(bulkOrderGetIdsHelper.includes("document.querySelectorAll('.b2bking_bulkorder_form_container_content_line_product')"));

  for (const declaration of [
    "const bulkOrderForm = productSearchField.closest('.b2bking_bulkorder_form_container');",
    "const bulkOrderContainer = productSearchField.closest('.b2bking_bulkorder_container_final');",
    "const searchScope = bulkOrderContainer || bulkOrderForm || document;",
    "bulkOrderForm.querySelector('#b2bking_bulkorder_searchby_select')",
    "getIdsInForm(productSearchField)",
    "const categoryField = searchScope.querySelector('.b2bking_bulkorder_category');",
    "const purchaseListField = searchScope.querySelector('#purchase_list_id') || document.getElementById('purchase_list_id');",
    "bulkOrderForm && bulkOrderForm.classList.contains('nonadaptive')"
  ]) {
    assert.ok(bulkOrderProductSearchHandler.includes(declaration));
  }

  for (const field of ['exclude','product_list','category','tag','sortby','instock']) {
    assert.ok(bulkOrderProductSearchHandler.includes("searchScope.querySelector('.b2bking_bulkorder_" + field + "')"));
  }
  assert.equal(
    bulkOrderProductSearchHandler.includes("document.querySelector('.b2bking_bulkorder_form_container')"),
    false
  );
});

test('bulk-order template and search request state use correct mutability', () => {
  assert.ok(bulkOrderPriceTemplateState.includes("let pricetextvar = b2bking_display_settings.currency_symbol+'0';"));
  assert.ok(!bulkOrderPriceTemplateState.includes("var pricetextvar ="));
  assert.ok(bulkOrderPriceTemplateState.includes('pricetextvar = b2bking_display_settings.price0;'));
  assert.ok(bulkOrderPriceTemplateState.includes('pricetextvar = b2bking_display_settings.quote_text;'));

  assert.ok(bulkOrderSaveListHandler.includes("let productString = '';"));
  assert.ok(!bulkOrderSaveListHandler.includes("var productString = '';"));
  assert.ok(bulkOrderSaveListHandler.includes("productString += productID + ':' + quantity + '|';"));

  assert.ok(bulkOrderProductSearchHandler.includes('const datavar = {'));
  assert.ok(!bulkOrderProductSearchHandler.includes('var datavar = {'));
  assert.ok(bulkOrderProductSearchHandler.includes('const requestBody = new URLSearchParams(datavar);'));
});

test('bulk-order save-list collects products and prices only from the clicked form', () => {
  for (const declaration of [
    "const bulkOrderForm = saveButton.closest('.b2bking_bulkorder_form_container');",
    "const bulkOrderScope = bulkOrderForm || document;",
    "const selectedProductIds = new Set();",
    "bulkOrderScope.querySelectorAll('.b2bking_bulkorder_form_container_content_line_product')",
    "selectedProductIds.add(productID);",
    "if (!selectedProductIds.has(id)) return;"
  ]) {
    assert.ok(bulkOrderSaveListHandler.includes(declaration));
  }
  assert.equal(
    bulkOrderSaveListHandler.includes("document.querySelectorAll('.b2bking_bulkorder_form_container_content_line_product')"),
    false
  );
});

test('bulk order shared state and initial price values use block scope', () => {
  assert.ok(bulkOrderSection.includes('let currentline;'));
  assert.ok(!bulkOrderSection.includes('var currentline;'));
  assert.ok(bulkOrderSection.includes('currentline = parent;'));
  assert.ok(bulkOrderSection.includes("let addCartClear = 'yes';"));
  assert.ok(!bulkOrderSection.includes("var addCartClear = 'yes';"));
  assert.ok(bulkOrderSection.includes("addCartClear = 'no';"));
  assert.ok(bulkOrderSection.includes("addCartClear = 'yes';"));
  for (const declaration of [
    "const initialPricesField = document.getElementById('b2bking_initial_prices');",
    'const initialhtmlprices = initialPricesField ? initialPricesField.value : undefined;',
    "const htmlprices = initialhtmlprices.split('|');",
    "const idprice = textinput.split('-');"
  ]) {
    assert.ok(bulkOrderSection.includes(declaration));
    assert.ok(!bulkOrderSection.includes(declaration.replace('const ', 'var ')));
    assert.ok(!bulkOrderSection.includes(declaration.replace('const ', 'let ')));
  }
});

test('bulk order totals first pass uses immutable product lookups', () => {
  assert.equal((bulkOrderTotalsFirstPass.match(/const classList =/g) || []).length, 2);
  assert.doesNotMatch(bulkOrderTotalsFirstPass, /\\bvar\\s+classList\\s*=/);
  for (const declaration of [
    "const productID = item.split('_')[4];",
    "const quantity = window.B2bkingTieredPricingUtils.parseQuantity($(textinput).parent().find('.b2bking_bulkorder_form_container_content_line_qty').val(), 0);",
    "const index = productID + 'B2BKINGPRICE';",
    "const indexTiers = productID + 'B2BTIERPRICE';"
  ]) {
    assert.ok(bulkOrderTotalsFirstPass.includes(declaration));
  }

  assert.ok(bulkOrderTotalsFirstPass.includes("if (typeof tieredprice === 'string' && tieredprice.trim() !== '' && tieredprice.trim() !== '0'){"));
  assert.ok(bulkOrderTotalsFirstPass.includes('price = window.B2bkingTieredPricingUtils.resolveTieredPrice(price, tieredprice, totalQuantity);'));
  assert.equal(bulkOrderTotalsFirstPass.includes("tieredprice.split(';')"), false);

  assert.ok(bulkOrderTotalsFirstPass.includes("let emptyProductID = 'unknown';"));
  assert.ok(!bulkOrderTotalsFirstPass.includes("var emptyProductID = 'unknown';"));
  assert.ok(bulkOrderTotalsFirstPass.includes("emptyProductID = item.split('_')[4];"));

  assert.equal(
    (bulkOrderTotalsFirstPass.match(/const subtotalElement =/g) || []).length,
    3
  );
  assert.doesNotMatch(bulkOrderTotalsFirstPass, /\\bvar\\s+subtotalElement\\s*=/);
  assert.ok(bulkOrderTotalsFirstPass.includes('if (subtotalElement){'));
  assert.ok(bulkOrderTotalsFirstPass.includes('subtotalElement.innerHTML = response;'));
});

test('bulk order form ID helper uses immutable references', () => {
  for (const declaration of [
    'const ids = [];',
    "const classList = $(textinput).attr('class').split(/\\s+/);",
    "const productID = item.split('_')[4];"
  ]) {
    assert.ok(bulkOrderGetIdsHelper.includes(declaration));
  }
  assert.ok(bulkOrderGetIdsHelper.includes('ids.push(productID);'));
  assert.doesNotMatch(bulkOrderGetIdsHelper, /\\bvar\\s+(?:ids|classList|productID)\\s*=/);
});

test('bulk order quantity change handler scopes fallback state', () => {
  assert.ok(bulkOrderQuantityChangeHandler.includes('const quantityField = event.target;'));
  assert.ok(bulkOrderQuantityChangeHandler.includes("const max = window.B2bkingTieredPricingUtils.parseQuantity(quantityField.getAttribute('max'), -1);"));
  for (const name of ['textinput', 'theme']) {
    assert.ok(bulkOrderQuantityChangeHandler.includes('let ' + name + ' ='));
    assert.ok(!bulkOrderQuantityChangeHandler.includes('var ' + name + ' ='));
  }
  assert.ok(bulkOrderQuantityChangeHandler.includes("const creamProductRow = quantityField.parentElement && quantityField.parentElement.parentElement"));
  assert.ok(bulkOrderQuantityChangeHandler.includes("creamProductRow.querySelector('.b2bking_bulkorder_form_container_content_line_product')"));
  assert.ok(bulkOrderQuantityChangeHandler.includes("theme = 'cream';"));
});

test('bulk order variation quantity helper scopes loop and total state', () => {
  assert.ok(bulkOrderVariationQuantityHelper.includes("const classes = $(textinputparent).attr('class').split(/\\s+/);"));
  assert.ok(bulkOrderVariationQuantityHelper.includes('for (let i = 0; i < classes.length; i++) {'));
  assert.ok(bulkOrderVariationQuantityHelper.includes('const match = classes[i].match(/^sum_up_variations_(\\d+)$/);'));
  assert.ok(bulkOrderVariationQuantityHelper.includes("const currentBulkOrderForm = $(textinputparent).closest('.b2bking_bulkorder_form_container');"));
  assert.ok(bulkOrderVariationQuantityHelper.includes("currentBulkOrderForm.find('.' + variationClass).not(textinputparent)"));
  assert.ok(bulkOrderVariationQuantityHelper.includes("$('.' + variationClass).not(textinputparent)"));
  assert.ok(bulkOrderVariationQuantityHelper.includes('let totalQuantity = 0;'));
  assert.ok(bulkOrderVariationQuantityHelper.includes('totalQuantity += quantity;'));
  for (const declaration of [
    "const checkbox = $(this).find('.b2bking_cream_select_checkbox');",
    "const input = $(this).find('.b2bking_bulkorder_form_container_content_line_qty[type=\"number\"]');",
    "const quantity = window.B2bkingTieredPricingUtils.parseQuantity(input.val(), 0);"
  ]) {
    assert.ok(bulkOrderVariationQuantityHelper.includes(declaration));
    assert.ok(!bulkOrderVariationQuantityHelper.includes(declaration.replace('const ', 'var ')));
  }
  assert.doesNotMatch(bulkOrderVariationQuantityHelper, /\\bvar\\s+(?:classes|match|matchingElements|totalQuantity|checkbox|input|quantity)\\s*=/);
});

test('bulk order add-to-cart uses immutable input snapshots', () => {
  for (const declaration of [
    'const bulkorderAddButton = this;',
    "const bulkOrderForm = bulkorderAddButton.closest('.b2bking_bulkorder_form_container');",
    "const bulkOrderContainer = bulkorderAddButton.closest('.b2bking_bulkorder_container_final');",
    'const bulkOrderScope = bulkOrderForm || document;',
    "const quantityRulesField = (bulkOrderContainer && bulkOrderContainer.querySelector('#b2bking_purchase_list_quantity_rules')) ||",
    'const invalidQuantity = quantityRulesField',
    "bulkOrderScope.querySelector('.b2bking_bulkorder_form_container_content_line_qty:invalid')",
    'const listval = bulkorderAddButton.value;',
    'const classList = Array.from(textinput.classList);',
    "const productID = item.split('_')[4];",
    "const quantityField = textinput.parentElement",
    "bulkOrderScope.querySelectorAll('.b2bking_bulkorder_form_container_content_line_product')"
  ]) {
    assert.ok(bulkOrderAddCartHandler.includes(declaration));
  }
  assert.ok(bulkOrderAddCartHandler.includes("let productString = '';"));
  assert.ok(bulkOrderAddCartHandler.includes("productString+=productID+':'+quantity+'|';"));
  assert.equal(
    bulkOrderAddCartHandler.includes("document.querySelectorAll('.b2bking_bulkorder_form_container_content_line_product')"),
    false
  );
});

test('bulk order add-to-cart request uses immutable local bindings', () => {
  for (const name of ['quantity', 'bulkorderAddButtonOriginal', 'datavar', 'svg']) {
    assert.ok(bulkOrderAddCartHandler.includes('const ' + name + ' ='));
    assert.ok(!bulkOrderAddCartHandler.includes('var ' + name + ' ='));
    assert.ok(!bulkOrderAddCartHandler.includes('let ' + name + ' ='));
  }
  assert.ok(bulkOrderAddCartHandler.includes("action: 'b2bking_bulkorder_add_cart',"));
});

test('Cream single-item cart add dispatches a native input event after deselection', () => {
  const handler = source
    .split('function orderformadd(datavar, thisbutton, qty, qtyaddable){')[1]
    .split('// cream order form go cart')[0];
  assert.ok(handler);
  assert.ok(handler.includes("const checkbox = $(thisbutton).parent().parent().parent().find('.b2bking_cream_select_checkbox')[0];"));
  assert.ok(handler.includes("checkbox.dispatchEvent(new Event('input', {bubbles:true}));"));
  assert.equal(handler.includes(".find('.b2bking_cream_select_checkbox').prop('checked', false).trigger('input')"), false);
});

test('bulk order add-to-cart reads form state through native DOM and retains WooCommerce refresh bridge', () => {
  assert.ok(bulkOrderAddCartHandler.includes("document.getElementById('b2bking_purchase_list_quantity_rules')"));
  assert.ok(bulkOrderAddCartHandler.includes("bulkOrderScope.querySelector('.b2bking_bulkorder_form_container_content_line_qty:invalid')"));
  assert.ok(bulkOrderAddCartHandler.includes("bulkOrderScope.querySelectorAll('.b2bking_bulkorder_form_container_content_line_product')"));
  assert.ok(bulkOrderAddCartHandler.includes('const listval = bulkorderAddButton.value;'));
  assert.ok(bulkOrderAddCartHandler.includes('Array.from(textinput.classList)'));
  assert.ok(bulkOrderAddCartHandler.includes("textinput.parentElement.querySelector('.b2bking_bulkorder_form_container_content_line_qty')"));
  assert.ok(bulkOrderAddCartHandler.includes("bulkorderAddButton.querySelector('.b2bking_bulkorder_form_container_bottom_add_button_icon')"));
  assert.ok(bulkOrderAddCartHandler.includes("document.createElement('img')"));
  assert.ok(bulkOrderAddCartHandler.includes('bulkorderAddButton.innerHTML = svg + b2bking_display_settings.added_cart;'));
  assert.equal((bulkOrderAddCartHandler.match(/\bjQuery\s*\(|\$\s*\(/g) || []).length, 1);
  assert.ok(bulkOrderAddCartHandler.includes("$( document.body ).trigger( 'wc_fragment_refresh' );"));
});

test('bulk order product clear handler uses immutable DOM lookups', () => {
  for (const name of ['clearButton', 'parent', 'productField', 'quantityField']) {
    assert.ok(bulkOrderProductClearHandler.includes('const ' + name + ' ='));
    assert.ok(!bulkOrderProductClearHandler.includes('var ' + name + ' ='));
    assert.ok(!bulkOrderProductClearHandler.includes('let ' + name + ' ='));
  }
});

test('bulk order product selection uses immutable DOM lookups', () => {
  for (const name of ['result', 'parent', 'productClass', 'productID', 'productField', 'quantityField', 'livesearch', 'clearButton']) {
    assert.ok(bulkOrderProductSelectionHandler.includes('const ' + name + ' ='));
    assert.ok(!bulkOrderProductSelectionHandler.includes('var ' + name + ' ='));
    assert.ok(!bulkOrderProductSelectionHandler.includes('let ' + name + ' ='));
  }
});

test('bulk order product data maps use isolated object literals', () => {
  for (const name of ['prices', 'stock', 'pricetiers', 'urls', 'images', 'min', 'max', 'step', 'val']) {
    assert.ok(bulkOrderSection.includes('const ' + name + ' = {};'));
    assert.ok(!bulkOrderSection.includes('const ' + name + ' = Object;'));
    assert.ok(!bulkOrderSection.includes('var ' + name + ' = Object;'));
    assert.ok(!bulkOrderSection.includes('let ' + name + ' = Object;'));
  }
  assert.ok(bulkOrderSection.includes("prices[key] = resultsObject[key];"));
  assert.ok(bulkOrderSection.includes("stock[key] = resultsObject[key];"));
  assert.ok(bulkOrderSection.includes("min[productID + 'B2BKINGMIN']"));
  assert.ok(bulkOrderSection.includes("max[productID + 'B2BKINGMAX']"));
});


test('bulk-order totals guard optional tier data and share the tested resolver in both passes', () => {
  for (const handler of [bulkOrderTotalsFirstPass, bulkOrderTotalsSecondPass]) {
    assert.ok(handler.includes("if (typeof tieredprice === 'string' && tieredprice.trim() !== '' && tieredprice.trim() !== '0'){"));
    assert.ok(handler.includes('price = window.B2bkingTieredPricingUtils.resolveTieredPrice(price, tieredprice, totalQuantity);'));
    assert.equal((handler.match(/resolveTieredPrice\(/g) || []).length, 1);
    assert.equal(handler.includes('tieredprice.split(\';\')'), false);
  }
});

test('bulk-order quantity helpers use explicit mutable and immutable bindings', () => {
  assert.ok(sumUpVariationHelper.includes('let variationClass = null;'));
  assert.ok(!sumUpVariationHelper.includes('var variationClass = null;'));

  assert.ok(bulkOrderQuantityStockHandler.includes('let productID = 0;'));
  assert.ok(!bulkOrderQuantityStockHandler.includes('var productID = 0;'));
  assert.ok(bulkOrderQuantityStockHandler.includes('const classList = textinput ? Array.from(textinput.classList) : [];'));
  assert.ok(!bulkOrderQuantityStockHandler.includes(String.raw`var classList = classes.split(/\s+/);`));
  assert.ok(bulkOrderQuantityStockHandler.includes('let cartQuantity = 0;'));
  assert.ok(!bulkOrderQuantityStockHandler.includes('var cartQuantity = 0;'));
  assert.ok(bulkOrderQuantityStockHandler.includes('const totalCartQuantity = window.B2bkingTieredPricingUtils.parseQuantity(b2bking_display_settings.cart_quantities_cartqty, 0);'));
  assert.ok(!bulkOrderQuantityStockHandler.includes('var totalCartQuantity ='));
});

test('bulk order product search response uses immutable bindings', () => {
  for (const declaration of [
    'const results = response;',
    'const resultsObject = JSON.parse(results);',
    'const productName = resultsObject[key];',
    "const img = productId + 'B2BKINGIMAGE';"
  ]) {
    assert.ok(bulkOrderProductSearchHandler.includes(declaration));
    assert.ok(!bulkOrderProductSearchHandler.includes(declaration.replace('const ', 'var ')));
    assert.ok(!bulkOrderProductSearchHandler.includes(declaration.replace('const ', 'let ')));
  }
});

test('bulk order product search uses immutable filter snapshots', () => {
  for (const declaration of [
    "const bulkOrderForm = productSearchField.closest('.b2bking_bulkorder_form_container');",
    "const bulkOrderContainer = productSearchField.closest('.b2bking_bulkorder_container_final');",
    "const searchScope = bulkOrderContainer || bulkOrderForm || document;",
    "const searchValue = String(inputValue || '');",
    "const excludeField = searchScope.querySelector('.b2bking_bulkorder_exclude');",
    "const excludeval = excludeField ? excludeField.value : undefined;",
    "const productListField = searchScope.querySelector('.b2bking_bulkorder_product_list');",
    "const productlistval = productListField ? productListField.value : undefined;",
    "const tagField = searchScope.querySelector('.b2bking_bulkorder_tag');",
    "const tagval = tagField ? tagField.value : undefined;",
    "const categoryField = searchScope.querySelector('.b2bking_bulkorder_category');",
    "const categoryval = categoryField ? categoryField.value : undefined;",
    "const sortByField = searchScope.querySelector('.b2bking_bulkorder_sortby');",
    "const sortby = sortByField ? sortByField.value : undefined;",
    "const inStockField = searchScope.querySelector('.b2bking_bulkorder_instock');",
    "const instock = inStockField ? inStockField.value : undefined;",
    "const purchaseListField = searchScope.querySelector('#purchase_list_id') || document.getElementById('purchase_list_id');",
    "const formids = getIdsInForm(productSearchField);",
    "const datavar = {"
  ]) {
    assert.ok(bulkOrderProductSearchHandler.includes(declaration));
    assert.ok(!bulkOrderProductSearchHandler.includes(declaration.replace('const ', 'var ')));
    assert.ok(!bulkOrderProductSearchHandler.includes(declaration.replace('const ', 'let ')));
  }
});

test('bulk order input and product-search lookups use const', () => {
  for (const declaration of [
    "const quantityField = event.target.closest('.b2bking_bulkorder_form_container_content_line_qty');",
    "const value = quantityField.value;",
    "const productSearchField = event.target.closest('.b2bking_bulkorder_form_container_content_line_product');",
    "const searchToken = b2bking_begin_bulkorder_search(productSearchField);",
    "const parent = productSearchField.parentElement;"
  ]) {
    assert.ok(bulkOrderSection.includes(declaration));
    assert.ok(!bulkOrderSection.includes(declaration.replace('const ', 'var ')));
    assert.ok(!bulkOrderSection.includes(declaration.replace('const ', 'let ')));
  }
});

test('bulk order add-line handler scopes its template and insertion point to the active form', () => {
  for (const declaration of [
    "const button = event.target.closest('.b2bking_bulkorder_form_container_newline_button');",
    "const bulkOrderForm = button.closest('.b2bking_bulkorder_form_container');",
    "const searchScope = bulkOrderForm || document;",
    "const templateElement = searchScope.querySelector('.b2bking_bulkorder_form_newline_template');",
    "const insertionPoint = searchScope.querySelector('.b2bking_bulkorder_form_container_newline_container');",
    "const template = templateElement.innerHTML.replace('pricetext', pricetextvar).replace('display:none', 'display:initial');"
  ]) {
    assert.ok(bulkOrderAddLineHandler.includes(declaration));
  }
  assert.equal(bulkOrderAddLineHandler.includes('document.querySelector('), false);
  assert.doesNotMatch(
    bulkOrderAddLineHandler,
    /\bvar\s+(?:button|bulkOrderForm|searchScope|templateElement|insertionPoint|template)\s*=/
  );
});

test('bulk order quantity clamp uses immutable input snapshots', () => {
  for (const declaration of [
    "const input = event.target.closest('.b2bking_bulkorder_form_container_content_line_qty_indigo');",
    "const value = parseFloat(input.value);",
    "const min = parseFloat(input.getAttribute('min'));",
    "const max = parseFloat(input.getAttribute('max'));"
  ]) {
    assert.ok(bulkOrderQtyClampHandler.includes(declaration));
  }
  assert.doesNotMatch(bulkOrderQtyClampHandler, /\\bvar\\s+(?:input|value|min|max)\\s*=/);
});

test('accounting subtotal state uses block-scoped declarations', () => {
  assert.doesNotMatch(accountingSubtotalState, /\bvar\s+[A-Za-z_$][\w$]*/);
  for (const name of [
    'b2bking_accountingsubtotals_timers',
    'b2bking_accountingsubtotals_request_ids',
    'b2bking_accountingsubtotals_scope_ids'
  ]) {
    assert.match(accountingSubtotalState, new RegExp('const ' + name + ' ='));
  }
  assert.match(
    accountingSubtotalState,
    /let b2bking_accountingsubtotals_next_scope_id =/
  );
});

test('VAT preference helper uses immutable local bindings', () => {
  assert.doesNotMatch(vatPreferenceHelper, /\bvar\s+[A-Za-z_$][\w$]*/);
  assert.match(vatPreferenceHelper, /const u =/);
  assert.match(vatPreferenceHelper, /const m =/);
});

test('theme integration body reference is immutable', () => {
  assert.match(themeIntegrationSetup, /const integrationBody = document\.body;/);
});


test('Amedeo quantity guard uses immutable local bindings', () => {
  assert.doesNotMatch(amedeoHandler, /\\bvar\\s+[A-Za-z_$][\\w$]*/);
  for (const name of ['button', 'parent', 'input', 'minValue', 'stepValue', 'currentValue']) {
    assert.match(amedeoHandler, new RegExp('const ' + name + ' ='));
  }
});


test('Riode quantity-step handler uses immutable local bindings', () => {
  assert.doesNotMatch(riodeStepHandler, /\bvar\s+[A-Za-z_$][\w$]*/);
  for (const name of ['button', 'parent', 'input', 'currentValue']) {
    assert.match(riodeStepHandler, new RegExp('const ' + name + ' ='));
  }
});


test('Porto quantity integration uses immutable local bindings', () => {
  assert.doesNotMatch(portoHandler, /\bvar\s+[A-Za-z_$][\w$]*/);
  for (const name of ['button', 'parent', 'input']) {
    assert.match(portoHandler, new RegExp('const ' + name + ' ='));
  }
  assert.match(portoHandler, /woocommerce-variations-table/);
});


test('Riode cart-button synchronization uses immutable local bindings', () => {
  assert.doesNotMatch(riodeCartSyncHandler, /\bvar\s+[A-Za-z_$][\w$]*/);
  for (const name of ['button', 'parent', 'input']) {
    assert.match(riodeCartSyncHandler, new RegExp('const ' + name + ' ='));
  }
});

test('Riode quantity-button synchronization uses immutable local bindings', () => {
  assert.doesNotMatch(riodeButtonSyncHandler, /\bvar\s+[A-Za-z_$][\w$]*/);
  for (const name of ['control', 'parent', 'input', 'buttonParent', 'addButton']) {
    assert.match(riodeButtonSyncHandler, new RegExp('const ' + name + ' ='));
  }
});

test('Divi quantity integration uses immutable local bindings', () => {
  assert.doesNotMatch(diviHandler, /\bvar\s+[A-Za-z_$][\w$]*/);
  for (const name of ['control', 'parent', 'input']) {
    assert.match(diviHandler, new RegExp('const ' + name + ' ='));
  }
});

test('Greenshift quantity integration uses immutable local bindings', () => {
  assert.doesNotMatch(greenshiftHandler, /\bvar\s+[A-Za-z_$][\w$]*/);
  for (const name of ['control', 'parent', 'input']) {
    assert.match(greenshiftHandler, new RegExp('const ' + name + ' ='));
  }
});


test('variation class helper uses native DOM access and explicit block-scoped state', () => {
  assert.doesNotMatch(variationClassHelper, /\bvar\s+[A-Za-z_$][\w$]*/);
  assert.match(variationClassHelper, /const classes =/);
  assert.match(variationClassHelper, /line\.getAttribute\('class'\)/);
  assert.match(variationClassHelper, /line && typeof line\.getAttribute === 'function'/);
  assert.doesNotMatch(variationClassHelper, /(?:[$]|jQuery)\s*\(/);
  assert.match(variationClassHelper, /let variationClass =/);
  assert.match(variationClassHelper, /for \(let i = 0;/);
  assert.match(variationClassHelper, /const match =/);
  assert.ok(source.includes('line_has_sumup_variations(textinputparent[0])'));
  assert.ok(source.includes('line_has_sumup_variations(quantityLine)'));
  assert.ok(source.includes('line_has_sumup_variations(checkboxLine)'));
  assert.doesNotMatch(source, /line_has_sumup_variations\(jQuery\(/);
});


test('responsive table sizing uses immutable local declarations', () => {
  assert.doesNotMatch(tableSizingHelper, /\bvar\s+[A-Za-z_$][\w$]*/);
  for (const name of ['element', 'width', 'containers', 'breakpoints']) {
    assert.match(tableSizingHelper, new RegExp('const ' + name + ' ='));
  }
  for (const breakpoint of [1050, 900, 750, 665, 500]) {
    assert.match(tableSizingHelper, new RegExp('width: ' + breakpoint));
  }
});


test('conversation message setup uses immutable local declarations', () => {
  assert.doesNotMatch(conversationMessageSection, /\bvar\s+[A-Za-z_$][\w$]*/);
  for (const name of ['conversationMessagesContainer', 'messageButton', 'messageButtonOriginal', 'datavar', 'requestBody']) {
    assert.match(conversationMessageSection, new RegExp('const ' + name + ' ='));
  }
});


test('conversation panel toggle scopes each button reference locally', () => {
  assert.doesNotMatch(conversationPanelHandler, /\bvar\s+[A-Za-z_$][\w$]*/);
  assert.equal(
    (conversationPanelHandler.match(/const makeInquiryButton =/g) || []).length,
    2
  );
});


test('Dokan quote vendor check uses immutable local bindings', () => {
  assert.doesNotMatch(dokanQuoteVendorCheck, /\bvar\s+[A-Za-z_$][\w$]*/);
  assert.doesNotMatch(dokanQuoteVendorCheck, /\blet\s+[A-Za-z_$][\w$]*/);
  for (const name of ['vendors', 'value', 'vendorsNr']) {
    assert.match(dokanQuoteVendorCheck, new RegExp('const ' + name + ' ='));
  }
});


test('WCFM quote vendor check uses immutable local bindings', () => {
  assert.doesNotMatch(wcfmQuoteVendorCheck, /\bvar\s+[A-Za-z_$][\w$]*/);
  assert.doesNotMatch(wcfmQuoteVendorCheck, /\blet\s+[A-Za-z_$][\w$]*/);
  assert.match(wcfmQuoteVendorCheck, /const vendors =/);
  assert.equal((wcfmQuoteVendorCheck.match(/const value =/g) || []).length, 2);
  assert.match(wcfmQuoteVendorCheck, /const vendorsNr =/);
});


test('MarketKing quote vendor count uses an immutable local binding', () => {
  assert.doesNotMatch(marketKingQuoteVendorCheck, /\bvar\s+[A-Za-z_$][\w$]*/);
  assert.doesNotMatch(marketKingQuoteVendorCheck, /\blet\s+[A-Za-z_$][\w$]*/);
  assert.match(marketKingQuoteVendorCheck, /const vendorsNr =/);
});


test('offer add handler uses native DOM for required selections and product attributes', () => {
  assert.doesNotMatch(offersAddHandler, /\bvar\s+(?:offerId|selectedValue|attributeId|parts)\s*=/);
  assert.match(offersAddHandler, /const offerId = offerButton\.value;/);
  assert.match(offersAddHandler, /const offerContainer = offerButton\.closest\('\.b2bking_myaccount_individual_offer_container'\);/);
  assert.match(offersAddHandler, /const offerSelects = offerContainer \? offerContainer\.querySelectorAll\('\.b2bking_offer_select'\) : \[\];/);
  assert.equal((offersAddHandler.match(/const selectedValue = select\.value;/g) || []).length, 2);
  assert.match(offersAddHandler, /const attributeId = select\.id;/);
  assert.match(offersAddHandler, /select\.reportValidity\(\)/);
  assert.match(offersAddHandler, /const parts = attributeId\.split\('_'\);/);
  assert.match(offersAddHandler, /const offerButtonIcon = offerButton\.querySelector\(/);
  assert.match(offersAddHandler, /offerButtonIcon\.parentNode\.insertBefore\(loaderIcon, offerButtonIcon\)/);
  assert.match(offersAddHandler, /offerButtonIcon\.remove\(\)/);
  for (const name of ['offerButton', 'productAttributes', 'productId', 'originalAttributeName', 'offerButtonOriginal', 'datavar']) {
    assert.ok(offersAddHandler.includes('const ' + name + ' ='));
    assert.ok(!offersAddHandler.includes('var ' + name + ' ='));
    assert.ok(!offersAddHandler.includes('let ' + name + ' ='));
  }
  assert.ok(offersAddHandler.includes('let hasUnselectedDropdowns = false;'));
  assert.ok(!offersAddHandler.includes('var hasUnselectedDropdowns = false;'));
  assert.ok(offersAddHandler.includes('hasUnselectedDropdowns = true;'));
  assert.equal(offersAddHandler.includes('$('), false);
  assert.equal(offersAddHandler.includes('jQuery('), false);
});

test('offer download handler uses immutable setup bindings', () => {
  for (const name of ['offerDownloadButton', 'buttondownload', 'initialclicktime', 'logoimg', 'offernr', 'logodatasrc', 'logodatasrcth', 'canvas', 'imageDataUrl', 'dataURL', 'thumbnails', 'field', 'itemsArray', 'idimg', 'datau', 'tempvalues', 'imgobj', 'bodyarray', 'mention_offer_requester', 'custom_content_after_logo_left_1', 'custom_content_after_logo_left_2', 'custom_content_after_logo_center_1', 'custom_content_after_logo_center_2', 'custom_content_center_1', 'custom_content_center_2', 'custom_content_left_2', 'imgToExport', 'newObj', 'finaltime', 'differenceTime']) {
    assert.ok(offersDownloadHandler.includes('const ' + name + ' ='));
    assert.ok(!offersDownloadHandler.includes('var ' + name + ' ='));
    assert.ok(!offersDownloadHandler.includes('let ' + name + ' ='));
  }
  assert.equal(offersDownloadHandler.split('const custom_content =').length - 1, 9);
  assert.equal(offersDownloadHandler.split('let custom_content =').length - 1, 0);
  assert.ok(offersDownloadHandler.includes('for (const key in content) {'));
  assert.ok(!offersDownloadHandler.includes('for (let key in content) {'));
  for (const name of ['thumbnr', 'customtext', 'customtextvendor', 'customtexttitle', 'contentarray', 'custom_content_left_1', 'docDefinition', 'leftToPass']) {
    assert.ok(offersDownloadHandler.includes('let ' + name + ' ='));
    assert.ok(!offersDownloadHandler.includes('var ' + name + ' ='));
  }
  assert.ok(offersDownloadHandler.includes('thumbnr++'));
  assert.ok(offersDownloadHandler.includes('contentarray = reverseArabicText(contentarray)'));
  assert.ok(offersDownloadHandler.includes("customtexttitle = '';"));
  assert.ok(offersDownloadHandler.includes('custom_content_left_1 = getPdfText(customContentLeft1[offernr]);'));
  assert.ok(offersDownloadHandler.includes('Object.prototype.hasOwnProperty.call(customContentLeft1, offernr)'));
  assert.ok(offersDownloadHandler.includes('docDefinition = {'));
  assert.ok(offersDownloadHandler.includes('leftToPass = 1;'));
  const offerDownloadSetup = offersDownloadHandler.split('function getImageDataUrl(image)')[0];
  assert.ok(offerDownloadSetup.includes('const buttondownload = offerDownloadButton;'));
  assert.ok(offerDownloadSetup.includes('const offerDownloadContainer = buttondownload.parentElement'));
  assert.ok(offerDownloadSetup.includes("buttondownload.querySelector('.b2bking_myaccount_individual_offer_bottom_line_button_icon')"));
  assert.ok(offerDownloadSetup.includes("document.createElement('img')"));
  assert.ok(offerDownloadSetup.includes("document.getElementById('b2bking_img_logo')"));
  assert.ok(offerDownloadSetup.includes("logoImage.getAttribute('data-src')"));
  assert.ok(offerDownloadSetup.includes("logoImage.setAttribute('src', logodatasrc)"));
  assert.ok(offerDownloadSetup.includes("document.querySelectorAll('.b2bking_hidden_img')"));
  assert.ok(offerDownloadSetup.includes('image.getAttribute(\'data-src\')'));
  assert.ok(offersDownloadHandler.includes("offerDownloadContainer.querySelector('.b2bking_offers_thumbnails_str')"));
  assert.ok(offersDownloadHandler.includes("offerDownloadContainer.querySelector('.b2bking_myaccount_individual_offer_custom_text')"));
  assert.ok(offersDownloadHandler.includes("offerDownloadContainer.querySelector('.b2bking_myaccount_individual_offer_custom_text_vendor')"));
  assert.equal(offerDownloadSetup.includes('$('), false);
  assert.equal(offerDownloadSetup.includes('jQuery('), false);
  assert.ok(offersDownloadHandler.includes('buttondownload.innerHTML ='));
  assert.ok(offersDownloadHandler.includes("buttondownload.querySelector('.b2bking_loader_icon_button')"));
});

test('create subaccount handler uses immutable input bindings', () => {
  for (const name of ['createSubaccountButton', 'email', 'password', 'name', 'lastName', 'buttonoriginal', 'datavar', 'customfields', 'checkboxBuy', 'checkboxBuyApproval', 'jobTitle', 'phone', 'checkboxViewOrders', 'checkboxViewSubscriptions', 'checkboxViewOffers', 'checkboxViewConversations', 'checkboxViewLists']) {
    assert.ok(createSubaccountHandler.includes('const ' + name + ' ='));
    assert.ok(!createSubaccountHandler.includes('var ' + name + ' ='));
    assert.ok(!createSubaccountHandler.includes('let ' + name + ' ='));
  }
});

test('delete subaccount handler uses immutable request bindings', () => {
  for (const name of ['deleteSubaccountButton', 'deleteSubaccountButtonOriginal', 'datavar', 'requestBody']) {
    assert.ok(deleteSubaccountHandler.includes('const ' + name + ' ='));
    assert.ok(!deleteSubaccountHandler.includes('var ' + name + ' ='));
    assert.ok(!deleteSubaccountHandler.includes('let ' + name + ' ='));
  }
});

test('update subaccount handler uses immutable input bindings', () => {
  for (const name of ['updateButton', 'subaccountId', 'name', 'lastName', 'jobTitle', 'phone', 'checkboxBuy', 'checkboxBuyApproval', 'checkboxViewOrders', 'checkboxViewSubscriptions', 'checkboxViewOffers', 'checkboxViewConversations', 'checkboxViewLists', 'updateButtonOriginal', 'datavar', 'customfields']) {
    assert.ok(updateSubaccountHandler.includes('const ' + name + ' ='));
    assert.ok(!updateSubaccountHandler.includes('var ' + name + ' ='));
    assert.ok(!updateSubaccountHandler.includes('let ' + name + ' ='));
  }
});

test('subaccount approval handler uses immutable bindings', () => {
  for (const name of ['buyPermission', 'buyPermissionField', 'approveOrderButton', 'orderid', 'approveOrderWasDisabled']) {
    assert.ok(subaccountApprovalHandler.includes('const ' + name + ' ='));
    assert.ok(!subaccountApprovalHandler.includes('var ' + name + ' ='));
    assert.ok(!subaccountApprovalHandler.includes('let ' + name + ' ='));
  }
  assert.ok(subaccountApprovalHandler.includes('const datavar = {'));
  assert.ok(!subaccountApprovalHandler.includes('var datavar = {'));
});

test('subaccount order rejection uses immutable local bindings', () => {
  for (const declaration of [
    "const rejectOrderButton = event.target.closest('#b2bking_reject_order, #b2bking_reject_order_subaccount');",
    "const orderNumberField = document.querySelector('#b2bking_order_number');",
    "const isSubaccountCancellation = rejectOrderButton.id === 'b2bking_reject_order_subaccount';",
    "const confirmationMessage = isSubaccountCancellation",
    "const rejectOrderWasDisabled = rejectOrderButton.disabled;"
  ]) {
    assert.ok(subaccountsSection.includes(declaration));
  }
  assert.ok(subaccountsSection.includes("let rejectionReason = '';"));
  assert.ok(!subaccountsSection.includes("var rejectionReason = '';"));
  assert.ok(subaccountsSection.includes('const datavar = new URLSearchParams({'));
  assert.ok(subaccountsSection.includes("reason: rejectionReason,"));
  assert.ok(subaccountsSection.includes("rejectionReason = window.prompt(b2bking_display_settings.reject_order_email, '') || '';"));
});

test('registration field setup uses immutable local bindings', () => {
  for (const name of ['optionalLabel', 'requiredMarker', 'selectedRoleDropdown', 'selectedValue', 'selectedRoleClass', 'selectedRoleContainer']) {
    assert.ok(customRegistrationFieldsSection.includes('const ' + name + ' ='));
    assert.ok(!customRegistrationFieldsSection.includes('var ' + name + ' ='));
    if (name !== 'selectedValue') {
      assert.ok(!customRegistrationFieldsSection.includes('let ' + name + ' ='));
    }
  }
  for (const declaration of [
    "const billingCountryField = document.getElementById('billing_country');",
    "const billingCountry = billingCountryField ? billingCountryField.value : undefined;",
    "const selectedCountry = String(countryField.value || '');",
    "const selectedPaymentMethod = String(paymentMethodField.value || '');",
    "const selectedRoleClass = 'b2bking_custom_registration_' + selectedValue;",
    "const vatCountriesField = document.getElementById('b2bking_vat_number_registration_field_countries');",
    "const selectedCountryField = document.querySelector(",
    "const billingCountryField = document.querySelector('select#billing_country');",
    "const vatCountriesField = document.querySelector('#b2bking_custom_billing_vat_countries_field input');",
    "const vatCountries = vatCountriesField ? vatCountriesField.placeholder : undefined;",
    "const billingCountryField = document.querySelector('#billing_country');",
    "const countryField = event.target;",
    "const paymentMethodField = event.target;",
    "const vatCountriesField = document.querySelector('#b2bking_custom_billing_vat_countries_field input');",
    "const vatCountries = vatCountriesField ? vatCountriesField.value : undefined;",
    "const vatCountriesValue = String(vatCountries == null ? '' : vatCountries);",
    "const billingCountryValue = billingCountry == null ? '' : String(billingCountry);",
    "const vatCountrySelector = '.woocommerce-checkout #billing_country, .wc-block-checkout #billing-country, .wc-block-checkout #shipping-country';",
    "const vatCountryField = event.target.closest(vatCountrySelector);",
    "const previousCountry = vatCountryField.dataset.b2bkingVatCountry;",
    "const currentCountry = vatCountryField.value;",
    "const vatInput = event.target.closest('#b2bking_vat_number_registration_field, .b2bking_vat_field_container input[type=\"text\"], [id*=\"-b2bking-b2bking_custom_field_\"]');",
    "const vatFieldIdField = document.getElementById('b2bking_vat_number_registration_field_number');",
    "const vatFieldId = vatFieldIdField ? vatFieldIdField.value : undefined;",
    "const validateButton = document.getElementById('b2bking_checkout_registration_validate_vat_button');",
    "const validatedVat = document.cookie.match(/(?:^|;\\s*)b2bking_validated_vat_number=([^;]*)/);",
    "const vatNumberFieldIdField = document.getElementById('b2bking_vat_number_registration_field_number');",
    "const vatnumberfieldid = vatNumberFieldIdField ? vatNumberFieldIdField.value : undefined;",
    "const vatNumberBlocksField = document.getElementById('shipping-b2bking-b2bking_custom_field_' + vatnumberfieldid);",
    "const vatnumberblocks = vatNumberBlocksField ? vatNumberBlocksField.value : '';",
    "const registrationVatField = document.getElementById('b2bking_vat_number_registration_field');",
    "const containerVatField = document.querySelector('.b2bking_vat_field_container input[type=\"text\"]');",
    "const submitButton = event.target.closest('button.woocommerce-form-register__submit');",
    "const countryContainer = document.querySelector('.b2bking_country_field_selector');",
    "const countryField = document.querySelector('.b2bking_country_field_selector select');",
    "const country = countryField ? countryField.value : undefined;",
    "const vatValidationSnapshot = b2bking_begin_vat_validation(vatnumber, country, vatNumberField, countryField);",
    "const date = new Date();",
    "const shippingCountryField = document.querySelector('#shipping_country');"
  ]) {
    assert.ok(customRegistrationFieldsSection.includes(declaration));
  }
  for (const name of [
    'b2bkingRegistrationSelectedRoleStateTimer',
    'b2bkingBillingCountryCheckoutTimer',
    'b2bkingPaymentMethodCheckoutTimer',
    'b2bkingVatValidationGeneration',
    'b2bkingDeliveryCountryVatGeneration'
  ]) {
    assert.ok(customRegistrationFieldsSection.includes('let ' + name + ' ='));
    assert.ok(!customRegistrationFieldsSection.includes('var ' + name + ' ='));
  }
  assert.ok(customRegistrationFieldsSection.includes('b2bkingVatValidationGeneration += 1;'));
  assert.ok(customRegistrationFieldsSection.includes('++b2bkingDeliveryCountryVatGeneration'));
  assert.ok(customRegistrationFieldsSection.includes("const datavar = {"));
  assert.ok(customRegistrationFieldsSection.includes("action: 'b2bkingvalidatevat',"));
  assert.ok(customRegistrationFieldsSection.includes('let expires;'));
  assert.ok(!customRegistrationFieldsSection.includes('var expires;'));
  assert.ok(customRegistrationFieldsSection.includes("const selectedCountry = String(shippingCountryField.value || '');"));
  assert.ok(customRegistrationFieldsSection.includes('const requestGeneration = ++b2bkingDeliveryCountryVatGeneration;'));
  assert.ok(customRegistrationFieldsSection.includes('const datavar = new URLSearchParams({'));
  assert.ok(checkoutRequiredValidation.includes('let invalid = false;'));
  assert.ok(checkoutRequiredValidation.includes('invalid = true;'));
  assert.ok(checkoutRequiredValidation.includes("document.querySelectorAll('.b2bking_custom_field_req_required')"));
  assert.ok(checkoutRequiredValidation.includes('const fieldParent = field.parentElement;'));
  assert.ok(checkoutRequiredValidation.includes('const fieldGrandparent = fieldParent ? fieldParent.parentElement : null;'));
  assert.ok(checkoutRequiredValidation.includes('window.getComputedStyle(fieldGrandparent).display'));
  assert.ok(checkoutRequiredValidation.includes('const getFieldLabelText = function(container){'));
  assert.ok(checkoutRequiredValidation.includes('let labelText = getFieldLabelText(fieldParent);'));
  assert.ok(checkoutRequiredValidation.includes("invalidField.value = invalid ? 'invalid' : '0';"));
  assert.ok(checkoutRequiredValidation.includes("!field.value || field.type === 'checkbox'"));
  assert.equal(checkoutRequiredValidation.includes('jQuery'), false);
  assert.equal(checkoutRequiredValidation.includes('$('), false);
  assert.doesNotMatch(checkoutRequiredValidation, /\\bvar\\s+/);
  for (const declaration of ["let vatnumber = '';","let vatNumberField = null;","let countryField = document.getElementById('billing_country');"]) {
    assert.ok(customRegistrationFieldsSection.includes(declaration));
  }
  assert.doesNotMatch(customRegistrationFieldsSection, /\\bvar\\s+(?:vatnumber|vatNumberField|countryField)\\s*=/);
  assert.ok(customRegistrationFieldsSection.includes('vatnumber = vatnumberblocks.trim();'));
  assert.ok(customRegistrationFieldsSection.includes('vatNumberField = vatNumberBlocksField;'));
  assert.equal(vatValidationClickHandler.includes('jQuery'), false);
  const vatClickHandlerWithoutEventBridge = vatValidationClickHandler.replace('$(document.body).trigger("update_checkout");', '');
  assert.equal(vatClickHandlerWithoutEventBridge.includes('$('), false);
  assert.ok(vatValidationClickHandler.includes('$(document.body).trigger("update_checkout");'));
  assert.ok(vatValidationClickHandler.includes("document.querySelector('.wc-block-components-address-form-wrapper')"));
  assert.ok(customRegistrationFieldsSection.includes("countryField = document.getElementById('shipping-country');"));
});

test('custom quote no-file vendor selection uses the shared native DOM helper', () => {
  assert.doesNotMatch(quoteNoFileVendorSection, /\bvar\s+/);
  assert.match(quoteNoFileVendorSection, /b2bking_get_quote_vendor_values\('\.variation dd\.variation-Store/);
  assert.match(quoteNoFileVendorSection, /b2bking_get_quote_vendor_values\('\.wcfm_dashboard_item_title'/);
  assert.match(quoteNoFileVendorSection, /document\.getElementById\('marketking_cart_vendor'\)/);
  assert.match(quoteNoFileVendorSection, /b2bking_get_quote_vendor_values\('\.variation dd\.variation-Vendor/);
  assert.match(quoteNoFileVendorSection, /vendors2\.length > 0/);
  assert.match(quoteNoFileVendorSection, /datavar\.vendor = vendors\[0\]/);
  assert.doesNotMatch(quoteNoFileVendorSection, /\$\s*\(|\bjQuery\s*\(/);
  assert.match(source, /function b2bking_get_quote_vendor_values\(selector\)/);
  assert.match(source, /const value = field\.textContent;/);
  assert.match(source, /if \(!values\.includes\(value\)\)/);
});

test('custom quote attachment vendor selection uses the shared native DOM helper', () => {
  assert.doesNotMatch(quoteUploadVendorSection, /\bvar\s+/);
  assert.match(quoteUploadVendorSection, /b2bking_get_quote_vendor_values\('\.variation dd\.variation-Vendor/);
  assert.match(quoteUploadVendorSection, /b2bking_get_quote_vendor_values\('\.variation dd\.variation-Store/);
  assert.match(quoteUploadVendorSection, /b2bking_get_quote_vendor_values\('\.wcfm_dashboard_item_title'/);
  assert.match(quoteUploadVendorSection, /document\.getElementById\('marketking_cart_vendor'\)/);
  assert.match(quoteUploadVendorSection, /vendors2\.length > 0/);
  const vendorStart = quoteUploadVendorSection.indexOf('// If MARKETKING addon exists, pass vendor.');
  assert.notEqual(vendorStart, -1);
  const vendorEnd = quoteUploadVendorSection.indexOf('fetch(b2bking_display_settings.ajaxurl, {', vendorStart);
  assert.notEqual(vendorEnd, -1);
  const attachmentVendorSelection = quoteUploadVendorSection.slice(vendorStart, vendorEnd);
  assert.doesNotMatch(attachmentVendorSelection, /\$\s*\(|\bjQuery\s*\(/);
  assert.match(quoteSendHandler, /const file = document\.getElementById\(id\);/);
  assert.match(quoteSendHandler, /const individual_file = file\.files\[0\];/);
  assert.doesNotMatch(quoteSendHandler, /jQuery\('#b2bking_field_'\+item\)/);
});

test('custom quote submission uses immutable local references', () => {
  for (const name of ['quoteButton', 'requiredids', 'requiredidssplit', 'checkboxfield', 'quotetextids', 'quotecheckboxids', 'quotefileids', 'quotetextidssplit', 'quotecheckboxidssplit', 'quotefileidssplit', 'datavar', 'nroffiles', 'fd', 'file', 'individual_file', 'contentType']) {
    assert.match(quoteSendHandler, new RegExp('\\bconst\\s+' + name + '\\s*='));
    assert.doesNotMatch(quoteSendHandler, new RegExp('\\b(?:var|let)\\s+' + name + '\\s*='));
  }
  assert.match(quoteSendHandler, /datavar\[[^\]]+\]\s*=/);
  assert.match(quoteSendHandler, /datavar\.vendor\s*=/);
  assert.match(quoteSendHandler, /fd\.append\(['"]file['"], individual_file\)/);
  assert.match(quoteSendHandler, /let currentnr = 1;/);
  assert.doesNotMatch(quoteSendHandler, /\bvar\s+currentnr\s*=/);
  assert.match(quoteSendHandler, /currentnr\s*\+\+/);
  assert.doesNotMatch(quoteSendHandler, /\blet\s+id\s*=/);
  assert.equal((quoteSendHandler.match(/const id = 'b2bking_field_'\+item;/g) || []).length, 3);
  assert.ok(quoteSendHandler.includes("const quoteSubmitButton = document.getElementById('b2bking_request_custom_quote_button');"));
  assert.ok(quoteSendHandler.includes("if (quoteSubmitButton) quoteSubmitButton.style.display = 'none';"));
  assert.ok(quoteSendHandler.includes('if (quoteEmailField) quoteEmailField.reportValidity();'));
  assert.equal(quoteSendHandler.includes('$('), false);
  assert.equal(quoteSendHandler.includes('jQuery('), false);
});


test('bulk order cream variation visibility is scoped to the clicked form', () => {
  for (const name of ['button', 'bulkOrderContainer', 'bulkOrderScope', 'parentId', 'variations', 'parentContainer']) {
    assert.ok(bulkOrderVariationVisibilityHandler.includes('const ' + name + ' ='));
    assert.ok(!bulkOrderVariationVisibilityHandler.includes('var ' + name + ' ='));
    assert.ok(!bulkOrderVariationVisibilityHandler.includes('let ' + name + ' ='));
  }
  assert.ok(bulkOrderVariationVisibilityHandler.includes("const bulkOrderContainer = button.closest('.b2bking_bulkorder_container_final');"));
  assert.ok(bulkOrderVariationVisibilityHandler.includes('const bulkOrderScope = bulkOrderContainer || document;'));
  assert.ok(bulkOrderVariationVisibilityHandler.includes("bulkOrderScope.querySelectorAll('.b2bking_bulkorder_form_container_content_line_cream_' + parentId)"));
  assert.equal(bulkOrderVariationVisibilityHandler.includes("document.querySelectorAll('.b2bking_bulkorder_form_container_content_line_cream_' + parentId)"), false);
  assert.ok(bulkOrderVariationVisibilityHandler.includes("row.classList.remove('b2bking_bulkorder_form_container_content_line_cream_hidden')"));
  assert.ok(bulkOrderVariationVisibilityHandler.includes("row.classList.add('b2bking_bulkorder_form_container_content_line_cream_hidden')"));
});

test('Cream clear-all selection only clears checkboxes in the clicked form', () => {
  const handler = source.split("const clearAllButton = event.target.closest('#b2bking_cream_clear_all_selected');")[1]
    .split("document.body.addEventListener('click', function(event){")[0];
  assert.ok(handler.includes("const bulkOrderContainer = clearAllButton.closest('.b2bking_bulkorder_container_final');"));
  assert.ok(handler.includes('const bulkOrderScope = bulkOrderContainer || document;'));
  assert.ok(handler.includes("jQuery(bulkOrderScope).find('.b2bking_cream_select_checkbox').each(function(){"));
  assert.ok(handler.includes('checkbox.checked = false;'));
  assert.ok(handler.includes("checkbox.dispatchEvent(new Event('input', {bubbles:true}));"));
  assert.ok(handler.includes('activate_multiselect(bulkOrderScope);'));
  assert.equal(handler.includes(".prop('checked', false).trigger('input')"), false);
  assert.equal(handler.includes("document.querySelectorAll('.b2bking_cream_select_checkbox')"), false);
});

test('Cream floating add-selected buttons are checked independently per form', () => {
  const handler = source.split('function checkButtonVisibility(bulkOrderScope){')[1]
    .split('// END float add selected button END')[0];
  assert.ok(handler.includes("scope.querySelector('#b2bking_cream_add_selected')"));
  assert.ok(handler.includes("scope.querySelector('.b2bking_bulkorder_form_container_bottom')"));
  assert.ok(handler.includes("scope.querySelector('.b2bking_bulkorder_form_container')"));
  assert.ok(handler.includes("document.querySelectorAll('.b2bking_bulkorder_container_final').forEach(function(container){"));
  assert.equal(handler.includes("$('#b2bking_cream_add_selected')"), false);
});

test('bulk order back-to-top handler uses an immutable click target', () => {
  assert.ok(bulkOrderBackTopHandler.includes("const button = event.target.closest('.b2bking_bulkorder_back_top');"));
  assert.ok(!bulkOrderBackTopHandler.includes("var button = event.target.closest('.b2bking_bulkorder_back_top');"));
  assert.ok(!bulkOrderBackTopHandler.includes("let button = event.target.closest('.b2bking_bulkorder_back_top');"));
  assert.ok(bulkOrderBackTopHandler.includes("window.scrollTo({top: 0, behavior: 'smooth'});"));
});

test('accounting subtotal helpers use correctly scoped state bindings', () => {
  assert.match(accountingSubtotalState, /let scopeId = b2bking_accountingsubtotals_scope_ids\.get\(areaElement\);/);
  assert.doesNotMatch(accountingSubtotalState, /\bvar\s+scopeId\s*=/);
  const formatter = source.split('function b2bking_format_price_via_ajax')[1].split('// Read VAT toggle preference')[0];
  assert.match(formatter, /const current_request_id = b2bking_accountingsubtotals_request_ids\[areaId\];/);
  assert.match(formatter, /const datavar = new URLSearchParams\(\{/);
  assert.doesNotMatch(formatter, /\bvar\s+(?:current_request_id|datavar)\s*=/);
  assert.match(formatter, /current_request_id === b2bking_accountingsubtotals_request_ids\[areaId\]/);
  assert.match(formatter, /body: datavar\.toString\(\)/);
});

test('bulk-order mode snapshots use immutable declarations', () => {
  assert.ok(source.includes("const indigoOrderForm = document.querySelector('#b2bking_indigo_order_form');"));
  assert.ok(source.includes('const isIndigo = indigoOrderForm ? indigoOrderForm.value : undefined;'));
  assert.ok(source.includes("const creamOrderForm = document.querySelector('#b2bking_indigo_order_form.b2bking_cream_order_form');"));
  assert.ok(source.includes('const isCream = creamOrderForm ? creamOrderForm.value : undefined;'));
  assert.ok(!source.includes("var isIndigo ="));
  assert.ok(!source.includes("var isCream ="));
  assert.ok(source.includes('if (isIndigo === undefined){'));
  assert.ok(source.includes('if (isIndigo !== undefined){'));
});

test('custom quote location and email field use correctly scoped bindings', () => {
  assert.match(quoteSendHandler, /let location = 'standard';/);
  assert.doesNotMatch(quoteSendHandler, /\bvar\s+location\s*=/);
  assert.match(source, /const emailField = document\.getElementById\('b2bking_request_custom_quote_email'\);/);
  assert.doesNotMatch(source, /\bvar\s+emailField\s*=/);
});


test('bulk order totals second pass uses correctly scoped bindings', () => {
  assert.ok(bulkOrderTotalsSecondPass.includes("const classList = $(textinput).attr('class').split(/\\s+/);"));
  assert.doesNotMatch(bulkOrderTotalsSecondPass, /\\bvar\\s+classList\\s*=/);

  assert.ok(bulkOrderTotalsSecondPass.includes('const sumupvarqty = get_sumupvar_qty_other_elements(textinputparent);'));
  assert.doesNotMatch(bulkOrderTotalsSecondPass, /\\bvar\\s+sumupvarqty\\s*=/);

  assert.ok(bulkOrderTotalsSecondPass.includes("if (typeof tieredprice === 'string' && tieredprice.trim() !== '' && tieredprice.trim() !== '0'){"));
  assert.ok(bulkOrderTotalsSecondPass.includes('price = window.B2bkingTieredPricingUtils.resolveTieredPrice(price, tieredprice, totalQuantity);'));
  assert.equal(bulkOrderTotalsSecondPass.includes("tieredprice.split(';')"), false);

  assert.ok(bulkOrderTotalsSecondPass.includes("const subtotalElement = $(textinput).parent().find('.b2bking_bulkorder_form_container_content_line_subtotal')[0];"));
  assert.doesNotMatch(bulkOrderTotalsSecondPass, /\\bvar\\s+subtotalElement\\s*=/);
  assert.ok(bulkOrderTotalsSecondPass.includes('subtotalElement.innerHTML = response;'));

  assert.ok(bulkOrderTotalsFunction.includes("const currentBulkOrderForm = currentline && currentline.length"));
  assert.doesNotMatch(bulkOrderTotalsFunction, /\\bvar\\s+currentBulkOrderForm\\s*=/);
  assert.ok(bulkOrderTotalsFunction.includes("currentline.closest('.b2bking_bulkorder_form_container')[0]"));
  assert.ok(bulkOrderTotalsFunction.includes("const bulkOrderProductFields = currentBulkOrderForm"));
  assert.ok(bulkOrderTotalsSecondPass.includes("currentBulkOrderForm.querySelectorAll('.b2bking_bulkorder_form_container_content_line_product')"));
  assert.ok(bulkOrderTotalsSecondPass.includes("bulkOrderProductFields.forEach(function(textinput)"));

  assert.ok(bulkOrderTotalsSecondPass.includes("const bottomTotalElement = currentBulkOrderForm"));
  assert.doesNotMatch(bulkOrderTotalsFunction, /\\bvar\\s+bottomTotalElement\\s*=/);
  assert.ok(bulkOrderTotalsSecondPass.includes('bottomTotalElement.innerHTML = response;'));
  assert.ok(bulkOrderTotalsSecondPass.includes('bottomTotalElement.textContent = b2bking_display_settings.currency_symbol+total;'));
});


test('bulk-order purchase-list lookup and cream step controls use scoped bindings', () => {
  assert.ok(bulkOrderPurchaseListProductDataHandler.includes('let productID = 0;'));
  assert.ok(!bulkOrderPurchaseListProductDataHandler.includes('var productID = 0;'));
  assert.ok(bulkOrderPurchaseListProductDataHandler.includes("productID = item.split('_')[4];"));
  assert.ok(bulkOrderPurchaseListProductDataHandler.includes("stock[productID+'B2BKINGSTOCK']"));

  assert.ok(bulkOrderPurchaseListProductDataHandler.includes('const classList = Array.from(textinput.classList);'));
  assert.ok(bulkOrderPurchaseListProductDataHandler.includes('classList.forEach(function(item)'));

  for (const declaration of [
    "const plusButton = event.target.closest('.b2bking_cream_input_plus_button');",
    "const minusButton = event.target.closest('.b2bking_cream_input_minus_button');",
    "const stepButton = plusButton || minusButton;"
  ]) {
    assert.ok(bulkOrderPlusMinusHandler.includes(declaration));
  }
  for (const name of ['plusButton', 'minusButton', 'stepButton']) {
    assert.ok(!bulkOrderPlusMinusHandler.includes('var ' + name + ' ='));
  }
  assert.ok(bulkOrderPlusMinusHandler.includes('if (!stepButton) return;'));
  assert.ok(bulkOrderPlusMinusHandler.includes('quantityInput.stepUp(1);'));
  assert.ok(bulkOrderPlusMinusHandler.includes('quantityInput.stepDown(1);'));
  assert.ok(bulkOrderPlusMinusHandler.includes("const quantityInput = stepButton.parentElement ? stepButton.parentElement.querySelector('input') : null;"));
  assert.ok(!bulkOrderPlusMinusHandler.includes("var quantityInput = stepButton.parentElement ? stepButton.parentElement.querySelector('input') : null;"));
  assert.ok(bulkOrderPlusMinusHandler.includes("quantityInput.dispatchEvent(new Event('input', { bubbles: true }));"));
});


test('Cream multi-add cart submission uses immutable request and response snapshots', () => {
  assert.ok(bulkOrderAddMultipleCartHandler.includes('const datavar = {'));
  assert.ok(!bulkOrderAddMultipleCartHandler.includes('var datavar = {'));
  assert.ok(bulkOrderAddMultipleCartHandler.includes('const requestBody = new URLSearchParams(datavar);'));
  assert.ok(bulkOrderAddMultipleCartHandler.includes('body: requestBody.toString()'));

  assert.ok(bulkOrderAddMultipleCartHandler.includes('const subtotal = response;'));
  assert.ok(!bulkOrderAddMultipleCartHandler.includes('var subtotal = response;'));
  assert.ok(bulkOrderAddMultipleCartHandler.includes("document.querySelectorAll('.b2bking_cream_cart_button_price').forEach(function (priceElement) {"));
  assert.ok(bulkOrderAddMultipleCartHandler.includes('priceElement.innerHTML = subtotal;'));

  assert.ok(bulkOrderAddMultipleCartHandler.includes('const thisbutton = pair.thisbutton;'));
  assert.ok(!bulkOrderAddMultipleCartHandler.includes('var thisbutton = pair.thisbutton;'));
  assert.ok(bulkOrderAddMultipleCartHandler.includes('const qtyaddable = pair.qtyaddable;'));
  assert.ok(!bulkOrderAddMultipleCartHandler.includes('var qtyaddable = pair.qtyaddable;'));
  assert.ok(bulkOrderAddMultipleCartHandler.includes('const qty = pair.productqty;'));
  assert.ok(!bulkOrderAddMultipleCartHandler.includes('var qty = pair.productqty;'));

  assert.ok(bulkOrderAddMultipleCartHandler.includes('newqtyaddable = qtyaddable-qty;'));
  assert.ok(bulkOrderAddMultipleCartHandler.includes('newqtyaddable > 0'));
  assert.ok(bulkOrderAddMultipleCartHandler.includes('if (!checkbox.checked) return;'));
  assert.ok(bulkOrderAddMultipleCartHandler.includes("checkbox.dispatchEvent(new Event('input', {bubbles:true}));"));
  assert.equal(bulkOrderAddMultipleCartHandler.includes(".prop('checked', false).trigger('input')"), false);

  assert.ok(bulkOrderAddMultipleCartHandler.includes('let currentqty = parseInt('));
  assert.ok(bulkOrderAddMultipleCartHandler.includes('currentqty = parseFloat('));
  assert.ok(bulkOrderAddMultipleCartHandler.includes('let newqty = parseInt(qty, 10)+currentqty;'));
  assert.ok(bulkOrderAddMultipleCartHandler.includes('newqty = parseFloat(qty)+currentqty;'));
  assert.equal(bulkOrderAddMultipleCartHandler.split('let currentqtycorner = parseInt(').length - 1, 2);
  const currentQuantityCornerRecalculations = bulkOrderAddMultipleCartHandler.split('\n').filter(line => line.trim().startsWith('currentqtycorner = parseFloat('));
  assert.equal(currentQuantityCornerRecalculations.length, 1);
  assert.ok(bulkOrderAddMultipleCartHandler.includes('currentqtycorner = get_cream_cart_icon_count(addSelectedScope);'));
  assert.ok(bulkOrderAddMultipleCartHandler.includes('const newqtyaddable = qtyaddable-qty;'));
  assert.ok(!bulkOrderAddMultipleCartHandler.includes('let newqtyaddable = qtyaddable-qty;'));
});


test('single Indigo add-to-cart handler uses scoped click and fallback bindings', () => {
  for (const declaration of [
    "const eventButton = event.target.closest('.b2bking_bulkorder_indigo_add');",
    'const currentTarget = eventButton;',
    'const legacyButtonContext = currentTarget;',
    'const previousButtonContent = thisbutton.html();',
    "let classes = $(textinput).attr('class');"
  ]) {
    assert.ok(bulkOrderSingleIndigoAddHandler.includes(declaration));
  }
  for (const name of ['eventButton', 'currentTarget', 'legacyButtonContext', 'previousButtonContent']) {
    assert.ok(!bulkOrderSingleIndigoAddHandler.includes('var ' + name + ' ='));
  }
  assert.ok(!bulkOrderSingleIndigoAddHandler.includes("var classes = $(textinput).attr('class');"));
  assert.ok(bulkOrderSingleIndigoAddHandler.includes("classes = $(textinput).attr('class');"));
  assert.ok(bulkOrderSingleIndigoAddHandler.includes("$(this).hasClass('configure')"));
  assert.ok(bulkOrderSingleIndigoAddHandler.includes("thisbutton.html(previousButtonContent);"));

  assert.ok(bulkOrderSingleIndigoAddHandler.includes('let productID = 0;'));
  assert.ok(bulkOrderSingleIndigoAddHandler.includes("productID = item.split('_')[4];"));
  assert.ok(!bulkOrderSingleIndigoAddHandler.includes('var productID = 0;'));

  assert.ok(bulkOrderSingleIndigoAddHandler.includes('const classList = classes.split(/\\s+/);'));
  assert.ok(!bulkOrderSingleIndigoAddHandler.includes('var classList = classes.split(/\\s+/);'));

  assert.ok(bulkOrderSingleIndigoAddHandler.includes('const datavar = {'));
  assert.ok(!bulkOrderSingleIndigoAddHandler.includes('var datavar = {'));
  assert.ok(bulkOrderSingleIndigoAddHandler.includes('body: requestBody.toString()'));

  assert.ok(bulkOrderSingleIndigoAddHandler.includes('let qtyaddable = 9999999;'));
  assert.ok(bulkOrderSingleIndigoAddHandler.includes('qtyaddable = parseInt(response, 10);'));
  assert.ok(!bulkOrderSingleIndigoAddHandler.includes('var qtyaddable = 9999999;'));

  assert.ok(bulkOrderSingleIndigoAddHandler.includes("let theme = '';"));
  assert.ok(bulkOrderSingleIndigoAddHandler.includes("theme = 'cream';"));
  assert.ok(!bulkOrderSingleIndigoAddHandler.includes("var theme = '';"));
});


test('stock_order_form_add uses immutable request and collection bindings', () => {
  assert.ok(bulkOrderStockAddHandler.includes('const datavar = {'));
  assert.ok(!bulkOrderStockAddHandler.includes('var datavar = {'));
  assert.ok(bulkOrderStockAddHandler.includes('datavar.attributes = attributes;'));
  assert.ok(bulkOrderStockAddHandler.includes('datavar.customdata = customdata;'));
  assert.ok(bulkOrderStockAddHandler.includes('datavar.qtyaddable = qtyaddable;'));
  assert.ok(bulkOrderStockAddHandler.includes('datavar.thisbutton = thisbutton;'));

  assert.ok(bulkOrderStockAddHandler.includes('const attributes = [];'));
  assert.ok(!bulkOrderStockAddHandler.includes('var attributes = [];'));
  assert.ok(bulkOrderStockAddHandler.includes("attributes.push($(this).attr('id')+'='+$(this).val());"));

  assert.ok(bulkOrderStockAddHandler.includes('const customdata = [];'));
  assert.ok(!bulkOrderStockAddHandler.includes('var customdata = [];'));
  assert.ok(bulkOrderStockAddHandler.includes('customdata.push($(this).val());'));
});


test('cart and checkout navigation handlers use immutable target snapshots', () => {
  for (const declaration of [
    "const currentTarget = event.target.closest('.b2bking_orderform_cart');",
    "const currentTarget = event.target.closest('.b2bking_orderform_carticon');",
    "const currentTarget = event.target.closest('.b2bking_orderform_checkout');",
    "if (!currentTarget.classList.contains('b2bking_orderform_cart_inactive')) {",
    "if (!currentTarget.classList.contains('b2bking_orderform_carticon_inactive')) {",
    "if (!currentTarget.classList.contains('b2bking_orderform_checkout_inactive')) {"
  ]) {
    assert.ok(bulkOrderCartNavigationHandlers.includes(declaration));
  }
  assert.equal(bulkOrderCartNavigationHandlers.split('const currentTarget = event.target.closest(').length - 1, 3);
  assert.equal(bulkOrderCartNavigationHandlers.includes('$(currentTarget)'), false);
  assert.equal(bulkOrderCartNavigationHandlers.includes('$(mainthisparent)'), false);
  assert.ok(bulkOrderCartNavigationHandlers.includes('window.location = b2bking_display_settings.carturl;'));
  assert.ok(bulkOrderCartNavigationHandlers.includes('window.location = b2bking_display_settings.checkouturl;'));

  assert.ok(bulkOrderSection.includes('const quantityField = event.target;'));
  assert.ok(!bulkOrderSection.includes('var quantityField = event.target;'));
  assert.ok(bulkOrderSection.includes('Number.parseFloat(quantityField.value)'));

  assert.ok(bulkOrderSection.includes('const checkbox = event.target;'));
  assert.ok(!bulkOrderSection.includes('var checkbox = event.target;'));
  assert.ok(bulkOrderSection.includes('currentline = $(checkbox).parent().parent().parent();'));

  assert.ok(bulkOrderSection.includes('const activenr = get_cream_active_items_nr(scope);'));
  assert.ok(!bulkOrderSection.includes('var activenr = get_cream_active_items_nr(scope);'));
  assert.ok(bulkOrderSection.includes('if (activenr > 0)'));

  assert.ok(bulkOrderSection.includes("const creamBottomTotalElement = scope.querySelector('.b2bking_bulkorder_bottom_total_value');"));
  assert.ok(!bulkOrderSection.includes("var creamBottomTotalElement = scope.querySelector('.b2bking_bulkorder_bottom_total_value');"));
  assert.ok(bulkOrderSection.includes('creamBottomTotalElement.innerHTML = response;'));
});


test('Cream search indicator uses scoped DOM and ancestor-loop bindings', () => {
  assert.ok(bulkOrderCreamSearchIndicatorHandler.includes("const searchField = event.target.closest('.b2bking_bulkorder_search_text_cream');"));
  assert.ok(!bulkOrderCreamSearchIndicatorHandler.includes("var searchField = event.target.closest('.b2bking_bulkorder_search_text_cream');"));

  assert.ok(bulkOrderCreamSearchIndicatorHandler.includes('let container = searchField;'));
  assert.ok(!bulkOrderCreamSearchIndicatorHandler.includes('var container = searchField;'));
  assert.ok(bulkOrderCreamSearchIndicatorHandler.includes('for (let level = 0; level < 4 && container; level++)'));
  assert.ok(!bulkOrderCreamSearchIndicatorHandler.includes('for (var level = 0; level < 4 && container; level++)'));
  assert.ok(bulkOrderCreamSearchIndicatorHandler.includes('container = container.parentElement;'));

  assert.ok(bulkOrderCreamSearchIndicatorHandler.includes("const clearIcon = container.querySelector('.b2bking_bulkorder_cream_search_icon_clear');"));
  assert.ok(!bulkOrderCreamSearchIndicatorHandler.includes("var clearIcon = container.querySelector('.b2bking_bulkorder_cream_search_icon_clear');"));
  assert.ok(bulkOrderCreamSearchIndicatorHandler.includes("const searchIcon = container.querySelector('.b2bking_bulkorder_cream_search_icon_search');"));
  assert.ok(bulkOrderCreamSearchIndicatorHandler.includes('const hasValue = searchField.value.length !== 0;'));
  assert.ok(!bulkOrderCreamSearchIndicatorHandler.includes('var hasValue = searchField.value.length !== 0;'));
  assert.ok(bulkOrderCreamSearchIndicatorHandler.includes("clearIcon.classList.toggle('b2bking_bulkorder_cream_search_icon_show', hasValue);"));
  assert.ok(!bulkOrderCreamSearchIndicatorHandler.includes("var searchIcon = container.querySelector('.b2bking_bulkorder_cream_search_icon_search');"));
});


test('Cream search clear handler uses scoped DOM and ancestor-loop bindings', () => {
  assert.ok(bulkOrderCreamSearchClearHandler.includes("const clearButton = event.target.closest('.b2bking_bulkorder_cream_search_icon_clear');"));
  assert.ok(!bulkOrderCreamSearchClearHandler.includes("var clearButton = event.target.closest('.b2bking_bulkorder_cream_search_icon_clear');"));

  assert.ok(bulkOrderCreamSearchClearHandler.includes('let container = clearButton;'));
  assert.ok(!bulkOrderCreamSearchClearHandler.includes('var container = clearButton;'));
  assert.ok(bulkOrderCreamSearchClearHandler.includes('for (let level = 0; level < 4 && container; level++)'));
  assert.ok(!bulkOrderCreamSearchClearHandler.includes('for (var level = 0; level < 4 && container; level++)'));

  assert.ok(bulkOrderCreamSearchClearHandler.includes("const searchField = container.querySelector('.b2bking_bulkorder_search_text_cream');"));
  assert.ok(!bulkOrderCreamSearchClearHandler.includes("var searchField = container.querySelector('.b2bking_bulkorder_search_text_cream');"));
  assert.ok(bulkOrderCreamSearchClearHandler.includes("searchField.value = '';"));
  assert.ok(bulkOrderCreamSearchClearHandler.includes("searchField.dispatchEvent(new Event('input', { bubbles: true }));"));
  assert.ok(bulkOrderCreamSearchClearHandler.includes('searchField.focus();'));
});


test('native Indigo/Cream filter selection uses scoped DOM and loop bindings', () => {
  assert.ok(bulkOrderNativeFilterSelectionHandler.includes("const item = event.target.closest('li');"));
  assert.ok(!bulkOrderNativeFilterSelectionHandler.includes("var item = event.target.closest('li');"));

  assert.ok(bulkOrderNativeFilterSelectionHandler.includes('let mainContainer = item;'));
  assert.ok(!bulkOrderNativeFilterSelectionHandler.includes('var mainContainer = item;'));
  assert.ok(bulkOrderNativeFilterSelectionHandler.includes('for (let level = 0; level < 6 && mainContainer; level++)'));
  assert.ok(!bulkOrderNativeFilterSelectionHandler.includes('for (var level = 0; level < 6 && mainContainer; level++)'));
  assert.ok(bulkOrderNativeFilterSelectionHandler.includes('mainContainer = mainContainer.parentElement;'));

  assert.ok(bulkOrderNativeFilterSelectionHandler.includes("const searchField = mainContainer.querySelector('.b2bking_bulkorder_search_text_indigo');"));
  assert.ok(!bulkOrderNativeFilterSelectionHandler.includes("var searchField = mainContainer.querySelector('.b2bking_bulkorder_search_text_indigo');"));
  assert.ok(bulkOrderNativeFilterSelectionHandler.includes("const attributeList = item.closest('.b2bking_bulkorder_filters_list_attributes');"));
  assert.ok(!bulkOrderNativeFilterSelectionHandler.includes("var attributeList = item.closest('.b2bking_bulkorder_filters_list_attributes');"));
  assert.ok(bulkOrderNativeFilterSelectionHandler.includes("item.style.textDecoration = 'underline';"));
  assert.ok(bulkOrderNativeFilterSelectionHandler.includes("searchField.dispatchEvent(new Event('input', { bubbles: true }));"));

  for (const declaration of [
    "const attributeValue = attributeList.querySelector('.b2bking_attribute_value');",
    "const categoryValue = mainContainer.querySelector('.b2bking_bulkorder_category');",
    "const sortList = item.closest('.b2bking_bulkorder_filters_list_sortby');",
    "const sortValue = mainContainer.querySelector('.b2bking_bulkorder_sortby');",
    "const stockList = item.closest('.b2bking_bulkorder_filters_list_instock');"
  ]) {
    assert.ok(bulkOrderNativeFilterSelectionHandler.includes(declaration));
  }
  for (const name of ['attributeValue', 'categoryValue', 'sortList', 'sortValue', 'stockList']) {
    assert.ok(!bulkOrderNativeFilterSelectionHandler.includes('var ' + name + ' ='));
  }
  assert.ok(bulkOrderNativeFilterSelectionHandler.includes("attributeValue.value = item.value;"));
  assert.ok(bulkOrderNativeFilterSelectionHandler.includes("categoryValue.value = item.value;"));
  assert.ok(bulkOrderNativeFilterSelectionHandler.includes("sortValue.setAttribute('value', item.getAttribute('value'));"));
  assert.ok(bulkOrderNativeFilterSelectionHandler.includes("stockList.querySelectorAll('li')"));
  assert.ok(bulkOrderNativeFilterSelectionHandler.includes("const stockValue = mainContainer.querySelector('.b2bking_bulkorder_instock');"));
  assert.ok(!bulkOrderNativeFilterSelectionHandler.includes("var stockValue = mainContainer.querySelector('.b2bking_bulkorder_instock');"));
  assert.ok(bulkOrderNativeFilterSelectionHandler.includes("stockValue.setAttribute('value', item.getAttribute('value'));"));
});


test('Cream product search uses immutable input snapshots', () => {
  for (const declaration of [
    "const creamSearchField = event.target.closest('.b2bking_bulkorder_search_text_indigo.b2bking_bulkorder_search_text_cream');",
    'const searchToken = b2bking_begin_bulkorder_search(creamSearchField);',
    "const searchValue = String(creamSearchField.value || '');",
    'const mainthis = $(creamSearchField);',
    'const legacyBulkOrderContainer = $(mainthis).parent().parent().parent().parent()[0];',
    "const bulkOrderContainer = creamSearchField.closest('.b2bking_bulkorder_container_final') || legacyBulkOrderContainer;",
    'const mainthisparent = $(bulkOrderContainer || document);'
  ]) {
    assert.ok(bulkOrderCreamSearchHandler.includes(declaration));
  }
  for (const name of ['creamSearchField', 'searchToken', 'searchValue', 'mainthis', 'legacyBulkOrderContainer', 'bulkOrderContainer', 'mainthisparent']) {
    assert.ok(!bulkOrderCreamSearchHandler.includes('var ' + name + ' ='));
  }
  assert.ok(bulkOrderCreamSearchHandler.includes('b2bking_schedule_bulkorder_search(creamSearchField, mainthisparent[0], searchToken, searchValue, 400'));
  assert.ok(bulkOrderCreamSearchHandler.includes('b2bking_is_current_bulkorder_search(creamSearchField, mainthisparent[0], searchToken, searchValue)'));
  assert.ok(bulkOrderCreamSearchHandler.includes('const requestBody = new URLSearchParams(datavar);'));

  for (const declaration of [
    'const bulkOrderScope = mainthisparent[0];',
    "const bulkOrderForm = bulkOrderScope ? bulkOrderScope.querySelector('.b2bking_bulkorder_form_container') : null;",
    "const excludeval = $(mainthisparent).find('.b2bking_bulkorder_exclude').val();",
    "const productlistval = $(mainthisparent).find('.b2bking_bulkorder_product_list').val();",
    "const tagval = $(mainthisparent).find('.b2bking_bulkorder_tag').val();",
    "const categoryval = $(mainthisparent).find('.b2bking_bulkorder_category').val();",
    "const sortby = $(mainthisparent).find('.b2bking_bulkorder_sortby').val();",
    "const instock = $(mainthisparent).find('.b2bking_bulkorder_instock').val();",
    "const attributesval = $(mainthisparent).find('.b2bking_bulkorder_attributes').val();",
    "const attributes = attributesval.split(',');",
    "const multiselectField = bulkOrderScope ? bulkOrderScope.querySelector('.b2bking_bulkorder_form_container_content_header_multiselect_cream') : null;",
    "const multiselect = multiselectField ? 'yes' : 'no';",
    "const purchaseListIdField = bulkOrderScope ? bulkOrderScope.querySelector('#purchase_list_id') : null;",
    "const attributeField = bulkOrderScope ? bulkOrderScope.querySelector('.b2bking_attribute_value_'+item) : null;"
  ]) {
    assert.ok(bulkOrderCreamSearchHandler.includes(declaration));
  }
  for (const name of ['bulkOrderScope', 'bulkOrderForm', 'excludeval', 'productlistval', 'tagval', 'categoryval', 'sortby', 'instock', 'attributesval', 'attributes', 'datavar', 'multiselectField', 'multiselect', 'purchaseListIdField', 'attributeField']) {
    assert.ok(!bulkOrderCreamSearchHandler.includes('var ' + name + ' ='));
  }
  assert.ok(bulkOrderCreamSearchHandler.includes('purchaselistid: purchaseListIdField ? purchaseListIdField.value : undefined'));
  assert.ok(bulkOrderCreamSearchHandler.includes("nonadaptive: bulkOrderForm && bulkOrderForm.classList.contains('nonadaptive') ? 1 : 0"));
  assert.equal(bulkOrderCreamSearchHandler.includes("jQuery('.b2bking_bulkorder_form_container_content_header_multiselect_cream')"), false);
  assert.equal(bulkOrderCreamSearchHandler.includes("$('#purchase_list_id').val()"), false);
  assert.equal(bulkOrderCreamSearchHandler.includes("jQuery('.b2bking_bulkorder_form_container').hasClass('nonadaptive')"), false);
  assert.equal(bulkOrderCreamSearchHandler.includes("$('.b2bking_attribute_value_'+item).val()"), false);

  assert.ok(bulkOrderCreamSearchHandler.includes('const results = response;'));
  assert.ok(!bulkOrderCreamSearchHandler.includes('let results = response;'));
  assert.ok(bulkOrderCreamSearchHandler.includes('const resultsObject = JSON.parse(results);'));
  assert.ok(!bulkOrderCreamSearchHandler.includes('let resultsObject = JSON.parse(results);'));
  assert.ok(bulkOrderCreamSearchHandler.includes('Object.keys(resultsObject).forEach(function (index) {'));
  assert.ok(bulkOrderCreamSearchHandler.includes('html = resultsObject[index];'));
});

test('bulk-order pagination scopes filters, auto-add controls and completion events to the clicked form', () => {
  for (const declaration of [
    "const paginationButton = event.target.closest('.b2bking_bulkorder_pagination_button');",
    "const bulkOrderContainer = paginationButton.closest('.b2bking_bulkorder_container_final');",
    'const mainthisparent = bulkOrderContainer',
    'const bulkOrderScope = mainthisparent.length ? mainthisparent[0] : document;',
    "const autoAddCheckbox = bulkOrderScope.querySelector('#b2bking_auto_add_to_cart_checkbox');",
    "const autoAddToggle = bulkOrderScope.querySelector('.b2bking_auto_add_to_cart');",
    "const addSelectedButton = bulkOrderScope.querySelector('#b2bking_cream_add_selected');",
    "const multiAddCompleteHandler = function(event, outcome) {",
    'outcome.sourceButton !== addSelectedButton',
    "$(document.body).off('b2bking_multiadded_item_cart.creamPagination', multiAddCompleteHandler);"
  ]) assert.ok(bulkOrderPaginationClickHandler.includes(declaration), declaration);
  for (const name of ['paginationButton','bulkOrderContainer','mainthisparent','bulkOrderScope','clickedButton','autoAddCheckbox','autoAddToggle','addSelectedButton','multiAddCompleteHandler']) {
    assert.ok(!bulkOrderPaginationClickHandler.includes('var ' + name + ' ='));
  }
  assert.ok(bulkOrderPaginationClickHandler.includes('executePaginationLogic(mainthisparent, clickedButton);'));
  assert.ok(bulkOrderPaginationClickHandler.includes('if (outcome.failed) return;'));
  assert.equal(bulkOrderPaginationClickHandler.includes("$('.b2bking_auto_add_to_cart')"),false);
  assert.equal(bulkOrderPaginationClickHandler.includes("$('#b2bking_auto_add_to_cart_checkbox')"),false);
  assert.equal(bulkOrderPaginationClickHandler.includes("$('#b2bking_cream_add_selected')"),false);

  for (const declaration of [
    'const bulkOrderScope = mainthisparent && mainthisparent[0] ? mainthisparent[0] : mainthisparent;',
    "const formContainer = bulkOrderScope.querySelector('.b2bking_bulkorder_form_container');",
    "const autoAddCheckbox = bulkOrderScope.querySelector('#b2bking_auto_add_to_cart_checkbox');",
    "const autoAddToggle = bulkOrderScope.querySelector('.b2bking_auto_add_to_cart');",
    'const scrollToCurrentForm = function() {',
    "const attributesval = $(bulkOrderScope).find('.b2bking_bulkorder_attributes').val() || '';",
    "const attributes = attributesval ? attributesval.split(',') : [];",
    "const multiselect = bulkOrderScope.querySelector('.b2bking_bulkorder_form_container_content_header_multiselect_cream') ? 'yes' : 'no';",
    'const datavar = {',
    "nonadaptive: formContainer && formContainer.classList.contains('nonadaptive') ? 1 : 0,",
    "const previousPageContent = $(bulkOrderScope).find('.b2bking_bulkorder_form_container_content_indigo').html();",
    "const contentContainer = $(bulkOrderScope).find('.b2bking_bulkorder_form_container_content_indigo');"
  ]) assert.ok(bulkOrderPaginationLogic.includes(declaration), declaration);
  for (const name of ['paginationElement','bulkOrderScope','formContainer','autoAddCheckbox','autoAddToggle','scrollToCurrentForm','formOffset','attributesval','attributes','multiselect','datavar','previousPageContent','contentContainer']) {
    assert.ok(!bulkOrderPaginationLogic.includes('var ' + name + ' ='));
  }
  assert.ok(bulkOrderPaginationLogic.includes("datavar['attr_' + item] = $(bulkOrderScope).find('.b2bking_attribute_value_' + item).val();"));
  assert.ok(bulkOrderPaginationLogic.includes('body: $.param(datavar)'));
  assert.ok(bulkOrderPaginationLogic.includes('contentContainer.html(previousPageContent);'));
  assert.equal(bulkOrderPaginationLogic.includes("jQuery('.b2bking_bulkorder_form_container').offset()"),false);
  assert.equal(bulkOrderPaginationLogic.includes("$('.b2bking_bulkorder_form_container_content_header_multiselect_cream')"),false);
  assert.equal(bulkOrderPaginationLogic.includes("$('.b2bking_attribute_value_' + item).val()"),false);
  assert.ok(bulkOrderPaginationLogic.includes('const results = response;'));
  assert.ok(!bulkOrderPaginationLogic.includes('let results = response;'));
  assert.ok(bulkOrderPaginationLogic.includes('const resultsObject = JSON.parse(results);'));
  assert.ok(!bulkOrderPaginationLogic.includes('let resultsObject = JSON.parse(results);'));
  assert.ok(bulkOrderPaginationLogic.includes('html = resultsObject[index];'));

  assert.ok(bulkOrderSection.includes("{failed: true, sourceButton: eventButton}"));
  assert.ok(bulkOrderSection.includes("{sourceButton: eventButton}"));
  assert.ok(bulkOrderSection.includes("{sourceButton: addSelectedButton}"));
  assert.ok(bulkOrderSection.includes("{failed: true, sourceButton: addSelectedButton}"));
  assert.ok(bulkOrderSection.includes("addSelectedScope.querySelectorAll('.b2bking_cream_select_checkbox').forEach(function (checkbox) {"));
  assert.ok(bulkOrderSection.includes("const selectedCartIcon = addSelectedScope.querySelector('.b2bking_cream_add_selected_cart_icon');"));
});


test('subaccount login and return-agent handlers use immutable snapshots', () => {
  for (const declaration of [
    "const loginButton = event.target.closest('.b2bking_subaccounts_account_button_login');",
    'const loginButtonWasDisabled = loginButton.disabled;',
    'const customerid = loginButton.value;',
    'const datavar = new URLSearchParams({'
  ]) {
    assert.ok(subaccountLoginHandler.includes(declaration));
  }
  for (const name of ['loginButton', 'loginButtonWasDisabled', 'customerid', 'datavar']) {
    assert.ok(!subaccountLoginHandler.includes('var ' + name + ' ='));
  }
  assert.ok(subaccountLoginHandler.includes('customer: customerid,'));
  assert.ok(subaccountLoginHandler.includes('body: datavar.toString(),'));
  assert.ok(subaccountLoginHandler.includes('loginButton.disabled = loginButtonWasDisabled;'));

  assert.ok(returnAgentHandler.includes("const returnAgentButton = event.target.closest('#b2bking_return_agent');"));
  assert.ok(!returnAgentHandler.includes("var returnAgentButton = event.target.closest('#b2bking_return_agent');"));
  assert.ok(returnAgentHandler.includes('const datavar = new URLSearchParams({'));
  assert.ok(!returnAgentHandler.includes('var datavar = new URLSearchParams({'));
  assert.ok(returnAgentHandler.includes('agent: returnAgentButton.value,'));
  assert.ok(returnAgentHandler.includes('returnAgentButton.disabled = returnAgentWasDisabled;'));
  assert.ok(returnAgentHandler.includes('const returnAgentWasDisabled = returnAgentButton.disabled;'));
  assert.ok(!returnAgentHandler.includes('var returnAgentWasDisabled ='));
  assert.ok(returnAgentHandler.includes("const registeredField = document.querySelector('#b2bking_return_agent_registered');"));
  assert.ok(!returnAgentHandler.includes('var registeredField ='));
});


test('Purchase Lists product navigation and download handlers use immutable snapshots', () => {
  assert.ok(purchaseListsClickHandlers.includes("const product = event.target.closest('.b2bking_bulkorder_form_container_content_line_product');"));
  assert.ok(purchaseListsClickHandlers.includes("const url = product.getAttribute('data-url');"));
  assert.ok(!purchaseListsClickHandlers.includes('var product ='));
  assert.ok(!purchaseListsClickHandlers.includes('var url ='));
  assert.ok(purchaseListsClickHandlers.includes("if (url) window.open(url, '_blank');"));

  assert.ok(purchaseListsClickHandlers.includes("const button = event.target.closest('.b2bking_download_list_button');"));
  assert.ok(purchaseListsClickHandlers.includes("const listClass = Array.from(button.classList).find(function(className){"));
  assert.ok(purchaseListsClickHandlers.includes("const listId = listClass.split('_')[1];"));
  for (const name of ['button', 'listClass', 'listId']) {
    assert.ok(!purchaseListsClickHandlers.includes('var ' + name + ' ='));
  }
  assert.ok(purchaseListsClickHandlers.includes('event.stopPropagation();'));
  assert.ok(purchaseListsClickHandlers.includes('event.preventDefault();'));
  assert.ok(purchaseListsClickHandlers.includes('encodeURIComponent(listId)'));
});


test('Purchase Lists batch product lookup uses immutable request and response references', () => {
  assert.ok(purchaseListBatchSearchHandler.includes('const searchTerms = [];'));
  assert.ok(!purchaseListBatchSearchHandler.includes('var searchTerms = [];'));
  assert.ok(purchaseListBatchSearchHandler.includes('searchTerms.push(inputValue);'));

  assert.ok(purchaseListBatchSearchHandler.includes("const textInputs = document.querySelectorAll('.b2bking_bulkorder_form_container_content_line_product');"));
  assert.ok(!purchaseListBatchSearchHandler.includes('var textInputs ='));
  assert.ok(purchaseListBatchSearchHandler.includes('textInputs.forEach(function(textinput)'));

  assert.ok(purchaseListBatchSearchHandler.includes('const batchData = {'));
  assert.ok(!purchaseListBatchSearchHandler.includes('var batchData = {'));
  assert.ok(purchaseListBatchSearchHandler.includes('searchValues: searchTerms,'));
  assert.ok(purchaseListBatchSearchHandler.includes('body: $.param(batchData),'));

  assert.ok(purchaseListBatchSearchHandler.includes('const results = response[inputValue];'));
  assert.ok(!purchaseListBatchSearchHandler.includes('let results = response[inputValue];'));
  assert.ok(purchaseListBatchSearchHandler.includes('const resultsObject = JSON.parse(results);'));
  assert.ok(!purchaseListBatchSearchHandler.includes('let resultsObject = JSON.parse(results);'));
  assert.ok(purchaseListBatchSearchHandler.includes("stock[index] = resultsObject[index];"));

  const inputValueBindings = purchaseListBatchSearchHandler.split('\n').filter(line => line.trim().startsWith("const inputValue = textinput.value.split(' (')[0];"));
  assert.equal(inputValueBindings.length, 2);
  assert.equal(purchaseListBatchSearchHandler.includes('$(textinput).val()'), false);
  assert.doesNotMatch(purchaseListBatchSearchHandler, /\\blet\\s+inputValue\\s*=/);

  assert.ok(purchaseListBatchSearchHandler.includes('let productID = 0;'));
  assert.ok(!purchaseListBatchSearchHandler.includes('var productID = 0;'));
  assert.ok(purchaseListBatchSearchHandler.includes("productID = item.split('_')[4];"));

  assert.ok(purchaseListBatchSearchHandler.includes('const classList = Array.from(textinput.classList);'));
  assert.ok(purchaseListBatchSearchHandler.includes('classList.forEach(function(item)'));
  assert.ok(purchaseListBatchSearchHandler.includes("document.getElementById('b2bking_purchase_list_quantity_rules')"));
  assert.ok(purchaseListBatchSearchHandler.includes("textinput.parentElement.querySelector('.b2bking_bulkorder_form_container_content_line_qty')"));
  assert.ok(purchaseListBatchSearchHandler.includes("quantityField.setAttribute('max', stock[productID+'B2BKINGSTOCK'])"));
  assert.ok(purchaseListBatchSearchHandler.includes('currentline = textInputs[textInputs.length - 1].parentElement;'));
  assert.equal(purchaseListBatchSearchHandler.includes('$(textinput)'), false);
  assert.equal(purchaseListBatchSearchHandler.includes("$('#b2bking_purchase_list_quantity_rules')"), false);
});



test('Indigo purchase-list loading reads product and quantity state through native DOM', () => {
  assert.ok(indigoPurchaseListLoadingHandler.includes("textinput.value.split(' (')[0]"));
  assert.ok(indigoPurchaseListLoadingHandler.includes("document.querySelector('.b2bking_bulkorder_form_container')?.classList.contains('nonadaptive')"));
  assert.ok(indigoPurchaseListLoadingHandler.includes('const classList = Array.from(textinput.classList);'));
  assert.ok(indigoPurchaseListLoadingHandler.includes('classList.forEach(function(item)'));
  assert.ok(indigoPurchaseListLoadingHandler.includes("textinput.parentElement.querySelector('.b2bking_bulkorder_form_container_content_line_qty')"));
  assert.ok(indigoPurchaseListLoadingHandler.includes('currentline = textinput.parentElement;'));
  assert.equal(indigoPurchaseListLoadingHandler.includes('$(textinput)'), false);
  assert.equal(indigoPurchaseListLoadingHandler.includes('jQuery('), false);
});
test('product-page purchase-list state helper uses immutable DOM snapshots', () => {
  for (const declaration of [
    "const select = wrap.querySelector('.b2bking_purchaselist_productpage_select');",
    "const input = wrap.querySelector('.b2bking_purchaselist_productpage_name');",
    "const button = wrap.querySelector('.b2bking_purchaselist_productpage_add_button');",
    "const creating = select.value === 'create';"
  ]) {
    assert.ok(purchaseListProductPageStateHelper.includes(declaration));
  }
  for (const name of ['select', 'input', 'button', 'creating']) {
    assert.ok(!purchaseListProductPageStateHelper.includes('var ' + name + ' ='));
  }
  assert.ok(purchaseListProductPageStateHelper.includes('input.hidden = !creating;'));
  assert.ok(purchaseListProductPageStateHelper.includes('button.textContent = creating ?'));
  assert.ok(purchaseListProductPageStateHelper.includes('button.disabled = creating ?'));
});


test('product-page purchase-list change handler uses immutable event snapshots', () => {
  for (const declaration of [
    "const select = event.target.closest('.b2bking_purchaselist_productpage_select');",
    "const wrap = select.closest('.b2bking_purchaselist_productpage_wrap');",
    "const status = wrap.querySelector('.b2bking_purchaselist_productpage_status');",
    "const nameInput = wrap.querySelector('.b2bking_purchaselist_productpage_name');"
  ]) {
    assert.ok(purchaseListProductPageChangeHandler.includes(declaration));
  }
  for (const name of ['select', 'wrap', 'status', 'nameInput']) {
    assert.ok(!purchaseListProductPageChangeHandler.includes('var ' + name + ' ='));
  }
  assert.ok(purchaseListProductPageChangeHandler.includes("if (status) status.textContent = '';"));
  assert.ok(purchaseListProductPageChangeHandler.includes('updateProductPagePurchaseList(wrap);'));
  assert.ok(purchaseListProductPageChangeHandler.includes('if (nameInput) nameInput.focus();'));
});


test('product-page purchase-list input handler uses immutable event snapshots', () => {
  for (const declaration of [
    "const input = event.target.closest('.b2bking_purchaselist_productpage_name');",
    "const wrap = input.closest('.b2bking_purchaselist_productpage_wrap');",
    "const status = wrap.querySelector('.b2bking_purchaselist_productpage_status');"
  ]) {
    assert.ok(purchaseListProductPageInputHandler.includes(declaration));
  }
  for (const name of ['input', 'wrap', 'status']) {
    assert.ok(!purchaseListProductPageInputHandler.includes('var ' + name + ' ='));
  }
  assert.ok(purchaseListProductPageInputHandler.includes("if (status) status.textContent = '';"));
  assert.ok(purchaseListProductPageInputHandler.includes('updateProductPagePurchaseList(wrap);'));
});


test('product-page purchase-list keydown handler uses immutable event snapshots', () => {
  for (const declaration of [
    "const input = event.target.closest('.b2bking_purchaselist_productpage_name');",
    "const wrap = input.closest('.b2bking_purchaselist_productpage_wrap');",
    "const button = wrap ? wrap.querySelector('.b2bking_purchaselist_productpage_add_button') : null;"
  ]) {
    assert.ok(purchaseListProductPageKeydownHandler.includes(declaration));
  }
  for (const name of ['input', 'wrap', 'button']) {
    assert.ok(!purchaseListProductPageKeydownHandler.includes('var ' + name + ' ='));
  }
  assert.ok(purchaseListProductPageKeydownHandler.includes("if (!input || event.key !== 'Enter') return;"));
  assert.ok(purchaseListProductPageKeydownHandler.includes('event.preventDefault();'));
  assert.ok(purchaseListProductPageKeydownHandler.includes('if (button) button.click();'));
});


test('product-page purchase-list add click uses immutable form and button references', () => {
  for (const declaration of [
    "const button = event.target.closest('.b2bking_purchaselist_productpage_add_button');",
    "const wrap = button.closest('.b2bking_purchaselist_productpage_wrap');",
    "const select = wrap.querySelector('.b2bking_purchaselist_productpage_select');",
    "const input = wrap.querySelector('.b2bking_purchaselist_productpage_name');",
    "const status = wrap.querySelector('.b2bking_purchaselist_productpage_status');"
  ]) {
    assert.ok(purchaseListProductPageAddClickHandler.includes(declaration));
  }
  for (const name of ['button', 'wrap', 'select', 'input', 'status']) {
    assert.ok(!purchaseListProductPageAddClickHandler.includes('var ' + name + ' ='));
  }
  assert.ok(purchaseListProductPageAddClickHandler.includes("if (!select || !input || !status) return;"));
  assert.ok(purchaseListProductPageAddClickHandler.includes("if (!wrap) return;"));

  for (const declaration of [
    'const selected = select.value;',
    "const productId = select.getAttribute('data-product-id');",
    "const quantityInput = document.querySelector('form.cart input[name=\"quantity\"]');",
    'const quantity = quantityInput && quantityInput.value ? quantityInput.value : 1;',
    'const variationData = {};'
  ]) {
    assert.ok(purchaseListProductPageAddClickHandler.includes(declaration));
  }
  for (const name of ['selected', 'productId', 'quantityInput', 'quantity', 'variationData']) {
    assert.ok(!purchaseListProductPageAddClickHandler.includes('var ' + name + ' ='));
  }
  assert.ok(purchaseListProductPageAddClickHandler.includes("variationData[field.name] = field.value;"));
  assert.ok(purchaseListProductPageAddClickHandler.includes('variation_data:JSON.stringify(variationData)'));

  for (const declaration of [
    "const cartForm = document.querySelector('form.cart');",
    "const variationIdInput = document.querySelector('form.cart input[name=\"variation_id\"]');",
    'const variationId = variationIdInput ? parseInt(variationIdInput.value, 10) || 0 : 0;',
    'const requestData = new URLSearchParams();',
    "const contentType = response.headers.get('content-type') || '';"
  ]) {
    assert.ok(purchaseListProductPageAddClickHandler.includes(declaration));
  }
  for (const name of ['cartForm', 'variationIdInput', 'variationId', 'requestData', 'contentType']) {
    assert.ok(!purchaseListProductPageAddClickHandler.includes('var ' + name + ' ='));
  }
  assert.ok(purchaseListProductPageAddClickHandler.includes('requestData.append(key, data[key]);'));
  assert.ok(purchaseListProductPageAddClickHandler.includes("contentType.indexOf('application/json') !== -1 ? JSON.parse(responseText) : responseText"));

  assert.ok(purchaseListProductPageAddClickHandler.includes('const listId = parseInt(response, 10);'));
  assert.ok(!purchaseListProductPageAddClickHandler.includes('var listId = parseInt(response, 10);'));

  assert.ok(purchaseListProductPageAddClickHandler.includes("let group = select.querySelector('optgroup');"));
  assert.ok(purchaseListProductPageAddClickHandler.includes("group = document.createElement('optgroup');"));
  assert.ok(!purchaseListProductPageAddClickHandler.includes("var group = select.querySelector('optgroup');"));

  assert.ok(purchaseListProductPageAddClickHandler.includes("const createOption = select.querySelector('option[value=\"create\"]');"));
  assert.ok(purchaseListProductPageAddClickHandler.includes("const option = document.createElement('option');"));
  assert.ok(purchaseListProductPageAddClickHandler.includes('const title = input.value.trim();'));
  for (const name of ['createOption', 'option', 'title']) {
    assert.ok(!purchaseListProductPageAddClickHandler.includes('var ' + name + ' ='));
  }
  assert.ok(purchaseListProductPageAddClickHandler.includes('group.appendChild(option);'));
  assert.ok(purchaseListProductPageAddClickHandler.includes('doAddToList({action:'));
});


test('tiered table click handler uses immutable range snapshots', () => {
  for (const declaration of [
    "const row = event.target.closest('.b2bking_tiered_price_table tbody tr');",
    "const rangeCell = row.querySelector('td:nth-child(1)');",
    "const rangeValue = rangeCell ? rangeCell.getAttribute('data-range') : '';",
    'const rangeText = String(rangeValue);',
    "const values = rangeText.replace(' – ', ' - ').split(' - ');"
  ]) {
    assert.ok(tieredTableClickHandler.includes(declaration));
  }
  for (const name of ['row', 'rangeCell', 'rangeValue', 'rangeText', 'values']) {
    assert.ok(!tieredTableClickHandler.includes('var ' + name + ' ='));
  }
  assert.ok(tieredTableClickHandler.includes("let setqty = values.length === 2"));
  assert.ok(tieredTableClickHandler.includes("setqty = window.B2bkingTieredPricingUtils.alignQuantity(setqty, min, step, direction);"));
  assert.ok(tieredTableClickHandler.includes("quantityInput.dispatchEvent(new Event('change', {bubbles: true}));"));

  assert.ok(tieredTableClickHandler.includes("const exclusiveUpper = upperValueText.charAt(0) === '<';"));
  assert.ok(tieredTableClickHandler.includes('let setqty = values.length === 2'));
  assert.ok(tieredTableClickHandler.includes('setqty = window.B2bkingTieredPricingUtils.alignQuantity(setqty, min, step, direction);'));
  for (const name of ['exclusiveUpper', 'quantityInput', 'min', 'max']) {
    assert.ok(!tieredTableClickHandler.includes('var ' + name + ' ='));
  }
  assert.ok(!tieredTableClickHandler.includes('var setqty ='));
  assert.ok(tieredTableClickHandler.includes('const quantityInput = document.querySelector(\'input[name=quantity]\');'));
  assert.ok(tieredTableClickHandler.includes('const min = window.B2bkingTieredPricingUtils.parseQuantity(quantityInput.getAttribute(\'min\'), 1);'));
  assert.ok(tieredTableClickHandler.includes('const max = window.B2bkingTieredPricingUtils.parseQuantity(quantityInput.getAttribute(\'max\'), 999999999);'));
  assert.ok(tieredTableClickHandler.includes("const stepAttribute = quantityInput.getAttribute('step');"));
  assert.ok(tieredTableClickHandler.includes("const step = stepAttribute === 'any' ? 0 : window.B2bkingTieredPricingUtils.parseQuantity(stepAttribute, 1);"));
  assert.ok(tieredTableClickHandler.includes("const direction = values.length === 2 && !useLowestQuantity ? 'floor' : 'ceil';"));
  for (const name of ['stepAttribute', 'step', 'direction']) {
    assert.ok(!tieredTableClickHandler.includes('var ' + name + ' ='));
  }

});


test('tiered price hover helper scopes product and quantity snapshots', () => {
  assert.ok(tieredPriceHoverFunction.includes("const shopTable = document.querySelector('.b2bking_shop_table');"));
  assert.ok(tieredPriceHoverFunction.includes('const tableClass = shopTable ? shopTable.className : undefined;'));
  assert.ok(!tieredPriceHoverFunction.includes("var tableClass = $('.b2bking_shop_table').attr('class');"));

  assert.ok(tieredPriceHoverFunction.includes('let productid = 0;'));
  assert.ok(tieredPriceHoverFunction.includes("productid = parseInt(item.split('_')[2]);"));
  assert.ok(!tieredPriceHoverFunction.includes('var productid = 0;'));

  assert.ok(tieredPriceHoverFunction.includes('let inputQuantity = 0;'));
  assert.ok(tieredPriceHoverFunction.includes('inputQuantity = window.B2bkingTieredPricingUtils.parseQuantity(quantityInput.value, 0);'));
  assert.ok(tieredPriceHoverFunction.includes('inputQuantity = window.B2bkingTieredPricingUtils.parseQuantity(quantitySelect.value, 0);'));
  assert.ok(!tieredPriceHoverFunction.includes('var inputQuantity = 0;'));

  assert.ok(tieredPriceHoverFunction.includes("const quantityInput = document.querySelector('input[name=quantity]');"));
  assert.ok(tieredPriceHoverFunction.includes("const quantitySelect = document.querySelector('select[name=quantity]');"));
  assert.ok(!tieredPriceHoverFunction.includes("var inputValue = $('input[name=quantity]').val();"));
  assert.ok(!tieredPriceHoverFunction.includes("var selectValue = $('select[name=quantity]').val();"));

  assert.ok(tieredPriceHoverFunction.includes('let cartQuantity = 0;'));
  assert.ok(tieredPriceHoverFunction.includes("cartQuantity = window.B2bkingTieredPricingUtils.parseQuantity(b2bking_display_settings.cart_quantities[productid], 0);"));
  assert.ok(!tieredPriceHoverFunction.includes('var cartQuantity = 0;'));

  assert.ok(tieredPriceHoverFunction.includes('const totalCartQuantity = window.B2bkingTieredPricingUtils.parseQuantity(b2bking_display_settings.cart_quantities_cartqty, 0);'));
  assert.ok(!tieredPriceHoverFunction.includes('var totalCartQuantity ='));

  assert.ok(tieredPriceHoverFunction.includes('const totalQuantity = inputQuantity + cartQuantity;'));
  assert.ok(!tieredPriceHoverFunction.includes('var totalQuantity = inputQuantity + cartQuantity;'));

  assert.ok(tieredPriceHoverFunction.includes('let setOriginalPrice = false;'));
  assert.ok(tieredPriceHoverFunction.includes('setOriginalPrice = true;'));
  assert.ok(!tieredPriceHoverFunction.includes('var setOriginalPrice = false;'));

  assert.ok(tieredPriceHoverFunction.includes("const originalPriceAttempt = b2bkingGetRangePriceText($('.summary .b2bking_tiered_range_replaced').first());"));
  assert.ok(!tieredPriceHoverFunction.includes('var originalPriceAttempt ='));

  for (const declaration of [
    "const originalPriceAttempt2 = b2bkingGetRangePriceText($('.b2bking_tiered_range_replaced').first());",
    "const variation_price = b2bkingGetRangePriceText($('.woocommerce-variation-price .price').first());",
    "const rangereplaced = jQuery('.b2bking_tiered_price_range_replaced_' + b2bking_display_settings.productid + ':first').text().replace(' – ', ' - ').split(' - ')[1];",
    "const original_price_display = $('.b2bking_tiered_range_original_price_display').val();",
    "let totalpricevalue2 = $('.b2bking_tiered_range_original_price').val() * inputQuantity;"
  ]) {
    assert.ok(tieredPriceHoverFunction.includes(declaration));
  }
  for (const name of ['originalPriceAttempt2', 'variation_price', 'rangereplaced', 'original_price_display']) {
    assert.ok(!tieredPriceHoverFunction.includes('var ' + name + ' ='));
  }
  assert.ok(!tieredPriceHoverFunction.includes('var totalpricevalue2 ='));
  assert.ok(tieredPriceHoverFunction.includes('totalpricevalue2 = 0;'));

  assert.ok(tieredPriceHoverFunction.includes("const rangeText = $(this).data('range').toString();"));
  assert.ok(tieredPriceHoverFunction.includes('const priceColumn = parseInt(b2bking_display_settings.is_enabled_discount_table) === 1 ? 3 : 2;'));
  assert.ok(tieredPriceHoverFunction.includes("const priceCell = $(this).parent().find('td:nth-child(' + priceColumn + ')');"));
  assert.ok(tieredPriceHoverFunction.includes("let textuse = priceCell.find('ins').text();"));
  assert.ok(tieredPriceHoverFunction.includes('textuse = priceCell.text();'));
  assert.ok(tieredPriceHoverFunction.includes("const totalpricevalue = priceCell.find('.b2bking_hidden_tier_value').val() * inputQuantity;"));
  for (const name of ['rangeText', 'priceColumn', 'priceCell', 'totalpricevalue']) {
    assert.ok(!tieredPriceHoverFunction.includes('var ' + name + ' ='));
  }
  assert.ok(!tieredPriceHoverFunction.includes('var textuse ='));
});


test('tiered price display and range text helpers use scoped bindings', () => {
  assert.ok(tieredPriceHoverFunction.includes("const activeprice = $('.b2bking_tiered_active_price').text();"));
  assert.ok(!tieredPriceHoverFunction.includes("var activeprice = $('.b2bking_tiered_active_price').text();"));

  assert.ok(tieredRangePriceTextHelper.includes("const $ins = $el.find('ins').first();"));
  assert.ok(!tieredRangePriceTextHelper.includes("var $ins = $el.find('ins').first();"));
  assert.ok(tieredRangePriceTextHelper.includes('let raw;'));
  assert.ok(!tieredRangePriceTextHelper.includes('var raw;'));
  assert.ok(tieredRangePriceTextHelper.includes("const $clone = $el.clone();"));
  assert.ok(!tieredRangePriceTextHelper.includes("var $clone = $el.clone();"));
  assert.ok(tieredRangePriceTextHelper.includes("raw = $ins.text();"));
  assert.ok(tieredRangePriceTextHelper.includes("raw = $clone.text();"));
  assert.ok(tieredRangePriceTextHelper.includes("return raw.replace(' – ', ' - ').split(' - ').pop().trim();"));
});


test('checkout registration visibility helper uses immutable DOM snapshots', () => {
  for (const declaration of [
    "const createAccountCheckbox = document.getElementById('createaccount');",
    'const shouldShowFields = !createAccountCheckbox || createAccountCheckbox.checked;',
    "const registrationFields = document.querySelectorAll('#b2bking_checkout_registration_main_container_fields, .b2bking_registration_roles_dropdown_section');",
    "const requiredFields = document.querySelectorAll('.b2bking_custom_field_req_required');"
  ]) {
    assert.ok(checkoutRegistrationVisibilityHelper.includes(declaration));
  }
  for (const name of ['createAccountCheckbox', 'shouldShowFields', 'registrationFields', 'requiredFields']) {
    assert.ok(!checkoutRegistrationVisibilityHelper.includes('var ' + name + ' ='));
  }
  assert.ok(checkoutRegistrationVisibilityHelper.includes("element.style.display = shouldShowFields ? 'block' : 'none';"));
  assert.ok(checkoutRegistrationVisibilityHelper.includes("element.setAttribute('required', 'required');"));
  assert.ok(checkoutRegistrationVisibilityHelper.includes("element.removeAttribute('required');"));
});


test('tiered range insertion uses immutable product and DOM references', () => {
  for (const declaration of [
    "const productClass = Array.from(priceElement.classList).find(function(className){",
    "const productId = productClass.split('_')[4];",
    "const range = document.querySelector('.b2bking_tiered_price_range_replaced_' + productId);",
    "const target = document.querySelector('.b2bking_both_prices_price.b2bking_b2b_price_price.b2bking_b2b_price_id_' + productId);"
  ]) {
    assert.ok(tieredRangePriceInsertionHandler.includes(declaration));
  }
  for (const name of ['productClass', 'productId', 'range', 'target']) {
    assert.ok(!tieredRangePriceInsertionHandler.includes('var ' + name + ' ='));
  }
  assert.ok(tieredRangePriceInsertionHandler.includes("if (priceElement.value !== undefined && priceElement.value.length === 0)"));
  assert.ok(tieredRangePriceInsertionHandler.includes('target.innerHTML = range.innerHTML;'));
  assert.ok(tieredRangePriceInsertionHandler.includes('range.remove();'));
});


test('variation Required Multiple handler uses immutable form and utility snapshots', () => {
  for (const declaration of [
    "const $form = $(this).closest('.variations_form');",
    "const quantityInput = $form.find('[name=quantity]');",
    'const quantityUtils = window.B2bkingTieredPricingUtils;',
    'const minQuantity = Math.max(0, quantityUtils.parseQuantity(variation.min_qty, 1));'
  ]) {
    assert.ok(variationRequiredMultipleHandler.includes(declaration));
  }
  for (const name of ['$form', 'quantityInput', 'quantityUtils', 'minQuantity']) {
    assert.ok(!variationRequiredMultipleHandler.includes('var ' + name + ' ='));
  }
  assert.ok(variationRequiredMultipleHandler.includes('maxQuantity = Math.max(minQuantity, maxQuantity);'));
  assert.ok(variationRequiredMultipleHandler.includes('step = 1;'));
  assert.ok(variationRequiredMultipleHandler.includes("quantityInput.attr('step', step)") || variationRequiredMultipleHandler.includes(".attr('step', step)"));
  assert.ok(variationRequiredMultipleHandler.includes(".attr('min', minQuantity)"));
  assert.ok(variationRequiredMultipleHandler.includes(".attr('max', maxQuantity)"));

  assert.ok(variationRequiredMultipleHandler.includes("let maxQuantity = variation.max_qty === '' || variation.max_qty === null || typeof variation.max_qty === 'undefined'"));
  assert.ok(variationRequiredMultipleHandler.includes('maxQuantity = Math.max(minQuantity, maxQuantity);'));
  assert.ok(!variationRequiredMultipleHandler.includes('var maxQuantity ='));

  assert.ok(variationRequiredMultipleHandler.includes("let step = variation.step === '' || variation.step === null || typeof variation.step === 'undefined'"));
  assert.ok(variationRequiredMultipleHandler.includes('step = 1;'));
  assert.ok(!variationRequiredMultipleHandler.includes('var step ='));

  assert.ok(variationRequiredMultipleHandler.includes('let quantity = quantityUtils.parseQuantity(quantityInput.val(), minQuantity);'));
  assert.ok(variationRequiredMultipleHandler.includes('quantity = Math.min(maxQuantity, Math.max(minQuantity, quantity));'));
  assert.ok(!variationRequiredMultipleHandler.includes('var quantity ='));

  assert.ok(variationRequiredMultipleHandler.includes("const roundedUpQuantity = quantityUtils.alignQuantity(quantity, minQuantity, step, 'ceil');"));
  assert.ok(!variationRequiredMultipleHandler.includes('var roundedUpQuantity ='));
});


test('Blocks payment-method updates use scoped request snapshots and mutable success state', () => {
  assert.ok(blocksPaymentMethodUpdateHandler.includes('const update = b2bkingBlocksPaymentMethodUpdatePending;'));
  assert.ok(!blocksPaymentMethodUpdateHandler.includes('var update ='));

  assert.ok(blocksPaymentMethodUpdateHandler.includes("const selectedInput = document.querySelector('input[name=\"radio-control-wc-payment-method-options\"]:checked');"));
  assert.ok(!blocksPaymentMethodUpdateHandler.includes('var selectedInput ='));

  assert.ok(blocksPaymentMethodUpdateHandler.includes('let b2bkingBlocksPaymentMethodUpdateSucceeded = false;'));
  assert.ok(!blocksPaymentMethodUpdateHandler.includes('var b2bkingBlocksPaymentMethodUpdateSucceeded = false;'));
  assert.ok(blocksPaymentMethodUpdateHandler.includes('b2bkingBlocksPaymentMethodUpdateSucceeded = true;'));
  assert.ok(blocksPaymentMethodUpdateHandler.includes('if (b2bkingBlocksPaymentMethodUpdateSucceeded &&'));

  assert.ok(blocksPaymentMethodUpdateHandler.includes('const paymentMethodInput = event.target;'));
  assert.ok(!blocksPaymentMethodUpdateHandler.includes('var paymentMethodInput = event.target;'));
  assert.ok(blocksPaymentMethodUpdateHandler.includes('paymentMethod: String(paymentMethodInput.value || \'\'),'));
  assert.ok(blocksPaymentMethodUpdateHandler.includes('b2bking_send_pending_blocks_payment_method_update();'));
});


test('order-pay refresh keeps changing payment method values mutable', () => {
  assert.ok(orderPayRefreshMethodsHandler.includes("let paymentMethod = $('input[name=\"payment_method\"]:checked').val();"));
  assert.ok(orderPayRefreshMethodsHandler.includes("paymentMethod = b2bking_display_settings.paymentmethod;"));
  assert.ok(!orderPayRefreshMethodsHandler.includes("var paymentMethod = $('input[name=\"payment_method\"]:checked').val();"));

  assert.ok(orderPayRefreshMethodsHandler.includes('let paymentMethodTitle ='));
  assert.ok(orderPayRefreshMethodsHandler.includes('paymentMethodTitle ='));
  assert.ok(!orderPayRefreshMethodsHandler.includes('var paymentMethodTitle ='));
  assert.ok(orderPayRefreshMethodsHandler.includes('payment_method: paymentMethod,'));
  assert.ok(orderPayRefreshMethodsHandler.includes('payment_method_title: paymentMethodTitle,'));
});


test('classic bulk-order quantity normalizer handles any and off-grid step constraints', () => {
  for (const declaration of [
    'const input = event.target instanceof Element ? event.target : null;',
    "const parsedMin = Number.parseFloat(input.getAttribute('min'));",
    'const min = Number.isFinite(parsedMin) ? parsedMin : 0;',
    "const parsedMax = Number.parseFloat(input.getAttribute('max'));",
    'const max = Number.isFinite(parsedMax) ? Math.max(min, parsedMax) : Infinity;',
    "const stepAttribute = input.getAttribute('step');",
    "let step = stepAttribute === 'any' ? 0 : Number.parseFloat(stepAttribute);",
    'let value = Number.parseFloat(input.value);',
    'const maxAligned = Math.floor((max - min) / step + 1e-8) * step + min;'
  ]) {
    assert.ok(classicBulkOrderQuantityNormalizer.includes(declaration));
  }
  for (const name of ['input', 'parsedMin', 'min', 'parsedMax', 'max', 'stepAttribute']) {
    assert.ok(!classicBulkOrderQuantityNormalizer.includes('var ' + name + ' ='));
  }
  assert.ok(!classicBulkOrderQuantityNormalizer.includes('var step ='));
  assert.ok(!classicBulkOrderQuantityNormalizer.includes('var value ='));
  assert.ok(classicBulkOrderQuantityNormalizer.includes('if (stepAttribute !== \'any\' && (!Number.isFinite(step) || step <= 0))'));
  assert.ok(classicBulkOrderQuantityNormalizer.includes('value = Math.round((value - min) / step) * step + min;'));
  assert.ok(classicBulkOrderQuantityNormalizer.includes('value = Math.min(value, maxAligned);'));
  assert.ok(classicBulkOrderQuantityNormalizer.includes('input.value = Number(Math.max(min, Math.min(value, max)).toFixed(8));'));
});


test('Indigo bulk-order image preview uses immutable DOM and geometry snapshots', () => {
  for (const declaration of [
    "const image = event.target.closest('.b2bking_bulkorder_indigo_product_container .b2bking_bulkorder_indigo_image');",
    "const container = image.closest('.b2bking_bulkorder_indigo_product_container');",
    "const preview = container ? container.querySelector('.b2bking_image_preview') : null;",
    "const imageSource = image.getAttribute('src');",
    'const bounds = container.getBoundingClientRect();'
  ]) {
    assert.ok(indigoImageMousemoveHandler.includes(declaration));
  }
  for (const name of ['image', 'container', 'preview', 'imageSource', 'bounds']) {
    assert.ok(!indigoImageMousemoveHandler.includes('var ' + name + ' ='));
  }
  assert.ok(indigoImageMousemoveHandler.includes("imageSource.replace('-150x150', '')"));
  assert.ok(indigoImageMousemoveHandler.includes('(event.clientX - bounds.left + 20)'));
  assert.ok(indigoImageMousemoveHandler.includes('(event.clientY - bounds.top + 20)'));
});


test('Indigo bulk-order image preview mouseleave uses immutable DOM references', () => {
  assert.ok(indigoImageMouseleaveHandler.includes("const container = event.target.closest('.b2bking_bulkorder_indigo_product_container');"));
  assert.ok(indigoImageMouseleaveHandler.includes("const preview = container ? container.querySelector('.b2bking_image_preview') : null;"));
  assert.ok(!indigoImageMouseleaveHandler.includes('var container ='));
  assert.ok(!indigoImageMouseleaveHandler.includes('var preview ='));
  assert.ok(indigoImageMouseleaveHandler.includes("if (preview) preview.style.display = 'none';"));
  assert.ok(indigoImageMouseleaveHandler.includes('}, true);'));
});


test('bulk variation visibility helper scopes selected attributes and row state', () => {
  assert.ok(bulkVariationVisibilityHelper.includes('const selectedAttributes = {};'));
  assert.ok(bulkVariationVisibilityHelper.includes('let visibleVariations = 0;'));
  assert.ok(bulkVariationVisibilityHelper.includes("document.querySelectorAll('.variations select').forEach(function(select) {"));
  assert.ok(bulkVariationVisibilityHelper.includes('const attributeName = select.id;'));
  assert.ok(bulkVariationVisibilityHelper.includes('let selectedValue = select.value;'));
  assert.ok(bulkVariationVisibilityHelper.includes("document.querySelectorAll('.b2bking_bulkorder_form_container_content_line').forEach(function(row) {"));
  assert.ok(bulkVariationVisibilityHelper.includes('if (!row.classList.contains(attributeClass) && !row.classList.contains(anyClass))'));
  for (const name of ['selectedAttributes', '$row', 'attributeName']) {
    assert.ok(!bulkVariationVisibilityHelper.includes('var ' + name + ' ='));
  }
  assert.ok(!bulkVariationVisibilityHelper.includes('var visibleVariations ='));
  assert.ok(!bulkVariationVisibilityHelper.includes('var selectedValue ='));
  assert.ok(bulkVariationVisibilityHelper.includes(`selectedValue = selectedValue.replace('"', 'in');`));
  assert.ok(bulkVariationVisibilityHelper.includes('selectedAttributes[attributeName] = selectedValue;'));
  assert.ok(bulkVariationVisibilityHelper.includes('visibleVariations++;'));
  assert.ok(bulkVariationVisibilityHelper.includes("showRow = false;"));
  assert.ok(bulkVariationVisibilityHelper.includes("const checkbox = row.querySelector('.b2bking_cream_select_checkbox');"));
  assert.ok(bulkVariationVisibilityHelper.includes('if (checkbox && checkbox.checked) {'));
  assert.ok(bulkVariationVisibilityHelper.includes("checkbox.dispatchEvent(new Event('input', {bubbles: true}));"));
  assert.equal(bulkVariationVisibilityHelper.includes("prop('checked', false).trigger('input')"), false);

  assert.ok(bulkVariationVisibilityHelper.includes('let showRow = true;'));
  assert.ok(bulkVariationVisibilityHelper.includes('showRow = false;'));
  assert.ok(!bulkVariationVisibilityHelper.includes('var showRow = true;'));

  assert.ok(bulkVariationVisibilityHelper.includes("const attributeClass = attribute + '_' + value;"));
  assert.ok(bulkVariationVisibilityHelper.includes("const anyClass = attribute + '_any';"));
  assert.ok(!bulkVariationVisibilityHelper.includes('var attributeClass ='));
  assert.ok(!bulkVariationVisibilityHelper.includes('var anyClass ='));
  assert.ok(bulkVariationVisibilityHelper.includes("container.classList.add('b2bking_visible_variations_count_' + visibleVariations);"));
});


test('payment method refresh and Blocks queue state remains mutable with let', () => {
  for (const declaration of [
    'let b2bkingOrderPayRefreshGeneration = 0;',
    'let b2bkingBlocksPaymentMethodUpdateGeneration = 0;',
    'let b2bkingBlocksPaymentMethodUpdateInFlight = false;',
    'let b2bkingBlocksPaymentMethodUpdatePending = null;'
  ]) {
    assert.ok(source.includes(declaration));
  }
  for (const name of [
    'b2bkingOrderPayRefreshGeneration',
    'b2bkingBlocksPaymentMethodUpdateGeneration',
    'b2bkingBlocksPaymentMethodUpdateInFlight',
    'b2bkingBlocksPaymentMethodUpdatePending'
  ]) {
    assert.ok(!source.includes('var ' + name + ' ='));
  }
  assert.ok(source.includes('b2bkingOrderPayRefreshGeneration += 1') || source.includes('++b2bkingOrderPayRefreshGeneration'));
  assert.ok(paymentMethodSharedState.includes('b2bkingBlocksPaymentMethodUpdatePending = null;'));
  assert.ok(blocksPaymentMethodUpdateHandler.includes('b2bkingBlocksPaymentMethodUpdateInFlight = true;'));
  assert.ok(blocksPaymentMethodUpdateHandler.includes('b2bkingBlocksPaymentMethodUpdateGeneration += 1;'));
});


test('Cream filter panel toggle uses immutable DOM and mode snapshots', () => {
  for (const declaration of [
    'const mainContainer = button.parentElement && button.parentElement.parentElement && button.parentElement.parentElement.parentElement;',
    "const content = mainContainer.querySelector('.b2bking_bulkorder_form_cream_main_container');",
    "const isOpen = content.classList.contains('b2bking_filters_open');",
    "const isAttributes = type === 'attributes';",
    "const iconSelector = isAttributes ? '#b2bking_bulkorder_cream_filter_icon_attributes img' : '#b2bking_bulkorder_cream_filter_icon img';"
  ]) {
    assert.ok(creamFilterPanelToggleHelper.includes(declaration));
  }
  for (const name of ['mainContainer', 'content', 'isOpen', 'isAttributes', 'iconSelector']) {
    assert.ok(!creamFilterPanelToggleHelper.includes('var ' + name + ' ='));
  }
  assert.ok(creamFilterPanelToggleHelper.includes("content.classList.contains('b2bking_filters_open')"));
  assert.ok(creamFilterPanelToggleHelper.includes("element.classList.toggle('b2bking_filters_open', !isOpen);"));
  assert.ok(creamFilterPanelToggleHelper.includes("element.classList.toggle('b2bking_filters_closed', isOpen);"));
  assert.ok(creamFilterPanelToggleHelper.includes("first.style.display = isAttributes ? 'none' : '';"));
  assert.ok(creamFilterPanelToggleHelper.includes("second.style.display = isAttributes ? '' : 'none';"));

  for (const declaration of [
    "const buttonSelector = isAttributes ? '.b2bking_orderform_attributes' : '.b2bking_orderform_filters';",
    'const icon = mainContainer.querySelector(iconSelector);',
    'const panelButton = mainContainer.querySelector(buttonSelector);',
    "const first = mainContainer.querySelector('.b2bking_bulkorder_form_container_cream_filters_content_first');",
    "const second = mainContainer.querySelector('.b2bking_bulkorder_form_container_cream_filters_content_second');"
  ]) {
    assert.ok(creamFilterPanelToggleHelper.includes(declaration));
  }
  for (const name of ['buttonSelector', 'icon', 'panelButton', 'first', 'second']) {
    assert.ok(!creamFilterPanelToggleHelper.includes('var ' + name + ' ='));
  }
  assert.ok(creamFilterPanelToggleHelper.includes("icon.setAttribute('src'"));
  assert.ok(creamFilterPanelToggleHelper.includes("panelButton.style.background ="));
});


test('Cream filters click handler uses immutable button and container snapshots', () => {
  for (const declaration of [
    "const button = event.target.closest('.b2bking_orderform_filters');",
    'const mainContainer = button.parentElement && button.parentElement.parentElement && button.parentElement.parentElement.parentElement;',
    "const attributesIcon = mainContainer && mainContainer.querySelector('#b2bking_bulkorder_cream_filter_icon_attributes img');",
    "const attributesButton = mainContainer.querySelector('.b2bking_orderform_attributes');"
  ]) {
    assert.ok(creamFiltersClickHandler.includes(declaration));
  }
  for (const name of ['button', 'mainContainer', 'attributesIcon', 'attributesButton']) {
    assert.ok(!creamFiltersClickHandler.includes('var ' + name + ' ='));
  }
  assert.ok(creamFiltersClickHandler.includes("attributesIcon.getAttribute('src') === b2bking_display_settings.filters_close"));
  assert.ok(creamFiltersClickHandler.includes("toggleCreamFilterPanel(attributesButton, 'attributes');"));
  assert.ok(creamFiltersClickHandler.includes("toggleCreamFilterPanel(button, 'filters');"));
});


test('Cream attributes click handler uses immutable button and container snapshots', () => {
  for (const declaration of [
    "const button = event.target.closest('.b2bking_orderform_attributes');",
    'const mainContainer = button.parentElement && button.parentElement.parentElement && button.parentElement.parentElement.parentElement;',
    "const filtersIcon = mainContainer && mainContainer.querySelector('#b2bking_bulkorder_cream_filter_icon img');",
    "const filtersButton = mainContainer.querySelector('.b2bking_orderform_filters');"
  ]) {
    assert.ok(creamAttributesClickHandler.includes(declaration));
  }
  for (const name of ['button', 'mainContainer', 'filtersIcon', 'filtersButton']) {
    assert.ok(!creamAttributesClickHandler.includes('var ' + name + ' ='));
  }
  assert.ok(creamAttributesClickHandler.includes("filtersIcon.getAttribute('src') === b2bking_display_settings.filters_close"));
  assert.ok(creamAttributesClickHandler.includes("toggleCreamFilterPanel(filtersButton, 'filters');"));
  assert.ok(creamAttributesClickHandler.includes("toggleCreamFilterPanel(button, 'attributes');"));
});


test('tiered pricing quantity listeners use immutable event and threshold snapshots', () => {
  for (const declaration of [
    "const field = event.target.closest('input[name=\"quantity\"]');",
    "const inputField = event.target.closest('input[name=\"quantity\"]');",
    "const selectField = event.target.closest('select[name=\"quantity\"]');",
    'const useLowestQuantity = parseInt(b2bking_display_settings.tiered_table_use_lowest_quantity, 10) === 1;',
    "const upperValueText = values.length === 2 ? values[1].trim() : '';"
  ]) {
    assert.ok(tieredQuantityInputHandlers.includes(declaration));
  }
  for (const name of ['field', 'inputField', 'selectField', 'useLowestQuantity', 'upperValueText']) {
    assert.ok(!tieredQuantityInputHandlers.includes('var ' + name + ' ='));
  }
  assert.ok(tieredQuantityInputHandlers.includes('setHoverColorTable(field.value);'));
  assert.ok(tieredQuantityInputHandlers.includes('setHoverColorTable((inputField || selectField).value);'));
  assert.ok(tieredQuantityInputHandlers.includes("upperValueText.charAt(0) === '<'"));
});


test('Cream multiselect counts and totals are scoped to the active bulk-order form', () => {
  for (const helper of [creamActiveItemsCountHelper, creamActiveItemsTotalHelper]) {
    assert.ok(helper.includes('const scope = bulkOrderScope || document;'));
    assert.ok(helper.includes("scope.querySelectorAll('.b2bking_cream_select_checkbox').forEach(function(checkbox) {"));
    assert.equal(helper.includes("jQuery('.b2bking_cream_select_checkbox')"), false);
    assert.ok(helper.includes('let total = 0;'));
    assert.ok(!helper.includes('var total = 0;'));
  }
  assert.ok(creamActiveItemsCountHelper.includes('const scope = bulkOrderScope || document;'));
  assert.ok(creamActiveItemsCountHelper.includes("scope.querySelectorAll('.b2bking_cream_select_checkbox').forEach(function(checkbox) {"));
  assert.ok(creamActiveItemsCountHelper.includes('const quantity = Number.parseFloat('));
  assert.ok(creamActiveItemsCountHelper.includes('Number.isFinite(quantity) && quantity > 0'));
  assert.ok(creamActiveItemsCountHelper.includes('total += quantity;'));
  assert.equal(creamActiveItemsCountHelper.includes('function get_cream_active_items_total'), false);
  assert.ok(creamQuantityInputHandler.includes('const value = Number.parseFloat(quantityField.value);'));
  assert.ok(creamQuantityInputHandler.includes('selectCheckbox.checked = Number.isFinite(value) && value > 0;'));
  assert.ok(creamQuantityInputHandler.includes("selectCheckbox.dispatchEvent(new Event('input', {bubbles:true}));"));
  assert.ok(creamQuantityInputHandler.includes('activate_multiselect(bulkOrderScope);'));
  assert.ok(creamQuantityInputHandler.includes('if (line_has_sumup_variations(quantityLine)){'));
  assert.ok(creamQuantityInputHandler.includes('calculateBulkOrderTotals();'));
  assert.ok(creamActiveItemsTotalHelper.includes('const qty = Number.parseFloat('));
  assert.ok(creamActiveItemsTotalHelper.includes('Number.isFinite(qty) && qty > 0 && Number.isFinite(subtotal)'));
  assert.ok(creamActiveItemsTotalHelper.includes('const subtotal = Number.parseFloat('));
  assert.ok(creamActiveItemsTotalHelper.includes('qty > 0 && Number.isFinite(subtotal)'));
  assert.ok(creamActiveItemsTotalHelper.includes('total += subtotal;'));

  const activation = source.split('function activate_multiselect(bulkOrderScope){')[1].split('function set_cream_bottom_totals(bulkOrderScope)')[0];
  for (const declaration of [
    "const activeButton = scope.querySelector('#b2bking_cream_add_selected');",
    "const autoAddToggle = scope.querySelector('.b2bking_auto_add_to_cart');",
    "const activeItemsLabel = scope.querySelector('.b2bking_cream_add_selected_number');",
    "const viewCartButton = scope.querySelector('#b2bking_cream_view_cart');",
    'const activenr = get_cream_active_items_nr(scope);',
    'checkButtonVisibility(scope);',
    'get_cream_active_items_total(scope)'
  ]) assert.ok(activation.includes(declaration), declaration);
  assert.equal(activation.includes("jQuery('#b2bking_cream_add_selected"), false);
  assert.equal(activation.includes("jQuery('.b2bking_cream_add_selected_number')"), false);

  const bottomTotals = source.split('function set_cream_bottom_totals(bulkOrderScope)')[1].split("document.body.addEventListener('click', function(event){")[0];
  assert.ok(bottomTotals.includes("scope.querySelector('.b2bking_bulkorder_bottom_total_value')"));
  assert.ok(bottomTotals.includes("bottomTotal.classList.toggle('inactive', !(total > 0))"));
});


test('Cream cart-icon counts read from the active form and synchronize all form indicators', () => {
  assert.ok(creamCartIconCounterHelpers.includes("bulkOrderScope.querySelector('[id=\"b2bking_bulkorder_cream_filter_cart_text\"]')"));
  assert.ok(creamCartIconCounterHelpers.includes("document.querySelectorAll('[id=\"b2bking_bulkorder_cream_filter_cart_text\"]')"));
  assert.ok(creamCartIconCounterHelpers.includes('Number.isFinite(value) ? value : 0'));
  assert.ok(creamCartIconCounterHelpers.includes('counter.textContent = String(value);'));

  const multiAdd = source
    .split('function orderformaddmultiple(additions, addSelectedButton){')[1]
    .split('// add to cart button')[0];
  assert.ok(multiAdd.includes('get_cream_cart_icon_count(addSelectedScope)'));
  assert.ok(multiAdd.includes('set_cream_cart_icon_count(newcurrentqtycorner)'));
  assert.equal(multiAdd.includes("$('#b2bking_bulkorder_cream_filter_cart_text')"), false);

  const singleAdd = source
    .split('function orderformadd(datavar, thisbutton, qty, qtyaddable){')[1]
    .split('// cream order form go cart')[0];
  assert.ok(singleAdd.includes('const buttonElement = thisbutton && thisbutton[0] ? thisbutton[0] : thisbutton;'));
  assert.ok(singleAdd.includes("buttonElement.closest('.b2bking_bulkorder_container_final')"));
  assert.ok(singleAdd.includes('get_cream_cart_icon_count(creamBulkOrderScope)'));
  assert.ok(singleAdd.includes('set_cream_cart_icon_count(newcurrentqtycorner)'));
  assert.equal(singleAdd.includes("$('#b2bking_bulkorder_cream_filter_cart_text')"), false);
});


test('Cream View Cart close hides only the button in the clicked form', () => {
  const closeHandler = source
    .split("const closeButton = event.target.closest('.b2bking_cream_view_cart_close');")[1]
    .split('event.stopPropagation();')[0];

  assert.ok(closeHandler.includes("closeButton.closest('#b2bking_cream_view_cart')"));
  assert.ok(closeHandler.includes("viewCartButton.classList.add('hidden')"));
  assert.equal(closeHandler.includes("document.querySelectorAll('#b2bking_cream_view_cart')"), false);
});


test('public DataTables enqueue is scoped to purchase-lists surfaces by default', () => {
  const enqueueBlock = publicPhpSource
    .split('// only load for B2B users')[1]
    .split('// if offers shortcode is used')[0];

  assert.ok(enqueueBlock.includes("get_option('b2bking_purchaselists_endpoint_setting', 'purchase-lists')"));
  assert.ok(enqueueBlock.includes('is_account_page() && is_wc_endpoint_url($purchase_lists_endpoint)'));
  assert.ok(enqueueBlock.includes("has_shortcode($queried_object->post_content, 'b2bking_purchaselists')"));
  assert.ok(enqueueBlock.includes("apply_filters('b2bking_load_datatables', $should_load_datatables)"));
  assert.equal(enqueueBlock.includes("apply_filters('b2bking_load_datatables', true)"), false);
});


test('bulk-order bottom total fallback updates matching elements with native DOM', () => {
  const fallback = source.split("} else if (!currentBulkOrderForm){")[1].split("\n\t\t\t\t}")[0];
  assert.ok(fallback.includes("document.querySelectorAll('.b2bking_bulkorder_form_container_bottom_total .woocommerce-Price-amount')"));
  assert.ok(fallback.includes('element.textContent = b2bking_display_settings.currency_symbol+total;'));
  assert.equal(fallback.includes("$('.b2bking_bulkorder_form_container_bottom_total .woocommerce-Price-amount').text("), false);
});


test('bulk-order quantity indicator unwraps the jQuery button before native DOM updates', () => {
  assert.ok(creamBulkOrderQuantityIndicator.includes('const buttonElement = thisbutton && thisbutton[0] ? thisbutton[0] : thisbutton;'));
  assert.ok(creamBulkOrderQuantityIndicator.includes('if (!buttonElement) {'));
  assert.ok(creamBulkOrderQuantityIndicator.includes("buttonElement.classList.remove('b2bking_low_in_stock', 'b2bking_none_in_stock')"));
  assert.ok(creamBulkOrderQuantityIndicator.includes('const productRow = buttonElement.parentElement.parentElement.parentElement;'));
  assert.ok(creamBulkOrderQuantityIndicator.includes("productRow.querySelector('.b2bking_cream_product_nr_icon')"));
  assert.ok(creamBulkOrderQuantityIndicator.includes('productQuantityIcon.textContent = newqty;'));
  assert.ok(creamBulkOrderQuantityIndicator.includes("productQuantityIcon.classList.remove('b2bking_cream_product_nr_icon_hidden')"));
});
