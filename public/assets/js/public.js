/**
*
* JavaScript file that handles public side JS
*
*/

(function($){

	"use strict";

	$( document ).ready(function() {

		// Reusable debounced function for accountingsubtotals AJAX calls
		// Each area has its own timer and request ID to prevent interference
		const b2bking_accountingsubtotals_timers = {};
		const b2bking_accountingsubtotals_request_ids = {};
		const b2bking_accountingsubtotals_scope_ids = new WeakMap();
		let b2bking_accountingsubtotals_next_scope_id = 0;

		function b2bking_get_accountingsubtotals_area_id(areaId, areaElement){
			if (!areaId){
				areaId = 'default';
			}

			// The same product may appear in more than one bulk-order form on a page.
			// Scope its formatter generation to the actual subtotal/total DOM element.
			if (areaElement && (typeof areaElement === 'object' || typeof areaElement === 'function')){
				let scopeId = b2bking_accountingsubtotals_scope_ids.get(areaElement);
				if (scopeId === undefined){
					scopeId = ++b2bking_accountingsubtotals_next_scope_id;
					b2bking_accountingsubtotals_scope_ids.set(areaElement, scopeId);
				}
				return areaId + '__scope_' + scopeId;
			}

			return areaId;
		}

		function b2bking_format_price_via_ajax(price, callback, areaId, areaElement){
			areaId = b2bking_get_accountingsubtotals_area_id(areaId, areaElement);
			
			// Clear any existing timer for this area
			if (b2bking_accountingsubtotals_timers[areaId] !== undefined && b2bking_accountingsubtotals_timers[areaId] !== null){
				clearTimeout(b2bking_accountingsubtotals_timers[areaId]);
			}
			
			// Initialize request ID for this area if needed
			if (b2bking_accountingsubtotals_request_ids[areaId] === undefined){
				b2bking_accountingsubtotals_request_ids[areaId] = 0;
			}
			
			// Increment request ID to track latest request for this area
			b2bking_accountingsubtotals_request_ids[areaId]++;
			const current_request_id = b2bking_accountingsubtotals_request_ids[areaId];
			
			// Set new timer to make AJAX call after 500ms
			b2bking_accountingsubtotals_timers[areaId] = setTimeout(function(){
				const datavar = new URLSearchParams({
					action: 'b2bking_accountingsubtotals',
					security: b2bking_display_settings.security,
					pricesent: price,
				});

				fetch(b2bking_display_settings.ajaxurl, {
					method: 'POST',
					credentials: 'same-origin',
					headers: {
						'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
					},
					body: datavar.toString(),
				})
				.then(function(response){
					if (!response.ok){
						throw new Error('HTTP ' + response.status);
					}
					return response.text();
				})
				.then(function(response){
					// Only execute callback if this is still the latest request for this area
					if (current_request_id === b2bking_accountingsubtotals_request_ids[areaId] &&
						(!areaElement || areaElement.isConnected)){
						callback(response);
					}
				})
				.catch(function(error){
					// Keep the current displayed price when the formatting request fails.
					if (window.console && typeof window.console.warn === 'function'){
						window.console.warn('B2BKing: accounting subtotal formatting request failed.', error);
					}
				});
				b2bking_accountingsubtotals_timers[areaId] = null;
			}, 500);
		}

		// Read VAT toggle preference, sent with AJAX search calls so the server-side price
		// filter works even when edge caches/CDNs strip cookies on admin-ajax.php POSTs.
		// URL takes priority (matches what server-side rendered), cookie is the fallback.
		function b2bking_get_vat(){
			const u = new URL(window.location.href).searchParams.get('vat');
			if (u === 'incl' || u === 'excl') return u;
			const m = document.cookie.match(/(?:^|;\s*)b2bking_vat_display=(incl|excl)/);
			return m ? m[1] : '';
		}

		// Blocks Cart - Move purchase-list buttons below the cart without jQuery.
		const cartBlocks = document.querySelectorAll('.wp-block-woocommerce-cart');
		if (cartBlocks.length === 1){
			const cartButtons = document.querySelectorAll('.b2bking_add_cart_to_purchase_list_button');
			cartButtons.forEach(function(button){
				button.style.float = 'right';
				button.style.marginBottom = '5px';
			});
			cartBlocks[0].after(...cartButtons);
		}
		

		// Интеграции с темами: нативные делегированные обработчики количества.
		const integrationBody = document.body;

		// Amedeo: не допускаем уменьшение количества ниже минимального значения.
		integrationBody.addEventListener('click', function(event){
			if (!document.body.classList.contains('theme-amedeo')) return;
			const button = event.target.closest('.eltdf-quantity-minus');
			if (!button) return;
			const parent = button.parentElement;
			const input = parent ? parent.querySelector('input') : null;
			if (!input) return;
			const minValue = parseFloat(input.getAttribute('data-min'));
			const stepValue = parseFloat(input.getAttribute('data-step'));
			const currentValue = parseFloat(input.value);
			if ((currentValue - stepValue) < minValue){
				event.preventDefault();
				event.stopPropagation();
			}
		});

		// Riode: сохраняем шаг поля при нажатии кнопок плюс/минус.
		integrationBody.addEventListener('click', function(event){
			if (!document.body.classList.contains('theme-riode')) return;
			const button = event.target.closest('.quantity-plus, .quantity-minus');
			if (!button) return;
			const parent = button.parentElement;
			const input = parent ? parent.querySelector('input') : null;
			if (!input) return;
			const currentValue = input.value;
			if (button.matches('.quantity-plus')){
				input.value = parseFloat(currentValue) - 1;
				input.stepUp(1);
			} else {
				input.value = parseFloat(currentValue) + 1;
				input.stepDown(1);
			}
			input.dispatchEvent(new Event('input', {bubbles:true}));
		});

		// Porto: исключаем таблицу вариаций, где кнопками управляет сам WooCommerce.
		integrationBody.addEventListener('click', function(event){
			if (!document.body.classList.contains('theme-porto')) return;
			const button = event.target.closest('.quantity button.plus, .quantity button.minus');
			if (!button || button.closest('.woocommerce-variations-table')) return;
			const parent = button.parentElement;
			const input = parent ? parent.querySelector('input') : null;
			if (!input) return;
			event.preventDefault();
			event.stopPropagation();
			if (button.matches('.plus')) input.stepUp(1);
			else input.stepDown(1);
			input.dispatchEvent(new Event('input', {bubbles:true}));
		});
		// Riode: синхронизируем количество с кнопкой добавления в корзину.
		integrationBody.addEventListener('click', function(event){
			if (!document.body.classList.contains('theme-riode')) return;
			const button = event.target.closest('.add_to_cart_button');
			if (!button) return;
			const parent = button.parentElement;
			const input = parent ? parent.querySelector('input[name="quantity"]') : null;
			if (input) button.setAttribute('data-quantity', input.value);
		});

		// Riode: обновляем data-quantity при использовании кнопок изменения количества.
		integrationBody.addEventListener('click', function(event){
			if (!document.body.classList.contains('theme-riode')) return;
			const control = event.target.closest('.d-icon-plus, .d-icon-minus');
			if (!control) return;
			const parent = control.parentElement;
			const input = parent ? parent.querySelector('input[name="quantity"]') : null;
			const buttonParent = parent && parent.parentElement;
			const addButton = buttonParent ? buttonParent.querySelector('.add_to_cart_button') : null;
			if (input && addButton) addButton.setAttribute('data-quantity', input.value);
		});

		// Divi: уведомляем WooCommerce о смене количества после клика по кнопкам темы.
		integrationBody.addEventListener('click', function(event){
			if (!document.body.classList.contains('theme-Divi')) return;
			const control = event.target.closest('.quantity .plus, .quantity .minus');
			if (!control) return;
			const parent = control.parentElement;
			const input = parent ? parent.querySelector('input[name="quantity"]') : null;
			if (input) input.dispatchEvent(new Event('input', {bubbles:true}));
		});

		// Greenshift: уведомляем WooCommerce о смене количества после клика по кнопкам темы.
		integrationBody.addEventListener('click', function(event){
			if (!document.body.classList.contains('theme-greenshift')) return;
			const control = event.target.closest('.quantity .sub, .quantity .add');
			if (!control) return;
			const parent = control.parentElement;
			const input = parent ? parent.querySelector('input[name="quantity"]') : null;
			if (input) input.dispatchEvent(new Event('input', {bubbles:true}));
		});

		const indigoOrderForm = document.querySelector('#b2bking_indigo_order_form');
		const isIndigo = indigoOrderForm ? indigoOrderForm.value : undefined;
		const creamOrderForm = document.querySelector('#b2bking_indigo_order_form.b2bking_cream_order_form');
		const isCream = creamOrderForm ? creamOrderForm.value : undefined;

		function line_has_sumup_variations(line){
			const classes = line && typeof line.getAttribute === 'function'
				? (line.getAttribute('class') || '').split(/\s+/)
				: [];

			let variationClass = null;
			
			// Iterate through each class to find the variation class
			for (let i = 0; i < classes.length; i++) {
			    // Check if the class matches the pattern "sum_up_variations_"
			    const match = classes[i].match(/^sum_up_variations_(\d+)$/);
			    if (match) {
			        variationClass = classes[i];
			        break;
			    }
			}

			if (variationClass) {
				return true;
			} else {
				return false;
			}
		}

		function set_table_size_classes(){
			const element = document.querySelector('.b2bking_bulkorder_form_container_top');
			if (!element){
				return;
			}

			const width = element.getBoundingClientRect().width;
			const containers = document.querySelectorAll('.b2bking_bulkorder_form_container');
			const breakpoints = [
				{width: 1050, className: 'b2bking_form_size_1050'},
				{width: 900, className: 'b2bking_form_size_900'},
				{width: 750, className: 'b2bking_form_size_750'},
				{width: 665, className: 'b2bking_form_size_665'},
				{width: 500, className: 'b2bking_form_size_500'}
			];

			containers.forEach(function(container){
				breakpoints.forEach(function(breakpoint){
					container.classList.toggle(breakpoint.className, width < breakpoint.width);
				});
			});
		}

		if (document.querySelector('.b2bking_bulkorder_form_container_cream')){
			// Устанавливаем CSS-классы по ширине таблицы и обновляем их при изменении окна.
			set_table_size_classes();
			window.addEventListener('resize', set_table_size_classes);
		}

		/* Fix country-selector scroll issues in popups, including selectors created by checkout fragments. */
		$('body')
			.off('select2:open.b2bkingCountrySelectorScroll', '.b2bking_country_field_selector select')
			.on('select2:open.b2bkingCountrySelectorScroll', '.b2bking_country_field_selector select', function (e) {
				const evt = "scroll.select2";
				$(e.target).parents().off(evt);
				$(window).off(evt);
			});

		/* Conversations START */

		// При открытии переписки прокручиваем контейнер к последнему сообщению.
		const conversationMessagesContainer = document.getElementById('b2bking_conversation_messages_container');
		if (conversationMessagesContainer){
			conversationMessagesContainer.scrollTop = conversationMessagesContainer.scrollHeight;
		}

		// On clicking "Send message" inside conversation in My account
		document.body.addEventListener('click', function(event){
			const messageButton = event.target.closest('#b2bking_conversation_message_submit');
			if (!messageButton) return;
			const messageButtonOriginal = messageButton.innerHTML;
			// loader icon
			const messageIcon = messageButton.querySelector('.b2bking_myaccount_conversation_endpoint_button_icon');
			if (messageIcon){
				const loaderIcon = document.createElement('img');
				loaderIcon.className = 'b2bking_loader_icon_button';
				loaderIcon.src = b2bking_display_settings.loadertransparenturl;
				messageIcon.parentNode.insertBefore(loaderIcon, messageIcon);
				messageIcon.remove();
			}
			// Run ajax request
			const messageField = document.getElementById('b2bking_conversation_user_new_message');
			const conversationIdField = document.getElementById('b2bking_conversation_id');
			const datavar = {
	            action: 'b2bkingconversationmessage',
	            security: b2bking_display_settings.security,
	            message: messageField ? messageField.value : undefined,
	            conversationid: conversationIdField ? conversationIdField.value : undefined,
	        };

			const requestBody = new URLSearchParams(datavar);

			fetch(b2bking_display_settings.ajaxurl, {
				method: 'POST',
				credentials: 'same-origin',
				headers: {
					'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
				},
				body: requestBody.toString(),
			})
			.then(function(response){
				if (!response.ok){
					throw new Error('HTTP ' + response.status);
				}
				return response.text();
			})
			.then(function(response){
				// The PHP handler returns an empty body on success and JSON on nonce errors.
				if (response.trim() !== ''){
					throw new Error('Unexpected conversation message response.');
				}
				window.location.reload();
			})
			// Restore the original control after a failed request so the message can be retried.
			.catch(function(error){
				if (window.console && typeof window.console.warn === 'function'){
					window.console.warn('B2BKing: conversation message request failed.', error);
				}
				if (messageButton.isConnected) {
					messageButton.innerHTML = messageButtonOriginal;
				}
			});
		});

		// Переключение панели создания обращения без зависимости от jQuery.
		document.body.addEventListener('click', function(event){
			if (event.target.closest('#b2bking_myaccount_make_inquiry_button')){
				const makeInquiryButton = document.getElementById('b2bking_myaccount_make_inquiry_button');
				if (makeInquiryButton) makeInquiryButton.style.display = 'none';

				document.querySelectorAll('.b2bking_myaccount_individual_conversation_container').forEach(function(element){
					element.style.display = 'none';
				});
				document.querySelectorAll('.b2bking_myaccount_conversations_pagination_container').forEach(function(element){
					element.style.display = 'none';
				});
				document.querySelectorAll('.b2bking_myaccount_new_conversation_container').forEach(function(element){
					element.style.display = 'block';
				});
				return;
			}

			if (event.target.closest('.b2bking_myaccount_new_conversation_close')){
				document.querySelectorAll('.b2bking_myaccount_new_conversation_container').forEach(function(element){
					element.style.display = 'none';
				});

				const makeInquiryButton = document.getElementById('b2bking_myaccount_make_inquiry_button');
				if (makeInquiryButton) makeInquiryButton.style.display = 'inline-flex';

				document.querySelectorAll('.b2bking_myaccount_individual_conversation_container').forEach(function(element){
					element.style.display = 'block';
				});
				document.querySelectorAll('.b2bking_myaccount_conversations_pagination_container').forEach(function(element){
					element.style.display = 'flex';
				});
			}
		});

		// On clicking "Send inquiry" button
		document.body.addEventListener('click', function(event){
			const inquiryButton = event.target.closest('#b2bking_myaccount_send_inquiry_button');
			if (!inquiryButton) return;
			const inquiryButtonOriginal = inquiryButton.innerHTML;
			const inquiryMessageField = document.getElementById('b2bking_myaccount_textarea_conversation_start');
			const inquiryTitleField = document.getElementById('b2bking_myaccount_title_conversation_start');
			// if textarea empty OR title empty
			if (!inquiryMessageField || !inquiryMessageField.value.trim() || !inquiryTitleField || !inquiryTitleField.value.trim()) {
				// Show "Text area or title is empty" message
			} else {
				// loader icon
				const inquiryIcon = inquiryButton.querySelector('.b2bking_myaccount_start_conversation_button_icon');
				if (inquiryIcon){
					const loaderIcon = document.createElement('img');
					loaderIcon.className = 'b2bking_loader_icon_button';
					loaderIcon.src = b2bking_display_settings.loadertransparenturl;
					inquiryIcon.parentNode.insertBefore(loaderIcon, inquiryIcon);
					inquiryIcon.remove();
				}
				// Run ajax request
				const inquiryTypeField = document.getElementById('b2bking_myaccount_conversation_type');
				const inquiryVendorField = document.getElementById('b2bking_myaccount_conversation_vendor');
				const datavar = {
		            action: 'b2bkingsendinquiry',
		            security: b2bking_display_settings.security,
		            message: inquiryMessageField.value,
		            title: inquiryTitleField.value,
		            type: inquiryTypeField ? inquiryTypeField.value : undefined,
		        };

		        // If DOKAN addon exists, pass vendor
		        if (typeof b2bkingdokan_display_settings !== 'undefined') {
		        	datavar.vendor = inquiryVendorField ? inquiryVendorField.value : undefined;
		        }

		        // If WCFM addon exists, pass vendor
		        if (typeof b2bkingwcfm_display_settings !== 'undefined') {
		        	datavar.vendor = inquiryVendorField ? inquiryVendorField.value : undefined;
		        }

		        // If MarketKing addon exists, pass vendor
		        if (typeof marketking_display_settings !== 'undefined') {
		        	datavar.vendor = inquiryVendorField ? inquiryVendorField.value : undefined;
		        }



				const requestBody = new URLSearchParams(datavar);

				fetch(b2bking_display_settings.ajaxurl, {
					method: 'POST',
					credentials: 'same-origin',
					headers: {
						'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
					},
					body: requestBody.toString(),
				})
				.then(function(response){
					if (!response.ok){
						throw new Error('HTTP ' + response.status);
					}
					return response.text();
				})
				.then(function(response){
					// The PHP handler returns a URL on success and a JSON error on nonce failure.
					if (typeof response !== 'string' || response.trim() === '' ||
						response.trim().charAt(0) === '{' || response.trim().charAt(0) === '[') {
						throw new Error('Unexpected new conversation response.');
					}
					let conversationUrl;
					try {
						conversationUrl = new URL(response.trim(), window.location.href);
					} catch (error) {
						throw new Error('Invalid new conversation URL.');
					}
					if (conversationUrl.origin !== window.location.origin) {
						throw new Error('Unexpected new conversation URL origin.');
					}
					// Redirect only to the same site; do not treat a WordPress JSON error as a URL.
					window.location = conversationUrl.href;
				})
				.catch(function(error){
					if (window.console && typeof window.console.warn === 'function'){
						window.console.warn('B2BKing: new conversation request failed.', error);
					}
					if (inquiryButton.isConnected) {
						inquiryButton.innerHTML = inquiryButtonOriginal;
					}
				});
			}
		});

		/* Conversations END */

		/* Request a custom quote START*/

		// On clicking "Request a Custom Quote" button
		document.body.addEventListener('click', function(event){
			if (!event.target.closest('#b2bking_request_custom_quote_button')) return;

			// If DOKAN addon exists
			if (typeof b2bkingdokan_display_settings !== 'undefined') {
				// check number of vendors
				const vendors = [];
				document.querySelectorAll('.variation dd.variation-Vendor, .variation-Vendor .item-variation-value p').forEach(function(field){
					const value = field.textContent.trim();
					if (value.length !== 0 && !vendors.includes(value)){
						vendors.push(value);
					}
				});
				const vendorsNr = vendors.length;
				if (parseInt(vendorsNr) > 1){
					alert(b2bkingdokan_display_settings.request_many_vendors);
					return;
				}
			}

			// If WCFM addon exists
			if (typeof b2bkingwcfm_display_settings !== 'undefined') {
				// check number of vendors
				const vendors = [];
				document.querySelectorAll('.variation dd.variation-Store, .wc-block-components-product-details__vendor .wc-block-components-product-details__value').forEach(function(field){
					const value = field.textContent.trim();
					if (value.length !== 0 && !vendors.includes(value)){
						vendors.push(value);
					}
				});

				if (vendors.length === 0){
					// try different structure
					document.querySelectorAll('.wcfm_dashboard_item_title').forEach(function(field){
						const value = field.textContent.trim();
						if (value.length !== 0 && !vendors.includes(value)){
							vendors.push(value);
						}
					});
				}

				const vendorsNr = vendors.length;
				if (parseInt(vendorsNr) > 1){
					alert(b2bkingwcfm_display_settings.request_many_vendors);
					return;
				}
			}

			// If MarketKing addon exists
			if (typeof marketking_display_settings !== 'undefined') {
				// check number of vendors
				const marketKingVendorCountField = document.getElementById('marketking_number_vendors_cart');
				const vendorsNr = marketKingVendorCountField ? marketKingVendorCountField.value : undefined;
				if (parseInt(vendorsNr) > 1){
					alert(marketking_display_settings.request_many_vendors);
					return;
				}
			}

			// show hidden elements above the button
			document.querySelectorAll('#b2bking_request_custom_quote_textarea, #b2bking_request_custom_quote_textarea_abovetext, .b2bking_custom_quote_field_container, .b2bking_request_custom_quote_text_label, #b2bking_request_custom_quote_name, #b2bking_request_custom_quote_email, .b2bking_custom_quote_field, .b2bking_before_quote_request_form').forEach(function(element){
				element.style.display = 'block';
			});
			// replace the button text with "Send custom quote request"
			const quoteRequestButton = document.getElementById('b2bking_request_custom_quote_button');
			if (quoteRequestButton){
				quoteRequestButton.textContent = b2bking_display_settings.send_quote_request;
				// On clicking "Send custom quote request"
				quoteRequestButton.classList.add('b2bking_send_custom_quote_button');
				quoteRequestButton.classList.remove('b2bking_button_quote_shortcode');
			}
		});

		function b2bking_verify_quote_challenge(){
			const tokenFields = document.querySelectorAll('[name="b2bking_turnstile_token"], [name="cf-turnstile-response"]');
			let token = '';
			tokenFields.forEach(function(field){
				if (token === '' && field.value && field.value.trim()) token = field.value.trim();
			});
			const params = new URLSearchParams();
			params.append('action', 'b2bkingquoteverify');
			params.append('security', b2bking_display_settings.security);
			params.append('b2bking_turnstile_token', token);
			return fetch(b2bking_display_settings.ajaxurl, {
				method: 'POST',
				credentials: 'same-origin',
				headers: {'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'},
				body: params.toString(),
			}).then(function(response){
				return response.json().then(function(data){
					if (!response.ok || !data || data.success !== true || !data.data || typeof data.data.ticket !== 'string') {
						const message = data && data.data && typeof data.data === 'string' ? data.data : 'The security challenge could not be verified.';
						throw new Error(message);
					}
					return data.data.ticket;
				});
			});
		}

		function b2bking_serialize_quote_request_data(data){
			const params = new URLSearchParams();
			Object.keys(data).forEach(function(key){
				const value = data[key];
				params.append(key, value == null ? '' : String(value));
			});
			return params.toString();
		}

		function b2bking_get_quote_vendor_values(selector){
			const values = [];
			document.querySelectorAll(selector).forEach(function(field){
				const value = field.textContent;
				if (!values.includes(value)){
					values.push(value);
				}
			});
			return values;
		}

		document.body.addEventListener('click', function(event){
			const quoteButton = event.target.closest('.b2bking_send_custom_quote_button');
			const quoteSubmitButton = document.getElementById('b2bking_request_custom_quote_button');
			if (!quoteButton) return;
		
			let location = 'standard';
			if (quoteButton.classList.contains('b2bking_shortcode_send')){
				location = 'shortcode';
			}

			if (quoteButton.classList.contains('b2bking_button_quote_productpage')){
				location = 'productpage';
			}			

			// Validate quote request fields using native form controls.
			let empty = 'no';
			const quoteNameField = document.getElementById('b2bking_request_custom_quote_name');
			if (quoteNameField && quoteNameField.value === ''){
				quoteNameField.required = true;
				quoteNameField.reportValidity();
				setTimeout(function(){
					quoteNameField.required = false;
				}, 800);
				empty = 'yes';
			}

			const quoteEmailField = document.getElementById('b2bking_request_custom_quote_email');
			if (quoteEmailField && quoteEmailField.value === ''){
				quoteEmailField.required = true;
				quoteEmailField.reportValidity();
				setTimeout(function(){
					quoteEmailField.required = false;
				}, 800);
				empty = 'yes';
			}

			// Check all required custom fields.
			const requiredidsField = document.getElementById('b2bking_quote_required_ids');
			const requiredids = requiredidsField ? requiredidsField.value : '';
			const requiredidssplit = requiredids.split(',');
			requiredidssplit.forEach(function(item){
				const checkboxfield = document.querySelectorAll('input[name^="b2bking_custom_field_' + item + '_option_"]');
				if (checkboxfield.length){
					const hasCheckedOption = Array.prototype.some.call(checkboxfield, function(field){
						return field.checked;
					});
					if (!hasCheckedOption){
						const firstCheckboxField = checkboxfield[0];
						firstCheckboxField.required = true;
						firstCheckboxField.reportValidity();
						setTimeout(function(){
							firstCheckboxField.required = false;
						}, 800);
						empty = 'yes';
					}
				} else {
					const customField = document.getElementById('b2bking_field_' + item);
					if (customField && customField.value === ''){
						customField.required = true;
						customField.reportValidity();
						setTimeout(function(){
							customField.required = false;
						}, 800);
						empty = 'yes';
					}
				}
			});

			if (empty === 'no'){

				// validate email
				if (validateEmail(quoteEmailField ? quoteEmailField.value : undefined)){

					
					// run ajax request
					const quoteTextIdsField = document.getElementById('b2bking_quote_text_ids');
					const quoteCheckboxIdsField = document.getElementById('b2bking_quote_checkbox_ids');
					const quoteFileIdsField = document.getElementById('b2bking_quote_file_ids');
					const quotetextids = quoteTextIdsField ? quoteTextIdsField.value : undefined;
					const quotecheckboxids = quoteCheckboxIdsField ? quoteCheckboxIdsField.value : undefined;
					const quotefileids = quoteFileIdsField ? quoteFileIdsField.value : '';

					const quotetextidssplit = quotetextids.split(',');
					const quotecheckboxidssplit = quotecheckboxids.split(',');
					const quotefileidssplit = quotefileids.split(',');
					const selectedQuoteFileIds = quotefileidssplit.filter(function(item){
						const fileField = document.getElementById('b2bking_field_' + item);
						return fileField && fileField.files && fileField.files.length > 0;
					});

					const quoteMessageField = document.getElementById('b2bking_request_custom_quote_textarea');
					const datavar = {
			            action: 'b2bkingrequestquotecart',
			            security: b2bking_display_settings.security,
			            message: quoteMessageField ? quoteMessageField.value : undefined,
			            name: quoteNameField ? quoteNameField.value : undefined,
			            email: quoteEmailField ? quoteEmailField.value : undefined,
			            title: b2bking_display_settings.custom_quote_request,
			            location: location,
			            type: 'quote',
		        };

			        if (location === 'productpage'){
			        	datavar.product = quoteButton.value;
			        }

			        (async function(){
				        // Verify once; the short-lived ticket authorizes every attachment upload and the final request.
			        quote_button_loader();
			        try {
			        	datavar.quote_ticket = await b2bking_verify_quote_challenge();
			        } catch (error) {
			        	quote_button_reset(error && error.message ? error.message : b2bking_display_settings.quote_request_failed);
			        	return;
			        }

			        datavar.quotetextids = quotetextids;
			        datavar.quotecheckboxids = quotecheckboxids;
			        datavar.quotefileids = quotefileids;

			        quotetextidssplit.forEach(function(item){
			        	const id = 'b2bking_field_'+item;
			        	const quoteTextField = document.getElementById(id);
		        	datavar[id] = quoteTextField ? quoteTextField.value : undefined;
			        });

			        quotecheckboxidssplit.forEach(function(item){
		        	const id = 'b2bking_field_'+item;
		        	const checkedOptions = document.querySelectorAll('input[name^="b2bking_custom_field_' + item + '_option_"]:checked');
		        	const value = Array.prototype.map.call(checkedOptions, function(field){
		        		const optionLabel = field.parentElement ? field.parentElement.querySelector('span') : null;
		        		return optionLabel ? optionLabel.textContent : '';
		        	}).join(', ');
		        	datavar[id] = value;
		        });

		        if (selectedQuoteFileIds.length > 0){
			        	// if there are files
			        	const nroffiles = selectedQuoteFileIds.length;
			        	let currentnr = 1;
			        	if (currentnr <= nroffiles){
			        		selectedQuoteFileIds.forEach(function(item, index, array){

			        			const id = 'b2bking_field_'+item;
			        			const fd = new FormData();
			        			const file = document.getElementById(id);
			        			const individual_file = file.files[0];
			        			fd.append("file", individual_file);
			        			fd.append('action', 'b2bkingquoteupload'); 
			        			fd.append('security', b2bking_display_settings.security);
			        			fd.append('quote_ticket', datavar.quote_ticket || ''); 

			        			// disable button to prevent double-clicks
			        			quote_button_loader();

			        			fetch(b2bking_display_settings.ajaxurl, {
			        				method: 'POST',
			        				credentials: 'same-origin',
			        				body: fd,
			        			})
			        			.then(function(fetchResponse){
			        				if (!fetchResponse.ok) throw new Error('HTTP ' + fetchResponse.status);
			        				const contentType = fetchResponse.headers.get('content-type') || '';
			        				return contentType.indexOf('application/json') !== -1 ? fetchResponse.json() : fetchResponse.text();
			        			})
			        			.then(function(response){
			        			        if (response && typeof response === 'object' && response.success === false) {
			        			        	quote_button_reset(response.data);
			        			        	return;
			        			        }
			        			        if (typeof response !== 'string' || response.trim() === '') {
			        			        	quote_button_reset();
			        			        	return;
			        			        }
			        			        datavar[id] = response;
			        			        if (currentnr === nroffiles){
			        			        	// it is the last file

			        			        	// If MARKETKING addon exists, pass vendor.
								if (typeof marketking_display_settings !== 'undefined') {
									const marketKingCartVendorField = document.getElementById('marketking_cart_vendor');
									datavar.vendor = marketKingCartVendorField ? marketKingCartVendorField.value : undefined;
									if (datavar.vendor === undefined){
										const vendors = b2bking_get_quote_vendor_values('.variation dd.variation-Vendor, .variation-Vendor .item-variation-value p');
										datavar.vendor = vendors[0];
									}
								}

								// If DOKAN addon exists, pass vendor.
								if (typeof b2bkingdokan_display_settings !== 'undefined') {
									const vendors = b2bking_get_quote_vendor_values('.variation dd.variation-Vendor, .variation-Vendor .item-variation-value p');
									datavar.vendor = vendors[0];
								}

								// If WCFM addon exists, pass vendor.
								if (typeof b2bkingwcfm_display_settings !== 'undefined') {
									const vendors = b2bking_get_quote_vendor_values('.variation dd.variation-Store, .wc-block-components-product-details__vendor .wc-block-components-product-details__value');
									datavar.vendor = vendors[0];
								}

								if (datavar.vendor === undefined){
									// if nothing yet, check additional structures
									const vendors2 = b2bking_get_quote_vendor_values('.wcfm_dashboard_item_title');
									if (vendors2.length > 0){
										datavar.vendor = vendors2[0];
									}
								}

								fetch(b2bking_display_settings.ajaxurl, {
								method: 'POST',
								credentials: 'same-origin',
								headers: {'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'},
								body: b2bking_serialize_quote_request_data(datavar),
							})
							.then(function(fetchResponse){
								if (!fetchResponse.ok) throw new Error('HTTP ' + fetchResponse.status);
								return fetchResponse.text();
							})
							.then(function(response){
	        			        				if (typeof response !== 'string' || (!response.trim().toLowerCase().startsWith('http://') && !response.trim().toLowerCase().startsWith('https://'))) {
									throw new Error('Unexpected quote request response.');
								}
								let conversationurl;
								try {
									conversationurl = new URL(response.trim()).href;
								} catch (error) {
									throw new Error('Invalid quote request redirect URL.');
								}

	        			        				// if user is logged in redirect to conversation, else show alert
	        			        				if (quoteNameField){
	        			        					if (parseInt(b2bking_display_settings.quote_request_success_message) === 1){
	        			        						alert(b2bking_display_settings.quote_request_success);
	        			        					}

	        			        					if (quoteSubmitButton) quoteSubmitButton.style.display = 'none';
	        			        					window.location.reload();
	        			        				} else {
	        			        				    window.location = conversationurl;
	        			        				}
	        			        				
	        			        			})
							.catch(function(){
								quote_button_reset(b2bking_display_settings.quote_request_failed);
							});
			        			        }
			        			        currentnr++;
			        			})
			        			.catch(function(error){
			        				if (window.console && typeof window.console.warn === 'function') {
			        					window.console.warn('B2BKing: quote attachment upload failed.', error);
			        				}
			        				quote_button_reset();
			        			});
			        		});

			        	}
			        } else {
			        	// no files

			        // If WCFM addon exists, pass vendor
			        if (typeof b2bkingwcfm_display_settings !== 'undefined') {
			        	const vendors = b2bking_get_quote_vendor_values('.variation dd.variation-Store, .wc-block-components-product-details__vendor .wc-block-components-product-details__value');
			        	datavar.vendor = vendors[0];
			        }

			        // Fall back to the WCFM dashboard structure when present.
			        const vendors2 = b2bking_get_quote_vendor_values('.wcfm_dashboard_item_title');
			        if (vendors2.length > 0){
			        	datavar.vendor = vendors2[0];
			        }

			        // If MARKETKING addon exists, pass vendor and use cart metadata as fallback.
			        if (typeof marketking_display_settings !== 'undefined') {
			        	const marketKingCartVendorField = document.getElementById('marketking_cart_vendor');
			        	datavar.vendor = marketKingCartVendorField ? marketKingCartVendorField.value : undefined;
			        	if (datavar.vendor === undefined){
			        		const vendors = b2bking_get_quote_vendor_values('.variation dd.variation-Vendor, .variation-Vendor .item-variation-value p');
				        	datavar.vendor = vendors[0];
			        	}
			        }

			        // If DOKAN addon exists, pass vendor.
			        if (typeof b2bkingdokan_display_settings !== 'undefined') {
			        	const vendors = b2bking_get_quote_vendor_values('.variation dd.variation-Vendor, .variation-Vendor .item-variation-value p');
			        	datavar.vendor = vendors[0];
			        }

			        quote_button_loader();

fetch(b2bking_display_settings.ajaxurl, {
	        				method: 'POST',
	        				credentials: 'same-origin',
	        				headers: {'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'},
	        				body: b2bking_serialize_quote_request_data(datavar),
	        			})
	        			.then(function(response){
	        				if (!response.ok) throw new Error('HTTP ' + response.status);
	        				return response.text();
	        			})
	        			.then(function(response){
	        				if (typeof response !== 'string' || (!response.trim().toLowerCase().startsWith('http://') && !response.trim().toLowerCase().startsWith('https://'))) {
									throw new Error('Unexpected quote request response.');
								}
								let conversationurl;
								try {
									conversationurl = new URL(response.trim()).href;
								} catch (error) {
									throw new Error('Invalid quote request redirect URL.');
								}

	        				// if user is logged in redirect to conversation, else show alert
	        				if (quoteNameField || parseInt(b2bking_display_settings.quote_without_message) === 1){
	        					if (parseInt(b2bking_display_settings.quote_request_success_message) === 1){
	        						alert(b2bking_display_settings.quote_request_success);
	        					}
	        					
	        					if (quoteSubmitButton) quoteSubmitButton.style.display = 'none';
	        					if (b2bking_display_settings.quote_request_url_redirect === ''){
	        						window.location.reload();
	        					} else {
	        						window.location = b2bking_display_settings.quote_request_url_redirect;
	        					}
	        				} else {
	        					if (b2bking_display_settings.quote_request_url_redirect === ''){
	        						window.location = conversationurl;
	        					} else {
	        						window.location = b2bking_display_settings.quote_request_url_redirect;
	        					}
	        				}
	        				
	        			})
				.catch(function(){
					quote_button_reset(b2bking_display_settings.quote_request_failed);
				});
			        }

		        })();

					
				} else {

					if (quoteEmailField) quoteEmailField.reportValidity();

					//alert(b2bking_display_settings.quote_request_invalid_email);
				}
				
			} else {
				//alert(b2bking_display_settings.quote_request_empty_fields);
			}
		});

		function validateEmail(email) {
			const emailField = document.getElementById('b2bking_request_custom_quote_email');
			if (!emailField) {
				return true;
			}

			// Let the browser validate the email input instead of limiting top-level domains to four characters.
			return emailField.value === email && emailField.checkValidity();
		}

		function quote_button_reset(message){
			alert(message || 'The file could not be uploaded securely. Please try again.');
			const quoteRequestButton = document.getElementById('b2bking_request_custom_quote_button');
			if (quoteRequestButton){
				quoteRequestButton.disabled = false;
				quoteRequestButton.textContent = b2bking_display_settings.send_quote_request;
			}
		}

		function quote_button_loader(){
			const quoteRequestButton = document.getElementById('b2bking_request_custom_quote_button');
			if (quoteRequestButton){
				quoteRequestButton.disabled = true;
				quoteRequestButton.innerHTML = b2bking_display_settings.sending_please_wait;
			}
		}

		/* Request a custom quote END*/

		/* Offers START*/

		// On clicking "add offer to cart"
		document.body.addEventListener('click', function(event){
			const offerButton = event.target.closest('.b2bking_offer_add');
			if (!offerButton) return;
			if (b2bking_display_settings.disableofferadd !== 1){
				const offerId = offerButton.value;
				
				// Check for unselected required dropdowns and trigger validation
				const offerContainer = offerButton.closest('.b2bking_myaccount_individual_offer_container');
				const offerSelects = offerContainer ? offerContainer.querySelectorAll('.b2bking_offer_select') : [];
				let hasUnselectedDropdowns = false;
				offerSelects.forEach(function(select){
					const selectedValue = select.value;
					if (!selectedValue || selectedValue === '') {
						hasUnselectedDropdowns = true;
						// Trigger browser validation for this field
						select.reportValidity();
					}
				});
				
				// If there are unselected dropdowns, stop the process
				if (hasUnselectedDropdowns) {
					event.preventDefault();
					event.stopPropagation();
						return;
				}
				
				// Collect selected attribute values from dropdowns with product mapping
				const productAttributes = {};
				offerSelects.forEach(function(select){
					const attributeId = select.id;
					const selectedValue = select.value;
					if (attributeId && selectedValue && selectedValue !== '') {
						// Extract product ID and attribute name from unique ID (e.g., "pa_color_2906" -> product: 2906, attribute: pa_color)
						const parts = attributeId.split('_');
						const productId = parts[parts.length - 1];
						const originalAttributeName = parts.slice(0, -1).join('_');
						
						if (!productAttributes[productId]) {
							productAttributes[productId] = {};
						}
						productAttributes[productId][originalAttributeName] = selectedValue;
					}
				});
				
				// Preserve the original button markup for a retry after a failed request.
				const offerButtonOriginal = offerButton.innerHTML;
				// replace icon with loader
				const offerButtonIcon = offerButton.querySelector('.b2bking_myaccount_individual_offer_bottom_line_button_icon');
				if (offerButtonIcon){
					const loaderIcon = document.createElement('img');
					loaderIcon.className = 'b2bking_loader_icon_button';
					loaderIcon.src = b2bking_display_settings.loadertransparenturl;
					offerButtonIcon.parentNode.insertBefore(loaderIcon, offerButtonIcon);
					offerButtonIcon.remove();
				}

				// run ajax request
				const datavar = {
			            action: 'b2bkingaddoffer',
			            security: b2bking_display_settings.security,
			            offer: offerId,
			        };
				
				// Add product-specific attributes to the request
				if (Object.keys(productAttributes).length > 0) {
					datavar.product_attributes = productAttributes;
				}

				const requestBody = new URLSearchParams();
				requestBody.append('action', datavar.action);
				requestBody.append('security', datavar.security);
				requestBody.append('offer', datavar.offer);

				// Preserve jQuery's nested form encoding for product attributes.
				if (datavar.product_attributes) {
					Object.keys(datavar.product_attributes).forEach(function(productId) {
						Object.keys(datavar.product_attributes[productId]).forEach(function(attributeName) {
							requestBody.append(
								'product_attributes[' + productId + '][' + attributeName + ']',
								datavar.product_attributes[productId][attributeName]
							);
						});
					});
				}

				fetch(b2bking_display_settings.ajaxurl, {
					method: 'POST',
					credentials: 'same-origin',
					headers: {
						'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'
					},
					body: requestBody.toString()
				})
				.then(function(response) {
					if (!response.ok) {
						throw new Error('Offer request failed with HTTP status ' + response.status);
					}
					return response.text();
				})
				.then(function(response) {
					if (typeof response !== 'string' || response.trim() !== 'success') {
						throw new Error('Offer request returned an unexpected response.');
					}
					// Redirect only after the server confirms that the offer was added.
					window.location = b2bking_display_settings.carturl;
				})
				.catch(function(error) {
					console.warn('CodeMatrix B2B: offer request failed.', error);
					if (offerButton.isConnected) {
						offerButton.innerHTML = offerButtonOriginal;
					}
				});
			}
		});
		
		// offer download
		document.body.addEventListener('click', function(event){
			const offerDownloadButton = event.target.closest('.b2bking_offer_download');
			if (!offerDownloadButton) return;

			const buttondownload = offerDownloadButton;
			const offerDownloadContainer = buttondownload.parentElement && buttondownload.parentElement.parentElement
				? buttondownload.parentElement.parentElement.parentElement
				: null;
			const initialclicktime = Date.now();

			function getPdfText(value) {
				if (typeof value === 'string') return value;
				if (typeof value === 'number') return String(value);
				return '';
			}

			// replace icon with loader
			const offerDownloadIcon = buttondownload.querySelector('.b2bking_myaccount_individual_offer_bottom_line_button_icon');
			if (offerDownloadIcon){
				const loaderIcon = document.createElement('img');
				loaderIcon.className = 'b2bking_loader_icon_button';
				loaderIcon.src = b2bking_display_settings.loadertransparenturl;
				offerDownloadIcon.parentNode.insertBefore(loaderIcon, offerDownloadIcon);
				offerDownloadIcon.style.display = 'none';
			}

			const logoimg = getPdfText(b2bking_display_settings.offers_logo);
			const offerIdField = offerDownloadContainer ? offerDownloadContainer.querySelector('#b2bking_offer_id') : null;
			const offernr = offerIdField ? offerIdField.value : undefined;

			// if images are lazy-loaded, replace
			const logoImage = document.getElementById('b2bking_img_logo');
			const logodatasrc = logoImage ? logoImage.getAttribute('data-src') : undefined;
			if (logodatasrc){
				logoImage.setAttribute('src', logodatasrc);
			}

			document.querySelectorAll('.b2bking_hidden_img').forEach(function(image){
				const logodatasrcth = image.getAttribute('data-src');
				if (logodatasrcth){
					image.setAttribute('src', logodatasrcth);
				}
			});

			function getImageDataUrl(image){
				if (!image || !image.complete || image.naturalWidth === 0 || image.naturalHeight === 0) return '';
				try {
					const canvas = document.createElement('canvas');
					canvas.width = image.naturalWidth;
					canvas.height = image.naturalHeight;
					const context = canvas.getContext('2d');
					if (!context) return '';
					context.drawImage(image, 0, 0);
					const imageDataUrl = canvas.toDataURL('image/png');
					return imageDataUrl.indexOf('data:image/') === 0 ? imageDataUrl : '';
				} catch (error) {
					return '';
				}
			}

			function waitForImage(image) {
				if (!image || image.complete) return Promise.resolve();
				return new Promise(function(resolve){
					const finish = function(){
						image.removeEventListener('load', finish);
						image.removeEventListener('error', finish);
						resolve();
					};
					image.addEventListener('load', finish);
					image.addEventListener('error', finish);
					if (image.complete) finish();
				});
			}

			const imagesToWaitFor = Array.from(document.querySelectorAll('.b2bking_hidden_img'));
			if (logoImage) imagesToWaitFor.push(logoImage);
			Promise.all(imagesToWaitFor.map(waitForImage)).then(function(){

			const imgToExport = document.getElementById('b2bking_img_logo');
			const dataURL = getImageDataUrl(imgToExport);

	  		// get all thumbnails 
	  		const thumbnails = [];
	  		let thumbnr = 0;
	  		
		  	if (parseInt(b2bking_display_settings.offers_images_setting) === 1){
		  		// get field;
		  		const thumbnailField = offerDownloadContainer ? offerDownloadContainer.querySelector('.b2bking_offers_thumbnails_str') : null;
		  		const field = thumbnailField ? thumbnailField.value : '';
		  		const itemsArray = typeof field === 'string' && field !== '' ? field.split('|') : [];
		  		// foreach condition, add condition, add new item
		  		itemsArray.forEach(function(item){
		  			if (item !== 'no'){
		  				const idimg = 'b2bking_img_logo'+thumbnr+offernr;
						const imgToExport = document.getElementById(idimg);
						thumbnr++;
						const datau = getImageDataUrl(imgToExport);
						thumbnails.push(datau === '' ? 'no' : datau);
			  			} else {
			  				thumbnails.push('no');
			  			}
		  		});		  	}

		  	thumbnr = 0;
			const customTextField = offerDownloadContainer ? offerDownloadContainer.querySelector('.b2bking_myaccount_individual_offer_custom_text') : null;
			let customtext = customTextField ? customTextField.textContent : '';
			customtext = customtext.replace('\t','').trim();

			const customTextVendorField = offerDownloadContainer ? offerDownloadContainer.querySelector('.b2bking_myaccount_individual_offer_custom_text_vendor') : null;
			let customtextvendor = customTextVendorField ? customTextVendorField.textContent : '';
			customtextvendor = customtextvendor.replace('\t','').trim();


			let customtexttitle = getPdfText(b2bking_display_settings.offer_custom_text);
			if (customtext.length === 0 && customtextvendor.length === 0){
				customtexttitle = '';
			}

			
	

			const bodyarray = [];
			bodyarray.push([{ text: getPdfText(b2bking_display_settings.item_name), style: 'tableHeader', margin: [7, 7, 7, 7] }, { text: getPdfText(b2bking_display_settings.item_quantity), style: 'tableHeader', margin: [7, 7, 7, 7] }, { text: getPdfText(b2bking_display_settings.unit_price), style: 'tableHeader', margin: [7, 7, 7, 7] }, { text: getPdfText(b2bking_display_settings.item_subtotal), style: 'tableHeader', margin: [7, 7, 7, 7] }]);

			// get values
			const offerRows = offerDownloadContainer
				? offerDownloadContainer.querySelectorAll('.b2bking_myaccount_individual_offer_element_line')
				: [];

			offerRows.forEach(function(offerRow){
				const tempvalues = [];
				const itemNameField = offerRow.querySelector('.b2bking_myaccount_individual_offer_element_line_item_name');
				const itemName = getPdfText(itemNameField ? itemNameField.textContent : '');

				if (parseInt(b2bking_display_settings.offers_images_setting) === 1){
					if (thumbnails[thumbnr] && thumbnails[thumbnr] !== 'no'){
						// add name + images
						tempvalues.push([{ text: itemName, margin: [7, 7, 7, 7] },{
								image: thumbnails[thumbnr],
								width: 40,
								margin: [15, 5, 5, 5]
							}]);
					} else {
						// add name only
						tempvalues.push({ text: itemName, margin: [7, 7, 7, 7] });
					}
					thumbnr++;
				} else {
					// add name only
					tempvalues.push({ text: itemName, margin: [7, 7, 7, 7] });
				}

				[2, 3, 4].forEach(function(itemNumber){
					const itemField = offerRow.querySelector('.b2bking_myaccount_individual_offer_element_line_item:nth-child(' + itemNumber + ')');
					tempvalues.push({ text: getPdfText(itemField ? itemField.textContent : ''), margin: [7, 7, 7, 7] });
				});

				bodyarray.push(tempvalues);
			});

			const offerTotalField = offerDownloadContainer
				? offerDownloadContainer.querySelector('.b2bking_myaccount_individual_offer_bottom_line_total strong')
				: null;
			const offerTotal = getPdfText(offerTotalField ? offerTotalField.textContent : '');
			bodyarray.push(['','',{ text: getPdfText(b2bking_display_settings.offer_total)+': ', margin: [7, 7, 7, 7], bold: true },{ text: offerTotal, margin: [7, 7, 7, 7], bold: true }]);

			const imgobj = dataURL === '' ? null : {
						image: dataURL,
						width: parseInt(b2bking_display_settings.offerlogowidth),
						margin: [0, parseInt(b2bking_display_settings.offerlogotopmargin), 0, 30]
					};


			let contentarray =[
					{ text: getPdfText(b2bking_display_settings.offer_details), fontSize: 14, bold: true, margin: [0, 20, 0, 20] },
					{
						style: 'tableExample',
						table: {
							headerRows: 1,
							widths: ['*', '*', '*', '*'],
							body: bodyarray,
						},
						layout: 'lightHorizontalLines'
					},
					{ text: getPdfText(b2bking_display_settings.offer_go_to), link: getPdfText(b2bking_display_settings.offers_endpoint_link), decoration: 'underline', fontSize: 13, bold: true, margin: [0, 20, 40, 8], alignment:'right' },
					{ text: customtexttitle, fontSize: 14, bold: true, margin: [0, 50, 0, 8] },
					{ text: customtextvendor, fontSize: 12, bold: false, margin: [0, 8, 0, 8] },
					{ text: customtext, fontSize: 12, bold: false, margin: [0, 8, 0, 8] },

				];

			const mention_offer_requester = getPdfText(b2bking_display_settings.mention_offer_requester);

			const custom_content_after_logo_left_1 = getPdfText(b2bking_display_settings.custom_content_after_logo_left_1);
			const custom_content_after_logo_left_2 = getPdfText(b2bking_display_settings.custom_content_after_logo_left_2);
			const custom_content_after_logo_center_1 = getPdfText(b2bking_display_settings.custom_content_after_logo_center_1);
			const custom_content_after_logo_center_2 = getPdfText(b2bking_display_settings.custom_content_after_logo_center_2);


			if (custom_content_after_logo_left_1.length !== 0){
				const custom_content = { text: custom_content_after_logo_left_1, fontSize: 12, bold: true, margin: [0, 0, 0, 20], alignment:'left' };
				contentarray.unshift(custom_content);
			}

			if (mention_offer_requester.length !== 0){
				const offerCustomer = getPdfText(buttondownload.dataset ? buttondownload.dataset.customer : '');
				const custom_content = { text: mention_offer_requester + offerCustomer, fontSize: 14, bold: true, margin: [0, 12, 0, 12], alignment:'left' };
				contentarray.unshift(custom_content);
			}
			
			if (custom_content_after_logo_left_2.length !== 0){
				const custom_content = { text: custom_content_after_logo_left_2, fontSize: 12, bold: true, margin: [0, 12, 0, 12], alignment:'left' };
				contentarray.unshift(custom_content);
			}
			if (custom_content_after_logo_center_1.length !== 0){
				const custom_content = { text: custom_content_after_logo_center_1, fontSize: 12, bold: true, margin: [0, 0, 0, 20], alignment:'center' };
				contentarray.unshift(custom_content);
			}
			if (custom_content_after_logo_center_2.length !== 0){
				const custom_content = { text: custom_content_after_logo_center_2, fontSize: 12, bold: true, margin: [0, 12, 0, 12], alignment:'center' };
				contentarray.unshift(custom_content);
			}

			if (logoimg.length !== 0 && imgobj !== null){
				contentarray.unshift(imgobj);
			}

			const custom_content_center_1 = getPdfText(b2bking_display_settings.custom_content_center_1);
			const custom_content_center_2 = getPdfText(b2bking_display_settings.custom_content_center_2);
			const customContentLeft1 = b2bking_display_settings.custom_content_left_1;
			let custom_content_left_1 = getPdfText(customContentLeft1);
			const custom_content_left_2 = getPdfText(b2bking_display_settings.custom_content_left_2);

			if (customContentLeft1 && typeof customContentLeft1 === 'object' && !Array.isArray(customContentLeft1) && Object.prototype.hasOwnProperty.call(customContentLeft1, offernr)) {
				custom_content_left_1 = getPdfText(customContentLeft1[offernr]);
			}

			if (custom_content_center_1.length !== 0){
				const custom_content = { text: custom_content_center_1, fontSize: 12, bold: true, margin: [0, 0, 0, 20], alignment:'center' };
				contentarray.unshift(custom_content);
			}
			if (custom_content_center_2.length !== 0){
				const custom_content = { text: custom_content_center_2, fontSize: 12, bold: true, margin: [0, 12, 0, 12], alignment:'center' };
				contentarray.unshift(custom_content);
			}
			if (custom_content_left_1.length !== 0){
				const custom_content = { text: custom_content_left_1, fontSize: 12, bold: true, margin: [0, 0, 0, 20], alignment:'left' };
				contentarray.unshift(custom_content);
			}
			if (custom_content_left_2.length !== 0){
				const custom_content = { text: custom_content_left_2, fontSize: 12, bold: true, margin: [0, 12, 0, 12], alignment:'left' };
				contentarray.unshift(custom_content);
			}

			function reverseArabicText(content, isText = false) {
			  if (Array.isArray(content)) {
			    return content.map(item => reverseArabicText(item, isText));
			  } else if (typeof content === 'object' && content !== null) {
			    const newObj = {};
			    for (const key in content) {
			      newObj[key] = key === 'text'
			        ? reverseArabicText(content[key], true)
			        : reverseArabicText(content[key], false);
			    }
			    return newObj;
			  } else if (isText && typeof content === 'string' && /[\u0600-\u06FF]/.test(content)) {
			    return content.split('').reverse().join('');
			  } else {
			    return content;
			  }
			}

			if (parseInt(b2bking_display_settings.offers_rtl) === 1){
				contentarray = reverseArabicText(contentarray);
			}
			
			let docDefinition = {
				content: contentarray
			};

function hasPdfFontFiles(fontFiles, virtualFiles) {
				const availableFiles = virtualFiles && typeof virtualFiles === 'object' ? virtualFiles : {};
				return fontFiles.every(function(file){
					return Object.prototype.hasOwnProperty.call(availableFiles, file);
				});
			}

						if(b2bking_display_settings.pdf_download_lang === 'thai' && hasPdfFontFiles(['Sarabun-Regular.ttf', 'Sarabun-Bold.ttf', 'Sarabun-Italic.ttf', 'Sarabun-BoldItalic.ttf'], pdfMake.vfs)){

				pdfMake.fonts = {
				  Sarabun: {
				    normal: 'Sarabun-Regular.ttf',
				    bold: 'Sarabun-Bold.ttf',
				    italics: 'Sarabun-Italic.ttf',
				    bolditalics: 'Sarabun-BoldItalic.ttf'
				  }
				};

				docDefinition = {
				  content: contentarray,
				  defaultStyle: {
				    font: 'Sarabun'
				  }
				}
			}

			if(b2bking_display_settings.pdf_download_lang === 'japanese' && hasPdfFontFiles(['NotoSansJP-Regular.otf'], pdfMake.vfs)){

				pdfMake.fonts = {
				  NotoSansJP: {
				    normal: 'NotoSansJP-Regular.otf',
				    bold: 'NotoSansJP-Regular.otf',
				    italics: 'NotoSansJP-Regular.otf',
				    bolditalics: 'NotoSansJP-Regular.otf'
				  }
				};

				docDefinition = {
				  content: contentarray,
				  defaultStyle: {
				    font: 'NotoSansJP'
				  }
				}
			}

			const customPdfFont = getPdfText(b2bking_display_settings.pdf_download_font);
			if(customPdfFont !== '' && customPdfFont !== 'standard' && hasPdfFontFiles([customPdfFont], pdfMake.vfs)){

				pdfMake.fonts = {
				  Customfont: {
				    normal: customPdfFont,
				    bold: customPdfFont,
				    italics: customPdfFont,
				    bolditalics: customPdfFont
				  }
				};

				docDefinition = {
				  content: contentarray,
				  defaultStyle: {
				    font: 'Customfont'
				  }
				}
			}

			
			
			if (b2bking_display_settings.pdf_download_lang === 'thai' && !hasPdfFontFiles(['Sarabun-Regular.ttf', 'Sarabun-Bold.ttf', 'Sarabun-Italic.ttf', 'Sarabun-BoldItalic.ttf'], pdfMake.vfs)) {
				window.console && typeof window.console.warn === 'function' && window.console.warn('CodeMatrix B2B: Sarabun PDF fonts are not embedded in pdfMake VFS; using the default font.');
			}
			if (b2bking_display_settings.pdf_download_lang === 'japanese' && !hasPdfFontFiles(['NotoSansJP-Regular.otf'], pdfMake.vfs)) {
				window.console && typeof window.console.warn === 'function' && window.console.warn('CodeMatrix B2B: Japanese PDF font is not embedded in pdfMake VFS; using the default font.');
			}
			if (customPdfFont !== '' && customPdfFont !== 'standard' && !hasPdfFontFiles([customPdfFont], pdfMake.vfs)) {
				window.console && typeof window.console.warn === 'function' && window.console.warn('CodeMatrix B2B: Custom PDF font is not embedded in pdfMake VFS; using the default font.');
			}

			const pdfFileName = getPdfText(b2bking_display_settings.offer_file_name) || 'offer';
			try {
				pdfMake.createPdf(docDefinition).download(pdfFileName + '.pdf', function() { 
				// set a minimum of 600ms show time for the loader icon
				const finaltime = Date.now();
				const differenceTime = finaltime-initialclicktime;
				let leftToPass = 600-differenceTime;
				if (leftToPass < 1){
					leftToPass = 1; // should not be negative
				}
				setTimeout(function(){
					// replace loader with icon
					buttondownload.innerHTML = '<svg class="b2bking_myaccount_individual_offer_bottom_line_button_icon" xmlns="http://www.w3.org/2000/svg" width="21" height="19" fill="none" viewBox="0 0 23 23" style="display: block;"><path fill="#fff" d="M11.5 1.438a10.063 10.063 0 1 0 0 20.125 10.063 10.063 0 0 0 0-20.125Zm-1.438 14.08L6.47 11.924l1.143-1.143 2.45 2.451 5.326-5.326 1.148 1.14-6.474 6.472Z"></path></svg> PDF';
					const downloadLoader = buttondownload.querySelector('.b2bking_loader_icon_button');
					if (downloadLoader) downloadLoader.style.display = 'none';
				}, leftToPass);
			});
			
			} catch (error) {
				buttondownload.innerHTML = '<svg class="b2bking_myaccount_individual_offer_bottom_line_button_icon" xmlns="http://www.w3.org/2000/svg" width="21" height="19" fill="none" viewBox="0 0 23 23" style="display: block;"><path fill="#fff" d="M11.5 1.438a10.063 10.063 0 1 0 0 20.125 10.063 10.063 0 0 0 0-20.125Zm-1.438 14.08L6.47 11.924l1.143-1.143 2.45 2.451 5.326-5.326 1.148 1.14-6.474 6.472Z"></path></svg> PDF';
				if (window.console && typeof window.console.warn === 'function') {
					window.console.warn('CodeMatrix B2B: PDF generation failed.', error);
				}
			}
		}).catch(function(error){
				buttondownload.innerHTML = '<svg class="b2bking_myaccount_individual_offer_bottom_line_button_icon" xmlns="http://www.w3.org/2000/svg" width="21" height="19" fill="none" viewBox="0 0 23 23" style="display: block;"><path fill="#fff" d="M11.5 1.438a10.063 10.063 0 1 0 0 20.125 10.063 10.063 0 0 0 0-20.125Zm-1.438 14.08L6.47 11.924l1.143-1.143 2.45 2.451 5.326-5.326 1.148 1.14-6.474 6.472Z"></path></svg> PDF';
				window.console && typeof window.console.warn === 'function' && window.console.warn('CodeMatrix B2B: PDF preparation failed.', error);
			});
		});
		

		/* Offers END */


		/* Custom Registration Fields START */
		let b2bkingRegistrationSelectedRoleStateTimer = null;
		// Dropdown
		addCountryRequired(); // woocommerce_form_field does not allow required for country, so we add it here
		// On load, show hide fields depending on dropdown option
		showHideRegistrationFields();


		if(parseInt(b2bking_display_settings.enable_registration_fields_checkout) === 1){

			// Сохраняем штатную инициализацию WooCommerce Select2/country-to-state.
			$('.country_to_state').trigger('change');

			// Нативное делегирование поддерживает поля, обновлённые checkout-фрагментами.
			document.body.addEventListener('change', function(event){
				if (event.target.matches('#b2bking_registration_roles_dropdown, .b2bking_country_field_selector select, select#billing_country')){
					showHideRegistrationFields();
				}
			});
		}
		
		function addCountryRequired(){
			document.querySelectorAll('.b2bking_country_field_req_required, .b2bking_custom_field_req_required select').forEach(function(field){
				field.setAttribute('required', 'required');
			});
		}
		// on state change, reapply required
	//	$('body').on('DOMSubtreeModified', '#billing_state_field', function(){
			//let selectedValue = $('#b2bking_registration_roles_dropdown').val();
			//$('.b2bking_custom_registration_'+selectedValue+' #billing_state_field.b2bking_custom_field_req_required #billing_state').prop('required','true');
			//$('.b2bking_custom_registration_allroles #billing_state_field.b2bking_custom_field_req_required #billing_state').prop('required','true');
	//	});

		function setVatFieldVisibility(isVisible){
			document.querySelectorAll('.b2bking_vat_field_container, #b2bking_checkout_registration_validate_vat_button').forEach(function(element){
				element.classList.remove('b2bking_vat_visible', 'b2bking_vat_hidden');
				element.classList.add(isVisible ? 'b2bking_vat_visible' : 'b2bking_vat_hidden');
			});

			if (!isVisible){
				document.querySelectorAll('.b2bking_vat_field_required_1 input').forEach(function(field){ field.removeAttribute('required'); });
				return;
			}

			const optionalLabel = document.querySelector('.b2bking_vat_field_required_1 .optional');
			if (optionalLabel){
				const requiredMarker = document.createElement('abbr');
				requiredMarker.className = 'required';
				requiredMarker.title = 'required';
				requiredMarker.textContent = '*';
				optionalLabel.parentNode.insertBefore(requiredMarker, optionalLabel.nextSibling);
				optionalLabel.remove();
			}
			document.querySelectorAll('.b2bking_vat_field_required_1 input').forEach(function(field){ field.setAttribute('required', 'required'); });
		}

		function showHideRegistrationFields(){

			if(parseInt(b2bking_display_settings.enable_registration_fields_checkout) === 1){

				// Hide custom fields and remove required state before applying the selected role.
				document.querySelectorAll('.b2bking_custom_registration_container').forEach(function(container){
					container.style.display = 'none';
				});
				document.querySelectorAll('.b2bking_custom_field_req_required, .b2bking_custom_field_req_required select, .b2bking_custom_field_req_required #billing_state').forEach(function(field){
					field.removeAttribute('required');
				});

				// Show fields shared by all roles.
				document.querySelectorAll('.b2bking_custom_registration_allroles').forEach(function(container){
					container.style.display = 'block';
				});
				document.querySelectorAll('.b2bking_custom_registration_allroles .b2bking_custom_field_req_required, .b2bking_custom_registration_allroles .b2bking_custom_field_req_required select').forEach(function(field){
					field.setAttribute('required', 'true');
				});
				window.setTimeout(function(){
					document.querySelectorAll('.b2bking_custom_registration_allroles .b2bking_custom_field_req_required #billing_state').forEach(function(field){
						field.setAttribute('required', 'true');
					});
				}, 125);

				// Show fields for the selected role without building a CSS selector from user-controlled values.
				const selectedRoleDropdown = document.getElementById('b2bking_registration_roles_dropdown');
				const selectedValue = selectedRoleDropdown ? selectedRoleDropdown.value : undefined;
				const selectedRoleClass = 'b2bking_custom_registration_' + selectedValue;
				document.querySelectorAll('.b2bking_custom_registration_container').forEach(function(container){
					if (!container.classList.contains(selectedRoleClass)) {
						return;
					}

					container.style.display = 'block';
					container.querySelectorAll('.b2bking_custom_field_req_required, .b2bking_custom_field_req_required select').forEach(function(field){
						field.setAttribute('required', 'true');
					});
				});

				// A previous role's delayed callback must not mark fields in a newly selected role as required.
				if (b2bkingRegistrationSelectedRoleStateTimer !== null) {
					window.clearTimeout(b2bkingRegistrationSelectedRoleStateTimer);
					b2bkingRegistrationSelectedRoleStateTimer = null;
				}
				if (selectedRoleDropdown && selectedValue !== undefined && selectedValue !== null) {
					b2bkingRegistrationSelectedRoleStateTimer = window.setTimeout(function(){
						b2bkingRegistrationSelectedRoleStateTimer = null;
						if (!selectedRoleDropdown.isConnected || String(selectedRoleDropdown.value) !== String(selectedValue)) {
							return;
						}

						const selectedRoleContainer = Array.from(document.querySelectorAll('.b2bking_custom_registration_container')).find(function(container){
							return container.classList.contains(selectedRoleClass);
						});
						if (!selectedRoleContainer || !selectedRoleContainer.isConnected) {
							return;
						}

						selectedRoleContainer.querySelectorAll('.b2bking_custom_field_req_required #billing_state').forEach(function(field) {
							if (field.isConnected && selectedRoleContainer.contains(field)) {
								field.setAttribute('required', 'required');
							}
						});
					}, 225);
				}

				// Check VAT availability against the selected registration country.
				if(parseInt(b2bking_display_settings.number_of_countries) !== 1){
					const vatCountriesField = document.getElementById('b2bking_vat_number_registration_field_countries');
					const vatCountries = vatCountriesField
						? (vatCountriesField.multiple
							? Array.from(vatCountriesField.selectedOptions).map(function(option){ return option.value; })
							: vatCountriesField.value)
						: undefined;
					const selectedCountryField = document.querySelector('.b2bking_country_field_selector select, .b2bking_country_field_selector input[type="hidden"]');
					let selectedCountry = selectedCountryField ? selectedCountryField.value : undefined;
					if (selectedCountry === undefined) {
						const billingCountryField = document.querySelector('select#billing_country');
						selectedCountry = billingCountryField ? billingCountryField.value : undefined;
					}
					if (vatCountries !== undefined && selectedCountry !== undefined) {
						if (!vatCountries.includes(selectedCountry) || selectedCountry.trim().length === 0) {
							document.querySelectorAll('.b2bking_vat_number_registration_field_container').forEach(function(container){
								container.style.display = 'none';
							});
							const vatField = document.getElementById('b2bking_vat_number_registration_field');
						if (vatField) {
							vatField.removeAttribute('required');
						}
						}
					}
				}

				// Apply My Account VAT visibility using the saved list of supported countries.
				if (parseInt(b2bking_display_settings.myaccountloggedin) === 1){
					const vatCountriesField = document.querySelector('#b2bking_custom_billing_vat_countries_field input');
					const vatCountries = vatCountriesField ? vatCountriesField.placeholder : undefined;
					const billingCountryField = document.querySelector('#billing_country');
					const billingCountry = billingCountryField ? billingCountryField.value : undefined;
					if (vatCountries !== undefined && billingCountry !== undefined){
						if (!vatCountries.includes(billingCountry) || billingCountry.trim().length === 0){
							setVatFieldVisibility(false);
						} else {
							setVatFieldVisibility(true);
						}
					}
				}
			}
		}

		// Debounce checkout refreshes per field and ignore delayed work for replaced checkout elements.
		let b2bkingBillingCountryCheckoutTimer = null;
		let b2bkingPaymentMethodCheckoutTimer = null;

		function b2bking_schedule_billing_country_checkout_refresh(countryField) {
			if (b2bkingBillingCountryCheckoutTimer !== null) {
				window.clearTimeout(b2bkingBillingCountryCheckoutTimer);
				b2bkingBillingCountryCheckoutTimer = null;
			}

			const selectedCountry = String(countryField.value || '');
			b2bkingBillingCountryCheckoutTimer = window.setTimeout(function() {
				b2bkingBillingCountryCheckoutTimer = null;
				if (!countryField.isConnected ||
					String(countryField.value || '') !== selectedCountry ||
					document.querySelector('#billing_country') !== countryField) {
					return;
				}

				$(document.body).trigger('update_checkout');
			}, 1750);
		}

		function b2bking_schedule_payment_method_checkout_refresh(paymentMethodField) {
			if (parseInt(b2bking_display_settings.enable_payment_method_change_refresh) !== 1) {
				return;
			}

			if (b2bkingPaymentMethodCheckoutTimer !== null) {
				window.clearTimeout(b2bkingPaymentMethodCheckoutTimer);
				b2bkingPaymentMethodCheckoutTimer = null;
			}

			const selectedPaymentMethod = String(paymentMethodField.value || '');
			b2bkingPaymentMethodCheckoutTimer = window.setTimeout(function() {
				b2bkingPaymentMethodCheckoutTimer = null;
				if (!paymentMethodField.isConnected ||
					!paymentMethodField.checked ||
					String(paymentMethodField.value || '') !== selectedPaymentMethod ||
					document.querySelector('input[name="payment_method"]:checked') !== paymentMethodField) {
					return;
				}

				$(document.body).trigger('update_checkout');
			}, 250);
		}

		// При смене страны плательщика обновляем checkout после штатной задержки WooCommerce.
		document.body.addEventListener('change', function(event){
			const countryField = event.target;
			if (!countryField.matches('#billing_country')) return;
			b2bking_schedule_billing_country_checkout_refresh(countryField);
		});

		// Обновление checkout при смене платёжного метода оставляем под настройкой плагина.
		document.body.addEventListener('change', function(event){
			const paymentMethodField = event.target;
			if (!paymentMethodField.matches('input[name="payment_method"]')) return;
			b2bking_schedule_payment_method_checkout_refresh(paymentMethodField);
		});
		// WooCommerce emits updated_checkout through its jQuery event system.
		// Keep the event bridge, but read replacement checkout fields with native DOM APIs.
		$( document ).on( 'updated_checkout', function() {
			const vatCountriesField = document.querySelector('#b2bking_custom_billing_vat_countries_field input');
			const vatCountries = vatCountriesField ? vatCountriesField.value : undefined;
			const billingCountryField = document.getElementById('billing_country');
			const billingCountry = billingCountryField ? billingCountryField.value : undefined;

			if (vatCountries !== undefined){
				const vatCountriesValue = String(vatCountries == null ? '' : vatCountries);
				const billingCountryValue = billingCountry == null ? '' : String(billingCountry);
				setVatFieldVisibility(
					billingCountryValue.trim().length > 0 && vatCountriesValue.includes(billingCountryValue)
				);
			}
		} );

		// A later VAT/country change invalidates any in-flight validation response.
		let b2bkingVatValidationGeneration = 0;

		function b2bking_begin_vat_validation(vatNumber, country, vatField, countryField){
			b2bkingVatValidationGeneration += 1;
			return {
				generation: b2bkingVatValidationGeneration,
				vatNumber: String(vatNumber || '').trim(),
				country: String(country || ''),
				vatField: vatField || null,
				countryField: countryField || null
			};
		}

		function b2bking_is_current_vat_validation(snapshot){
			if (!snapshot || snapshot.generation !== b2bkingVatValidationGeneration){
				return false;
			}
			if (snapshot.vatField && (
				!snapshot.vatField.isConnected ||
				String(snapshot.vatField.value || '').trim() !== snapshot.vatNumber
			)){
				return false;
			}
			if (snapshot.countryField && (
				!snapshot.countryField.isConnected ||
				String(snapshot.countryField.value || '') !== snapshot.country
			)){
				return false;
			}
			return true;
		}

		function b2bking_invalidate_vat_validation(){
			b2bkingVatValidationGeneration += 1;
		}

		// VALIDATE VAT AT CHECKOUT REGISTRATION
		document.body.addEventListener('click', function(event){
			const validateButton = event.target.closest('#b2bking_checkout_registration_validate_vat_button');
			if (!validateButton) return;
			validateButton.textContent = b2bking_display_settings.validating;

			let vatnumber = '';
			let vatNumberField = null;
			const vatNumberFieldIdField = document.getElementById('b2bking_vat_number_registration_field_number');
			const vatnumberfieldid = vatNumberFieldIdField ? vatNumberFieldIdField.value : undefined;
			if (vatnumberfieldid && vatnumberfieldid.trim() !== '') {
				const vatNumberBlocksField = document.getElementById('shipping-b2bking-b2bking_custom_field_' + vatnumberfieldid);
				const vatnumberblocks = vatNumberBlocksField ? vatNumberBlocksField.value : '';
				if (vatnumberblocks && vatnumberblocks.trim() !== '') {
					vatnumber = vatnumberblocks.trim();
					vatNumberField = vatNumberBlocksField;
				}
			}

			if (!vatnumber) {
				const registrationVatField = document.getElementById('b2bking_vat_number_registration_field');
				if (registrationVatField && registrationVatField.value && registrationVatField.value.trim() !== '') {
					vatnumber = registrationVatField.value.trim();
					vatNumberField = registrationVatField;
				} else {
					const containerVatField = document.querySelector('.b2bking_vat_field_container input[type="text"]');
					if (containerVatField && containerVatField.value && containerVatField.value.trim() !== '') {
						vatnumber = containerVatField.value.trim();
						vatNumberField = containerVatField;
					}
				}
			}

			let countryField = document.getElementById('billing_country');
			if (!countryField) countryField = document.getElementById('shipping-country');
			const country = countryField ? countryField.value : undefined;
			const vatValidationSnapshot = b2bking_begin_vat_validation(vatnumber, country, vatNumberField, countryField);
			const datavar = {
	            action: 'b2bkingvalidatevat',
	            security: b2bking_display_settings.security,
	            vat: vatnumber,
	            country: country
	        };

			fetch(b2bking_display_settings.ajaxurl, {
				method: 'POST',
				credentials: 'same-origin',
				headers: {'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'},
				body: new URLSearchParams(datavar).toString()
			})
			.then(function(response){
				if (!response.ok) throw new Error('VAT validation request failed: ' + response.status);
				return response.text();
			})
			.then(function(response){
				if (!b2bking_is_current_vat_validation(vatValidationSnapshot)) return;
				const currentValidateButton = document.getElementById('b2bking_checkout_registration_validate_vat_button');

				if (response === 'valid'){
					createCookie('b2bking_validated_vat_status','validated_vat', false);
					createCookie('b2bking_validated_vat_number', vatnumber, false);
					const currentVatNumberField = document.getElementById('b2bking_vat_number_registration_field');
					if (currentVatNumberField) currentVatNumberField.readOnly = true;
					if (currentValidateButton) {
						currentValidateButton.disabled = true;
						currentValidateButton.textContent = b2bking_display_settings.vatvalid;
					}

					// Keep the existing WooCommerce update_checkout event bridge.
					$(document.body).trigger("update_checkout");
					wp.data.dispatch('wc/store/cart').invalidateResolutionForStore();
					wp.data.dispatch('wc/store/checkout').invalidateResolutionForStore();
					// Refresh only when the Checkout Blocks address form is present.
					if (document.querySelector('.wc-block-components-address-form-wrapper')) {
						window.location.reload();
					}
				} else if (response === 'invalid'){
					eraseCookie('b2bking_validated_vat_status');
					if (currentValidateButton) currentValidateButton.textContent = b2bking_display_settings.vatinvalid;
				} else if (response === 'invalidcountry'){
					eraseCookie('b2bking_validated_vat_status');
					if (currentValidateButton) currentValidateButton.textContent = b2bking_display_settings.vatinvalidcountry;
				}
			})
			.catch(function(error){
				if (!b2bking_is_current_vat_validation(vatValidationSnapshot)) return;
				const currentValidateButton = document.getElementById('b2bking_checkout_registration_validate_vat_button');
				if (currentValidateButton) {
					currentValidateButton.disabled = false;
					currentValidateButton.textContent = b2bking_display_settings.validatevat;
				}
				if (window.console && typeof window.console.warn === 'function') {
					console.warn('B2BKing VAT validation failed:', error);
				}
			});
		});

		function createCookie(name, value, days) {
		    let expires;

		    if (days) {
		        const date = new Date();
		        date.setTime(date.getTime() + (days * 24 * 60 * 60 * parseFloat(b2bking_display_settings.cookie_expiration_days)));
		        expires = "; expires=" + date.toGMTString();
		    } else {
		        expires = "";
		    }
		    document.cookie = encodeURIComponent(name) + "=" + encodeURIComponent(value) + expires + "; path=/";
		}

		function eraseCookie(name) {
		    createCookie(name, "", -1);
		}

		function resetVatValidation(clearVatField) {
			b2bking_invalidate_vat_validation();
			eraseCookie('b2bking_validated_vat_status');
			eraseCookie('b2bking_validated_vat_number');

			const validateButton = document.getElementById('b2bking_checkout_registration_validate_vat_button');
			if (validateButton) {
				validateButton.textContent = b2bking_display_settings.validatevat;
				validateButton.disabled = false;
			}

			const vatNumberField = document.getElementById('b2bking_vat_number_registration_field');
			if (vatNumberField) {
				vatNumberField.readOnly = false;
				if (clearVatField) {
					vatNumberField.value = '';
				}
			}

			// WooCommerce listens for update_checkout as a jQuery event.
			$(document.body).trigger("update_checkout");
		}

		// Only re-run validation when the country value actually changes.
		const vatCountrySelector = '.woocommerce-checkout #billing_country, .wc-block-checkout #billing-country, .wc-block-checkout #shipping-country';
		document.querySelectorAll(vatCountrySelector).forEach(function(field){
			field.dataset.b2bkingVatCountry = field.value;
		});
		document.body.addEventListener('change', function(event){
			const vatCountryField = event.target.closest(vatCountrySelector);
			if (!vatCountryField) return;
			const previousCountry = vatCountryField.dataset.b2bkingVatCountry;
			const currentCountry = vatCountryField.value;
			vatCountryField.dataset.b2bkingVatCountry = currentCountry;
			if (previousCountry !== undefined && previousCountry === currentCountry) {
				return;
			}
			resetVatValidation(true);
		});

		// A changed VAT number must be validated again, including in Blocks checkout.
		document.body.addEventListener('change', function(event){
			const vatInput = event.target.closest('#b2bking_vat_number_registration_field, .b2bking_vat_field_container input[type="text"], [id*="-b2bking-b2bking_custom_field_"]');
			if (!vatInput) return;
			const vatFieldIdField = document.getElementById('b2bking_vat_number_registration_field_number');
			const vatFieldId = vatFieldIdField ? vatFieldIdField.value : undefined;
			if (vatInput.id.indexOf('-b2bking-b2bking_custom_field_') !== -1 && vatInput.id !== 'billing-b2bking-b2bking_custom_field_' + vatFieldId && vatInput.id !== 'shipping-b2bking-b2bking_custom_field_' + vatFieldId) {
				return;
			}
			// Invalidate a pending response even before a successful validation cookie exists.
			b2bking_invalidate_vat_validation();
			const validateButton = document.getElementById('b2bking_checkout_registration_validate_vat_button');
			if (validateButton && validateButton.textContent === b2bking_display_settings.validating) {
				validateButton.disabled = false;
				validateButton.textContent = b2bking_display_settings.validatevat;
			}

			const validatedVat = document.cookie.match(/(?:^|;\s*)b2bking_validated_vat_number=([^;]*)/);
			if (validatedVat && decodeURIComponent(validatedVat[1]) !== vatInput.value.trim()) {
				resetVatValidation(false);
			}
		});

		// Check if delivery country is different than shop country.
		// Delegate from body because WooCommerce can replace #shipping_country on checkout updates.
		if (parseInt(b2bking_display_settings.differentdeliverycountrysetting) === 1){
			document.body.addEventListener('change', function(event){
				if (!event.target.matches('#shipping_country')) return;
				exempt_vat_delivery_country();
			});
		}
		// Ignore responses and delayed refreshes belonging to an older delivery country.
		let b2bkingDeliveryCountryVatGeneration = 0;

		function exempt_vat_delivery_country(){
			const shippingCountryField = document.querySelector('#shipping_country');
			if (!shippingCountryField) {
				return;
			}

			const selectedCountry = String(shippingCountryField.value || '');
			const requestGeneration = ++b2bkingDeliveryCountryVatGeneration;

			function isCurrentDeliveryCountryVatRequest(){
				return requestGeneration === b2bkingDeliveryCountryVatGeneration &&
					shippingCountryField.isConnected &&
					String(shippingCountryField.value || '') === selectedCountry &&
					document.querySelector('#shipping_country') === shippingCountryField;
			}

			const datavar = new URLSearchParams({
				action: 'b2bkingcheckdeliverycountryvat',
				security: b2bking_display_settings.security,
				deliverycountry: selectedCountry,
			});

			fetch(b2bking_display_settings.ajaxurl, {
				method: 'POST',
				credentials: 'same-origin',
				headers: {
					'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
				},
				body: datavar.toString(),
			})
			.then(function(response){
				if (!response.ok){
					throw new Error('Delivery country VAT check failed: ' + response.status);
				}
				return response.text();
			})
			.then(function(response){
				if (!isCurrentDeliveryCountryVatRequest()){
					return;
				}
				if (typeof response !== 'string' || response.trim() !== 'success'){
					throw new Error('Delivery country VAT check returned an unexpected response.');
				}

				setTimeout(function(){
					if (!isCurrentDeliveryCountryVatRequest()){
						return;
					}
					// Keep WooCommerce's public checkout event for compatibility.
					$(document.body).trigger('update_checkout');
				}, 250);
			})
			.catch(function(error){
				if (!isCurrentDeliveryCountryVatRequest()){
					return;
				}
				if (window.console && typeof window.console.warn === 'function'){
					window.console.warn('B2BKing delivery country VAT check failed:', error);
				}
			});
		}

		// Validate visible custom required fields before the classic checkout is submitted.
		if (parseInt(b2bking_display_settings.disable_checkout_required_validation) === 0){
			document.body.addEventListener('click', function(event){
				if (!event.target.closest('form.woocommerce-checkout #place_order')) return;

				let invalid = false;
				document.querySelectorAll('.b2bking_custom_field_req_required').forEach(function(field){
					const fieldParent = field.parentElement;
					const fieldGrandparent = fieldParent ? fieldParent.parentElement : null;
					if (!fieldParent || !fieldGrandparent) {
						return;
					}

					if (window.getComputedStyle(fieldGrandparent).display === 'none' ||
						window.getComputedStyle(fieldParent).display === 'none') {
						return;
					}

					if (!field.value || field.type === 'checkbox') {
						const getFieldLabelText = function(container){
							return Array.from(container.querySelectorAll('label'))
								.map(function(label){ return label.textContent || ''; })
								.join('')
								.slice(0, -2);
						};

						let labelText = getFieldLabelText(fieldParent);
						if (labelText === '') {
							labelText = getFieldLabelText(fieldGrandparent);
						}

						alert(labelText + ' ' + b2bking_display_settings.is_required);
						invalid = true;
					}
				});

				const invalidField = document.getElementById('b2bking_js_based_invalid');
				if (invalidField) {
					invalidField.value = invalid ? 'invalid' : '0';
				}

				if (invalid) {
					event.preventDefault();
				}
			});
		}

		// force select a country on registration
		document.body.addEventListener('click', function(event){
			const submitButton = event.target.closest('button.woocommerce-form-register__submit');
			if (!submitButton) return;

			const countryContainer = document.querySelector('.b2bking_country_field_selector');
			const countryField = document.querySelector('.b2bking_country_field_selector select');
			if (countryContainer && countryContainer.parentElement && window.getComputedStyle(countryContainer.parentElement).display !== 'none' && countryField && countryField.value === 'default'){
				event.preventDefault();
				alert(b2bking_display_settings.must_select_country);
			}
		});

		/* Custom Registration Fields END */

		/* Subaccounts START */
		// Переключение списка и формы создания субаккаунта через native DOM.
		document.body.addEventListener('click', function(event){
			if (event.target.closest('.b2bking_subaccounts_container_top_button')){
				document.querySelectorAll('.b2bking_subaccounts_new_account_container').forEach(function(element){ element.style.display = 'block'; });
				document.querySelectorAll('.b2bking_subaccounts_account_container').forEach(function(element){ element.style.display = 'none'; });
				document.querySelectorAll('.b2bking_subaccounts_container_top_button').forEach(function(element){ element.style.display = 'none'; });
				return;
			}

			if (event.target.closest('.b2bking_subaccounts_new_account_container_top_close')){
				document.querySelectorAll('.b2bking_subaccounts_new_account_container').forEach(function(element){ element.style.display = 'none'; });
				document.querySelectorAll('.b2bking_subaccounts_account_container').forEach(function(element){ element.style.display = 'block'; });
				document.querySelectorAll('.b2bking_subaccounts_container_top_button').forEach(function(element){ element.style.display = 'inline-flex'; });
			}
		});

		// Keep the pending state and loader local to the clicked subaccount form.
		// On clicking "Create new subaccount"
		document.body.addEventListener('click', function(event){
			const createSubaccountButton = event.target.closest('.b2bking_subaccounts_new_account_container_content_bottom_button');
			if (!createSubaccountButton || createSubaccountButton.dataset.requestPending === '1') return;
			// clear displayed validation errors
			const validationErrorsContainers = document.querySelectorAll('.b2bking_subaccounts_new_account_container_content_bottom_validation_errors');
			function setValidationErrorsHtml(value){
				validationErrorsContainers.forEach(function(element){ element.innerHTML = value; });
			}
			function setValidationErrorsText(value){
				validationErrorsContainers.forEach(function(element){ element.textContent = value; });
			}
			setValidationErrorsHtml('');
			let validationErrors = '';
			// get username and email and password
			let username = 123;
			if (parseInt(b2bking_display_settings.disable_username_subaccounts) === 0){
				username = document.querySelector('input[name="b2bking_subaccounts_new_account_username"]').value.trim();
			}
			const email = document.querySelector('input[name="b2bking_subaccounts_new_account_email_address"]').value.trim();
			const password = document.querySelector('input[name="b2bking_subaccounts_new_account_password"]').value.trim();

			if (parseInt(b2bking_display_settings.disable_username_subaccounts) === 0){
				// check against regex
				if (/^(?!.*[_.]$)(?=.{8,30}$)(?![_.])(?!.*[_.]{2})[a-zA-Z0-9._-\d@]+$/.test(username) === false){
					validationErrors += b2bking_display_settings.newSubaccountUsernameError;
				}
			}

			if (/^([a-zA-Z0-9_.+-])+\@(([a-zA-Z0-9-])+\.)+([a-zA-Z0-9]{2,4})+$/.test(email) === false){
				validationErrors += b2bking_display_settings.newSubaccountEmailError;
			}
			if (/^(?=.*[A-Za-z])(?=.*[\d]).{8,}$/.test(password) === false){
				validationErrors += b2bking_display_settings.newSubaccountPasswordError;
			}

			if (validationErrors !== ''){
				// show errors
				setValidationErrorsHtml(validationErrors);
			} else {
				// proceed with AJAX account registration request

				// get all other data
				const name = document.querySelector('input[name="b2bking_subaccounts_new_account_name"]').value.trim();
				const lastName = document.querySelector('input[name="b2bking_subaccounts_new_account_last_name"]').value.trim();
				const jobTitle = document.querySelector('input[name="b2bking_subaccounts_new_account_job_title"]').value.trim();
				const phone = document.querySelector('input[name="b2bking_subaccounts_new_account_phone_number"]').value.trim();
				
				// checkboxes are true or false
				const checkboxBuy = document.querySelector('input[name="b2bking_subaccounts_new_account_container_content_element_checkbox_buy"]').checked; 
				const checkboxBuyApproval = document.querySelector('input[name="b2bking_subaccounts_new_account_container_content_element_checkbox_buy_approval"]').checked; 
				const checkboxViewOrders = document.querySelector('input[name="b2bking_subaccounts_new_account_container_content_element_checkbox_view_orders"]').checked;
				const checkboxViewSubscriptions = document.querySelector('input[name="b2bking_subaccounts_new_account_container_content_element_checkbox_view_subscriptions"]').checked;
				const checkboxViewOffers = document.querySelector('input[name="b2bking_subaccounts_new_account_container_content_element_checkbox_view_offers"]').checked;
				const checkboxViewConversations = document.querySelector('input[name="b2bking_subaccounts_new_account_container_content_element_checkbox_view_conversations"]').checked;
				const checkboxViewLists = document.querySelector('input[name="b2bking_subaccounts_new_account_container_content_element_checkbox_view_lists"]').checked;

				// replace icon with loader
				// store icon
				const buttonoriginal = createSubaccountButton.innerHTML;
				createSubaccountButton.dataset.requestPending = '1';
				const createSubaccountIcon = createSubaccountButton.querySelector('.b2bking_subaccounts_new_account_container_content_bottom_button_icon');
				if (createSubaccountIcon && createSubaccountIcon.parentNode){
					const loaderIcon = document.createElement('img');
					loaderIcon.className = 'b2bking_loader_icon_button';
					loaderIcon.src = b2bking_display_settings.loadertransparenturl;
					createSubaccountIcon.parentNode.insertBefore(loaderIcon, createSubaccountIcon);
					createSubaccountIcon.parentNode.removeChild(createSubaccountIcon);
				}

				// send AJAX account creation request
				const datavar = {
		            action: 'b2bking_create_subaccount',
		            security: b2bking_display_settings.security,
		            username: username,
		            password: password, 
		            name: name,
		            lastName: lastName,
		            jobTitle: jobTitle,
		            email: email,
		            phone: phone,
		            permissionBuy: checkboxBuy,
		            permissionBuyApproval: checkboxBuyApproval,
		            permissionViewOrders: checkboxViewOrders,
		            permissionViewSubscriptions: checkboxViewSubscriptions,
		            permissionViewOffers: checkboxViewOffers,
		            permissionViewConversations: checkboxViewConversations,
		            permissionViewLists: checkboxViewLists,
		        };

		        // get custom fields
		        const customFieldsInput = document.getElementById('b2bking_custom_new_subaccount_fields');
		        const customfields = customFieldsInput ? customFieldsInput.value.split(';') : [];
		        customfields.forEach(function(textinput) {
		        	const inputField = document.querySelector('input[name="'+textinput+'"]');
		        	let value = inputField ? inputField.value : undefined;
		        	if (value === '' || value === undefined){
		        		const selectField = document.querySelector('select[name="'+textinput+'"]');
		        		value = selectField ? selectField.value : undefined;
		        	}
		        	datavar[textinput] = value;
		        });


				const requestBody = new URLSearchParams(datavar);

				fetch(b2bking_display_settings.ajaxurl, {
					method: 'POST',
					credentials: 'same-origin',
					headers: {
						'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'
					},
					body: requestBody.toString()
				})
				.then(function(response) {
					if (!response.ok) {
						throw new Error('Subaccount creation failed with HTTP status ' + response.status);
					}
					return response.text();
				})
				.then(function(response) {
					if (typeof response !== 'string') {
						setValidationErrorsText(b2bking_display_settings.newSubaccountAccountError);
						if (createSubaccountButton.isConnected) {
							createSubaccountButton.innerHTML = buttonoriginal;
							delete createSubaccountButton.dataset.requestPending;
						}
						return;
					}
					if (response === 'error_maximum_subaccounts'){
						setValidationErrorsHtml(b2bking_display_settings.newSubaccountMaximumSubaccountsError);
						// hide loader, restore button
						if (createSubaccountButton.isConnected) {
							createSubaccountButton.innerHTML = buttonoriginal;
							delete createSubaccountButton.dataset.requestPending;
						}
					} else if (response.startsWith('error')){
						setValidationErrorsHtml(b2bking_display_settings.newSubaccountAccountError+' '+response.substring(5));
						// hide loader, restore button
						if (createSubaccountButton.isConnected) {
							createSubaccountButton.innerHTML = buttonoriginal;
							delete createSubaccountButton.dataset.requestPending;
						}
					} else {
						// go to subaccounts endpoint
						window.location = b2bking_display_settings.subaccountsurl;
					}
				})
				.catch(function(error) {
					console.warn('CodeMatrix B2B: subaccount creation failed.', error);
					if (createSubaccountButton.isConnected) {
							createSubaccountButton.innerHTML = buttonoriginal;
							delete createSubaccountButton.dataset.requestPending;
						}
				});
			}
		});

		// On clicking "Update subaccount"
		document.body.addEventListener('click', function(event){
			const updateButton = event.target.closest('.b2bking_subaccounts_edit_account_container_content_bottom_button');
			if (!updateButton || updateButton.dataset.requestPending === '1') return;
			updateButton.dataset.requestPending = '1';
			// get details and permissions
			const subaccountId = updateButton.value.trim();
			const name = document.querySelector('input[name="b2bking_subaccounts_new_account_name"]').value.trim();
			const lastName = document.querySelector('input[name="b2bking_subaccounts_new_account_last_name"]').value.trim();
			const jobTitle = document.querySelector('input[name="b2bking_subaccounts_new_account_job_title"]').value.trim();
			const phone = document.querySelector('input[name="b2bking_subaccounts_new_account_phone_number"]').value.trim();

			// checkboxes are true or false
			const checkboxBuy = document.querySelector('input[name="b2bking_subaccounts_new_account_container_content_element_checkbox_buy"]').checked; 
			const checkboxBuyApproval = document.querySelector('input[name="b2bking_subaccounts_new_account_container_content_element_checkbox_buy_approval"]').checked; 
			const checkboxViewOrders = document.querySelector('input[name="b2bking_subaccounts_new_account_container_content_element_checkbox_view_orders"]').checked;
			const checkboxViewSubscriptions = document.querySelector('input[name="b2bking_subaccounts_new_account_container_content_element_checkbox_view_subscriptions"]').checked;
			const checkboxViewOffers = document.querySelector('input[name="b2bking_subaccounts_new_account_container_content_element_checkbox_view_offers"]').checked;
			const checkboxViewConversations = document.querySelector('input[name="b2bking_subaccounts_new_account_container_content_element_checkbox_view_conversations"]').checked;
			const checkboxViewLists = document.querySelector('input[name="b2bking_subaccounts_new_account_container_content_element_checkbox_view_lists"]').checked;

			// Preserve the exact button markup so it can be restored after a failed request.
			const updateButtonOriginal = updateButton.innerHTML;

			// replace icon with loader
			const updateSubaccountIcon = updateButton.querySelector('.b2bking_subaccounts_new_account_container_content_bottom_button_icon');
			if (updateSubaccountIcon && updateSubaccountIcon.parentNode){
				const loaderIcon = document.createElement('img');
				loaderIcon.className = 'b2bking_loader_icon_button';
				loaderIcon.src = b2bking_display_settings.loadertransparenturl;
				updateSubaccountIcon.parentNode.insertBefore(loaderIcon, updateSubaccountIcon);
				updateSubaccountIcon.parentNode.removeChild(updateSubaccountIcon);
			}

			// send AJAX account creation request
			const datavar = {
	            action: 'b2bking_update_subaccount',
	            security: b2bking_display_settings.security,
	            subaccountId: subaccountId,
	            name: name,
	            lastName: lastName,
	            jobTitle: jobTitle,
	            phone: phone,
	            permissionBuy: checkboxBuy,
	            permissionBuyApproval: checkboxBuyApproval,
	            permissionViewOrders: checkboxViewOrders,
	            permissionViewSubscriptions: checkboxViewSubscriptions,
	            permissionViewOffers: checkboxViewOffers,
	            permissionViewConversations: checkboxViewConversations,
	            permissionViewLists: checkboxViewLists,
	        };

	        // get custom fields
	        const customFieldsInput = document.getElementById('b2bking_custom_new_subaccount_fields');
	        const customfields = customFieldsInput ? customFieldsInput.value.split(';') : [];
	        customfields.forEach(function(textinput) {
	        	const inputField = document.querySelector('input[name="'+textinput+'"]');
	        	let value = inputField ? inputField.value : undefined;
	        	if (value === '' || value === undefined){
	        		const selectField = document.querySelector('select[name="'+textinput+'"]');
	        		value = selectField ? selectField.value : undefined;
	        	}

	        	datavar[textinput] = value;
	        });


	        const requestBody = new URLSearchParams(datavar);

			fetch(b2bking_display_settings.ajaxurl, {
				method: 'POST',
				credentials: 'same-origin',
				headers: {
					'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'
				},
				body: requestBody.toString()
			})
			.then(function(response) {
				if (!response.ok) {
					throw new Error('Subaccount update failed with HTTP status ' + response.status);
				}
				return response.text();
			})
			.then(function(response) {
				if (typeof response !== 'string' || response.trim() !== String(subaccountId)) {
					throw new Error('Subaccount update returned an unexpected response.');
				}
				window.location = b2bking_display_settings.subaccountsurl;
			})
			.catch(function(error) {
				console.warn('CodeMatrix B2B: subaccount update failed.', error);
				if (updateButton.isConnected) {
					updateButton.innerHTML = updateButtonOriginal;
					delete updateButton.dataset.requestPending;
				}
			});
		});

		// Возврат к списку субаккаунтов из формы редактирования.
		document.addEventListener('click', function(event){
			if (!event.target.closest('.b2bking_subaccounts_edit_account_container_top_close')) return;
			window.location = b2bking_display_settings.subaccountsurl;
		});

		// on clicking delete user, run same function as reject user
		document.body.addEventListener('click', function(event){
			const deleteSubaccountButton = event.target.closest('.b2bking_subaccounts_edit_account_container_content_bottom_button_delete');
			if (!deleteSubaccountButton || deleteSubaccountButton.dataset.requestPending === '1') return;
			if (confirm(b2bking_display_settings.are_you_sure_delete)){
				deleteSubaccountButton.dataset.requestPending = '1';
				const deleteSubaccountButtonOriginal = deleteSubaccountButton.innerHTML;
				// replace icon with loader
				const deleteSubaccountIcon = deleteSubaccountButton.querySelector('.b2bking_subaccounts_new_account_container_content_bottom_button_icon');
				if (deleteSubaccountIcon && deleteSubaccountIcon.parentNode){
					const loaderIcon = document.createElement('img');
					loaderIcon.className = 'b2bking_loader_icon_button';
					loaderIcon.src = b2bking_display_settings.loadertransparenturl;
					deleteSubaccountIcon.parentNode.insertBefore(loaderIcon, deleteSubaccountIcon);
					deleteSubaccountIcon.parentNode.removeChild(deleteSubaccountIcon);
				}

								const subaccountIdField = document.querySelector('.b2bking_subaccounts_edit_account_container_content_bottom_button');
				const subaccountId = subaccountIdField ? subaccountIdField.value.trim() : '';
const datavar = {
		            action: 'b2bkingrejectuser',
		            security: b2bking_display_settings.security,
		            user: subaccountId,
		            issubaccount: 'yes',
		        };

				const requestBody = new URLSearchParams(datavar);

				fetch(b2bking_display_settings.ajaxurl, {
					method: 'POST',
					credentials: 'same-origin',
					headers: {
						'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
					},
					body: requestBody.toString(),
				})
				.then(function(response){
					if (!response.ok){
						throw new Error('HTTP ' + response.status);
					}
					return response.text();
				})
				.then(function(response){
					if (typeof response !== 'string' || response.trim() !== 'success'){
						throw new Error('Subaccount deletion returned an unexpected response.');
					}
					// Return to the subaccounts endpoint only after confirmed deletion.
					window.location = b2bking_display_settings.subaccountsurl;
				})
				.catch(function(error){
					if (window.console && typeof window.console.warn === 'function'){
						window.console.warn('B2BKing: subaccount deletion request failed.', error);
					}
					if (deleteSubaccountButton.isConnected) {
						deleteSubaccountButton.innerHTML = deleteSubaccountButtonOriginal;
						delete deleteSubaccountButton.dataset.requestPending;
					}
				});
			}
		});

		// Показываем настройку согласования заказов только при разрешённой покупке.
		function showHideApproval(){
			const buyPermission = document.querySelector('input[name="b2bking_subaccounts_new_account_container_content_element_checkbox_buy"]');
			document.querySelectorAll('.b2bking_checkbox_permission_approval').forEach(function(element){
				element.style.display = buyPermission && buyPermission.checked ? 'flex' : 'none';
			});
		}
		showHideApproval();
		const buyPermissionField = document.querySelector('input[name="b2bking_subaccounts_new_account_container_content_element_checkbox_buy"]');
		if (buyPermissionField) buyPermissionField.addEventListener('change', showHideApproval);

		// click on approve / reject order
		document.body.addEventListener('click', function(event){
			const approveOrderButton = event.target.closest('#b2bking_approve_order');
			if (!approveOrderButton || approveOrderButton.disabled) return;

			const orderNumberField = document.getElementById('b2bking_order_number');
			const orderid = orderNumberField ? orderNumberField.value : undefined;

			if (confirm(b2bking_display_settings.approve_order_confirm)){
				const approveOrderWasDisabled = approveOrderButton.disabled;
				approveOrderButton.disabled = true;
				const datavar = {
		            action: 'b2bking_approve_order',
		            security: b2bking_display_settings.security,
		            orderid: orderid
		        };

				fetch(b2bking_display_settings.ajaxurl, {
					method: 'POST',
					credentials: 'same-origin',
					headers: {
						'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'
					},
					body: new URLSearchParams(datavar).toString()
				})
				.then(function(response){
					if (!response.ok){
						throw new Error('Order approval request failed: ' + response.status);
					}
					return response.text();
				})
				.then(function(response){
					if (typeof response !== 'string' || response.trim() !== 'success'){
						throw new Error('Order approval returned an unexpected response.');
					}
					if (parseInt(b2bking_display_settings.approve_order_redirect_payment) === 0){
						window.location.reload();
					} else {
						const payNowField = document.getElementById('b2bking_pay_now_url');
						window.location = payNowField ? payNowField.value : undefined;
					}
				})
				.catch(function(error){
					console.warn('B2BKing order approval failed:', error);
					if (approveOrderButton.isConnected) {
						approveOrderButton.disabled = approveOrderWasDisabled;
					}
				});
			}
					
		});

		document.addEventListener('click', function(event){
			if (!(event.target instanceof Element)){
				return;
			}

			const rejectOrderButton = event.target.closest('#b2bking_reject_order, #b2bking_reject_order_subaccount');
			if (!rejectOrderButton || rejectOrderButton.disabled){
				return;
			}

			const orderNumberField = document.querySelector('#b2bking_order_number');
			const isSubaccountCancellation = rejectOrderButton.id === 'b2bking_reject_order_subaccount';
			const confirmationMessage = isSubaccountCancellation
				? b2bking_display_settings.cancel_order_confirm
				: b2bking_display_settings.reject_order_confirm;

			if (!window.confirm(confirmationMessage)){
				return;
			}
			const rejectOrderWasDisabled = rejectOrderButton.disabled;
			rejectOrderButton.disabled = true;

			let rejectionReason = '';
			if (!isSubaccountCancellation){
				rejectionReason = window.prompt(b2bking_display_settings.reject_order_email, '') || '';
			}

			const datavar = new URLSearchParams({
				action: 'b2bking_reject_order',
				security: b2bking_display_settings.security,
				orderid: orderNumberField ? orderNumberField.value : '',
				reason: rejectionReason,
			});

			fetch(b2bking_display_settings.ajaxurl, {
				method: 'POST',
				credentials: 'same-origin',
				headers: {
					'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
				},
				body: datavar.toString(),
			})
			.then(function(response){
				if (!response.ok){
					throw new Error('Order rejection request failed: ' + response.status);
				}
				return response.text();
			})
			.then(function(response){
				if (typeof response !== 'string' || response.trim() !== 'success'){
					throw new Error('Order rejection returned an unexpected response.');
				}
				window.location.reload();
			})
			.catch(function(error){
				if (window.console && typeof window.console.warn === 'function'){
					window.console.warn('B2BKing order rejection failed:', error);
				}
				if (rejectOrderButton.isConnected) {
					rejectOrderButton.disabled = rejectOrderWasDisabled;
				}
			});
		});

		/* Subaccounts END */

		/* Bulk order form START */

		// On clicking dropdown inside cream order form, do not trigger a href
		// Выбор названия товара не должен запускать обработчик строки bulk-order.
		document.body.addEventListener('click', function(event){
			if (!event.target.closest('.b2bking_bulkorder_cream_name select')) return;
			event.preventDefault();
			event.stopPropagation();
		});

		/* Ограничиваем количество в Indigo bulk-order по min/max. */
		if (parseInt(b2bking_display_settings.form_enforce_qty, 10) === 1){
			document.body.addEventListener('input', function(event){
				const input = event.target.closest('.b2bking_bulkorder_form_container_content_line_qty_indigo');
				if (!input) return;
				const value = parseFloat(input.value);
				const min = parseFloat(input.getAttribute('min'));
				const max = parseFloat(input.getAttribute('max'));
				if (value < min){
					input.value = min;
				} else if (value > max){
					input.value = max;
				}
			});
		}

		// On clicking "new line", prepend newline to button container
		let pricetextvar = b2bking_display_settings.currency_symbol+'0';
		if (parseInt(b2bking_display_settings.accountingsubtotals) === 1){
			pricetextvar = b2bking_display_settings.price0;
		}
		if (parseInt(b2bking_display_settings.quotes_enabled) === 1){
			pricetextvar = b2bking_display_settings.quote_text;
		}

		// Добавление строки из HTML-шаблона bulk-order.
		document.addEventListener('click', function(event){
			const button = event.target.closest('.b2bking_bulkorder_form_container_newline_button');
			if (!button) return;
			const bulkOrderForm = button.closest('.b2bking_bulkorder_form_container');
			const searchScope = bulkOrderForm || document;
			const templateElement = searchScope.querySelector('.b2bking_bulkorder_form_newline_template');
			const insertionPoint = searchScope.querySelector('.b2bking_bulkorder_form_container_newline_container');
			if (!templateElement || !insertionPoint) return;
			const template = templateElement.innerHTML.replace('pricetext', pricetextvar).replace('display:none', 'display:initial');
			insertionPoint.insertAdjacentHTML('beforebegin', template);
		});

		// on click 'save list' in bulk order form
		
		document.addEventListener('click', function(event){
			if (!(event.target instanceof Element)){
				return;
			}

			const saveButton = event.target.closest('.b2bking_bulkorder_form_container_bottom_save_button');
			if (!saveButton || saveButton.dataset.requestPending === '1'){
				return;
			}
			const bulkOrderForm = saveButton.closest('.b2bking_bulkorder_form_container');
			const bulkOrderScope = bulkOrderForm || document;

			const title = window.prompt(b2bking_display_settings.save_list_name, "");
			if (title === '' || title === null){
				return;
			}

			let productString = '';
			const selectedProductIds = new Set();
			bulkOrderScope.querySelectorAll('.b2bking_bulkorder_form_container_content_line_product').forEach(function(productElement){
				const selectedProductClass = Array.from(productElement.classList).find(function(className){
					return className.includes('b2bking_selected_product_id_');
				});

				if (!selectedProductClass){
					return;
				}

				const productID = selectedProductClass.split('_')[4];
				const quantityField = productElement.parentElement
					? productElement.parentElement.querySelector('.b2bking_bulkorder_form_container_content_line_qty')
					: null;
				const quantity = quantityField ? quantityField.value : '';

				if (quantity > 0 || parseInt(b2bking_display_settings.lists_zero_qty) === 1){
					selectedProductIds.add(productID);
					productString += productID + ':' + quantity + '|';
				}
			});

			if (productString === ''){
				window.alert(b2bking_display_settings.list_empty);
				return;
			}

			saveButton.dataset.requestPending = '1';
			const buttonOriginal = saveButton.innerHTML;
			const buttonIcon = saveButton.querySelector('.b2bking_bulkorder_form_container_bottom_save_button_icon');
			if (buttonIcon){
				const loader = document.createElement('img');
				loader.className = 'b2bking_loader_icon_button';
				loader.src = b2bking_display_settings.loadertransparenturl;
				buttonIcon.parentNode.insertBefore(loader, buttonIcon);
				buttonIcon.remove();
			}

			let priceListString = '';
			Object.entries(prices).forEach(function(entry){
				const idString = entry[0];
				const price = entry[1];
				const id = idString.split('B2BKINGPRICE')[0];
				if (!selectedProductIds.has(id)) return;
				priceListString += id + ':' + price + '|';
			});

			const data = new URLSearchParams({
				action: 'b2bking_bulkorder_save_list',
				security: b2bking_display_settings.security,
				productstring: productString,
				title: title,
				pricelist: priceListString,
			});

			fetch(b2bking_display_settings.ajaxurl, {
				method: 'POST',
				credentials: 'same-origin',
				headers: {
					'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
				},
				body: data.toString(),
			})
			.then(function(response){
				if (!response.ok){
					throw new Error('Bulk order list save failed: ' + response.status);
				}
				if (saveButton.isConnected) {
					saveButton.innerHTML = buttonOriginal;
					delete saveButton.dataset.requestPending;
				}
				window.alert(b2bking_display_settings.list_saved);
			})
			.catch(function(error){
				if (saveButton.isConnected) {
					saveButton.innerHTML = buttonOriginal;
					delete saveButton.dataset.requestPending;
				}
				if (window.console && typeof window.console.warn === 'function'){
					window.console.warn('B2BKing bulk order list save failed:', error);
				}
			});
		});
		// Each bulk-order product search input owns its own debounce timer and request generation.
		// Searches in different rows/forms must never cancel or suppress one another.
		const b2bking_bulkorder_search_states = new WeakMap();

		function b2bking_begin_bulkorder_search(input){
			let state = b2bking_bulkorder_search_states.get(input);
			if (!state){
				state = {requestId: 0, timerId: null};
				b2bking_bulkorder_search_states.set(input, state);
			}

			if (state.timerId !== null){
				window.clearTimeout(state.timerId);
				state.timerId = null;
			}

			state.requestId += 1;
			return {state: state, requestId: state.requestId};
		}

		function b2bking_is_current_bulkorder_search(input, parent, token, expectedValue){
			return !!input && !!parent && !!token && !!token.state &&
				input.isConnected &&
				parent.isConnected &&
				parent.contains(input) &&
				b2bking_bulkorder_search_states.get(input) === token.state &&
				token.state.requestId === token.requestId &&
				String(input.value || '').trim() === String(expectedValue || '').trim();
		}

		function b2bking_schedule_bulkorder_search(input, parent, token, expectedValue, delay, callback){
			if (!b2bking_is_current_bulkorder_search(input, parent, token, expectedValue)){
				return null;
			}

			const timerId = window.setTimeout(function(){
				if (token.state.timerId === timerId){
					token.state.timerId = null;
				}
				if (!b2bking_is_current_bulkorder_search(input, parent, token, expectedValue)){
					return;
				}
				callback();
			}, delay);

			token.state.timerId = timerId;
			return timerId;
		}

		// При включённом режиме целых значений убираем дробную часть количества.
		document.body.addEventListener('input', function(event){
			const quantityField = event.target.closest('.b2bking_bulkorder_form_container_content_line_qty');
			if (!quantityField || parseInt(b2bking_display_settings.force_step_1, 10) !== 1) return;
			const value = quantityField.value;
			if (value !== '' && Number(value) % 1 !== 0) quantityField.value = parseInt(value, 10);
		});

		document.body.addEventListener('input', function(event){
			const productSearchField = event.target.closest('.b2bking_bulkorder_form_container_content_line_product');
			if (!productSearchField) return;
			const searchToken = b2bking_begin_bulkorder_search(productSearchField);
			const parent = productSearchField.parentElement;
			const bulkOrderForm = productSearchField.closest('.b2bking_bulkorder_form_container');
			const bulkOrderContainer = productSearchField.closest('.b2bking_bulkorder_container_final');
			const searchScope = bulkOrderContainer || bulkOrderForm || document;
			let inputValue = productSearchField.value;
			const searchValue = String(inputValue || '');
			const searchByField = (bulkOrderForm && bulkOrderForm.querySelector('#b2bking_bulkorder_searchby_select')) ||
				searchScope.querySelector('#b2bking_bulkorder_searchby_select');
			let searchbyval = searchByField ? searchByField.value : undefined;
			if (typeof(searchbyval) === "undefined"){
				searchbyval = 'productname';
			}
			const liveSearchContainer = parent ? parent.querySelector('.b2bking_bulkorder_form_container_content_line_livesearch') : null;
			if (liveSearchContainer){
				liveSearchContainer.innerHTML = '<img class="b2bking_loader_img" src="'+b2bking_display_settings.loaderurl+'">';
				liveSearchContainer.style.display = 'block';
			}

			const excludeField = searchScope.querySelector('.b2bking_bulkorder_exclude');
			const excludeval = excludeField ? excludeField.value : undefined;
			const productListField = searchScope.querySelector('.b2bking_bulkorder_product_list');
			const productlistval = productListField ? productListField.value : undefined;
			const tagField = searchScope.querySelector('.b2bking_bulkorder_tag');
			const tagval = tagField ? tagField.value : undefined;
			const categoryField = searchScope.querySelector('.b2bking_bulkorder_category');
			const categoryval = categoryField ? categoryField.value : undefined;
			const sortByField = searchScope.querySelector('.b2bking_bulkorder_sortby');
			const sortby = sortByField ? sortByField.value : undefined;
			const inStockField = searchScope.querySelector('.b2bking_bulkorder_instock');
			const instock = inStockField ? inStockField.value : undefined;
			const purchaseListField = searchScope.querySelector('#purchase_list_id') || document.getElementById('purchase_list_id');


			if (inputValue.length > 0){ // min x chars

				// set timer for 600ms before loading the ajax search (resource consuming)
				b2bking_schedule_bulkorder_search(productSearchField, parent, searchToken, searchValue, 600, function(){

					// if in the last 2 seconds there's been no new searches or input
					if (b2bking_is_current_bulkorder_search(productSearchField, parent, searchToken, searchValue)){
						// run search AJAX function 
						const formids = getIdsInForm(productSearchField);
						inputValue = inputValue.trim();
						const nonadaptive = bulkOrderForm && bulkOrderForm.classList.contains('nonadaptive') ? 1 : 0;
						const datavar = {
				            action: 'b2bking_ajax_search', vat: b2bking_get_vat(),
				            security: b2bking_display_settings.security,
				            searchValue: inputValue,
				            exclude: excludeval,
				            tag: tagval,
				            productlist: productlistval,
				            purchaselistid: purchaseListField ? purchaseListField.value : undefined,
				            category: categoryval,
				            sortby: sortby,
				            instock: instock,
				            searchby: searchbyval,
				            idsinform: JSON.stringify(formids),
				            dataType: 'json',
				            is_product: b2bking_display_settings.bulkorder_is_product,
				            nonadaptive: nonadaptive

				        };

						const requestBody = new URLSearchParams(datavar);

						fetch(b2bking_display_settings.ajaxurl, {
							method: 'POST',
							credentials: 'same-origin',
							headers: {
								'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'
							},
							body: requestBody.toString()
						})
						.then(function(response) {
							if (!response.ok) {
								throw new Error('Bulk-order product search failed with HTTP status ' + response.status);
							}
							return response.text();
						})
						.then(function(response) {							let display = '';
							const results = response;
							if (b2bking_is_current_bulkorder_search(productSearchField, parent, searchToken, searchValue)){
								if (parseInt(results) !== 1234){ // 1234 Integer for Empty
									const resultsObject = JSON.parse(results);
									Object.keys(resultsObject).forEach(function (key) {
									    if (key.includes('B2BKINGPRICE')) {
									        prices[key] = resultsObject[key];
									    } else if (key.includes('B2BTIERPRICE')) {
									        pricetiers[key] = resultsObject[key];
									    } else if (key.includes('B2BKINGSTOCK')) {
									        stock[key] = resultsObject[key];
									    } else if (key.includes('B2BKINGIMAGE')) {
									        images[key] = resultsObject[key];
									    } else if (key.includes('B2BKINGMIN')) {
									        min[key] = resultsObject[key];
									    } else if (key.includes('B2BKINGMAX')) {
									        max[key] = resultsObject[key];
									    } else if (key.includes('B2BKINGSTEP')) {
									        step[key] = resultsObject[key];
									    } else if (key.includes('B2BKINGVAL')) {
									        val[key] = resultsObject[key];
									    } else if (key.includes('B2BKINGURL')) {
									        urls[key] = resultsObject[key];
									    } else {
									        let productId;
									        if (key.startsWith('product_')) {
									            productId = key.replace('product_', '');
									        } else {
									            productId = key;
									        }
									        const productName = resultsObject[key];
									        if (parseInt(b2bking_display_settings.bulkorderformimages) === 1) {
									            const img = productId + 'B2BKINGIMAGE';
									            if (resultsObject[img] !== 'no' && resultsObject[img] !== '' && resultsObject[img] !== null) {
									                display += '<div class="b2bking_livesearch_product_result productid_' + productId + '">' + productName + '<img class="b2bking_livesearch_image" src="' + resultsObject[img] + '"></div>';
									            } else {
									                display += '<div class="b2bking_livesearch_product_result productid_' + productId + '">' + productName + '</div>';
									            }
									        } else {
									            display += '<div class="b2bking_livesearch_product_result productid_' + productId + '">' + productName + '</div>';
									        }
									    }
									});


								} else {
									display = '<span class="b2bking_classic_noproducts_found">'+b2bking_display_settings.no_products_found+'</span>';
								}
								
								if (liveSearchContainer) liveSearchContainer.innerHTML = display;
							}

			
						})
						.catch(function(error) {
							console.warn('CodeMatrix B2B: bulk-order product search failed.', error);
							if (b2bking_is_current_bulkorder_search(productSearchField, parent, searchToken, searchValue)) {
								if (liveSearchContainer) liveSearchContainer.innerHTML = '<span class="b2bking_classic_noproducts_found">' + b2bking_display_settings.no_products_found + '</span>';
							}
						});
					}
				});
				
			} else {
				if (liveSearchContainer) liveSearchContainer.style.display = 'none';
			}
		});

		const prices = {};
		const stock = {};
		const pricetiers = {};
		const urls = {};
		const images = {};

		const min = {};
		const max = {};
		const step = {};
		const val = {};

		let currentline;

		// In WooCommerce AJAX add to cart, if 2 add to cart calls run at approx the same time, the WC function sets the cart to specific contents
		// The second WC function that runs can replace the first, and products will be missing
		// The solution we apply is to always wait until a call finishes before we start a new one.
		// we track if it's clear or not
		let addCartClear = 'yes';

		// let's populate prices initially from the html value
		const initialPricesField = document.getElementById('b2bking_initial_prices');
		const initialhtmlprices = initialPricesField ? initialPricesField.value : undefined;
		if (initialhtmlprices !== undefined){
			const htmlprices = initialhtmlprices.split('|');
			htmlprices.forEach(function(textinput) {
				const idprice = textinput.split('-');
				if (idprice[0] !== ''){
					prices[idprice[0]+'B2BKINGPRICE'] = parseFloat(idprice[1]);
					pricetiers[idprice[0]+'B2BTIERPRICE'] = idprice[2];
					stock[idprice[0]+'B2BKINGSTOCK'] = parseInt(idprice[3]);
				}
				
			});
		}


		// Выбор найденного товара в строке bulk-order без jQuery.
		document.body.addEventListener('click', function(event){
			const result = event.target.closest('.b2bking_livesearch_product_result');
			if (!result) return;
			const parent = result.parentElement && result.parentElement.parentElement;
			if (!parent) return;
			currentline = parent;
			const productClass = Array.from(result.classList).find(function(className){ return className.indexOf('productid_') !== -1; });
			if (productClass){
				const productID = productClass.split('_')[1];
				const productField = parent.querySelector('.b2bking_bulkorder_form_container_content_line_product');
				const quantityField = parent.querySelector('.b2bking_bulkorder_form_container_content_line_qty');
				const livesearch = parent.querySelector('.b2bking_bulkorder_form_container_content_line_livesearch');
				if (!productField || !quantityField) return;
				productField.value = result.textContent;
				productField.style.color = b2bking_display_settings.colorsetting;
				productField.style.fontWeight = 'bold';
				productField.classList.add('b2bking_selected_product_id_' + productID);
				const clearButton = document.createElement('button');
				clearButton.className = 'b2bking_bulkorder_clear';
				clearButton.textContent = b2bking_display_settings.clearx;
				productField.insertAdjacentElement('afterend', clearButton);
				quantityField.value = 1;
				setTimeout(function(){
					productField.readOnly = true;
					if (livesearch) livesearch.style.display = 'none';
				}, 125);
				if (stock[productID + 'B2BKINGSTOCK'] !== null) quantityField.setAttribute('max', stock[productID + 'B2BKINGSTOCK']);
				if (document.querySelector('#b2bking_purchase_list_quantity_rules')){
					quantityField.setAttribute('min', min[productID + 'B2BKINGMIN']);
					quantityField.setAttribute('max', max[productID + 'B2BKINGMAX']);
					quantityField.setAttribute('step', step[productID + 'B2BKINGSTEP']);
					quantityField.value = val[productID + 'B2BKINGVAL'];
				}
				if (urls[productID + 'B2BKINGURL'] !== null){
					productField.classList.add('b2bking_bulkorder_form_container_content_line_product_url');
					productField.setAttribute('data-url', urls[productID + 'B2BKINGURL']);
				}
			}
			if (parseInt(b2bking_display_settings.quotes_enabled, 10) !== 1) calculateBulkOrderTotals();
		});

		// Сброс выбранного товара в строке bulk-order.
		document.body.addEventListener('click', function(event){
			const clearButton = event.target.closest('.b2bking_bulkorder_clear');
			if (!clearButton) return;
			const parent = clearButton.parentElement;
			if (!parent) return;
			currentline = parent;
			const productField = parent.querySelector('.b2bking_bulkorder_form_container_content_line_product');
			const quantityField = parent.querySelector('.b2bking_bulkorder_form_container_content_line_qty');
			if (productField){
				productField.disabled = false;
				productField.readOnly = false;
				productField.removeAttribute('style');
				productField.value = '';
				Array.from(productField.classList).forEach(function(className){
					if (className.indexOf('b2bking_selected_product_id_') !== -1) productField.classList.remove(className);
				});
				productField.removeAttribute('data-url');
				productField.classList.remove('b2bking_bulkorder_form_container_content_line_product_url');
			}
			if (quantityField){
				quantityField.removeAttribute('max');
				quantityField.removeAttribute('min');
				quantityField.removeAttribute('step');
				quantityField.value = '';
			}
			if (parseInt(b2bking_display_settings.quotes_enabled, 10) !== 1) calculateBulkOrderTotals();
			clearButton.remove();
		});

		// on click add to cart
		document.querySelectorAll('.b2bking_bulkorder_form_container_bottom_add_button').forEach(function(button){
			button.addEventListener('click', function(){
			const bulkorderAddButton = this;
			if (bulkorderAddButton.dataset.requestPending === '1') return;
			const bulkOrderForm = bulkorderAddButton.closest('.b2bking_bulkorder_form_container');
			const bulkOrderContainer = bulkorderAddButton.closest('.b2bking_bulkorder_container_final');
			const bulkOrderScope = bulkOrderForm || document;
			const quantityRulesField = (bulkOrderContainer && bulkOrderContainer.querySelector('#b2bking_purchase_list_quantity_rules')) ||
				document.getElementById('b2bking_purchase_list_quantity_rules');
			const invalidQuantity = quantityRulesField
				? bulkOrderScope.querySelector('.b2bking_bulkorder_form_container_content_line_qty:invalid')
				: null;
			if (invalidQuantity){
				invalidQuantity.reportValidity();
				return;
			}

			let productString = ''; 
			const listval = bulkorderAddButton.value;
			// loop through all bulk order form lines
			bulkOrderScope.querySelectorAll('.b2bking_bulkorder_form_container_content_line_product').forEach(function(textinput) {
				const classList = Array.from(textinput.classList);
				classList.forEach(function(item) {
					// foreach line if it has selected class, get selected product ID 
				    if (item.includes('b2bking_selected_product_id_')) {
				    	const productID = item.split('_')[4];
				    	const quantityField = textinput.parentElement
						? textinput.parentElement.querySelector('.b2bking_bulkorder_form_container_content_line_qty')
						: null;
					const quantity = quantityField ? quantityField.value : undefined;
				    	if (quantity > 0){
				    		// set product
				    		productString+=productID+':'+quantity+'|';
				    	}
				    }
				});
			});
			// if not empty, send
			if (productString !== ''){
				const bulkorderAddButtonOriginal = bulkorderAddButton.innerHTML;
				bulkorderAddButton.dataset.requestPending = '1';
				// replace icon with loader in the clicked bulk-order form only
				const bulkorderAddButtonIcon = bulkorderAddButton.querySelector('.b2bking_bulkorder_form_container_bottom_add_button_icon');
				if (bulkorderAddButtonIcon && bulkorderAddButtonIcon.parentNode){
					const loaderIcon = document.createElement('img');
					loaderIcon.className = 'b2bking_loader_icon_button';
					loaderIcon.src = b2bking_display_settings.loadertransparenturl;
					bulkorderAddButtonIcon.parentNode.insertBefore(loaderIcon, bulkorderAddButtonIcon);
					bulkorderAddButtonIcon.parentNode.removeChild(bulkorderAddButtonIcon);
				}
				const datavar = {
		            action: 'b2bking_bulkorder_add_cart',
		            security: b2bking_display_settings.security,
		            productstring: productString,
		            listval: listval,
		        };

				const requestBody = new URLSearchParams(datavar);

						fetch(b2bking_display_settings.ajaxurl, {
							method: 'POST',
							credentials: 'same-origin',
							headers: {'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'},
							body: requestBody.toString()
						})
						.then(function(response) {
							if (!response.ok) throw new Error('Bulk-order add to cart failed with HTTP status ' + response.status);
							return response.text();
						})
						.then(function(response) {
					if (parseInt(b2bking_display_settings.redirect_cart_add_cart_classic_form) === 1){
						window.location = b2bking_display_settings.carturl;
					} else {
						// show "added to cart text"
						const svg = '<svg class="b2bking_bulkorder_form_container_bottom_add_button_icon" xmlns="http://www.w3.org/2000/svg" width="21" height="19" fill="none" viewBox="0 0 21 19"><path fill="#fff" d="M18.401 11.875H7.714l.238 1.188h9.786c.562 0 .978.53.854 1.087l-.202.901a2.082 2.082 0 011.152 1.87c0 1.159-.93 2.096-2.072 2.079-1.087-.016-1.981-.914-2.01-2.02a2.091 2.091 0 01.612-1.543H8.428c.379.378.614.903.614 1.485 0 1.18-.967 2.131-2.14 2.076-1.04-.05-1.886-.905-1.94-1.964a2.085 2.085 0 011.022-1.914L3.423 2.375H.875A.883.883 0 010 1.485V.89C0 .399.392 0 .875 0h3.738c.416 0 .774.298.857.712l.334 1.663h14.32c.562 0 .978.53.854 1.088l-1.724 7.719a.878.878 0 01-.853.693zm-3.526-5.64h-1.75V4.75a.589.589 0 00-.583-.594h-.584a.589.589 0 00-.583.594v1.484h-1.75a.589.589 0 00-.583.594v.594c0 .328.26.594.583.594h1.75V9.5c0 .328.261.594.583.594h.584a.589.589 0 00.583-.594V8.016h1.75a.589.589 0 00.583-.594v-.594a.589.589 0 00-.583-.594z"></path></svg>';
						bulkorderAddButton.innerHTML = svg + b2bking_display_settings.added_cart;
						delete bulkorderAddButton.dataset.requestPending;
						$( document.body ).trigger( 'wc_fragment_refresh' );

					}
				
						})
						.catch(function(error) {
							console.warn('CodeMatrix B2B: bulk-order add to cart failed.', error);
							if (bulkorderAddButton.isConnected) {
								bulkorderAddButton.innerHTML = bulkorderAddButtonOriginal;
								delete bulkorderAddButton.dataset.requestPending;
							}
						});
			}
			});
		});



		function get_sumupvar_qty_other_elements(textinputparent) {
		// Get all classes of the element
		    const classes = $(textinputparent).attr('class').split(/\s+/);

		    let variationClass = null;
		    
		    // Iterate through each class to find the variation class
		    for (let i = 0; i < classes.length; i++) {
		        // Check if the class matches the pattern "sum_up_variations_"
		        const match = classes[i].match(/^sum_up_variations_(\d+)$/);
		        if (match) {
		            variationClass = classes[i];
		            break;
		        }
		    }

		    if (variationClass) {
		        // Find all elements that have the same variation class, excluding the current element
		        const currentBulkOrderForm = $(textinputparent).closest('.b2bking_bulkorder_form_container');
		        const matchingElements = currentBulkOrderForm.length
		            ? currentBulkOrderForm.find('.' + variationClass).not(textinputparent)
		            : $('.' + variationClass).not(textinputparent);
		        
		        let totalQuantity = 0;

		        // Iterate over matching elements to sum up the quantities
		        matchingElements.each(function() {
		            // Find the checkbox with the specific class inside the matching element
		            const checkbox = $(this).find('.b2bking_cream_select_checkbox');
		            
		            // Check if the checkbox is checked
		            if (checkbox.length > 0 && checkbox.is(':checked')) {
		                // Find the input with the specific class inside the matching element
		                const input = $(this).find('.b2bking_bulkorder_form_container_content_line_qty[type="number"]');
		                
		                // Get the value of the input and add it to the total quantity
		                if (input.length > 0) {
		                    const quantity = window.B2bkingTieredPricingUtils.parseQuantity(input.val(), 0);
		                    if (!isNaN(quantity)) {
		                        totalQuantity += quantity;
		                    }
		                }
		            }
		        });

		        return totalQuantity;
		    } else {
		        // Return 0 if no matching class is found
		        return 0;
		    }	        
		}

		// on product or quantity change, calculate totals
		document.body.addEventListener('input', function(event){
			if (!event.target.matches('.b2bking_bulkorder_form_container_content_line_qty')) return;
			const quantityField = event.target;
			// enforce max (stock)
			const max = window.B2bkingTieredPricingUtils.parseQuantity(quantityField.getAttribute('max'), -1);


			let textinput = quantityField.parentElement
				? quantityField.parentElement.querySelector('.b2bking_bulkorder_form_container_content_line_product')
				: null;
			let theme = '';
			if (!textinput){
				const creamProductRow = quantityField.parentElement && quantityField.parentElement.parentElement
					? quantityField.parentElement.parentElement.parentElement
					: null;
				textinput = creamProductRow
					? creamProductRow.querySelector('.b2bking_bulkorder_form_container_content_line_product')
					: null;
				theme = 'cream';
			}

			let productID = 0;
			const classList = textinput ? Array.from(textinput.classList) : [];
			classList.forEach(function(item) {
				// foreach line if it has selected class, get selected product ID 
			    if (item.includes('b2bking_selected_product_id_')) {
			    	productID = item.split('_')[4];
			    }
			});

			let totalQuantity = window.B2bkingTieredPricingUtils.parseQuantity(quantityField.value, 0);
			let cartQuantity = 0;

			if (b2bking_display_settings.cart_quantities[productID] !== undefined){
				cartQuantity = window.B2bkingTieredPricingUtils.parseQuantity(b2bking_display_settings.cart_quantities[productID], 0);
				totalQuantity = window.B2bkingTieredPricingUtils.sumQuantities(totalQuantity, cartQuantity);
			}

			const totalCartQuantity = window.B2bkingTieredPricingUtils.parseQuantity(b2bking_display_settings.cart_quantities_cartqty, 0);
			if (totalCartQuantity !== 0){
				cartQuantity = totalCartQuantity;
				totalQuantity = window.B2bkingTieredPricingUtils.sumQuantities(totalQuantity, totalCartQuantity);
			}
			
	        if (max >= 0 && totalQuantity > max){
	            quantityField.value = String(max-cartQuantity);

	            const parent = quantityField.parentElement;
	            const productField = parent
	            	? parent.querySelector('.b2bking_bulkorder_form_container_content_line_product')
	            	: null;
	            // get max stock message
	            const newval = b2bking_display_settings.max_items_stock.replace('%s', max);

	            // if message is not set to max stock, set it
	            const currentval = productField ? productField.value : undefined;

	            if (productField && currentval !== newval){
	            	const originalval = productField.value;
	            	const originalcolor = productField.style.color;
	            	productField.value = newval;
	            	productField.style.color = 'rgb(194 25 25)';
	            	setTimeout(function(){
	            		if (!productField.isConnected) return;
	            		productField.value = originalval;
	            		productField.style.color = originalcolor;
	            	}, 1200);
	            }
	            
	        }

			currentline = theme === 'cream'
				? (quantityField.parentElement && quantityField.parentElement.parentElement
					? quantityField.parentElement.parentElement.parentElement
					: null)
				: quantityField.parentElement;
			if (parseInt(b2bking_display_settings.quotes_enabled) !== 1){
				calculateBulkOrderTotals();
			}
		});

		function getIdsInForm(formElement){
			const ids = [];
			const bulkOrderForm = formElement && typeof formElement.closest === 'function'
				? formElement.closest('.b2bking_bulkorder_form_container')
				: null;
			const productFields = bulkOrderForm
				? bulkOrderForm.querySelectorAll('.b2bking_bulkorder_form_container_content_line_product')
				: document.querySelectorAll('.b2bking_bulkorder_form_container_content_line_product');

			// Legacy layouts without a common form container retain the document-level fallback.
			productFields.forEach(function(textinput) {
				const classList = $(textinput).attr('class').split(/\s+/);
				$.each(classList, function(index, item) {
					// foreach line if it has selected class, get selected product ID 
				    if (item.includes('b2bking_selected_product_id_')) {
				    	const productID = item.split('_')[4];
				    	ids.push(productID);
				    }
				});
			});

			return ids;

		}

		function calculateBulkOrderTotals(){
			if (currentline && !currentline.jquery){
				currentline = jQuery(currentline);
			}
			let total = 0;
			const currentBulkOrderForm = currentline && currentline.length
				? currentline.closest('.b2bking_bulkorder_form_container')[0]
				: null;
			// loop through all bulk order form lines
			let textinput = currentline.find('.b2bking_bulkorder_form_container_content_line_product');
			let textinputparent = $(textinput).parent();

			const classList = $(textinput).attr('class').split(/\s+/);
			$.each(classList, function(index, item) {
				// foreach line if it has selected class, get selected product ID 
			    if (item.includes('b2bking_selected_product_id_')) {
			    	const productID = item.split('_')[4];
			    	const quantity = window.B2bkingTieredPricingUtils.parseQuantity($(textinput).parent().find('.b2bking_bulkorder_form_container_content_line_qty').val(), 0);
			    	if (quantity > 0){
	    				const index = productID + 'B2BKINGPRICE';
	    				let price = parseFloat(prices[index]);

	    				// find if there's tiered pricing
	    				const indexTiers = productID + 'B2BTIERPRICE';    				
	    				let tieredprice = pricetiers[indexTiers];
	    				// if have tiered price

	    				if (typeof tieredprice === 'string' && tieredprice.trim() !== '' && tieredprice.trim() !== '0'){
	    					// get total quantity (form + cart)
	    					let totalQuantity = window.B2bkingTieredPricingUtils.parseQuantity(quantity, 0);
	    					if (b2bking_display_settings.cart_quantities[productID] !== undefined){
	    						const cartQuantity = window.B2bkingTieredPricingUtils.parseQuantity(b2bking_display_settings.cart_quantities[productID], 0);
	    						totalQuantity = window.B2bkingTieredPricingUtils.sumQuantities(totalQuantity, cartQuantity);
	    					}

	    					const totalCartQuantity = window.B2bkingTieredPricingUtils.parseQuantity(b2bking_display_settings.cart_quantities_cartqty, 0);
	    					if (totalCartQuantity !== 0){
	    						totalQuantity = window.B2bkingTieredPricingUtils.sumQuantities(totalQuantity, totalCartQuantity);
	    					}

	    					// Include other variations of the same product in the tier threshold.
	    					const sumupvarqty = get_sumupvar_qty_other_elements(textinputparent);
	    					totalQuantity = window.B2bkingTieredPricingUtils.sumQuantities(totalQuantity, sumupvarqty);
	    					price = window.B2bkingTieredPricingUtils.resolveTieredPrice(price, tieredprice, totalQuantity);
	    				}

	    				let subtotal = price * quantity;
	    				subtotal = parseFloat(subtotal.toFixed(b2bking_display_settings.woo_price_decimals));
	    				$(textinput).parent().find('.b2bking_bulkorder_form_container_content_line_subtotal').attr('data-value', subtotal);

	    				if (parseInt(b2bking_display_settings.accountingsubtotals) === 1){
	    					const subtotalElement = $(textinput).parent().find('.b2bking_bulkorder_form_container_content_line_subtotal')[0];
	    					if (subtotalElement){
	    						b2bking_format_price_via_ajax(subtotal, function(response){
	    							subtotalElement.innerHTML = response;
	    						}, 'line_subtotal_' + productID, subtotalElement);
	    					}
	    				} else {
	    					$(textinput).parent().find('.b2bking_bulkorder_form_container_content_line_subtotal').text(b2bking_display_settings.currency_symbol+subtotal.toFixed(b2bking_display_settings.woo_price_decimals));
	    				}

			    	} else {
			    		if (parseInt(b2bking_display_settings.accountingsubtotals) === 1){
			    			const subtotalElement = $(textinput).parent().find('.b2bking_bulkorder_form_container_content_line_subtotal')[0];
			    			if (subtotalElement){
			    				b2bking_format_price_via_ajax(0, function(response){
			    					subtotalElement.innerHTML = response;
			    				}, 'line_subtotal_' + productID, subtotalElement);
			    			}
			    		} else {
			    			$(textinput).parent().find('.b2bking_bulkorder_form_container_content_line_subtotal').text(b2bking_display_settings.currency_symbol+0);
			    		}
			    	}
			    } else {
			    	if (isIndigo === undefined){
				    	if ($(textinput).val() === ''){
				    		if (parseInt(b2bking_display_settings.accountingsubtotals) === 1){
				    			// Get productID from class list for empty input case
				    			const classList = $(textinput).attr('class').split(/\s+/);
				    			let emptyProductID = 'unknown';
				    			$.each(classList, function(index, item) {
				    				if (item.includes('b2bking_selected_product_id_')) {
				    					emptyProductID = item.split('_')[4];
				    					return false;
				    				}
				    			});
				    			const subtotalElement = $(textinput).parent().find('.b2bking_bulkorder_form_container_content_line_subtotal')[0];
				    			if (subtotalElement){
				    				b2bking_format_price_via_ajax(0, function(response){
				    					subtotalElement.innerHTML = response;
				    				}, 'line_subtotal_' + emptyProductID, subtotalElement);
				    			}
				    		} else {
				    			$(textinput).parent().find('.b2bking_bulkorder_form_container_content_line_subtotal').text(b2bking_display_settings.currency_symbol+0);
				    		}
				    	}
				    }
			    }
			});

			const bulkOrderProductFields = currentBulkOrderForm
				? currentBulkOrderForm.querySelectorAll('.b2bking_bulkorder_form_container_content_line_product')
				: document.querySelectorAll('.b2bking_bulkorder_form_container_content_line_product');
			bulkOrderProductFields.forEach(function(textinput) {
				let textinputparent = $(textinput).parent();

				const classList = $(textinput).attr('class').split(/\s+/);
				$.each(classList, function(index, item) {
					// foreach line if it has selected class, get selected product ID 
				    if (item.includes('b2bking_selected_product_id_')) {
				    	let productID = item.split('_')[4];
				    	let quantity = window.B2bkingTieredPricingUtils.parseQuantity($(textinput).parent().find('.b2bking_bulkorder_form_container_content_line_qty').val(), 0);
				    	if (quantity > 0){
		    				let index = productID + 'B2BKINGPRICE';
		    				let price = parseFloat(prices[index]);

		    				// find if there's tiered pricing
		    				let indexTiers = productID + 'B2BTIERPRICE';

		    				let tieredprice = pricetiers[indexTiers];

		    				// if have tiered price
		    				if (typeof tieredprice === 'string' && tieredprice.trim() !== '' && tieredprice.trim() !== '0'){
		    					// get total quantity (form + cart)
		    					let totalQuantity = window.B2bkingTieredPricingUtils.parseQuantity(quantity, 0);
		    					if (b2bking_display_settings.cart_quantities[productID] !== undefined){
		    						const cartQuantity = window.B2bkingTieredPricingUtils.parseQuantity(b2bking_display_settings.cart_quantities[productID], 0);
		    						totalQuantity = window.B2bkingTieredPricingUtils.sumQuantities(totalQuantity, cartQuantity);
		    					}

		    					const totalCartQuantity = window.B2bkingTieredPricingUtils.parseQuantity(b2bking_display_settings.cart_quantities_cartqty, 0);
		    					if (totalCartQuantity !== 0){
		    						totalQuantity = window.B2bkingTieredPricingUtils.sumQuantities(totalQuantity, totalCartQuantity);
		    					}

		    					// Include other variations of the same product in the tier threshold.
		    					const sumupvarqty = get_sumupvar_qty_other_elements(textinputparent);
		    					totalQuantity = window.B2bkingTieredPricingUtils.sumQuantities(totalQuantity, sumupvarqty);
		    					price = window.B2bkingTieredPricingUtils.resolveTieredPrice(price, tieredprice, totalQuantity);
		    				}


		    				let subtotal = price * quantity;

		    				subtotal = parseFloat(subtotal.toFixed(b2bking_display_settings.woo_price_decimals));

		    				total = total + subtotal;
		    				total = parseFloat(total.toFixed(b2bking_display_settings.woo_price_decimals));

		    				if (line_has_sumup_variations(textinputparent[0])){

			    				$(textinput).parent().find('.b2bking_bulkorder_form_container_content_line_subtotal').attr('data-value', subtotal);

			    				if (parseInt(b2bking_display_settings.accountingsubtotals) === 1){
			    					const subtotalElement = $(textinput).parent().find('.b2bking_bulkorder_form_container_content_line_subtotal')[0];
			    					if (subtotalElement){
			    						b2bking_format_price_via_ajax(subtotal, function(response){
			    							subtotalElement.innerHTML = response;
			    						}, 'line_subtotal_' + productID, subtotalElement);
			    					}
			    				} else {
			    					$(textinput).parent().find('.b2bking_bulkorder_form_container_content_line_subtotal').text(b2bking_display_settings.currency_symbol+subtotal.toFixed(b2bking_display_settings.woo_price_decimals));
			    				}
			    			}
				    	}
				    }
				});

			});


			if (parseInt(b2bking_display_settings.accountingsubtotals) === 1){
				const bottomTotalElement = currentBulkOrderForm
					? currentBulkOrderForm.querySelector('.b2bking_bulkorder_form_container_bottom_total .woocommerce-Price-amount')
					: document.querySelector('.b2bking_bulkorder_form_container_bottom_total .woocommerce-Price-amount');

				if (bottomTotalElement){
					b2bking_format_price_via_ajax(total, function(response){
						bottomTotalElement.innerHTML = response;
					}, 'bottom_total', bottomTotalElement);
				}
			} else {
				const bottomTotalElement = currentBulkOrderForm
					? currentBulkOrderForm.querySelector('.b2bking_bulkorder_form_container_bottom_total .woocommerce-Price-amount')
					: null;
				if (bottomTotalElement){
					bottomTotalElement.textContent = b2bking_display_settings.currency_symbol+total;
				} else if (!currentBulkOrderForm){
					document.querySelectorAll('.b2bking_bulkorder_form_container_bottom_total .woocommerce-Price-amount').forEach(function(element) {
						element.textContent = b2bking_display_settings.currency_symbol+total;
					});
				}
			}

			$( document.body ).trigger( 'b2bking_calculate_orderform_end' );


		}

		// if this is indigo order form
		if (isIndigo !== undefined){
			// add "selected" style to list items
			// get pricing details that will allow to calculate subtotals
			document.querySelectorAll('.b2bking_bulkorder_form_container_content_line_product').forEach(function(textinput) {
				const inputValue = textinput.value.split(' (')[0];
				const datavar = {
		            action: 'b2bking_ajax_search', vat: b2bking_get_vat(),
		            security: b2bking_display_settings.security,
		            searchValue: inputValue,
		            searchType: 'purchaseListLoading',
		            dataType: 'json',
		            is_product: b2bking_display_settings.bulkorder_is_product,
		            nonadaptive: document.querySelector('.b2bking_bulkorder_form_container')?.classList.contains('nonadaptive') ? 1 : 0
		        };

				const requestBody = new URLSearchParams(datavar);

						fetch(b2bking_display_settings.ajaxurl, {
							method: 'POST',
							credentials: 'same-origin',
							headers: {'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'},
							body: requestBody.toString()
						})
						.then(function(response) {
							if (!response.ok) throw new Error('Purchase-list product data lookup failed with HTTP status ' + response.status);
							return response.text();
						})
						.then(function(response) {
					const results = response;
					if (results !== '"empty"'){
						let resultsObject = JSON.parse(results);
						Object.keys(resultsObject).forEach(function (index) {
							if (index.includes('B2BKINGPRICE')){
								prices[index] = resultsObject[index];
							} else if (index.includes('B2BTIERPRICE')){
								pricetiers[index] = resultsObject[index];
							} else if (index.includes('B2BKINGSTOCK')){
								stock[index] = resultsObject[index];
							} else if (index.includes('B2BKINGMIN')){
								min[index] = resultsObject[index];
							} else if (index.includes('B2BKINGMAX')){
								max[index] = resultsObject[index];
							} else if (index.includes('B2BKINGSTEP')){
								step[index] = resultsObject[index];
							} else if (index.includes('B2BKINGVAL')){
								val[index] = resultsObject[index];
							}
						});
					}
				
						})
						.catch(function(error) {
							console.warn('CodeMatrix B2B: purchase-list product data lookup failed.', error);
						});
				let productID = 0;
				const classList = Array.from(textinput.classList);
				classList.forEach(function(item) {
					if (item.includes('b2bking_selected_product_id_')) {
						productID = item.split('_')[4];
					}
				});

				// Set max stock on item
				if (stock[productID+'B2BKINGSTOCK'] !== null){
					const quantityField = textinput.parentElement.querySelector('.b2bking_bulkorder_form_container_content_line_qty');
							if (quantityField) {
								quantityField.setAttribute('max', stock[productID+'B2BKINGSTOCK']);
							}
				}

				currentline = textinput.parentElement;
				if (parseInt(b2bking_display_settings.quotes_enabled) !== 1){
					calculateBulkOrderTotals();
				}
				
			});

			// Plus/minus controls use native DOM and preserve the input event contract.
			document.body.addEventListener('click', function(event){
				const plusButton = event.target.closest('.b2bking_cream_input_plus_button');
				const minusButton = event.target.closest('.b2bking_cream_input_minus_button');
				const stepButton = plusButton || minusButton;
				if (!stepButton) return;

				const quantityInput = stepButton.parentElement ? stepButton.parentElement.querySelector('input') : null;
				if (!quantityInput) return;

				if (plusButton){
					quantityInput.stepUp(1);
				} else {
					quantityInput.stepDown(1);
				}
				quantityInput.dispatchEvent(new Event('input', { bubbles: true }));
			});

			// add to cart button MULTIPLE addition
			document.body.addEventListener('click', function(event){
				if (!event.target.closest('#b2bking_cream_add_selected.active')) return;
				const eventButton = event.target.closest('#b2bking_cream_add_selected.active');
				if (eventButton.dataset.requestPending === '1') return;
				const bulkOrderContainer = eventButton.closest('.b2bking_bulkorder_container_final');
				const bulkOrderScope = bulkOrderContainer || document;
				const selectedCartIcon = bulkOrderScope.querySelector('.b2bking_cream_add_selected_cart_icon');
				const selectedLoaderIcon = bulkOrderScope.querySelector('.b2bking_cream_add_selected_loader_icon');

				const multiple_add = [];
				const multiple_productids = [];
				let stop_general = false;

				$(bulkOrderScope).find('.b2bking_cream_select_checkbox').each(function (index) {
					if(jQuery(this).prop('checked')){
						const button = $(this).parent().parent().parent().find('.b2bking_bulkorder_cream_add');
						if ($(button).hasClass('b2bking_none_in_stock')){
							return true; // equivalent to continue to skip to next item;
						}

						// cancel if not valid quantity
						if (!$(button).parent().parent().find('.b2bking_bulkorder_form_container_content_line_qty')[0].checkValidity()){
							$(button).parent().parent().find('.b2bking_bulkorder_form_container_content_line_qty')[0].reportValidity();
							return;
						}

						// check thabuttont there are no empty (choose an X) attributes, if there are, trigger validation
						let stop = false;
						jQuery(button).parent().parent().parent().find('select').each(function (index) {
							if (!jQuery(this)[0].checkValidity()){
								// check parent value
								if (b2bking_display_settings.bulkorder_is_product === 'yes' && b2bking_display_settings.bulkorder_is_product_replace === 'replace'){
									let selectid = $(this).attr('id');
									let parentval = $('.variations #'+selectid).val();
									// if parent value is set
									if (parentval !== '' && parentval !== undefined){
										$(this).val(parentval);
									} else {
										// report validity on parent and stop function
										$('.variations #'+selectid).prop('required', true);
										$('.variations #'+selectid)[0].reportValidity();
										//$('.variations #'+selectid).prop('required', false);
										stop = true;
										stop_general = true;
									}
								} else {
									jQuery(this)[0].reportValidity();
									stop = true;
									stop_general = true;
								}
							}
						});
						if (stop){
							return;
						}

						let textinput = $(button).parent().parent().find('.b2bking_bulkorder_form_container_content_line_product');

						let classes = $(textinput).attr('class');
						let theme = '';
						if (classes === undefined){
							textinput = $(button).parent().parent().parent().find('.b2bking_bulkorder_form_container_content_line_product');
							classes = $(textinput).attr('class');
							theme = 'cream';
						}

						let productID = 0;
						const classList = classes.split(/\s+/);
						$.each(classList, function(index, item) {
							// foreach line if it has selected class, get selected product ID 
						    if (item.includes('b2bking_selected_product_id_')) {
						    	productID = item.split('_')[4];
						    }
						});

						let qty = $(button).parent().parent().find('.b2bking_bulkorder_form_container_content_line_qty').val();

            			multiple_add.push([button, qty, productID]);
            			multiple_productids.push(productID);
					}
				});

				if (stop_general){
					// Release the one-shot pagination waiter without advancing after invalid input.
					window.setTimeout(function(){
						$(document.body).trigger('b2bking_multiadded_item_cart', [{failed: true, sourceButton: eventButton}]);
					}, 0);
					return;
				}
				if (multiple_add.length === 0){
					// Auto-pagination may be waiting for the multi-add completion event.
					window.setTimeout(function(){
						$(document.body).trigger('b2bking_multiadded_item_cart', [{sourceButton: eventButton}]);
					}, 0);
					return;
				}

				eventButton.dataset.requestPending = '1';

			//	if (parseInt(b2bking_display_settings.b2bking_orderform_skip_stock_search) === 0){
				// not yet supported to skip

					// loader
					if (selectedCartIcon) selectedCartIcon.classList.add('b2bking_invisible_img');
					if (selectedLoaderIcon) selectedLoaderIcon.classList.remove('b2bking_invisible_img');

					// run ajax request to get quantities addable
					const datavar = {
			            action: 'b2bking_get_stock_quantity_addable_multiple',
			            security: b2bking_display_settings.security,
			            products: multiple_productids,
			        };
			        fetch(b2bking_display_settings.ajaxurl, {
					method: 'POST',
					credentials: 'same-origin',
					headers: {'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'},
					body: $.param(datavar),
				})
				.then(function(fetchResponse){
					if (!fetchResponse.ok) throw new Error('HTTP ' + fetchResponse.status);
					return fetchResponse.json();
				})
				.then(function(response){
			        	const quantities_addable = response && response.data;
			        	if (!quantities_addable || typeof quantities_addable !== 'object' || Array.isArray(quantities_addable)){
			        		throw new Error('Bulk-order stock lookup returned an invalid quantity map.');
			        	}
			        	const additions = [];
			        	multiple_add.forEach(function(pair) {
			        	    const button = pair[0];
			        	    const qty = pair[1];
			        	    const productID = pair[2];
			        	    if (!Object.prototype.hasOwnProperty.call(quantities_addable, productID)){
			        		throw new Error('Bulk-order stock lookup omitted product ' + productID + '.');
			        	    }
			        	    const qtyaddable = Number(quantities_addable[productID]);
			        	    if (!Number.isFinite(qtyaddable)){
			        		throw new Error('Bulk-order stock lookup returned an invalid quantity for product ' + productID + '.');
			        	    }

			        	    // Call your function or perform other operations
			        	    const multiple_param = 'yes';
			        	    const addition = stock_order_form_add(qtyaddable, button, qty, productID, multiple_param);
			        	    if (addition){
			        		additions.push(addition);
			        	    }
			        	});
			        	if (additions.length === 0){
			        		if (eventButton.isConnected) delete eventButton.dataset.requestPending;
			        		if (selectedCartIcon) selectedCartIcon.classList.remove('b2bking_invisible_img');
			        		if (selectedLoaderIcon) selectedLoaderIcon.classList.add('b2bking_invisible_img');
			        		$(document.body).trigger('b2bking_multiadded_item_cart', [{sourceButton: eventButton}]);
			        		return;
			        	}
			        	orderformaddmultiple(additions, eventButton);
			        })
			        .catch(function(error) {
			        	console.warn('CodeMatrix B2B: bulk-order stock lookup failed.', error);
			        	if (eventButton.isConnected) delete eventButton.dataset.requestPending;
			        	$(document.body).trigger('b2bking_multiadded_item_cart', [{failed: true, sourceButton: eventButton}]);
			        	if (selectedCartIcon) selectedCartIcon.classList.remove('b2bking_invisible_img');
			        	if (selectedLoaderIcon) selectedLoaderIcon.classList.add('b2bking_invisible_img');
			        });


			//	} else {
					//stock_order_form_add(qtyaddable, thisbutton, qty, productID);
			//	}

			});

			function orderformaddmultiple(additions, addSelectedButton){
				const addSelectedContainer = addSelectedButton
					? addSelectedButton.closest('.b2bking_bulkorder_container_final')
					: null;
				const addSelectedScope = addSelectedContainer || document;
				const selectedCartIcon = addSelectedScope.querySelector('.b2bking_cream_add_selected_cart_icon');
				const selectedLoaderIcon = addSelectedScope.querySelector('.b2bking_cream_add_selected_loader_icon');

				const datavar = {
		            action: 'b2bking_bulkorder_add_multiple',
		            security: b2bking_display_settings.security,
		            additions: JSON.stringify(additions),
		        };

				const requestBody = new URLSearchParams(datavar);

				fetch(b2bking_display_settings.ajaxurl, {
					method: 'POST',
					credentials: 'same-origin',
					headers: {
						'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'
					},
					body: requestBody.toString()
				})
				.then(function(response) {
					if (!response.ok) {
						throw new Error('Adding multiple products failed with HTTP status ' + response.status);
					}
					return response.text();
				})
				.then(function(response) {

					const subtotal = response;
					additions.forEach(function(pair) {

						const thisbutton = pair.thisbutton;
						const buttonElement = thisbutton && thisbutton[0] ? thisbutton[0] : thisbutton;
						const qtyaddable = pair.qtyaddable;
						const qty = pair.productqty;

						if (!buttonElement) {
							return;
						}

						buttonElement.classList.remove('b2bking_low_in_stock', 'b2bking_none_in_stock');

						// update product qty icon
						const productRow = buttonElement.parentElement.parentElement.parentElement;
						const productQuantityIcon = productRow.querySelector('.b2bking_cream_product_nr_icon');
						let currentqty = parseInt(productQuantityIcon ? productQuantityIcon.textContent : '', 10);
						let newqty = parseInt(qty, 10)+currentqty;
						if (parseInt(b2bking_display_settings.force_step_1, 10) !== 1){
							currentqty = parseFloat(productQuantityIcon ? productQuantityIcon.textContent : '');
							newqty = parseFloat(qty)+currentqty;
							newqty = newqty.toFixed(b2bking_display_settings.woo_price_decimals);
						}

						if (productQuantityIcon) {
							productQuantityIcon.textContent = newqty;
							productQuantityIcon.classList.remove('b2bking_cream_product_nr_icon_hidden');
						}

						if (b2bking_display_settings.cream_form_cart_button === 'cart'){
							const creamCartQuantityElement = document.querySelector('.b2bking_cream_cart_button_items_qty');
							const cartQuantityElements = document.querySelectorAll('.b2bking_cream_cart_button_items_qty');
							let currentqtycorner = parseInt(creamCartQuantityElement ? creamCartQuantityElement.textContent : '', 10);
							let newcurrentqtycorner = parseInt(qty)+currentqtycorner;
							if (parseInt(b2bking_display_settings.force_step_1) !== 1){
								currentqtycorner = parseFloat(creamCartQuantityElement ? creamCartQuantityElement.textContent : '');
								newcurrentqtycorner = parseFloat(qty)+currentqtycorner;
								newcurrentqtycorner = newcurrentqtycorner.toFixed(b2bking_display_settings.woo_price_decimals);
							}

							document.querySelectorAll('.b2bking_cream_cart_button_price').forEach(function (priceElement) {
								priceElement.innerHTML = subtotal;
							});
							cartQuantityElements.forEach(function (quantityElement) {
								quantityElement.textContent = newcurrentqtycorner;
							});
							document.querySelectorAll('.b2bking_orderform_cart').forEach(function (cartElement) {
								cartElement.classList.remove('b2bking_orderform_cart_inactive');
							});
						}

						if (b2bking_display_settings.cream_form_cart_button === 'carticon'){
							let currentqtycorner = parseInt(get_cream_cart_icon_count(addSelectedScope), 10);
							let newcurrentqtycorner = parseInt(qty, 10)+currentqtycorner;
							if (parseInt(b2bking_display_settings.force_step_1) !== 1){
								currentqtycorner = get_cream_cart_icon_count(addSelectedScope);
								newcurrentqtycorner = parseFloat(qty)+currentqtycorner;
								newcurrentqtycorner = newcurrentqtycorner.toFixed(b2bking_display_settings.woo_price_decimals);
							}

							set_cream_cart_icon_count(newcurrentqtycorner);
							document.querySelectorAll('.b2bking_orderform_carticon').forEach(function (cartIconElement) {
								cartIconElement.classList.remove('b2bking_orderform_carticon_inactive');
							});
						}

						if (b2bking_display_settings.cream_form_cart_button === 'checkout'){
							document.querySelectorAll('.b2bking_orderform_checkout').forEach(function (checkoutElement) {
								checkoutElement.classList.remove('b2bking_orderform_checkout_inactive');
							});
						}

						const newqtyaddable = qtyaddable-qty;
				
						if (newqtyaddable > 0){
							// set button to 'Add more'
							buttonElement.innerHTML = b2bking_display_settings.add_more_indigo;
							buttonElement.classList.add('b2bking_add_more_button');

							// if quantity left is lower than the quantity set in qty, lower qty to the qty left
							const buttonRow = buttonElement.parentElement && buttonElement.parentElement.parentElement;
							const quantityInput = buttonRow ? buttonRow.querySelector('.b2bking_bulkorder_form_container_content_line_qty') : null;
							if (newqtyaddable < qty && quantityInput){
								quantityInput.value = newqtyaddable;
							}
						} else {
							// 0 left in stock, permanently grey button
							buttonElement.classList.add('b2bking_none_in_stock');
							buttonElement.innerHTML = '0 ' + b2bking_display_settings.left_in_stock;
							const buttonRow = buttonElement.parentElement && buttonElement.parentElement.parentElement;
							const quantityInput = buttonRow ? buttonRow.querySelector('.b2bking_bulkorder_form_container_content_line_qty') : null;
							if (quantityInput) {
								quantityInput.value = 0;
								quantityInput.setAttribute('max', 0);
							}

						}
					});

					$( document.body ).trigger( 'b2bking_added_item_cart' );
					$( document.body ).trigger( 'b2bking_multiadded_item_cart', [{sourceButton: addSelectedButton}] );

					// Refresh cart fragments
					$( document.body ).trigger( 'wc_fragment_refresh' );

					if (parseInt(b2bking_display_settings.added_cart_event) === 1){
						jQuery(document.body).trigger('added_to_cart');
					}


					// deselect checkboxes
					addSelectedScope.querySelectorAll('.b2bking_cream_select_checkbox').forEach(function (checkbox) {
						if (!checkbox.checked) return;
						checkbox.checked = false;
						checkbox.dispatchEvent(new Event('input', {bubbles:true}));
					});

					// clear multi add button loader
					if (addSelectedButton && addSelectedButton.isConnected) delete addSelectedButton.dataset.requestPending;
					if (selectedCartIcon) selectedCartIcon.classList.remove('b2bking_invisible_img');
					if (selectedLoaderIcon) selectedLoaderIcon.classList.add('b2bking_invisible_img');
					
					// show viewcart button
					const viewCartButton = addSelectedScope.querySelector('#b2bking_cream_view_cart');
					if (viewCartButton) viewCartButton.classList.remove('hidden');
					addSelectedScope.querySelectorAll('.b2bking_cream_view_cart_price').forEach(function (priceElement) {
						priceElement.innerHTML = subtotal;
					});

				})
				.catch(function(error) {
					console.warn('CodeMatrix B2B: adding multiple products failed.', error);
					if (addSelectedButton && addSelectedButton.isConnected) delete addSelectedButton.dataset.requestPending;
					$(document.body).trigger('b2bking_multiadded_item_cart', [{failed: true, sourceButton: addSelectedButton}]);
					if (selectedCartIcon) selectedCartIcon.classList.remove('b2bking_invisible_img');
					if (selectedLoaderIcon) selectedLoaderIcon.classList.add('b2bking_invisible_img');
				});

			}

			// add to cart button
			document.body.addEventListener('click', function(event){
				const eventButton = event.target.closest('.b2bking_bulkorder_indigo_add');
				if (!eventButton || eventButton.dataset.requestPending === '1') return;
				const currentTarget = eventButton;
				(function(){
				const legacyButtonContext = currentTarget;

				// if configure button
				if ($(this).hasClass('configure')){
					// open product in new tab
					let link = $(this).parent().parent().parent().find('.b2bking_bulkorder_indigo_product_container a').attr('href');
					window.open(link,'_blank');
					return;
				}

				// cancel add to cart function if this is view options button
				if ($(this).hasClass('b2bking_cream_view_options_button')){
					return;
				}
				if ($(this).hasClass('b2bking_none_in_stock')){
					return;
				}

				// cancel if qty = 0
				if (parseFloat($(this).parent().parent().find('.b2bking_bulkorder_form_container_content_line_qty').val()) === 0){
					return;
				}

				// cancel if not valid quantity
				if (!$(this).parent().parent().find('.b2bking_bulkorder_form_container_content_line_qty')[0].checkValidity()){
					$(this).parent().parent().find('.b2bking_bulkorder_form_container_content_line_qty')[0].reportValidity();
					return;
				}

				// check that there are no empty (choose an X) attributes, if there are, trigger validation
				let stop = false;
				jQuery(this).parent().parent().parent().find('select').each(function (index) {
					if (!jQuery(this)[0].checkValidity()){
						jQuery(this)[0].reportValidity();
						stop = true;
					}
				});
				if (stop){
					return;
				}


				// loader icon
				// if does not have none_in_stock class
				eventButton.dataset.requestPending = '1';
				let thisbutton = $(this);
				const previousButtonContent = thisbutton.html();

				if (!$(this).hasClass('b2bking_none_in_stock')){
					$(this).html('<img class="b2bking_loader_icon_button_indigo" src="'+b2bking_display_settings.loadertransparenturl+'">');
				}

				let textinput = $(this).parent().parent().find('.b2bking_bulkorder_form_container_content_line_product');

				let classes = $(textinput).attr('class');
				let theme = '';
				if (classes === undefined){
					textinput = $(this).parent().parent().parent().find('.b2bking_bulkorder_form_container_content_line_product');
					classes = $(textinput).attr('class');
					theme = 'cream';
				}

				let productID = 0;
				const classList = classes.split(/\s+/);
				$.each(classList, function(index, item) {
					// foreach line if it has selected class, get selected product ID 
				    if (item.includes('b2bking_selected_product_id_')) {
				    	productID = item.split('_')[4];
				    }
				});

				let qty = $(this).parent().parent().find('.b2bking_bulkorder_form_container_content_line_qty').val();

				// run stock quantity addable check			
				const datavar = {
		            action: 'b2bking_get_stock_quantity_addable',
		            security: b2bking_display_settings.security,
		            id: productID,
		        };

		        let qtyaddable = 9999999;

		        // check stock first
		        if (parseInt(b2bking_display_settings.b2bking_orderform_skip_stock_search) === 0){
		        	const requestBody = new URLSearchParams(datavar);

		        	fetch(b2bking_display_settings.ajaxurl, {
		        		method: 'POST',
		        		credentials: 'same-origin',
		        		headers: {
		        			'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'
		        		},
		        		body: requestBody.toString()
		        	})
		        	.then(function(response) {
		        		if (!response.ok) {
		        			throw new Error('Stock availability check failed with HTTP status ' + response.status);
		        		}
		        		return response.text();
		        	})
		        	.then(function(response) {
		        		qtyaddable = parseInt(response, 10);
		        		stock_order_form_add(qtyaddable, thisbutton, qty, productID);
		        	})
		        	.catch(function(error) {
		        		console.warn('CodeMatrix B2B: stock availability check failed.', error);
		        		if (eventButton.isConnected) {
		        			thisbutton.html(previousButtonContent);
		        			delete eventButton.dataset.requestPending;
		        		}
		        	});
		        } else {
		        	stock_order_form_add(qtyaddable, thisbutton, qty, productID);
		        }
				
				}).call(eventButton);
			});

			function stock_order_form_add(qtyaddable, thisbutton, qty, productID, multiple = 'no'){
				// if quantity addable is higher (or equal) than quantity requested, proceed
				if (qtyaddable === 9875678){ // number represents is sold individually, already in cart
					if (multiple === 'no' && thisbutton[0] && thisbutton[0].isConnected) delete thisbutton[0].dataset.requestPending;
					$(thisbutton).addClass('b2bking_none_in_stock');
					$(thisbutton).html(b2bking_display_settings.already_in_cart);
					$(thisbutton).parent().parent().find('.b2bking_bulkorder_form_container_content_line_qty').val(0);
					$(thisbutton).parent().parent().find('.b2bking_bulkorder_form_container_content_line_qty').attr('max', 0);

				} else if (qtyaddable >= qty && qty !== 0){
					const datavar = {
			            action: 'b2bking_bulkorder_add_cart_item',
			            security: b2bking_display_settings.security,
			            productid: productID,
			            productqty: qty,
			        };
			        const attributes = [];
			        jQuery('.variation_'+productID).each(function (index) {
			        	attributes.push($(this).attr('id')+'='+$(this).val());
			        });
			        datavar.attributes = attributes;

			        // custom data for custom integrations/ custom fields etc
			        const customdata = [];
			        jQuery('.customdata_'+productID).each(function (index) {
			        	customdata.push($(this).val());
			        });
			        datavar.customdata = customdata;


			        if (multiple === 'no'){
			        	orderformadd(datavar, thisbutton, qty, qtyaddable);
			        } else {
			        	datavar.qtyaddable = qtyaddable;
			        	datavar.thisbutton = thisbutton;
			        	return datavar;
			        }
				
				} else if (qtyaddable === 0){
					if (multiple === 'no' && thisbutton[0] && thisbutton[0].isConnected) delete thisbutton[0].dataset.requestPending;
					// 0 left in stock, permanently grey button
					$(thisbutton).addClass('b2bking_none_in_stock');

					$(thisbutton).html('0 ' + b2bking_display_settings.left_in_stock);
					$(thisbutton).parent().parent().find('.b2bking_bulkorder_form_container_content_line_qty').val(0);
					$(thisbutton).parent().parent().find('.b2bking_bulkorder_form_container_content_line_qty').attr('max', 0);


				} else {
					if (multiple === 'no' && thisbutton[0] && thisbutton[0].isConnected) delete thisbutton[0].dataset.requestPending;
					// x left in stock, temporarily grey button
					$(thisbutton).html(b2bking_display_settings.left_in_stock_low_left + qtyaddable + b2bking_display_settings.left_in_stock_low_right);
					$(thisbutton).addClass('b2bking_low_in_stock');
					// set qty of the item to the qty left
					$(thisbutton).parent().parent().find('.b2bking_bulkorder_form_container_content_line_qty').val(qtyaddable);

					// restore button to default
					setTimeout(function(){
						$(thisbutton).removeClass('b2bking_low_in_stock');
						$(thisbutton).html(b2bking_display_settings.add_to_cart);
					}, 2500);

				}
			}
				

			function orderformadd(datavar, thisbutton, qty, qtyaddable){
				const buttonElement = thisbutton && thisbutton[0] ? thisbutton[0] : thisbutton;

				if (addCartClear === 'yes'){
					addCartClear = 'no';
					const requestBody = new URLSearchParams();
						Object.keys(datavar).forEach(function(key) {
							const value = datavar[key];
							if (Array.isArray(value)) {
								value.forEach(function(item) {
									requestBody.append(key + '[]', item);
								});
							} else if (value !== undefined && value !== null) {
								requestBody.append(key, value);
							}
						});

						fetch(b2bking_display_settings.ajaxurl, {
							method: 'POST',
							credentials: 'same-origin',
							headers: {'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'},
							body: requestBody.toString()
						})
						.then(function(response) {
							if (!response.ok) throw new Error('Order-form add to cart failed with HTTP status ' + response.status);
							return response.text();
						})
						.then(function(response) {

						let subtotal = response;
						jQuery('.b2bking_cream_view_cart_price').html(subtotal);

						// deselect item for multiselect
						const checkbox = $(thisbutton).parent().parent().parent().find('.b2bking_cream_select_checkbox')[0];
						if (checkbox){
							checkbox.checked = false;
							checkbox.dispatchEvent(new Event('input', {bubbles:true}));
						}

						$(thisbutton).removeClass('b2bking_low_in_stock');
						$(thisbutton).removeClass('b2bking_none_in_stock');

						// Refresh cart fragments
						$( document.body ).trigger( 'wc_fragment_refresh' );
						if (parseInt(b2bking_display_settings.added_cart_event) === 1){
							jQuery(document.body).trigger('added_to_cart');
						}

						// update product qty icon
						let currentqty = parseInt($(thisbutton).parent().parent().parent().find('.b2bking_cream_product_nr_icon').text());
						let newqty = parseInt(qty)+currentqty;
						if (parseInt(b2bking_display_settings.force_step_1) !== 1){
							currentqty = parseFloat($(thisbutton).parent().parent().parent().find('.b2bking_cream_product_nr_icon').text());
							newqty = parseFloat(qty)+currentqty;
							newqty = newqty.toFixed(b2bking_display_settings.woo_price_decimals);

						}
						$(thisbutton).parent().parent().parent().find('.b2bking_cream_product_nr_icon').text(newqty);
						$(thisbutton).parent().parent().parent().find('.b2bking_cream_product_nr_icon').removeClass('b2bking_cream_product_nr_icon_hidden');

						if (b2bking_display_settings.cream_form_cart_button === 'cart'){
							let currentqtycorner = parseInt($('.b2bking_cream_cart_button_items_qty').text());
							let newcurrentqtycorner = parseInt(qty)+currentqtycorner;
							if (parseInt(b2bking_display_settings.force_step_1) !== 1){
								currentqtycorner = parseFloat($('.b2bking_cream_cart_button_items_qty').text());
								newcurrentqtycorner = parseFloat(qty)+currentqtycorner;
								newcurrentqtycorner = newcurrentqtycorner.toFixed(b2bking_display_settings.woo_price_decimals);
							}

							document.querySelectorAll('.b2bking_cream_cart_button_price').forEach(function (priceElement) {
								priceElement.innerHTML = subtotal;
							});
							cartQuantityElements.forEach(function (quantityElement) {
								quantityElement.textContent = newcurrentqtycorner;
							});
							document.querySelectorAll('.b2bking_orderform_cart').forEach(function (cartElement) {
								cartElement.classList.remove('b2bking_orderform_cart_inactive');
							});
						}

						if (b2bking_display_settings.cream_form_cart_button === 'carticon'){
							const creamBulkOrderScope = buttonElement
								? buttonElement.closest('.b2bking_bulkorder_container_final')
								: null;
							let currentqtycorner = parseInt(get_cream_cart_icon_count(creamBulkOrderScope), 10);
							let newcurrentqtycorner = parseInt(qty, 10)+currentqtycorner;
							if (parseInt(b2bking_display_settings.force_step_1) !== 1){
								currentqtycorner = get_cream_cart_icon_count(creamBulkOrderScope);
								newcurrentqtycorner = parseFloat(qty)+currentqtycorner;
								newcurrentqtycorner = newcurrentqtycorner.toFixed(b2bking_display_settings.woo_price_decimals);
							}

							set_cream_cart_icon_count(newcurrentqtycorner);
							refresh_cream_cart_icon_count();
							document.querySelectorAll('.b2bking_orderform_cart').forEach(function (cartElement) {
								cartElement.classList.remove('b2bking_orderform_cart_inactive');
							});
							document.querySelectorAll('.b2bking_orderform_carticon').forEach(function (cartIconElement) {
								cartIconElement.classList.remove('b2bking_orderform_carticon_inactive');
							});
						}

						if (b2bking_display_settings.cream_form_cart_button === 'checkout'){
							$('.b2bking_orderform_checkout').removeClass('b2bking_orderform_checkout_inactive');
						}

						let newqtyaddable = qtyaddable-qty;
				
						if (newqtyaddable > 0){
							// set button to 'Add more'
							$(thisbutton).html(b2bking_display_settings.add_more_indigo);
							$(thisbutton).addClass('b2bking_add_more_button');

							// if quantity left is lower than the quantity set in qty, lower qty to the qty left
							if (newqtyaddable < qty){
								$(thisbutton).parent().parent().find('.b2bking_bulkorder_form_container_content_line_qty').val(newqtyaddable);
							}
						} else {
							// 0 left in stock, permanently grey button
							$(thisbutton).addClass('b2bking_none_in_stock');
							$(thisbutton).html('0 ' + b2bking_display_settings.left_in_stock);
							$(thisbutton).parent().parent().find('.b2bking_bulkorder_form_container_content_line_qty').val(0);
							$(thisbutton).parent().parent().find('.b2bking_bulkorder_form_container_content_line_qty').attr('max', 0);

						}

						$( document.body ).trigger( 'b2bking_added_item_cart' );


						setTimeout(function(){
							addCartClear = 'yes';
							if (thisbutton[0] && thisbutton[0].isConnected) delete thisbutton[0].dataset.requestPending;		

						}, 500);						
					
						})
						.catch(function(error) {
							console.warn('CodeMatrix B2B: order-form add to cart failed.', error);
							if (thisbutton[0] && thisbutton[0].isConnected) delete thisbutton[0].dataset.requestPending;
							addCartClear = 'yes';
							$(thisbutton).html(b2bking_display_settings.add_to_cart);
						});

				} else {
					setTimeout(function(){
						orderformadd(datavar, thisbutton, qty, qtyaddable);
					}, 100);
				}
			}


			// cream order form go cart

			document.body.addEventListener('click', function(event){
				const currentTarget = event.target.closest('.b2bking_orderform_cart');
				if (!currentTarget) return;

if (!currentTarget.classList.contains('b2bking_orderform_cart_inactive')) {
					window.location = b2bking_display_settings.carturl;
				}
			});

			document.body.addEventListener('click', function(event){
				const currentTarget = event.target.closest('.b2bking_orderform_carticon');
				if (!currentTarget) return;

if (!currentTarget.classList.contains('b2bking_orderform_carticon_inactive')) {
					window.location = b2bking_display_settings.carturl;
				}
			});

			document.body.addEventListener('click', function(event){
				const currentTarget = event.target.closest('.b2bking_orderform_checkout');
				if (!currentTarget) return;

if (!currentTarget.classList.contains('b2bking_orderform_checkout_inactive')) {
					window.location = b2bking_display_settings.checkouturl;
				}

			});


			// search indigo form
			document.body.addEventListener('input', function(event){
				const classicSearchField = event.target.closest('.b2bking_bulkorder_search_text_indigo:not(.b2bking_bulkorder_search_text_cream)');
				if (!classicSearchField) return;

								const searchFieldParent = classicSearchField.parentElement;
				const searchFieldGrandparent = searchFieldParent ? searchFieldParent.parentElement : null;
				const mainthisparent = searchFieldGrandparent ? searchFieldGrandparent.parentElement : null;
				const searchToken = b2bking_begin_bulkorder_search(classicSearchField);
				const searchValue = String(classicSearchField.value || '');

				if (mainthisparent){ // min x chars

		        	// show loader
		        	const indigoContent = mainthisparent.querySelector('.b2bking_bulkorder_form_container_content_indigo');
				if (indigoContent){
					indigoContent.innerHTML = '<div class="b2bking_loader_indigo_content"><img class="b2bking_loader_icon_button_indigo" src="'+b2bking_display_settings.loadertransparenturl+'"></div>';
				}


		        	// set timer for 600ms before loading the ajax search (resource consuming)
		        	b2bking_schedule_bulkorder_search(classicSearchField, mainthisparent, searchToken, searchValue, 400, function(){

		        		// if in the last 2 seconds there's been no new searches or input
		        		if (b2bking_is_current_bulkorder_search(classicSearchField, mainthisparent, searchToken, searchValue)){

		        			const excludeField = mainthisparent.querySelector('.b2bking_bulkorder_exclude');
					const excludeval = excludeField ? excludeField.value : undefined;
		        			const productListField = mainthisparent.querySelector('.b2bking_bulkorder_product_list');
					const productlistval = productListField ? productListField.value : undefined;
		        			const tagField = mainthisparent.querySelector('.b2bking_bulkorder_tag');
					const tagval = tagField ? tagField.value : undefined;

		        			const categoryField = mainthisparent.querySelector('.b2bking_bulkorder_category');
					const categoryval = categoryField ? categoryField.value : undefined;
		        			const sortByField = mainthisparent.querySelector('.b2bking_bulkorder_sortby');
					const sortby = sortByField ? sortByField.value : undefined;
		        			const inStockField = mainthisparent.querySelector('.b2bking_bulkorder_instock');
					const instock = inStockField ? inStockField.value : undefined;


		        			const bulkOrderContainer = document.querySelector('.b2bking_bulkorder_form_container');
					const nonadaptive = bulkOrderContainer && bulkOrderContainer.classList.contains('nonadaptive') ? 1 : 0;
					const purchaseListIdField = document.getElementById('purchase_list_id');
					const datavar = {
					            action: 'b2bking_ajax_search', vat: b2bking_get_vat(),
					            security: b2bking_display_settings.security,
					            searchValue: searchValue,
					            dataType: 'json',
					            theme: 'indigo',
					            exclude: excludeval,
					            productlist: productlistval,
					            tag: tagval,
					            purchaselistid: purchaseListIdField ? purchaseListIdField.value : undefined,
					            sortby: sortby,
					            instock: instock,
					            category: categoryval,
					            is_product: b2bking_display_settings.bulkorder_is_product,
					            nonadaptive: nonadaptive

					        };

							const requestBody = new URLSearchParams(datavar);

						fetch(b2bking_display_settings.ajaxurl, {
							method: 'POST',
							credentials: 'same-origin',
							headers: {'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'},
							body: requestBody.toString()
						})
						.then(function(response) {
							if (!response.ok) throw new Error('Indigo bulk-order product search failed with HTTP status ' + response.status);
							return response.text();
						})
						.then(function(response) {

								// 1. populate data for prices
								let display = '';
								let results = response;
								let html = '';
								if (b2bking_is_current_bulkorder_search(classicSearchField, mainthisparent, searchToken, searchValue)){
									if (parseInt(results) !== 1234){ // 1234 Integer for Empty
										const resultsObject = JSON.parse(results);
										Object.keys(resultsObject).forEach(function (index) {
											if (index.includes('B2BKINGPRICE')){
												prices[index] = resultsObject[index];
											} else if (index.includes('B2BTIERPRICE')){
												pricetiers[index] = resultsObject[index];
											} else if (index.includes('B2BKINGSTOCK')){
												stock[index] = resultsObject[index];
											} else if (index.includes('B2BKINGIMAGE')){
												images[index] = resultsObject[index];
											} else if (index.includes('B2BKINGURL')){
												urls[index] = resultsObject[index];
											} else if (index.includes('B2BKINGMIN')){
												min[index] = resultsObject[index];
											} else if (index.includes('B2BKINGMAX')){
												max[index] = resultsObject[index];
											} else if (index.includes('B2BKINGSTEP')){
												step[index] = resultsObject[index];
											} else if (index.includes('B2BKINGVAL')){
												val[index] = resultsObject[index];
											} else if (index.includes('HTML')){
												html = resultsObject[index];
											}									
										});

										// 2. show html and products
										if (indigoContent) indigoContent.innerHTML = html;

									} else {
										// no products found

										if (indigoContent) indigoContent.innerHTML = '<div class="b2bking_bulkorder_indigo_noproducts">'+b2bking_display_settings.no_products_found+'</div><div class="b2bking_bulkorder_form_container_bottom b2bking_bulkorder_form_container_bottom_indigo"></div>';

									}
									
									


								}
							
						})
						.catch(function(error) {
							if (b2bking_is_current_bulkorder_search(classicSearchField, mainthisparent, searchToken, searchValue)){
								console.warn('CodeMatrix B2B: indigo bulk-order product search failed.', error);
							}
						});

						}

					});
		        }
			});

			// cream multiselect checkbox
			document.addEventListener('input', function(event){
				if (!event.target.matches('.b2bking_bulkorder_form_container_content_line_qty_cream')) return;
				const quantityField = event.target;
				const bulkOrderContainer = quantityField.closest('.b2bking_bulkorder_container_final');
				const bulkOrderScope = bulkOrderContainer || document;
				const value = Number.parseFloat(quantityField.value);
				const quantityRow = quantityField.parentElement && quantityField.parentElement.parentElement
					? quantityField.parentElement.parentElement.parentElement
					: null;
				const selectCheckbox = quantityRow
					? quantityRow.querySelector('.b2bking_cream_select_checkbox')
					: null;
				if (selectCheckbox){
					selectCheckbox.checked = Number.isFinite(value) && value > 0;
					selectCheckbox.dispatchEvent(new Event('input', {bubbles:true}));
				}
				
				activate_multiselect(bulkOrderScope);

				// if current element is part of sum_up_variations, recalculate bulk order totals
				const quantityLine = quantityField.parentElement && quantityField.parentElement.parentElement
					? quantityField.parentElement.parentElement.parentElement
					: null;
				if (line_has_sumup_variations(quantityLine)){
					if (parseInt(b2bking_display_settings.quotes_enabled) !== 1){
						calculateBulkOrderTotals();
					}
				}

			});
			document.addEventListener('input', function(event){
				if (!event.target.matches('.b2bking_cream_select_checkbox')) return;
				const checkbox = event.target;
				const bulkOrderContainer = checkbox.closest('.b2bking_bulkorder_container_final');
				const bulkOrderScope = bulkOrderContainer || document;

				currentline = $(checkbox).parent().parent().parent();

				activate_multiselect(bulkOrderScope);

				// if current element is part of sum_up_variations, recalculate bulk order totals
				const checkboxLine = checkbox.parentElement && checkbox.parentElement.parentElement
					? checkbox.parentElement.parentElement.parentElement
					: null;
				if (line_has_sumup_variations(checkboxLine)){
					if (parseInt(b2bking_display_settings.quotes_enabled) !== 1){
						calculateBulkOrderTotals();
					}
				}
			});

			function get_cream_active_items_nr(bulkOrderScope){
				const scope = bulkOrderScope || document;
				let total = 0;
				scope.querySelectorAll('.b2bking_cream_select_checkbox').forEach(function(checkbox) {
					const row = checkbox.parentElement && checkbox.parentElement.parentElement
						? checkbox.parentElement.parentElement.parentElement
						: null;
					if (checkbox.checked){
						const quantityField = checkbox.parentElement && checkbox.parentElement.parentElement
							? checkbox.parentElement.parentElement.querySelector('.b2bking_bulkorder_form_container_content_line_qty')
							: null;
						const quantity = Number.parseFloat(quantityField ? quantityField.value : '');
						if (Number.isFinite(quantity) && quantity > 0){
							total += quantity;
						}
						if (row) row.classList.add('b2bking_multiselected_row');
					} else if (row) {
						row.classList.remove('b2bking_multiselected_row');
					}
				});
				return total;
			}
			function get_cream_active_items_total(bulkOrderScope){
				const scope = bulkOrderScope || document;
				let total = 0;
				scope.querySelectorAll('.b2bking_cream_select_checkbox').forEach(function(checkbox) {
					if (!checkbox.checked) return;
					const rowContent = checkbox.parentElement && checkbox.parentElement.parentElement
						? checkbox.parentElement.parentElement
						: null;
					if (!rowContent) return;
					const quantityField = rowContent.querySelector('.b2bking_bulkorder_form_container_content_line_qty');
					const subtotalElement = rowContent.querySelector('.b2bking_bulkorder_form_container_content_line_subtotal_cream');
					const qty = Number.parseFloat(quantityField ? quantityField.value : '');
					const subtotal = Number.parseFloat(subtotalElement ? subtotalElement.getAttribute('data-value') : '');
					if (Number.isFinite(qty) && qty > 0 && Number.isFinite(subtotal)){
						total += subtotal;
					}
				});
				return total;
			}
			function activate_multiselect(bulkOrderScope){
				const scope = bulkOrderScope || document;
				const activeButton = scope.querySelector('#b2bking_cream_add_selected');
				const autoAddToggle = scope.querySelector('.b2bking_auto_add_to_cart');
				const activeItemsLabel = scope.querySelector('.b2bking_cream_add_selected_number');
				const viewCartButton = scope.querySelector('#b2bking_cream_view_cart');
				const activenr = get_cream_active_items_nr(scope);
				if (activenr > 0){
					if (activeButton) activeButton.classList.add('active');
					if (autoAddToggle) autoAddToggle.classList.add('active');
					if (activeItemsLabel && b2bking_display_settings.cream_multiselect_total === 'number'){
						activeItemsLabel.innerHTML = '&nbsp;('+activenr+')';
					} else if (activeItemsLabel && b2bking_display_settings.cream_multiselect_total === 'total'){
						activeItemsLabel.innerHTML = '&nbsp;('+b2bking_display_settings.currency_symbol+get_cream_active_items_total(scope).toFixed(b2bking_display_settings.woo_price_decimals)+')';
					}
					checkButtonVisibility(scope);
					if (viewCartButton) viewCartButton.classList.add('hidden');
				} else {
					if (activeButton) activeButton.classList.remove('active', 'floating');
					if (autoAddToggle) autoAddToggle.classList.remove('active');
					if (activeItemsLabel) activeItemsLabel.innerHTML = '';
				}
				if (scope.querySelector('.b2bking_bulkorder_bottom_total_value')){
					set_cream_bottom_totals(scope);
					window.setTimeout(function(){
						if (scope === document || scope.isConnected){
							set_cream_bottom_totals(scope);
						}
					}, 10);
				}
			}
			function set_cream_bottom_totals(bulkOrderScope){
				const scope = bulkOrderScope || document;
				const totalval = get_cream_active_items_total(scope).toFixed(b2bking_display_settings.woo_price_decimals);
				const total = parseFloat(totalval);
				const creamBottomTotalElement = scope.querySelector('.b2bking_bulkorder_bottom_total_value');
				if (parseInt(b2bking_display_settings.accountingsubtotals) === 1){
					if (creamBottomTotalElement){
						b2bking_format_price_via_ajax(total, function(response){
							if (creamBottomTotalElement.isConnected){
								creamBottomTotalElement.innerHTML = response;
							}
						}, 'cream_bottom_total', creamBottomTotalElement);
					}
				} else if (creamBottomTotalElement){
					creamBottomTotalElement.innerHTML = b2bking_display_settings.currency_symbol + totalval;
				}
				scope.querySelectorAll('.b2bking_bulkorder_bottom_total').forEach(function(bottomTotal) {
					bottomTotal.classList.toggle('inactive', !(total > 0));
				});
			}

			function get_cream_cart_icon_count(bulkOrderScope){
				const scopedCounter = bulkOrderScope && typeof bulkOrderScope.querySelector === 'function'
					? bulkOrderScope.querySelector('[id="b2bking_bulkorder_cream_filter_cart_text"]')
					: null;
				const counter = scopedCounter || document.querySelector('[id="b2bking_bulkorder_cream_filter_cart_text"]');
				const value = Number.parseFloat(counter ? counter.textContent : '0');
				return Number.isFinite(value) ? value : 0;
			}

			function set_cream_cart_icon_count(value){
				document.querySelectorAll('[id="b2bking_bulkorder_cream_filter_cart_text"]').forEach(function(counter){
					counter.textContent = String(value);
				});
			}

			function refresh_cream_cart_icon_count(){
				const cartApiUrl = b2bking_display_settings.cart_api_url;
				if (typeof cartApiUrl !== 'string' || cartApiUrl === ''){
					return Promise.resolve(false);
				}

				const headers = {};
				if (typeof b2bking_display_settings.cart_api_nonce === 'string' && b2bking_display_settings.cart_api_nonce !== ''){
					headers.Nonce = b2bking_display_settings.cart_api_nonce;
				}

				return fetch(cartApiUrl, {
					method: 'GET',
					credentials: 'same-origin',
					headers: headers
				}).then(function(response){
					if (!response.ok){
						throw new Error('WooCommerce cart refresh failed with HTTP status ' + response.status);
					}
					return response.json();
				}).then(function(cart){
					const cartCount = Number.parseInt(cart && cart.items_count, 10);
					if (!Number.isFinite(cartCount)){
						return false;
					}

					set_cream_cart_icon_count(cartCount);
					document.querySelectorAll('.b2bking_orderform_carticon').forEach(function(cartIconElement){
						cartIconElement.classList.toggle('b2bking_orderform_carticon_inactive', cartCount === 0);
					});
					return true;
				}).catch(function(error){
					console.warn('CodeMatrix B2B: could not refresh the Cream cart counter.', error);
					return false;
				});
			}

			document.body.addEventListener('click', function(event){
				const clearAllButton = event.target.closest('#b2bking_cream_clear_all_selected');
				if (!clearAllButton) return;
				const bulkOrderContainer = clearAllButton.closest('.b2bking_bulkorder_container_final');
				const bulkOrderScope = bulkOrderContainer || document;
				jQuery(bulkOrderScope).find('.b2bking_cream_select_checkbox').each(function(){
					const checkbox = this;
					if (!checkbox.checked) return;
					checkbox.checked = false;
					checkbox.dispatchEvent(new Event('input', {bubbles:true}));
				});
				activate_multiselect(bulkOrderScope);
			});

			document.body.addEventListener('click', function(event){
				const closeButton = event.target.closest('.b2bking_cream_view_cart_close');
				if (!closeButton) return;
				const viewCartButton = closeButton.closest('#b2bking_cream_view_cart');
				if (viewCartButton) viewCartButton.classList.add('hidden');
				event.stopPropagation();
				event.preventDefault();
			});

			

			// START float add selected button START
			function isElementOutOfView(el) {
	            const rect = el.getBoundingClientRect();
	            return (
	                rect.top >= 0 &&
	                rect.bottom <= (window.innerHeight || document.documentElement.clientHeight)
	            );
	        }

	        function checkButtonVisibility(bulkOrderScope){
				const scope = bulkOrderScope || document;
				const button = scope.querySelector('#b2bking_cream_add_selected');
				const check = scope.querySelector('.b2bking_bulkorder_form_container_bottom');
				const formContainer = scope.querySelector('.b2bking_bulkorder_form_container');
				if (!button || !check || !formContainer || !button.classList.contains('active')) return;
				const rect = check.getBoundingClientRect();
				const rectForm = formContainer.getBoundingClientRect();
				const windowScrollTop = window.pageYOffset || window.scrollY || document.documentElement.scrollTop || 0;
				const documentScrollTop = document.documentElement.scrollTop || windowScrollTop;
				if ((rect.top < 0 || rect.top > window.innerHeight) && rectForm.top < window.innerHeight) {
					if (windowScrollTop < rect.top + documentScrollTop){
						button.classList.add('floating');
					} else {
						button.classList.remove('floating');
					}
				} else {
					button.classList.remove('floating');
				}
			}

			const checkAllCreamButtonVisibility = function() {
				document.querySelectorAll('.b2bking_bulkorder_container_final').forEach(function(container){
					checkButtonVisibility(container);
				});
			};
			window.addEventListener('scroll', checkAllCreamButtonVisibility, {passive:true});
			window.addEventListener('resize', checkAllCreamButtonVisibility);
			checkAllCreamButtonVisibility();
			// END float add selected button END


			// Переключение боковых панелей фильтров Cream без jQuery-обработчиков.
			function toggleCreamFilterPanel(button, type){
				const mainContainer = button.parentElement && button.parentElement.parentElement && button.parentElement.parentElement.parentElement;
				if (!mainContainer) return;
				const content = mainContainer.querySelector('.b2bking_bulkorder_form_cream_main_container');
				if (!content) return;
				const isOpen = content.classList.contains('b2bking_filters_open');
				const isAttributes = type === 'attributes';
				const iconSelector = isAttributes ? '#b2bking_bulkorder_cream_filter_icon_attributes img' : '#b2bking_bulkorder_cream_filter_icon img';
				const buttonSelector = isAttributes ? '.b2bking_orderform_attributes' : '.b2bking_orderform_filters';
				const icon = mainContainer.querySelector(iconSelector);
				const panelButton = mainContainer.querySelector(buttonSelector);
				if (icon) icon.setAttribute('src', isOpen ? (isAttributes ? b2bking_display_settings.attributes : b2bking_display_settings.filters) : b2bking_display_settings.filters_close);
				if (panelButton) panelButton.style.background = isOpen ? 'var(--b2bking-order-form-cream-surface, #fff)' : 'var(--b2bking-order-form-cream-surface-hover, #f3f3f3)';
				mainContainer.querySelectorAll('.b2bking_bulkorder_form_cream_main_container, .b2bking_bulkorder_form_container_cream_filters, .b2bking_bulkorder_form_cream_main_container_content').forEach(function(element){
					element.classList.toggle('b2bking_filters_open', !isOpen);
					element.classList.toggle('b2bking_filters_closed', isOpen);
				});
				const first = mainContainer.querySelector('.b2bking_bulkorder_form_container_cream_filters_content_first');
				const second = mainContainer.querySelector('.b2bking_bulkorder_form_container_cream_filters_content_second');
				if (first) first.style.display = isAttributes ? 'none' : '';
				if (second) second.style.display = isAttributes ? '' : 'none';
			}

			document.body.addEventListener('click', function(event){
				const button = event.target.closest('.b2bking_orderform_filters');
				if (!button) return;
				const mainContainer = button.parentElement && button.parentElement.parentElement && button.parentElement.parentElement.parentElement;
				const attributesIcon = mainContainer && mainContainer.querySelector('#b2bking_bulkorder_cream_filter_icon_attributes img');
				if (attributesIcon && attributesIcon.getAttribute('src') === b2bking_display_settings.filters_close){
					const attributesButton = mainContainer.querySelector('.b2bking_orderform_attributes');
					if (attributesButton) toggleCreamFilterPanel(attributesButton, 'attributes');
				}
				toggleCreamFilterPanel(button, 'filters');
			});

			document.body.addEventListener('click', function(event){
				const button = event.target.closest('.b2bking_orderform_attributes');
				if (!button) return;
				const mainContainer = button.parentElement && button.parentElement.parentElement && button.parentElement.parentElement.parentElement;
				const filtersIcon = mainContainer && mainContainer.querySelector('#b2bking_bulkorder_cream_filter_icon img');
				if (filtersIcon && filtersIcon.getAttribute('src') === b2bking_display_settings.filters_close){
					const filtersButton = mainContainer.querySelector('.b2bking_orderform_filters');
					if (filtersButton) toggleCreamFilterPanel(filtersButton, 'filters');
				}
				toggleCreamFilterPanel(button, 'attributes');
			});

			// Native search icon state and clear control for the cream order form.
			document.body.addEventListener('input', function(event){
				const searchField = event.target.closest('.b2bking_bulkorder_search_text_cream');
				if (!searchField) return;

				let container = searchField;
				for (let level = 0; level < 4 && container; level++) container = container.parentElement;
				if (!container) return;

				const clearIcon = container.querySelector('.b2bking_bulkorder_cream_search_icon_clear');
				const searchIcon = container.querySelector('.b2bking_bulkorder_cream_search_icon_search');
				const hasValue = searchField.value.length !== 0;
				if (clearIcon){
					clearIcon.classList.toggle('b2bking_bulkorder_cream_search_icon_show', hasValue);
					clearIcon.classList.toggle('b2bking_bulkorder_cream_search_icon_hide', !hasValue);
				}
				if (searchIcon){
					searchIcon.classList.toggle('b2bking_bulkorder_cream_search_icon_hide', hasValue);
					searchIcon.classList.toggle('b2bking_bulkorder_cream_search_icon_show', !hasValue);
				}
			});

			document.body.addEventListener('click', function(event){
				const clearButton = event.target.closest('.b2bking_bulkorder_cream_search_icon_clear');
				if (!clearButton) return;

				let container = clearButton;
				for (let level = 0; level < 4 && container; level++) container = container.parentElement;
				if (!container) return;

				const searchField = container.querySelector('.b2bking_bulkorder_search_text_cream');
				if (!searchField) return;
				searchField.value = '';
				searchField.dispatchEvent(new Event('input', { bubbles: true }));
				searchField.focus();
			});

			// Native delegated filter selection for the Indigo/Cream bulk-order form.
			document.body.addEventListener('click', function(event){
				const item = event.target.closest('li');
				if (!item) return;

				let mainContainer = item;
				for (let level = 0; level < 6 && mainContainer; level++) mainContainer = mainContainer.parentElement;
				if (!mainContainer) return;

				const searchField = mainContainer.querySelector('.b2bking_bulkorder_search_text_indigo');
				const attributeList = item.closest('.b2bking_bulkorder_filters_list_attributes');
				if (attributeList){
					const attributeValue = attributeList.querySelector('.b2bking_attribute_value');
					if (attributeValue) attributeValue.value = item.value;
					if (searchField) searchField.dispatchEvent(new Event('input', { bubbles: true }));
					attributeList.querySelectorAll('li').forEach(function(option){ option.style.textDecoration = 'none'; });
					item.style.textDecoration = 'underline';
				}

				if (item.closest('.b2bking_bulkorder_filters_list') && !attributeList){
					const categoryValue = mainContainer.querySelector('.b2bking_bulkorder_category');
					if (categoryValue) categoryValue.value = item.value;
					if (searchField) searchField.dispatchEvent(new Event('input', { bubbles: true }));
					mainContainer.querySelectorAll('.b2bking_bulkorder_filters_list li').forEach(function(option){ option.style.textDecoration = 'none'; });
					item.style.textDecoration = 'underline';
				}

				const sortList = item.closest('.b2bking_bulkorder_filters_list_sortby');
				if (sortList){
					const sortValue = mainContainer.querySelector('.b2bking_bulkorder_sortby');
					if (sortValue) sortValue.setAttribute('value', item.getAttribute('value'));
					if (searchField) searchField.dispatchEvent(new Event('input', { bubbles: true }));
					sortList.querySelectorAll('li').forEach(function(option){ option.style.textDecoration = 'none'; });
					item.style.textDecoration = 'underline';
				}

				const stockList = item.closest('.b2bking_bulkorder_filters_list_instock');
				if (stockList){
					const stockValue = mainContainer.querySelector('.b2bking_bulkorder_instock');
					if (stockValue) stockValue.setAttribute('value', item.getAttribute('value'));
					if (searchField) searchField.dispatchEvent(new Event('input', { bubbles: true }));
					stockList.querySelectorAll('li').forEach(function(option){ option.style.textDecoration = 'none'; });
					item.style.textDecoration = 'underline';
				}
			});

			// search cream form
			document.body.addEventListener('input', function(event){
				const creamSearchField = event.target.closest('.b2bking_bulkorder_search_text_indigo.b2bking_bulkorder_search_text_cream');
				if (!creamSearchField) return;

				const searchToken = b2bking_begin_bulkorder_search(creamSearchField);
				const searchValue = String(creamSearchField.value || '');
				const mainthis = $(creamSearchField);
				const legacyBulkOrderContainer = $(mainthis).parent().parent().parent().parent()[0];
				const bulkOrderContainer = creamSearchField.closest('.b2bking_bulkorder_container_final') || legacyBulkOrderContainer;
				const mainthisparent = $(bulkOrderContainer || document);

		        if (mainthis.length > 0){ // min x chars

		        	// show loader
		        	$(mainthisparent).find('.b2bking_bulkorder_form_container_content_indigo').html('<div class="b2bking_loader_indigo_content b2bking_loader_cream_content"><div class="b2bking_loading_products_wrapper"><div class="b2bking_loading_products_text">'+b2bking_display_settings.loading_products_text+'</div><img class="b2bking_loader_icon_button_indigo" src="'+b2bking_display_settings.loadertransparenturl+'"></div></div>');


		        	// set timer for 600ms before loading the ajax search (resource consuming)
		        	b2bking_schedule_bulkorder_search(creamSearchField, mainthisparent[0], searchToken, searchValue, 400, function(){

		        		// if in the last 2 seconds there's been no new searches or input
		        		if (b2bking_is_current_bulkorder_search(creamSearchField, mainthisparent[0], searchToken, searchValue)){

		        			const bulkOrderScope = mainthisparent[0];
							const bulkOrderForm = bulkOrderScope ? bulkOrderScope.querySelector('.b2bking_bulkorder_form_container') : null;
							const excludeval = $(mainthisparent).find('.b2bking_bulkorder_exclude').val();
		        			const productlistval = $(mainthisparent).find('.b2bking_bulkorder_product_list').val();
		        			const tagval = $(mainthisparent).find('.b2bking_bulkorder_tag').val();

		        			const categoryval = $(mainthisparent).find('.b2bking_bulkorder_category').val();
		        			const sortby = $(mainthisparent).find('.b2bking_bulkorder_sortby').val();
		        			const instock = $(mainthisparent).find('.b2bking_bulkorder_instock').val();

		        			const attributesval = $(mainthisparent).find('.b2bking_bulkorder_attributes').val();
		        			const attributes = attributesval.split(',');

		        					        			// multiselect
		        			const multiselectField = bulkOrderScope ? bulkOrderScope.querySelector('.b2bking_bulkorder_form_container_content_header_multiselect_cream') : null;
							const multiselect = multiselectField ? 'yes' : 'no';
							const purchaseListIdField = bulkOrderScope ? bulkOrderScope.querySelector('#purchase_list_id') : null;

		        			const datavar = {
					            action: 'b2bking_ajax_search', vat: b2bking_get_vat(),
					            security: b2bking_display_settings.security,
					            searchValue: searchValue,
					            dataType: 'json',
					            theme: 'cream',
					            multiselect: multiselect,
					            sku: $(mainthisparent).find('.b2bking_order_form_show_sku').val(),
					            stock: $(mainthisparent).find('.b2bking_order_form_show_stock').val(),
					            exclude: excludeval,
					            productlist: productlistval,
					            tag: tagval,
					            purchaselistid: purchaseListIdField ? purchaseListIdField.value : undefined,
					            category: categoryval,
					            attributes: attributesval,
					            sortby: sortby,
					            instock: instock,
					            is_product: b2bking_display_settings.bulkorder_is_product,
					            nonadaptive: bulkOrderForm && bulkOrderForm.classList.contains('nonadaptive') ? 1 : 0
					        };

					        attributes.forEach(function(item){
					        	item = item.trim();
					        	const attributeField = bulkOrderScope ? bulkOrderScope.querySelector('.b2bking_attribute_value_'+item) : null;
						        	datavar['attr_'+item] = attributeField ? attributeField.value : undefined;
					        });

							const requestBody = new URLSearchParams(datavar);

						fetch(b2bking_display_settings.ajaxurl, {
							method: 'POST',
							credentials: 'same-origin',
							headers: {'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'},
							body: requestBody.toString()
						})
						.then(function(response) {
							if (!response.ok) throw new Error('Cream bulk-order product search failed with HTTP status ' + response.status);
							return response.text();
						})
						.then(function(response) {

								// 1. populate data for prices
								let display = '';
								const results = response;
								let html = '';
								if (b2bking_is_current_bulkorder_search(creamSearchField, mainthisparent[0], searchToken, searchValue)){
									if (parseInt(results) !== 1234){ // 1234 Integer for Empty
										const resultsObject = JSON.parse(results);
										Object.keys(resultsObject).forEach(function (index) {
											if (index.includes('B2BKINGPRICE')){
												prices[index] = resultsObject[index];
											} else if (index.includes('B2BTIERPRICE')){
												pricetiers[index] = resultsObject[index];
											} else if (index.includes('B2BKINGSTOCK')){
												stock[index] = resultsObject[index];
											} else if (index.includes('B2BKINGIMAGE')){
												images[index] = resultsObject[index];
											} else if (index.includes('B2BKINGURL')){
												urls[index] = resultsObject[index];
											} else if (index.includes('B2BKINGMIN')){
												min[index] = resultsObject[index];
											} else if (index.includes('B2BKINGMAX')){
												max[index] = resultsObject[index];
											} else if (index.includes('B2BKINGSTEP')){
												step[index] = resultsObject[index];
											} else if (index.includes('B2BKINGVAL')){
												val[index] = resultsObject[index];
											} else if (index.includes('HTML')){
												html = resultsObject[index];
											}									
										});

										// 2. show html and products
										$(mainthisparent).find('.b2bking_bulkorder_form_container_content_indigo').html(html);

										$( document.body ).trigger( 'b2bking_set_cream_table_finish' ); 

										if (b2bking_display_settings.bulkorder_is_product === 'yes'){
											set_table_visible_variations();
										}

									} else {
										// no products found

										$(mainthisparent).find('.b2bking_bulkorder_form_container_content_indigo').html('<div class="b2bking_bulkorder_indigo_noproducts b2bking_bulkorder_cream_noproducts"><img class="b2bking_bulkorder_cream_noproducts_img" src="'+b2bking_display_settings.no_products_found_img+'"><div class="b2bking_cream_noproductsfound_text">'+b2bking_display_settings.no_products_found+'</div></div><div class="b2bking_bulkorder_form_container_bottom b2bking_bulkorder_form_container_bottom_indigo b2bking_bulkorder_form_container_bottom_cream"></div>');

									}
									
									


								}
							
						})
						.catch(function(error) {
							if (b2bking_is_current_bulkorder_search(creamSearchField, mainthisparent[0], searchToken, searchValue)){
								console.warn('CodeMatrix B2B: cream bulk-order product search failed.', error);
							}
						});

						}

					});
		        }
			});

		}

		// pagination
		document.body.addEventListener('click', function(event){
			const paginationButton = event.target.closest('.b2bking_bulkorder_pagination_button');
			if (!paginationButton) return;
			const bulkOrderContainer = paginationButton.closest('.b2bking_bulkorder_container_final');
			const mainthisparent = bulkOrderContainer
				? $(bulkOrderContainer)
				: $(paginationButton).parent().parent().parent().parent().parent().parent().parent();
			const bulkOrderScope = mainthisparent.length ? mainthisparent[0] : document;

			// Store the current clicked pagination button.
			const clickedButton = $(paginationButton);
			const autoAddCheckbox = bulkOrderScope.querySelector('#b2bking_auto_add_to_cart_checkbox');
			const autoAddToggle = bulkOrderScope.querySelector('.b2bking_auto_add_to_cart');
			const addSelectedButton = bulkOrderScope.querySelector('#b2bking_cream_add_selected');

			if (autoAddToggle && autoAddToggle.classList.contains('active') &&
				autoAddCheckbox && autoAddCheckbox.checked && addSelectedButton &&
				addSelectedButton.dataset.requestPending !== '1') {
				// Wait only for the multi-add started by this form.
				const multiAddCompleteHandler = function(event, outcome) {
					if (!outcome || outcome.sourceButton !== addSelectedButton) return;
					$(document.body).off('b2bking_multiadded_item_cart.creamPagination', multiAddCompleteHandler);
					if (outcome.failed) return;
					executePaginationLogic(mainthisparent, clickedButton);
				};
				$(document.body).on('b2bking_multiadded_item_cart.creamPagination', multiAddCompleteHandler);
				addSelectedButton.click();
			} else if (!addSelectedButton || addSelectedButton.dataset.requestPending !== '1') {
				// Proceed directly with pagination when auto-add is disabled.
				executePaginationLogic(mainthisparent, clickedButton);
			}
		});

		function executePaginationLogic(mainthisparent, clickedButton) {
			const paginationElement = clickedButton && clickedButton[0] ? clickedButton[0] : null;
			if (!paginationElement || paginationElement.dataset.requestPending === '1') return;
			paginationElement.dataset.requestPending = '1';

			const bulkOrderScope = mainthisparent && mainthisparent[0] ? mainthisparent[0] : mainthisparent;
			if (!bulkOrderScope || typeof bulkOrderScope.querySelector !== 'function') {
				delete paginationElement.dataset.requestPending;
				return;
			}
			const formContainer = bulkOrderScope.querySelector('.b2bking_bulkorder_form_container');
			const autoAddCheckbox = bulkOrderScope.querySelector('#b2bking_auto_add_to_cart_checkbox');
			const autoAddToggle = bulkOrderScope.querySelector('.b2bking_auto_add_to_cart');
			const scrollToCurrentForm = function() {
				if (!formContainer || !formContainer.isConnected) return;
				const formOffset = jQuery(formContainer).offset();
				if (formOffset) {
					jQuery('html, body').animate({scrollTop: formOffset.top - 150}, 100);
				}
			};

			// Scroll to the form that owns this pagination control.
			scrollToCurrentForm();

			const attributesval = $(bulkOrderScope).find('.b2bking_bulkorder_attributes').val() || '';
			const attributes = attributesval ? attributesval.split(',') : [];
			const multiselect = bulkOrderScope.querySelector('.b2bking_bulkorder_form_container_content_header_multiselect_cream') ? 'yes' : 'no';

		    const datavar = {
		        action: 'b2bking_ajax_search', vat: b2bking_get_vat(),
		        security: b2bking_display_settings.security,
		        dataType: 'json',
		        multiselect: multiselect,
		        theme: b2bking_pagination_theme,
		        sku: $(mainthisparent).find('.b2bking_order_form_show_sku').val(),
		        stock: $(mainthisparent).find('.b2bking_order_form_show_stock').val(),
		        searchValue: '',
		        sortby: $(mainthisparent).find('.b2bking_bulkorder_sortby').val(),
		        instock: $(mainthisparent).find('.b2bking_bulkorder_instock').val(),
		        pagerequested: clickedButton.val(),
		        category: $(mainthisparent).find('.b2bking_bulkorder_category').val(),
		        productlist: $(mainthisparent).find('.b2bking_bulkorder_product_list').val(),
		        tag: $(mainthisparent).find('.b2bking_bulkorder_tag').val(),
		        exclude: $(mainthisparent).find('.b2bking_bulkorder_exclude').val(),
		        attributes: attributesval,
		        paginationdata: b2bking_pagination_data, // should be at the end to prevent issues
		        is_product: b2bking_display_settings.bulkorder_is_product,
		        nonadaptive: formContainer && formContainer.classList.contains('nonadaptive') ? 1 : 0,
		        autoadd: autoAddCheckbox && autoAddCheckbox.checked ? 'yes' : 'no',
		        autoaddset: autoAddCheckbox && autoAddToggle && autoAddToggle.classList.contains('active') ? 'yes' : 'no'
		    };

		    attributes.forEach(function(item) {
		        datavar['attr_' + item] = $(bulkOrderScope).find('.b2bking_attribute_value_' + item).val();
		    });

		    // Preserve the current page so a failed pagination request does not leave the loader visible.
		    const previousPageContent = $(bulkOrderScope).find('.b2bking_bulkorder_form_container_content_indigo').html();

		    // Show loader
		    $(bulkOrderScope).find('.b2bking_bulkorder_form_container_content_indigo').html('<div class="b2bking_loader_indigo_content b2bking_loader_cream_content"><img class="b2bking_loader_icon_button_indigo" src="' + b2bking_display_settings.loadertransparenturl + '"></div>');

		    fetch(b2bking_display_settings.ajaxurl, {
		    method: 'POST',
		    credentials: 'same-origin',
		    headers: {'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'},
		    body: $.param(datavar),
		})
		.then(function(fetchResponse){
		    if (!fetchResponse.ok) throw new Error('HTTP ' + fetchResponse.status);
		    return fetchResponse.text();
		})
		.then(function(response) {

		        // 1. populate data for prices
		        const results = response;
		        let html = '';
		        if (parseInt(results) !== 1234) { // 1234 Integer for Empty
		            const resultsObject = JSON.parse(results);
		            Object.keys(resultsObject).forEach(function(index) {
		                if (index.includes('B2BKINGPRICE')) {
		                    prices[index] = resultsObject[index];
		                } else if (index.includes('B2BTIERPRICE')) {
		                    pricetiers[index] = resultsObject[index];
		                } else if (index.includes('B2BKINGSTOCK')) {
		                    stock[index] = resultsObject[index];
		                } else if (index.includes('B2BKINGIMAGE')) {
		                    images[index] = resultsObject[index];
		                } else if (index.includes('B2BKINGURL')) {
		                    urls[index] = resultsObject[index];
		                } else if (index.includes('B2BKINGMIN')) {
		                    min[index] = resultsObject[index];
		                } else if (index.includes('B2BKINGMAX')) {
		                    max[index] = resultsObject[index];
		                } else if (index.includes('B2BKINGSTEP')) {
		                    step[index] = resultsObject[index];
		                } else if (index.includes('B2BKINGVAL')) {
		                    val[index] = resultsObject[index];
		                } else if (index.includes('HTML')) {
		                    html = resultsObject[index];
		                }
		            });

		            // 2. show html and products
		            if (paginationElement.isConnected) delete paginationElement.dataset.requestPending;
		            $(bulkOrderScope).find('.b2bking_bulkorder_form_container_content_indigo').html(html);

		            $(document.body).trigger('b2bking_set_cream_table_finish');

		            // scroll top of page
                    scrollToCurrentForm();

		        } else {
		            if (paginationElement.isConnected) delete paginationElement.dataset.requestPending;
		            $(bulkOrderScope).find('.b2bking_bulkorder_form_container_content_indigo').html(
		                '<div class="b2bking_bulkorder_indigo_noproducts">' + b2bking_display_settings.no_products_found + '</div><div class="b2bking_bulkorder_form_container_bottom b2bking_bulkorder_form_container_bottom_indigo"></div>'
		            );
		        }

		    })
		    .catch(function(error) {
		        console.warn('CodeMatrix B2B: Cream bulk-order pagination failed.', error);
		        if (paginationElement && paginationElement.isConnected) delete paginationElement.dataset.requestPending;
		        const contentContainer = $(bulkOrderScope).find('.b2bking_bulkorder_form_container_content_indigo');
		        if (contentContainer.length && contentContainer[0].isConnected) {
		            contentContainer.html(previousPageContent);
		        }
		    });
		}



		// Переключение видимости вариаций в cream bulk-order.
		document.body.addEventListener('click', function(event){
			const button = event.target.closest('.b2bking_cream_view_options_button');
			if (!button) return;
			const bulkOrderContainer = button.closest('.b2bking_bulkorder_container_final');
			const bulkOrderScope = bulkOrderContainer || document;
			const parentId = button.value;
			const variations = bulkOrderScope.querySelectorAll('.b2bking_bulkorder_form_container_content_line_cream_' + parentId);
			const parentContainer = button.parentElement && button.parentElement.parentElement
				? button.parentElement.parentElement.parentElement
				: null;

			if (button.classList.contains('b2bking_cream_view_options_button_view')){
				variations.forEach(function(row){
					row.classList.remove('b2bking_bulkorder_form_container_content_line_cream_hidden');
					row.classList.add('b2bking_cream_line_variation_colored');
				});
				button.classList.remove('b2bking_cream_view_options_button_view');
				button.classList.add('b2bking_cream_view_options_button_hide');
				button.querySelectorAll('.b2bking_cream_view_options_text').forEach(function(label){
					label.classList.remove('b2bking_text_active');
					label.classList.add('b2bking_text_inactive');
				});
				button.querySelectorAll('.b2bking_cream_hide_options_text').forEach(function(label){
					label.classList.remove('b2bking_text_inactive');
					label.classList.add('b2bking_text_active');
				});
				if (parentContainer){
					parentContainer.classList.add('b2bking_cream_view_options_button_hide');
					parentContainer.classList.remove('b2bking_cream_view_options_button_view');
				}
			} else if (button.classList.contains('b2bking_cream_view_options_button_hide')){
				variations.forEach(function(row){
					row.classList.add('b2bking_bulkorder_form_container_content_line_cream_hidden');
				});
				button.classList.add('b2bking_cream_view_options_button_view');
				button.classList.remove('b2bking_cream_view_options_button_hide');
				button.querySelectorAll('.b2bking_cream_view_options_text').forEach(function(label){
					label.classList.add('b2bking_text_active');
					label.classList.remove('b2bking_text_inactive');
				});
				button.querySelectorAll('.b2bking_cream_hide_options_text').forEach(function(label){
					label.classList.add('b2bking_text_inactive');
					label.classList.remove('b2bking_text_active');
				});
				if (parentContainer){
					parentContainer.classList.add('b2bking_cream_view_options_button_view');
					parentContainer.classList.remove('b2bking_cream_view_options_button_hide');
				}
			}
		});


		// Возврат к началу bulk-order списка.
		document.body.addEventListener('click', function(event){
			const button = event.target.closest('.b2bking_bulkorder_back_top');
			if (!button) return;
			window.scrollTo({top: 0, behavior: 'smooth'});
		});

		// Запускаем первый поиск стандартным DOM-событием.
		if (parseInt(b2bking_display_settings.bulkorder_first_search, 10) === 1){
			document.querySelectorAll('.b2bking_bulkorder_search_text_indigo').forEach(function(input){
				input.dispatchEvent(new Event('input', {bubbles: true}));
			});
		}

		/* Bulk order form END */

		// Subaccounts Login as Sub
		// when clicking shop as customer
		document.body.addEventListener('click', function(event){
			const loginButton = event.target.closest('.b2bking_subaccounts_account_button_login');
			if (!loginButton) return;
			const loginButtonWasDisabled = loginButton.disabled;
			loginButton.disabled = true;
			const customerid = loginButton.value;
			const datavar = new URLSearchParams({
	            action: 'b2bkingloginsubaccount',
	            security: b2bking_display_settings.security,
	            customer: customerid,
	        });

	        fetch(b2bking_display_settings.ajaxurl, {
	        	method: 'POST',
	        	credentials: 'same-origin',
	        	headers: {
	        		'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
	        	},
	        	body: datavar.toString(),
	        })
	        .then(function(response){
	        	if (!response.ok){
	        		throw new Error('HTTP ' + response.status);
	        	}
	        	return response.text();
	        })
	        .then(function(responseText){
	        	if (typeof responseText !== 'string' || responseText.trim() !== 'success'){
	        		throw new Error('Subaccount login returned an unexpected response.');
	        	}
	        	window.location = b2bking_display_settings.shopurl;
	        })
	        .catch(function(error){
	        	if (window.console && typeof window.console.warn === 'function'){
	        		window.console.warn('B2BKing: subaccount login request failed.', error);
	        	}
	        	if (loginButton.isConnected) {
	        		loginButton.disabled = loginButtonWasDisabled;
	        	}
	        });
		});

		document.addEventListener('click', function(event){
			if (!(event.target instanceof Element)){
				return;
			}

			const returnAgentButton = event.target.closest('#b2bking_return_agent');
			if (!returnAgentButton || returnAgentButton.disabled){
				return;
			}

			const returnAgentWasDisabled = returnAgentButton.disabled;
			returnAgentButton.disabled = true;
			const registeredField = document.querySelector('#b2bking_return_agent_registered');
			const datavar = new URLSearchParams({
				action: 'b2bkingswitchtoagent',
				security: b2bking_display_settings.security,
				agent: returnAgentButton.value,
				agentdate: registeredField ? registeredField.value : '',
			});

			fetch(b2bking_display_settings.ajaxurl, {
				method: 'POST',
				credentials: 'same-origin',
				headers: {
					'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
				},
				body: datavar.toString(),
			})
			.then(function(response){
				if (!response.ok){
					throw new Error('HTTP ' + response.status);
				}
				return response.text();
			})
			.then(function(responseText){
				if (typeof responseText !== 'string' || responseText.trim() !== 'success'){
					throw new Error('Return-to-agent request returned an unexpected response.');
				}
				window.location = b2bking_display_settings.subaccountsurl;
			})
			.catch(function(error){
				if (window.console && typeof window.console.warn === 'function'){
					window.console.warn('B2BKing: return to agent request failed.', error);
				}
				if (returnAgentButton.isConnected) {
					returnAgentButton.disabled = returnAgentWasDisabled;
				}
			});
		});


		/* Purchase Lists START */

		// click on purchase list item
		
		// Открытие карточки товара из строки purchase list.
		document.body.addEventListener('click', function(event){
			const product = event.target.closest('.b2bking_bulkorder_form_container_content_line_product');
			if (!product) return;
			const url = product.getAttribute('data-url');
			if (url) window.open(url, '_blank');
		});

		// Download Purchase Lists
		// Скачивание прайс-листа из списка покупок.
		document.addEventListener('click', function(event){
			const button = event.target.closest('.b2bking_download_list_button');
			if (!button) return;
			event.stopPropagation();
			event.preventDefault();
			const listClass = Array.from(button.classList).find(function(className){
				return className.indexOf('id_') !== -1;
			});
			if (!listClass) return;
			const listId = listClass.split('_')[1];
			window.location = b2bking_display_settings.ajaxurl + '?action=b2bkingdownloadpurchaselist&list=' + encodeURIComponent(listId) + '&security=' + encodeURIComponent(b2bking_display_settings.security);
		});

		// purchase lists data table
		if (typeof $('#b2bking_purchase_lists_table').DataTable === "function") { 
			$('#b2bking_purchase_lists_table').dataTable({
	            "language": {
	                "url": b2bking_display_settings.datatables_folder+b2bking_display_settings.purchase_lists_language_option+'.json'
	            }
	        });
		}

		// on click 'trash' in purchase list
		document.body.addEventListener('click', function(event) {
			const button = event.target instanceof Element ? event.target.closest('.b2bking_bulkorder_form_container_bottom_delete_button') : null;
			if (!button || button.dataset.requestPending === '1') return;
			if (!confirm(b2bking_display_settings.are_you_sure_delete_list)) {
				return;
			}
			button.dataset.requestPending = '1';

			const listId = button.value;

			// replace the button icon with a loader
			const buttonIcon = button.querySelector('.b2bking_bulkorder_form_container_bottom_delete_button_icon');
			let buttonLoader = null;
			if (buttonIcon) {
				buttonLoader = document.createElement('img');
				buttonLoader.className = 'b2bking_loader_icon_button';
				buttonLoader.src = b2bking_display_settings.loadertransparenturl;
				buttonIcon.replaceWith(buttonLoader);
			}

			const requestBody = new URLSearchParams({
				action: 'b2bking_purchase_list_delete',
				security: b2bking_display_settings.security,
				listid: listId
			});

			fetch(b2bking_display_settings.ajaxurl, {
				method: 'POST',
				credentials: 'same-origin',
				headers: {
					'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'
				},
				body: requestBody.toString()
			})
			.then(function(response) {
				if (!response.ok) {
					throw new Error('Purchase list deletion failed with HTTP status ' + response.status);
				}
				return response.text();
			})
			.then(function(responseText) {
				if (typeof responseText !== 'string' || responseText.trim() !== 'success') {
					throw new Error('Purchase list deletion returned an unexpected response.');
				}
				window.location = b2bking_display_settings.purchaselistsurl;
			})
			.catch(function(error) {
				console.warn('CodeMatrix B2B: purchase list deletion failed.', error);
				if (button.isConnected && buttonLoader && buttonLoader.isConnected && buttonIcon) {
					buttonLoader.replaceWith(buttonIcon);
				}
				if (button.isConnected) {
					delete button.dataset.requestPending;
				}
			});
		});

		// on click 'update' in purchase list
		document.body.addEventListener('click', function(event) {
			const button = event.target instanceof Element ? event.target.closest('.b2bking_bulkorder_form_container_bottom_update_button') : null;
			if (!button || button.dataset.requestPending === '1') return;
			const quantityRules = document.querySelector('#b2bking_purchase_list_quantity_rules');
			const invalidQuantity = quantityRules
				? document.querySelector('.b2bking_bulkorder_form_container_content_line_qty:invalid')
				: null;

			if (invalidQuantity) {
				invalidQuantity.reportValidity();
				return;
			}

			const listId = button.value;
			let productString = '';

			// Collect selected products and their quantities.
			document.querySelectorAll('.b2bking_bulkorder_form_container_content_line_product').forEach(function(productInput) {
				const selectedProductClass = Array.from(productInput.classList).find(function(className) {
					return className.includes('b2bking_selected_product_id_');
				});

				if (!selectedProductClass) {
					return;
				}

				const productId = selectedProductClass.split('_')[4];
				const quantityInput = productInput.parentElement
					? productInput.parentElement.querySelector('.b2bking_bulkorder_form_container_content_line_qty')
					: null;
				const quantity = quantityInput ? quantityInput.value : '';

				if (quantity > 0 || parseInt(b2bking_display_settings.lists_zero_qty) === 1) {
					productString += productId + ':' + quantity + '|';
				}
			});

			// Send the update only when at least one product is selected.
			if (productString === '') {
				return;
			}

			button.dataset.requestPending = '1';
			const buttonIcon = button.querySelector('.b2bking_bulkorder_form_container_bottom_update_button_icon');
			let buttonLoader = null;
			if (buttonIcon) {
				buttonLoader = document.createElement('img');
				buttonLoader.className = 'b2bking_loader_icon_button';
				buttonLoader.src = b2bking_display_settings.loadertransparenturl;
				buttonIcon.replaceWith(buttonLoader);
			}

			const requestBody = new URLSearchParams({
				action: 'b2bking_purchase_list_update',
				security: b2bking_display_settings.security,
				productstring: productString,
				listid: listId
			});

			fetch(b2bking_display_settings.ajaxurl, {
				method: 'POST',
				credentials: 'same-origin',
				headers: {
					'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'
				},
				body: requestBody.toString()
			})
			.then(function(response) {
				if (!response.ok) {
					throw new Error('Purchase list update failed with HTTP status ' + response.status);
				}
				return response.text();
			})
			.then(function(responseText) {
				const expectedListId = String(parseInt(listId, 10));
				if (typeof responseText !== 'string' || responseText.trim() !== expectedListId) {
					throw new Error('Purchase list update returned an unexpected response.');
				}
				window.location.reload();
			})
			.catch(function(error) {
				console.warn('CodeMatrix B2B: purchase list update failed.', error);
				if (button.isConnected && buttonLoader && buttonLoader.isConnected && buttonIcon) {
					buttonLoader.replaceWith(buttonIcon);
				}
				if (button.isConnected) {
					delete button.dataset.requestPending;
				}
			});
		});


		// if this is a purchase list
		const purchaseListPageField = document.getElementById('b2bking_purchase_list_page');
		const isPurchaseList = purchaseListPageField ? purchaseListPageField.value : undefined;
		if (isPurchaseList !== undefined){
			// add "selected" style to list items
			document.querySelectorAll('.b2bking_bulkorder_form_container_content_line_product').forEach(function(product) {
				product.style.color = b2bking_display_settings.colorsetting;
				product.style.fontWeight = 'bold';
			});
			// get pricing details that will allow to calculate subtotals - OPTIMIZED BATCH CALL
			// Collect all search terms first
			const searchTerms = [];
			const textInputs = document.querySelectorAll('.b2bking_bulkorder_form_container_content_line_product');
			
			textInputs.forEach(function(textinput) {
				const inputValue = textinput.value.split(' (')[0];
				searchTerms.push(inputValue);
			});
			
			// Make single batch AJAX call
			if (searchTerms.length > 0) {
				const batchData = {
					action: 'b2bking_ajax_batch_search',
					security: b2bking_display_settings.security,
					searchValues: searchTerms,
					searchType: 'purchaseListLoading',
					dataType: 'json',
					is_product: b2bking_display_settings.bulkorder_is_product,
					nonadaptive: jQuery('.b2bking_bulkorder_form_container').hasClass('nonadaptive') ? 1 : 0
				};
				
				fetch(b2bking_display_settings.ajaxurl, {
					method: 'POST',
					credentials: 'same-origin',
					headers: {'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'},
					body: $.param(batchData),
				})
				.then(function(fetchResponse){
					if (!fetchResponse.ok) throw new Error('HTTP ' + fetchResponse.status);
					return fetchResponse.json();
				})
				.then(function(response){
					// Process each result
					textInputs.forEach(function(textinput, index) {
						const inputValue = textinput.value.split(' (')[0];
						const results = response[inputValue];
						
						if (results && results !== '"empty"'){
							const resultsObject = JSON.parse(results);
							Object.keys(resultsObject).forEach(function (index) {
								if (index.includes('B2BKINGPRICE')){
									prices[index] = resultsObject[index];
								} else if (index.includes('B2BTIERPRICE')){
									pricetiers[index] = resultsObject[index];
								} else if (index.includes('B2BKINGSTOCK')){
									stock[index] = resultsObject[index];
								} else if (index.includes('B2BKINGMIN')){
									min[index] = resultsObject[index];
								} else if (index.includes('B2BKINGMAX')){
									max[index] = resultsObject[index];
								} else if (index.includes('B2BKINGSTEP')){
									step[index] = resultsObject[index];
								} else if (index.includes('B2BKINGVAL')){
									val[index] = resultsObject[index];
								}
							});
						}

						let productID = 0;
						const classList = Array.from(textinput.classList);
						classList.forEach(function(item) {
							if (item.includes('b2bking_selected_product_id_')) {
								productID = item.split('_')[4];
							}
						});

						if (!document.getElementById('b2bking_purchase_list_quantity_rules') && stock[productID+'B2BKINGSTOCK'] !== null){
							// Set max stock on item
							const quantityField = textinput.parentElement.querySelector('.b2bking_bulkorder_form_container_content_line_qty');
							if (quantityField) {
								quantityField.setAttribute('max', stock[productID+'B2BKINGSTOCK']);
							}
						}
					});
					
					// Set currentline to the last processed item before calculating totals
					if (textInputs.length > 0) {
						currentline = textInputs[textInputs.length - 1].parentElement;
					}
					
					// Calculate totals once after all results have been processed
					if (parseInt(b2bking_display_settings.quotes_enabled) !== 1){
						calculateBulkOrderTotals();
					}
				})
				.catch(function(error){
					if (window.console && typeof window.console.warn === 'function'){
						window.console.warn('CodeMatrix B2B: purchase-list product data lookup failed.', error);
					}
				});
			}

		}
		

		document.body.addEventListener('click', function(event) {
			const button = event.target.closest('.b2bking_add_cart_to_purchase_list_button');
			if (!button) {
				return;
			}

			const title = window.prompt(b2bking_display_settings.save_list_name, '');
			if (title === '' || title === null) {
				return;
			}

			const saveButtonWasDisabled = button.disabled;
			button.disabled = true;
			const requestBody = new URLSearchParams({
				action: 'b2bking_save_cart_to_purchase_list',
				security: b2bking_display_settings.security,
				title: title,
				dataType: 'json'
			});

			fetch(b2bking_display_settings.ajaxurl, {
				method: 'POST',
				credentials: 'same-origin',
				headers: {
					'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'
				},
				body: requestBody.toString()
			})
			.then(function(response) {
				if (!response.ok) {
					throw new Error('Saving purchase list failed with HTTP status ' + response.status);
				}
				return response.text();
			})
			.then(function(responseText) {
				const savedListId = typeof responseText === 'string' ? responseText.trim() : '';
				if (!/^[1-9][0-9]*$/.test(savedListId) || !Number.isSafeInteger(Number(savedListId))) {
					throw new Error('Saving purchase list returned an unexpected response.');
				}

				document.querySelectorAll('.b2bking_add_cart_to_purchase_list_button').forEach(function(saveButton) {
					saveButton.textContent = b2bking_display_settings.list_saved;
					saveButton.disabled = true;
				});

				// Preserve the jQuery custom event for integrations listening through WooCommerce's event ecosystem.
				if (window.jQuery) {
					window.jQuery(document.body).trigger('b2bking_saved_purchase_list');
				}
			})
			.catch(function(error) {
				console.warn('CodeMatrix B2B: saving purchase list failed.', error);
				if (button.isConnected) {
					button.disabled = saveButtonWasDisabled;
				}
			});
		});


		// Обновляет состояние добавления товара в список покупок на странице товара.
		function updateProductPagePurchaseList(wrap){
			const select = wrap.querySelector('.b2bking_purchaselist_productpage_select');
			const input = wrap.querySelector('.b2bking_purchaselist_productpage_name');
			const button = wrap.querySelector('.b2bking_purchaselist_productpage_add_button');
			if (!select || !input || !button) return;
			const creating = select.value === 'create';
			input.hidden = !creating;
			button.textContent = creating ? b2bking_display_settings.create_and_add : b2bking_display_settings.add_to_list;
			button.disabled = creating ? input.value.trim() === '' : !select.value;
		}

		// Выбор списка, ввод названия нового списка и Enter обрабатываются делегированно.
		document.body.addEventListener('change', function(event){
			const select = event.target.closest('.b2bking_purchaselist_productpage_select');
			if (!select) return;
			const wrap = select.closest('.b2bking_purchaselist_productpage_wrap');
			if (!wrap) return;
			const status = wrap.querySelector('.b2bking_purchaselist_productpage_status');
			if (status) status.textContent = '';
			updateProductPagePurchaseList(wrap);
			if (select.value === 'create'){
				const nameInput = wrap.querySelector('.b2bking_purchaselist_productpage_name');
				if (nameInput) nameInput.focus();
			}
		});

		document.body.addEventListener('input', function(event){
			const input = event.target.closest('.b2bking_purchaselist_productpage_name');
			if (!input) return;
			const wrap = input.closest('.b2bking_purchaselist_productpage_wrap');
			if (!wrap) return;
			const status = wrap.querySelector('.b2bking_purchaselist_productpage_status');
			if (status) status.textContent = '';
			updateProductPagePurchaseList(wrap);
		});

		document.body.addEventListener('keydown', function(event){
			const input = event.target.closest('.b2bking_purchaselist_productpage_name');
			if (!input || event.key !== 'Enter') return;
			event.preventDefault();
			const wrap = input.closest('.b2bking_purchaselist_productpage_wrap');
			const button = wrap ? wrap.querySelector('.b2bking_purchaselist_productpage_add_button') : null;
			if (button) button.click();
		});

		// Инициализируем состояние всех блоков списка покупок на странице товара.
		document.querySelectorAll('.b2bking_purchaselist_productpage_wrap').forEach(updateProductPagePurchaseList);

		document.body.addEventListener('click', function(event){
			const button = event.target.closest('.b2bking_purchaselist_productpage_add_button');
			if (!button || button.disabled || button.dataset.requestPending === '1') return;
			const wrap = button.closest('.b2bking_purchaselist_productpage_wrap');
			if (!wrap) return;
			const select = wrap.querySelector('.b2bking_purchaselist_productpage_select');
			const input = wrap.querySelector('.b2bking_purchaselist_productpage_name');
			const status = wrap.querySelector('.b2bking_purchaselist_productpage_status');
			if (!select || !input || !status) return;
			const selected = select.value;
			const productId = select.getAttribute('data-product-id');
			const quantityInput = document.querySelector('form.cart input[name="quantity"]');
			const quantity = quantityInput && quantityInput.value ? quantityInput.value : 1;
			const variationData = {};
			const cartForm = document.querySelector('form.cart');
			if (cartForm){
				cartForm.querySelectorAll('select[name^="attribute_"], input[type="radio"][name^="attribute_"]:checked, input[type="hidden"][name^="attribute_"]').forEach(function(field){
					if (field.value !== '') variationData[field.name] = field.value;
				});
			}
			const variationIdInput = document.querySelector('form.cart input[name="variation_id"]');
			const variationId = variationIdInput ? parseInt(variationIdInput.value, 10) || 0 : 0;

			function showError(){
				if (button.isConnected) delete button.dataset.requestPending;
				status.textContent = b2bking_display_settings.could_not_add_to_list;
				updateProductPagePurchaseList(wrap);
			}

			function doAddToList(data, newListTitle){
				// Keep a request marker alongside disabled state for delegated and synthetic clicks.
				button.dataset.requestPending = '1';
				status.textContent = '';
				button.textContent = b2bking_display_settings.adding_to_list;
				button.disabled = true;
				const requestData = new URLSearchParams();
				Object.keys(data).forEach(function(key){ requestData.append(key, data[key]); });
				fetch(b2bking_display_settings.ajaxurl, {
					method: 'POST',
					credentials: 'same-origin',
					headers: {'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'},
					body: requestData.toString()
				})
				.then(function(response){
					if (!response.ok) throw new Error('HTTP ' + response.status);
					const contentType = response.headers.get('content-type') || '';
					return response.text().then(function(responseText){
						return contentType.indexOf('application/json') !== -1 ? JSON.parse(responseText) : responseText;
					});
				})
				.then(function(response){
					if (response && typeof response === 'object' && response.success === false){ showError(); return; }
					if (newListTitle){
						const listId = parseInt(response, 10);
						if (!listId){ showError(); return; }
						let group = select.querySelector('optgroup');
					if (!group){
						group = document.createElement('optgroup');
						group.label = select.getAttribute('data-lists-label') || '';
						const createOption = select.querySelector('option[value="create"]');
						if (createOption) select.insertBefore(group, createOption);
						else select.appendChild(group);
					}
					const option = document.createElement('option');
					option.value = String(listId);
					option.textContent = newListTitle;
					group.appendChild(option);
					select.value = String(listId);
					input.value = '';
				}
					if (button.isConnected) delete button.dataset.requestPending;
					updateProductPagePurchaseList(wrap);
					status.textContent = b2bking_display_settings.product_added_to_list;
				})
				.catch(showError);
			}

			if (selected === 'create'){
				const title = input.value.trim();
				if (title === ''){ input.focus(); return; }
				doAddToList({action:'b2bking_add_product_to_purchase_list',security:b2bking_display_settings.security,product_id:productId,variation_id:variationId,quantity:quantity,list_title:title,variation_data:JSON.stringify(variationData)}, title);
			} else {
				doAddToList({action:'b2bking_add_product_to_purchase_list',security:b2bking_display_settings.security,product_id:productId,variation_id:variationId,quantity:quantity,list_id:selected,variation_data:JSON.stringify(variationData)});
			}
		});

		// Tiered Pricing Table Active Color Hover Script
		setTimeout(function(){
			if (parseInt(b2bking_display_settings.is_enabled_color_tiered) === 1){
				setHoverColorTable();
			}
		}, 200);

		// Обновляем подсветку ступенчатой цены при изменении количества.
		document.body.addEventListener('input', function(event){
			const field = event.target.closest('input[name="quantity"]');
			if (!field || parseInt(b2bking_display_settings.is_enabled_color_tiered, 10) !== 1) return;
			setHoverColorTable(field.value);
		});
		document.body.addEventListener('change', function(event){
			const inputField = event.target.closest('input[name="quantity"]');
			const selectField = event.target.closest('select[name="quantity"]');
			if (parseInt(b2bking_display_settings.is_enabled_color_tiered, 10) !== 1) return;
			if (inputField || selectField){
				setHoverColorTable((inputField || selectField).value);
				return;
			}
			if (event.target.closest('.variations select')) setHoverColorTable();
		});

		// Выбор диапазона ступенчатой цены устанавливает количество в форме товара.
		if (parseInt(b2bking_display_settings.table_is_clickable, 10) === 1){
			document.body.addEventListener('click', function(event){
				const row = event.target.closest('.b2bking_tiered_price_table tbody tr');
				if (!row) return;
				const rangeCell = row.querySelector('td:nth-child(1)');
				const rangeValue = rangeCell ? rangeCell.getAttribute('data-range') : '';
				if (!rangeValue || !window.B2bkingTieredPricingUtils) return;
				const rangeText = String(rangeValue);
				const values = rangeText.replace(' – ', ' - ').split(' - ');
				const useLowestQuantity = parseInt(b2bking_display_settings.tiered_table_use_lowest_quantity, 10) === 1;
				const upperValueText = values.length === 2 ? values[1].trim() : '';
				const exclusiveUpper = upperValueText.charAt(0) === '<';
				let setqty = values.length === 2
					? (useLowestQuantity
						? window.B2bkingTieredPricingUtils.parseQuantity(values[0], 1)
						: (exclusiveUpper
							? window.B2bkingTieredPricingUtils.parseQuantity(upperValueText.slice(1), 1) - 0.000001
							: window.B2bkingTieredPricingUtils.parseQuantity(upperValueText, 1)))
					: window.B2bkingTieredPricingUtils.parseQuantity(rangeText.split('+')[0], 1);
				const quantityInput = document.querySelector('input[name=quantity]');
				if (!quantityInput) return;
				const min = window.B2bkingTieredPricingUtils.parseQuantity(quantityInput.getAttribute('min'), 1);
				const max = window.B2bkingTieredPricingUtils.parseQuantity(quantityInput.getAttribute('max'), 999999999);
				const stepAttribute = quantityInput.getAttribute('step');
				const step = stepAttribute === 'any' ? 0 : window.B2bkingTieredPricingUtils.parseQuantity(stepAttribute, 1);
				if (step > 0){
					const direction = values.length === 2 && !useLowestQuantity ? 'floor' : 'ceil';
					setqty = window.B2bkingTieredPricingUtils.alignQuantity(setqty, min, step, direction);
				}
				quantityInput.value = Number(Math.min(max, Math.max(min, setqty)).toFixed(8));
				quantityInput.dispatchEvent(new Event('input', {bubbles: true}));
				quantityInput.dispatchEvent(new Event('change', {bubbles: true}));
			});
		}

		function setHoverColorTable(quantity = 'no'){

			document.querySelectorAll('.b2bking_has_color').forEach(function(cell) {
				cell.classList.remove('b2bking_has_color');
			});
			const shopTable = document.querySelector('.b2bking_shop_table');
			const tableClass = shopTable ? shopTable.className : undefined;
			if (tableClass !== undefined){
				let productid = 0;
				tableClass.split(/\s+/).forEach(function(item) {
					if (item.includes('b2bking_productid_')) {
						productid = parseInt(item.split('_')[2]);
					}
				});

				let inputQuantity = 0;
				const quantityInput = document.querySelector('input[name=quantity]');
				if (quantityInput){
					inputQuantity = window.B2bkingTieredPricingUtils.parseQuantity(quantityInput.value, 0);
				} else {
					const quantitySelect = document.querySelector('select[name=quantity]');
					if (quantitySelect){
						inputQuantity = window.B2bkingTieredPricingUtils.parseQuantity(quantitySelect.value, 0);
					}
				}
				if (quantity !== 'no'){
					inputQuantity = window.B2bkingTieredPricingUtils.parseQuantity(quantity, 0);
				}

				let cartQuantity = 0;
				if (parseInt(b2bking_display_settings.add_cart_quantity_tiered_table) === 1){
					if (b2bking_display_settings.cart_quantities[productid] !== undefined){
						cartQuantity = window.B2bkingTieredPricingUtils.parseQuantity(b2bking_display_settings.cart_quantities[productid], 0);
					}
					const totalCartQuantity = window.B2bkingTieredPricingUtils.parseQuantity(b2bking_display_settings.cart_quantities_cartqty, 0);
					if (totalCartQuantity !== 0){
						cartQuantity = totalCartQuantity;
					}
				}

				const totalQuantity = inputQuantity + cartQuantity;
				let setOriginalPrice = false;

				const originalPriceAttempt = b2bkingGetRangePriceText($('.summary .b2bking_tiered_range_replaced').first());
				if (originalPriceAttempt){
					$('.b2bking_tiered_active_price').text(originalPriceAttempt);
					setOriginalPrice = true;
				} else {
					const originalPriceAttempt2 = b2bkingGetRangePriceText($('.b2bking_tiered_range_replaced').first());
					if (originalPriceAttempt2){
						$('.b2bking_tiered_active_price').text(originalPriceAttempt2);
						setOriginalPrice = true;
					}
				}

				const variation_price = b2bkingGetRangePriceText($('.woocommerce-variation-price .price').first());
				if (variation_price){
					$('.b2bking_tiered_active_price').text(variation_price);
					setOriginalPrice = true;
				}

				if (parseInt(b2bking_display_settings.productid) !== 0){
					const rangereplaced = jQuery('.b2bking_tiered_price_range_replaced_' + b2bking_display_settings.productid + ':first').text().replace(' – ', ' - ').split(' - ')[1];
					if (rangereplaced !== undefined && rangereplaced !== ''){
						$('.b2bking_tiered_active_price').text(rangereplaced);
						setOriginalPrice = true;
					}
				}

				if (!setOriginalPrice){
					const original_price_display = $('.b2bking_tiered_range_original_price_display').val();
					if (original_price_display !== ''){
						$('.b2bking_tiered_active_price').text(original_price_display);
					}
				}

				let totalpricevalue2 = $('.b2bking_tiered_range_original_price').val() * inputQuantity;
				if (!$.isNumeric(totalpricevalue2)){
					totalpricevalue2 = 0;
				}
				$('.b2bking_tiered_total_price').html(totalpricevalue2.toFixed(b2bking_display_settings.woo_price_decimals) + ' <span class="b2bking_total_price_currency_symbol">' + b2bking_display_settings.currency_symbol + '</span>');

				$('.b2bking_shop_table.b2bking_productid_' + productid + ' tr td:nth-child(1)').each(function(){
					const rangeText = $(this).data('range').toString();
					if (!window.B2bkingTieredPricingUtils.matchesRange(totalQuantity, rangeText)){
						return;
					}

					$(this).parent().find('td').addClass('b2bking_has_color');
					const priceColumn = parseInt(b2bking_display_settings.is_enabled_discount_table) === 1 ? 3 : 2;
					const priceCell = $(this).parent().find('td:nth-child(' + priceColumn + ')');
					let textuse = priceCell.find('ins').text();
					if ($.trim(textuse) === ''){
						textuse = priceCell.text();
					}
					$('.b2bking_tiered_active_price').text(textuse);

					const totalpricevalue = priceCell.find('.b2bking_hidden_tier_value').val() * inputQuantity;
					$('.b2bking_tiered_total_price').html(totalpricevalue.toFixed(b2bking_display_settings.woo_price_decimals) + ' <span class="b2bking_total_price_currency_symbol">' + b2bking_display_settings.currency_symbol + '</span>');
				});

				if (parseInt(b2bking_display_settings.tiered_active_price_overwrite_range) === 1){
					const activeprice = $('.b2bking_tiered_active_price').text();
					if ($.trim(activeprice) !== ''){
						$('.b2bking_tiered_active_price').css('display','none');
						$('.b2bking_tiered_range_replaced').css('display','none');
						$('.b2bking_tiered_range_after').text(activeprice).css('display','block');
					} else {
						$('.b2bking_tiered_range_replaced').css('display','block');
						$('.b2bking_tiered_range_after').text(activeprice).css('display','none');
					}
				}

				$(document.body).trigger('b2bking_set_hover_finish');
			}
		}

		function b2bkingGetRangePriceText($el){
		    if (!$el.length) return '';
		    // Prefer sale price (ins) over regular (del) when both exist
		    const $ins = $el.find('ins').first();
		    let raw;
		    if ($ins.length){
		        raw = $ins.text();
		    } else {
		        // Clone and strip <del> so we don't pick it up on non-sale items either
		        const $clone = $el.clone();
		        $clone.find('del').remove();
		        raw = $clone.text();
		    }
		    return raw.replace(' – ', ' - ').split(' - ').pop().trim();
		}

		//

		/* Purchase Lists END */

		/* Checkout Registration Fields Checkbox*/
		
		if (parseInt(b2bking_display_settings.ischeckout) === 1 && parseInt(b2bking_display_settings.validate_vat_checkout) !== 1){
			showHideCheckout();

			// WooCommerce replaces checkout fragments after updated_checkout.
			// Reapply registration-field visibility to the newly rendered elements.
			$(document.body).on('updated_checkout', showHideCheckout);

			// Delegate from body so the replacement create-account checkbox stays wired.
			document.body.addEventListener('change', function(event){
				if (!event.target.matches('#createaccount')) return;
				showHideCheckout();
			});
		}

		function showHideCheckout(){
			const createAccountCheckbox = document.getElementById('createaccount');
			const shouldShowFields = !createAccountCheckbox || createAccountCheckbox.checked;
			const registrationFields = document.querySelectorAll('#b2bking_checkout_registration_main_container_fields, .b2bking_registration_roles_dropdown_section');
			const requiredFields = document.querySelectorAll('.b2bking_custom_field_req_required');

			registrationFields.forEach(function(element){
				element.style.display = shouldShowFields ? 'block' : 'none';
			});

			requiredFields.forEach(function(element){
				if (shouldShowFields){
					element.setAttribute('required', 'required');
				} else {
					element.removeAttribute('required');
				}
			});
		}	

		// Переносим диапазон ступенчатой цены внутрь пустого ценового поля.
		document.querySelectorAll('.b2bking_both_prices_price.b2bking_b2b_price_price').forEach(function(priceElement){
			if (priceElement.value !== undefined && priceElement.value.length === 0){
				const productClass = Array.from(priceElement.classList).find(function(className){
					return className.indexOf('b2bking_b2b_price_id_') === 0;
				});
				if (!productClass) return;
				const productId = productClass.split('_')[4];
				const range = document.querySelector('.b2bking_tiered_price_range_replaced_' + productId);
				const target = document.querySelector('.b2bking_both_prices_price.b2bking_b2b_price_price.b2bking_b2b_price_id_' + productId);
				if (range && target){
					target.innerHTML = range.innerHTML;
					range.remove();
				}
			}
		});



		// Support Required Multiple Quantity Step for Individual Variations
		$('body').on('show_variation', '.variations_form, .single_variation_wrap, .woocommerce-variation', function(event, variation) {
			variation = variation || {};
			const $form = $(this).closest('.variations_form');
			const quantityInput = $form.find('[name=quantity]');
			const quantityUtils = window.B2bkingTieredPricingUtils;
			const minQuantity = Math.max(0, quantityUtils.parseQuantity(variation.min_qty, 1));
			let maxQuantity = variation.max_qty === '' || variation.max_qty === null || typeof variation.max_qty === 'undefined'
				? 999999999
				: quantityUtils.parseQuantity(variation.max_qty, 999999999);
			maxQuantity = Math.max(minQuantity, maxQuantity);

			let step = variation.step === '' || variation.step === null || typeof variation.step === 'undefined'
				? 1
				: quantityUtils.parseQuantity(variation.step, 1);
			if (step <= 0) {
				step = 1;
			}

			let quantity = quantityUtils.parseQuantity(quantityInput.val(), minQuantity);
			quantity = Math.min(maxQuantity, Math.max(minQuantity, quantity));

			// Align to the variation minimum so fractional steps remain valid.
			const roundedUpQuantity = quantityUtils.alignQuantity(quantity, minQuantity, step, 'ceil');
			if (roundedUpQuantity <= maxQuantity + 1e-8) {
				quantity = roundedUpQuantity;
			} else {
				quantity = quantityUtils.alignQuantity(quantity, minQuantity, step, 'floor');
			}
			quantity = Math.min(maxQuantity, Math.max(minQuantity, quantity));

			// Update all constraints before emitting one change event for price/quantity listeners.
			quantityInput
				.attr('step', step)
				.attr('min', minQuantity)
				.attr('max', maxQuantity)
				.val(quantity)
				.trigger('change');



			/*
			var variation_id = variation.variation_id;
			var quantity_select_var = jQuery( this ).parent().find( '[name=quantity_pq_dropdown]' );
			var cur_val = quantity_input_var.val();

			if(variation_id > 0 && product_quantities[ variation_id ] !== undefined) {
				
				var quantity_dropdown_var = jQuery( this ).parent().find( 'select[name=quantity_pq_dropdown]' );
				var max_qty_var = ( ( !isNaN (parseFloat( product_quantities[ variation_id ][ 'max_qty' ] ) ) && parseFloat( product_quantities[ variation_id ][ 'max_qty' ] ) > 0 ) ? parseFloat( product_quantities[ variation_id ][ 'max_qty' ] ) : ''  );
				var min_qty_var = ( !isNaN (parseFloat( product_quantities[ variation_id ][ 'min_qty' ] ) ) ? parseFloat( product_quantities[ variation_id ][ 'min_qty' ] ) : 1  );
				var default_var = ( !isNaN (parseFloat( product_quantities[ variation_id ][ 'default' ] ) ) ? parseFloat( product_quantities[ variation_id ][ 'default' ] ) : 1  );
				var lowest_var = ( !isNaN (parseFloat( product_quantities[ variation_id ][ 'lowest_qty' ] ) ) ? parseFloat( product_quantities[ variation_id ][ 'lowest_qty' ] ) : 1  );
				
				if ( quantity_dropdown_var.length <= 0 ) {
					quantity_input_var.prop( 'max', max_qty_var );
				}
			}
			*/


		});

		// WooCommerce handles its own added_to_cart event. The custom order forms
		// above refresh fragments directly, so an extra retry listener is unnecessary.

		// Удаляем скрытый Elementor-контейнер WooCommerce в личном кабинете.
		document.querySelectorAll('.woocommerce-account .elementor-hidden .woocommerce').forEach(function(element){
			element.remove();
		});


		// payment method discounts fees on order pay page
		let b2bkingOrderPayRefreshGeneration = 0;

		if (b2bking_display_settings.have_payment_method_rules === 'yes'){
			document.body.addEventListener('click', function(event){
				if (event.target.matches('form#order_review input[name="payment_method"]')) refreshmethods();
			});
			setTimeout(function(){
				refreshmethods();
			}, 250);

			// Serialize Store API payment-method session updates. If the shopper changes
			// methods while a request is in flight, send only the latest pending choice next.
			let b2bkingBlocksPaymentMethodUpdateGeneration = 0;
			let b2bkingBlocksPaymentMethodUpdateInFlight = false;
			let b2bkingBlocksPaymentMethodUpdatePending = null;

			function b2bking_send_pending_blocks_payment_method_update() {
				if (b2bkingBlocksPaymentMethodUpdateInFlight || !b2bkingBlocksPaymentMethodUpdatePending) {
					return;
				}

				const update = b2bkingBlocksPaymentMethodUpdatePending;
				b2bkingBlocksPaymentMethodUpdatePending = null;

				const selectedInput = document.querySelector('input[name="radio-control-wc-payment-method-options"]:checked');
				if (!selectedInput || !selectedInput.isConnected || String(selectedInput.value) !== update.paymentMethod) {
					return;
				}

				b2bkingBlocksPaymentMethodUpdateInFlight = true;
				let b2bkingBlocksPaymentMethodUpdateSucceeded = false;
				fetch(b2bking_display_settings.ajaxurl, {
					method: 'POST',
					credentials: 'same-origin',
					headers: {'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'},
					body: $.param({action: 'b2bking_update_payment_method', payment_method: update.paymentMethod}),
				})
				.then(function(response) {
					if (!response.ok) {
						throw new Error('HTTP ' + response.status);
					}
					b2bkingBlocksPaymentMethodUpdateSucceeded = true;
				})
				.catch(function(error) {
					if (update.generation === b2bkingBlocksPaymentMethodUpdateGeneration &&
						window.console && typeof window.console.warn === 'function') {
						window.console.warn('B2BKing: payment method update failed.', error);
					}
				})
				.finally(function() {
					b2bkingBlocksPaymentMethodUpdateInFlight = false;

					if (b2bkingBlocksPaymentMethodUpdateSucceeded &&
						update.generation === b2bkingBlocksPaymentMethodUpdateGeneration) {
						wp.data.dispatch('wc/store/cart').invalidateResolutionForStore();
						wp.data.dispatch('wc/store/checkout').invalidateResolutionForStore();
					}

					if (b2bkingBlocksPaymentMethodUpdatePending) {
						b2bking_send_pending_blocks_payment_method_update();
					}
				});
			}

			document.body.addEventListener('change', function(event) {
				const paymentMethodInput = event.target;
				if (!paymentMethodInput.matches('input[name="radio-control-wc-payment-method-options"]')) {
					return;
				}

				b2bkingBlocksPaymentMethodUpdateGeneration += 1;
				b2bkingBlocksPaymentMethodUpdatePending = {
					paymentMethod: String(paymentMethodInput.value || ''),
					generation: b2bkingBlocksPaymentMethodUpdateGeneration
				};
				b2bking_send_pending_blocks_payment_method_update();
			});
			
		}


		function refreshmethods(){
			const orderReviewElement = document.getElementById('order_review');
			if (!orderReviewElement || !orderReviewElement.isConnected) {
				return;
			}

			// Only the newest calculation may replace this order-review fragment.
			const requestGeneration = ++b2bkingOrderPayRefreshGeneration;
			const isCurrentRequest = function() {
				const currentPaymentMethod = document.querySelector('form#order_review input[name="payment_method"]:checked');
				return requestGeneration === b2bkingOrderPayRefreshGeneration &&
					orderReviewElement.isConnected &&
					document.getElementById('order_review') === orderReviewElement &&
					(!currentPaymentMethod || String(currentPaymentMethod.value || '') === String(paymentMethod || ''));
			};

			const order_id = b2bking_display_settings.orderid;

			$('#place_order').prop('disabled', true);
			
			let paymentMethod = $('input[name="payment_method"]:checked').val();

			// Get Payment Title and strip out all html tags.
			let paymentMethodTitle = $(`label[for="payment_method_${paymentMethod}"]`).text().replace(/[\t\n]+/g,'').trim();

			// On visiting Pay for order page, take the payment method and payment title which are present in the order.
			if ( '' !== b2bking_display_settings.paymentmethod ) {
				paymentMethod = b2bking_display_settings.paymentmethod;
				paymentMethodTitle = $(`label[for="payment_method_${paymentMethod}"]`).text().replace(/[\t\n]+/g,'').trim();
			}

			const data = {
				action: 'b2bking_update_fees',
				security: b2bking_display_settings.security,
				payment_method: paymentMethod,
				payment_method_title: paymentMethodTitle,
				order_id: order_id,
				order_key: new URLSearchParams(window.location.search).get('key') || '',
			};

			// We need to set the payment method blank because when second time when it comes here on changing the payment method it should take that changed value and not the payment method present in the order.
			b2bking_display_settings.paymentmethod = '';

			fetch(b2bking_display_settings.ajaxurl, {
				method: 'POST',
				credentials: 'same-origin',
				headers: {'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'},
				body: $.param(data),
			})
			.then(function(fetchResponse){
				if (!fetchResponse.ok) throw new Error('HTTP ' + fetchResponse.status);
				return fetchResponse.json();
			})
			.then(function(response){
				if (!isCurrentRequest()) {
					return;
				}

				$('#place_order').prop('disabled', false);
				if (response && response.fragments) {
					$('#order_review').html(response.fragments);
					$(`input[name="payment_method"][value=${paymentMethod}]`).prop('checked', true);
					$(`.payment_method_${paymentMethod}`).css('display', 'block');
					$(`div.payment_box:not(".payment_method_${paymentMethod}")`).filter(':visible').slideUp(0);
					$(document.body).trigger('updated_checkout');
				}
			})
			.catch(function(error) {
				if (!isCurrentRequest()) {
					return;
				}
				$('#place_order').prop('disabled', false);
				if (window.console && typeof window.console.warn === 'function') {
					window.console.warn('B2BKing: order-pay payment-method refresh failed.', error);
				}
			});
		}

		// Normalize classic bulk-order quantities, including rows inserted after initial render.
		if (parseInt(b2bking_display_settings.form_enforce_qty, 10) === 1){
			document.body.addEventListener('input', function(event){
				const input = event.target instanceof Element ? event.target : null;
				if (!input || !input.matches('.b2bking_bulkorder_form_container_content_line_qty_classic')) return;

				const parsedMin = Number.parseFloat(input.getAttribute('min'));
				const min = Number.isFinite(parsedMin) ? parsedMin : 0;
				const parsedMax = Number.parseFloat(input.getAttribute('max'));
				const max = Number.isFinite(parsedMax) ? Math.max(min, parsedMax) : Infinity;
				const stepAttribute = input.getAttribute('step');
				let step = stepAttribute === 'any' ? 0 : Number.parseFloat(stepAttribute);
				if (stepAttribute !== 'any' && (!Number.isFinite(step) || step <= 0)){
					step = 1;
				}

				let value = Number.parseFloat(input.value);
				if (!Number.isFinite(value)){
					input.value = min;
					return;
				}

				if (step > 0){
					value = Math.round((value - min) / step) * step + min;
					if (Number.isFinite(max)){
						const maxAligned = Math.floor((max - min) / step + 1e-8) * step + min;
						value = Math.min(value, maxAligned);
					}
				}
				input.value = Number(Math.max(min, Math.min(value, max)).toFixed(8));
			});
		}

		// Увеличение изображения товара в bulk-order форме.
		document.addEventListener('mousemove', function(event){
			if (!event.target.closest) return;
			const image = event.target.closest('.b2bking_bulkorder_indigo_product_container .b2bking_bulkorder_indigo_image');
			if (!image) return;
			const container = image.closest('.b2bking_bulkorder_indigo_product_container');
			const preview = container ? container.querySelector('.b2bking_image_preview') : null;
			const imageSource = image.getAttribute('src');
			if (!preview || !imageSource) return;
			preview.style.display = '';
			preview.style.backgroundImage = 'url("' + imageSource.replace('-150x150', '') + '")';
			const bounds = container.getBoundingClientRect();
			preview.style.left = (event.clientX - bounds.left + 20) + 'px';
			preview.style.top = (event.clientY - bounds.top + 20) + 'px';
		});

	   // Capture нужен, потому что mouseleave не всплывает до document.
		document.addEventListener('mouseleave', function(event){
			if (!event.target.matches || !event.target.matches('.b2bking_bulkorder_indigo_product_container .b2bking_bulkorder_indigo_image')) return;
			const container = event.target.closest('.b2bking_bulkorder_indigo_product_container');
			const preview = container ? container.querySelector('.b2bking_image_preview') : null;
			if (preview) preview.style.display = 'none';
		}, true);

	    // bulk variations table hide show variations
	       	function set_table_visible_variations() {
			const selectedAttributes = {};
			let visibleVariations = 0;

			// Collect all selected attribute values.
			document.querySelectorAll('.variations select').forEach(function(select) {
				const attributeName = select.id;
				let selectedValue = select.value;
				if (selectedValue) {
					selectedValue = selectedValue.replace('"', 'in');
					selectedAttributes[attributeName] = selectedValue;
				}
			});

			// Show/hide rows based on selected attributes.
			document.querySelectorAll('.b2bking_bulkorder_form_container_content_line').forEach(function(row) {
				let showRow = true;
				for (const [attribute, value] of Object.entries(selectedAttributes)) {
					const attributeClass = attribute + '_' + value;
					const anyClass = attribute + '_any';
					if (!row.classList.contains(attributeClass) && !row.classList.contains(anyClass)) {
						showRow = false;
						break;
					}
				}
				if (showRow) {
					if (!row.classList.contains('b2bking_bulkorder_form_container_content_line_cream_view_options')) {
						visibleVariations++;
						row.setAttribute('style', 'display: flex !important');
					}
				} else {
					row.setAttribute('style', 'display: none !important');
					const checkbox = row.querySelector('.b2bking_cream_select_checkbox');
					if (checkbox && checkbox.checked) {
						checkbox.checked = false;
						checkbox.dispatchEvent(new Event('input', {bubbles: true}));
					}
				}
			});

			document.querySelectorAll('.b2bking_bulkorder_form_cream_main_container_content').forEach(function(container) {
				Array.from(container.classList).forEach(function(className) {
					if (/^b2bking_visible_variations_count_\\d+$/.test(className)) {
						container.classList.remove(className);
					}
				});
				container.classList.add('b2bking_visible_variations_count_' + visibleVariations);
			});
		}
       	
       	if (b2bking_display_settings.bulkorder_is_product === 'yes'){
	       	document.body.addEventListener('change', function(event){
				if (event.target.matches('.variations select')) set_table_visible_variations();
			});
	       	set_table_visible_variations();
        }
	    

	});

})(jQuery);
