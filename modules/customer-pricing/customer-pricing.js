jQuery(function($) {
	const customerPricing = window.b2bking_customer_pricing || {};

	// The admin AJAX loader may evaluate this file again after replacing a page.
	// Abort old handlers and clear pending search timers before binding the new page.
	if (window.b2bkingCustomerPricingDebounceTimers) {
		window.b2bkingCustomerPricingDebounceTimers.forEach(function(timerId) {
			window.clearTimeout(timerId);
		});
		window.b2bkingCustomerPricingDebounceTimers.clear();
	}
	if (window.b2bkingCustomerPricingEventController) {
		window.b2bkingCustomerPricingEventController.abort();
		if (typeof Swal !== 'undefined' && typeof Swal.getPopup === 'function') {
			const previousPopup = Swal.getPopup();
			if (previousPopup && previousPopup.classList.contains('b2bking-crm-swal-popup')) {
				Swal.close();
			}
		}
	}
	const customerPricingEventController = new AbortController();
	const customerPricingDebounceTimers = new Set();
	window.b2bkingCustomerPricingDebounceTimers = customerPricingDebounceTimers;
	let customerPricingProductModalGeneration = Number(window.b2bkingCustomerPricingProductModalGeneration || 0) + 1;
	window.b2bkingCustomerPricingEventController = customerPricingEventController;
	window.b2bkingCustomerPricingProductModalGeneration = customerPricingProductModalGeneration;

	function isConnectedPricingElement($element) {
		return !!($element && $element.length && $element[0] && $element[0].isConnected);
	}

	function addNativeDelegatedHandler(type, selector, handler) {
		document.addEventListener(type, function(event) {
			const target = event.target instanceof Element ? event.target : null;
			const matchedElement = target ? target.closest(selector) : null;
			if (matchedElement) {
				handler.call(matchedElement, event);
			}
		}, { signal: customerPricingEventController.signal });
	}

	function setting(key, fallback) {
		if (typeof customerPricing[key] !== 'undefined') {
			return customerPricing[key];
		}
		if (typeof window.b2bking !== 'undefined' && typeof window.b2bking[key] !== 'undefined') {
			return window.b2bking[key];
		}
		return fallback || '';
	}

	function escapeHtml(text) {
		return $('<div>').text(text || '').html();
	}

	function decodeHtml(text) {
		return $('<textarea>').html(text || '').text();
	}

	function loadCrmPricing($wrap, page) {
		if (!isConnectedPricingElement($wrap)) { return; }
		$wrap.data('b2bking-loaded', true);
		const $table = $wrap.find('.b2bking-customer-pricing-table');
		const requestId = Number($wrap.data('b2bking-request-id') || 0) + 1;
		$wrap.data('b2bking-request-id', requestId);
		$table.html('<div class="b2bking-crm-empty-state">' + escapeHtml(setting('loading', 'Loading...')) + '</div>');
		$.post(ajaxurl, {
			action: 'b2bking_crm_pricing_products',
			security: setting('security'),
			user_id: $wrap.data('user-id'),
			search: $wrap.find('.b2bking-customer-pricing-search').val(),
			page: page || 1
		}, function(response) {
			if (!isConnectedPricingElement($wrap) ||
				Number($wrap.data('b2bking-request-id')) !== requestId) {
				return;
			}
			$table.html(response && response.success && response.data ? response.data.html : '<div class="b2bking-crm-empty-state">' + setting('error', 'Error') + '</div>').data('page', page || 1);
			initPricingTooltips($table);
		}).fail(function() {
			if (!isConnectedPricingElement($wrap) ||
				Number($wrap.data('b2bking-request-id')) !== requestId) {
				return;
			}
			$table.html('<div class="b2bking-crm-empty-state">' + setting('error', 'Error') + '</div>');
		});
	}

	function initPricingTooltips($scope) {
		if (typeof tippy !== 'function') { return; }
		($scope || $(document)).find('.b2bking-customer-pricing-tip').each(function() {
			if (this._tippy) { return; }
			tippy(this, {
				animation: 'shift-away',
				allowHTML: true,
				theme: 'material'
			});
		});
	}

	function initCrmPricing($scope) {
		($scope || $(document)).find('.b2bking-customer-pricing').each(function() {
			const $wrap = $(this);
			if (!$wrap.data('b2bking-loaded')) {
				loadCrmPricing($wrap, 1);
			}
		});
	}

	if (window.location.search.indexOf('update_existing=1') !== -1 || window.location.search.indexOf('b2bking_update_existing=1') !== -1) {
		$('#woocommerce-importer-update-existing').prop('checked', true);
	}

	initCrmPricing($(document));
	// This integration event is jQuery-triggered by the CRM tabs; namespace it so
	// a repeated script evaluation replaces the previous callback rather than stacking it.
	$(document)
		.off('b2bking_crm_panel_loaded.b2bkingCustomerPricing b2bking_crm_tab_changed.b2bkingCustomerPricing')
		.on('b2bking_crm_panel_loaded.b2bkingCustomerPricing b2bking_crm_tab_changed.b2bkingCustomerPricing', function() {
			initCrmPricing($(document));
		});

	addNativeDelegatedHandler('click', '.b2bking-customer-pricing-import-export-toggle', function() {
		$(this).closest('.b2bking-customer-pricing').find('.b2bking-customer-pricing-import-export-panel').first().slideToggle(150);
	});

	addNativeDelegatedHandler('click', '.b2bking-customer-pricing-search-btn', function() {
		loadCrmPricing($(this).closest('.b2bking-customer-pricing'), 1);
	});

	addNativeDelegatedHandler('input', '.b2bking-customer-pricing-search', function() {
		const $input = $(this);
		const previousTimer = $input.data('b2bking-search-timer');
		if (previousTimer) {
			window.clearTimeout(previousTimer);
			customerPricingDebounceTimers.delete(previousTimer);
		}
		const timerId = window.setTimeout(function() {
			customerPricingDebounceTimers.delete(timerId);
			if (!isConnectedPricingElement($input)) {
				return;
			}
			loadCrmPricing($input.closest('.b2bking-customer-pricing'), 1);
		}, 350);
		$input.data('b2bking-search-timer', timerId);
		customerPricingDebounceTimers.add(timerId);
	});

	addNativeDelegatedHandler('keypress', '.b2bking-customer-pricing-search', function(e) {
		if (e.which === 13) {
			e.preventDefault();
			loadCrmPricing($(this).closest('.b2bking-customer-pricing'), 1);
		}
	});

	addNativeDelegatedHandler('click', '.b2bking-customer-pricing-page', function() {
		loadCrmPricing($(this).closest('.b2bking-customer-pricing'), $(this).data('page'));
	});

	addNativeDelegatedHandler('click', '.b2bking-customer-price-save', function() {
		const $row = $(this).closest('[data-product-id][data-user-id]');
		const $status = $row.find('.b2bking-customer-price-status');
		saveCustomerPrice($row, $status, false, $(this));
	});

	addNativeDelegatedHandler('click', '.b2bking-customer-price-clear', function() {
		const $row = $(this).closest('[data-product-id][data-user-id]');
		const $status = $row.find('.b2bking-customer-price-status');
		$row.find('.b2bking-customer-regular, .b2bking-customer-sale').val('');
		$row.next('.b2bking-customer-pricing-tiers-row').find('.b2bking-customer-pricing-tier-list').empty();
		updateTierButton($row);
		saveCustomerPrice($row, $status).done(function(response) {
			if (!isConnectedPricingElement($row)) {
				return;
			}
			if (response && response.success && !getTiers($row).length) {
				$row.next('.b2bking-customer-pricing-tiers-row').remove();
				$row.remove();
			} else if (response && response.success && $row.closest('.b2bking-customer-pricing-editor').length) {
				$row.next('.b2bking-customer-pricing-tiers-row').slideDown(120);
			}
		});
	});

	addNativeDelegatedHandler('click', '.b2bking-customer-pricing-tiers-toggle', function() {
		const $panel = $(this).closest('[data-product-id][data-user-id]').next('.b2bking-customer-pricing-tiers-row');
		if (!$panel.find('.b2bking-customer-pricing-tier').length) {
			$panel.find('.b2bking-customer-pricing-tier-list').append(tierRowHtml('', ''));
		}
		$panel.slideToggle(120);
	});

	addNativeDelegatedHandler('click', '.b2bking-customer-tier-add', function() {
		const $panel = $(this).closest('.b2bking-customer-pricing-tiers-row');
		$panel.find('.b2bking-customer-pricing-tier-list').append(tierRowHtml('', ''));
		updateTierButton($panel.prev('[data-product-id][data-user-id]'));
	});

	addNativeDelegatedHandler('click', '.b2bking-customer-tier-remove', function() {
		const $panel = $(this).closest('.b2bking-customer-pricing-tiers-row');
		$(this).closest('.b2bking-customer-pricing-tier').remove();
		updateTierButton($panel.prev('[data-product-id][data-user-id]'));
	});

	addNativeDelegatedHandler('input', '.b2bking-customer-tier-quantity, .b2bking-customer-tier-price', function() {
		updateTierButton($(this).closest('.b2bking-customer-pricing-tiers-row').prev('[data-product-id][data-user-id]'));
	});

	function saveAllPrices($button, $container, rowSelector, $status) {
		const $rows = $container.find(rowSelector);
		if (!$rows.length) { return; }

		$button.prop('disabled', true);
		$status.text(setting('saving', 'Saving...')).show();

		const requests = $rows.map(function() {
			return saveCustomerPrice($(this), $(this).find('.b2bking-customer-price-status'), true);
		}).get();
		let allSucceeded = true;
		let remaining = requests.length;

		$.each(requests, function(index, request) {
			request.done(function(response) {
				if (!response || !response.success) {
					allSucceeded = false;
				}
			}).fail(function() {
				allSucceeded = false;
			}).always(function() {
				remaining--;
				if (remaining === 0 && isConnectedPricingElement($button) && isConnectedPricingElement($status)) {
					$button.prop('disabled', false);
					$status.text(allSucceeded ? setting('saved', 'Saved') : setting('error', 'Error')).fadeIn().delay(1500).fadeOut();
				}
			});
		});
	}

	addNativeDelegatedHandler('click', '.b2bking-customer-pricing-save-all', function() {
		const $button = $(this);
		const $table = $button.closest('.b2bking-customer-pricing-table');
		saveAllPrices($button, $table, '.b2bking-customer-pricing-row[data-product-id][data-user-id]', $table.find('.b2bking-customer-pricing-save-all-status'));
	});

	addNativeDelegatedHandler('click', '.b2bking-product-customer-prices-save-all', function() {
		const $button = $(this);
		const $modal = $button.closest('.b2bking-product-pricing-modal');
		saveAllPrices($button, $modal, '.b2bking-product-pricing-row[data-product-id][data-user-id]', $modal.find('.b2bking-product-customer-prices-save-all-status'));
	});

	function saveCustomerPrice($row, $status, quiet, $button) {
		return $.post(ajaxurl, {
			action: $row.closest('.b2bking-product-pricing-modal').length ? 'b2bking_product_customer_price_save' : 'b2bking_crm_pricing_save',
			security: setting('security'),
			product_id: $row.data('product-id'),
			user_id: $row.data('user-id'),
			regular: $row.find('.b2bking-customer-regular').val(),
			sale: $row.find('.b2bking-customer-sale').val(),
			tiers_present: 1,
			tiers: getTiers($row)
		}, function(response) {
			if (!isConnectedPricingElement($row)) {
				return;
			}
			const success = !!(response && response.success);
			updateTierButton($row);
			if (!quiet) {
				if ($button && success) {
					$button.hide();
				}
				$status.text(success ? setting('saved', 'Saved') : setting('error', 'Error')).fadeIn().delay(1500).fadeOut(function() {
					if ($button && success) {
						$button.show();
					}
				});
			}
		}).fail(function() {
			if (!quiet && isConnectedPricingElement($row) && isConnectedPricingElement($status)) {
				$status.text(setting('error', 'Error')).fadeIn().delay(1500).fadeOut();
			}
		});
	}

	function getTiers($row) {
		const tiers = [];
		$row.next('.b2bking-customer-pricing-tiers-row').find('.b2bking-customer-pricing-tier').each(function() {
			const quantity = $(this).find('.b2bking-customer-tier-quantity').val();
			const price = $(this).find('.b2bking-customer-tier-price').val();
			if (quantity !== '' || price !== '') {
				tiers.push({ quantity: quantity, price: price });
			}
		});
		return tiers;
	}

	function updateTierButton($row) {
		const count = getTiers($row).length;
		$row.find('.b2bking-customer-pricing-tiers-toggle').text(count ? setting('tiers_label', 'Tiers') + ' (' + count + ')' : setting('tiers_label', 'Tiers'));
	}

	function tierRowHtml(quantity, price) {
		return '<div class="b2bking-customer-pricing-tier">' +
			'<input type="number" step="any" min="0.000001" class="b2bking-customer-tier-quantity" value="' + escapeHtml(quantity) + '">' +
			'<input type="text" class="b2bking-customer-tier-price wc_input_price" value="' + escapeHtml(price) + '">' +
			'<button type="button" class="button button-small b2bking-customer-tier-remove">&times;</button></div>';
	}

	function tiersPanelHtml() {
		return '<div class="b2bking-customer-pricing-tiers-row" style="display:none;">' +
			'<div class="b2bking-customer-pricing-tiers">' +
			'<div class="b2bking-customer-pricing-tier-head"><span>' + escapeHtml(setting('min_quantity_label', 'Min. Quantity')) + '</span><span>' + escapeHtml(decodeHtml(customerPricing.tier_value_label || 'Price')) + '</span><span></span></div>' +
			'<div class="b2bking-customer-pricing-tier-list"></div>' +
			'<button type="button" class="button button-small b2bking-customer-tier-add">' + escapeHtml(setting('add_tier_label', 'Add Tier')) + '</button>' +
			'</div></div>';
	}

	addNativeDelegatedHandler('click', '.b2bking-product-customer-prices', function() {
		if (typeof Swal === 'undefined') { return; }
		const productId = $(this).data('product-id');
		customerPricingProductModalGeneration++;
		window.b2bkingCustomerPricingProductModalGeneration = customerPricingProductModalGeneration;
		const modalGeneration = customerPricingProductModalGeneration;
		Swal.fire({
			width: 760,
			padding: 0,
			showCloseButton: true,
			showConfirmButton: false,
			customClass: { popup: 'b2bking-crm-swal-popup', closeButton: 'b2bking-crm-close-btn' },
			didOpen: function() {
				Swal.showLoading();
				const modalPopup = Swal.getPopup();
				$.post(ajaxurl, { action: 'b2bking_product_customer_prices', security: setting('security'), product_id: productId }).done(function(response) {
					if (modalGeneration !== Number(window.b2bkingCustomerPricingProductModalGeneration) ||
						!modalPopup || !modalPopup.isConnected ||
						(typeof Swal.isVisible === 'function' && !Swal.isVisible()) ||
						Swal.getPopup() !== modalPopup) {
						return;
					}
					Swal.update({ html: response && response.success && response.data ? response.data.html : setting('error', 'Error') });
					Swal.hideLoading();
					initUserSearch();
				}).fail(function() {
					if (modalGeneration !== Number(window.b2bkingCustomerPricingProductModalGeneration) ||
						!modalPopup || !modalPopup.isConnected ||
						(typeof Swal.isVisible === 'function' && !Swal.isVisible()) ||
						Swal.getPopup() !== modalPopup) {
						return;
					}
					Swal.update({ html: setting('error', 'Error') });
					Swal.hideLoading();
				});
			}
		});
	});

	function initUserSearch() {
		const $select = $('.b2bking-customer-price-user-search');
		if (!$select.length || !$select.select2) { return; }
		$select.select2({
			placeholder: setting('type_to_search_users', 'Type to search users...'),
			minimumInputLength: 3,
			width: '100%',
			dropdownParent: $('.swal2-popup'),
			ajax: {
				url: ajaxurl,
				dataType: 'json',
				delay: 250,
				data: function(params) {
					return { action: 'b2bking_admin_user_search', security: setting('security'), search: params.term };
				},
				processResults: function(data) {
					if (!data.success) { return { results: [] }; }
					return {
						results: data.data.map(function(item) {
							return { id: item.id, text: item.text };
						})
					};
				}
			}
		}).on('select2:select', function(e) {
			const productId = $('.b2bking-product-pricing-modal').data('product-id');
			const userId = e.params.data.id;
			if ($('.b2bking-product-pricing-row[data-user-id="' + userId + '"]').length) { return; }
			$('.b2bking-product-pricing-rows .b2bking-crm-empty-state').remove();
			const row = 
				'<div class="b2bking-product-pricing-row" data-product-id="' + productId + '" data-user-id="' + userId + '">' +
				'<span>' + escapeHtml(e.params.data.text) + '</span>' +
				'<input type="text" class="b2bking-customer-regular short wc_input_price">' +
				'<input type="text" class="b2bking-customer-sale short wc_input_price">' +
				'<span class="b2bking-customer-pricing-actions"><button type="button" class="button button-small b2bking-customer-pricing-tiers-toggle">' + escapeHtml(setting('tiers_label', 'Tiers')) + '</button><button type="button" class="button button-small b2bking-customer-price-save">' + escapeHtml(setting('save_label', 'Save')) + '</button>' +
				'<button type="button" class="button button-small b2bking-customer-price-clear" title="' + escapeHtml(customerPricing.remove_prices || 'Remove prices') + '" aria-label="' + escapeHtml(customerPricing.remove_prices || 'Remove prices') + '">&times;</button>' +
				'<span class="b2bking-customer-price-status"></span></span></div>';
			$('.b2bking-product-pricing-head').after(row + tiersPanelHtml());
			$select.val(null).trigger('change');
		});
	}
});
