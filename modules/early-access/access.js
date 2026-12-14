/**
 * B2BKing Early Access Features JavaScript
 */

(function($) {
    'use strict';

    // The manager class stays private to this IIFE; only the loader state is shared.
    window.b2bkingEarlyAccessScriptLoading = false;

    class B2BKingEarlyAccessManager {
        constructor() {
            this.currentCategory = 'all';
            this.features = {};
            this.linkMapping = {
                'group_rules': {
                    old: 'edit.php?post_type=b2bking_grule',
                    new: 'admin.php?page=b2bking_group_rules_pro'
                },
                'dynamic_rules': {
                    old: 'edit.php?post_type=b2bking_rule',
                    new: 'admin.php?page=b2bking_dynamic_rules_pro'
                }
            };
            this.linkStates = {}; // Track which link each feature should use
            this.toggleTimeouts = {}; // Keep feature requests locked until the server responds.
            this.pageGeneration = 0;
            this.pageTimeouts = new Set();
            this.pageRoot = null;
            this.init();
        }

        init() {
            this.activatePage();
            this.bindEvents();
            this.initializeFeatures();
            this.initializeLinkStates();
            this.interceptNavigation();
            this.animateCards();
        }

        // Reuse the one manager and its document listeners while refreshing the
        // page-owned data when the admin AJAX loader inserts a new Early Access root.
        reinitialize() {
            const pageChanged = this.activatePage();
            if (!this.pageRoot) {
                return;
            }

            this.currentCategory = 'all';
            this.features = {};
            this.linkStates = {};
            this.initializeFeatures();
            this.initializeLinkStates();

            if (pageChanged) {
                this.animateCards();
            }
        }

        activatePage() {
            const nextRoot = document.getElementById('b2bking_early_access_wrapper');
            if (!nextRoot) {
                this.cleanupPage();
                return false;
            }

            if (nextRoot === this.pageRoot) {
                return false;
            }

            this.pageGeneration += 1;
            this.clearPageTimeouts();
            this.pageRoot = nextRoot;
            this.currentCategory = 'all';
            this.features = {};
            this.linkStates = {};
            return true;
        }

        cleanupPage() {
            if (this.pageRoot || this.pageTimeouts.size) {
                this.pageGeneration += 1;
            }
            this.clearPageTimeouts();
            this.pageRoot = null;
            this.currentCategory = 'all';
            this.features = {};
            this.linkStates = {};
        }

        clearPageTimeouts() {
            this.pageTimeouts.forEach((timerId) => window.clearTimeout(timerId));
            this.pageTimeouts.clear();
        }

        isCurrentPage(generation, root, element) {
            return generation === this.pageGeneration &&
                root === this.pageRoot &&
                !!root &&
                root.isConnected &&
                (!element || root.contains(element));
        }

        schedulePageTimeout(callback, delay, generation = this.pageGeneration, root = this.pageRoot) {
            const timerId = window.setTimeout(() => {
                this.pageTimeouts.delete(timerId);
                if (!this.isCurrentPage(generation, root)) {
                    return;
                }
                callback();
            }, delay);
            this.pageTimeouts.add(timerId);
            return timerId;
        }

        bindEvents() {
            // Native delegation keeps feature controls working after AJAX-loaded content updates.
            const addDelegatedListener = (type, selector, handler) => {
                document.addEventListener(type, function(event) {
                    const target = event.target instanceof Element ? event.target : null;
                    const matchedElement = target ? target.closest(selector) : null;
                    if (matchedElement) {
                        handler(event, matchedElement);
                    }
                });
            };

            addDelegatedListener('click', '.b2bking-category-tab', (event, element) => this.handleCategoryChange(event, element));
            addDelegatedListener('change', '.b2bking-feature-enabled', (event, element) => this.handleFeatureToggle(event, element));
            addDelegatedListener('click', '.b2bking-feature-info-btn', (event, element) => this.handleFeatureInfo(event, element));
            addDelegatedListener('click', '.b2bking-info-icon', (event) => this.handleSafetyInfo(event));
            addDelegatedListener('click', '.b2bking-header-utility-tab', (event, element) => this.handleUtilityTab(event, element));

            // Modal controls remain delegated so modal markup can be replaced safely.
            addDelegatedListener('click', '.b2bking-modal-close', () => this.closeModal());
            addDelegatedListener('click', '.b2bking-modal', (event, modal) => {
                if (event.target === modal) {
                    this.closeModal();
                }
            });

            // Keyboard navigation and feedback form controls.
            document.addEventListener('keydown', this.handleKeyboardNavigation.bind(this));
            addDelegatedListener('submit', '#b2bking-feedback-form', (event, form) => this.handleFeedbackSubmit(event, form));
            addDelegatedListener('click', '#b2bking-feedback-cancel', () => this.closeModal());
        }

        initializeFeatures() {
            // Initialize features from localized data
            if (typeof b2bking_early_access !== 'undefined' && b2bking_early_access.features_data) {
                b2bking_early_access.features_data.forEach(feature => {
                    this.features[feature.id] = {
                        enabled: feature.enabled,
                        title: feature.title,
                        description: feature.description,
                        categories: feature.categories || (feature.category ? [feature.category] : []),
                        version: feature.version,
                        status: feature.status,
                        impact: feature.impact,
                        notes: feature.notes || ''
                    };
                });
            }
        }

        handleCategoryChange(e, element) {
            e.preventDefault();
            const $tab = $(element);
            const category = $tab.data('category');
            
            // Update active tab
            $('.b2bking-category-tab').removeClass('active');
            $tab.addClass('active');
            
            this.currentCategory = category;
            this.filterFeatures(category);
        }

        filterFeatures(category) {
            if (!this.pageRoot || !this.pageRoot.isConnected) {
                return;
            }

            const $cards = $(this.pageRoot).find('.b2bking-feature-card');
            $cards.each(function() {
                const $card = $(this);
                const cardCategories = String($card.data('category') || '').split(' ');

                if (category === 'all' || cardCategories.includes(category)) {
                    $card.show().addClass('b2bking-card-visible');
                } else {
                    $card.hide().removeClass('b2bking-card-visible');
                }
            });

            this.animateCards();

            // Re-enable hover effects only while this same page remains active.
            const generation = this.pageGeneration;
            const root = this.pageRoot;
            this.schedulePageTimeout(() => {
                $(root).find('.b2bking-feature-card.b2bking-card-visible').each(function() {
                    this.offsetHeight;
                });
            }, 50, generation, root);
        }

        handleFeatureToggle(e, element) {
            const $toggle = $(element);
            const featureId = $toggle.data('feature-id');
            const enabled = $toggle.is(':checked');
            const generation = this.pageGeneration;
            const pageRoot = this.pageRoot;
            const toggleElement = $toggle[0];

            if (!this.isCurrentPage(generation, pageRoot, toggleElement)) {
                return;
            }

            // Do not allow a second toggle while the previous server mutation is pending.
            if (this.toggleTimeouts[featureId]) {
                e.preventDefault();
                e.stopPropagation();
                return;
            }

            this.toggleTimeouts[featureId] = true;
            $toggle.prop('disabled', true);

            const $toggleSwitch = $toggle.closest('.b2bking-toggle-switch');
            const toggleSwitchElement = $toggleSwitch[0];
            $toggleSwitch.addClass('disabled');

            this.schedulePageTimeout(() => {
                if (toggleSwitchElement && toggleSwitchElement.isConnected) {
                    toggleSwitchElement.classList.remove('disabled');
                }
            }, 700, generation, pageRoot);

            const $card = $toggle.closest('.b2bking-feature-card');
            const cardElement = $card[0];
            if (enabled) {
                $card.addClass('b2bking-status-enabling');
            } else {
                $card.addClass('b2bking-status-disabling');
            }

            this.updateFeatureStatus(featureId, enabled);

            const isCurrentToggle = () =>
                this.isCurrentPage(generation, pageRoot, toggleElement) &&
                !!toggleSwitchElement && toggleSwitchElement.isConnected &&
                !!cardElement && cardElement.isConnected;

            // The feature mutation is allowed to finish on the server. Only its UI
            // callbacks are ignored after this page/root has been replaced.
            $.ajax({
                url: typeof ajaxurl !== 'undefined' ? ajaxurl : (typeof b2bking_early_access !== 'undefined' ? b2bking_early_access.ajax_url : ''),
                type: 'POST',
                timeout: 15000,
                data: {
                    action: 'b2bking_early_access_toggle_feature',
                    feature_id: featureId,
                    enabled: enabled,
                    security: typeof b2bking !== 'undefined' ? b2bking.security : (typeof b2bking_early_access !== 'undefined' ? b2bking_early_access.nonce : ''),
                    nonce: typeof b2bking_early_access !== 'undefined' ? b2bking_early_access.nonce : ''
                },
                success: (response) => {
                    if (!isCurrentToggle()) {
                        return;
                    }

                    if (response && response.success) {
                        this.schedulePageTimeout(() => {
                            if (isCurrentToggle()) {
                                this.showNotification(response.data.message, 'success');
                            }
                        }, 700, generation, pageRoot);
                        this.updateStats();
                        this.updateLinkStates(featureId, enabled);
                    } else {
                        this.showNotification((response && response.data) || (typeof b2bking !== 'undefined' ? b2bking.ea_error_occurred : 'An error occurred.'), 'error');
                        $toggle.prop('checked', !enabled);
                        this.updateFeatureStatus(featureId, !enabled);
                    }
                },
                error: () => {
                    if (!isCurrentToggle()) {
                        return;
                    }
                    this.showNotification(typeof b2bking !== 'undefined' ? b2bking.ea_network_error : 'Network error. Please try again.', 'error');
                    $toggle.prop('checked', !enabled);
                    this.updateFeatureStatus(featureId, !enabled);
                },
                complete: () => {
                    delete this.toggleTimeouts[featureId];
                    if (!isCurrentToggle()) {
                        return;
                    }

                    $toggle.prop('disabled', false);
                    $toggleSwitch.removeClass('disabled');
                    this.schedulePageTimeout(() => {
                        if (isCurrentToggle()) {
                            $card.removeClass('b2bking-status-enabling b2bking-status-disabling');
                        }
                    }, 1000, generation, pageRoot);
                }
            });
        }

        updateFeatureStatus(featureId, enabled) {
            // Update the feature card classes for opacity
            const $card = $(`.b2bking-feature-card[data-feature-id="${featureId}"]`);
            
            if (enabled) {
                $card.removeClass('b2bking-feature-inactive').addClass('b2bking-feature-active');
            } else {
                $card.removeClass('b2bking-feature-active').addClass('b2bking-feature-inactive');
            }
            
            // Update features data
            if (this.features[featureId]) {
                this.features[featureId].enabled = enabled;
            }
        }

        updateStats() {
            const totalFeatures = Object.keys(this.features).length;
            const activeFeatures = Object.values(this.features).filter(f => f.enabled).length;
            
            $('#b2bking-total-features').text(totalFeatures);
            $('#b2bking-active-features').text(activeFeatures);
        }

        handleFeatureInfo(e, element) {
            e.preventDefault();
            const $btn = $(element);
            const featureId = $btn.data('feature-id');
            const generation = this.pageGeneration;
            const pageRoot = this.pageRoot;
            const buttonElement = $btn[0];
            const isCurrentButton = () => this.isCurrentPage(generation, pageRoot, buttonElement);

            if (!isCurrentButton()) {
                return;
            }

            $btn.addClass('b2bking-loading');

            $.ajax({
                url: ajaxurl,
                type: 'POST',
                data: {
                    action: 'b2bking_early_access_get_feature_info',
                    feature_id: featureId,
                    security: typeof b2bking !== 'undefined' ? b2bking.security : (typeof b2bking_early_access !== 'undefined' ? b2bking_early_access.nonce : ''),
                    nonce: typeof b2bking_early_access !== 'undefined' ? b2bking_early_access.nonce : ''
                },
                success: (response) => {
                    if (!isCurrentButton()) {
                        return;
                    }
                    if (response && response.success) {
                        this.showFeatureModal(response.data);
                    } else {
                        this.showNotification((response && response.data) || (typeof b2bking !== 'undefined' ? b2bking.ea_feature_not_found : 'Feature details not found.'), 'error');
                    }
                },
                error: () => {
                    if (isCurrentButton()) {
                        this.showNotification(typeof b2bking !== 'undefined' ? b2bking.ea_network_error : 'Network error. Please try again.', 'error');
                    }
                },
                complete: () => {
                    if (isCurrentButton()) {
                        $btn.removeClass('b2bking-loading');
                    }
                }
            });
        }

        showFeatureModal(feature) {
            const $modal = $('#b2bking-feature-info-modal');
            const $modalTitle = $('#b2bking-modal-title');
            const $modalContent = $('#b2bking-modal-content');
            
            // Update modal title
            $modalTitle.text(feature.title);
            
            // Build modal content
            let content = `
                <div class="b2bking-feature-modal-info">
                    <div class="b2bking-feature-modal-description">
                        <p>${feature.description}</p>
                    </div>
                    
                    <div class="b2bking-feature-modal-details">
                        <div class="b2bking-modal-detail-grid">
                            <div class="b2bking-modal-detail-item">
                                <strong>${b2bking.ea_categories_label}</strong>
                                <span>${feature.categories ? feature.categories.map(cat => this.getCategoryDisplayName(cat)).join(', ') : this.getCategoryDisplayName(feature.category)}</span>
                            </div>
                        </div>
                    </div>
            `;
            
            
            if (feature.notes) {
                content += `
                    <div class="b2bking-feature-modal-notes">
                        <h4>${b2bking.ea_notes_label}</h4>
                        <p>${feature.notes}</p>
                    </div>
                `;
            }
            
            content += '</div>';
            
            $modalContent.html(content);
            $modal.addClass('show');
        }


        handleSafetyInfo(e) {
            e.preventDefault();
            $('#b2bking-safety-info-modal').addClass('show');
        }

        handleUtilityTab(e, element) {
            e.preventDefault();
            const $tab = $(element);
            const modal = $tab.data('modal');
            
            if (modal === 'safety-info') {
                $('#b2bking-safety-info-modal').addClass('show');
            } else if (modal === 'feedback-form') {
                $('#b2bking-feedback-modal').addClass('show');
            }
        }

        handleFeedbackSubmit(e, form) {
            e.preventDefault();

            const $form = $(form);
            const formElement = $form[0];
            const generation = this.pageGeneration;
            const pageRoot = this.pageRoot;
            const isCurrentForm = () => this.isCurrentPage(generation, pageRoot, formElement);
            if (!isCurrentForm()) {
                return;
            }

            const $submitBtn = $(pageRoot).find('#b2bking-feedback-submit');
            const $btnText = $submitBtn.find('.b2bking-btn-text');
            const $btnLoading = $submitBtn.find('.b2bking-btn-loading');

            $submitBtn.prop('disabled', true);
            $btnText.hide();
            $btnLoading.show();

            const formData = {
                action: 'b2bking_early_access_submit_feedback',
                feedback_type: $(pageRoot).find('#feedback-type').val(),
                feature_id: $(pageRoot).find('#feedback-feature').val(),
                message: $(pageRoot).find('#feedback-message').val(),
                email: $(pageRoot).find('#feedback-email').val(),
                security: typeof b2bking !== 'undefined' ? b2bking.security : (typeof b2bking_early_access !== 'undefined' ? b2bking_early_access.nonce : ''),
                nonce: typeof b2bking_early_access !== 'undefined' ? b2bking_early_access.nonce : ''
            };

            // Feedback is submitted to the server even if navigation happens after this point.
            $.ajax({
                url: ajaxurl,
                type: 'POST',
                data: formData,
                success: (response) => {
                    if (!isCurrentForm()) {
                        return;
                    }
                    if (response && response.success) {
                        this.showNotification(response.data || 'Thank you for your feedback! We appreciate your input.', 'success');
                        $form[0].reset();
                        this.closeModal();
                    } else {
                        this.showNotification((response && response.data) || 'Failed to send feedback. Please try again.', 'error');
                    }
                },
                error: () => {
                    if (isCurrentForm()) {
                        this.showNotification(typeof b2bking !== 'undefined' ? b2bking.ea_network_error : 'Network error. Please try again.', 'error');
                    }
                },
                complete: () => {
                    if (!isCurrentForm()) {
                        return;
                    }
                    $submitBtn.prop('disabled', false);
                    $btnText.show();
                    $btnLoading.hide();
                }
            });
        }

        closeModal() {
            $('.b2bking-modal').removeClass('show');
        }

        handleKeyboardNavigation(e) {
            // Close modal with Escape key
            if (e.key === 'Escape') {
                this.closeModal();
            }
        }

        showNotification(message, type = 'info') {
            // Use SweetAlert2 Toast for consistent notifications
            const Toast = Swal.mixin({
                toast: true,
                position: 'bottom-end',
                showConfirmButton: false,
                timer: 3000,
                timerProgressBar: true,
                didOpen: (toast) => {
                    toast.addEventListener('mouseenter', Swal.stopTimer)
                    toast.addEventListener('mouseleave', Swal.resumeTimer)
                }
            });

            // Map notification types to SweetAlert icons
            let icon = 'info';
            if (type === 'success') {
                icon = 'success';
            } else if (type === 'error') {
                icon = 'error';
            } else if (type === 'warning') {
                icon = 'warning';
            }

            Toast.fire({
                icon: icon,
                title: message
            });
        }

        animateCards() {
            if (!this.pageRoot || !this.pageRoot.isConnected) {
                return;
            }

            const generation = this.pageGeneration;
            const pageRoot = this.pageRoot;
            const cards = Array.from(pageRoot.querySelectorAll('.b2bking-feature-card.b2bking-card-visible'));

            cards.forEach((card, index) => {
                this.schedulePageTimeout(() => {
                    if (!this.isCurrentPage(generation, pageRoot, card)) {
                        return;
                    }
                    card.classList.add('b2bking-card-animate');
                    this.schedulePageTimeout(() => {
                        if (this.isCurrentPage(generation, pageRoot, card)) {
                            card.classList.remove('b2bking-card-animate');
                        }
                    }, 600, generation, pageRoot);
                }, index * 100, generation, pageRoot);
            });
        }

        getCategoryDisplayName(category) {
            const categoryNames = {
                'ui': b2bking.ea_category_ui,
                'functionality': b2bking.ea_category_functionality,
                'integration': b2bking.ea_category_integration,
                'performance': b2bking.ea_category_performance
            };
            
            return categoryNames[category] || category.charAt(0).toUpperCase() + category.slice(1);
        }

        initializeLinkStates() {
            // Initialize link states based on current feature states
            Object.keys(this.linkMapping).forEach(featureId => {
                if (this.features[featureId]) {
                    this.linkStates[featureId] = this.features[featureId].enabled ? 'new' : 'old';
                }
            });
        }

        updateLinkStates(featureId, enabled) {
            // Update the link state for a specific feature
            if (this.linkMapping[featureId]) {
                this.linkStates[featureId] = enabled ? 'new' : 'old';
            }
        }

        interceptNavigation() {
            // Intercept clicks on admin menu links
            document.addEventListener('click', (e) => {
                const target = e.target instanceof Element ? e.target : null;
                const link = target ? target.closest('a[href*="edit.php?post_type=b2bking_grule"], a[href*="edit.php?post_type=b2bking_rule"], a[href*="admin.php?page=b2bking_group_rules_pro"], a[href*="admin.php?page=b2bking_dynamic_rules_pro"]') : null;
                if (!link) {
                    return;
                }
                const href = link.href;
                
                // Determine which feature this link belongs to
                let featureId = null;
                let currentLinkType = null;
                
                if (href.includes('post_type=b2bking_grule')) {
                    featureId = 'group_rules';
                    currentLinkType = 'old';
                } else if (href.includes('post_type=b2bking_rule')) {
                    featureId = 'dynamic_rules';
                    currentLinkType = 'old';
                } else if (href.includes('page=b2bking_group_rules_pro')) {
                    featureId = 'group_rules';
                    currentLinkType = 'new';
                } else if (href.includes('page=b2bking_dynamic_rules_pro')) {
                    featureId = 'dynamic_rules';
                    currentLinkType = 'new';
                }
                
                if (featureId && this.linkStates[featureId]) {
                    const expectedLinkType = this.linkStates[featureId];
                    
                    // If the clicked link doesn't match the expected state, redirect
                    if (currentLinkType !== expectedLinkType) {
                        e.preventDefault();
                        e.stopPropagation();
                        
                        const correctHref = this.linkMapping[featureId][expectedLinkType];
                        window.location.href = correctHref;
                        return;
                    }
                }
            });
        }
    }

    // Expose a narrow initializer for the admin AJAX loader without exposing the class.
    function initializeEarlyAccessManager() {
        const root = document.getElementById('b2bking_early_access_wrapper');
        const existingManager = window.B2BKingEarlyAccess;

        if (!root) {
            if (existingManager && typeof existingManager.cleanupPage === 'function') {
                existingManager.cleanupPage();
            }
            return;
        }

        if (existingManager && typeof existingManager.reinitialize === 'function') {
            existingManager.reinitialize();
            return;
        }

        window.B2BKingEarlyAccess = new B2BKingEarlyAccessManager();
    }

    function cleanupEarlyAccessManager() {
        const existingManager = window.B2BKingEarlyAccess;
        if (existingManager && typeof existingManager.cleanupPage === 'function') {
            existingManager.cleanupPage();
        }
    }

    window.b2bkingEarlyAccessInitialize = initializeEarlyAccessManager;
    window.b2bkingEarlyAccessCleanup = cleanupEarlyAccessManager;
    // Mark the module loaded only after its public initializer has been exported.
    window.b2bkingEarlyAccessScriptLoaded = true;

    // The admin AJAX loader may evaluate this script again after replacing page content.
    // Reuse the manager so document-level listeners are not registered more than once.
    $(document).ready(initializeEarlyAccessManager);

})(jQuery);
