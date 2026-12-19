'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const repositoryRoot = path.resolve(__dirname, '../..');
const source = fs.readFileSync(
  path.join(repositoryRoot, 'modules/group-rules/admin/assets/js/group-rule-pro-editor.js'),
  'utf8'
);

function extractBetween(startMarker, endMarker, label) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, label + ': start marker must exist');
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, label + ': end marker must exist');
  return source.slice(start, end);
}

test('Group Rule editor preview escapes rule names and customer group labels before inserting HTML', () => {
  const helper = extractBetween(
    'function escapeGroupRuleEditorPreviewText(value) {',
    'function updateRulePreview() {',
    'Group Rule preview escaping helper'
  );
  const preview = extractBetween(
    'function updateRulePreview() {',
    '// Save guard is per-form',
    'Group Rule preview renderer'
  );

  const values = {
    '#b2bking_rule_name': '<img src=x onerror=alert(1)>',
    '#b2bking_rule_select_applies': 'total_spent',
    '#b2bking_rule_operator': 'greater',
    '#b2bking_rule_rolling_days': '90',
    '#b2bking_rule_threshold': '100',
    '#b2bking_rule_threshold_min': '',
    '#b2bking_rule_threshold_max': '',
    'input[name="b2bking_rule_target_group"]:checked': 'group_7',
    'input[name="b2bking_rule_source_groups"]:checked': 'all_groups'
  };
  const injectedGroupName = '<svg onload=alert(2)>';
  let previewHtml = '';

  function jquery(selector) {
    return {
      val() {
        return Object.prototype.hasOwnProperty.call(values, selector) ? values[selector] : '';
      },
      map() {
        return { get() { return []; } };
      },
      text() {
        return String(selector).includes('.group-option[data-group=')
          ? injectedGroupName
          : '';
      },
      html(value) {
        previewHtml = value;
        return this;
      },
      addClass() { return this; },
      removeClass() { return this; }
    };
  }

  const context = {
    jQuery: jquery,
    b2bking: {
      currency_symbol: '$',
      grpro_total_amount_spent: 'Total amount spent',
      grpro_amount_spent_rolling: 'Amount spent in last %d days',
      grpro_number_orders_rolling: 'Number of orders in last %d days',
      grpro_greater_than: 'Greater than',
      grpro_is: 'is',
      grpro_move_to_arrow: '→ Move to',
      grpro_when: 'When',
      grpro_configure_rule_preview: 'Configure rule preview',
      grpro_all_groups: 'All groups',
      grpro_move_to: 'Move to %s',
      grpro_selected_group: 'selected group'
    }
  };

  vm.runInNewContext(helper + preview + '\nupdateRulePreview();', context);

  assert.equal(previewHtml.includes('<img src=x onerror=alert(1)>'), false);
  assert.equal(previewHtml.includes('<svg onload=alert(2)>'), false);
  assert.ok(previewHtml.includes('&lt;img src=x onerror=alert(1)&gt;'));
  assert.ok(previewHtml.includes('&lt;svg onload=alert(2)&gt;'));
  assert.ok(previewHtml.includes('<strong>'));
});

test('Group Rule editor save notification escapes localized text before inserting HTML', () => {
  const helper = extractBetween(
    'function escapeGroupRuleEditorPreviewText(value) {',
    'function updateRulePreview() {',
    'Group Rule preview escaping helper'
  );
  const notificationFunction = extractBetween(
    'function showSaveSuccessNotification() {',
    '// Gold Border Functionality',
    'Group Rule save notification renderer'
  );
  const injectedTranslation = '<img src=x onerror=alert(3)>';
  let notificationHtml = '';
  let attachedNotification = null;

  function jquery(selector) {
    if (typeof selector === 'string' && selector.charAt(0) === '<') {
      notificationHtml = selector;
      return {
        0: { isConnected: true },
        addClass() { return this; }
      };
    }
    if (selector === '.b2bking_group_rule_pro_editor_header') {
      return { before(notification) { attachedNotification = notification; } };
    }
    if (selector === '.b2bking_group_rule_pro_editor_save_success_notification') {
      return { remove() {} };
    }
    throw new Error('Unexpected jQuery selector: ' + selector);
  }

  const context = {
    jQuery: jquery,
    b2bking: { grpro_rule_saved_successfully: injectedTranslation },
    b2bkingGroupRuleEditorNotificationTimeout: null,
    b2bkingGroupRuleEditorGeneration: 1,
    clearTimeout() {},
    setTimeout() { return 123; }
  };

  vm.runInNewContext(helper + notificationFunction + '\nshowSaveSuccessNotification();', context);

  assert.ok(attachedNotification);
  assert.equal(notificationHtml.includes(injectedTranslation), false);
  assert.ok(notificationHtml.includes('&lt;img src=x onerror=alert(3)&gt;'));
});

test('Group Rule editor captures immutable DOM and generation snapshots with const', () => {
  const initializer = extractBetween(
    'function initGruleIndividualEditor() {',
    'function initializeFormState() {',
    'Group Rule editor initializer'
  );
  const delegatedHelper = extractBetween(
    'function addNativeEditorListener(types, selector, handler) {',
    '// Rule name change - immediate preview updates.',
    'Group Rule delegated-listener helper'
  );
  const ruleNameHandler = extractBetween(
    "addNativeEditorListener(['input', 'change', 'keyup'], '#b2bking_rule_name'",
    '// Condition type change',
    'Group Rule name listener'
  );
  const rollingDaysHandler = extractBetween(
    "addNativeEditorListener(['input', 'change', 'keyup'], '#b2bking_rule_rolling_days'",
    '// Threshold values change',
    'Group Rule rolling-days listener'
  );

  assert.ok(initializer.includes("const editorRoot = document.querySelector('.b2bking-rule-builder');"));
  assert.ok(!initializer.includes('var editorRoot ='));
  assert.ok(delegatedHelper.includes('const target = event.target instanceof Element ? event.target : null;'));
  assert.ok(delegatedHelper.includes('const matchedElement = target ? target.closest(selector) : null;'));
  assert.ok(!delegatedHelper.includes('var target ='));
  assert.ok(!delegatedHelper.includes('var matchedElement ='));
  assert.ok(ruleNameHandler.includes('const editorGeneration = b2bkingGroupRuleEditorGeneration;'));
  assert.ok(rollingDaysHandler.includes('const editorGeneration = b2bkingGroupRuleEditorGeneration;'));
});


test('Group Rule editor keeps immutable handler and visibility snapshots const', () => {
  const thresholdHandler = extractBetween(
    "addNativeEditorListener(['input', 'change', 'keyup'], '#b2bking_rule_threshold, #b2bking_rule_threshold_min, #b2bking_rule_threshold_max'",
    '// Group selection',
    'Group Rule threshold listener'
  );
  const groupSelectionHandler = extractBetween(
    "addNativeEditorListener('click', '.group-option'",
    '// "All Groups" is exclusive;',
    'Group Rule target group listener'
  );
  const topSaveHandler = extractBetween(
    "addNativeEditorListener('click', '#b2bking_group_rule_pro_editor_save_top'",
    '// Cancel button',
    'Group Rule top save listener'
  );
  const rollingVisibility = extractBetween(
    'function updateRollingPeriodVisibility() {',
    'function updateBetweenValuesVisibility() {',
    'Group Rule rolling period visibility helper'
  );

  assert.ok(thresholdHandler.includes('const editorGeneration = b2bkingGroupRuleEditorGeneration;'));
  assert.ok(!thresholdHandler.includes('var editorGeneration ='));
  assert.ok(groupSelectionHandler.includes("const targetValue = jQuery(this).data('group');"));
  assert.ok(!groupSelectionHandler.includes('var targetValue ='));
  assert.ok(topSaveHandler.includes("const tempSubmitBtn = document.createElement('button');"));
  assert.ok(!topSaveHandler.includes('var tempSubmitBtn ='));
  assert.ok(rollingVisibility.includes("const conditionType = jQuery('#b2bking_rule_select_applies').val();"));
  assert.ok(rollingVisibility.includes("const rollingGroup = jQuery('#rolling-period-group');"));
  assert.ok(!rollingVisibility.includes('var conditionType ='));
  assert.ok(!rollingVisibility.includes('var rollingGroup ='));
});


test('Group Rule editor uses const for immutable between-field and description snapshots', () => {
  const betweenVisibility = extractBetween(
    'function updateBetweenValuesVisibility() {',
    'function updateFieldDescription() {',
    'Group Rule between values visibility helper'
  );
  const fieldDescription = extractBetween(
    'function updateFieldDescription() {',
    'function updateSourceOptionSelection() {',
    'Group Rule field description helper'
  );

  assert.ok(betweenVisibility.includes("const operator = jQuery('#b2bking_rule_operator').val();"));
  assert.ok(betweenVisibility.includes("const singleGroup = jQuery('#single-value-group');"));
  assert.ok(betweenVisibility.includes("const singleInput = jQuery('#b2bking_rule_threshold');"));
  assert.ok(betweenVisibility.includes("const betweenGroup = jQuery('#between-value-group');"));
  assert.ok(!betweenVisibility.includes('var operator ='));
  assert.ok(!betweenVisibility.includes('var singleGroup ='));
  assert.ok(!betweenVisibility.includes('var singleInput ='));
  assert.ok(!betweenVisibility.includes('var betweenGroup ='));
  assert.ok(fieldDescription.includes("const conditionType = jQuery('#b2bking_rule_select_applies').val();"));
  assert.ok(!fieldDescription.includes('var conditionType ='));
});


test('Group Rule target and preview input snapshots are immutable const locals', () => {
  const targetSelection = extractBetween(
    'function updateTargetGroupSelection() {',
    'function escapeGroupRuleEditorPreviewText(value) {',
    'Group Rule target selection helper'
  );
  const previewInputs = extractBetween(
    'function updateRulePreview() {',
    '// Build condition text',
    'Group Rule preview input snapshots'
  );

  assert.ok(targetSelection.includes(String.raw`const selectedValue = jQuery('input[name="b2bking_rule_target_group"]:checked').val() || jQuery('#b2bking_rule_target_group').val();`));
  assert.ok(!targetSelection.includes('var selectedValue ='));
  assert.ok(previewInputs.includes("const ruleName = jQuery('#b2bking_rule_name').val();"));
  assert.ok(previewInputs.includes("const conditionType = jQuery('#b2bking_rule_select_applies').val();"));
  assert.ok(previewInputs.includes("const operator = jQuery('#b2bking_rule_operator').val();"));
  assert.ok(previewInputs.includes("const rollingDays = jQuery('#b2bking_rule_rolling_days').val();"));
  assert.ok(!previewInputs.includes('var ruleName ='));
  assert.ok(!previewInputs.includes('var conditionType ='));
  assert.ok(!previewInputs.includes('var operator ='));
  assert.ok(!previewInputs.includes('var rollingDays ='));
});


test('Group Rule preview uses const for immutable group and condition-label snapshots', () => {
  const previewFunction = extractBetween(
    'function updateRulePreview() {',
    'function saveRule() {',
    'Group Rule preview renderer'
  );

  assert.match(previewFunction, /const targetGroup = jQuery\('input\[name="b2bking_rule_target_group"\]:checked'\)/);
  assert.match(previewFunction, /const allGroupsSelected = jQuery\('input\[name="b2bking_rule_source_groups"\]:checked'\)/);
  assert.match(previewFunction, /const selectedSourceGroupIds = jQuery\('input\[name="b2bking_rule_source_group_ids\[\]"\]:checked'\)\.map/);
  assert.ok(previewFunction.includes('const sourceGroupsConfigured = allGroupsSelected || selectedSourceGroupIds.length > 0;'));
  assert.ok(previewFunction.includes('const conditionLabels = {'));
  assert.doesNotMatch(previewFunction, /var (targetGroup|allGroupsSelected|selectedSourceGroupIds|sourceGroupsConfigured|conditionLabels) =/);
});


test('Group Rule preview uses const for immutable threshold and operator snapshots', () => {
  const previewFunction = extractBetween(
    'function updateRulePreview() {',
    'function saveRule() {',
    'Group Rule preview renderer'
  );

  assert.ok(previewFunction.includes("const threshold = jQuery('#b2bking_rule_threshold').val();"));
  assert.ok(previewFunction.includes('const currencySymbol = (typeof b2bking_group_rule_pro_editor'));
  assert.ok(previewFunction.includes("const thresholdMin = jQuery('#b2bking_rule_threshold_min').val();"));
  assert.ok(previewFunction.includes("const thresholdMax = jQuery('#b2bking_rule_threshold_max').val();"));
  assert.ok(previewFunction.includes('const operatorLabels = {'));
  assert.doesNotMatch(previewFunction, /var (threshold|currencySymbol|thresholdMin|thresholdMax|operatorLabels) =/);
});


test('Group Rule save handler uses const for immutable form, guard and request bindings', () => {
  const saveFunction = extractBetween(
    'function saveRule() {',
    'function validateGroupRuleForm() {',
    'Group Rule save handler'
  );

  assert.ok(saveFunction.includes("const editorFormElement = document.getElementById('b2bking_group_rule_pro_editor_form');"));
  assert.ok(saveFunction.includes('const editorGeneration = b2bkingGroupRuleEditorGeneration;'));
  assert.ok(saveFunction.includes('const isCurrentEditorSave = function() {'));
  assert.match(saveFunction, /const selectedSourceGroupIds = jQuery\('input\[name="b2bking_rule_source_group_ids\[\]"\]:checked'\)\.map/);
  assert.ok(saveFunction.includes('const formData = {'));
  assert.doesNotMatch(saveFunction, /var (editorFormElement|editorGeneration|isCurrentEditorSave|selectedSourceGroupIds|formData) =/);
});


test('Group Rule save handler uses const for immutable edit and loading snapshots', () => {
  const saveFunction = extractBetween(
    'function saveRule() {',
    'function validateGroupRuleForm() {',
    'Group Rule save handler'
  );

  assert.match(saveFunction, /const ruleId = jQuery\('input\[name="rule_id"\]'\)\.val\(\);/);
  assert.ok(saveFunction.includes("const saveButton = jQuery('#b2bking_group_rule_pro_editor_save');"));
  assert.ok(saveFunction.includes("const saveButtonTop = jQuery('#b2bking_group_rule_pro_editor_save_top');"));
  assert.ok(saveFunction.includes('const loadingStartTime = Date.now();'));
  assert.match(saveFunction, /const isEditing = jQuery\('input\[name="rule_id"\]'\)\.val\(\) \? true : false;/);
  assert.doesNotMatch(saveFunction, /var (ruleId|saveButton|saveButtonTop|loadingStartTime|isEditing) =/);
});


test('Group Rule save response uses const for immutable URL and label snapshots', () => {
  const saveFunction = extractBetween(
    'function saveRule() {',
    'function validateGroupRuleForm() {',
    'Group Rule save handler'
  );

  assert.ok(saveFunction.includes('const wasNewRule = !ruleId && response.data && response.data.rule_id;'));
  assert.ok(saveFunction.includes('const newRuleId = response.data.rule_id;'));
  assert.ok(saveFunction.includes('const currentUrl = new URL(window.location.href);'));
  assert.ok(saveFunction.includes('const updateText = b2bking.grpro_update_rule;'));
  assert.ok(saveFunction.includes('const updatingText = b2bking.grpro_updating;'));
  assert.doesNotMatch(saveFunction, /var (wasNewRule|newRuleId|currentUrl|updateText|updatingText) =/);
});


test('Group Rule preview and description helpers use const for immutable snapshots', () => {
  const previewFunction = extractBetween(
    'function updateRulePreview() {',
    'function saveRule() {',
    'Group Rule preview renderer'
  );
  const descriptionFunction = extractBetween(
    'function updateFieldDescription() {',
    'function updateSourceOptionSelection() {',
    'Group Rule field description helper'
  );

  assert.ok(previewFunction.includes('const selectedGroup = jQuery('));
  assert.ok(previewFunction.includes('const previewParts = [];'));
  assert.ok(descriptionFunction.includes('const currencySymbol = (typeof b2bking_group_rule_pro_editor'));
  assert.ok(descriptionFunction.includes("const isIntegerThreshold = conditionType && ("));
  assert.ok(descriptionFunction.includes("const thresholdStep = isIntegerThreshold ? '1' : '0.01';"));
  assert.doesNotMatch(previewFunction, /var (selectedGroup|previewParts) =/);
  assert.doesNotMatch(descriptionFunction, /var (currencySymbol|isIntegerThreshold|thresholdStep) =/);
});


test('Group Rule source selection and validation helpers use const for DOM snapshots', () => {
  const sourceSelection = extractBetween(
    'function updateSourceOptionSelection() {',
    'function updateTargetGroupSelection() {',
    'Group Rule source selection helper'
  );
  const validation = extractBetween(
    'function validateGroupRuleForm() {',
    'function scrollEditorToTop() {',
    'Group Rule form validation helper'
  );

  assert.match(sourceSelection, /const allGroupsSelected = jQuery\('input\[name="b2bking_rule_source_groups"\]:checked'\)\.val\(\) === 'all_groups';/);
  assert.match(sourceSelection, /const \$selectedGroups = jQuery\('input\[name="b2bking_rule_source_group_ids\[\]"\]:checked'\);/);
  assert.ok(sourceSelection.includes('const selectedGroupCount = $selectedGroups.length;'));
  assert.ok(sourceSelection.includes('const selectedValue = selectedGroupCount > 1 ?'));
  assert.ok(validation.includes("const form = document.getElementById('b2bking_group_rule_pro_editor_form');"));
  assert.doesNotMatch(sourceSelection, /var (allGroupsSelected|selectedGroupCount|selectedValue) =/);
  assert.doesNotMatch(sourceSelection, /var \$selectedGroups =/);
  assert.doesNotMatch(validation, /var form =/);
});


test('Group Rule content checker uses const for immutable input and option snapshots', () => {
  const contentChecker = source.slice(source.indexOf('function checkElementContent($element) {'));

  assert.ok(contentChecker.includes("const elementType = $element.prop('tagName').toLowerCase();"));
  assert.ok(contentChecker.includes('const elementValue = $element.val();'));
  assert.ok(contentChecker.includes("const inputType = $element.attr('type');"));
  assert.ok(contentChecker.includes("const firstOption = $element.find('option:first');"));
  assert.ok(contentChecker.includes('const firstOptionText = firstOption.text().toLowerCase();'));
  assert.doesNotMatch(contentChecker, /var (elementType|elementValue|inputType|firstOption|firstOptionText) =/);
});


test('Group Rule gold-border and content helpers use const for immutable DOM snapshots', () => {
  const goldBorder = extractBetween(
    'function bindGoldBorderEvents() {',
    'function checkAllFormElements() {',
    'Group Rule gold-border event helper'
  );
  const notification = extractBetween(
    'function showSaveSuccessNotification() {',
    '// Gold Border Functionality',
    'Group Rule save notification helper'
  );
  const contentChecker = source.slice(source.indexOf('function checkElementContent($element) {'));

  assert.ok(goldBorder.includes('const fieldSelector ='));
  assert.ok(goldBorder.includes('const target = event.target instanceof Element ? event.target : null;'));
  assert.ok(goldBorder.includes('const field = target ? target.closest(fieldSelector) : null;'));
  assert.ok(notification.includes('const header = jQuery('));
  assert.ok(contentChecker.includes("const isDefaultOption = firstOptionText.includes('select')"));
  assert.doesNotMatch(goldBorder, /var (fieldSelector|target|field) =/);
  assert.doesNotMatch(notification, /var header =/);
  assert.doesNotMatch(contentChecker, /var isDefaultOption =/);
});


test('Group Rule save timing and required-field validation use const snapshots', () => {
  const saveFunction = extractBetween(
    'function saveRule() {',
    'function validateGroupRuleForm() {',
    'Group Rule save handler'
  );
  const validation = extractBetween(
    'function validateGroupRuleForm() {',
    'function scrollEditorToTop() {',
    'Group Rule form validation helper'
  );

  assert.ok(saveFunction.includes('const elapsedTime = Date.now() - loadingStartTime;'));
  assert.ok(saveFunction.includes('const minLoadingTime = 500;'));
  assert.ok(validation.includes("const operator = jQuery('#b2bking_rule_operator').val();"));
  assert.ok(validation.includes("const minEl = document.getElementById('b2bking_rule_threshold_min');"));
  assert.ok(validation.includes("const maxEl = document.getElementById('b2bking_rule_threshold_max');"));
  assert.doesNotMatch(saveFunction, /var (elapsedTime|minLoadingTime) =/);
  assert.doesNotMatch(validation, /var (operator|minEl|maxEl) =/);
});


test('Group Rule rolling validation and success notification use const references', () => {
  const validation = extractBetween(
    'function validateGroupRuleForm() {',
    'function scrollEditorToTop() {',
    'Group Rule form validation helper'
  );
  const notification = extractBetween(
    'function showSaveSuccessNotification() {',
    '// Gold Border Functionality',
    'Group Rule save notification helper'
  );

  assert.ok(validation.includes("const singleEl = document.getElementById('b2bking_rule_threshold');"));
  assert.ok(validation.includes("const conditionType = jQuery('#b2bking_rule_select_applies').val();"));
  assert.ok(validation.includes("const rollingEl = document.getElementById('b2bking_rule_rolling_days');"));
  assert.ok(notification.includes('const notification = jQuery('));
  assert.ok(notification.includes('const editorGeneration = b2bkingGroupRuleEditorGeneration;'));
  assert.doesNotMatch(validation, /var (singleEl|conditionType|rollingEl) =/);
  assert.doesNotMatch(notification, /var (notification|editorGeneration) =/);
});
