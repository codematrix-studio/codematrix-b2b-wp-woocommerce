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
		var otherSettingsAccordion = $('.b2bking_settings_accordion');
		otherSettingsAccordion.accordion({ exclusive: false });
		var settingsAccordionStorageKey = 'b2bking_settings_accordion_state_' + window.location.pathname;
		var settingsSavedNoticeKey = 'b2bking_settings_saved_notice';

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
			var state = [];

			otherSettingsAccordion.each(function(){
				var accordion = $(this);
				var openPanels = [];

				accordion.children('.title.active').each(function(){
					openPanels.push($(this).prevAll('.title').length);
				});

				state.push(openPanels);
			});

			setB2BKingSessionStorageItem(settingsAccordionStorageKey, JSON.stringify(state));
		}

		function restoreB2BKingSettingsAccordionState(){
			var state;
			try {
				state = JSON.parse(getB2BKingSessionStorageItem(settingsAccordionStorageKey) || '[]');
			} catch (error) {
				return;
			}
			if (!Array.isArray(state)){
				return;
			}

			otherSettingsAccordion.each(function(accordionIndex){
				var accordion = $(this);
				var openPanels = state[accordionIndex];

				if (!Array.isArray(openPanels)){
					return;
				}

				openPanels.forEach(function(index){
					if (accordion.children('.title').eq(index).length){
						accordion.accordion('open', index);
					}
				});
			});
		}

		function updateOtherSettingsAccordionButton(){
			var toggle = $('.b2bking_settings_accordion_toggle_all');
			var titles = otherSettingsAccordion.children('.title:visible');
			var expanded = titles.length && titles.length === titles.filter('.active').length;

			if (expanded){
				toggle.text(toggle.data('collapse-label'));
			} else {
				toggle.text(toggle.data('expand-label'));
			}
		}

		document.querySelectorAll('.b2bking_settings_accordion_toggle_all').forEach(function(toggle) {
			toggle.addEventListener('click', function() {
				var titles = otherSettingsAccordion.children('.title:visible');

				if (titles.length === titles.filter('.active').length) {
					titles.filter('.active').each(function() {
						this.click();
					});
				} else {
					titles.not('.active').each(function() {
						this.click();
					});
				}
			});
		});

		otherSettingsAccordion.children('.title').each(function() {
			this.addEventListener('click', function() {
				setTimeout(function() {
					updateOtherSettingsAccordionButton();
					rememberB2BKingSettingsAccordionState();
				}, 10);
			});
		});

		restoreB2BKingSettingsAccordionState();
		updateOtherSettingsAccordionButton();

		function updateB2BKingEmailCustomEditors(){
			$('.b2bking_email_custom_toggle').each(function(){
				var enabled = $(this).is(':checked');
				var box = $(this).closest('.b2bking_email_custom_box');
				box.toggleClass('b2bking_email_custom_enabled', enabled);
				box.find('.b2bking_email_custom_content').prop('readonly', !enabled);
				var status = box.find('.b2bking_email_custom_status');
				status.text(enabled ? status.data('custom-label') : status.data('default-label'));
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
			var textarea = $(resetButton).closest('.b2bking_email_custom_box').find('.b2bking_email_custom_content');
			textarea.val(textarea.attr('data-default-content')).trigger('input');
		});

		document.addEventListener('click', async function(event){
			var eventTarget = event.target instanceof Element ? event.target : null;
			var button = eventTarget ? eventTarget.closest('.b2bking_email_send_test') : null;
			if (!button || button.disabled) return;

			var emailId = button.dataset.emailId;
			var recipient = window.prompt(b2bking.send_test_email_prompt, b2bking.user_email || '');
			if (!recipient) return;

			button.disabled = true;
			var requestBody = new URLSearchParams({
				action: 'b2bking_send_test_email',
				security: b2bking.security,
				email_id: emailId || '',
				recipient: recipient
			});

			try {
				var response = await fetch(b2bking.admin_url + 'admin-ajax.php', {
					method: 'POST',
					credentials: 'same-origin',
					headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
					body: requestBody.toString()
				});
				if (!response.ok) {
					throw new Error('Test email request failed');
				}
				var result = await response.json();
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

		document.addEventListener('mousedown', function(event) {
			const titleToggle = event.target.closest('.b2bking_email_title_toggle');
			if (titleToggle) {
				$(titleToggle).data('b2bking-was-checked', $(titleToggle).find('.b2bking_email_title_enabled').is(':checked'));
			}
		});

		document.querySelectorAll('.b2bking_email_title_toggle').forEach(function(toggle) {
			toggle.addEventListener('click', function(event) {
				event.preventDefault();
				event.stopPropagation();

				var input = $(this).find('.b2bking_email_title_enabled');
				var wasChecked = $(this).data('b2bking-was-checked');
				if (typeof wasChecked === 'undefined') {
					wasChecked = input.is(':checked');
				}

				if (input.length) {
					input.prop('checked', !wasChecked);
					input[0].dispatchEvent(new Event('change', { bubbles: true }));
				}
			});
		});

		document.addEventListener('change', function(event) {
			var input = event.target instanceof Element ? event.target.closest('.b2bking_email_title_enabled') : null;
			if (!input) {
				return;
			}
			var emailId = $(input).data('email-id');
			var checked = $(input).is(':checked');
			$('.b2bking_email_panel_enabled[data-email-id="' + emailId + '"]').prop('checked', checked);
		});

		document.addEventListener('change', function(event) {
			var input = event.target instanceof Element ? event.target.closest('.b2bking_email_panel_enabled') : null;
			if (!input) {
				return;
			}
			var emailId = $(input).data('email-id');
			var checked = $(input).is(':checked');
			$('.b2bking_email_title_enabled[data-email-id="' + emailId + '"]').prop('checked', checked);
		});

		//Whitelabel Logo
		document.getElementById('b2bking-logo-upload-btn-whitelabel')?.addEventListener('click', function(e) {
	       e.preventDefault();

	       var image = wp.media({ 
	           title: 'Upload Image',
	           multiple: false
	       }).open()
	       .on('select', function(e){
	           // This will return the selected image from the Media Uploader, the result is an object
	           var uploaded_image = image.state().get('selection').first();
	           // Convert uploaded_image to a JSON object 
	           var b2bking_image_url = uploaded_image.toJSON().url;
	           // Assign the url value to the input field
	           var field = document.getElementById('b2bking_whitelabel_logo_setting');
			   if (field) { field.value = b2bking_image_url; field.dispatchEvent(new Event('change', { bubbles: true })); }
	       });
	   	});

   		//Whitelabel Icon
   		document.getElementById('b2bking-logo-upload-btn-whitelabelicon')?.addEventListener('click', function(e) {
   	       e.preventDefault();

   	       var image = wp.media({ 
   	           title: 'Upload Image',
   	           multiple: false
   	       }).open()
   	       .on('select', function(e){
   	           // This will return the selected image from the Media Uploader, the result is an object
   	           var uploaded_image = image.state().get('selection').first();
   	           // Convert uploaded_image to a JSON object 
   	           var b2bking_image_url = uploaded_image.toJSON().url;
   	           // Assign the url value to the input field
   	           var field = document.getElementById('b2bking_whitelabel_icon_setting');
			   if (field) { field.value = b2bking_image_url; field.dispatchEvent(new Event('change', { bubbles: true })); }
   	       });
   	   	});

		// Logo Upload
		document.getElementById('b2bking-logo-upload-btn')?.addEventListener('click', function(e) {
	       e.preventDefault();

	       var image = wp.media({ 
	           title: 'Upload Image',
	           multiple: false
	       }).open()
	       .on('select', function(e){
	           // This will return the selected image from the Media Uploader, the result is an object
	           var uploaded_image = image.state().get('selection').first();
	           // Convert uploaded_image to a JSON object 
	           var b2bking_image_url = uploaded_image.toJSON().url;
	           // Assign the url value to the input field
	           var field = document.getElementById('b2bking_offers_logo_setting');
			   if (field) { field.value = b2bking_image_url; field.dispatchEvent(new Event('change', { bubbles: true })); }
	       });
	   	});
   		// Offers IMG Upload
   		document.getElementById('b2bking-logoimg-upload-btn')?.addEventListener('click', function(e) {
   	       e.preventDefault();

   	       var image = wp.media({ 
   	           title: 'Upload Image',
   	           multiple: false
   	       }).open()
   	       .on('select', function(e){
   	           // This will return the selected image from the Media Uploader, the result is an object
   	           var uploaded_image = image.state().get('selection').first();
   	           // Convert uploaded_image to a JSON object 
   	           var b2bking_image_url = uploaded_image.toJSON().url;
   	           // Assign the url value to the input field
   	           var field = document.getElementById('b2bking_offers_image_setting');
			   if (field) { field.value = b2bking_image_url; field.dispatchEvent(new Event('change', { bubbles: true })); }
   	       });
   	   	});
		
		// Tab transition effect
		var previous = $('.ui.tab.segment.active');
	    $(".menu .item").tab({
	        onVisible: function (e) {
	            var current = $('.ui.tab.segment.active');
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
			const closeButton = event.target.closest('.message .close');
			if (closeButton) {
				$(closeButton).closest('.message').transition('fade');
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
			let selectedValue = $("input[name=b2bking_guest_access_restriction_setting]:checked").val();
			if(selectedValue === "hide_website") {
		      	$("#b2bking_access_restriction_force_redirect").css("display","block");
		   	} else {
				$("#b2bking_access_restriction_force_redirect").css("display","none");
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
			let setting = $('#b2bking_order_form_theme_setting_select').val();
			if (setting === 'cream'){
				$('#b2bking_order_form_creme_cart_button_setting_select').parent().parent().css('display','table-row');
				$('#b2bking_order_form_cream_multiselect_container').parent().parent().css('display','table-row');
			} else {
				$('#b2bking_order_form_creme_cart_button_setting_select').parent().parent().css('display','none');
				$('#b2bking_order_form_cream_multiselect_container').parent().parent().css('display','none');
			}

			if (setting === 'cream' || setting === 'indigo'){
				$('#b2bking_order_form_sortby_setting_select').parent().parent().css('display','table-row');
			} else {
				$('#b2bking_order_form_sortby_setting_select').parent().parent().css('display','none');
			}
		}

		showHideCreamSetting();
		const orderFormThemeSelect = document.querySelector('#b2bking_order_form_theme_setting_select');
		if (orderFormThemeSelect) {
			orderFormThemeSelect.addEventListener('change', showHideCreamSetting);
		}


		function showHideVisibilitySettings(){
			let selectedValue = jQuery("input[name=b2bking_all_products_visible_all_users_setting]").is(':checked');
			var advancedTitle = otherSettingsAccordion.children('.title.b2bking_advanced_visibility');
			var advancedContent = otherSettingsAccordion.children('.content.b2bking_advanced_visibility');
			if(selectedValue) {
		      	$("input[name=b2bking_hidden_has_priority_setting], input[name=b2bking_product_visibility_cache_setting]").parent().parent().parent().hide();
		      	$('.b2bking_visibility_instructions_message').hide();
		      	advancedTitle.removeClass('active').hide();
		      	advancedContent.removeClass('active').hide();

		   	} else {
		   		$("input[name=b2bking_hidden_has_priority_setting], input[name=b2bking_product_visibility_cache_setting]").parent().parent().parent().show();
		   		$('.b2bking_visibility_instructions_message').show();
		   		advancedTitle.show();
		   		advancedContent.hide();
			}
			updateOtherSettingsAccordionButton();
		}
		showHideVisibilitySettings();
		updateOtherSettingsAccordionButton();
		document.querySelectorAll('input[name="b2bking_all_products_visible_all_users_setting"]').forEach(function(input) {
			input.addEventListener('change', showHideVisibilitySettings);
		});

		function showHideTurnstileFields(){
			let selectedValue = $('#b2bking_captcha_provider_setting_select').val();
			if (selectedValue === 'cloudflare'){
				$('#b2bking_captcha_cloudflare_fields').removeClass('b2bking_hidden');
			} else {
				$('#b2bking_captcha_cloudflare_fields').addClass('b2bking_hidden');
			}
		}
		showHideTurnstileFields();
		const captchaProviderSelect = document.querySelector('#b2bking_captcha_provider_setting_select');
		if (captchaProviderSelect) {
			captchaProviderSelect.addEventListener('change', showHideTurnstileFields);
		}


		// Settings search
		(function(){
			var searchInput = $('#b2bking_settings_search');
			var lastFocusedElement = null;

			if (!searchInput.length){
				return;
			}

			function normalizeText(text){
				return $.trim(String(text || '').toLowerCase().replace(/\s+/g, ' '));
			}

			function getSearchText($element){
				var text = $element.text() || '';
				$element.find('[data-tip]').each(function(){
					text += ' ' + ($(this).attr('data-tip') || '');
				});
				return normalizeText(text);
			}

				function getSearchTargets(){
					var targets = [];

					$('#b2bking_tabs_wrapper .ui.tab.segment').each(function(){
						var $tab = $(this);

					$tab.find('table.form-table tr').each(function(){
						targets.push({
							$element: $(this),
							$tab: $tab
						});
					});

					$tab.find('.ui.large.form.b2bking_plugin_status_container').each(function(){
						targets.push({
							$element: $(this),
							$tab: $tab
						});
					});

						$tab.find('.b2bking_settings_accordion > .title').each(function(){
							targets.push({
								$element: $(this),
								$tab: $tab
							});
						});

						$tab.find('.b2bking_color_design_intro, .b2bking_color_design_group_header, .b2bking_color_design_row').each(function(){
							targets.push({
								$element: $(this),
								$tab: $tab
							});
						});
					});

					return targets;
				}

			function clearHighlights(){
				$('.b2bking_settings_search_match').removeClass('b2bking_settings_search_match');
				$('.b2bking_menu_item_search_match').removeClass('b2bking_menu_item_search_match');
			}

			function focusFirstMatch(firstMatch){
				var $tab = firstMatch.$tab;
				var tabName = $tab.data('tab');
				var $menuItem = $('#b2bking_admin_menu .item[data-tab="' + tabName + '"]');
				var $element = firstMatch.$element;
				var $accordionTitle = $element.hasClass('title') ? $element : $element.closest('.b2bking_settings_accordion > .content').prev('.title');

				if ($menuItem.length){
					$menuItem.trigger('click');
				}

				setTimeout(function(){
					if ($tab.data('tab') === 'othersettings' && $accordionTitle.length){
						otherSettingsAccordion.children('.title.active').not($accordionTitle).trigger('click');
						if (!$accordionTitle.hasClass('active')){
							$accordionTitle.trigger('click');
						}
						updateOtherSettingsAccordionButton();
					}

					if ($element.length){
						$element[0].scrollIntoView({
							behavior: 'smooth',
							block: 'center'
						});
					}
				}, 190);
			}

				function applySearch(term){
					var normalizedTerm = normalizeText(term);
					var targets;
					var matches = [];
					var tabsWithMatches = {};

						clearHighlights();

						if (normalizedTerm.length < 3){
							lastFocusedElement = null;
							return;
						}

					targets = getSearchTargets();

						targets.forEach(function(target){
							var $accordionTitle;

							if (getSearchText(target.$element).indexOf(normalizedTerm) === -1){
							return;
						}

						target.$element.addClass('b2bking_settings_search_match');
						$accordionTitle = target.$element.hasClass('title') ? target.$element : target.$element.closest('.b2bking_settings_accordion > .content').prev('.title');
						if ($accordionTitle.length){
							$accordionTitle.addClass('b2bking_settings_search_match');
						}
						matches.push(target);

						if (target.$tab && target.$tab.length){
							tabsWithMatches[target.$tab.data('tab')] = true;
						}
				});

				Object.keys(tabsWithMatches).forEach(function(tabName){
						$('#b2bking_admin_menu .item[data-tab="' + tabName + '"]').addClass('b2bking_menu_item_search_match');
					});

					if (matches.length){
						if (lastFocusedElement !== matches[0].$element[0]){
							focusFirstMatch(matches[0]);
							lastFocusedElement = matches[0].$element[0];
						}
					} else {
						lastFocusedElement = null;
					}
				}

			searchInput[0].addEventListener('keydown', function(event) {
				if (event.key === 'Enter') {
					event.preventDefault();
				}
			});

			searchInput[0].addEventListener('input', function() {
				applySearch(this.value);
			});
		})();



		// settings block
		document.addEventListener('click', function(event) {
			const settingBlock = event.target.closest('.b2bking_setting_block');
			if (!settingBlock) {
				return;
			}
			var val = settingBlock.getAttribute('data-value');
			var setting = settingBlock.getAttribute('data-setting');
			jQuery('#' + setting).val(val).trigger('change');

			var check = val === 'enabled';
			jQuery('input[name="' + setting + '"]').prop('checked', check).trigger('change');

			jQuery(settingBlock).addClass('active');
			$('.b2bking_setting_block').each(function() {
				if ($(this).attr('data-setting') === setting && $(this).attr('data-value') !== val) {
					$(this).removeClass('active');
				}
			});
		});

		// if user switches from B2B to b2b/b2c hybrid, set guest access restricrtion to "none"
		document.querySelectorAll('input[name="b2bking_plugin_status_setting"]').forEach(function(input) {
			input.addEventListener('change', function() {
				// При выборе гибридного режима ограничение доступа гостей сбрасывается.
				if (this.value === 'hybrid') {
					$('input[name="b2bking_guest_access_restriction_setting"][value="none"]').prop('checked', true);
				}
			});
		});

		// existing users apply wanring, move first
		jQuery('input[name="b2bking_registration_loggedin_setting"]').parent().parent().parent().after('<tr><td colspan="2" id="b2bking_existing_users_apply_warning_row"></td></tr>');
		jQuery('#b2bking_existing_users_apply_warning_row').append(jQuery('.b2bking_existing_users_apply_warning').detach());
		
		function showHideExistingWarning(){
			let selectedValue = jQuery("input[name=b2bking_registration_loggedin_setting]").is(':checked');
			if(selectedValue) {
		      	$('#b2bking_existing_users_apply_warning_row, .b2bking_existing_users_apply_warning').show();
		   	} else {
		      	$('#b2bking_existing_users_apply_warning_row, .b2bking_existing_users_apply_warning').hide();
			}
		}
		showHideExistingWarning();
		document.querySelectorAll('input[name="b2bking_registration_loggedin_setting"]').forEach(function(input) {
			input.addEventListener('change', showHideExistingWarning);
		});


	});

})(jQuery);
