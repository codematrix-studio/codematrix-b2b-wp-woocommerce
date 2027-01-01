(function($){

	"use strict";

	$( document ).ready(function() {

		/**
		* General Functions
		*/

		// Initialize SemanticUI Menu Functions

		// radio buttons
		$('.ui.checkbox').checkbox();

		// accordions
		$('.ui.accordion').not('.b2bking_settings_accordion').accordion();
		const otherSettingsAccordion = $('.b2bking_settings_accordion');
		otherSettingsAccordion.accordion({ exclusive: false });
		const settingsAccordionStorageKey = 'b2bking_settings_accordion_state_' + window.location.pathname;
		const settingsSavedNoticeKey = 'b2bking_settings_saved_notice';

		function getB2BKingSessionStorageItem(key){
			try {
				return window.sessionStorage.getItem(key);
			} catch (error) {
				return null;
			}
		}

		function setB2BKingSessionStorageItem(key, value){
			try {
				window.sessionStorage.setItem(key, value);
			} catch (error) {
				// Settings persistence is optional; do not interrupt admin initialization or form submission.
			}
		}

		function removeB2BKingSessionStorageItem(key){
			try {
				window.sessionStorage.removeItem(key);
			} catch (error) {
				// A blocked session storage must not prevent the settings notice from rendering.
			}
		}

		function rememberB2BKingSettingsAccordionState(){
			const state = Array.from(otherSettingsAccordion).map(function(accordion) {
				const openPanels = [];

				Array.from(accordion.children).forEach(function(title) {
					if (!title.matches('.title.active')) {
						return;
					}

					let titleIndex = 0;
					let previous = title.previousElementSibling;
					while (previous) {
						if (previous.matches('.title')) {
							titleIndex++;
						}
						previous = previous.previousElementSibling;
					}
					openPanels.push(titleIndex);
				});

				return openPanels;
			});

			setB2BKingSessionStorageItem(settingsAccordionStorageKey, JSON.stringify(state));
		}

		function restoreB2BKingSettingsAccordionState(){
			let state;
			try {
				state = JSON.parse(getB2BKingSessionStorageItem(settingsAccordionStorageKey) || '[]');
			} catch (error) {
				return;
			}
			if (!Array.isArray(state)){
				return;
			}

			Array.from(otherSettingsAccordion).forEach(function(accordion, accordionIndex) {
				const openPanels = state[accordionIndex];

				if (!Array.isArray(openPanels)){
					return;
				}

				const titles = Array.from(accordion.children).filter(function(child) {
					return child.matches('.title');
				});

				openPanels.forEach(function(index){
					if (Number.isInteger(index) && titles[index]) {
						jQuery(accordion).accordion('open', index);
					}
				});
			});
		}

		function getVisibleOtherSettingsAccordionTitles(){
			return Array.from(otherSettingsAccordion).flatMap(function(accordion) {
				return Array.from(accordion.children).filter(function(title) {
					return title.matches('.title') && title.getClientRects().length > 0;
				});
			});
		}

		function updateOtherSettingsAccordionButton(){
			const titles = getVisibleOtherSettingsAccordionTitles();
			const expanded = titles.length > 0 && titles.every(function(title) {
				return title.classList.contains('active');
			});

			document.querySelectorAll('.b2bking_settings_accordion_toggle_all').forEach(function(toggle) {
				toggle.textContent = expanded ? toggle.dataset.collapseLabel : toggle.dataset.expandLabel;
			});
		}

		document.querySelectorAll('.b2bking_settings_accordion_toggle_all').forEach(function(toggle) {
			toggle.addEventListener('click', function() {
				const titles = getVisibleOtherSettingsAccordionTitles();
				const allExpanded = titles.length > 0 && titles.every(function(title) {
					return title.classList.contains('active');
				});

				titles.forEach(function(title) {
					if (title.classList.contains('active') === allExpanded) {
						title.click();
					}
				});
			});
		});

		Array.from(otherSettingsAccordion).forEach(function(accordion) {
			Array.from(accordion.children).forEach(function(title) {
				if (!title.matches('.title')) {
					return;
				}
				title.addEventListener('click', function() {
					setTimeout(function() {
						updateOtherSettingsAccordionButton();
						rememberB2BKingSettingsAccordionState();
					}, 10);
				});
			});
		});

		restoreB2BKingSettingsAccordionState();
		updateOtherSettingsAccordionButton();

		function updateB2BKingEmailCustomEditors(){
			document.querySelectorAll('.b2bking_email_custom_toggle').forEach(function(toggle) {
				const enabled = toggle.checked;
				const box = toggle.closest('.b2bking_email_custom_box');
				if (!box) {
					return;
				}
				box.classList.toggle('b2bking_email_custom_enabled', enabled);
				const content = box.querySelector('.b2bking_email_custom_content');
				if (content) {
					content.readOnly = !enabled;
				}
				const status = box.querySelector('.b2bking_email_custom_status');
				if (status) {
					const label = enabled ? status.dataset.customLabel : status.dataset.defaultLabel;
					if (typeof label !== 'undefined') {
						status.textContent = label;
					}
				}
			});
		}

		document.addEventListener('change', function(event) {
			if (event.target.matches('.b2bking_email_custom_toggle')) {
				updateB2BKingEmailCustomEditors();
			}
		});
		updateB2BKingEmailCustomEditors();

		document.addEventListener('click', function(event) {
			const resetButton = event.target.closest('.b2bking_email_reset_default');
			if (!resetButton) {
				return;
			}
			const box = resetButton.closest('.b2bking_email_custom_box');
			const textarea = box?.querySelector('.b2bking_email_custom_content');
			if (textarea) {
				const defaultContent = textarea.getAttribute('data-default-content');
				if (defaultContent !== null) {
					textarea.value = defaultContent;
				}
				textarea.dispatchEvent(new Event('input', { bubbles: true }));
			}
		});

		document.addEventListener('click', async function(event){
			const eventTarget = event.target instanceof Element ? event.target : null;
			const button = eventTarget ? eventTarget.closest('.b2bking_email_send_test') : null;
			if (!button || button.disabled) return;

			const emailId = button.dataset.emailId;
			const recipient = window.prompt(b2bking.send_test_email_prompt, b2bking.user_email || '');
			if (!recipient) return;

			button.disabled = true;
			const requestBody = new URLSearchParams({
				action: 'codematrix_b2b_email_controls_send_test_email',
				security: b2bking.security,
				email_id: emailId || '',
				recipient: recipient
			});

			try {
				const response = await fetch(b2bking.admin_url + 'admin-ajax.php', {
					method: 'POST',
					credentials: 'same-origin',
					headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
					body: requestBody.toString()
				});
				if (!response.ok) {
					throw new Error('Test email request failed');
				}
				const result = await response.json();
				if (!result || result.success !== true) {
					throw new Error((result && result.data && result.data.message) || 'Test email request failed');
				}
				window.alert((result.data && result.data.message) || b2bking.send_test_email_done);
			} catch (error) {
				window.alert(b2bking.send_test_email_failed);
			} finally {
				button.disabled = false;
			}
		});

		document.addEventListener('mousedown', function(event) {
			if (event.target.closest('.b2bking_email_title_toggle')) {
				event.stopPropagation();
			}
		});
		document.addEventListener('mouseup', function(event) {
			if (event.target.closest('.b2bking_email_title_toggle')) {
				event.stopPropagation();
			}
		});

		const emailTitleToggleStates = new WeakMap();
		document.addEventListener('mousedown', function(event) {
			const titleToggle = event.target instanceof Element ? event.target.closest('.b2bking_email_title_toggle') : null;
			if (titleToggle) {
				emailTitleToggleStates.set(titleToggle, titleToggle.querySelector('.b2bking_email_title_enabled')?.checked ?? false);
			}
		});

		document.querySelectorAll('.b2bking_email_title_toggle').forEach(function(toggle) {
			toggle.addEventListener('click', function(event) {
				event.preventDefault();
				event.stopPropagation();

				const input = this.querySelector('.b2bking_email_title_enabled');
				if (input) {
					const wasChecked = emailTitleToggleStates.has(this) ? emailTitleToggleStates.get(this) : input.checked;
					input.checked = !wasChecked;
					input.dispatchEvent(new Event('change', { bubbles: true }));
				}
			});
		});

		document.addEventListener('change', function(event) {
			const input = event.target instanceof Element ? event.target.closest('.b2bking_email_title_enabled') : null;
			if (!input) {
				return;
			}
			const emailId = input.getAttribute('data-email-id');
			if (emailId === null) {
				return;
			}
			document.querySelectorAll('.b2bking_email_panel_enabled').forEach(function(panelInput) {
				if (panelInput.getAttribute('data-email-id') === emailId) {
					panelInput.checked = input.checked;
				}
			});
		});

		document.addEventListener('change', function(event) {
			const input = event.target instanceof Element ? event.target.closest('.b2bking_email_panel_enabled') : null;
			if (!input) {
				return;
			}
			const emailId = input.getAttribute('data-email-id');
			if (emailId === null) {
				return;
			}
			document.querySelectorAll('.b2bking_email_title_enabled').forEach(function(titleInput) {
				if (titleInput.getAttribute('data-email-id') === emailId) {
					titleInput.checked = input.checked;
				}
			});
		});

		//Whitelabel Logo
		document.getElementById('b2bking-logo-upload-btn-whitelabel')?.addEventListener('click', function(e) {
	       e.preventDefault();

	       const image = wp.media({ 
	           title: 'Upload Image',
	           multiple: false
	       }).open()
	       .on('select', function(e){
	           // This will return the selected image from the Media Uploader, the result is an object
	           const uploaded_image = image.state().get('selection').first();
	           // Convert uploaded_image to a JSON object 
	           const b2bking_image_url = uploaded_image.toJSON().url;
	           // Assign the url value to the input field
	           const field = document.getElementById('b2bking_whitelabel_logo_setting');
			   if (field) { field.value = b2bking_image_url; field.dispatchEvent(new Event('change', { bubbles: true })); }
	       });
	   	});

   		//Whitelabel Icon
   		document.getElementById('b2bking-logo-upload-btn-whitelabelicon')?.addEventListener('click', function(e) {
   	       e.preventDefault();

   	       const image = wp.media({ 
   	           title: 'Upload Image',
   	           multiple: false
   	       }).open()
   	       .on('select', function(e){
   	           // This will return the selected image from the Media Uploader, the result is an object
   	           const uploaded_image = image.state().get('selection').first();
   	           // Convert uploaded_image to a JSON object 
   	           const b2bking_image_url = uploaded_image.toJSON().url;
   	           // Assign the url value to the input field
   	           const field = document.getElementById('b2bking_whitelabel_icon_setting');
			   if (field) { field.value = b2bking_image_url; field.dispatchEvent(new Event('change', { bubbles: true })); }
   	       });
   	   	});

		// Logo Upload
		document.getElementById('b2bking-logo-upload-btn')?.addEventListener('click', function(e) {
	       e.preventDefault();

	       const image = wp.media({ 
	           title: 'Upload Image',
	           multiple: false
	       }).open()
	       .on('select', function(e){
	           // This will return the selected image from the Media Uploader, the result is an object
	           const uploaded_image = image.state().get('selection').first();
	           // Convert uploaded_image to a JSON object 
	           const b2bking_image_url = uploaded_image.toJSON().url;
	           // Assign the url value to the input field
	           const field = document.getElementById('b2bking_offers_logo_setting');
			   if (field) { field.value = b2bking_image_url; field.dispatchEvent(new Event('change', { bubbles: true })); }
	       });
	   	});
   		// Offers IMG Upload
   		document.getElementById('b2bking-logoimg-upload-btn')?.addEventListener('click', function(e) {
   	       e.preventDefault();

   	       const image = wp.media({ 
   	           title: 'Upload Image',
   	           multiple: false
   	       }).open()
   	       .on('select', function(e){
   	           // This will return the selected image from the Media Uploader, the result is an object
   	           const uploaded_image = image.state().get('selection').first();
   	           // Convert uploaded_image to a JSON object 
   	           const b2bking_image_url = uploaded_image.toJSON().url;
   	           // Assign the url value to the input field
   	           const field = document.getElementById('b2bking_offers_image_setting');
			   if (field) { field.value = b2bking_image_url; field.dispatchEvent(new Event('change', { bubbles: true })); }
   	       });
   	   	});
		
		// Tab transition effect
		let previous = $('.ui.tab.segment.active');
	    $(".menu .item").tab({
	        onVisible: function (e) {
	            const current = $('.ui.tab.segment.active');
	            // hide the current and show the previous, so that we can animate them
	            previous.show();
	            current.hide();

	            // hide the previous tab - once this is done, we can show the new one
	            previous.find('.b2bking_attached_content_wrapper').css('opacity','0');
	            current.find('.b2bking_attached_content_wrapper').css('opacity','0');
	            setTimeout(function(){
	            	previous.hide();
	            	current.show();
	            	setTimeout(function(){
		            	current.find('.b2bking_attached_content_wrapper').css('opacity','1');
		            	// remember the current tab for next change
		            	previous = current;
		            },10);
	            },150);
	            
	        }
	    });
	    
		$('.ui.dropdown').dropdown();
		$('.b2bking_purchase_lists_language_setting').dropdown('set selected', b2bking.purchase_lists_language_option);
	
		document.addEventListener('click', function(event) {
			const eventTarget = event.target instanceof Element ? event.target : null;
			const closeButton = eventTarget ? eventTarget.closest('.message .close') : null;
			const message = closeButton ? closeButton.closest('.message') : null;
			if (message) {
				$(message).transition('fade');
			}
		});

		// hide or show force login
		hideShowForceLogin();

		// On Product Visibility option change, update product visibility options 
		document.querySelectorAll('input[name="b2bking_guest_access_restriction_setting"]').forEach(function(input) {
			input.addEventListener('change', hideShowForceLogin);
		});

		// Checks the selected Product Visibility option and hides or shows Automatic / Manual visibility options
		function hideShowForceLogin(){
			const selectedInput = document.querySelector('input[name="b2bking_guest_access_restriction_setting"]:checked');
			const forceRedirect = document.getElementById('b2bking_access_restriction_force_redirect');
			if (forceRedirect) {
				forceRedirect.style.display = selectedInput && selectedInput.value === 'hide_website' ? 'block' : 'none';
			}
		}

		// On Submit (Save Settings), Get Current Tab and Pass The Tab as a Setting. 
		const adminForm = document.querySelector('#b2bking_admin_form');
		if (adminForm) {
			adminForm.addEventListener('submit', function() {
				const tabInput = document.querySelector('#b2bking_current_tab_setting_input');
				const activeTab = document.querySelector('.item.active');
				if (tabInput && activeTab && activeTab.dataset && activeTab.dataset.tab) {
					tabInput.value = activeTab.dataset.tab;
				}
				rememberB2BKingSettingsAccordionState();
				setB2BKingSessionStorageItem(settingsSavedNoticeKey, '1');
			});
		}

		// URL params after save or direct tab links
		const urlParams = new URLSearchParams(window.location.search);
		if ((urlParams.get('settings-updated') === 'true' || getB2BKingSessionStorageItem(settingsSavedNoticeKey) === '1') && typeof Swal !== 'undefined'){
			removeB2BKingSessionStorageItem(settingsSavedNoticeKey);
			const Toast = Swal.mixin({
			  toast: true,
			  position: 'bottom-end',
			  showConfirmButton: false,
			  timer: 1000,
			  timerProgressBar: false,
			  customClass: {
			    title: 'b2bking_settings_saved_swal_title'
			  },
			  didOpen: (toast) => {
			    toast.addEventListener('mouseenter', Swal.stopTimer)
			    toast.addEventListener('mouseleave', Swal.resumeTimer)
			  }
			})

			Toast.fire({
			  icon: 'success',
			  title: b2bking.settings_saved
			});
		}

		const myParam = urlParams.get('tab');
		if (myParam === 'main'){
			document.querySelector('#b2bking_admin_menu .item[data-tab="mainsettings"]')?.click();
		}

		function showHideCreamSetting(){
			const setting = document.getElementById('b2bking_order_form_theme_setting_select')?.value;
			const creamRows = [
				document.getElementById('b2bking_order_form_creme_cart_button_setting_select')?.parentElement?.parentElement,
				document.getElementById('b2bking_order_form_cream_multiselect_container')?.parentElement?.parentElement
			];
			creamRows.forEach(function(row) {
				if (row) {
					row.style.display = setting === 'cream' ? 'table-row' : 'none';
				}
			});
			const sortByRow = document.getElementById('b2bking_order_form_sortby_setting_select')?.parentElement?.parentElement;
			if (sortByRow) {
				sortByRow.style.display = setting === 'cream' || setting === 'indigo' ? 'table-row' : 'none';
			}
		}

		showHideCreamSetting();
		const orderFormThemeSelect = document.querySelector('#b2bking_order_form_theme_setting_select');
		if (orderFormThemeSelect) {
			orderFormThemeSelect.addEventListener('change', showHideCreamSetting);
		}


		function showHideVisibilitySettings(){
			const selectedValue = document.querySelector('input[name="b2bking_all_products_visible_all_users_setting"]:checked') !== null;
			const visibilityRows = document.querySelectorAll('input[name="b2bking_hidden_has_priority_setting"], input[name="b2bking_product_visibility_cache_setting"]');
			visibilityRows.forEach(function(input) {
				const row = input.parentElement?.parentElement?.parentElement;
				if (row) {
					row.style.display = selectedValue ? 'none' : '';
				}
			});
			document.querySelectorAll('.b2bking_visibility_instructions_message').forEach(function(message) {
				message.style.display = selectedValue ? 'none' : '';
			});
			const accordionElement = otherSettingsAccordion[0];
			const advancedTitle = accordionElement?.querySelector('.title.b2bking_advanced_visibility');
			const advancedContent = accordionElement?.querySelector('.content.b2bking_advanced_visibility');
			if (advancedTitle) {
				if (selectedValue) {
					advancedTitle.classList.remove('active');
				}
				advancedTitle.style.display = selectedValue ? 'none' : '';
			}
			if (advancedContent) {
				if (selectedValue) {
					advancedContent.classList.remove('active');
				}
				advancedContent.style.display = 'none';
			}
			updateOtherSettingsAccordionButton();
		}
		showHideVisibilitySettings();
		updateOtherSettingsAccordionButton();
		document.querySelectorAll('input[name="b2bking_all_products_visible_all_users_setting"]').forEach(function(input) {
			input.addEventListener('change', showHideVisibilitySettings);
		});

		function showHideTurnstileFields(){
			const selectedValue = document.getElementById('b2bking_captcha_provider_setting_select')?.value;
			const cloudflareFields = document.getElementById('b2bking_captcha_cloudflare_fields');
			if (cloudflareFields) {
				cloudflareFields.classList.toggle('b2bking_hidden', selectedValue !== 'cloudflare');
			}
		}
		showHideTurnstileFields();
		const captchaProviderSelect = document.querySelector('#b2bking_captcha_provider_setting_select');
		if (captchaProviderSelect) {
			captchaProviderSelect.addEventListener('change', showHideTurnstileFields);
		}


		// Settings search
		(function(){
			const searchInput = document.getElementById('b2bking_settings_search');
			let lastFocusedElement = null;

			if (!searchInput) {
				return;
			}

			function normalizeText(text) {
				return String(text || '').toLowerCase().replace(/\s+/g, ' ').trim();
			}

			function getSearchText(element) {
				let text = element.textContent || '';
				element.querySelectorAll('[data-tip]').forEach(function(tip) {
					text += ' ' + (tip.getAttribute('data-tip') || '');
				});
				return normalizeText(text);
			}

			function getSearchTargets() {
				const targets = [];
				document.querySelectorAll('#b2bking_tabs_wrapper .ui.tab.segment').forEach(function(tab) {
					[
						'table.form-table tr',
						'.ui.large.form.b2bking_plugin_status_container',
						'.b2bking_settings_accordion > .title',
						'.b2bking_color_design_intro, .b2bking_color_design_group_header, .b2bking_color_design_row'
					].forEach(function(selector) {
						tab.querySelectorAll(selector).forEach(function(element) {
							targets.push({ element: element, tab: tab });
						});
					});
				});
				return targets;
			}

			function clearHighlights() {
				document.querySelectorAll('.b2bking_settings_search_match, .b2bking_menu_item_search_match').forEach(function(element) {
					element.classList.remove('b2bking_settings_search_match', 'b2bking_menu_item_search_match');
				});
			}

			function getAccordionTitle(element) {
				if (element.matches('.b2bking_settings_accordion > .title')) {
					return element;
				}
				const content = element.closest('.b2bking_settings_accordion > .content');
				const previous = content?.previousElementSibling;
				return previous?.matches('.b2bking_settings_accordion > .title') ? previous : null;
			}

			function focusFirstMatch(firstMatch) {
				const tabName = firstMatch.tab.getAttribute('data-tab');
				const menuItem = tabName === null ? null : document.querySelector('#b2bking_admin_menu .item[data-tab="' + tabName + '"]');
				const accordionTitle = getAccordionTitle(firstMatch.element);

				if (menuItem) {
					menuItem.click();
				}

				setTimeout(function() {
					if (tabName === 'othersettings' && accordionTitle) {
						Array.from(otherSettingsAccordion).forEach(function(accordion) {
							Array.from(accordion.children).forEach(function(title) {
								if (title.matches('.title.active') && title !== accordionTitle) {
									jQuery(title).trigger('click');
								}
							});
						});
						if (!accordionTitle.classList.contains('active')) {
							accordionTitle.click();
						}
						updateOtherSettingsAccordionButton();
					}

					firstMatch.element.scrollIntoView({
						behavior: 'smooth',
						block: 'center'
					});
				}, 190);
			}

			function applySearch(term) {
				const normalizedTerm = normalizeText(term);
				const matches = [];
				const tabsWithMatches = new Set();

				clearHighlights();
				if (normalizedTerm.length < 3) {
					lastFocusedElement = null;
					return;
				}

				getSearchTargets().forEach(function(target) {
					if (getSearchText(target.element).indexOf(normalizedTerm) === -1) {
						return;
					}

					target.element.classList.add('b2bking_settings_search_match');
					const accordionTitle = getAccordionTitle(target.element);
					if (accordionTitle) {
						accordionTitle.classList.add('b2bking_settings_search_match');
					}
					matches.push(target);
					const tabName = target.tab.getAttribute('data-tab');
					if (tabName !== null) {
						tabsWithMatches.add(tabName);
					}
				});

				tabsWithMatches.forEach(function(tabName) {
					const menuItem = document.querySelector('#b2bking_admin_menu .item[data-tab="' + tabName + '"]');
					if (menuItem) {
						menuItem.classList.add('b2bking_menu_item_search_match');
					}
				});

				if (matches.length) {
					if (lastFocusedElement !== matches[0].element) {
						focusFirstMatch(matches[0]);
						lastFocusedElement = matches[0].element;
					}
				} else {
					lastFocusedElement = null;
				}
			}

			searchInput.addEventListener('keydown', function(event) {
				if (event.key === 'Enter') {
					event.preventDefault();
				}
			});

			searchInput.addEventListener('input', function() {
				applySearch(this.value);
			});
		})();

		// settings block
		document.addEventListener('click', function(event) {
			const settingBlock = event.target.closest('.b2bking_setting_block');
			if (!settingBlock) {
				return;
			}
			const val = settingBlock.getAttribute('data-value');
			const setting = settingBlock.getAttribute('data-setting');
			jQuery('#' + setting).val(val).trigger('change');

			const check = val === 'enabled';
			jQuery('input[name="' + setting + '"]').prop('checked', check).trigger('change');

			settingBlock.classList.add('active');
			document.querySelectorAll('.b2bking_setting_block').forEach(function(block) {
				if (block.getAttribute('data-setting') === setting && block.getAttribute('data-value') !== val) {
					block.classList.remove('active');
				}
			});
		});

		// if user switches from B2B to b2b/b2c hybrid, set guest access restricrtion to "none"
		document.querySelectorAll('input[name="b2bking_plugin_status_setting"]').forEach(function(input) {
			input.addEventListener('change', function() {
				// При выборе гибридного режима ограничение доступа гостей сбрасывается.
				if (this.value === 'hybrid') {
					document.querySelectorAll('input[name="b2bking_guest_access_restriction_setting"][value="none"]').forEach(function(input) {
						input.checked = true;
					});
				}
			});
		});

		// existing users apply warning, move first
		const registrationLoggedInInput = document.querySelector('input[name="b2bking_registration_loggedin_setting"]');
		const registrationSettingRow = registrationLoggedInInput?.parentElement?.parentElement?.parentElement;
		if (registrationSettingRow) {
			const warningRow = document.createElement('tr');
			warningRow.innerHTML = '<td colspan="2" id="b2bking_existing_users_apply_warning_row"></td>';
			registrationSettingRow.insertAdjacentElement('afterend', warningRow);
			const warningContainer = warningRow.querySelector('#b2bking_existing_users_apply_warning_row');
			const existingUsersWarning = document.querySelector('.b2bking_existing_users_apply_warning');
			if (warningContainer && existingUsersWarning) {
				warningContainer.appendChild(existingUsersWarning);
			}
		}
		
		function showHideExistingWarning(){
			const selectedValue = document.querySelector('input[name="b2bking_registration_loggedin_setting"]:checked') !== null;
			document.querySelectorAll('#b2bking_existing_users_apply_warning_row, .b2bking_existing_users_apply_warning').forEach(function(element) {
				element.style.display = selectedValue ? '' : 'none';
			});
		}
		showHideExistingWarning();
		document.querySelectorAll('input[name="b2bking_registration_loggedin_setting"]').forEach(function(input) {
			input.addEventListener('change', showHideExistingWarning);
		});


	});

})(jQuery);
