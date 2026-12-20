'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const repositoryRoot = path.resolve(__dirname, '../..');
const dynamicEditor = fs.readFileSync(
  path.join(repositoryRoot, 'modules/dynamic-rules/admin/assets/js/dynamic-rule-pro-editor.js'),
  'utf8'
);
const groupEditor = fs.readFileSync(
  path.join(repositoryRoot, 'modules/group-rules/admin/assets/js/group-rule-pro-editor.js'),
  'utf8'
);

test('Dynamic Rules editor keeps its root and AbortControllers across script evaluation', () => {
  for (const name of [
    'b2bkingDynamicRuleEditorRoot',
    'b2bkingDynamicRuleSearchEventController',
    'b2bkingDynamicRuleCardEventController',
    'b2bkingDynamicRulePriceTierEventController',
    'b2bkingDynamicRuleInfoTableEventController',
    'b2bkingRuleEditorEventController',
    'b2bkingCustomRuleTypeDropdownController',
    'b2bkingDynamicRuleContentRemoveController',
    'b2bkingDynamicRuleGoldBorderEventController'
  ]) {
    const pattern = new RegExp('var ' + name + ' = window\\.' + name + ' \\|\\| null;');
    assert.match(dynamicEditor, pattern, 'The ' + name + ' reference must survive a second script evaluation');
  }
});

test('Dynamic Rules fallback timer is replaced rather than duplicated', () => {
  assert.match(dynamicEditor, /if \(window\.b2bkingDynamicRuleEditorFallbackTimer\) \{[\s\S]*?clearTimeout\(window\.b2bkingDynamicRuleEditorFallbackTimer\)/);
  assert.match(dynamicEditor, /window\.b2bkingDynamicRuleEditorFallbackTimer = setTimeout/);
  assert.match(dynamicEditor, /window\.b2bkingDynamicRuleEditorFallbackTimer = null;/);
});

test('Dynamic Rules Select2 change handlers remove only their own namespace', () => {
  const unnamespacedOff = dynamicEditor.match(/\.off\(['"]change['"]\)/g) || [];
  assert.equal(unnamespacedOff.length, 0, 'No Select2 field may use an unnamespaced off(change)');
  assert.equal(
    (dynamicEditor.match(/\.off\(['"]change\.b2bkingDynamicRuleEditor['"]\)\.on\(['"]change\.b2bkingDynamicRuleEditor['"]/g) || []).length,
    4,
    'All four change handlers must use their dedicated namespace'
  );
});

test('Group Rules editor keeps controllers, generation and pending timers across script evaluation', () => {
  for (const name of [
    'b2bkingGroupRuleEditorRoot',
    'b2bkingGroupRuleEditorEventController',
    'b2bkingGroupRuleGoldBorderEventController',
    'b2bkingGroupRuleEditorSubmittingForm',
    'b2bkingGroupRuleEditorRuleNameTimeout',
    'b2bkingGroupRuleEditorRollingDaysTimeout',
    'b2bkingGroupRuleEditorThresholdTimeout',
    'b2bkingGroupRuleEditorRestoreButtonTimeout',
    'b2bkingGroupRuleEditorNotificationTimeout'
  ]) {
    const pattern = new RegExp('var ' + name + ' = window\\.' + name + ' \\|\\| null;');
    assert.match(groupEditor, pattern, 'The ' + name + ' reference must survive a second script evaluation');
  }

  assert.match(
    groupEditor,
    /var b2bkingGroupRuleEditorGeneration = window\.b2bkingGroupRuleEditorGeneration \|\| 0;/
  );
  assert.equal(
    (groupEditor.match(/var b2bkingGroupRuleGoldBorderEventController\s*=/g) || []).length,
    1,
    'Gold-border controller must not be reset by a second declaration later in the file'
  );
});


test('Dynamic Rules save callbacks are invalidated when AJAX navigation leaves the editor', () => {
  assert.match(
    dynamicEditor,
    /var b2bkingDynamicRuleEditorGeneration = window\.b2bkingDynamicRuleEditorGeneration \|\| 0;/
  );
  assert.match(
    dynamicEditor,
    /function isDynamicRuleEditorRequestCurrent\(generation\)[\s\S]*?generation === b2bkingDynamicRuleEditorGeneration[\s\S]*?b2bkingDynamicRuleEditorRoot\.isConnected/
  );

  const cleanupStart = dynamicEditor.indexOf('function cleanupRuleIndividualEditor()');
  const cleanupEnd = dynamicEditor.indexOf('\n}\n', cleanupStart);
  assert.notEqual(cleanupStart, -1);
  assert.notEqual(cleanupEnd, -1);
  const cleanup = dynamicEditor.slice(cleanupStart, cleanupEnd);
  assert.match(cleanup, /b2bkingDynamicRuleEditorGeneration\+\+/);
  assert.match(cleanup, /window\.b2bkingDynamicRuleEditorSubmitting = false/);
  assert.match(cleanup, /clearTimeout\(b2bkingDynamicRuleEditorRestoreButtonTimeout\)/);

  assert.match(dynamicEditor, /const editorGeneration = b2bkingDynamicRuleEditorGeneration;/);
  assert.equal(
    (dynamicEditor.match(/if \(!isDynamicRuleEditorRequestCurrent\(editorGeneration\)\)/g) || []).length,
    3,
    'Success, error and complete callbacks must all ignore a departed editor generation'
  );
  assert.match(dynamicEditor, /b2bkingDynamicRuleEditorRestoreButtonTimeout = setTimeout/);
  assert.match(dynamicEditor, /window\.b2bkingDynamicRuleEditorRestoreButtonTimeout = b2bkingDynamicRuleEditorRestoreButtonTimeout;/);
  assert.match(dynamicEditor, /if \(isDynamicRuleEditorRequestCurrent\(editorGeneration\)\) \{\s*restoreButtonState\(\)/);
});


test('Dynamic Rules editor timers and card-number animation frames are owned by the current page generation', () => {
  assert.match(dynamicEditor, /var b2bkingDynamicRuleEditorTimeouts = window\.b2bkingDynamicRuleEditorTimeouts \|\| \[\];/);
  assert.match(dynamicEditor, /function scheduleDynamicRuleEditorTimeout\(callback, delay\)[\s\S]*?const generation = b2bkingDynamicRuleEditorGeneration[\s\S]*?const timerId = window\.setTimeout[\s\S]*?isDynamicRuleEditorRequestCurrent\(generation\)/);
  assert.match(dynamicEditor, /function clearDynamicRuleEditorTimeouts\(\)[\s\S]*?while \(b2bkingDynamicRuleEditorTimeouts\.length\)[\s\S]*?window\.clearTimeout/);
  assert.match(dynamicEditor, /function removeDynamicRuleEditorTimeoutId\(timerId\)[\s\S]*?const timeoutIndex = b2bkingDynamicRuleEditorTimeouts\.indexOf\(timerId\)[\s\S]*?const previewIndex = previewRefreshFallbackTimers\.indexOf\(timerId\)/);
  assert.match(dynamicEditor, /function isRuleIndividualEditorInitialized\(root\)[\s\S]*?const hasRuleTypeSelect = !!root\.querySelector/);
  assert.match(dynamicEditor, /function cleanupRuleIndividualEditor\(\)[\s\S]*?clearDynamicRuleEditorTimeouts\(\)/);
  assert.match(dynamicEditor, /cancelAnimationFrame\(b2bkingDynamicRuleEditorCardNumbersFrameOne\)/);
  assert.match(dynamicEditor, /cancelAnimationFrame\(b2bkingDynamicRuleEditorCardNumbersFrameTwo\)/);
  assert.match(dynamicEditor, /if \(!isDynamicRuleEditorRequestCurrent\(generation\)\) \{\s*return;/);
  assert.equal(
    (dynamicEditor.match(/(^|\s)setTimeout\(/gm) || []).length,
    2,
    'Only the global editor fallback and explicitly tracked save-button restore may use raw setTimeout'
  );
});


test('Dynamic Rules initializer uses const for immutable page and tax snapshots', () => {
  assert.match(dynamicEditor, /window\.b2bkingDynamicRuleEditorFallbackTimer = setTimeout\(function\(\) \{[\s\S]*?const ruleType = jQuery\('#b2bking_rule_select_what_pro'\)\.val\(\);/);
  assert.match(dynamicEditor, /function initRuleIndividualEditor\(\)[\s\S]*?const editorRoot = document\.querySelector\('\.b2bking-rule-builder'\);/);
  assert.match(dynamicEditor, /function initializeFormState\(\)[\s\S]*?const showtaxValue = jQuery\('#b2bking_rule_showtax_pro'\)\.val\(\)[\s\S]*?const taxShippingValue = jQuery\('#b2bking_rule_tax_shipping_pro'\)\.val\(\)/);
  assert.match(dynamicEditor, /function showHideRuleTypeDescription\(\)[\s\S]*?const \$description = jQuery\('#b2bking_rule_type_description'\);/);
});


test('Dynamic Rules cleanup and type-description helpers use const snapshots', () => {
  assert.match(dynamicEditor, /function cleanupRuleIndividualEditor\(\)[\s\S]*?const controller = window\[controllerName\];/);
  assert.match(dynamicEditor, /function showHideRuleTypeDescription\(\)[\s\S]*?const ruleType = jQuery\('#b2bking_rule_select_what_pro'\)\.val\(\)[\s\S]*?const \$description = jQuery\('#b2bking_rule_type_description'\)[\s\S]*?const descriptions = \{[\s\S]*?const infoIcon =/);
});


test('Dynamic Rules delegated listeners and click handlers use const snapshots', () => {
  const bindEvents = dynamicEditor.slice(
    dynamicEditor.indexOf('function bindEditorEvents() {'),
    dynamicEditor.indexOf('function isCardVisible(cardId) {')
  );

  assert.ok(bindEvents.includes('const target = event.target instanceof Element ? event.target : null;'));
  assert.ok(bindEvents.includes('const matchedElement = target ? target.closest(selector) : null;'));
  assert.ok(bindEvents.includes("const appliesValue = jQuery(this).data('applies');"));
  assert.ok(bindEvents.includes("const quantityValue = jQuery(this).data('quantity-value');"));
  assert.ok(bindEvents.includes("const paymentMinmax = jQuery(this).data('payment-minmax');"));
  assert.doesNotMatch(bindEvents, /var (target|matchedElement|appliesValue|quantityValue|paymentMinmax) =/);
});


test('Dynamic Rules payment and country handlers use const configuration snapshots', () => {
  const bindEvents = dynamicEditor.slice(
    dynamicEditor.indexOf('function bindEditorEvents() {'),
    dynamicEditor.indexOf('function isCardVisible(cardId) {')
  );

  assert.ok(bindEvents.includes("const percentamount = jQuery(this).data('payment-percentamount');"));
  assert.ok(bindEvents.includes("const discountsurcharge = jQuery(this).data('payment-discountsurcharge');"));
  assert.ok(bindEvents.includes("const countriesSelectElement = jQuery('#b2bking_rule_countries_pro');"));
  assert.ok(bindEvents.includes('const euCountriesList = ['));
  assert.ok(bindEvents.includes("const showtaxValue = jQuery(this).val();"));
  assert.doesNotMatch(bindEvents, /var (percentamount|discountsurcharge|countriesSelectElement|euCountriesList|showtaxValue) =/);
});


test('Dynamic Rules change handlers use const for selected and tax values', () => {
  const bindEvents = dynamicEditor.slice(
    dynamicEditor.indexOf('function bindEditorEvents() {'),
    dynamicEditor.indexOf('function isCardVisible(cardId) {')
  );

  assert.equal((bindEvents.match(/const selectedValues = jQuery\(this\)\.val\(\);/g) || []).length, 3);
  assert.equal((bindEvents.match(/const taxShippingValue = jQuery\([^;]+\)\.val\(\);/g) || []).length, 2);
  assert.doesNotMatch(bindEvents, /var (selectedValues|taxShippingValue) =/);
});


test('Dynamic Rules EU country selection uses const for source and derived arrays', () => {
  const bindEvents = dynamicEditor.slice(
    dynamicEditor.indexOf('function bindEditorEvents() {'),
    dynamicEditor.indexOf('function isCardVisible(cardId) {')
  );
  const euStart = bindEvents.indexOf("addNativeEditorListener('click', '.b2bking-select-eu-countries'");
  const nonEuStart = bindEvents.indexOf("addNativeEditorListener('click', '.b2bking-select-non-eu-countries'", euStart);
  const euHandler = bindEvents.slice(euStart, nonEuStart);

  assert.ok(euHandler.includes('const currentValues = countriesSelectElement.val() || [];'));
  assert.ok(euHandler.includes("const allValues = countriesSelectElement.find('option').map(function()"));
  assert.ok(euHandler.includes('const nonEUValues = jQuery.grep(allValues, function(value)'));
  assert.ok(euHandler.includes('const newValues = euCountriesList.concat(nonEUValues);'));
  assert.doesNotMatch(euHandler, /var (currentValues|allValues|nonEUValues|newValues) =/);
  assert.ok(bindEvents.includes("const taxShippingContainer = jQuery('#tax-shipping-container');"));
});


test('Dynamic Rules non-EU country selection uses const for source and derived arrays', () => {
  const bindEvents = dynamicEditor.slice(
    dynamicEditor.indexOf('function bindEditorEvents() {'),
    dynamicEditor.indexOf('function isCardVisible(cardId) {')
  );
  const start = bindEvents.indexOf("addNativeEditorListener('click', '.b2bking-select-non-eu-countries'");
  const end = bindEvents.indexOf('// Requires change', start);
  const handler = bindEvents.slice(start, end);

  assert.ok(handler.includes('const currentValues = countriesSelectElement.val() || [];'));
  assert.ok(handler.includes("const allValues = countriesSelectElement.find('option').map(function()"));
  assert.ok(handler.includes('const euValues = jQuery.grep(currentValues, function(value)'));
  assert.ok(handler.includes('const nonEUValues = jQuery.grep(allValues, function(value)'));
  assert.ok(handler.includes('const newValues = euValues.concat(nonEUValues);'));
  assert.doesNotMatch(handler, /var (currentValues|allValues|euValues|nonEUValues|newValues) =/);
});


test('Dynamic Rules card and preview retry helpers use const for immutable snapshots', () => {
  const bindEvents = dynamicEditor.slice(
    dynamicEditor.indexOf("addNativeEditorListener('click', '.form-group.toggle-group'"),
    dynamicEditor.indexOf('function isCardVisible(cardId) {')
  );
  const cardVisibility = dynamicEditor.slice(
    dynamicEditor.indexOf('function isCardVisible(cardId) {'),
    dynamicEditor.indexOf('function refreshPreviewReliably(options) {')
  );
  const refresh = dynamicEditor.slice(
    dynamicEditor.indexOf('function refreshPreviewReliably(options) {'),
    dynamicEditor.indexOf('function scrollEditorToTop() {')
  );

  assert.ok(bindEvents.includes('const $checkbox = jQuery(this).find('));
  assert.ok(cardVisibility.includes('const $card = jQuery(cardId);'));
  assert.ok(refresh.includes('const attempts = Math.max(1, options.attempts || 3);'));
  assert.ok(refresh.includes('const delay = options.delay || 200;'));
  assert.ok(refresh.includes('const timeoutId = scheduleDynamicRuleEditorTimeout(function()'));
  assert.doesNotMatch(bindEvents, /var \$checkbox =/);
  assert.doesNotMatch(cardVisibility, /var \$card =/);
  assert.doesNotMatch(refresh, /var (attempts|delay|timeoutId) =/);
});


test('Dynamic Rules preview begins with immutable rule and card-selection snapshots', () => {
  const preview = dynamicEditor.slice(
    dynamicEditor.indexOf('function updateRulePreview() {'),
    dynamicEditor.indexOf('function saveRule() {')
  );

  assert.ok(preview.includes("const ruleName = jQuery('#b2bking_rule_name_pro').val();"));
  assert.ok(preview.includes("const ruleType = jQuery('#b2bking_rule_select_what_pro').val();"));
  assert.ok(preview.includes("const appliesTo = isCardVisible('#applies-to-card')"));
  assert.ok(preview.includes("const customerGroup = isCardVisible('#for-who-card')"));
  assert.ok(preview.includes("const howMuch = isCardVisible('#how-much-card')"));
  assert.doesNotMatch(preview, /var (ruleName|ruleType|appliesTo|customerGroup|howMuch) =/);
});


test('Dynamic Rules preview uses const for type labels and currency option snapshots', () => {
  const preview = dynamicEditor.slice(
    dynamicEditor.indexOf('function updateRulePreview() {'),
    dynamicEditor.indexOf('function saveRule() {')
  );

  assert.ok(preview.includes('const ruleTypeLabels = {'));
  assert.ok(preview.includes("const currencySelector = jQuery('#b2bking_rule_currency_pro');"));
  assert.ok(preview.includes('const selectedCurrencyValue = currencySelector.val();'));
  assert.ok(preview.includes(`const selectedOption = currencySelector.find('option[value="' + selectedCurrencyValue + '"]');`));
  assert.ok(preview.includes('const optionText = selectedOption.text();'));
  assert.doesNotMatch(preview, /var (ruleTypeLabels|currencySelector|selectedCurrencyValue|selectedOption|optionText) =/);
});


test('Dynamic Rules preview uses const for currency and item-name snapshots', () => {
  const preview = dynamicEditor.slice(
    dynamicEditor.indexOf('function updateRulePreview() {'),
    dynamicEditor.indexOf('function saveRule() {')
  );

  assert.ok(preview.includes("const currencyCode = optionText.split(' → ')[0].trim();"));
  assert.equal((preview.match(/const selectedItems = jQuery\('#b2bking_content_selector_pro'\)\.val\(\);/g) || []).length, 2);
  assert.equal((preview.match(/const itemNames = selectedItems\.map\(function\(itemId\)/g) || []).length, 2);
  assert.doesNotMatch(preview, /var (currencyCode|selectedItems|itemNames) =/);
});


test('Dynamic Rules preview uses const for audience, user and group identifiers', () => {
  const preview = dynamicEditor.slice(
    dynamicEditor.indexOf('function updateRulePreview() {'),
    dynamicEditor.indexOf('function saveRule() {')
  );

  assert.ok(preview.includes("const selectedAudiences = jQuery('.b2bking-pro-select-multiple-options').val();"));
  assert.ok(preview.includes("const audienceNames = selectedAudiences.map(function(audienceId)"));
  assert.ok(preview.includes("const selectedUsers = jQuery('#b2bking_specific_users_selector_pro').val();"));
  assert.ok(preview.includes("const userNames = selectedUsers.map(function(userId)"));
  assert.ok(preview.includes("const groupId = customerGroup.replace('group_', '');"));
  assert.doesNotMatch(preview, /var (selectedAudiences|audienceNames|selectedUsers|userNames|groupId) =/);
});


test('Dynamic Rules preview uses const for quantity, payment and tiered-price snapshots', () => {
  const preview = dynamicEditor.slice(
    dynamicEditor.indexOf('function updateRulePreview() {'),
    dynamicEditor.indexOf('function saveRule() {')
  );

  assert.ok(preview.includes("const quantityValue = jQuery('#b2bking_rule_quantity_value_pro').val();"));
  assert.ok(preview.includes("const percentAmount = jQuery('#b2bking_rule_paymentmethod_percentamount_pro').val();"));
  assert.ok(preview.includes('const prices = [];'));
  assert.ok(preview.includes("const priceInput = jQuery(this).find('.b2bking-price-tier-price').val();"));
  assert.ok(preview.includes("const priceValue = parseFloat(priceInput.toString().replace(/[^0-9.-]/g, ''));"));
  assert.doesNotMatch(preview, /var (quantityValue|percentAmount|prices|priceInput|priceValue) =/);
});


test('Dynamic Rules tiered-price preview uses const for numeric snapshots', () => {
  const preview = dynamicEditor.slice(
    dynamicEditor.indexOf('function updateRulePreview() {'),
    dynamicEditor.indexOf('function saveRule() {')
  );

  assert.ok(preview.includes('const minPrice = Math.min.apply(Math, prices);'));
  assert.ok(preview.includes('const maxPrice = Math.max.apply(Math, prices);'));
  assert.ok(preview.includes('const usePercentage = typeof b2bking_dynamic_rule_pro_editor'));
  assert.equal((preview.match(/const minFormatted = parseFloat\(minPrice\.toFixed\(2\)\);/g) || []).length, 2);
  assert.doesNotMatch(preview, /var (minPrice|maxPrice|usePercentage|minFormatted) =/);
});


test('Dynamic Rules payment preview uses const for method configuration snapshots', () => {
  const preview = dynamicEditor.slice(
    dynamicEditor.indexOf('function updateRulePreview() {'),
    dynamicEditor.indexOf('function saveRule() {')
  );

  assert.equal((preview.match(/const maxFormatted = parseFloat\(maxPrice\.toFixed\(2\)\);/g) || []).length, 2);
  assert.ok(preview.includes('const paymentShippingRuleTypes = ['));
  assert.ok(preview.includes("const paymentMethodSelector = jQuery('#b2bking_rule_paymentmethod_pro');"));
  assert.ok(preview.includes('const selectedPaymentMethodId = paymentMethodSelector.val();'));
  assert.doesNotMatch(preview, /var (maxFormatted|paymentShippingRuleTypes|paymentMethodSelector|selectedPaymentMethodId) =/);
});


test('Dynamic Rules payment and shipping preview use const for selected method snapshots', () => {
  const preview = dynamicEditor.slice(
    dynamicEditor.indexOf('function updateRulePreview() {'),
    dynamicEditor.indexOf('function saveRule() {')
  );

  assert.ok(preview.includes('const selectedPaymentOption = paymentMethodSelector.find('));
  assert.ok(preview.includes("const shippingMethodSelector = jQuery('#b2bking_rule_shippingmethod_pro');"));
  assert.ok(preview.includes('const selectedShippingMethodId = shippingMethodSelector.val();'));
  assert.ok(preview.includes('const selectedShippingOption = shippingMethodSelector.find('));
  assert.ok(preview.includes('const methodText = selectedShippingOption.text().trim();'));
  assert.doesNotMatch(preview, /var (selectedPaymentOption|shippingMethodSelector|selectedShippingMethodId|selectedShippingOption|methodText) =/);
});


test('Dynamic Rules preview uses const for method match, display flags and output fragments', () => {
  const preview = dynamicEditor.slice(
    dynamicEditor.indexOf('function updateRulePreview() {'),
    dynamicEditor.indexOf('function saveRule() {')
  );

  assert.ok(preview.includes('const methodNameMatch = methodText.match(/^([^(]+)/);'));
  assert.ok(preview.includes('const hasPaymentShippingMethod = paymentMethodName || shippingMethodName;'));
  assert.ok(preview.includes("const actualItems = appliesToText.replace(b2bking.drpro_all_products_except + ' ', '');"));
  assert.ok(preview.includes('const ruleTypeIcon = window.getRuleTypeIcon ? window.getRuleTypeIcon(ruleType) : getRuleTypeIcon(ruleType);'));
  assert.ok(preview.includes('const previewParts = [];'));
  assert.doesNotMatch(preview, /var (methodNameMatch|hasPaymentShippingMethod|actualItems|ruleTypeIcon|previewParts) =/);
});


test('Dynamic Rules preview uses const for selected option and group-name references', () => {
  const preview = dynamicEditor.slice(
    dynamicEditor.indexOf('function updateRulePreview() {'),
    dynamicEditor.indexOf('function saveRule() {')
  );

  assert.equal((preview.match(/const option = jQuery\(/g) || []).length, 4);
  assert.ok(preview.includes('const groupName = jQuery('));
  assert.doesNotMatch(preview, /var (option|groupName) =/);
});


test('Dynamic Rules save handler uses const for generation, payload and tiered-price snapshots', () => {
  const saveFunction = dynamicEditor.slice(
    dynamicEditor.indexOf('function saveRule() {'),
    dynamicEditor.indexOf('function clearCardError($field) {')
  );

  assert.ok(saveFunction.includes('const editorGeneration = b2bkingDynamicRuleEditorGeneration;'));
  assert.ok(saveFunction.includes('const formData = {'));
  assert.ok(saveFunction.includes('const priceTiersQuantity = [];'));
  assert.ok(saveFunction.includes('const priceTiersPrice = [];'));
  assert.ok(saveFunction.includes("const quantity = jQuery(this).find('.b2bking-price-tier-quantity').val();"));
  assert.doesNotMatch(saveFunction, /var (editorGeneration|formData|priceTiersQuantity|priceTiersPrice|quantity) =/);
});


test('Dynamic Rules save handler uses const for tiered-price and info-table row snapshots', () => {
  const saveFunction = dynamicEditor.slice(
    dynamicEditor.indexOf('function saveRule() {'),
    dynamicEditor.indexOf('function clearCardError($field) {')
  );

  assert.ok(saveFunction.includes("const price = jQuery(this).find('.b2bking-price-tier-price').val();"));
  assert.ok(saveFunction.includes('const infoTableRowsLabel = [];'));
  assert.ok(saveFunction.includes('const infoTableRowsText = [];'));
  assert.ok(saveFunction.includes("const label = jQuery(this).find('.b2bking-info-table-label').val();"));
  assert.ok(saveFunction.includes("const text = jQuery(this).find('.b2bking-info-table-text').val();"));
  assert.doesNotMatch(saveFunction, /var (price|infoTableRowsLabel|infoTableRowsText|label|text) =/);
});


test('Dynamic Rules save handler uses const for rule and button state snapshots', () => {
  const saveFunction = dynamicEditor.slice(
    dynamicEditor.indexOf('function saveRule() {'),
    dynamicEditor.indexOf('function clearCardError($field) {')
  );

  assert.match(saveFunction, /const ruleId = jQuery\('input\[name="rule_id"\]'\)\.val\(\);/);
  assert.ok(saveFunction.includes("const saveButton = jQuery('#b2bking_dynamic_rule_pro_editor_save');"));
  assert.ok(saveFunction.includes("const saveButtonTop = jQuery('#b2bking_dynamic_rule_pro_editor_save_top');"));
  assert.ok(saveFunction.includes('const loadingStartTime = Date.now();'));
  assert.match(saveFunction, /const isEditing = jQuery\('input\[name="rule_id"\]'\)\.val\(\) \? true : false;/);
  assert.doesNotMatch(saveFunction, /var (ruleId|saveButton|saveButtonTop|loadingStartTime|isEditing) =/);
});


test('Dynamic Rules save response uses const for new-rule and URL snapshots', () => {
  const saveFunction = dynamicEditor.slice(
    dynamicEditor.indexOf('function saveRule() {'),
    dynamicEditor.indexOf('function clearCardError($field) {')
  );

  assert.ok(saveFunction.includes('const wasNewRule = !ruleId && response.data && response.data.rule_id;'));
  assert.ok(saveFunction.includes('const newRuleId = response.data.rule_id;'));
  assert.ok(saveFunction.includes('const currentUrl = new URL(window.location.href);'));
  assert.ok(saveFunction.includes('const updateText = b2bking.drpro_update_rule;'));
  assert.ok(saveFunction.includes('const updatingText = b2bking.drpro_updating;'));
  assert.doesNotMatch(saveFunction, /var (wasNewRule|newRuleId|currentUrl|updateText|updatingText) =/);
});


test('Dynamic Rules save timing and validation DOM references use const', () => {
  const saveFunction = dynamicEditor.slice(
    dynamicEditor.indexOf('function saveRule() {'),
    dynamicEditor.indexOf('function clearCardError($field) {')
  );
  const clearCardError = dynamicEditor.slice(
    dynamicEditor.indexOf('function clearCardError($field) {'),
    dynamicEditor.indexOf('function validateDynamicRuleForm() {')
  );
  const validation = dynamicEditor.slice(dynamicEditor.indexOf('function validateDynamicRuleForm() {'));

  assert.ok(saveFunction.includes('const elapsedTime = Date.now() - loadingStartTime;'));
  assert.ok(saveFunction.includes('const minLoadingTime = 500;'));
  assert.ok(clearCardError.includes("const $card = $field.closest('.b2bking-card');"));
  assert.ok(validation.includes("const $card = $field.closest('.b2bking-card');"));
  assert.ok(validation.includes("const $cardHeader = $card.find('.card-header');"));
  assert.doesNotMatch(saveFunction, /var (elapsedTime|minLoadingTime) =/);
  assert.doesNotMatch(clearCardError, /var \$card =/);
  assert.doesNotMatch(validation, /var (\$card|\$cardHeader) =/);
});


test('Dynamic Rules validation helper uses const for field and rule-condition snapshots', () => {
  const validation = dynamicEditor.slice(
    dynamicEditor.indexOf('function validateDynamicRuleForm() {'),
    dynamicEditor.indexOf('function showMessageEditor(')
  );

  assert.ok(validation.includes('const $errorBadge = jQuery('));
  assert.ok(validation.includes("const $ruleName = jQuery('#b2bking_rule_name_pro');"));
  assert.ok(validation.includes("const $ruleTypeSelect = jQuery('#b2bking_rule_select_what_pro');"));
  assert.ok(validation.includes('const ruleType = $ruleTypeSelect.val();'));
  assert.ok(validation.includes('const requiresAppliesTo = ['));
  assert.doesNotMatch(validation, /var (\$errorBadge|\$ruleName|\$ruleTypeSelect|ruleType|requiresAppliesTo) =/);
});


test('Dynamic Rules validation uses const for applies-to, customer and quantity snapshots', () => {
  const validation = dynamicEditor.slice(
    dynamicEditor.indexOf('function validateDynamicRuleForm() {'),
    dynamicEditor.indexOf('function showMessageEditor(')
  );

  assert.ok(validation.includes("const $appliesTo = jQuery('#b2bking_rule_select_applies_pro');"));
  assert.ok(validation.includes("const $customerGroup = jQuery('#b2bking_rule_select_who_pro');"));
  assert.ok(validation.includes('const requiresHowMuch = ['));
  assert.ok(validation.includes("const $howMuch = jQuery('#b2bking_rule_select_howmuch_pro');"));
  assert.ok(validation.includes("const requiresQuantityValue = ['minimum_order', 'maximum_order'].indexOf(ruleType) !== -1;"));
  assert.doesNotMatch(validation, /var (\$appliesTo|\$customerGroup|requiresHowMuch|\$howMuch|requiresQuantityValue) =/);
});


test('Dynamic Rules currency and payment validation use const for condition and field snapshots', () => {
  const validation = dynamicEditor.slice(
    dynamicEditor.indexOf('function validateDynamicRuleForm() {'),
    dynamicEditor.indexOf('function showMessageEditor(')
  );

  assert.ok(validation.includes("const requiresCurrency = ['set_currency_symbol'].indexOf(ruleType) !== -1;"));
  assert.ok(validation.includes("const $currency = jQuery('#b2bking_rule_currency_pro');"));
  assert.ok(validation.includes("const requiresPaymentMethod = ['payment_method_minmax_order'].indexOf(ruleType) !== -1;"));
  assert.ok(validation.includes("const $paymentMethod = jQuery('#b2bking_rule_paymentmethod_pro');"));
  assert.ok(validation.includes("const $paymentMethodMinMax = jQuery('#b2bking_rule_paymentmethod_minmax_pro');"));
  assert.doesNotMatch(validation, /var (requiresCurrency|\$currency|requiresPaymentMethod|\$paymentMethod|\$paymentMethodMinMax) =/);
});


test('Dynamic Rules payment and shipping validation use const for field snapshots', () => {
  const validation = dynamicEditor.slice(
    dynamicEditor.indexOf('function validateDynamicRuleForm() {'),
    dynamicEditor.indexOf('function showMessageEditor(')
  );

  assert.ok(validation.includes("const requiresPaymentMethodOther = ['payment_method_discount', 'payment_method_restriction', 'rename_purchase_order'].indexOf(ruleType) !== -1;"));
  assert.ok(validation.includes("const $paymentMethodOther = jQuery('#b2bking_rule_paymentmethod_pro');"));
  assert.ok(validation.includes("const $paymentMethodPercentAmount = jQuery('#b2bking_rule_paymentmethod_percentamount_pro');"));
  assert.ok(validation.includes("const $paymentMethodDiscountSurcharge = jQuery('#b2bking_rule_paymentmethod_discountsurcharge_pro');"));
  assert.ok(validation.includes("const $shippingMethod = jQuery('#b2bking_rule_shippingmethod_pro');"));
  assert.doesNotMatch(validation, /var (requiresPaymentMethodOther|\$paymentMethodOther|\$paymentMethodPercentAmount|\$paymentMethodDiscountSurcharge|\$shippingMethod) =/);
});


test('Dynamic Rules country and tax validation use const for field snapshots', () => {
  const validation = dynamicEditor.slice(
    dynamicEditor.indexOf('function validateDynamicRuleForm() {'),
    dynamicEditor.indexOf('function showMessageEditor(')
  );

  assert.ok(validation.includes("const $paymentMethodName = jQuery('#b2bking_rule_paymentmethod_name_pro');"));
  assert.ok(validation.includes("const requiresCountries = ['tax_exemption_user', 'tax_exemption'].indexOf(ruleType) !== -1;"));
  assert.ok(validation.includes("const $countries = jQuery('#b2bking_rule_countries_pro');"));
  assert.ok(validation.includes("const requiresTaxName = ['add_tax_percentage', 'add_tax_amount'].indexOf(ruleType) !== -1;"));
  assert.ok(validation.includes("const $taxName = jQuery('#b2bking_rule_taxname_pro');"));
  assert.doesNotMatch(validation, /var (\$paymentMethodName|requiresCountries|\$countries|requiresTaxName|\$taxName) =/);
});


test('Dynamic Rules notification and card lifecycle use const for stable references', () => {
  const validation = dynamicEditor.slice(
    dynamicEditor.indexOf('function validateDynamicRuleForm() {'),
    dynamicEditor.indexOf('function showMessageEditor(')
  );
  const notification = dynamicEditor.slice(
    dynamicEditor.indexOf('function showSaveSuccessNotification() {'),
    dynamicEditor.indexOf('function updateCardNumbers() {')
  );
  const cardNumbers = dynamicEditor.slice(
    dynamicEditor.indexOf('function updateCardNumbers() {'),
    dynamicEditor.indexOf('function initializeCountriesSelect2(retryCount) {')
  );

  assert.ok(validation.includes("const showtaxValue = jQuery('#b2bking_rule_showtax_pro').val();"));
  assert.ok(validation.includes("const taxShippingValue = jQuery('#b2bking_rule_tax_shipping_pro').val();"));
  assert.ok(notification.includes("const header = jQuery('.b2bking_dynamic_rule_pro_editor_header');"));
  assert.ok(notification.includes('const notification = jQuery('));
  assert.ok(cardNumbers.includes('const generation = b2bkingDynamicRuleEditorGeneration;'));
  assert.doesNotMatch(validation, /var (showtaxValue|taxShippingValue) =/);
  assert.doesNotMatch(notification, /var (header|notification) =/);
  assert.doesNotMatch(cardNumbers, /var generation =/);
});


test('Dynamic Rules country initialization and card visibility use const for DOM snapshots', () => {
  const countryInitialization = dynamicEditor.slice(
    dynamicEditor.indexOf('function initializeCountriesSelect2(retryCount) {'),
    dynamicEditor.indexOf('function showHideDiscountOptions() {')
  );
  const visibility = dynamicEditor.slice(
    dynamicEditor.indexOf('function showHideDiscountOptions() {'),
    dynamicEditor.indexOf('function ', dynamicEditor.indexOf('function showHideDiscountOptions() {') + 10)
  );

  assert.ok(countryInitialization.includes("const $countriesSelect = jQuery('#b2bking_rule_countries_pro');"));
  assert.ok(countryInitialization.includes("const dataCountries = $countriesSelect.data('selected-countries')"));
  assert.ok(visibility.includes("const ruleType = jQuery('#b2bking_rule_select_what_pro').val();"));
  assert.ok(visibility.includes("const appliesToCard = jQuery('#applies-to-card');"));
  assert.ok(visibility.includes("const forWhoCard = jQuery('#for-who-card');"));
  assert.doesNotMatch(countryInitialization, /var (\$countriesSelect|dataCountries) =/);
  assert.doesNotMatch(visibility, /var (ruleType|appliesToCard|forWhoCard) =/);
});


test('Dynamic Rules card visibility uses const for additional card references', () => {
  const visibility = dynamicEditor.slice(
    dynamicEditor.indexOf('function showHideDiscountOptions() {'),
    dynamicEditor.indexOf('function ', dynamicEditor.indexOf('function showHideDiscountOptions() {') + 10)
  );

  assert.ok(visibility.includes("const quantityValueCard = jQuery('#quantity-value-card');"));
  assert.ok(visibility.includes("const howMuchCard = jQuery('#how-much-card');"));
  assert.ok(visibility.includes("const priceTiersCard = jQuery('#price-tiers-card');"));
  assert.ok(visibility.includes("const currencyCard = jQuery('#currency-card');"));
  assert.ok(visibility.includes("const paymentMethodCard = jQuery('#payment-method-card');"));
  assert.doesNotMatch(visibility, /var (quantityValueCard|howMuchCard|priceTiersCard|currencyCard|paymentMethodCard) =/);
});


test('Dynamic Rules card visibility uses const for payment and discount card references', () => {
  const visibility = dynamicEditor.slice(
    dynamicEditor.indexOf('function showHideDiscountOptions() {'),
    dynamicEditor.indexOf('function ', dynamicEditor.indexOf('function showHideDiscountOptions() {') + 10)
  );

  assert.ok(visibility.includes("const paymentMethodMinmaxCard = jQuery('#payment-method-minmax-card');"));
  assert.ok(visibility.includes("const shippingMethodCard = jQuery('#shipping-method-card');"));
  assert.ok(visibility.includes("const amountPercentageCard = jQuery('#amount-percentage-card');"));
  assert.ok(visibility.includes("const discountSurchargeCard = jQuery('#discount-surcharge-card');"));
  assert.ok(visibility.includes("const paymentMethodNameCard = jQuery('#payment-method-name-card');"));
  assert.doesNotMatch(visibility, /var (paymentMethodMinmaxCard|shippingMethodCard|amountPercentageCard|discountSurchargeCard|paymentMethodNameCard) =/);
});


test('Dynamic Rules card visibility uses const for info, country and tax card references', () => {
  const visibility = dynamicEditor.slice(
    dynamicEditor.indexOf('function showHideDiscountOptions() {'),
    dynamicEditor.indexOf('function ', dynamicEditor.indexOf('function showHideDiscountOptions() {') + 10)
  );

  assert.ok(visibility.includes("const informationTableRowsCard = jQuery('#information-table-rows-card');"));
  assert.ok(visibility.includes("const countriesCard = jQuery('#countries-card');"));
  assert.ok(visibility.includes("const requiresCard = jQuery('#requires-card');"));
  assert.ok(visibility.includes("const payTaxInCartCard = jQuery('#pay-tax-in-cart-card');"));
  assert.ok(visibility.includes("const taxNameCard = jQuery('#tax-name-card');"));
  assert.doesNotMatch(visibility, /var (informationTableRowsCard|countriesCard|requiresCard|payTaxInCartCard|taxNameCard) =/);
});


test('Dynamic Rules card visibility uses const for tax, discount and condition card references', () => {
  const visibility = dynamicEditor.slice(
    dynamicEditor.indexOf('function showHideDiscountOptions() {'),
    dynamicEditor.indexOf('function ', dynamicEditor.indexOf('function showHideDiscountOptions() {') + 10)
  );

  assert.ok(visibility.includes("const taxableCard = jQuery('#taxable-card');"));
  assert.ok(visibility.includes("const oneTimeOption = jQuery('.b2bking-one-time-option');"));
  assert.ok(visibility.includes("const discountCard = jQuery('#discount_options_card');"));
  assert.ok(visibility.includes("const additionalOptionsCard = jQuery('#additional-options-card');"));
  assert.ok(visibility.includes("const conditionsCard = jQuery('#conditions-card');"));
  assert.doesNotMatch(visibility, /var (taxableCard|oneTimeOption|discountCard|additionalOptionsCard|conditionsCard) =/);
});


test('Dynamic Rules visibility uses const for priority card and initial rule groups', () => {
  const visibility = dynamicEditor.slice(
    dynamicEditor.indexOf('function showHideDiscountOptions() {'),
    dynamicEditor.indexOf('function ', dynamicEditor.indexOf('function showHideDiscountOptions() {') + 10)
  );

  assert.ok(visibility.includes("const priorityCard = jQuery('#priority-card');"));
  assert.ok(visibility.includes("const discountRules = ['discount_amount', 'discount_percentage'];"));
  assert.ok(visibility.includes("const standardRules = ['raise_price', 'bogo_discount', 'fixed_price'];"));
  assert.ok(visibility.includes("const hiddenPriceRule = ['hidden_price'];"));
  assert.ok(visibility.includes("const unpurchasableRule = ['unpurchasable'];"));
  assert.doesNotMatch(visibility, /var (priorityCard|discountRules|standardRules|hiddenPriceRule|unpurchasableRule) =/);
});


test('Dynamic Rules visibility uses const for tiered and ordering rule groups', () => {
  const visibility = dynamicEditor.slice(
    dynamicEditor.indexOf('function showHideDiscountOptions() {'),
    dynamicEditor.indexOf('function ', dynamicEditor.indexOf('function showHideDiscountOptions() {') + 10)
  );

  assert.ok(visibility.includes("const tieredPriceRule = ['tiered_price'];"));
  assert.ok(visibility.includes("const freeShippingRule = ['free_shipping'];"));
  assert.ok(visibility.includes("const minMaxOrderRules = ['minimum_order', 'maximum_order'];"));
  assert.ok(visibility.includes("const requiredMultipleRule = ['required_multiple'];"));
  assert.ok(visibility.includes("const replacePricesQuoteRule = ['replace_prices_quote'];"));
  assert.doesNotMatch(visibility, /var (tieredPriceRule|freeShippingRule|minMaxOrderRules|requiredMultipleRule|replacePricesQuoteRule) =/);
});


test('Dynamic Rules visibility uses const for quote, currency and payment rule groups', () => {
  const visibility = dynamicEditor.slice(
    dynamicEditor.indexOf('function showHideDiscountOptions() {'),
    dynamicEditor.indexOf('function ', dynamicEditor.indexOf('function showHideDiscountOptions() {') + 10)
  );

  assert.ok(visibility.includes("const quotesProductsRule = ['quotes_products'];"));
  assert.ok(visibility.includes("const setCurrencyRule = ['set_currency_symbol'];"));
  assert.ok(visibility.includes("const paymentMethodMinmaxRule = ['payment_method_minmax_order'];"));
  assert.ok(visibility.includes("const paymentMethodDiscountRule = ['payment_method_discount'];"));
  assert.ok(visibility.includes("const paymentMethodRestrictionRule = ['payment_method_restriction'];"));
  assert.doesNotMatch(visibility, /var (quotesProductsRule|setCurrencyRule|paymentMethodMinmaxRule|paymentMethodDiscountRule|paymentMethodRestrictionRule) =/);
});


test('Dynamic Rules visibility uses const for shipping, info and tax rule groups', () => {
  const visibility = dynamicEditor.slice(
    dynamicEditor.indexOf('function showHideDiscountOptions() {'),
    dynamicEditor.indexOf('function ', dynamicEditor.indexOf('function showHideDiscountOptions() {') + 10)
  );

  assert.ok(visibility.includes("const shippingMethodRestrictionRule = ['shipping_method_restriction'];"));
  assert.ok(visibility.includes("const renamePaymentMethodRule = ['rename_purchase_order'];"));
  assert.ok(visibility.includes("const infoTableRule = ['info_table'];"));
  assert.ok(visibility.includes("const taxExemptionUserRule = ['tax_exemption_user'];"));
  assert.ok(visibility.includes("const taxExemptionRule = ['tax_exemption'];"));
  assert.doesNotMatch(visibility, /var (shippingMethodRestrictionRule|renamePaymentMethodRule|infoTableRule|taxExemptionUserRule|taxExemptionRule) =/);
});


test('Dynamic Rules visibility uses const for tax conditions and excluding-option references', () => {
  const visibility = dynamicEditor.slice(
    dynamicEditor.indexOf('function showHideDiscountOptions() {'),
    dynamicEditor.indexOf('function ', dynamicEditor.indexOf('function showHideDiscountOptions() {') + 10)
  );

  assert.ok(visibility.includes("const addTaxPercentageRule = ['add_tax_percentage'];"));
  assert.ok(visibility.includes("const addTaxAmountRule = ['add_tax_amount'];"));
  assert.ok(visibility.includes('const isAddTaxRule = addTaxPercentageRule.indexOf(ruleType)'));
  assert.ok(visibility.includes(`const excludingOption = jQuery('.applies-option[data-applies="excluding_multiple_options"]');`));
  assert.ok(visibility.includes(`const excludingSelectOption = jQuery('#b2bking_rule_select_applies_pro option[value="excluding_multiple_options"]');`));
  assert.doesNotMatch(visibility, /var (addTaxPercentageRule|addTaxAmountRule|isAddTaxRule|excludingOption|excludingSelectOption) =/);
});


test('Dynamic Rules exclusion handling uses const for option filtering snapshots', () => {
  const visibility = dynamicEditor.slice(
    dynamicEditor.indexOf('function showHideDiscountOptions() {'),
    dynamicEditor.indexOf('function ', dynamicEditor.indexOf('function showHideDiscountOptions() {') + 10)
  );

  assert.ok(visibility.includes("const hideExcludingTypes = ['minimum_order', 'maximum_order', 'required_multiple'];"));
  assert.ok(visibility.includes('const shouldHideExcluding = hideExcludingTypes.indexOf(ruleType) !== -1;'));
  assert.ok(visibility.includes("const currentAppliesTo = jQuery('#b2bking_rule_select_applies_pro').val();"));
  assert.ok(visibility.includes("const descText = excludingOption.find('.applies-description').text();"));
  assert.ok(visibility.includes("const nameText = excludingOption.find('.applies-name').text();"));
  assert.doesNotMatch(visibility, /var (hideExcludingTypes|shouldHideExcluding|currentAppliesTo|descText|nameText) =/);
});


test('Dynamic Rules selector visibility helpers use const for selection and DOM snapshots', () => {
  const searchVisibility = dynamicEditor.slice(
    dynamicEditor.indexOf('function showHideSearchContainer() {'),
    dynamicEditor.indexOf('function showHideUserSelectors() {')
  );
  const userVisibility = dynamicEditor.slice(
    dynamicEditor.indexOf('function showHideUserSelectors() {'),
    dynamicEditor.indexOf('function initializeSelect2Search() {')
  );

  assert.ok(searchVisibility.includes("const appliesTo = jQuery('#b2bking_rule_select_applies_pro').val();"));
  assert.ok(searchVisibility.includes("const searchContainer = jQuery('#b2bking_rule_select_applies_multiple_options_container_pro');"));
  assert.ok(userVisibility.includes("const who = jQuery('#b2bking_rule_select_who_pro').val();"));
  assert.ok(userVisibility.includes("const multipleOptionsSelector = jQuery('#b2bking_select_multiple_options_selector_pro');"));
  assert.ok(userVisibility.includes("const specificUsersSelector = jQuery('#b2bking_specific_users_selector_container_pro');"));
  assert.doesNotMatch(searchVisibility, /var (appliesTo|searchContainer) =/);
  assert.doesNotMatch(userVisibility, /var (who|multipleOptionsSelector|specificUsersSelector) =/);
});


test('Dynamic Rules Select2 delegated handlers use const for event and choice snapshots', () => {
  const initializer = dynamicEditor.slice(
    dynamicEditor.indexOf('function initializeSelect2Search() {'),
    dynamicEditor.indexOf('function initializeSpecificUsersSelector() {')
  );

  assert.equal(initializer.split('const target = event.target instanceof Element ? event.target : null;').length - 1, 3);
  assert.ok(initializer.includes('const removeButton = target ? target.closest('));
  assert.ok(initializer.includes('const choice = removeButton.closest('));
  assert.doesNotMatch(initializer, /var (target|removeButton|choice) =/);
});


test('Dynamic Rules Select2 selection handlers use const for selected-value snapshots', () => {
  const initializer = dynamicEditor.slice(
    dynamicEditor.indexOf('function initializeSelect2Search() {'),
    dynamicEditor.indexOf('function initializeSpecificUsersSelector() {')
  );

  assert.ok(initializer.includes("const data = choice ? jQuery(choice).data('data') : null;"));
  assert.ok(initializer.includes("const $select = jQuery('#b2bking_content_selector_pro');"));
  assert.ok(initializer.includes('const newValues = (($select.val() || []).filter(function(value) {'));
  assert.ok(initializer.includes('const selectedIds = jQuery(this).val();'));
  assert.ok(initializer.includes('const unselectedValue = e.params.data.id;'));
  assert.doesNotMatch(initializer, /var (data|newValues|selectedIds|unselectedValue) =/);
});


test('Dynamic Rules user Select2 handlers use const for search and selection snapshots', () => {
  const searchInitializer = dynamicEditor.slice(
    dynamicEditor.indexOf('function initializeSelect2Search() {'),
    dynamicEditor.indexOf('function initializeSpecificUsersSelector() {')
  );
  const userInitializer = dynamicEditor.slice(
    dynamicEditor.indexOf('function initializeSpecificUsersSelector() {'),
    dynamicEditor.indexOf('function initializeMultipleOptionsSelector() {')
  );

  assert.ok(searchInitializer.includes("const searchInput = jQuery('.select2-search__field');"));
  assert.equal((userInitializer.match(/const \$select = jQuery\(this\);/g) || []).length, 2);
  assert.ok(userInitializer.includes('const unselectedValue = e.params.data.id;'));
  assert.ok(userInitializer.includes('const currentValues = $select.val() || [];'));
  assert.doesNotMatch(searchInitializer, /var searchInput =/);
  assert.doesNotMatch(userInitializer, /var (unselectedValue|currentValues) =/);
});


test('Dynamic Rules multi-option selector uses const for initial and event references', () => {
  const initializer = dynamicEditor.slice(
    dynamicEditor.indexOf('function initializeMultipleOptionsSelector() {'),
    dynamicEditor.indexOf('function initializeCardToggles() {')
  );

  assert.ok(initializer.includes("const $selector = jQuery('.b2bking-pro-select-multiple-options');"));
  assert.ok(initializer.includes("const existingValues = jQuery('#b2bking_rule_who_multiple_options_pro').val();"));
  assert.ok(initializer.includes("const valuesArray = existingValues.split(',');"));
  assert.equal(initializer.split('const $select = jQuery(this);').length - 1, 2);
  assert.doesNotMatch(initializer, /var (existingValues|valuesArray) =/);
});


test('Dynamic Rules multi-option and card-toggle helpers use const for stable snapshots', () => {
  const multiOption = dynamicEditor.slice(
    dynamicEditor.indexOf('function initializeMultipleOptionsSelector() {'),
    dynamicEditor.indexOf('function initializeCardToggles() {')
  );
  const cardToggles = dynamicEditor.slice(
    dynamicEditor.indexOf('function initializeCardToggles() {'),
    dynamicEditor.indexOf('function toggleCard(targetId, show) {')
  );

  assert.ok(multiOption.includes('const unselectedValue = e.params.data.id;'));
  assert.ok(multiOption.includes('const currentValues = $select.val() || [];'));
  assert.ok(cardToggles.includes("const conditionsValue = jQuery('#b2bking_rule_select_conditions_pro').val();"));
  assert.ok(cardToggles.includes("const priorityValue = jQuery('#b2bking_standard_rule_priority_pro').val();"));
  assert.ok(cardToggles.includes('const target = event.target instanceof Element ? event.target : null;'));
  assert.doesNotMatch(multiOption, /var (unselectedValue|currentValues) =/);
  assert.doesNotMatch(cardToggles, /var (conditionsValue|priorityValue|target) =/);
});


test('Dynamic Rules card toggle handler uses const for button and expansion snapshots', () => {
  const cardToggles = dynamicEditor.slice(
    dynamicEditor.indexOf('function initializeCardToggles() {'),
    dynamicEditor.indexOf('function toggleCard(targetId, show) {')
  );

  assert.ok(cardToggles.includes("const toggleButton = target.closest('.card-toggle-btn');"));
  assert.equal((cardToggles.match(/const targetId =/g) || []).length, 2);
  assert.equal((cardToggles.match(/const isCurrentlyExpanded =/g) || []).length, 2);
  assert.doesNotMatch(cardToggles, /var (toggleButton|targetId|isCurrentlyExpanded) =/);
});


test('Dynamic Rules toggle helpers use const for card and button elements', () => {
  const cardToggles = dynamicEditor.slice(
    dynamicEditor.indexOf('function initializeCardToggles() {'),
    dynamicEditor.indexOf('function toggleCard(targetId, show) {')
  );
  const toggleCard = dynamicEditor.slice(
    dynamicEditor.indexOf('function toggleCard(targetId, show) {'),
    dynamicEditor.indexOf('function initializeExistingConditions() {')
  );

  assert.ok(cardToggles.includes("const cardHeader = target.closest('.card-header');"));
  assert.ok(cardToggles.includes("const toggleBtn = jQuery(cardHeader).find('.card-toggle-btn');"));
  assert.ok(toggleCard.includes("const cardBody = jQuery('#' + targetId);"));
  assert.ok(toggleCard.includes("const toggleIcon = toggleBtn.find('.toggle-icon');"));
  assert.ok(toggleCard.includes("const toggleText = toggleBtn.find('.toggle-text');"));
  assert.doesNotMatch(toggleCard, /var (cardBody|toggleIcon|toggleText) =/);
});


test('Dynamic Rules existing-condition restoration uses const for parsed condition snapshots', () => {
  const initializer = dynamicEditor.slice(
    dynamicEditor.indexOf('function initializeExistingConditions() {'),
    dynamicEditor.indexOf('function initializePriceTiers() {')
  );

  assert.ok(initializer.includes("const conditionsValue = jQuery('#b2bking_rule_select_conditions_pro').val();"));
  assert.ok(initializer.includes("const conditions = conditionsValue.split('|');"));
  assert.ok(initializer.includes("const parts = condition.split(';');"));
  assert.ok(initializer.includes('const name = parts[0];'));
  assert.ok(initializer.includes('const operator = parts[1];'));
  assert.doesNotMatch(initializer, /var (conditionsValue|conditions|parts|name|operator) =/);
});


test('Dynamic Rules price-tier listeners use const for event targets and buttons', () => {
  const priceTiers = dynamicEditor.slice(
    dynamicEditor.indexOf('function initializePriceTiers() {'),
    dynamicEditor.indexOf('function addPriceTierRow() {')
  );

  assert.equal(priceTiers.split('const target = event.target instanceof Element ? event.target : null;').length - 1, 3);
  assert.ok(priceTiers.includes("const addButton = target.closest('#b2bking_add_tier_pro');"));
  assert.ok(priceTiers.includes("const removeButton = target.closest('.b2bking-remove-tier-btn');"));
  assert.doesNotMatch(priceTiers, /var (target|addButton|removeButton) =/);
});


test('Dynamic Rules tier and info-table handlers use const for row and event references', () => {
  const priceTiers = dynamicEditor.slice(
    dynamicEditor.indexOf('function initializePriceTiers() {'),
    dynamicEditor.indexOf('function addPriceTierRow() {')
  );
  const infoRows = dynamicEditor.slice(
    dynamicEditor.indexOf('function initializeInfoTableRows() {'),
    dynamicEditor.indexOf('function addInfoTableRow() {')
  );

  assert.ok(priceTiers.includes("const row = jQuery(removeButton).closest('.b2bking-price-tier-row');"));
  assert.ok(priceTiers.includes("const container = jQuery('#b2bking_price_tiers_container_pro');"));
  assert.ok(infoRows.includes('const target = event.target instanceof Element ? event.target : null;'));
  assert.ok(infoRows.includes("const addButton = target.closest('#b2bking_add_info_table_row_pro');"));
  assert.ok(infoRows.includes("const removeButton = target.closest('.b2bking-remove-info-table-row-btn');"));
});


test('Dynamic Rules info-table row helpers use const for DOM and label snapshots', () => {
  const removeHandler = dynamicEditor.slice(
    dynamicEditor.indexOf('function initializeInfoTableRows() {'),
    dynamicEditor.indexOf('function addInfoTableRow() {')
  );
  const addHandler = dynamicEditor.slice(
    dynamicEditor.indexOf('function addInfoTableRow() {'),
    dynamicEditor.indexOf('function createConditionContainer(conditionNumber) {')
  );

  assert.ok(removeHandler.includes("const row = jQuery(removeButton).closest('.b2bking-info-table-row');"));
  assert.ok(removeHandler.includes("const container = jQuery('#b2bking_info_table_rows_container_pro');"));
  assert.ok(addHandler.includes("const $container = jQuery('#b2bking_info_table_rows_container_pro');"));
  assert.ok(addHandler.includes('const labelText = b2bking.drpro_label_text;'));
  assert.ok(addHandler.includes('const textText = b2bking.drpro_text_text;'));
  assert.ok(addHandler.includes("const newRow = jQuery('<div class=\"b2bking-info-table-row\">' +"));
});


test('Dynamic Rules condition helpers use const for generated markup and collection references', () => {
  const createCondition = dynamicEditor.slice(
    dynamicEditor.indexOf('function createConditionContainer(conditionNumber) {'),
    dynamicEditor.indexOf('function updateConditionsHiddenField() {')
  );
  const updateConditions = dynamicEditor.slice(
    dynamicEditor.indexOf('function updateConditionsHiddenField() {'),
    dynamicEditor.indexOf('function addNewCondition() {')
  );

  assert.ok(createCondition.includes('const conditionHtml = `'));
  assert.ok(createCondition.includes('const newCondition = jQuery(conditionHtml);'));
  assert.ok(createCondition.includes("const lastCondition = jQuery('.b2bking_rule_condition_container').last();"));
  assert.ok(createCondition.includes("const conditionsCardBody = jQuery('#conditions-card-body');"));
  assert.ok(updateConditions.includes('const conditions = [];'));
  assert.doesNotMatch(createCondition, /var (conditionHtml|newCondition|lastCondition|conditionsCardBody) =/);
  assert.doesNotMatch(updateConditions, /var conditions =/);
});


test('Dynamic Rules condition serialization and insertion use const for local snapshots', () => {
  const updateConditions = dynamicEditor.slice(
    dynamicEditor.indexOf('function updateConditionsHiddenField() {'),
    dynamicEditor.indexOf('function addNewCondition() {')
  );
  const addCondition = dynamicEditor.slice(
    dynamicEditor.indexOf('function addNewCondition() {'),
    dynamicEditor.indexOf('function initializeHelpTips() {')
  );

  assert.ok(updateConditions.includes("const name = jQuery(this).find('.b2bking_pro_rule_condition_name').val();"));
  assert.ok(updateConditions.includes("const operator = jQuery(this).find('.b2bking_pro_rule_condition_operator').val();"));
  assert.ok(updateConditions.includes("const number = jQuery(this).find('.b2bking_pro_rule_condition_number').val();"));
  assert.ok(addCondition.includes("const conditionCount = jQuery('.b2bking_rule_condition_container').length + 1;"));
  assert.ok(addCondition.includes("const newCondition = jQuery('#b2bking_condition_number_1_pro').clone();"));
  assert.doesNotMatch(updateConditions, /var (name|operator|number) =/);
  assert.doesNotMatch(addCondition, /var (conditionCount|newCondition) =/);
});


test('Dynamic Rules help tips use const for tooltip and position snapshots', () => {
  const helpTips = dynamicEditor.slice(
    dynamicEditor.indexOf('function initializeHelpTips() {'),
    dynamicEditor.indexOf('function bindGoldBorderEvents() {')
  );

  assert.ok(helpTips.includes("const $tip = jQuery(this);"));
  assert.ok(helpTips.includes("const $content = $tip.find('.b2bking-help-tip-content');"));
  assert.ok(helpTips.includes('const rect = this.getBoundingClientRect();'));
  assert.ok(helpTips.includes('const left = rect.right + 10;'));
  assert.ok(helpTips.includes('const top = rect.top;'));
  assert.doesNotMatch(helpTips, /var (\$tip|\$content|rect|left|top) =/);
});


test('Dynamic Rules gold-border binding uses const for selectors and delegated targets', () => {
  const goldBorders = dynamicEditor.slice(
    dynamicEditor.indexOf('function bindGoldBorderEvents() {'),
    dynamicEditor.indexOf('function checkElementContent($element) {')
  );

  assert.ok(goldBorders.includes("const regularInputSelector = '#b2bking_dynamic_rule_pro_editor_main_container input';"));
  assert.ok(goldBorders.includes('const target = event.target instanceof Element ? event.target : null;'));
  assert.ok(goldBorders.includes("const selectSelector = '#b2bking_dynamic_rule_pro_editor_main_container select';"));
  assert.ok(goldBorders.includes("const selectEvents = 'input.b2bkingDynamicRuleGoldBorders change.b2bkingDynamicRuleGoldBorders keyup.b2bkingDynamicRuleGoldBorders';"));
  assert.doesNotMatch(goldBorders, /var (regularInputSelector|target|selectSelector|selectEvents) =/);
});


test('Dynamic Rules input-content helper uses const for immutable element snapshots', () => {
  const contentChecker = dynamicEditor.slice(
    dynamicEditor.indexOf('function checkElementContent($element) {'),
    dynamicEditor.indexOf('function checkSelect2Content($select2Container) {')
  );

  assert.ok(contentChecker.includes("const elementType = $element.prop('tagName').toLowerCase();"));
  assert.ok(contentChecker.includes('const elementValue = $element.val();'));
  assert.ok(contentChecker.includes("const inputType = $element.attr('type');"));
  assert.ok(contentChecker.includes("const firstOption = $element.find('option:first');"));
  assert.ok(contentChecker.includes("const firstOptionText = firstOption.text().toLowerCase();"));
  assert.doesNotMatch(contentChecker, /var (elementType|elementValue|inputType|firstOption|firstOptionText) =/);
});


test('Dynamic Rules Select2 content helper uses const for source and option snapshots', () => {
  const inputChecker = dynamicEditor.slice(
    dynamicEditor.indexOf('function checkElementContent($element) {'),
    dynamicEditor.indexOf('function checkSelect2Content($select2Container) {')
  );
  const select2Checker = dynamicEditor.slice(
    dynamicEditor.indexOf('function checkSelect2Content($select2Container) {'),
    dynamicEditor.indexOf('function checkCustomDropdownContent() {')
  );

  assert.ok(inputChecker.includes("const isDefaultOption = firstOptionText.includes('select')"));
  assert.ok(select2Checker.includes("const $select = $select2Container.prev('select');"));
  assert.ok(select2Checker.includes('const selectedValues = $select.val();'));
  assert.ok(select2Checker.includes("const isMultiple = $select.prop('multiple');"));
  assert.ok(select2Checker.includes("const firstOption = $select.find('option:first');"));
  assert.doesNotMatch(select2Checker, /var (selectedValues|isMultiple|firstOption) =/);
});


test('Dynamic Rules custom Select2 and dropdown checks use const for field snapshots', () => {
  const select2Checker = dynamicEditor.slice(
    dynamicEditor.indexOf('function checkSelect2Content($select2Container) {'),
    dynamicEditor.indexOf('function checkCustomDropdownContent() {')
  );
  const dropdownChecker = dynamicEditor.slice(
    dynamicEditor.indexOf('function checkCustomDropdownContent() {')
  );

  assert.ok(select2Checker.includes('const firstOptionText = firstOption.text().toLowerCase();'));
  assert.ok(select2Checker.includes("const isDefaultOption = firstOptionText.includes('select')"));
  assert.ok(dropdownChecker.includes("const $customDropdown = jQuery('.b2bking-custom-rule-type-dropdown');"));
  assert.ok(dropdownChecker.includes("const $originalSelect = jQuery('#b2bking_rule_select_what_pro');"));
  assert.ok(dropdownChecker.includes('const selectedValue = $originalSelect.val();'));
  assert.doesNotMatch(select2Checker, /var (firstOptionText|isDefaultOption) =/);
  assert.doesNotMatch(dropdownChecker, /var (\$customDropdown|\$originalSelect|selectedValue) =/);
});


test('Dynamic Rules custom dropdown uses const for placeholder snapshots', () => {
  const dropdownChecker = dynamicEditor.slice(
    dynamicEditor.indexOf('function checkCustomDropdownContent() {')
  );

  assert.ok(dropdownChecker.includes("const firstOption = $originalSelect.find('option:first');"));
  assert.ok(dropdownChecker.includes('const firstOptionText = firstOption.text().toLowerCase();'));
  assert.ok(dropdownChecker.includes("const isDefaultOption = firstOptionText.includes('select')"));
  assert.doesNotMatch(dropdownChecker, /var (firstOption|firstOptionText|isDefaultOption) =/);
});


test('Dynamic Rules card numbering uses const for card snapshots but preserves counter mutability', () => {
  const numbering = dynamicEditor.slice(
    dynamicEditor.indexOf('function updateCardNumbers() {'),
    dynamicEditor.indexOf('function initializeCountriesSelect2(retryCount) {')
  );
  const toggleCard = dynamicEditor.slice(
    dynamicEditor.indexOf('function toggleCard(targetId, show) {'),
    dynamicEditor.indexOf('function initializeExistingConditions() {')
  );

  assert.ok(numbering.includes("const allCards = jQuery('.b2bking-card').not('.final-card');"));
  assert.ok(numbering.includes('const $card = jQuery(this);'));
  assert.ok(numbering.includes("const cardNumberElement = $card.find('.card-number');"));
  assert.ok(numbering.includes("const isVisible = $card.is(':visible')"));
  assert.ok(numbering.includes('let cardNumber = 1;'));
  assert.ok(toggleCard.includes(`const toggleBtn = jQuery('[data-target="' + targetId + '"]');`));
  assert.doesNotMatch(numbering, /var (allCards|\$card|cardNumberElement|isVisible) =/);
});


test('Dynamic Rules Select2 search handlers use const for search arrays and select references', () => {
  const initializer = dynamicEditor.slice(
    dynamicEditor.indexOf('function initializeSelect2Search() {'),
    dynamicEditor.indexOf('function initializeSpecificUsersSelector() {')
  );

  assert.equal(initializer.split('const searchTypes = [];').length - 1, 3);
  assert.equal(initializer.split('const $select = jQuery(this);').length - 1, 2);
  assert.doesNotMatch(initializer, /var (searchTypes|\$select) =/);
});


test('Dynamic Rules tag-brand and Select2 unselect handlers use const for state snapshots', () => {
  const initializer = dynamicEditor.slice(
    dynamicEditor.indexOf('function initializeSelect2Search() {'),
    dynamicEditor.indexOf('function initializeSpecificUsersSelector() {')
  );

  assert.equal((initializer.match(/const checkbox =/g) || []).length, 2);
  assert.ok(initializer.includes('const $this = jQuery(checkbox);'));
  assert.ok(initializer.includes("const $other = $this.attr('id') === 'search_tags_pro'"));
  assert.ok(initializer.includes('const currentValues = $select.val() || [];'));
  assert.doesNotMatch(initializer, /var (checkbox|\$this|\$other|currentValues) =/);
});


test('Dynamic Rules user formatting and condition/price DOM snapshots use const', () => {
  const userChange = dynamicEditor.slice(
    dynamicEditor.indexOf("jQuery('#b2bking_specific_users_selector_pro').off('change.b2bkingDynamicRuleEditor')"),
    dynamicEditor.indexOf('// Content selector change')
  );
  const validation = dynamicEditor.slice(
    dynamicEditor.indexOf('function validateDynamicRuleForm() {'),
    dynamicEditor.indexOf('function showMessageEditor(')
  );
  const conditions = dynamicEditor.slice(
    dynamicEditor.indexOf('function initializeExistingConditions() {'),
    dynamicEditor.indexOf('function initializePriceTiers() {')
  );
  const priceRow = dynamicEditor.slice(
    dynamicEditor.indexOf('function addPriceTierRow() {'),
    dynamicEditor.indexOf('function initializeInfoTableRows() {')
  );

  assert.ok(userChange.includes('const formattedValues = selectedValues ?'));
  assert.ok(validation.includes("const $quantityValue = jQuery('#b2bking_rule_quantity_value_pro');"));
  assert.ok(conditions.includes('const number = parts[2];'));
  assert.ok(conditions.includes('const conditionContainer = createConditionContainer(index + 1);'));
  assert.ok(priceRow.includes("const $container = jQuery('#b2bking_price_tiers_container_pro');"));
  assert.doesNotMatch(validation, /var \$quantityValue =/);
});


test('Dynamic Rules search confirmations and price-tier labels use const for stable snapshots', () => {
  const searchStart = dynamicEditor.indexOf('// Handle mutual exclusivity between tags and brands');
  const searchEnd = dynamicEditor.indexOf('// Refresh search when checkboxes change.', searchStart);
  const searchHandlers = dynamicEditor.slice(searchStart, searchEnd);
  const priceRow = dynamicEditor.slice(
    dynamicEditor.indexOf('function addPriceTierRow() {'),
    dynamicEditor.indexOf('function initializeInfoTableRows() {')
  );

  assert.ok(searchHandlers.includes("const previousCurrentChecked = !$this.is(':checked');"));
  assert.ok(searchHandlers.includes("const previousOtherChecked = $other.is(':checked');"));
  assert.ok(searchHandlers.includes("const message = $this.attr('id') === 'search_brands_pro'"));
  assert.doesNotMatch(searchHandlers, /var (previousCurrentChecked|previousOtherChecked|message) =/);
  assert.ok(priceRow.includes('const minQuantityText = b2bking.drpro_min_quantity_text;'));
  assert.ok(priceRow.includes('const finalPriceText = b2bking.drpro_final_price_text;'));
  assert.doesNotMatch(priceRow, /var (minQuantityText|finalPriceText) =/);
});


test('Dynamic Rules tier rows and mutable local state use block-scoped declarations', () => {
  const priceRow = dynamicEditor.slice(
    dynamicEditor.indexOf('function addPriceTierRow() {'),
    dynamicEditor.indexOf('function initializeInfoTableRows() {')
  );
  const numbering = dynamicEditor.slice(
    dynamicEditor.indexOf('function updateCardNumbers() {'),
    dynamicEditor.indexOf('function initializeCountriesSelect2(retryCount) {')
  );

  assert.ok(priceRow.includes('const newRow = jQuery(\'<div class="b2bking-price-tier-row">\' +'));
  assert.doesNotMatch(priceRow, /var newRow =/);
  assert.ok(numbering.includes('let cardNumber = 1;'));
  assert.ok(dynamicEditor.includes('let selectedValues = [];'));
  assert.ok(dynamicEditor.includes('let optgroup = jQuery(\'#b2bking_rule_select_applies_pro optgroup[label="Cart"]\');'));
  assert.ok(dynamicEditor.includes('let optionText = b2bking.drpro_all_products_except_specific_dots;'));
  assert.doesNotMatch(dynamicEditor, /var (cardNumber|selectedValues|optgroup|optionText) =/);
});


test('Dynamic Rules content checks and event timers use let for reassigned state', () => {
  const elementCheck = dynamicEditor.slice(
    dynamicEditor.indexOf('function checkElementContent($element) {'),
    dynamicEditor.indexOf('function checkSelect2Content($select2Container) {')
  );
  const select2Check = dynamicEditor.slice(
    dynamicEditor.indexOf('function checkSelect2Content($select2Container) {'),
    dynamicEditor.indexOf('function checkCustomDropdownContent() {')
  );
  const dropdownCheck = dynamicEditor.slice(
    dynamicEditor.indexOf('function checkCustomDropdownContent() {')
  );

  assert.ok(elementCheck.includes('let hasContent = false;'));
  assert.ok(select2Check.includes('let hasContent = false;'));
  assert.ok(dropdownCheck.includes('let hasContent = false;'));
  assert.doesNotMatch(dynamicEditor, /var hasContent =/);
  assert.ok(dynamicEditor.includes('let ruleNameTimeout;'));
  assert.ok(dynamicEditor.includes('let howMuchTimeout;'));
  assert.doesNotMatch(dynamicEditor, /var (ruleNameTimeout|howMuchTimeout);/);
});


test('Dynamic Rules preview labels use let for values selected by rule type', () => {
  const preview = dynamicEditor.slice(
    dynamicEditor.indexOf('function updateRulePreview() {'),
    dynamicEditor.indexOf('function saveRule() {')
  );

  for (const declaration of [
    "let ruleTypeText = '';",
    'let setCurrencyWithCode = false;',
    "let currencyCodeText = '';",
    "let appliesToText = '';",
    "let customerGroupText = '';"
  ]) {
    assert.ok(preview.includes(declaration), 'Missing block-scoped declaration: ' + declaration);
  }
  assert.doesNotMatch(preview, /var (ruleTypeText|setCurrencyWithCode|currencyCodeText|appliesToText|customerGroupText) =/);
});


test('Dynamic Rules preview formatting and retry loop use let for mutable local state', () => {
  const refresh = dynamicEditor.slice(
    dynamicEditor.indexOf('function refreshPreviewReliably(options) {'),
    dynamicEditor.indexOf('function scrollEditorToTop() {')
  );
  const preview = dynamicEditor.slice(
    dynamicEditor.indexOf('function updateRulePreview() {'),
    dynamicEditor.indexOf('function saveRule() {')
  );

  assert.ok(refresh.includes('for (let i = 0; i < attempts; i++) {'));
  for (const declaration of [
    "let howMuchText = '';",
    "let tieredPriceRangeText = '';",
    "let previewText = '';",
    "let paymentMethodName = '';"
  ]) {
    assert.ok(preview.includes(declaration), 'Missing block-scoped declaration: ' + declaration);
  }
  assert.doesNotMatch(refresh, /for \(var i =/);
  assert.doesNotMatch(preview, /var (howMuchText|tieredPriceRangeText|previewText|paymentMethodName) =/);
});


test('Dynamic Rules shipping preview, save label and validation state use let', () => {
  const preview = dynamicEditor.slice(
    dynamicEditor.indexOf('function updateRulePreview() {'),
    dynamicEditor.indexOf('function saveRule() {')
  );
  const save = dynamicEditor.slice(
    dynamicEditor.indexOf('function saveRule() {'),
    dynamicEditor.indexOf('function markCardAsInvalid(')
  );
  const validation = dynamicEditor.slice(
    dynamicEditor.indexOf('function validateDynamicRuleForm() {')
  );

  assert.ok(preview.includes("let shippingMethodName = '';"));
  assert.ok(preview.includes("let fullPreviewText = '';"));
  assert.ok(save.includes("let originalText = saveButton.find('.btn-text').text();"));
  assert.ok(validation.includes('let isValid = true;'));
  assert.ok(validation.includes('let firstInvalidCard = null;'));
  assert.doesNotMatch(preview, /var (shippingMethodName|fullPreviewText) =/);
  assert.doesNotMatch(save, /var originalText =/);
  assert.doesNotMatch(validation, /var (isValid|firstInvalidCard) =/);
});


test('Dynamic Rules message preview and Select2 clearing flags use let for mutable state', () => {
  const messageEditor = dynamicEditor.slice(
    dynamicEditor.indexOf('function showMessageEditor('),
    dynamicEditor.indexOf('function showSaveSuccessNotification(')
  );
  const contentSearch = dynamicEditor.slice(
    dynamicEditor.indexOf('function initializeSelect2Search() {'),
    dynamicEditor.indexOf('function initializeSpecificUsersSelector() {')
  );
  const specificUsers = dynamicEditor.slice(
    dynamicEditor.indexOf('function initializeSpecificUsersSelector() {'),
    dynamicEditor.indexOf('function initializeMultipleOptionsSelector() {')
  );
  const multipleOptions = dynamicEditor.slice(
    dynamicEditor.indexOf('function initializeMultipleOptionsSelector() {'),
    dynamicEditor.indexOf('function initializeCardToggles() {')
  );

  assert.ok(messageEditor.includes('let previewElement = null;'));
  assert.ok(messageEditor.includes('let previewWasVisible = false;'));
  for (const section of [contentSearch, specificUsers, multipleOptions]) {
    assert.ok(section.includes('let isClearing = false;'));
    assert.doesNotMatch(section, /var isClearing = false;/);
  }
  assert.doesNotMatch(messageEditor, /var (previewElement|previewWasVisible) =/);
});


test('Group Rules editor uses let for reassigned preview, save and UI state', () => {
  const fieldDescription = groupEditor.slice(
    groupEditor.indexOf('function updateFieldDescription() {'),
    groupEditor.indexOf('function updateSourceOptionSelection() {')
  );
  const preview = groupEditor.slice(
    groupEditor.indexOf('function updateRulePreview() {'),
    groupEditor.indexOf('function saveRule() {')
  );
  const save = groupEditor.slice(
    groupEditor.indexOf('function saveRule() {'),
    groupEditor.indexOf('function validateGroupRuleForm() {')
  );
  const message = groupEditor.slice(
    groupEditor.indexOf('function showMessageEditor('),
    groupEditor.indexOf('function showSaveSuccessNotification() {')
  );
  const contentCheck = groupEditor.slice(
    groupEditor.indexOf('function checkElementContent($element) {')
  );

  assert.ok(fieldDescription.includes('let prefix = currencySymbol;'));
  for (const declaration of [
    "let conditionText = '';",
    "let operatorText = '';",
    "let valueText = '';",
    "let targetGroupText = '';",
    "let sourceGroupsText = '';",
    "let previewText = '';",
    "let fullPreviewText = '';"
  ]) {
    assert.ok(preview.includes(declaration), 'Missing declaration: ' + declaration);
  }
  assert.equal((preview.match(/let prefix = '';/g) || []).length, 2);
  assert.ok(save.includes("let originalText = saveButton.find('.btn-text').text();"));
  assert.ok(message.includes('let previewElement = null;'));
  assert.ok(message.includes('let previewWasVisible = false;'));
  assert.ok(contentCheck.includes('let hasContent = false;'));

  assert.doesNotMatch(fieldDescription, /var prefix =/);
  assert.doesNotMatch(preview, /var (conditionText|operatorText|valueText|prefix|targetGroupText|sourceGroupsText|previewText|fullPreviewText) =/);
  assert.doesNotMatch(save, /var originalText =/);
  assert.doesNotMatch(message, /var (previewElement|previewWasVisible) =/);
  assert.doesNotMatch(contentCheck, /var hasContent =/);
});
