(function($) {
	'use strict';

	// Инициализирует Select2 для строк товаров в редакторе коммерческого предложения.
	window.b2bkingInitializeOfferProductSelectors = function(helpers) {
		if (!helpers ||
			typeof helpers.requestTransport !== 'function' ||
			typeof helpers.showRequestError !== 'function' ||
			typeof helpers.calculateTotals !== 'function') {
			return;
		}
		const requestTransport = helpers.requestTransport;
		const showRequestError = helpers.showRequestError;
		const calculateTotals = helpers.calculateTotals;
		const b2bking = window.b2bking || {};
		const ajaxurl = window.ajaxurl;

			$('.b2bking_offer_product_selector_modern').each(function() {
				const $selector = $(this);
				const $container = $selector.closest('.b2bking_offer_product_selector_container');
				const $textInput = $container.siblings('.b2bking_offer_item_name');
				const existingValue = $textInput.val();
				
				// Skip if already initialized
				if ($selector.hasClass('select2-hidden-accessible')) {
					return;
				}
				
				// Hide the text input initially
				$textInput.hide();
				
				// Add toggle button for switching between dropdown and text input
				const $inputContainer = $container.closest('.b2bking_offer_input_container');
				const $toggleButton = $('<button type="button" class="b2bking-toggle-input" title="'+b2bking.switch_to_text+'" style="position: absolute; left: 210px; top: 9px; transform: translateY(-50%); background: none; border: none; color: #666; font-size: 12px; cursor: pointer; z-index: 10; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center;"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M18 10L21 7M21 7L18 4M21 7H7M6 14L3 17M3 17L6 20M3 17H17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg></button>');
				$inputContainer.append($toggleButton);
				
				// Toggle functionality
				let isTextMode = false;
				$toggleButton[0].addEventListener('click', function(e) {
					e.preventDefault();
					e.stopPropagation();
					
					if (isTextMode) {
						// Switch to dropdown mode
						$textInput.hide();
						$container.find('.b2bking_offer_product_selector_modern').show();
						$container.find('.select2-container').show();
						isTextMode = false;
					} else {
						// Switch to text mode
						$container.find('.b2bking_offer_product_selector_modern').hide();
						$container.find('.select2-container').hide();
						$textInput.show();
						isTextMode = true;
					}
				});
				
				// Initialize Select2
				$selector.select2({
					ajax: {
						url: ajaxurl,
						dataType: 'json',
						delay: 300,
						transport: function(params, success, failure) {
							return requestTransport(params, success, failure, 'Offer product selector search');
						},
						data: function (params) {
							return {
								action: 'b2bking_admin_content_search',
								security: b2bking.security,
								search: params.term,
								types: ['products'] // Only search for products in offers
							};
						},
						processResults: function (data) {
							if (data.success) {
								// Add price data to each result
								const results = data.data.map(function(item) {
									return {
										id: item.id,
										text: item.text,
										price: item.price || ''
									};
								});
								return {
									results: results
								};
							}
							return { results: [] };
						},
						cache: true
					},
					minimumInputLength: 3,
					placeholder: b2bking.search_for_products,
					allowClear: true,
					width: '100%',
					maximumSelectionLength: 1 // Only allow one product selection
				});
				
				// Handle when options are selected from AJAX results
				$selector.on('select2:select', function(e) {
					const data = e.params.data;
					if (data.price) {
						// Store price data on the option element
						const $option = $selector.find('option[value="' + data.id + '"]');
						$option.data('price', data.price);
						
						// Populate the price field
						const $priceInput = $selector.closest('.b2bking_offer_line_number').find('.b2bking_offer_item_price');
						$priceInput.val(data.price);
						// set qty to 1
						const $qtyInput = $selector.closest('.b2bking_offer_line_number').find('.b2bking_offer_item_quantity');
						$qtyInput.val(1);
						calculateTotals();
					}
				});
				
				// Update text input when selection changes
				$selector.on('change', function() {
					const selectedIds = $(this).val();
					if (selectedIds && selectedIds.length > 0) {
						$textInput.val(selectedIds[0]); // Take first (and only) selection
						
						// Get the selected option and populate price
						const $selectedOption = $(this).find('option:selected');
						if ($selectedOption.length > 0) {
							const price = $selectedOption.data('price');
							if (price) {
								const $priceInput = $selector.closest('.b2bking_offer_line_number').find('.b2bking_offer_item_price');
								$priceInput.val(price);
							}
						}
						
						// Hide the search input when product is selected
						$selector.next('.select2-container').find('.select2-search--inline').hide();
					} else {
						$textInput.val('');
						
						// Show the search input when selection is cleared
						$selector.next('.select2-container').find('.select2-search--inline').show();
					}
				});
				
				// Pre-populate if text input has a value
				if (existingValue) {
					if (existingValue.startsWith('product_')) {
						// It's a product ID, try to pre-populate the dropdown
						const productId = existingValue.replace('product_', '');

						// Use exact search with the "exact" prefix
						$.post(ajaxurl, {
							action: 'b2bking_admin_content_search',
							security: b2bking.security,
							search: 'exact' + productId, // Use exact search prefix
							types: ['products']
						}, function(response) {
							if (response.success && response.data.length > 0) {
								// Find the exact match for our product ID
								let matchingProduct = null;
								for (let i = 0; i < response.data.length; i++) {
									if (response.data[i].id === existingValue) {
										matchingProduct = response.data[i];
										break;
									}
								}

								if (matchingProduct) {
									const newOption = new Option(matchingProduct.text, matchingProduct.id, true, true);
									// Add price data to the option
									if (matchingProduct.price) {
										// do not set price when preopulating offer, because we already have customer's price at the time of quote request
									//	$(newOption).data('price', matchingProduct.price);
									}
									$selector.append(newOption).trigger('change');

									// Hide the search input for pre-populated products
									$selector.next('.select2-container').find('.select2-search--inline').hide();
								}
							}
						}).fail(function(xhr, status, error) {
							if (status !== 'abort' && $selector.length && $selector[0].isConnected && $textInput.val() === existingValue) {
								showRequestError('Offer product prepopulation', error || status);
							}
						});
					} else {
						// It's custom text, show the text input and hide the dropdown
						$container.find('.b2bking_offer_product_selector_modern').hide();
						$container.find('.select2-container').hide();
						$textInput.show();
						
						// Update toggle button state
						const $toggleButton = $inputContainer.find('.b2bking-toggle-input');
						if ($toggleButton.length) {
							$toggleButton.attr('title', b2bking.switch_to_text);
						}
					}
				}
			});
	};
})(window.jQuery);
