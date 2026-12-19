/**
 * B2BKing Grule Individual Editor JavaScript
 */

var b2bkingGroupRuleEditorRoot = window.b2bkingGroupRuleEditorRoot || null;
var b2bkingGroupRuleEditorEventController = window.b2bkingGroupRuleEditorEventController || null;
var b2bkingGroupRuleGoldBorderEventController = window.b2bkingGroupRuleGoldBorderEventController || null;
var b2bkingGroupRuleEditorGeneration = window.b2bkingGroupRuleEditorGeneration || 0;
var b2bkingGroupRuleEditorSubmittingForm = window.b2bkingGroupRuleEditorSubmittingForm || null;
var b2bkingGroupRuleEditorRuleNameTimeout = window.b2bkingGroupRuleEditorRuleNameTimeout || null;
var b2bkingGroupRuleEditorRollingDaysTimeout = window.b2bkingGroupRuleEditorRollingDaysTimeout || null;
var b2bkingGroupRuleEditorThresholdTimeout = window.b2bkingGroupRuleEditorThresholdTimeout || null;
var b2bkingGroupRuleEditorRestoreButtonTimeout = window.b2bkingGroupRuleEditorRestoreButtonTimeout || null;
var b2bkingGroupRuleEditorNotificationTimeout = window.b2bkingGroupRuleEditorNotificationTimeout || null;

function clearGroupRuleEditorTimers() {
    [
        'b2bkingGroupRuleEditorRuleNameTimeout',
        'b2bkingGroupRuleEditorRollingDaysTimeout',
        'b2bkingGroupRuleEditorThresholdTimeout',
        'b2bkingGroupRuleEditorRestoreButtonTimeout',
        'b2bkingGroupRuleEditorNotificationTimeout'
    ].forEach(function(timerName) {
        if (window[timerName]) {
            window.clearTimeout(window[timerName]);
            window[timerName] = null;
        }
    });
}

function isGroupRuleEditorInitialized(root) {
    return !!root &&
        root === b2bkingGroupRuleEditorRoot &&
        !!b2bkingGroupRuleEditorEventController &&
        !b2bkingGroupRuleEditorEventController.signal.aborted &&
        !!b2bkingGroupRuleGoldBorderEventController &&
        !b2bkingGroupRuleGoldBorderEventController.signal.aborted;
}

function cleanupGroupRuleEditor() {
    // Invalidate any response callbacks belonging to the previous editor instance.
    b2bkingGroupRuleEditorGeneration++;

    if (b2bkingGroupRuleEditorEventController) {
        b2bkingGroupRuleEditorEventController.abort();
        b2bkingGroupRuleEditorEventController = null;
    }
    if (b2bkingGroupRuleGoldBorderEventController) {
        b2bkingGroupRuleGoldBorderEventController.abort();
        b2bkingGroupRuleGoldBorderEventController = null;
    }

    clearGroupRuleEditorTimers();
    b2bkingGroupRuleEditorRoot = null;

    if (b2bkingGroupRuleEditorSubmittingForm && !b2bkingGroupRuleEditorSubmittingForm.isConnected) {
        b2bkingGroupRuleEditorSubmittingForm = null;
    }
}

// The global admin shell dispatches this after replacing #wpbody-content via AJAX.
jQuery(document)
    .off('b2bking_ajax_page_loaded.b2bkingGroupRuleEditor')
    .on('b2bking_ajax_page_loaded.b2bkingGroupRuleEditor', function() {
        if (jQuery('.b2bking-rule-builder').length > 0) {
            initGruleIndividualEditor();
        } else {
            cleanupGroupRuleEditor();
        }
    });

jQuery(document).ready(function($) {
    'use strict';
    
    // Initialize Grule Individual Editor (Card-Based)
    initGruleIndividualEditor();
});

// Grule Individual Editor Functions
function initGruleIndividualEditor() {
    // Check if we're on the Editor page.
    const editorRoot = document.querySelector('.b2bking-rule-builder');
    if (!editorRoot) {
        return;
    }

    // Script-ready and the AJAX page-loaded event can both reach this initializer.
    // Keep the active listeners when they already belong to the current editor root.
    if (isGroupRuleEditorInitialized(editorRoot)) {
        return;
    }

    cleanupGroupRuleEditor();
    b2bkingGroupRuleEditorRoot = editorRoot;

    // Initialize form state
    initializeFormState();
    
    // Bind events
    bindEditorEvents();
    
    // Update preview
    updateRulePreview();
}

function initializeFormState() {
    // Show/hide rolling period field based on condition type
    updateRollingPeriodVisibility();
    
    // Show/hide between values based on operator
    updateBetweenValuesVisibility();
    
    // Update field descriptions
    updateFieldDescription();
    
    // Update source option selection
    updateSourceOptionSelection();
    
    // Update target group selection
    updateTargetGroupSelection();
    
    // Initialize gold border functionality
    initializeGoldBorders();
    
    // Update rule preview
    updateRulePreview();
}

function bindEditorEvents() {
    if (b2bkingGroupRuleEditorEventController) {
        b2bkingGroupRuleEditorEventController.abort();
    }
    b2bkingGroupRuleEditorEventController = new AbortController();

    function addNativeEditorListener(types, selector, handler) {
        (Array.isArray(types) ? types : [types]).forEach(function(type) {
            document.addEventListener(type, function(event) {
                const target = event.target instanceof Element ? event.target : null;
                const matchedElement = target ? target.closest(selector) : null;
                if (matchedElement) {
                    handler.call(matchedElement, event);
                }
            }, { signal: b2bkingGroupRuleEditorEventController.signal });
        });
    }
    // Rule name change - immediate preview updates.
    addNativeEditorListener(['input', 'change', 'keyup'], '#b2bking_rule_name', function() {
        if (b2bkingGroupRuleEditorRuleNameTimeout) {
            clearTimeout(b2bkingGroupRuleEditorRuleNameTimeout);
        }
        const editorGeneration = b2bkingGroupRuleEditorGeneration;
        b2bkingGroupRuleEditorRuleNameTimeout = setTimeout(function() {
            b2bkingGroupRuleEditorRuleNameTimeout = null;
            if (editorGeneration === b2bkingGroupRuleEditorGeneration && document.getElementById('b2bking_group_rule_pro_editor_form')) {
                updateRulePreview();
            }
        }, 100);
        // Check for gold border
        checkElementContent(jQuery(this));
    });
    
    // Condition type change
    addNativeEditorListener('change', '#b2bking_rule_select_applies', function() {
        updateRollingPeriodVisibility();
        updateFieldDescription();
        updateRulePreview();
    });
    
    // Operator change
    addNativeEditorListener('change', '#b2bking_rule_operator', function() {
        updateBetweenValuesVisibility();
        updateRulePreview();
    });
    
    // Rolling days change - multiple events for immediate feedback.
    addNativeEditorListener(['input', 'change', 'keyup'], '#b2bking_rule_rolling_days', function() {
        if (b2bkingGroupRuleEditorRollingDaysTimeout) {
            clearTimeout(b2bkingGroupRuleEditorRollingDaysTimeout);
        }
        const editorGeneration = b2bkingGroupRuleEditorGeneration;
        b2bkingGroupRuleEditorRollingDaysTimeout = setTimeout(function() {
            b2bkingGroupRuleEditorRollingDaysTimeout = null;
            if (editorGeneration === b2bkingGroupRuleEditorGeneration && document.getElementById('b2bking_group_rule_pro_editor_form')) {
                updateRulePreview();
            }
        }, 100);
    });
    
    // Threshold values change - multiple events for immediate feedback.
    addNativeEditorListener(['input', 'change', 'keyup'], '#b2bking_rule_threshold, #b2bking_rule_threshold_min, #b2bking_rule_threshold_max', function() {
        if (b2bkingGroupRuleEditorThresholdTimeout) {
            clearTimeout(b2bkingGroupRuleEditorThresholdTimeout);
        }
        const editorGeneration = b2bkingGroupRuleEditorGeneration;
        b2bkingGroupRuleEditorThresholdTimeout = setTimeout(function() {
            b2bkingGroupRuleEditorThresholdTimeout = null;
            if (editorGeneration === b2bkingGroupRuleEditorGeneration && document.getElementById('b2bking_group_rule_pro_editor_form')) {
                updateRulePreview();
            }
        }, 100);
    });
    
    // Group selection
    addNativeEditorListener('click', '.group-option', function() {
        jQuery('.group-option').removeClass('selected');
        jQuery(this).addClass('selected');
        const targetValue = jQuery(this).data('group');
        // Sync hidden radios for native validation
        jQuery('input[name="b2bking_rule_target_group"]').prop('checked', false);
        jQuery('input[name="b2bking_rule_target_group"][value="' + targetValue + '"]').prop('checked', true);
        updateRulePreview();
    });
    
    // "All Groups" is exclusive; individual source groups can be multi-selected.
    addNativeEditorListener('change', '.source-option input[type="radio"], .source-option input[type="checkbox"]', function() {
        if (this.type === 'radio') {
            jQuery('input[name="b2bking_rule_source_group_ids[]"]').prop('checked', false);
        } else {
            jQuery('input[name="b2bking_rule_source_groups"]').prop('checked', false);
        }
        updateSourceOptionSelection();
        updateRulePreview();
    });
    
    // Form submission
    addNativeEditorListener('submit', '#b2bking_group_rule_pro_editor_form', function(e) {
        e.preventDefault();
        saveRule();
    });
    
    // Top save button click
    addNativeEditorListener('click', '#b2bking_group_rule_pro_editor_save_top', function(e) {
        e.preventDefault();
        
        // Create a temporary submit button to trigger native validation
        const tempSubmitBtn = document.createElement('button');
        tempSubmitBtn.type = 'submit';
        tempSubmitBtn.style.display = 'none';
        jQuery('#b2bking_group_rule_pro_editor_form').append(tempSubmitBtn);
        tempSubmitBtn.click();
        jQuery(tempSubmitBtn).remove();
    });
    
    // Cancel button
    addNativeEditorListener('click', '#b2bking_group_rule_pro_editor_cancel', function() {
        if (confirm(b2bking.grpro_confirm_cancel)) {
            if (typeof b2bking !== 'undefined' && b2bking.ajax_pages_load === 'enabled') {
                page_switch('group_rules_pro');
            } else {
                window.location.href = b2bking_group_rule_pro_editor.main_page_url;
            }
        }
    });
    
    // Message close button
    addNativeEditorListener('click', '.b2bking_group_rule_pro_editor_message_close', function() {
        jQuery('.b2bking_group_rule_pro_editor_message').fadeOut();
    });
    
    // View affected customers button
    addNativeEditorListener('click', '#view-affected-customers', function() {
        alert(b2bking.grpro_affected_customers_preview);
    });
}

function updateRollingPeriodVisibility() {
    const conditionType = jQuery('#b2bking_rule_select_applies').val();
    const rollingGroup = jQuery('#rolling-period-group');
    
    if (conditionType === 'spent_rolling' || conditionType === 'order_count_rolling') {
        rollingGroup.show();
    } else {
        rollingGroup.hide();
    }
}

function updateBetweenValuesVisibility() {
    const operator = jQuery('#b2bking_rule_operator').val();
    const singleGroup = jQuery('#single-value-group');
    const singleInput = jQuery('#b2bking_rule_threshold');
    const betweenGroup = jQuery('#between-value-group');

    if (operator === 'between') {
        singleGroup.hide();
        singleInput.prop('required', false);
        betweenGroup.show();
    } else {
        singleGroup.show();
        singleInput.prop('required', true);
        betweenGroup.hide();
    }
}

function updateFieldDescription() {
    const conditionType = jQuery('#b2bking_rule_select_applies').val();
    const currencySymbol = (typeof b2bking_group_rule_pro_editor !== 'undefined' && b2bking_group_rule_pro_editor.currency_symbol)
        ? b2bking_group_rule_pro_editor.currency_symbol
        : '$';
    var prefix = currencySymbol;
    const isIntegerThreshold = conditionType && (
        conditionType.includes('order_count') || conditionType.includes('days_since')
    );
    const thresholdStep = isIntegerThreshold ? '1' : '0.01';
    jQuery('#b2bking_rule_threshold, #b2bking_rule_threshold_min, #b2bking_rule_threshold_max').attr('step', thresholdStep);
    
    // Update prefix based on condition type
    if (conditionType && conditionType.includes('order_count')) {
        prefix = '#';
    } else if (conditionType && conditionType.includes('days_since')) {
        prefix = '';
    }
    
    jQuery('#value-prefix, #min-value-prefix, #max-value-prefix').text(prefix);
}

function updateSourceOptionSelection() {
    const allGroupsSelected = jQuery('input[name="b2bking_rule_source_groups"]:checked').val() === 'all_groups';
    const $selectedGroups = jQuery('input[name="b2bking_rule_source_group_ids[]"]:checked');
    const selectedGroupCount = $selectedGroups.length;

    jQuery('.source-option').removeClass('selected');
    if (allGroupsSelected) {
        jQuery('input[name="b2bking_rule_source_groups"]:checked').closest('.source-option').addClass('selected');
        jQuery('#b2bking_rule_source_groups_proxy').val('all_groups');
    } else {
        $selectedGroups.each(function() {
            jQuery(this).closest('.source-option').addClass('selected');
        });
        const selectedValue = selectedGroupCount > 1 ? 'multiple_options' :
            (selectedGroupCount === 1 ? 'group_' + $selectedGroups.first().val() : '');
        jQuery('#b2bking_rule_source_groups_proxy').val(selectedValue);
    }
}

function updateTargetGroupSelection() {
    const selectedValue = jQuery('input[name="b2bking_rule_target_group"]:checked').val() || jQuery('#b2bking_rule_target_group').val();
    jQuery('.group-option').removeClass('selected');
    if (selectedValue) {
        jQuery('.group-option[data-group="' + selectedValue + '"]').addClass('selected');
    }
}

function escapeGroupRuleEditorPreviewText(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function(character) {
        return {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        }[character];
    });
}

function updateRulePreview() {
    const ruleName = jQuery('#b2bking_rule_name').val();
    const conditionType = jQuery('#b2bking_rule_select_applies').val();
    const operator = jQuery('#b2bking_rule_operator').val();
    const rollingDays = jQuery('#b2bking_rule_rolling_days').val();
    const threshold = jQuery('#b2bking_rule_threshold').val();
    const currencySymbol = (typeof b2bking_group_rule_pro_editor !== 'undefined' && b2bking_group_rule_pro_editor.currency_symbol)
        ? b2bking_group_rule_pro_editor.currency_symbol
        : '$';
    const thresholdMin = jQuery('#b2bking_rule_threshold_min').val();
    const thresholdMax = jQuery('#b2bking_rule_threshold_max').val();
    const targetGroup = jQuery('input[name="b2bking_rule_target_group"]:checked').val() || jQuery('#b2bking_rule_target_group').val();
    const allGroupsSelected = jQuery('input[name="b2bking_rule_source_groups"]:checked').val() === 'all_groups';
    const selectedSourceGroupIds = jQuery('input[name="b2bking_rule_source_group_ids[]"]:checked').map(function() {
        return jQuery(this).val();
    }).get();
    const sourceGroupsConfigured = allGroupsSelected || selectedSourceGroupIds.length > 0;
    
    // Build condition text
    var conditionText = '';
    if (conditionType) {
        const conditionLabels = {
            'total_spent': b2bking.grpro_total_amount_spent,
            'spent_rolling': b2bking.grpro_amount_spent_rolling.replace('%d', rollingDays || '90'),
            'spent_yearly': b2bking.grpro_amount_spent_yearly,
            'spent_quarterly': b2bking.grpro_amount_spent_quarterly,
            'spent_monthly': b2bking.grpro_amount_spent_monthly,
            'spent_current_year': b2bking.grpro_amount_spent_current_year,
            'spent_current_quarter': b2bking.grpro_amount_spent_current_quarter,
            'spent_current_month': b2bking.grpro_amount_spent_current_month,
            'order_count_total': b2bking.grpro_total_number_orders,
            'order_count_rolling': b2bking.grpro_number_orders_rolling.replace('%d', rollingDays || '90'),
            'order_count_yearly': b2bking.grpro_number_orders_yearly,
            'order_count_quarterly': b2bking.grpro_number_orders_quarterly,
            'order_count_monthly': b2bking.grpro_number_orders_monthly,
            'order_count_current_year': b2bking.grpro_number_orders_current_year,
            'order_count_current_quarter': b2bking.grpro_number_orders_current_quarter,
            'order_count_current_month': b2bking.grpro_number_orders_current_month,
            'days_since_first_order': b2bking.grpro_days_since_first_order,
            'days_since_last_order': b2bking.grpro_days_since_last_order
        };
        
        conditionText = conditionLabels[conditionType] || conditionType;
    }
    
    // Build operator text
    var operatorText = '';
    if (operator) {
        const operatorLabels = {
            'greater': b2bking.grpro_greater_than,
            'greater_equal': b2bking.grpro_greater_than_or_equal,
            'less': b2bking.grpro_less_than,
            'less_equal': b2bking.grpro_less_than_or_equal,
            'between': b2bking.grpro_between
        };
        
        operatorText = operatorLabels[operator] || operator;
    }
    
    // Build value text
    var valueText = '';
    if (operator === 'between') {
        var prefix = '';
        if (conditionType && conditionType.includes('order_count')) {
            prefix = '#';
        } else if (conditionType && conditionType.includes('spent')) {
            prefix = currencySymbol;
        }
        valueText = prefix + (thresholdMin || '0') + ' ' + b2bking.grpro_and + ' ' + prefix + (thresholdMax || '0');
    } else {
        var prefix = '';
        if (conditionType && conditionType.includes('order_count')) {
            prefix = '#';
        } else if (conditionType && conditionType.includes('spent')) {
            prefix = currencySymbol;
        }
        valueText = prefix + (threshold || '0');
    }
    
    // Build target group text
    var targetGroupText = '';
    if (targetGroup) {
        const selectedGroup = jQuery('.group-option[data-group="' + targetGroup + '"] .group-name').text();
        targetGroupText = selectedGroup || b2bking.grpro_selected_group;
    }
    
    // Build source groups text
    var sourceGroupsText = '';
    if (allGroupsSelected) {
        sourceGroupsText = b2bking.grpro_all_groups;
    } else if (selectedSourceGroupIds.length === 1) {
        sourceGroupsText = jQuery('.source-option input[value="' + selectedSourceGroupIds[0] + '"]').closest('.source-option').find('strong').text();
    } else if (selectedSourceGroupIds.length > 1) {
        sourceGroupsText = selectedSourceGroupIds.length + ' ' + b2bking.grpro_selected_group;
    }
    
    // Progressive preview - show what's configured so far
    const previewParts = [];
    var previewText = '';
    
    if (conditionType) {
        previewParts.push('<strong>' + escapeGroupRuleEditorPreviewText(conditionText) + '</strong>');
    }
    
    if (operator && conditionType) {
        previewParts.push(escapeGroupRuleEditorPreviewText(b2bking.grpro_is) + ' <strong>' + escapeGroupRuleEditorPreviewText(operatorText) + '</strong>');
    }
    
    if ((threshold || (thresholdMin && thresholdMax)) && operator && conditionType) {
        previewParts.push('<strong>' + escapeGroupRuleEditorPreviewText(valueText) + '</strong>');
    }
    
    if (targetGroup && previewParts.length > 0) {
        previewParts.push(escapeGroupRuleEditorPreviewText(b2bking.grpro_move_to_arrow) + ' <strong>' + escapeGroupRuleEditorPreviewText(targetGroupText) + '</strong>');
    }
    
    if (sourceGroupsConfigured && previewParts.length > 0) {
        previewParts.unshift(escapeGroupRuleEditorPreviewText(b2bking.grpro_when) + ' <strong>' + escapeGroupRuleEditorPreviewText(sourceGroupsText) + '</strong>');
    }
    
    if (previewParts.length > 0) {
        previewText = previewParts.join(' ');
    } else {
        previewText = escapeGroupRuleEditorPreviewText(b2bking.grpro_configure_rule_preview);
    }
    
    // Add rule name if provided, with visual separation
    var fullPreviewText = '';
    if (ruleName && ruleName.trim() !== '') {
        fullPreviewText = '<div style="font-size: 15px; font-weight: 600; color: #191821; margin-bottom: 8px;">' + escapeGroupRuleEditorPreviewText(ruleName) + '</div>' + previewText;
    } else {
        fullPreviewText = previewText;
    }
    
    jQuery('#rule-preview-text').html(fullPreviewText);
    
    // Update card summaries
    if (conditionType && operator && (threshold || (thresholdMin && thresholdMax))) {
        jQuery('#condition-summary').text(conditionText + ' ' + operatorText + ' ' + valueText);
    }
    
    if (targetGroup) {
        jQuery('#action-summary').text(b2bking.grpro_move_to.replace('%s', targetGroupText));
    }
    
    if (sourceGroupsConfigured) {
        jQuery('#source-summary').text(sourceGroupsText);
    }
}

// Save guard is per-form so an old request cannot block a newly opened editor.
function saveRule() {
    const editorFormElement = document.getElementById('b2bking_group_rule_pro_editor_form');
    if (!editorFormElement || b2bkingGroupRuleEditorSubmittingForm === editorFormElement) {
        return;
    }

    const editorGeneration = b2bkingGroupRuleEditorGeneration;
    const isCurrentEditorSave = function() {
        return editorGeneration === b2bkingGroupRuleEditorGeneration && editorFormElement.isConnected;
    };

    b2bkingGroupRuleEditorSubmittingForm = editorFormElement;

    // Validate form.
    if (!validateGroupRuleForm()) {
        if (b2bkingGroupRuleEditorSubmittingForm === editorFormElement) {
            b2bkingGroupRuleEditorSubmittingForm = null;
        }
        return;
    }
        
    // Get form data
    const selectedSourceGroupIds = jQuery('input[name="b2bking_rule_source_group_ids[]"]:checked').map(function() {
        return jQuery(this).val();
    }).get();

    const formData = {
        action: 'b2bking_group_rules_pro_save_rule',
        nonce: b2bking.security,
        rule_name: jQuery('#b2bking_rule_name').val(),
        rule_applies: jQuery('#b2bking_rule_select_applies').val(),
        rule_operator: jQuery('#b2bking_rule_operator').val(),
        rule_threshold: jQuery('#b2bking_rule_threshold').val(),
        rule_threshold_min: jQuery('#b2bking_rule_threshold_min').val(),
        rule_threshold_max: jQuery('#b2bking_rule_threshold_max').val(),
        rule_rolling_days: jQuery('#b2bking_rule_rolling_days').val(),
        rule_source_groups: jQuery('input[name="b2bking_rule_source_groups"]:checked').val() || (selectedSourceGroupIds.length > 1 ? 'multiple_options' : (selectedSourceGroupIds.length === 1 ? 'group_' + selectedSourceGroupIds[0] : '')),
        rule_source_group_ids: selectedSourceGroupIds,
        rule_target_group: jQuery('input[name="b2bking_rule_target_group"]:checked').val() || jQuery('#b2bking_rule_target_group').val()
    };
    
    // Add rule ID if editing
    const ruleId = jQuery('input[name="rule_id"]').val();
    if (ruleId) {
        formData.rule_id = ruleId;
    }
    
    // Show loading state for both buttons
    const saveButton = jQuery('#b2bking_group_rule_pro_editor_save');
    const saveButtonTop = jQuery('#b2bking_group_rule_pro_editor_save_top');
    var originalText = saveButton.find('.btn-text').text();
    const loadingStartTime = Date.now();
    const isEditing = jQuery('input[name="rule_id"]').val() ? true : false;
    
    // Disable both buttons
    saveButton.prop('disabled', true);
    saveButtonTop.prop('disabled', true);
    
    // Hide checkmark and show loader for both buttons
    saveButton.find('.btn-checkmark').hide();
    saveButton.find('.btn-loader').show();
    saveButtonTop.find('.btn-checkmark').hide();
    saveButtonTop.find('.btn-loader').show();
    
    // Change text content for both buttons
    saveButton.find('.btn-text').text(isEditing ? b2bking.grpro_updating : b2bking.grpro_creating);
    saveButtonTop.find('.btn-text').text(isEditing ? b2bking.grpro_updating : b2bking.grpro_creating);
    
    // Submit via AJAX
    jQuery.ajax({
        url: ajaxurl,
        type: 'POST',
        data: formData,
        success: function(response) {
            if (!isCurrentEditorSave()) {
                return;
            }
            if (response.success) {
                showMessageEditor('success', b2bking.grpro_rule_saved_successfully, 1000, true);
                showSaveSuccessNotification();
                scrollEditorToTop();

                const wasNewRule = !ruleId && response.data && response.data.rule_id;
                if (wasNewRule) {
                    const newRuleId = response.data.rule_id;

                    if (!jQuery('input[name="rule_id"]').length) {
                        jQuery('#b2bking_group_rule_pro_editor_form').append('<input type="hidden" name="rule_id" value="' + newRuleId + '">');
                    } else {
                        jQuery('input[name="rule_id"]').val(newRuleId);
                    }

                    const currentUrl = new URL(window.location.href);
                    currentUrl.searchParams.set('rule_id', newRuleId);
                    window.history.pushState({}, '', currentUrl.toString());

                    jQuery('.b2bking_group_rule_pro_editor_header_text h1').text(b2bking.grpro_edit_group_rule);

                    const updateText = b2bking.grpro_update_rule;
                    const updatingText = b2bking.grpro_updating;

                    jQuery('#b2bking_group_rule_pro_editor_save .btn-text').text(updateText);
                    jQuery('#b2bking_group_rule_pro_editor_save_top .btn-text').text(updateText);
                    jQuery('#b2bking_group_rule_pro_editor_save .btn-loading-text').text(updatingText);
                    jQuery('#b2bking_group_rule_pro_editor_save_top .btn-loading-text').text(updatingText);

                    originalText = updateText;
                }
            } else {
                showMessageEditor('error', response.data || b2bking.grpro_error_saving_rule);
            }
        },
        error: function(xhr, status, error) {
            if (!isCurrentEditorSave()) {
                return;
            }
            showMessageEditor('error', b2bking.grpro_error_saving_rule_retry);
        },
        complete: function() {
            if (b2bkingGroupRuleEditorSubmittingForm === editorFormElement) {
                b2bkingGroupRuleEditorSubmittingForm = null;
            }
            if (!isCurrentEditorSave()) {
                return;
            }

            // Ensure minimum loading time of 0.5 seconds
            const elapsedTime = Date.now() - loadingStartTime;
            const minLoadingTime = 500; // 0.5 seconds
            
            if (elapsedTime < minLoadingTime) {
                if (b2bkingGroupRuleEditorRestoreButtonTimeout) {
                    clearTimeout(b2bkingGroupRuleEditorRestoreButtonTimeout);
                }
                b2bkingGroupRuleEditorRestoreButtonTimeout = setTimeout(function() {
                    b2bkingGroupRuleEditorRestoreButtonTimeout = null;
                    if (isCurrentEditorSave()) {
                        restoreButtonState();
                    }
                }, minLoadingTime - elapsedTime);
            } else {
                restoreButtonState();
            }
            
            function restoreButtonState() {
                saveButton.prop('disabled', false);
                saveButtonTop.prop('disabled', false);
                saveButton.find('.btn-text').text(originalText);
                saveButtonTop.find('.btn-text').text(originalText);
                // Show checkmark and hide loader for both buttons
                saveButton.find('.btn-checkmark').show();
                saveButton.find('.btn-loader').hide();
                saveButtonTop.find('.btn-checkmark').show();
                saveButtonTop.find('.btn-loader').hide();
            }
        }
    });
}

function validateGroupRuleForm() {
    const form = document.getElementById('b2bking_group_rule_pro_editor_form');

    // Clear previous custom validity
    jQuery('#b2bking_rule_threshold, #b2bking_rule_threshold_min, #b2bking_rule_threshold_max, #b2bking_rule_rolling_days').each(function(){
        this.setCustomValidity('');
    });

    // Conditional validations via customValidity so native bubble is used
    const operator = jQuery('#b2bking_rule_operator').val();
    if (operator === 'between') {
        const minEl = document.getElementById('b2bking_rule_threshold_min');
        const maxEl = document.getElementById('b2bking_rule_threshold_max');
        if (!jQuery(minEl).val()) {
            minEl.setCustomValidity(b2bking.grpro_between_values_required);
        }
        if (!jQuery(maxEl).val()) {
            maxEl.setCustomValidity(b2bking.grpro_between_values_required);
        }
    } else {
        const singleEl = document.getElementById('b2bking_rule_threshold');
        if (!jQuery(singleEl).val()) {
            singleEl.setCustomValidity(b2bking.grpro_threshold_value_required);
        }
    }

    const conditionType = jQuery('#b2bking_rule_select_applies').val();
    if ((conditionType === 'spent_rolling' || conditionType === 'order_count_rolling')) {
        const rollingEl = document.getElementById('b2bking_rule_rolling_days');
        if (!jQuery(rollingEl).val()) {
            rollingEl.setCustomValidity(b2bking.grpro_rolling_period_required);
        }
    }

    // Sync source proxy and selected state before native validation.
    updateSourceOptionSelection();

    // Use native validation bubbles
    if (!form.checkValidity()) {
        form.reportValidity();
        return false;
    }

    return true;
}

function scrollEditorToTop() {
    jQuery('html, body').stop(true, false).animate({ scrollTop: 0 }, 300);
}

function showMessageEditor(type, message, time = 3000, hidepreview = false) {
    var previewElement = null;
    var previewWasVisible = false;

    if (hidepreview === true) {
        previewElement = jQuery('.b2bking-rule-preview');
        if (previewElement.length) {
            previewWasVisible = previewElement.is(':visible');
            if (previewWasVisible) {
                previewElement.stop(true, true).fadeOut(150);
            }
        }
    }

    if (typeof Swal !== 'undefined') {
        const Toast = Swal.mixin({
            toast: true,
            position: 'bottom-end',
            showConfirmButton: false,
            timer: time,
            timerProgressBar: false,
            didOpen: (toast) => {
                toast.addEventListener('mouseenter', Swal.stopTimer)
                toast.addEventListener('mouseleave', Swal.resumeTimer)
            }
        });

        const icon = type === 'success' ? 'success' : (type === 'error' ? 'error' : 'info');
        
        Toast.fire({
            icon: icon,
            title: message
        }).then(function() {
            if (hidepreview === true && previewElement && previewWasVisible) {
                previewElement.stop(true, true).fadeIn(150);
            }
        });
    } else {
        alert(message);
        if (hidepreview === true && previewElement && previewWasVisible) {
            previewElement.stop(true, true).fadeIn(150);
        }
    }
}

function showSaveSuccessNotification() {
    const header = jQuery('.b2bking_group_rule_pro_editor_header');

    jQuery('.b2bking_group_rule_pro_editor_save_success_notification').remove();

    const notification = jQuery('<div class="b2bking_group_rule_pro_editor_save_success_notification">' +
        '<div class="b2bking_group_rule_pro_editor_save_success_notification_content">' +
        '<svg class="b2bking_group_rule_pro_editor_save_success_notification_icon" width="20" height="20" viewBox="0 0 20 20" fill="none">' +
        '<path d="M16.6667 5L7.50004 14.1667L3.33337 10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>' +
        '<span class="b2bking_group_rule_pro_editor_save_success_notification_text">' + escapeGroupRuleEditorPreviewText(b2bking.grpro_rule_saved_successfully) + '</span>' +
        '</div>' +
        '</div>');

    header.before(notification);

    if (b2bkingGroupRuleEditorNotificationTimeout) {
        clearTimeout(b2bkingGroupRuleEditorNotificationTimeout);
    }
    const editorGeneration = b2bkingGroupRuleEditorGeneration;
    b2bkingGroupRuleEditorNotificationTimeout = setTimeout(function() {
        b2bkingGroupRuleEditorNotificationTimeout = null;
        if (editorGeneration === b2bkingGroupRuleEditorGeneration && notification[0].isConnected) {
            notification.addClass('show');
        }
    }, 10);
}

// Gold Border Functionality - Name and Conditions Only
function initializeGoldBorders() {
    // Check all form elements on initialization
    checkAllFormElements();
    
    // Bind events to name and condition elements only
    bindGoldBorderEvents();
}

function bindGoldBorderEvents() {
    if (b2bkingGroupRuleGoldBorderEventController) {
        b2bkingGroupRuleGoldBorderEventController.abort();
    }
    b2bkingGroupRuleGoldBorderEventController = new AbortController();

    // One delegated path covers the rule name and both existing/dynamically added condition fields.
    const fieldSelector = '#b2bking_group_rule_pro_editor_main_container #b2bking_rule_name, ' +
        '#b2bking_group_rule_pro_editor_main_container .condition-builder input, ' +
        '#b2bking_group_rule_pro_editor_main_container .condition-builder select';

    ['input', 'change', 'keyup'].forEach(function(type) {
        document.addEventListener(type, function(event) {
            const target = event.target instanceof Element ? event.target : null;
            const field = target ? target.closest(fieldSelector) : null;
            if (field) {
                checkElementContent(jQuery(field));
            }
        }, { signal: b2bkingGroupRuleGoldBorderEventController.signal });
    });
}

function checkAllFormElements() {
    // Check rule name input
    jQuery('#b2bking_group_rule_pro_editor_main_container #b2bking_rule_name').each(function() {
        checkElementContent(jQuery(this));
    });
    
    // Check condition elements
    jQuery('#b2bking_group_rule_pro_editor_main_container .condition-builder input, #b2bking_group_rule_pro_editor_main_container .condition-builder select').each(function() {
        checkElementContent(jQuery(this));
    });
}

function checkElementContent($element) {
    var hasContent = false;
    const elementType = $element.prop('tagName').toLowerCase();
    const elementValue = $element.val();
    
    if (elementType === 'input') {
        const inputType = $element.attr('type');
        if (inputType === 'checkbox' || inputType === 'radio') {
            hasContent = $element.is(':checked');
        } else {
            hasContent = elementValue && elementValue.trim() !== '';
        }
    } else if (elementType === 'select') {
        // Check if it's not the default "select x" option
        const firstOption = $element.find('option:first');
        const firstOptionText = firstOption.text().toLowerCase();
        const isDefaultOption = firstOptionText.includes('select') || firstOptionText.includes('—') || firstOptionText === '';
        
        if (isDefaultOption) {
            hasContent = elementValue && elementValue !== '' && elementValue !== firstOption.val();
        } else {
            hasContent = elementValue && elementValue !== '';
        }
    }
    
    // Add or remove the has-content class
    if (hasContent) {
        $element.addClass('has-content');
    } else {
        $element.removeClass('has-content');
    }
}
