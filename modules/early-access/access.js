/**
 * B2BKing Early Access Features JavaScript
 */

(function($) {
    'use strict';

    function earlyAccessRequest(data, timeout = 0) {
        const body = new URLSearchParams();
        Object.entries(data).forEach(([key, value]) => body.set(key, value == null ? '' : String(value)));
        const controller = timeout ? new AbortController() : null;
        const timer = controller ? window.setTimeout(() => controller.abort(), timeout) : null;

        const endpoint = typeof ajaxurl !== 'undefined' ? ajaxurl : (typeof b2bking_early_access !== 'undefined' ? b2bking_early_access.ajax_url : '');
        return fetch(endpoint, {
            method: 'POST',
            credentials: 'same-origin',
            headers: {'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'},
            body: body.toString(),
            signal: controller ? controller.signal : undefined
        }).then((response) => response.json()).finally(() => {
            if (timer !== null) {
                window.clearTimeout(timer);
            }
        });
    }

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
            const category = element.dataset.category || 'all';

            document.querySelectorAll('.b2bking-category-tab').forEach((tab) => {
                tab.classList.toggle('active', tab === element);
            });

            this.currentCategory = category;
            this.filterFeatures(category);
        }

        filterFeatures(category) {
            if (!this.pageRoot || !this.pageRoot.isConnected) {
                return;
            }

            this.pageRoot.querySelectorAll('.b2bking-feature-card').forEach((card) => {
                const categories = String(card.dataset.category || '').split(' ');
                const visible = category === 'all' || categories.includes(category);
                card.style.display = visible ? '' : 'none';
                card.classList.toggle('b2bking-card-visible', visible);
            });

            this.animateCards();

            const generation = this.pageGeneration;
            const root = this.pageRoot;
            this.schedulePageTimeout(() => {
                root.querySelectorAll('.b2bking-feature-card.b2bking-card-visible').forEach((card) => {
                    void card.offsetHeight;
                });
            }, 50, generation, root);
        }

        handleFeatureToggle(e, element) {
            const featureId = element.dataset.featureId;
            const enabled = element.checked;
            const generation = this.pageGeneration;
            const pageRoot = this.pageRoot;
            const toggleElement = element;

            if (!this.isCurrentPage(generation, pageRoot, toggleElement)) {
                return;
            }

            if (this.toggleTimeouts[featureId]) {
                e.preventDefault();
                e.stopPropagation();
                return;
            }

            this.toggleTimeouts[featureId] = true;
            element.disabled = true;

            const toggleSwitchElement = element.closest('.b2bking-toggle-switch');
            if (toggleSwitchElement) {
                toggleSwitchElement.classList.add('disabled');
            }

            this.schedulePageTimeout(() => {
                if (toggleSwitchElement && toggleSwitchElement.isConnected) {
                    toggleSwitchElement.classList.remove('disabled');
                }
            }, 700, generation, pageRoot);

            const cardElement = element.closest('.b2bking-feature-card');
            if (cardElement) {
                cardElement.classList.add(enabled ? 'b2bking-status-enabling' : 'b2bking-status-disabling');
            }

            this.updateFeatureStatus(featureId, enabled);

            const isCurrentToggle = () =>
                this.isCurrentPage(generation, pageRoot, toggleElement) &&
                !!toggleSwitchElement && toggleSwitchElement.isConnected &&
                !!cardElement && cardElement.isConnected;

            earlyAccessRequest({
                action: 'b2bking_early_access_toggle_feature',
                feature_id: featureId,
                enabled: enabled ? 'true' : 'false',
                security: typeof b2bking !== 'undefined' ? b2bking.security : (b2bking_early_access.nonce || ''),
                nonce: b2bking_early_access.nonce || ''
            }, 15000).then((response) => {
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
                    element.checked = !enabled;
                    this.updateFeatureStatus(featureId, !enabled);
                }
            }).catch(() => {
                if (!isCurrentToggle()) {
                    return;
                }
                this.showNotification(typeof b2bking !== 'undefined' ? b2bking.ea_network_error : 'Network error. Please try again.', 'error');
                element.checked = !enabled;
                this.updateFeatureStatus(featureId, !enabled);
            }).finally(() => {
                delete this.toggleTimeouts[featureId];
                if (!isCurrentToggle()) {
                    return;
                }

                element.disabled = false;
                toggleSwitchElement.classList.remove('disabled');
                this.schedulePageTimeout(() => {
                    if (isCurrentToggle()) {
                        cardElement.classList.remove('b2bking-status-enabling', 'b2bking-status-disabling');
                    }
                }, 1000, generation, pageRoot);
            });
        }

        updateFeatureStatus(featureId, enabled) {
            if (this.pageRoot) {
                const card = Array.from(this.pageRoot.querySelectorAll('.b2bking-feature-card'))
                    .find((item) => item.dataset.featureId === String(featureId));
                if (card) {
                    card.classList.toggle('b2bking-feature-active', enabled);
                    card.classList.toggle('b2bking-feature-inactive', !enabled);
                }
            }

            if (this.features[featureId]) {
                this.features[featureId].enabled = enabled;
            }
        }

        updateStats() {
            const totalFeatures = Object.keys(this.features).length;
            const activeFeatures = Object.values(this.features).filter((feature) => feature.enabled).length;
            const total = this.pageRoot && this.pageRoot.querySelector('#b2bking-total-features');
            const active = this.pageRoot && this.pageRoot.querySelector('#b2bking-active-features');

            if (total) {
                total.textContent = totalFeatures;
            }
            if (active) {
                active.textContent = activeFeatures;
            }
        }

        handleFeatureInfo(e, element) {
            e.preventDefault();
            const featureId = element.dataset.featureId;
            const generation = this.pageGeneration;
            const pageRoot = this.pageRoot;
            const buttonElement = element;
            const isCurrentButton = () => this.isCurrentPage(generation, pageRoot, buttonElement);

            if (!isCurrentButton()) {
                return;
            }

            element.classList.add('b2bking-loading');

            earlyAccessRequest({
                action: 'b2bking_early_access_get_feature_info',
                feature_id: featureId,
                security: typeof b2bking !== 'undefined' ? b2bking.security : (b2bking_early_access.nonce || ''),
                nonce: b2bking_early_access.nonce || ''
            }).then((response) => {
                if (!isCurrentButton()) {
                    return;
                }
                if (response && response.success) {
                    this.showFeatureModal(response.data);
                } else {
                    this.showNotification((response && response.data) || (typeof b2bking !== 'undefined' ? b2bking.ea_feature_not_found : 'Feature details not found.'), 'error');
                }
            }).catch(() => {
                if (isCurrentButton()) {
                    this.showNotification(typeof b2bking !== 'undefined' ? b2bking.ea_network_error : 'Network error. Please try again.', 'error');
                }
            }).finally(() => {
                if (isCurrentButton()) {
                    element.classList.remove('b2bking-loading');
                }
            });
        }

        showFeatureModal(feature) {
            const modal = document.getElementById('b2bking-feature-info-modal');
            const modalTitle = document.getElementById('b2bking-modal-title');
            const modalContent = document.getElementById('b2bking-modal-content');
            if (!modal || !modalTitle || !modalContent) {
                return;
            }

            modalTitle.textContent = feature.title;
            let content = `
                <div class="b2bking-feature-modal-info">
                    <div class="b2bking-feature-modal-description">
                        <p>${feature.description}</p>
                    </div>
                    <div class="b2bking-feature-modal-details">
                        <div class="b2bking-modal-detail-grid">
                            <div class="b2bking-modal-detail-item">
                                <strong>${b2bking.ea_categories_label}</strong>
                                <span>${feature.categories ? feature.categories.map((category) => this.getCategoryDisplayName(category)).join(', ') : this.getCategoryDisplayName(feature.category)}</span>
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

            modalContent.innerHTML = content + '</div>';
            modal.classList.add('show');
        }

        handleSafetyInfo(e) {
            e.preventDefault();
            document.getElementById('b2bking-safety-info-modal')?.classList.add('show');
        }

        handleUtilityTab(e, element) {
            e.preventDefault();
            const modal = element.dataset.modal;

            if (modal === 'safety-info') {
                document.getElementById('b2bking-safety-info-modal')?.classList.add('show');
            } else if (modal === 'feedback-form') {
                document.getElementById('b2bking-feedback-modal')?.classList.add('show');
            }
        }

        handleFeedbackSubmit(e, form) {
            e.preventDefault();

            const generation = this.pageGeneration;
            const pageRoot = this.pageRoot;
            const formElement = form;
            const isCurrentForm = () => this.isCurrentPage(generation, pageRoot, formElement);
            if (!isCurrentForm()) {
                return;
            }

            const submitButton = pageRoot.querySelector('#b2bking-feedback-submit');
            const buttonText = submitButton && submitButton.querySelector('.b2bking-btn-text');
            const buttonLoading = submitButton && submitButton.querySelector('.b2bking-btn-loading');
            if (submitButton) {
                submitButton.disabled = true;
            }
            if (buttonText) {
                buttonText.hidden = true;
            }
            if (buttonLoading) {
                buttonLoading.hidden = false;
            }

            const formData = {
                action: 'b2bking_early_access_submit_feedback',
                feedback_type: pageRoot.querySelector('#feedback-type')?.value || '',
                feature_id: pageRoot.querySelector('#feedback-feature')?.value || '',
                message: pageRoot.querySelector('#feedback-message')?.value || '',
                email: pageRoot.querySelector('#feedback-email')?.value || '',
                security: typeof b2bking !== 'undefined' ? b2bking.security : (b2bking_early_access.nonce || ''),
                nonce: b2bking_early_access.nonce || ''
            };

            earlyAccessRequest(formData).then((response) => {
                if (!isCurrentForm()) {
                    return;
                }
                if (response && response.success) {
                    this.showNotification(response.data || 'Thank you for your feedback! We appreciate your input.', 'success');
                    form.reset();
                    this.closeModal();
                } else {
                    this.showNotification((response && response.data) || 'Failed to send feedback. Please try again.', 'error');
                }
            }).catch(() => {
                if (isCurrentForm()) {
                    this.showNotification(typeof b2bking !== 'undefined' ? b2bking.ea_network_error : 'Network error. Please try again.', 'error');
                }
            }).finally(() => {
                if (!isCurrentForm()) {
                    return;
                }
                if (submitButton) {
                    submitButton.disabled = false;
                }
                if (buttonText) {
                    buttonText.hidden = false;
                }
                if (buttonLoading) {
                    buttonLoading.hidden = true;
                }
            });
        }

        closeModal() {
            document.querySelectorAll('.b2bking-modal.show').forEach((modal) => {
                modal.classList.remove('show');
            });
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
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeEarlyAccessManager, {once: true});
    } else {
        initializeEarlyAccessManager();
    }

})();
